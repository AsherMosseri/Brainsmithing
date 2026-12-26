// What the Stats screen shows for English: the same as for math
// (math/stats.ts), with counts by strand once a strand's part of the check is done.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import type { Schedulers } from '../../engine/fsrs.ts'
import { ENGLISH_STRANDS } from '../../gen/english/map.ts'
import { skillStats, strandStat, type MathStats } from '../math/stats.ts'
import { clusterOf, ENGLISH, ENGLISH_ORDER, englishSeconds, strandOf, titleEnglish } from './catalog.ts'
import { checkBegun, checkedCluster, checkIsLater, checkOpen } from './check.ts'

export type EnglishStats = MathStats

export function englishStats(d: Derived, sch: Schedulers, now: Date): EnglishStats {
  const today = studyDay(now), inStrand = (s: string) => ENGLISH_ORDER.filter((id) => strandOf(id) === s)
  // While only what's new is being asked about, the counts there were stay in sight.
  const later = checkIsLater(d), shown = (s: string) => { const asked = (id: string) => checkedCluster(d, clusterOf(id)); return later ? inStrand(s).some(asked) : inStrand(s).every(asked) }
  return {
    ...skillStats(d, sch, now, ENGLISH, ENGLISH_ORDER, englishSeconds, titleEnglish),
    check: !checkOpen(d) ? 'done' : checkBegun(d) ? 'part-way' : checkIsLater(d) ? 'new topics' : 'not started',
    strands: [...new Set(ENGLISH_ORDER.map(strandOf))].filter(shown).map((s) => strandStat(d, today, s, ENGLISH_STRANDS[s], inStrand(s))),
  }
}

/** Whether there's anything to show: an answer or a finished check. */
export const hasEnglish = (d: Derived): boolean => d.subjects[ENGLISH] !== undefined || (d.checks[ENGLISH]?.length ?? 0) > 0
