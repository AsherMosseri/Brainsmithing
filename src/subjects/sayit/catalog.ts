// What a sitting of "Say it" is made of, and what the log hears of it. That's a
// mark for each thing said, as Out loud's tasks have: "placed" the first time and
// "rebuilt" after that. One the learner says they missed is "setback" instead,
// and comes back on another day. Got it and Close are the same to the log, and
// nothing about a recording is in it.

import type { Derived } from '../../engine/fold.ts'
import { lengthOf, type Bank, type Item, type Kind } from '../../gen/sayit/kit.ts'
import type { NewEv } from '../../sync/events.ts'

/** How it went, in the learner's own judgment. */
export type Rate = 'got' | 'close' | 'missed'
/** How many in a sitting. A goal is two or three turns by itself. */
export const SITTING: Readonly<Record<Kind, number>> = { back: 6, answer: 6, goal: 2 }
/** The most that come back in one sitting. */
export const BACK = 3

const saidOn = (d: Derived, id: string): number | undefined => d.marks[id]?.rebuilt ?? d.marks[id]?.placed
const missedOn = (d: Derived, id: string): number | undefined => d.marks[id]?.setback
const lastOn = (d: Derived, id: string): number => Math.max(saidOn(d, id) ?? -1, missedOn(d, id) ?? -1)
/** Missed the last day it was said, and that wasn't today. */
export const comesBack = (d: Derived, id: string, today: number): boolean => { const m = missedOn(d, id); return m !== undefined && m >= (saidOn(d, id) ?? -1) && m < today }
/** Whether the lesson it takes is done. */
export const taught = (d: Derived, x: Item): boolean => d.cards[x.lesson] !== undefined

/**
 * The next sitting: a few missed on another day, then what hasn't been said yet,
 * from lessons that are done before any others, and then what was said longest
 * ago. Lines to say back go from short to long, both in what's picked and in the
 * order they're asked.
 */
export function sittingOf(d: Derived, bank: Bank, kind: Kind, today: number): Item[] {
  const all = bank.of[kind], n = SITTING[kind], back = all.filter((x) => comesBack(d, x.id, today)).sort((a, b) => lastOn(d, a.id) - lastOn(d, b.id)).slice(0, BACK)
  const fresh = all.filter((x) => lastOn(d, x.id) < 0), known = fresh.filter((x) => taught(d, x)), rest = fresh.filter((x) => !taught(d, x))
  if (kind === 'back') known.sort((a, b) => lengthOf(a) - lengthOf(b))
  const old = all.filter((x) => lastOn(d, x.id) >= 0 && !back.includes(x)).sort((a, b) => lastOn(d, a.id) - lastOn(d, b.id))
  const picked = [...back, ...known, ...rest, ...old].slice(0, n)
  return kind === 'back' ? picked.sort((a, b) => lengthOf(a) - lengthOf(b)) : picked
}

export const ratedEvent = (d: Derived, id: string, rate: Rate): NewEv => ({ k: 'mk', skill: id, mark: rate === 'missed' ? 'setback' : saidOn(d, id) === undefined ? 'placed' : 'rebuilt' })
