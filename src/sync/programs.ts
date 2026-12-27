// The Java programs being written, on this device. They aren't synced, aren't in
// a backup, and the log only hears that one was finished.
//
// They have a database of their own, as recordings and writing do, so the log's
// stays as it was. Every change is saved as it's made: there's no timer to wait
// out, and nothing left to do when the app is closed or falls over. Where the
// device won't keep anything, what's typed stays in memory and the page says so.

import { done, req } from './local.ts'

export interface KeptProgram {
  /** "the.tip" for one of the page's own, "own." and a time for one from the blank page. */
  id: string
  /** What someone called it. Only on their own. */
  name?: string
  text: string
  /** The step it's at, and the furthest one opened, from 0. */
  step: number
  far: number
  /** What was tried on each step: how many different tries that didn't pass, and how many hints were opened. */
  tries?: Readonly<Record<number, number>>
  hints?: Readonly<Record<number, number>>
  /** When it last changed. Always later than the time before, so another tab can tell which is newer. */
  at: number
}

function connect(name: string, idb: IDBFactory, wait: number): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = idb.open(name, 1)
    let late = false
    const timer = setTimeout(() => { late = true; reject(new Error('the database didn’t open in time')) }, wait)
    open.onupgradeneeded = () => { open.result.createObjectStore('programs', { keyPath: 'id' }) }
    open.onsuccess = () => { clearTimeout(timer); if (late) open.result.close(); else resolve(open.result) }
    open.onerror = () => { clearTimeout(timer); reject(open.error) }
  })
}
/** One as it could come out of the database, whatever version of the app put it in. */
const sound = (x: KeptProgram): KeptProgram => ({ ...x, text: String(x.text ?? ''), step: Number(x.step) || 0, far: Math.max(Number(x.far) || 0, Number(x.step) || 0), at: Number(x.at) || 0 })

export class ProgramStore {
  all: ReadonlyMap<string, KeptProgram> = new Map()
  /** The last save, or the last try at one, didn't work. */
  failing = false
  private readonly listeners = new Set<() => void>()
  private db: IDBDatabase | null = null
  private readonly connect: (() => Promise<IDBDatabase>) | null
  private channel: BroadcastChannel | null = null
  /** Changed since the device last took them. */
  private readonly held = new Set<string>()
  private last: Promise<void> = Promise.resolve()
  private constructor(connect: (() => Promise<IDBDatabase>) | null) { this.connect = connect; this.failing = connect === null }

  static async open(name = 'brainsmithing-programs', idb: IDBFactory = indexedDB, channel?: string, wait = 5000): Promise<ProgramStore> {
    const s = new ProgramStore(() => connect(name, idb, wait))
    s.db = await s.connect!()
    s.watch()
    if (channel && typeof BroadcastChannel === 'function') {
      s.channel = new BroadcastChannel(channel)
      s.channel.onmessage = () => { void s.back() }
    }
    await s.reload()
    return s
  }
  /** Where the device has no place for them: they last until the app is closed. */
  static memory(): ProgramStore { return new ProgramStore(null) }

  private watch() {
    const { db } = this
    if (!db) return
    // A phone can close a database under an app left in the background. The next use opens it again.
    db.onclose = () => { if (this.db === db) this.db = null }
    // A later version of the app that changes this database shouldn't wait for this tab.
    db.onversionchange = () => { db.close(); if (this.db === db) this.db = null }
  }
  private async tx<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore, tx: IDBTransaction) => Promise<T>): Promise<T> {
    if (!this.connect) throw new Error('nothing is kept here')
    let tx: IDBTransaction
    try { tx = this.db!.transaction('programs', mode) } catch { this.db = await this.connect(); this.watch(); tx = this.db.transaction('programs', mode) }
    try { return await work(tx.objectStore('programs'), tx) } catch (e) {
      try { tx.abort() } catch { /* it's over already */ }
      throw e
    }
  }

  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  readonly read = (): ReadonlyMap<string, KeptProgram> => this.all
  private show(all: ReadonlyMap<string, KeptProgram>) { this.all = all; for (const fn of this.listeners) fn() }
  private async reload(): Promise<void> {
    const kept = await this.tx('readonly', (s) => req(s.getAll() as IDBRequest<KeptProgram[]>)), all = new Map(kept.map((x) => [x.id, sound(x)]))
    // What this tab has that the device doesn't yet, or has newer, stays.
    for (const id of this.held) { const mine = this.all.get(id); if (mine && mine.at > (all.get(id)?.at ?? 0)) all.set(id, mine) }
    this.show(all)
  }

  /** Keeps one as it is now. It shows at once; `settled` waits for the device. */
  keep(x: Omit<KeptProgram, 'at'>, now = Date.now()): KeptProgram {
    const kept: KeptProgram = { ...x, at: Math.max(now, (this.all.get(x.id)?.at ?? 0) + 1) }
    this.held.add(x.id)
    this.show(new Map(this.all).set(x.id, kept))
    this.save()
    return kept
  }
  /** Puts what's waiting on the device, one after another in the order it came. */
  private save(): void {
    this.last = this.last.then(async () => {
      const ids = [...this.held], xs = ids.flatMap((id) => this.all.get(id) ?? [])
      if (!xs.length) return
      try {
        await this.tx('readwrite', async (s, tx) => { const ended = done(tx); ended.catch(() => undefined); for (const x of xs) s.put(x); await ended })
        for (const x of xs) if (this.all.get(x.id) === x) this.held.delete(x.id)
        this.say(false)
        this.channel?.postMessage(1)
      } catch { this.say(true) }
    })
  }
  private say(failing: boolean) { if (failing !== this.failing) { this.failing = failing; this.show(new Map(this.all)) } }
  /** Everything so far is on the device, or couldn't be put there. */
  settled(): Promise<void> { return this.last }

  /** Deletes one for good. Rejects, with nothing changed, when the device won't. */
  async remove(id: string): Promise<void> {
    if (this.connect) { await this.last; await this.tx('readwrite', async (s, tx) => { const ended = done(tx); ended.catch(() => undefined); s.delete(id); await ended }) }
    this.held.delete(id)
    const all = new Map(this.all)
    all.delete(id)
    this.show(all)
    this.channel?.postMessage(1)
  }
  /** Back in this tab, or told that another one saved: take up what's newer there, and try again what wouldn't save. */
  async back(): Promise<void> {
    if (!this.connect) return
    if (this.held.size) this.save()
    await this.last
    await this.reload().catch(() => undefined)
  }
}
