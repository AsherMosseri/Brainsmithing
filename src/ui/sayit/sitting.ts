// One sitting of "Say it": which item, which turn of it, whether it's being said
// or looked back at, and the one take there is. A take is held here and nowhere
// else, and it's gone as soon as there's another, the next turn, or a way out.

import type { Recorder, Take } from '../../app/recorder.ts'
import type { Item, Turn } from '../../gen/sayit/kit.ts'
import type { Rate } from '../../subjects/sayit/catalog.ts'

export interface Look {
  /** Which item, and which turn of it, from 0. */
  at: number
  turn: number
  /** Saying it, or looking back at it. */
  stage: 'say' | 'look'
  /** Which time through this turn. */
  tries: number
  /** What's been asked for on this turn: to hear it, to see its words, and the words to use. */
  heard: boolean
  words: boolean
  hint: boolean
  take: Take | null
  /** Any take at all in this sitting, and how many were missed. */
  taped: boolean
  missed: number
  over: boolean
}
const FRESH = { turn: 0, stage: 'say', tries: 0, heard: false, words: false, hint: false, take: null } as const

export class SayItSitting {
  look: Look = { at: 0, ...FRESH, taped: false, missed: 0, over: false }
  readonly items: readonly Item[]
  readonly recorder: Recorder
  private readonly onRate: (x: Item, rate: Rate) => void
  private readonly listeners = new Set<() => void>()
  constructor(items: readonly Item[], recorder: Recorder, onRate: (x: Item, rate: Rate) => void) {
    this.items = items; this.recorder = recorder; this.onRate = onRate
    recorder.onTake = (take) => this.set({ stage: 'look', take, taped: true })
  }
  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  readonly read = (): Look => this.look
  private set(x: Partial<Look>) { this.look = { ...this.look, ...x }; for (const fn of this.listeners) fn() }

  get item(): Item { return this.items[Math.min(this.look.at, this.items.length - 1)] }
  get now(): Turn { return this.item.turns[this.look.turn] }
  /** The last turn of its item, which is where it's asked how it went. */
  get last(): boolean { return this.look.turn === this.item.turns.length - 1 }

  hear(): void { if (!this.look.heard) this.set({ heard: true }) }
  show(what: 'words' | 'hint'): void { this.set({ [what]: true }) }
  /** Said, without a recording. What was wrong with the microphone has been read by then, and isn't said again on the next one. */
  said(): void { if (this.look.stage === 'say') { this.recorder.leave(); this.set({ stage: 'look', take: null }) } }
  again(): void { this.set({ stage: 'say', take: null, tries: this.look.tries + 1 }) }
  /** On to the next turn of a goal. */
  next(): void { if (this.look.stage === 'look' && !this.last) this.set({ ...FRESH, turn: this.look.turn + 1 }) }
  /** How it went, and on to the next item, or the end. */
  rate(rate: Rate): void {
    const { look } = this
    if (look.stage !== 'look' || !this.last || look.over) return
    this.onRate(this.item, rate)
    const missed = look.missed + Number(rate === 'missed')
    this.set(look.at + 1 < this.items.length ? { ...FRESH, at: look.at + 1, missed } : { over: true, take: null, missed })
  }
  /** Off the page: a take that's going ends there, and none is kept. */
  leave(): void { this.recorder.leave(); this.look = { ...this.look, take: null } }
}
