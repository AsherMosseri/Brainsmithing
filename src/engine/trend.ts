// Improvement over time, from the fold's per-day trend: Pref (predicted % right
// on a standard item) as each study day ended, carried forward over days
// without answers.

import { pref } from './elo.ts'
import type { Derived } from './fold.ts'

/** Ability as `day` ended: the newest trend entry on or before it, or null before the first answer. */
function asOf(d: Derived, day: number, pick: (e: Derived['trend'][number]) => number | undefined): number | null {
  let best: number | null = null, bestDay = -Infinity
  for (const [k, e] of Object.entries(d.trend)) {
    const dd = Number(k), v = pick(e)
    if (dd <= day && dd > bestDay && v !== undefined) { best = v; bestDay = dd }
  }
  return best
}

/**
 * Daily Pref for a subject (or one skill in it) over the `days` study days
 * ending today, oldest first; null for days before the first answer. The fold
 * keeps TREND_DAYS days (older ones merged into one entry at the edge), so
 * `days` up to that many are exact.
 */
export function prefSeries(d: Derived, subject: string, today: number, days: number, skill?: string): (number | null)[] {
  return Array.from({ length: days }, (_, i) => {
    const day = today - days + 1 + i
    const th = asOf(d, day, (e) => e.th[subject])
    if (th === null) return null
    if (skill === undefined) return pref(th, 0)
    const b = asOf(d, day, (e) => e.b[skill])
    return b === null ? null : pref(th, b)
  })
}

/**
 * Change in Pref over the last 30 days and over the 30 before, in points
 * (0-100). Each is null without an estimate at its start, so a subject begun
 * 20 days ago shows only its first change.
 */
export function prefChange(d: Derived, subject: string, today: number): { last30: number | null; prev30: number | null } {
  const s = prefSeries(d, subject, today, 61)
  const at = (i: number) => s[i]
  const pts = (a: number | null, b: number | null) => (a === null || b === null ? null : Math.round((b - a) * 100))
  return { last30: pts(at(30), at(60)), prev30: pts(at(0), at(30)) }
}
