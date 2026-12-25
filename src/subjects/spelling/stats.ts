// What the Stats screen shows for spelling. A missed word is learned once its
// last three review days all went right.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import { Grade } from '../../engine/grades.ts'
import { KNOWN_DAYS } from '../words/stats.ts'
import { dueSpell, isSpellingWord, learningSpell, SPELL_S } from './catalog.ts'

export interface SpellingStats {
  /** Spelled right the first time. */
  knew: number
  learned: number
  learning: number
  due: number
  /** The first tries at due reviews in the last 30 days, and how many were right. */
  reviews: { n: number; right: number }
  /** Review minutes a day for the next 30 days, today first. */
  forecast: number[]
}

export function spellingStats(d: Derived, now: Date): SpellingStats {
  const today = studyDay(now), cards = learningSpell(d)
  const learned = cards.filter((id) => { const h = d.hist[id] ?? []; return h.length >= KNOWN_DAYS && h.every((x) => x.g !== Grade.Again) }).length
  const firsts = cards.flatMap((id) => (d.firsts[id] ?? []).filter((x) => x.day > today - 30))
  return {
    knew: Object.keys(d.marks).filter((id) => isSpellingWord(id) && d.marks[id].placed !== undefined && d.cards[id] === undefined).length,
    learned, learning: cards.length - learned, due: dueSpell(d, today).length,
    reviews: { n: firsts.length, right: firsts.filter((x) => x.ok).length },
    forecast: Array.from({ length: 30 }, (_, i) => Math.round((cards.filter((id) => { const x = d.cards[id].dueDay; return i === 0 ? x <= today : x === today + i }).length * SPELL_S) / 6) / 10),
  }
}
export const hasSpelling = (d: Derived): boolean => Object.keys(d.marks).some(isSpellingWord)
