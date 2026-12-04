// The app's one door to the event log. It records each event on the device
// first (the app renders from that at once), queues it for Firestore, keeps
// derived state current, and merges what other devices wrote.

import { studyDay } from '../engine/day.ts'
import { FOLD_VERSION, fold, needsRefold, type Derived } from '../engine/fold.ts'
import type { Schedulers } from '../engine/fsrs.ts'
import type { SkillGraph } from '../engine/graph.ts'
import type { Ev, NewEv, Stored } from './events.ts'
import { compareEvents } from './ids.ts'
import {
  allEvents, dropSnapshotsFrom, eventsFrom, getEvents, getMeta, putEvents, putSnapshot, record, setMeta, snapshotBefore, writerId, type LocalStore,
} from './local.ts'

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
}

export interface SyncState {
  /** Writes this launch the server hasn't confirmed. */
  pending: number
  /** Set while anything is unconfirmed, kept across restarts: when it started. */
  unsyncedSince: number | null
  /** Writes the server refused (they are kept on the device). */
  failed: number
  lastSync: number | null
}

const strip = ({ id, ...ev }: Stored): Pending => ({ id, ev: ev as Ev })

export class EventStore {
  derived: Derived
  readonly writer: string
  sync: SyncState
  private remote: Remote | null = null
  private readonly listeners = new Set<() => void>()
  private chain: Promise<unknown> = Promise.resolve()
  private readonly local: LocalStore
  private readonly sch: Schedulers
  private readonly graph: SkillGraph | undefined
  private readonly foldBig: FoldMany
  private readonly now: () => number

  private constructor(local: LocalStore, sch: Schedulers, graph: SkillGraph | undefined, foldBig: FoldMany, writer: string, derived: Derived, sync: SyncState, now: () => number) {
    this.local = local
    this.sch = sch
    this.graph = graph
    this.foldBig = foldBig
    this.writer = writer
    this.derived = derived
    this.sync = sync
    this.now = now
  }

