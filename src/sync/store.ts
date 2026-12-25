// The app's one door to the event log. It records each event on the device
// first (the app renders from that at once), queues it for Firestore, keeps
// derived state current, and merges what other devices wrote.

import { studyDay } from '../engine/day.ts'
import { FOLD_VERSION, fold, needsRefold, type Derived } from '../engine/fold.ts'
import type { Schedulers } from '../engine/fsrs.ts'
import type { SkillGraph } from '../engine/graph.ts'
import type { Ev, Kind, NewEv, Stored } from './events.ts'
import { compareEvents, parseEventId } from './ids.ts'
import {
  addOutbox, allEvents, clearOutbox, countThrough, dropSnapshotsFrom, eventsFrom, getEvents, getMeta, outboxCount, outboxIds, putEvents,
  putSnapshot, record, setMeta, snapshotsBefore, writerId, type LocalStore,
} from './local.ts'
import { GONE, goneIn, restorable, type PieceRemote, type PieceStore } from './pieces.ts'

export interface Pending {
  id: string
  ev: Ev
}

/** The server side, as the store needs it. `append` resolves when the server confirms. */
export interface Remote {
  append(items: readonly Pending[]): Promise<void>
  /** Events in buckets changed since `sinceMs` (null: everything), and the newest server time seen. */
  fetchSince(sinceMs: number | null): Promise<{ events: Stored[]; maxU: number }>
  /** Resolves once every queued write has reached the server. */
  waitForPending(): Promise<void>
  /** Finished writing, beside the log (pieces.ts). */
  pieces?: PieceRemote
}

export interface SyncState {
  /** This device's events the server hasn't confirmed (the outbox; kept across restarts). */
  pending: number
  /** Set while the outbox isn't empty, kept across restarts: when it started. */
  unsyncedSince: number | null
  /** Sends the server refused this launch (the events stay in the outbox and go again at the next sign-in). */
  failed: number
  lastSync: number | null
}

/** Events re-sent per write batch (a few buckets at most). */
const SEND_CHUNK = 400
/** Another device's clock may run this far ahead before this device's events stop sorting after its events. */
const FLOOR_MS = 5 * 60_000
const KINDS: ReadonlySet<Kind> = new Set(['rv', 'at', 'gr', 'ss', 'fx', 'st', 'mk', 'cp'])

/** An event as a backup or another device could hand it over: a valid id, a time and a known kind. */
export function wellFormed(e: unknown): e is Stored {
  const x = e as Partial<Stored> | null
  if (!x || typeof x.id !== 'string' || typeof x.t !== 'number' || !Number.isFinite(x.t) || !KINDS.has(x.k as Kind)) return false
  try { parseEventId(x.id); return true } catch { return false }
}

const strip = ({ id, ...ev }: Stored): Pending => ({ id, ev: ev as Ev })

export class EventStore {
  derived: Derived
  readonly writer: string
  sync: SyncState
  private remote: Remote | null = null
  /** Ids handed to the server and not yet answered, so a re-send doesn't send them twice. */
  private readonly inflight = new Set<string>()
  /** The fetch in progress, and the connection it's on. */
  private pulling: { remote: Remote; done: Promise<{ fresh: number; refolded: boolean }> } | null = null
  private channel: BroadcastChannel | null = null
  private readonly listeners = new Set<() => void>()
  /** Finished writing and drafts, in a database of their own. */
  readonly pieces: PieceStore | null
  private chain: Promise<unknown> = Promise.resolve()
  private readonly local: LocalStore
  private readonly sch: Schedulers
  private readonly graph: SkillGraph | undefined
  private readonly foldBig: FoldMany
  private readonly now: () => number

  private constructor(local: LocalStore, sch: Schedulers, graph: SkillGraph | undefined, foldBig: FoldMany, writer: string, derived: Derived, sync: SyncState, now: () => number, pieces: PieceStore | null) {
    this.local = local
    this.sch = sch
    this.graph = graph
    this.foldBig = foldBig
    this.writer = writer
    this.derived = derived
    this.sync = sync
    this.now = now
    this.pieces = pieces
    if (pieces) pieces.gone = () => goneIn(this.derived)
  }

