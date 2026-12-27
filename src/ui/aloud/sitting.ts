// One sitting with a task: which time through it is, what's been recorded, and
// which of it is on screen. The first take and the last are held here to compare;
// the ones between are only among the device's newest few. Each is kept as soon as
// it has stopped, and a deleted one is gone wherever it had got to by then.

import type { Recorder, Take } from '../../app/recorder.ts'
import type { SayTask } from '../../gen/aloud/kit.ts'
import type { TakeStore } from '../../sync/takes.ts'

/** A take of this sitting. `id` is its name in the store, once it's there; `kept` is false when the device wouldn't take it. */
export interface Mine { n: number; turn: number; take: Take; id?: string; kept?: boolean }
export interface Look {
  /** Saying it, or looking back at it. */
  stage: 'say' | 'check'
  /** Which time through, from 0, and how often this one has been said. */
  turn: number
  tries: number
  /** Whether the last time was recorded. Said without a recording, there's nothing of it to play. */
  taped: boolean
  first: Mine | null
  last: Mine | null
  /** One has just been deleted. */
  deleted: boolean
}

export class SaySitting {
  look: Look = { stage: 'say', turn: 0, tries: 0, taped: false, first: null, last: null, deleted: false }
  readonly recorder: Recorder
  private readonly task: SayTask
  private readonly store: Promise<Pick<TakeStore, 'add' | 'remove'> | null>
  private readonly now: () => number
  private readonly listeners = new Set<() => void>()
  private readonly gone = new Set<number>()
  private n = 0
  /** Takes are kept one after another, so that the first is there by name when the next comes. */
  private keeping: Promise<void> = Promise.resolve()
  constructor(task: SayTask, recorder: Recorder, store: Promise<Pick<TakeStore, 'add' | 'remove'> | null>, now: () => number = Date.now) {
    this.task = task; this.recorder = recorder; this.store = store; this.now = now
    recorder.onTake = (take) => this.took(take)
  }
  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  readonly read = (): Look => this.look
  private set(x: Partial<Look>) { this.look = { ...this.look, ...x }; for (const fn of this.listeners) fn() }

  /** Said, without a recording. */
  said(): void { this.set({ stage: 'check', taped: false, tries: this.look.tries + 1, deleted: false }) }
  again(): void { this.set({ stage: 'say', deleted: false }) }
  next(): void { this.set({ stage: 'say', turn: this.look.turn + 1, tries: 0, deleted: false }) }
  /** Off the page: a take that's going ends there, and isn't kept. */
  leave(): void { this.recorder.leave() }

  private took(take: Take) {
    const { look } = this, mine: Mine = { n: ++this.n, turn: look.turn, take }
    this.set({ stage: 'check', taped: true, tries: look.tries + 1, deleted: false, first: look.first ?? mine, last: mine })
    const at = this.now()
    this.keeping = this.keeping.then(() => this.keep(mine, at))
  }
  private async keep(mine: Mine, t: number): Promise<void> {
    if (this.gone.has(mine.n)) return
    const { first } = this.look, { take } = mine
    try {
      const store = await this.store
      if (!store) { this.mark(mine.n, { kept: false }); return }
      const { id } = await store.add({ task: this.task.id, title: this.task.title, t, ms: take.ms, type: take.type }, take.bytes, first?.id)
      this.mark(mine.n, { id, kept: true })
      if (this.gone.has(mine.n)) await store.remove(id)
    } catch { this.mark(mine.n, { kept: false }) }
  }
  private mark(n: number, x: Partial<Mine>) {
    const put = (m: Mine | null) => (m?.n === n ? { ...m, ...x } : m)
    this.set({ first: put(this.look.first), last: put(this.look.last) })
  }
  /** Off the screen and off the device, whether or not it had been kept yet. */
  drop(n: number): void {
    const { first, last } = this.look, mine = [first, last].find((m) => m?.n === n)
    if (!mine) return
    this.gone.add(n)
    const other = [first, last].find((m) => m && m.n !== n) ?? null
    this.set({ first: other, last: other, deleted: true })
    const { id } = mine
    if (id !== undefined) this.keeping = this.keeping.then(async () => { await (await this.store)?.remove(id) }).catch(() => undefined)
  }
  /** Everything so far is kept, or couldn't be. */
  settled(): Promise<void> { return this.keeping }
}
