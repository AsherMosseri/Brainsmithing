// What the Stats screen shows for FTC coaching, the same way as mental math:
// predicted accuracy on practice, the match-day cards (started, due, review
// success, likely remembered today, fading), each practice skill, and the
// cards' review load ahead.

import { pref } from '../../engine/elo.ts'
import type { Derived } from '../../engine/fold.ts'
import { band, recall, RETENTION, type Schedulers } from '../../engine/fsrs.ts'
import { studyDay } from '../../engine/day.ts'
import { CARDS } from './cards.ts'
import { CARD_S, DRILL_SKILLS, dueCards, FTC, GENERATORS, titleFtc } from './catalog.ts'

export interface FtcSkillStat { id: string; title: string; pref: number | null; attempts: number }

export interface FtcStats {
  /** Predicted chance of getting a standard FTC question right; null before any answer. */
  pref: number | null
  cards: { started: number; total: number; due: number }
  /** First tries at due cards over the last 30 days, and those right. */
  reviewSuccess: { right: number; of: number }
  /** Share of started cards predicted recallable today. */
  retention: number | null
  /** Questions of cards whose recall has dropped well below target. */
  fading: string[]
  /** Practice skills answered at least once: dive skills in catalog order, then the Coach drills. */
  skills: FtcSkillStat[]
  /** Card review minutes per day for the next 30 days (today first). */
  forecast: number[]
}

export function ftcStats(d: Derived, sch: Schedulers, now: Date): FtcStats {
  const today = studyDay(now)
  const theta = d.subjects[FTC]?.v
  const started = CARDS.filter((c) => d.cards[c.id] !== undefined)
  const cards = started.map((c) => d.cards[c.id])
  let right = 0, of = 0
  for (const c of started) {
    for (const f of d.firsts[c.id] ?? []) {
      if (f.day <= today - 30) continue
      of++
      if (f.ok) right++
    }
  }
  const recallable = cards.filter((c) => recall(sch, c, now) >= RETENTION[c.group]).length
  return {
    pref: theta !== undefined ? pref(theta, 0) : null,
    cards: { started: started.length, total: CARDS.length, due: dueCards(d, today).length },
    reviewSuccess: { right, of },
    retention: cards.length ? recallable / cards.length : null,
    fading: started.filter((c) => { const b = band(sch, d.cards[c.id], now); return b === 'fading' || b === 'faded' }).map((c) => c.q),
    // Dive practice, then the Coach screen's drills.
    skills: [...GENERATORS.map((g) => g.id), ...DRILL_SKILLS].filter((id) => d.skills[id] !== undefined).map((id) => ({
      id, title: titleFtc(id) ?? id,
      pref: theta !== undefined ? pref(theta, d.skills[id].v) : null,
      attempts: d.skills[id].attempts,
    })),
    forecast: Array.from({ length: 30 }, (_, i) =>
      Math.round((cards.filter((c) => (i === 0 ? c.dueDay <= today : c.dueDay === today + i)).length * CARD_S) / 6) / 10),
  }
}

/** Whether there's anything to show: an answer, a card, or a dive. */
export const hasFtc = (d: Derived) => d.subjects[FTC] !== undefined || CARDS.some((c) => d.cards[c.id] !== undefined)
