// What the Stats screen shows for words, and the list of words met. A word
// counts as known once its last three review days all went right, or when its
// learner said they knew it.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import { recall, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { dueVocab, isWord, metWords, passedOver, wordDue, WORD_S } from './catalog.ts'

/** Review days in a row that make a word known. */
export const KNOWN_DAYS = 3
export type WordStatus = 'learning' | 'known' | 'said'
export function wordStatus(d: Derived, id: string): WordStatus {
  if (d.cards[id] === undefined && d.marks[id]?.started === undefined) return 'said'
  const h = d.hist[id] ?? []
  return h.length >= KNOWN_DAYS && h.every((x) => x.g !== Grade.Again) ? 'known' : 'learning'
}

export interface WordStats {
  learning: number
  known: number
  /** Of those, the ones its learner said they knew. */
  said: number
  /** The first tries at due reviews in the last 30 days, and how many were right. */
  reviews: { n: number; right: number }
  /** About how many of the words met and reviewed would be remembered today; null before any review. */
  remembered: { of: number; n: number } | null
  due: number
  /** Review minutes a day for the next 30 days, today first. */
  forecast: number[]
}

export function wordStats(d: Derived, sch: Schedulers, now: Date): WordStats {
  const today = studyDay(now), met = metWords(d), said = passedOver(d).length
  const known = met.filter((id) => wordStatus(d, id) === 'known').length
  const firsts = Object.entries(d.firsts).filter(([id]) => isWord(id)).flatMap(([, xs]) => xs.filter((x) => x.day > today - 30))
  const cards = met.map((id) => d.cards[id]).filter((c) => c !== undefined && c.lastDay !== null)
  return {
    learning: met.length - known, known: known + said, said,
    reviews: { n: firsts.length, right: firsts.filter((x) => x.ok).length },
    remembered: cards.length ? { of: cards.length, n: Math.round(cards.reduce((s, c) => s + recall(sch, c, now), 0)) } : null,
    due: dueVocab(d, today).length,
    forecast: Array.from({ length: 30 }, (_, i) => Math.round((met.filter((id) => { const x = wordDue(d, id); return i === 0 ? x <= today : x === today + i }).length * WORD_S) / 6) / 10),
  }
}
/** Whether there's anything to show. */
export const hasWords = (d: Derived): boolean => metWords(d).length > 0 || passedOver(d).length > 0

/** Every word met or said to be known, the newest first, for the list. */
export function wordList(d: Derived): string[] {
  const day = (id: string) => d.marks[id]?.started ?? d.marks[id]?.placed ?? 0
  return [...metWords(d), ...passedOver(d)].sort((a, b) => day(b) - day(a) || (a < b ? -1 : 1))
}
