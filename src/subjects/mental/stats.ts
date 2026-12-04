// What the Stats screen shows for mental math. No streaks, no levels: Pref
// (predicted % right on a standard item), review success, estimated
// retention, plain counts, fading tricks, and the review load ahead.

import { pref } from '../../engine/elo.ts'
import type { Derived } from '../../engine/fold.ts'
import { band, recall, RETENTION, type Band, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { studyDay } from '../../engine/day.ts'
import { byId } from '../../gen/mental/index.ts'
import { ORDER, SUBJECT, statusOf, type Status } from './catalog.ts'
import { itemSeconds } from './plan.ts'

export interface TrickStat {
  id: string
  title: string
  status: Status
  /** Predicted chance of getting a standard item right, 0-1; null before any attempt. */
  pref: number | null
  band: Band | null
  /** Median of the last valid correct times, seconds. */
  medianS: number | null
}

export interface MentalStats {
  pref: number | null
  tricks: TrickStat[]
  counts: Record<Status, number>
  /** First reviews of the day that came back Good or Hard, over the last 30 days. */
  reviewSuccess: { right: number; of: number }
  /** Share of cards predicted recallable today (R at or above the group's retention). */
  retention: number | null
  fading: string[]
  /** Review minutes per day for the next 30 days (today first). */
  forecast: number[]
}

export function mentalStats(d: Derived, sch: Schedulers, now: Date): MentalStats {
  const today = studyDay(now)
  const theta = d.subjects[SUBJECT]?.v
  const counts: Record<Status, number> = { new: 0, setback: 0, lesson: 0, learning: 0, known: 0 }
  const tricks = ORDER.map((id): TrickStat => {
    const status = statusOf(d, id, today)
    counts[status]++
    const k = d.skills[id]
    const card = d.cards[id]
    const times = k?.times ?? []
    const sorted = [...times].sort((a, b) => a - b)
    return {
      id, title: byId.get(id)!.title, status,
      pref: k && theta !== undefined ? pref(theta, k.v) : null,
      band: card ? band(sch, card, now) : null,
      medianS: sorted.length ? Math.round(sorted[Math.floor(sorted.length / 2)] / 100) / 10 : null,
    }
  })
  let right = 0, of = 0
  for (const id of ORDER) for (const h of d.hist[id] ?? []) if (h.day > today - 30) { of++; if (h.g !== Grade.Again) right++ }
  const cards = ORDER.map((id) => d.cards[id]).filter((c) => c !== undefined)
  const recallable = cards.filter((c) => recall(sch, c, now) >= RETENTION[c.group]).length
  const secs = itemSeconds(d)
  const forecast = Array.from({ length: 30 }, (_, i) =>
    Math.round((cards.filter((c) => (i === 0 ? c.dueDay <= today : c.dueDay === today + i)).length * secs) / 6) / 10)
  return {
    pref: theta !== undefined ? pref(theta, 0) : null,
    tricks, counts,
    reviewSuccess: { right, of },
    retention: cards.length ? recallable / cards.length : null,
    fading: tricks.filter((t) => t.band === 'fading' || t.band === 'faded' || (d.skills[t.id]?.last3.filter(Boolean).length ?? 0) >= 2).map((t) => t.id),
    forecast,
  }
}
