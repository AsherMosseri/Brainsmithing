// What reading takes from a session. The plan's shares inside English are
// reading 35, grammar 25, vocabulary 20 and writing 20. Vocabulary has its own
// places: the review, the close, and word parts' turn. What's left of English's
// turns goes to reading, grammar and writing (writing/plan.ts), 35 to 25 to 20.
// The day's plan (mental/plan.ts) decides whether there's room.

import type { Derived } from '../../engine/fold.ts'
import type { Block } from '../../engine/session.ts'
import { ENGLISH } from '../english/catalog.ts'
import { VOCAB } from '../words/catalog.ts'
import { WRITING } from '../writing/catalog.ts'
import { anyLeft, levelNow, READ_S, READING, READING_TURN, SHORT_A_TURN } from './catalog.ts'

export const SHARE = { reading: 35, grammar: 25 } as const
export const SHORTS_S = SHORT_A_TURN * READ_S.s
/** Study days from one reading to the next, at least: time to spare every day doesn't make it all reading. */
export const READ_EVERY = 2

const dives = (d: Derived, id: string) => new Set(d.marks[id]?.dives ?? [])
/** The days English's turn went to grammar, over the two weeks a mark keeps: the ones that weren't reading's, writing's or word parts'. */
export function grammarDays(d: Derived): number[] {
  const others = [READING_TURN, WRITING, VOCAB].map((id) => dives(d, id))
  return [...dives(d, ENGLISH)].filter((day) => !others.some((x) => x.has(day)))
}
/** Whether reading has had less than its share beside grammar, over the same two weeks. With writing on, writing/plan.ts decides among the three. */
export const readingBehind = (d: Derived): boolean => dives(d, READING).size * SHARE.grammar <= grammarDays(d).length * SHARE.reading
/** Whether a day may have reading in it at all. */
export function readable(d: Derived, today: number): boolean {
  const last = d.marks[READING]?.dives?.at(-1)
  return (last === undefined || today - last >= READ_EVERY) && (anyLeft(d, today, 's') || anyLeft(d, today, 'm'))
}

/** The reading that fits in this many seconds: a medium passage where the level and the time allow one, or two short ones. */
export function readingFits(d: Derived, today: number, seconds: number): 's' | 'm' | null {
  const { size } = levelNow(d), m = anyLeft(d, today, 'm') && seconds >= READ_S.m, s = anyLeft(d, today, 's') && seconds >= SHORTS_S
  return size !== 's' && m ? 'm' : s ? 's' : m ? 'm' : null
}
export const readingSeconds = (size: 's' | 'm'): number => (size === 'm' ? READ_S.m : SHORTS_S)
/** The runner picks the passage when it gets there: only then are they surely in. `turn`: it's English's turn it takes, not time to spare. */
export const readingBlock = (size: 's' | 'm', turn: boolean): Block => ({ kind: 'dive', subject: READING, slots: [], budgetS: readingSeconds(size), defer: 'reading', read: size, ...(turn ? { turn: true as const } : {}) })
