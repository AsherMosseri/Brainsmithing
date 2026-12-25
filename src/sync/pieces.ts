// Finished writing, and drafts. A finished piece never changes: each version
// is one submission, users/{uid}/subs/{id}, created once and kept until its
// owner deletes it. Drafts never leave the device. Neither is in the event log,
// which only says that a task was finished.
//
// They have a database of their own beside the log's. The log's stays exactly as it
// was, so an older version of the app can still open it if a newer one is taken
// back, and no other tab has to close first.
//
// Deleting is a setting in the log, "gone.<piece>", plus a delete on the server.
// The setting reaches every device, whatever each one was doing at the time, and
// any device that finds a deleted piece, in its own copy or on the server,
// removes it. So a piece can't come back from a device that was offline.

import type { Derived } from '../engine/fold.ts'
import { done, req } from './local.ts'

/** One version of a piece, as it's kept here and on the server. */
export interface Piece {
  /** `${of}_${n}` */
  id: string
  /** The piece it's a version of: this device's id and the time, "wabc12_lx3k2j9". */
  of: string
  n: 1 | 2
  /** The task, its version, its title and what it asked, so a piece can be read long after its task has changed. */
  task: string
  cv: number
  title: string
  prompt: string
  text: string
  words: number
  t: number
}
export interface Draft {
  task: string
  text: string
  /** The first version, once a second is being written. */
  first?: string
  /** Which screen it was left on. */
  stage: 'write' | 'look' | 'examples' | 'again'
  /** Questions ticked, by place. */
  ticks: number[]
  at: number
}
/** The server's side of submissions. Each call resolves once the server has it. */
export interface PieceRemote {
  /** Resolves too when the server already has this piece. */
  put(p: Piece): Promise<void>
  /** Deleting one that isn't there is fine. */
  remove(id: string): Promise<void>
  fetchSince(sinceMs: number | null): Promise<{ pieces: unknown[]; maxU: number }>
}

/** Far past the longest task (300 words is about 1,800 characters), and far under Firestore's limit of a megabyte. */
export const MAX_CHARS = 12_000
const PIECE_ID = /^(w[a-z0-9]{5}_[a-z0-9]{1,12})_([12])$/

/** A piece as a backup or the server could hand it over. */
export function wellFormedPiece(x: unknown): x is Piece {
  const p = x as Partial<Piece> | null
  if (!p || typeof p.id !== 'string') return false
  const m = PIECE_ID.exec(p.id)
  return m !== null && p.of === m[1] && p.n === Number(m[2]) && typeof p.text === 'string' && p.text.length <= MAX_CHARS && p.text.trim() !== ''
    && typeof p.task === 'string' && typeof p.title === 'string' && typeof p.prompt === 'string' && Number.isFinite(p.words) && Number.isFinite(p.t) && Number.isFinite(p.cv)
}
const clean = ({ id, of, n, task, cv, title, prompt, text, words, t }: Piece): Piece => ({ id, of, n, task, cv, title, prompt, text, words, t })

export const GONE = 'gone.'
/** The pieces deleted on any device, from the log. */
export const goneIn = (d: Derived): ReadonlySet<string> => new Set(Object.keys(d.settings).filter((k) => k.startsWith(GONE) && d.settings[k].val === true).map((k) => k.slice(GONE.length)))

type Op = 'put' | 'del'

export class PieceStore {
  /** Every version kept here, oldest first. */
  pieces: readonly Piece[] = []
  drafts: ReadonlyMap<string, Draft> = new Map()
  /** Waiting for the server: pieces to send, and to delete. */
  pending = 0
  /** The pieces the log says are deleted; the event store sets it. */
  gone: () => ReadonlySet<string> = () => new Set()
  private remote: PieceRemote | null = null
  private readonly inflight = new Map<string, Op>()
  private syncing: Promise<void> | null = null
  private channel: BroadcastChannel | null = null
  private readonly listeners = new Set<() => void>()
  private db: IDBDatabase
  private constructor(db: IDBDatabase) { this.db = db }

