// What was written by hand, on this device and nowhere else: the newest try of
// each letter, and the newest two fast copies. It isn't synced, isn't in a
// backup, and the log never hears of it. This file has no way to send any.
//
// It has a database of its own, opened when "Handwriting" is, as recordings do
// (takes.ts), so the log's stays as it was.

import type { InkStroke } from '../app/ink.ts'
import { done, req } from './local.ts'

export interface KeptInk {
  /** A letter's id, or "fast.neat" and "fast.quick". */
  id: string
  t: number
  strokes: readonly InkStroke[]
  /** How wide its paper was, in units. */
  wide: number
  /** For a fast copy: which text, how many letters of it, and how long, in ms. */
  of?: string
  letters?: number
  ms?: number
}
/** On the device: one row of numbers for each stroke, three to a point. */
interface Row extends Omit<KeptInk, 'strokes'> { ink: Float32Array[] }
const pack = ({ strokes, ...x }: KeptInk): Row => ({ ...x, ink: strokes.map((s) => Float32Array.from(s.flat())) })
const unpack = ({ ink, ...x }: Row): KeptInk => ({ ...x, strokes: ink.map((f) => Array.from({ length: Math.floor(f.length / 3) }, (_, i) => [f[3 * i], f[3 * i + 1], f[3 * i + 2]] as const)) })

function connect(name: string, idb: IDBFactory, wait: number): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = idb.open(name, 1)
    let late = false
    const timer = setTimeout(() => { late = true; reject(new Error('the database didn’t open in time')) }, wait)
    open.onupgradeneeded = () => { open.result.createObjectStore('ink', { keyPath: 'id' }) }
    open.onsuccess = () => { clearTimeout(timer); if (late) open.result.close(); else resolve(open.result) }
    open.onerror = () => { clearTimeout(timer); reject(open.error) }
  })
}

export class InkStore {
  /** What's kept, by id. Its strokes are fetched only when they're wanted. */
  ids: ReadonlySet<string> = new Set()
  private readonly listeners = new Set<() => void>()
  private channel: BroadcastChannel | null = null
  private db: IDBDatabase
  private readonly connect: () => Promise<IDBDatabase>
  private constructor(db: IDBDatabase, connect: () => Promise<IDBDatabase>) { this.connect = connect; this.db = db; this.watch() }
  static async open(name = 'brainsmithing-hand', idb: IDBFactory = indexedDB, channel?: string, wait = 5000): Promise<InkStore> {
    const again = () => connect(name, idb, wait), s = new InkStore(await again(), again)
    if (channel && typeof BroadcastChannel === 'function') {
      s.channel = new BroadcastChannel(channel)
      s.channel.onmessage = () => { void s.reload().catch(() => undefined) }
    }
    await s.reload()
    return s
  }
  // A later version of the app that changes this database shouldn't wait for this tab.
  private watch() { this.db.onversionchange = () => this.db.close() }
  /** One transaction, all of it or none. A phone can close a database under an app left in the background: it's opened again first. */
  private async tx<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore, tx: IDBTransaction) => Promise<T>): Promise<T> {
    let tx: IDBTransaction
    try { tx = this.db.transaction('ink', mode) } catch { this.db = await this.connect(); this.watch(); tx = this.db.transaction('ink', mode) }
    try { return await work(tx.objectStore('ink'), tx) } catch (e) {
      try { tx.abort() } catch { /* it's over already */ }
      throw e
    }
  }
  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  readonly read = (): ReadonlySet<string> => this.ids
  private show(ids: Iterable<string>) { this.ids = new Set(ids); for (const fn of this.listeners) fn() }
  private async reload(): Promise<void> { this.show(await this.tx('readonly', (s) => req(s.getAllKeys() as IDBRequest<string[]>))) }

  /** Takes the place of the one before. Rejects, with that one still there, when the device has no room. */
  async put(x: KeptInk): Promise<void> {
    await this.tx('readwrite', (s, tx) => { s.put(pack(x)); return done(tx) })
    this.show([...this.ids, x.id]); this.channel?.postMessage(1)
  }
  async get(id: string): Promise<KeptInk | null> { const r = await this.tx('readonly', (s) => req(s.get(id) as IDBRequest<Row | undefined>)); return r ? unpack(r) : null }
  async remove(id: string): Promise<void> {
    await this.tx('readwrite', (s, tx) => { s.delete(id); return done(tx) })
    this.show([...this.ids].filter((x) => x !== id)); this.channel?.postMessage(1)
  }
  async clear(): Promise<void> {
    await this.tx('readwrite', (s, tx) => { s.clear(); return done(tx) })
    this.show([]); this.channel?.postMessage(1)
  }
}
