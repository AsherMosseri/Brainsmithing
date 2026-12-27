// Recordings, on this device and nowhere else. They aren't synced, aren't in a
// backup, and the log never hears of them. This file has no way to send one.
//
// They have a database of their own, opened when "Out loud" is. The log's stays
// exactly as it was, so there's nothing to upgrade and no other tab to wait for.
// The sound is kept as plain bytes, which every browser's database can hold, and
// apart from what a list needs, so a list doesn't read six recordings.

import { done, req } from './local.ts'

/** The newest are kept, this many. */
export const KEEP = 6

export interface KeptTake {
  /** The time it was kept, and a number if two were kept in the same millisecond. */
  id: string
  /** The task, and what it was called then. */
  task: string
  title: string
  /** When, and how long, in ms. */
  t: number
  ms: number
  /** "audio/mp4" */
  type: string
}

function connect(name: string, idb: IDBFactory, wait: number): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = idb.open(name, 1)
    let late = false
    const timer = setTimeout(() => { late = true; reject(new Error('the database didn’t open in time')) }, wait)
    open.onupgradeneeded = () => { open.result.createObjectStore('about', { keyPath: 'id' }); open.result.createObjectStore('sound') }
    open.onsuccess = () => { clearTimeout(timer); if (late) open.result.close(); else resolve(open.result) }
    open.onerror = () => { clearTimeout(timer); reject(open.error) }
  })
}
const BOTH = ['about', 'sound']

export class TakeStore {
  /** Newest first. */
  takes: readonly KeptTake[] = []
  private readonly listeners = new Set<() => void>()
  private channel: BroadcastChannel | null = null
  private db: IDBDatabase
  private readonly connect: () => Promise<IDBDatabase>
  private constructor(db: IDBDatabase, connect: () => Promise<IDBDatabase>) { this.connect = connect; this.db = db; this.watch() }

  static async open(name = 'brainsmithing-aloud', idb: IDBFactory = indexedDB, channel?: string, wait = 5000): Promise<TakeStore> {
    const again = () => connect(name, idb, wait), s = new TakeStore(await again(), again)
    if (channel && typeof BroadcastChannel === 'function') {
      s.channel = new BroadcastChannel(channel)
      s.channel.onmessage = () => { void s.reload().catch(() => undefined) }
    }
    await s.reload()
    return s
  }
  private watch() {
    // A later version of the app that changes this database shouldn't wait for this tab.
    this.db.onversionchange = () => this.db.close()
  }
  /** One transaction, all of it or none. A phone can close a database under an app left in the background: it's opened again first. */
  private async tx<T>(stores: string[], mode: IDBTransactionMode, work: (tx: IDBTransaction) => Promise<T>): Promise<T> {
    let tx: IDBTransaction
    try { tx = this.db.transaction(stores, mode) } catch { this.db = await this.connect(); this.watch(); tx = this.db.transaction(stores, mode) }
    try { return await work(tx) } catch (e) {
      try { tx.abort() } catch { /* it's over already */ }
      throw e
    }
  }

  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  readonly read = (): readonly KeptTake[] => this.takes
  private show(takes: readonly KeptTake[]) { this.takes = [...takes].sort((a, b) => b.t - a.t || (a.id < b.id ? 1 : -1)); for (const fn of this.listeners) fn() }
  private async reload(): Promise<void> { this.show(await this.tx(['about'], 'readonly', (tx) => req(tx.objectStore('about').getAll() as IDBRequest<KeptTake[]>))) }

  /** Keeps one, and lets the oldest go past the newest six: but not `spare`, the first take of the task that's still on screen. Rejects, with nothing changed, when the device has no room. */
  async add(x: Omit<KeptTake, 'id'>, bytes: ArrayBuffer, spare?: string): Promise<KeptTake> {
    const kept = await this.tx(BOTH, 'readwrite', async (tx) => {
      const about = tx.objectStore('about'), sound = tx.objectStore('sound'), ended = done(tx)
      // Should it fail, whoever waits on `ended` below hears of it; until then nobody is.
      ended.catch(() => undefined)
      const all = await req(about.getAll() as IDBRequest<KeptTake[]>)
      let n = 0
      while (all.some((y) => y.id === `${x.t}_${n}`)) n++
      const one: KeptTake = { id: `${x.t}_${n}`, task: x.task, title: x.title, t: x.t, ms: x.ms, type: x.type }
      const old = all.filter((y) => y.id !== spare).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)).slice(0, Math.max(0, all.length + 1 - KEEP))
      for (const y of old) { about.delete(y.id); sound.delete(y.id) }
      about.put(one); sound.put(bytes, one.id)
      await ended
      return { one, all: [...all.filter((y) => !old.includes(y)), one] }
    })
    this.show(kept.all)
    this.channel?.postMessage(1)
    return kept.one
  }
  /** The sound of one, or null if it's gone. */
  async bytes(id: string): Promise<ArrayBuffer | null> {
    return (await this.tx(['sound'], 'readonly', (tx) => req(tx.objectStore('sound').get(id) as IDBRequest<ArrayBuffer | undefined>))) ?? null
  }
  async remove(id: string): Promise<void> {
    await this.tx(BOTH, 'readwrite', (tx) => { for (const s of BOTH) tx.objectStore(s).delete(id); return done(tx) })
    this.show(this.takes.filter((x) => x.id !== id))
    this.channel?.postMessage(1)
  }
  async clear(): Promise<void> {
    await this.tx(BOTH, 'readwrite', (tx) => { for (const s of BOTH) tx.objectStore(s).clear(); return done(tx) })
    this.show([])
    this.channel?.postMessage(1)
  }
}