  static async open(name = 'brainsmithing-writing', idb: IDBFactory = indexedDB, channel?: string): Promise<PieceStore> {
    const connect = async () => {
      const open = idb.open(name, 1)
      open.onupgradeneeded = () => {
        const db = open.result
        db.createObjectStore('pieces', { keyPath: 'id' })
        db.createObjectStore('drafts', { keyPath: 'task' })
        db.createObjectStore('outbox')
        db.createObjectStore('meta')
      }
      return req(open)
    }
    const s = new PieceStore(await connect())
    // iOS can close a database under an app left in the background: open it again in place, as the log's does.
    const watch = () => {
      s.db.onclose = () => { void connect().then((db) => { s.db = db; watch() }, () => undefined) }
      // A later version of the app that changes this database shouldn't wait for this tab.
      s.db.onversionchange = () => s.db.close()
    }
    watch()
    if (channel && typeof BroadcastChannel === 'function') {
      s.channel = new BroadcastChannel(channel)
      s.channel.onmessage = () => { void s.reload() }
    }
    await s.reload()
    return s
  }

  subscribe(fn: () => void): () => void { this.listeners.add(fn); return () => this.listeners.delete(fn) }
  private emit() { for (const fn of this.listeners) fn() }
  private changed() { this.channel?.postMessage(1) }

