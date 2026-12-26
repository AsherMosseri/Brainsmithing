// Months of made-up days with English beside math, mental math and FTC. Test code
// only: plan.test.ts and math-pace.test.ts run it.

import type { Schedulers } from '../../engine/fsrs.ts'
import { knowing, knowingEnglish, simulateMath, type MathDay } from '../math/sim-learner.ts'

export const DAY_OFF = (day: number) => day % 7 === 6 || (day >= 60 && day < 67)
export const LATE = (day: number) => day % 17 === 9
export const PAUSED = (day: number) => day >= 40 && day < 44

/** Session length, the part of each map that's missing, FTC or not, the class they're in, and how many days. */
export const LEARNERS = [[10, 0.15, true, 'alg1', 320], [10, 0.5, false, undefined, 320], [20, 0.2, true, 'geo', 200], [30, 0.3, true, 'alg1', 200]] as const

/** One made-up learner's days, with English or without it. `who` is another learner of the same sort. */
export function months(sch: Schedulers, [len, gaps, ftc, course, span]: (typeof LEARNERS)[number], english: boolean, who = '', days: number = span): Promise<MathDay[]> {
  const o = { sch, days, seed: `english${len}${gaps}${who}`, len, ftc, course, knows: knowing(`g${gaps}${who}`, gaps), skip: DAY_OFF, light: (d: number) => d > 0 && LATE(d), paused: PAUSED }
  return simulateMath(english ? { ...o, english: true, knowsEnglish: knowingEnglish(`e${gaps}${who}`, gaps) } : o).then((x) => x.days)
}
