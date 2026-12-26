// What the Stats screen shows for mental math. No streaks, no levels: Pref
// (predicted % right on a standard item), review success, estimated
// retention, plain counts, fading tricks, and the review load ahead.

import { copyMs, needsCopyCheck } from '../../engine/copy.ts'
import { pref } from '../../engine/elo.ts'
import type { Derived } from '../../engine/fold.ts'
import { band, recall, RETENTION, type Band, type Schedulers } from '../../engine/fsrs.ts'
import { studyDay } from '../../engine/day.ts'
import { byId } from '../../gen/mental/index.ts'
import type { Input } from '../../sync/events.ts'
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
  /** The hardest tier handled, in plain words ("3-digit additions with two carries"), or null. */
  handles: string | null
}

/** A tier counts as handled with at least this many tries and at most this share wrong. */
export const HANDLED = { tries: 5, wrong: 0.2 } as const

export interface MentalStats {
  pref: number | null
  tricks: TrickStat[]
  counts: Record<Status, number>
  /** First reviews of the day over the last 30 days, and those right the first time (Good). The lesson pass isn't a review. */
  reviewSuccess: { right: number; of: number }
  /** Share of cards predicted recallable today (R at or above the group's retention). */
  retention: number | null
  fading: string[]
  /** Review minutes per day for the next 30 days (today first). */
  forecast: number[]
  /** Median time of valid correct answers per strand, seconds. */
  strandMedianS: Record<string, number>
}

/**
 * Median time in seconds (to 0.1), the way the engine takes it: on log time,
 * the middle two averaged for an even count. Not medianMs itself, which keeps
 * only the last 20 times (a strand's times are every trick's, end to end).
 */
const median = (ms: readonly number[]) => {
  const s = ms.map(Math.log).sort((a, b) => a - b)
  if (!s.length) return null
  const m = s.length >> 1
  return Math.round(Math.exp(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) / 100) / 10
}

/** The hardest tier with enough tries and few enough misses. */
export function handledTier(d: Derived, id: string): 1 | 2 | 3 | null {
  const t = byId.get(id)!
  for (const tier of [3, 2, 1] as const) {
    const x = d.items[`${t.id}@${t.v}:${tier}`]
    if (x && x.n >= HANDLED.tries && x.wrong / x.n <= HANDLED.wrong) return tier
  }
  return null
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
    const tier = handledTier(d, id)
    return {
      id, title: byId.get(id)!.title, status,
      pref: k && theta !== undefined ? pref(theta, k.v) : null,
      band: card ? band(sch, card, now) : null,
      medianS: median(k?.times ?? []),
      handles: (tier && byId.get(id)!.ranges[tier - 1]) || null,
    }
  })
  // The first try at each day's review of a due card (Derived.firsts), over
  // the last 30 days: no lesson passes, twins, decoys or retries.
  let right = 0, of = 0
  for (const id of ORDER) {
    for (const f of d.firsts[id] ?? []) {
      if (f.day <= today - 30) continue
      of++
      if (f.ok) right++
    }
  }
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
    strandMedianS: Object.fromEntries([...new Set(ORDER.map((id) => byId.get(id)!.strand))].flatMap((st) => {
      const m = median(ORDER.filter((id) => byId.get(id)!.strand === st).flatMap((id) => d.skills[id]?.times ?? []))
      return m === null ? [] : [[st, m]]
    })),
  }
}

/** A fact is fluent when it takes about this long on top of typing the answer. */
export const THINK_MS = 1000
/** Right answers needed before a typical time says anything. */
export const FLUENCY_MIN = 5

export interface FactFluency {
  /** Median of the last 20 right times-table answers, seconds. */
  medianS: number
  /** This device's typical time to copy a number, seconds. */
  copyS: number
  /** The bar here: the copy time plus about a second. */
  barS: number
  fluent: boolean
  /** Another device or input has a baseline too, so its answers may be in the median (the fold keeps one list of times a skill). */
  mixed: boolean
}

/**
 * Times-table speed against this device's own typing time. Null until there
 * are enough answers and this device has done its copy-a-number check.
 */
export function factFluency(d: Derived, writer: string, inp: Input | null, skill = 'mm.b1'): FactFluency | null {
  const times = d.skills[skill]?.times ?? []
  if (inp === null || needsCopyCheck(d, writer, inp) || times.length < FLUENCY_MIN) return null
  const medianS = median(times)!
  const round = (ms: number) => Math.round(ms / 100) / 10
  const copy = copyMs(d, writer, inp)
  const barS = round(copy + THINK_MS)
  const baselines = Object.keys(d.copy).flatMap((w) => (['pad', 'kbd'] as const).filter((i) => !needsCopyCheck(d, w, i)))
  return { medianS, copyS: round(copy), barS, fluent: medianS <= barS, mixed: baselines.length > 1 }
}