  /** Reads everything again: at the start, and when another tab has changed something. */
  private async reload(): Promise<void> {
    const tx = this.db.transaction(['pieces', 'drafts', 'outbox'])
    const [pieces, drafts, pending] = await Promise.all([req(tx.objectStore('pieces').getAll() as IDBRequest<Piece[]>), req(tx.objectStore('drafts').getAll() as IDBRequest<Draft[]>), req(tx.objectStore('outbox').count())])
    this.pieces = pieces.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1))
    this.drafts = new Map(drafts.map((x) => [x.task, x]))
    this.pending = pending
    this.emit()
  }

  // ---------- drafts ----------

  /** Saves a draft as it is now. Rejects when the device won't (no room left), so the screen can say so. */
  async keepDraft(d: Draft): Promise<void> {
    const tx = this.db.transaction('drafts', 'readwrite')
    tx.objectStore('drafts').put(d)
    await done(tx)
    this.drafts = new Map([...this.drafts, [d.task, d]])
    this.emit()
  }
  /** The draft as it's stored now: another tab may have changed it. */
  async freshDraft(task: string): Promise<Draft | undefined> {
    return req(this.db.transaction('drafts').objectStore('drafts').get(task) as IDBRequest<Draft | undefined>)
  }
  async dropDraft(task: string): Promise<void> {
    const tx = this.db.transaction('drafts', 'readwrite')
    tx.objectStore('drafts').delete(task)
    await done(tx)
    this.drafts = new Map([...this.drafts].filter(([k]) => k !== task))
    this.emit()
    this.changed()
  }

  // ---------- pieces ----------

  /** Keeps a finished piece, one or two versions of it, and lets its draft go: all of it or none. */
  async save(writer: string, about: Pick<Piece, 'task' | 'cv' | 'title' | 'prompt'>, versions: readonly { text: string; words: number }[], now = Date.now()): Promise<{ of: string; words: number }> {
    if (!versions.length || versions.length > 2 || versions.some((v) => !v.text.trim() || v.text.length > MAX_CHARS)) throw new Error('nothing to keep, or too much')
    const taken = new Set(this.pieces.map((p) => p.of))
    let t = now
    while (taken.has(`${writer}_${t.toString(36)}`)) t++
    const of = `${writer}_${t.toString(36)}`
    const made = versions.map(({ text, words }, i): Piece => ({ id: `${of}_${i + 1}`, of, n: (i + 1) as 1 | 2, task: about.task, cv: about.cv, title: about.title, prompt: about.prompt, text, words, t }))
    const tx = this.db.transaction(['pieces', 'outbox', 'drafts'], 'readwrite')
    for (const p of made) { tx.objectStore('pieces').put(p); tx.objectStore('outbox').put('put' satisfies Op, p.id) }
    tx.objectStore('drafts').delete(about.task)
    await done(tx)
    await this.reload()
    this.changed()
    void this.push()
    return { of, words: made.at(-1)!.words }
  }

  /** Removes pieces here, and queues the same on the server. The log's "gone" setting comes first (EventStore.deletePiece). */
  async remove(ofs: ReadonlySet<string>): Promise<void> {
    const ids = this.pieces.filter((p) => ofs.has(p.of)).map((p) => p.id)
    if (!ids.length) return
    await this.queueDeletes(ids)
    this.changed()
    void this.push()
  }
  private async queueDeletes(ids: readonly string[]): Promise<void> {
    const tx = this.db.transaction(['pieces', 'outbox'], 'readwrite')
    for (const id of ids) { tx.objectStore('pieces').delete(id); tx.objectStore('outbox').put('del' satisfies Op, id) }
    await done(tx)
    await this.reload()
  }
  /** Removes whatever the log says was deleted, here or on another device. */
  sweep(): Promise<void> { return this.remove(this.gone()) }

  /** Pieces from a backup: new ones that haven't been deleted, sent on to the server too. */
  async import(all: unknown): Promise<number> {
    const have = new Set(this.pieces.map((p) => p.id)), gone = this.gone()
    const fresh = (Array.isArray(all) ? all : []).filter(wellFormedPiece).filter((p) => !have.has(p.id) && !gone.has(p.of)).map(clean)
    if (!fresh.length) return 0
    const tx = this.db.transaction(['pieces', 'outbox'], 'readwrite')
    for (const p of fresh) { tx.objectStore('pieces').put(p); tx.objectStore('outbox').put('put' satisfies Op, p.id) }
    await done(tx)
    await this.reload()
    this.changed()
    void this.push()
    return new Set(fresh.map((p) => p.of)).size
  }

  // ---------- the server ----------

  /** Signed in: from now on what's saved is sent at once. What was waiting goes with the next sync, after the log has said what's been deleted. */
  attach(remote: PieceRemote): void { this.remote = remote }
  detach(): void { this.remote = null; this.inflight.clear() }

  /** Everything waiting, sent or deleted. Nothing here waits for the server's answer: offline, it comes when it comes. */
  private async push(): Promise<void> {
    const remote = this.remote
    if (!remote) return
    const tx = this.db.transaction(['outbox', 'pieces']), box = tx.objectStore('outbox')
    const [ids, ops] = await Promise.all([req(box.getAllKeys()) as Promise<string[]>, req(box.getAll()) as Promise<Op[]>])
    ids.forEach((id, i) => {
      const op = ops[i], piece = this.pieces.find((p) => p.id === id)
      if (this.inflight.get(id) === op) return
      this.inflight.set(id, op)
      const over = () => { if (this.inflight.get(id) === op) this.inflight.delete(id) }
      const sent = op === 'del' ? remote.remove(id) : piece ? remote.put(clean(piece)) : Promise.resolve()
      sent.then(() => { over(); return this.settled(id, op) }, over).catch(() => undefined)
    })
  }
  /** The server has it. Only what it confirmed is crossed off: a piece deleted while it was being sent still has its delete to come. */
  private async settled(id: string, op: Op): Promise<void> {
    const tx = this.db.transaction('outbox', 'readwrite'), box = tx.objectStore('outbox')
    if ((await req(box.get(id))) === op) box.delete(id)
    await done(tx)
    this.pending = await req(this.db.transaction('outbox').objectStore('outbox').count())
    this.emit()
  }

  /** After the log has been fetched: remove what's been deleted, send what's waiting, and fetch what other devices wrote. One at a time. Throws when offline. */
  sync(): Promise<void> {
    this.syncing ??= this.syncNow().finally(() => { this.syncing = null })
    return this.syncing
  }
  private async syncNow(): Promise<void> {
    const remote = this.remote
    if (!remote) return
    await this.sweep()
    void this.push()
    const since = (await req(this.db.transaction('meta').objectStore('meta').get('syncedU') as IDBRequest<number | undefined>)) ?? null
    const got = await remote.fetchSince(since)
    if (this.remote !== remote) return
    const have = new Set(this.pieces.map((p) => p.id)), gone = this.gone(), found = got.pieces.filter(wellFormedPiece)
    // Sent by a device that hadn't heard it was deleted: delete it again.
    const back = found.filter((p) => gone.has(p.of)).map((p) => p.id), fresh = found.filter((p) => !gone.has(p.of) && !have.has(p.id))
    const tx = this.db.transaction(['pieces', 'meta'], 'readwrite')
    for (const p of fresh) tx.objectStore('pieces').put(clean(p))
    tx.objectStore('meta').put(Math.max(got.maxU, since ?? 0), 'syncedU')
    await done(tx)
    if (back.length) { await this.queueDeletes(back); void this.push() } else if (fresh.length) await this.reload()
    if (fresh.length || back.length) this.changed()
  }
}

export interface Written { of: string; task: string; title: string; prompt: string; t: number; versions: readonly Piece[] }
/** Pieces with their versions together, newest first. */
export function written(pieces: readonly Piece[]): Written[] {
  const by = new Map<string, Piece[]>()
  for (const p of pieces) by.set(p.of, [...(by.get(p.of) ?? []), p])
  return [...by.values()].map((vs) => { const versions = [...vs].sort((a, b) => a.n - b.n), [p] = versions; return { of: p.of, task: p.task, title: p.title, prompt: p.prompt, t: p.t, versions } }).sort((a, b) => b.t - a.t)
}