  /**
   * Open the device's log and rebuild derived state from the newest usable
   * snapshot plus later events. `channel` names a BroadcastChannel shared with
   * the app's other tabs, so each folds the events the others record.
   */
  static async open(opts: { local: LocalStore; sch: Schedulers; graph?: SkillGraph; random: () => number; now?: () => number; foldMany?: FoldMany; workerMin?: number; channel?: string; pieces?: PieceStore }) {
    const { local, sch, graph } = opts
    const min = opts.workerMin ?? WORKER_MIN
    const foldBig: FoldMany = (evs, from) => (opts.foldMany && evs.length >= min ? opts.foldMany(evs, from) : Promise.resolve(fold(sch, evs, from, graph)))
    const writer = await writerId(local, opts.random)
    const derived = await rebuild(local, foldBig)
    const now = opts.now ?? Date.now
    const pending = await outboxCount(local)
    let unsyncedSince = (await getMeta<number>(local, 'unsyncedSince')) ?? null
    if (pending > 0 && unsyncedSince === null) await setMeta(local, 'unsyncedSince', unsyncedSince = now())
    if (pending === 0 && unsyncedSince !== null) await setMeta(local, 'unsyncedSince', unsyncedSince = null)
    const sync: SyncState = { pending, unsyncedSince, failed: 0, lastSync: (await getMeta<number>(local, 'syncedU')) ?? null }
    const store = new EventStore(local, sch, graph, foldBig, writer, derived, sync, now, opts.pieces ?? null)
    if (opts.channel && typeof BroadcastChannel === 'function') {
      store.channel = new BroadcastChannel(opts.channel)
      store.channel.onmessage = (m: MessageEvent<{ ids?: string[] }>) => { if (Array.isArray(m.data?.ids)) void store.fromOtherTab(m.data.ids) }
    }
    return store
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
  private emit() { for (const fn of this.listeners) fn() }

  /** Run one step at a time, in order (folds must not interleave). */
  private serial<T>(f: () => Promise<T>): Promise<T> {
    const p = this.chain.then(f, f)
    this.chain = p.catch(() => undefined)
    return p
  }

  /**
   * Connect the server once the owner is signed in: send everything in the
   * outbox (events recorded before sign-in, while signed out, or that never got
   * an answer), then fetch what other devices wrote.
   */
  async connect(remote: Remote): Promise<void> {
    this.remote = remote
    this.sync.failed = 0
    if (remote.pieces) this.pieces?.attach(remote.pieces)
    await this.flush()
    await this.pull()
  }

  /** Signed out: keep recording on the device only (the outbox holds it all for the next sign-in). */
  disconnect(): void {
    this.remote = null
    this.pieces?.detach()
  }

  /** Send every outbox event that isn't already on its way. */
  async flush(): Promise<void> {
    if (!this.remote) return
    const ids = (await outboxIds(this.local)).filter((id) => !this.inflight.has(id))
    const evs = (await getEvents(this.local, ids)).sort(compareEvents)
    // An id with no event behind it can't be sent; drop it so the outbox can empty.
    const missing = ids.filter((id) => !evs.some((e) => e.id === id))
    if (missing.length) await clearOutbox(this.local, missing)
    for (let i = 0; i < evs.length; i += SEND_CHUNK) this.send(evs.slice(i, i + SEND_CHUNK))
    await this.refreshPending()
  }

  record(ev: NewEv): Promise<Stored> {
    return this.serial(async () => {
      const now = this.now()
      const seen = this.derived.last?.t
      const floor = seen !== undefined && seen >= now && seen - now <= FLOOR_MS ? seen + 1 : 0
      const s = await record(this.local, this.writer, ev, now, floor)
      // Queued before folding, so even a fold that fails can't keep it off the server.
      this.send([s])
      await this.refreshPending(false)
      // An event that sorts before the newest folded one (another device's clock is far
      // ahead) or an "I was right" on an answer already folded needs a re-fold.
      this.derived = needsRefold(this.derived, [s]) ? await this.refoldFrom([s]) : fold(this.sch, [s], this.derived, this.graph)
      await this.maybeSnapshot()
      this.channel?.postMessage({ ids: [s.id] })
      this.emit()
      return s
    })
  }

  private send(evs: Stored[]) {
    const remote = this.remote
    if (!remote || evs.length === 0) return
    const ids = evs.map((e) => e.id)
    for (const id of ids) this.inflight.add(id)
    remote.append(evs.map(strip)).then(
      async () => {
        for (const id of ids) this.inflight.delete(id)
        await clearOutbox(this.local, ids)
        await this.refreshPending()
      },
      () => {
        for (const id of ids) this.inflight.delete(id)
        this.sync.failed += ids.length
        this.emit()
      },
    )
  }

  /** Recount the outbox and keep the "unsynced since" flag in step with it. */
  private async refreshPending(notify = true) {
    this.sync.pending = await outboxCount(this.local)
    const since = this.sync.pending === 0 ? null : (this.sync.unsyncedSince ?? this.now())
    if (since !== this.sync.unsyncedSince) {
      this.sync.unsyncedSince = since
      await setMeta(this.local, 'unsyncedSince', since)
    }
    if (notify) this.emit()
  }

  /** Another tab recorded these: fold them in (a re-fold, since they can sort anywhere among this tab's). */
  private fromOtherTab(ids: string[]): Promise<void> {
    return this.serial(async () => {
      const evs = await getEvents(this.local, ids)
      if (!evs.length) return
      this.derived = await this.refoldFrom(evs)
      await this.refreshPending()
    })
  }

  /** Fetch what other devices wrote and merge it. Throws when offline (the device copy stays). One at a time per connection. */
  pull(): Promise<{ fresh: number; refolded: boolean }> {
    const remote = this.remote
    if (!remote) return Promise.resolve({ fresh: 0, refolded: false })
    if (this.pulling?.remote === remote) return this.pulling.done
    // Writing comes after the log, which says what's been deleted; a hitch there doesn't undo the answers just merged.
    const done = this.fetchAndMerge(remote).then(async (r) => { await this.pieces?.sync().catch(() => undefined); return r }).finally(() => { if (this.pulling?.done === done) this.pulling = null })
    this.pulling = { remote, done }
    return done
  }

  private async fetchAndMerge(remote: Remote): Promise<{ fresh: number; refolded: boolean }> {
    const since = (await getMeta<number>(this.local, 'syncedU')) ?? null
    // Outside serial(): on a slow connection the server can take a minute to
    // answer, and an answer tapped meanwhile must not wait for it.
    const got = await remote.fetchSince(since)
    return this.serial(async () => {
      const events = got.events.filter(wellFormed)
      const maxU = Math.max(got.maxU, (await getMeta<number>(this.local, 'syncedU')) ?? 0)
      // Anything the server sent back is on the server, this device's own events included.
      await clearOutbox(this.local, events.map((e) => e.id))
      await this.refreshPending(false)
      const fresh = await putEvents(this.local, events)
      let refolded = false
      if (fresh.length) {
        if (needsRefold(this.derived, fresh)) {
          this.derived = await this.refoldFrom(fresh)
          refolded = true
        } else this.derived = await this.foldBig(fresh, this.derived)
        await this.maybeSnapshot()
      }
      await setMeta(this.local, 'syncedU', maxU)
      this.sync.lastSync = maxU
      this.emit()
      return { fresh: fresh.length, refolded }
    })
  }

  /** Re-fold from the newest usable snapshot that predates every new event (and anything they correct). */
  private async refoldFrom(fresh: readonly Stored[]): Promise<Derived> {
    const all = await allEvents(this.local)
    const byId = new Map(all.map((e) => [e.id, e]))
    let t0 = Math.min(...fresh.map((e) => e.t))
    for (const e of fresh) if (e.k === 'fx') t0 = Math.min(t0, byId.get(e.ref)?.t ?? -Infinity)
    await dropSnapshotsFrom(this.local, t0)
    return foldFromBest(this.local, this.foldBig, all, t0)
  }

  /** Keep one snapshot per study day, so a re-fold never starts far back. */
  private async maybeSnapshot() {
    const day = studyDay(new Date(this.now()))
    if ((await getMeta<number>(this.local, 'snapDay')) === day) return
    await putSnapshot(this.local, day, this.derived)
    await setMeta(this.local, 'snapDay', day)
  }

  /** "Delete this piece": every version of it, here and on every other device once it's online. The log's setting comes first, so a crash after it still finishes the job at the next launch. */
  async deletePiece(of: string): Promise<void> {
    await this.record({ k: 'st', key: `${GONE}${of}`, val: true })
    await this.pieces?.sweep()
  }

  // ---------- backup ----------

  /** Everything on this device but drafts, as gzipped JSON. */
  async exportBackup(): Promise<Blob> {
    const events = (await allEvents(this.local)).sort(compareEvents)
    const json = JSON.stringify({ format: BACKUP_FORMAT, version: 1, exported: this.now(), writer: this.writer, events, ...(this.pieces ? { subs: this.pieces.pieces } : {}) })
    const stream = new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))
    return new Response(stream).blob()
  }

  /** Events by id, from this device's copy of the log (for the list of reported questions). */
  events(ids: readonly string[]): Promise<Stored[]> { return getEvents(this.local, ids) }

  /** When this device last saved a backup (for the 14-day nudge). */
  async lastBackup(): Promise<number | null> { return (await getMeta<number>(this.local, 'lastBackup')) ?? null }
  async markBackedUp(): Promise<void> { await setMeta(this.local, 'lastBackup', this.now()) }

  /**
   * The session in progress on this device, kept after every step so it
   * resumes if iOS closes the app. Device-only (never synced); the subject's
   * runner checks it's still current before using it.
   */
  async savedSession<T>(): Promise<T | null> { return (await getMeta<T>(this.local, 'session')) ?? null }
  async keepSession(snap: unknown): Promise<void> { await setMeta(this.local, 'session', snap ?? null) }

  /** Add a backup's events and writing (already-known ones are skipped), re-send the new ones, and rebuild. `unkept`: pieces of writing in it that this device has nowhere to keep. */
  importBackup(file: Blob): Promise<{ added: number; pieces?: number; unkept?: number }> {
    return this.serial(async () => {
      const text = await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text()
      const data = JSON.parse(text) as { format?: string; events?: unknown[]; subs?: unknown }
      if (data.format !== BACKUP_FORMAT || !Array.isArray(data.events)) throw new Error('This file is not a Brainsmithing backup.')
      // A malformed event would break every later fold (and so every launch): skip it.
      const ok = data.events.filter(wellFormed)
      const fresh = await putEvents(this.local, ok)
      if (fresh.length) {
        // The server may not have them (a backup from a device that never synced): send them all.
        await addOutbox(this.local, fresh.map((e) => e.id))
        await dropSnapshotsFrom(this.local, Math.min(...fresh.map((e) => e.t)))
        this.derived = await rebuild(this.local, this.foldBig, true)
        await this.maybeSnapshot()
        await this.flush()
        await this.refreshPending(false)
      }
      // After the events, which can say that a piece in the file has since been deleted, or that one here has.
      await this.pieces?.sweep()
      const pieces = (await this.pieces?.import(data.subs)) ?? 0
      const unkept = this.pieces ? 0 : new Set(restorable(data.subs, goneIn(this.derived)).map((p) => p.of)).size
      this.emit()
      return { added: fresh.length, ...(pieces ? { pieces } : {}), ...(unkept ? { unkept } : {}) }
    })
  }
}

