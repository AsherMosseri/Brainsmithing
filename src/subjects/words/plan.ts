// What vocabulary takes from a session: its reviews, off the top of the
// review; a new word at the close; and now and then English's turn, for word
// parts. The day's plan (mental/plan.ts) decides whether there's room.

import type { Derived } from '../../engine/fold.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Block, Slot } from '../../engine/session.ts'
import { allWords, wordsLoaded } from '../../gen/words/words.ts'
import { metWords, newParts, taughtParts, VOCAB } from './catalog.ts'

/** Words' share of the review before the other subjects', by count and by time. Room the others leave goes to more words. */
export const REVIEW_SHARE = 1 / 3
/** Word parts take one of English's turns this many days after the last time: about one turn in six at ten minutes, and in five in longer sessions. */
export const PARTS_EVERY = { short: 28, long: 10 } as const
/** New ones at a time, and at ten minutes, where a turn is four weeks after the last. */
export const PARTS_A_TURN = 3, PARTS_A_MONTH = 4

/** Whether English's turn today goes to word parts: not before its first lesson. */
export function partsToday(d: Derived, today: number, short: boolean): boolean {
  const last = d.marks[VOCAB]?.dives?.at(-1)
  if (last === undefined) return Object.keys(d.marks).some((id) => id.startsWith('en.') && d.marks[id].started !== undefined && d.marks[id].started !== today)
  return today - last >= PARTS_EVERY[short ? 'short' : 'long']
}

/** The word at the session's end. The runner picks it when it gets there: only then is the bank surely in. */
export const closeBlock = (): Block => ({ kind: 'close', subject: VOCAB, slots: [], budgetS: null, defer: 'word' })
/** A new word: its card, then one question. */
export const meetSlots = (id: string): Slot[] => [{ tech: id, role: 'meet' }, { tech: id, role: 'practice' }]
export const partsBlock = (seconds: number): Block => ({ kind: 'dive', subject: VOCAB, slots: [], budgetS: seconds, defer: 'parts' })

/**
 * A word-parts turn: up to three new ones, or four after a month, each explained and asked about
 * twice, then a mix of the older ones, the weakest first, and words met
 * lately. The block's time says where it stops.
 */
export function partsSlots(d: Derived, today: number, r: Rng): Slot[] {
  if (!wordsLoaded()) return []
  const last = d.marks[VOCAB]?.dives?.filter((x) => x < today).at(-1), fresh = newParts(d).slice(0, last !== undefined && today - last >= PARTS_EVERY.short ? PARTS_A_MONTH : PARTS_A_TURN), weak = (id: string) => d.skills[id]?.v ?? 0
  const old = taughtParts(d).sort((a, b) => weak(a) - weak(b) || (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0)).slice(0, 6)
  const order = new Map(allWords().map((w, i) => [w.id, i])), lately = metWords(d).filter((id) => order.has(id)).sort((a, b) => order.get(b)! - order.get(a)!).slice(0, 12)
  const words = r.shuffle(lately).slice(0, 4), ask = (tech: string): Slot => ({ tech, role: 'practice' })
  const mix = Array.from({ length: Math.max(old.length, words.length) }, (_, i) => [old[i], words[i]]).flat().filter((x) => x !== undefined)
  return [...fresh.flatMap((tech): Slot[] => [{ tech, role: 'explain' }, ask(tech), ask(tech)]), ...mix.map(ask), ...fresh.map(ask)]
}
