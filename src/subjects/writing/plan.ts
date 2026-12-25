// What writing takes from a session: its share of English's turns and nothing
// else. The plan's shares inside English are reading 35, grammar 25, vocabulary
// 20 and writing 20. Vocabulary has its own places, so what's left of the turns
// goes 35 to 25 to 20. The day's plan (mental/plan.ts) decides whether there's room.

import type { Derived } from '../../engine/fold.ts'
import type { Block } from '../../engine/session.ts'
import { grammarDays } from '../reading/plan.ts'
import { READING } from '../reading/catalog.ts'
import { anyLeft, GRAMMAR_TURN, levelNow, WRITE_S, WRITING, wroteToday, type SessionSize } from './catalog.ts'

/**
 * How much a day's wait counts. With these, turns come out within four in a hundred of
 * 35, 25 and 20 (a test runs it). The shares themselves would bring them out nearly
 * level: only each one's last turn is known, not how many it's had.
 */
const WAIT = { reading: 9, grammar: 6, writing: 4 } as const
export type Part = keyof typeof WAIT

/**
 * Which of these has English's turn: the one whose wait counts most. (Counting turns
 * over two weeks, as reading and grammar do between themselves, is too coarse for
 * three: a ten-minute session's English has two or three in that time.) One that has
 * never had a turn goes first; reading then grammar then writing, if several haven't.
 */
export function turnGoesTo(d: Derived, today: number, among: readonly Part[]): Part | null {
  const last: Record<Part, number | undefined> = { reading: d.marks[READING]?.dives?.at(-1), grammar: Math.max(d.marks[GRAMMAR_TURN]?.dives?.at(-1) ?? -1, grammarDays(d).at(-1) ?? -1), writing: d.marks[WRITING]?.dives?.at(-1) }
  if (last.grammar === -1) last.grammar = undefined
  const due = (x: Part) => (last[x] === undefined ? Infinity : (today - last[x]) * WAIT[x])
  let best: Part | null = null
  for (const x of ['reading', 'grammar', 'writing'] as const) if (among.includes(x) && (best === null || due(x) > due(best))) best = x
  return best
}
/** Whether a day may have writing in it at all: one new piece a day, wherever it's written. */
export const writable = (d: Derived, today: number): boolean => d.marks[WRITING]?.dives?.at(-1) !== today && !wroteToday(d, today) && (anyLeft(d, today, 1) || anyLeft(d, today, 2))

/** The length that fits in this many seconds: a paragraph once a few sentences have been written and there's time for one, or a sentence or two. */
export function writingFits(d: Derived, today: number, seconds: number): SessionSize | null {
  const long = anyLeft(d, today, 2) && seconds >= WRITE_S[2], short = anyLeft(d, today, 1) && seconds >= WRITE_S[1]
  return levelNow(d) > 1 && long ? 2 : short ? 1 : long ? 2 : null
}
/** The runner picks the task when it gets there: only then are they surely in. */
export const writingBlock = (size: SessionSize): Block => ({ kind: 'dive', subject: WRITING, slots: [], budgetS: WRITE_S[size], defer: 'writing', write: size, turn: true })