export const BACKUP_FORMAT = 'brainsmithing-backup'

/** Folds this many events or more go to foldMany (a Web Worker in the app), so the screen never freezes. */
export const WORKER_MIN = 2000
export type FoldMany = (events: Stored[], from: Derived | undefined) => Promise<Derived>

/**
 * A snapshot can carry on only if it's this fold version, holds every stored
 * event up to its last one (another tab, or a crash mid-merge, can leave it
 * short), and nothing after it re-scores an event it already folded.
 */
async function usable(local: LocalStore, snap: Derived, rest: readonly Stored[]): Promise<boolean> {
  if (snap.fv !== FOLD_VERSION || typeof snap.n !== 'number') return false
  if (snap.last && (await countThrough(local, snap.last)) !== snap.n) return false
  return !needsRefold(snap, rest)
}

/** Fold from the newest usable snapshot before time t (all events when none is). */
async function foldFromBest(local: LocalStore, foldBig: FoldMany, all: readonly Stored[] | null, before = Infinity): Promise<Derived> {
  for (const snap of await snapshotsBefore(local, before)) {
    const after = snap.last ? (all ? all.filter((e) => e.t >= snap.last!.t) : await eventsFrom(local, snap.last.t)) : (all ?? await allEvents(local))
    const rest = snap.last ? after.filter((e) => compareEvents(e, snap.last!) > 0) : after
    if (await usable(local, snap, rest)) return foldBig([...rest], snap)
  }
  return foldBig(all ? [...all] : await allEvents(local), undefined)
}

async function rebuild(local: LocalStore, foldBig: FoldMany, fromScratch = false): Promise<Derived> {
  return fromScratch ? foldBig(await allEvents(local), undefined) : foldFromBest(local, foldBig, null)
}
