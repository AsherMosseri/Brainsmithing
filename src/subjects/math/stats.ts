// What the Stats screen shows for math, the same way as the other subjects:
// predicted accuracy, reviews, retention, plain counts by strand, what's
// fading, and the review load ahead.

import { pref } from '../../engine/elo.ts'
import type { Derived } from '../../engine/fold.ts'
import { band, recall, RETENTION, type Schedulers } from '../../engine/fsrs.ts'
import { studyDay } from '../../engine/day.ts'
import { STRANDS } from '../../gen/math/index.ts'
import { statusOf } from '../mental/catalog.ts'
import { MATH, MATH_ORDER, mathSeconds, strandOf, titleMath } from './catalog.ts'
import { checkBegun, checkIsLater, checkOpen, checkedStrand } from './check.ts'

export interface StrandStat { strand: string; title: string; known: number; learning: number; /** Not started, or waiting to be. */ toLearn: number }

export interface MathStats {
  /** Predicted chance of getting a standard math problem right; null before any answer. */
  pref: number | null
  /** Where the check stands: nothing asked yet, part-way, or finished. */
  check: 'not started' | 'new topics' | 'part-way' | 'done'
  /** Strands the check has covered, in map order. */
  strands: StrandStat[]
  /** First tries at due skills over the last 30 days, and those right. */
  reviewSuccess: { right: number; of: number }
  /** Share of carded skills predicted recallable today. */
  retention: number | null
  /** Titles of skills slipping. */
  fading: string[]
  /** Review minutes per day for the next 30 days (today first). */
  forecast: number[]
}

export function mathStats(d: Derived, sch: Schedulers, now: Date): MathStats {
  const today = studyDay(now)
  const theta = d.subjects[MATH]?.v
  const carded = MATH_ORDER.filter((id) => d.cards[id] !== undefined)
  const firsts = MATH_ORDER.flatMap((id) => d.firsts[id] ?? []).filter((f) => f.day > today - 30)
  const strands = [...new Set(MATH_ORDER.map(strandOf))].filter((s) => checkedStrand(d, s)).map((strand): StrandStat => {
    const st = MATH_ORDER.filter((id) => strandOf(id) === strand).map((id) => statusOf(d, id, today))
    const known = st.filter((s) => s === 'known').length, learning = st.filter((s) => s === 'learning' || s === 'lesson').length
    return { strand, title: STRANDS[strand], known, learning, toLearn: st.length - known - learning }
  })
  return {
    pref: theta !== undefined ? pref(theta, 0) : null,
    check: !checkOpen(d) ? 'done' : checkBegun(d) ? 'part-way' : checkIsLater(d) ? 'new topics' : 'not started',
    strands,
    reviewSuccess: { right: firsts.filter((f) => f.ok).length, of: firsts.length },
    retention: carded.length ? carded.filter((id) => recall(sch, d.cards[id], now) >= RETENTION[d.cards[id].group]).length / carded.length : null,
    fading: MATH_ORDER.filter((id) => {
      const c = d.cards[id], b = c && band(sch, c, now)
      return b === 'fading' || b === 'faded' || (d.skills[id]?.last3.filter(Boolean).length ?? 0) >= 2
    }).map((id) => titleMath(id) ?? id),
    forecast: Array.from({ length: 30 }, (_, i) => {
      const due = carded.filter((id) => (i === 0 ? d.cards[id].dueDay <= today : d.cards[id].dueDay === today + i))
      return Math.round(due.reduce((t, id) => t + mathSeconds(id), 0) / 6) / 10
    }),
  }
}

/** Whether there's anything to show: an answer or a finished check. */
export const hasMath = (d: Derived): boolean => d.subjects[MATH] !== undefined || (d.checks[MATH]?.length ?? 0) > 0