  /** Open the device's log and rebuild derived state from the newest snapshot plus later events. */
  static async open(opts: { local: LocalStore; sch: Schedulers; graph?: SkillGraph; random: () => number; now?: () => number; foldMany?: FoldMany; workerMin?: number }) {
    const { local, sch, graph } = opts
    const min = opts.workerMin ?? WORKER_MIN
    const foldBig: FoldMany = (evs, from) => (opts.foldMany && evs.length >= min ? opts.foldMany(evs, from) : Promise.resolve(fold(sch, evs, from, graph)))
    const writer = await writerId(local, opts.random)
    const derived = await rebuild(local, foldBig)
    const sync: SyncState = {
      pending: 0,
      unsyncedSince: (await getMeta<number>(local, 'unsyncedSince')) ?? null,
      failed: 0,
      lastSync: (await getMeta<number>(local, 'syncedU')) ?? null,
    }
    return new EventStore(local, sch, graph, foldBig, writer, derived, sync, opts.now ?? Date.now)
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

  /** Connect the server once signed in, push anything this device holds that it hasn't sent, then sync. */
  async connect(remote: Remote): Promise<void> {
    this.remote = remote
    if (this.sync.unsyncedSince !== null) void remote.waitForPending().then(() => this.markSynced())
    await this.pull()
  }

  record(ev: NewEv): Promise<Stored> {
    return this.serial(async () => {
      const s = await record(this.local, this.writer, ev, this.now())
      this.derived = fold(this.sch, [s], this.derived, this.graph)
      this.push([s])
      await this.maybeSnapshot()
      this.emit()
      return s
    })
  }

  private push(evs: Stored[]) {
    if (!this.remote || evs.length === 0) return
    this.sync.pending += evs.length
    if (this.sync.unsyncedSince === null) {
      this.sync.unsyncedSince = this.now()
      void setMeta(this.local, 'unsyncedSince', this.sync.unsyncedSince)
    }
    this.remote.append(evs.map(strip)).then(
      () => { this.sync.pending -= evs.length; if (this.sync.pending === 0) void this.remote?.waitForPending().then(() => this.markSynced()); this.emit() },
      () => { this.sync.pending -= evs.length; this.sync.failed += evs.length; this.emit() },
    )
  }

  private async markSynced() {
    if (this.sync.pending > 0) return
    this.sync.unsyncedSince = null
    await setMeta(this.local, 'unsyncedSince', null)
    this.emit()
  }

  /** Fetch what other devices wrote and merge it. Throws when offline (the device copy stays). */
  pull(): Promise<{ fresh: number; refolded: boolean }> {
    return this.serial(async () => {
      if (!this.remote) return { fresh: 0, refolded: false }
      const since = (await getMeta<number>(this.local, 'syncedU')) ?? null
      const { events, maxU } = await this.remote.fetchSince(since)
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

  /** Re-fold from the newest snapshot that predates every new event (and anything they correct). */
  private async refoldFrom(fresh: readonly Stored[]): Promise<Derived> {
    const byId = new Map((await allEvents(this.local)).map((e) => [e.id, e]))
    let t0 = Math.min(...fresh.map((e) => e.t))
    for (const e of fresh) if (e.k === 'fx') t0 = Math.min(t0, byId.get(e.ref)?.t ?? -Infinity)
    const snap = await validSnapshot(this.local, t0)
    await dropSnapshotsFrom(this.local, t0)
    const rest = snap?.last ? [...byId.values()].filter((e) => compareEvents(e, snap.last!) > 0) : [...byId.values()]
    return this.foldBig(rest, snap ?? undefined)
  }

  /** Keep one snapshot per study day, so a re-fold never starts far back. */
  private async maybeSnapshot() {
    const day = studyDay(new Date(this.now()))
    if ((await getMeta<number>(this.local, 'snapDay')) === day) return
    await putSnapshot(this.local, day, this.derived)
    await setMeta(this.local, 'snapDay', day)
  }

  // ---------- backup ----------

  /** Everything on this device as gzipped JSON. */
  async exportBackup(): Promise<Blob> {
    const events = (await allEvents(this.local)).sort(compareEvents)
    const json = JSON.stringify({ format: BACKUP_FORMAT, version: 1, exported: this.now(), writer: this.writer, events })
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

  /** Add a backup's events (already-known ones are skipped), re-send the new ones, and rebuild. */
  importBackup(file: Blob): Promise<{ added: number }> {
    return this.serial(async () => {
      const text = await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text()
      const data = JSON.parse(text) as { format?: string; events?: Stored[] }
      if (data.format !== BACKUP_FORMAT || !Array.isArray(data.events)) throw new Error('This file is not a Brainsmithing backup.')
      const ok = data.events.filter((e) => typeof e?.id === 'string' && typeof e.t === 'number' && typeof e.k === 'string')
      const fresh = await putEvents(this.local, ok)
      if (fresh.length) {
        await dropSnapshotsFrom(this.local, Math.min(...fresh.map((e) => e.t)))
        this.derived = await rebuild(this.local, this.foldBig, true)
        await this.maybeSnapshot()
        this.push(fresh)
      }
      this.emit()
      return { added: fresh.length }
    })
  }
}

export const BACKUP_FORMAT = 'brainsmithing-backup'

/** Folds this many events or more go to foldMany (a Web Worker in the app), so the screen never freezes. */
export const WORKER_MIN = 2000
export type FoldMany = (events: Stored[], from: Derived | undefined) => Promise<Derived>

async function validSnapshot(local: LocalStore, before = Infinity): Promise<Derived | null> {
  const s = await snapshotBefore(local, before)
  return s && s.fv === FOLD_VERSION ? s : null
}

async function rebuild(local: LocalStore, foldBig: FoldMany, fromScratch = false): Promise<Derived> {
  const snap = fromScratch ? null : await validSnapshot(local)
  const rest = snap?.last ? (await eventsFrom(local, snap.last.t)).filter((e) => compareEvents(e, snap.last!) > 0) : await allEvents(local)
  return foldBig(rest, snap ?? undefined)
}
