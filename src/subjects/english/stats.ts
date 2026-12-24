// What the Stats screen shows for English: the same as for math
// (math/stats.ts), with counts by strand once a strand's part of the check is done.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import type { Schedulers } from '../../engine/fsrs.ts'
import { ENGLISH_STRANDS } from '../../gen/english/map.ts'
import { skillStats, strandStat, type MathStats } from '../math/stats.ts'
import { clusterOf, ENGLISH, ENGLISH_ORDER, englishSeconds, strandOf, titleEnglish } from './catalog.ts'
import { checkBegun, checkedCluster, checkOpen } from './check.ts'

export type EnglishStats = MathStats

export function englishStats(d: Derived, sch: Schedulers, now: Date): EnglishStats {
  const today = studyDay(now), inStrand = (s: string) => ENGLISH_ORDER.filter((id) => strandOf(id) === s)
  return {
    ...skillStats(d, sch, now, ENGLISH, ENGLISH_ORDER, englishSeconds, titleEnglish),
    check: !checkOpen(d) ? 'done' : checkBegun(d) ? 'part-way' : 'not started',
    strands: [...new Set(ENGLISH_ORDER.map(strandOf))].filter((s) => inStrand(s).every((id) => checkedCluster(d, clusterOf(id)))).map((s) => strandStat(d, today, s, ENGLISH_STRANDS[s], inStrand(s))),
  }
}

/** Whether there's anything to show: an answer or a finished check. */
export const hasEnglish = (d: Derived): boolean => d.subjects[ENGLISH] !== undefined || (d.checks[ENGLISH]?.length ?? 0) > 0
