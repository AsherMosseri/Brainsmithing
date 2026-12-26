// Months of made-up days with every subject on but reading and writing, with
// spelling and a fact or without them. Test code only: pace.test.ts and
// plan.test.ts run it.

import type { Schedulers } from '../../engine/fsrs.ts'
import { knowing, knowingEnglish, simulateMath } from '../math/sim-learner.ts'
import type { Length } from '../mental/plan.ts'

export const DAYS = 240
export const withSpelling = (sch: Schedulers, len: Length, on: boolean, seed: string) =>
  simulateMath({ sch, days: DAYS, seed: seed || 'year', len, words: true, spelling: on, trivia: on, ftc: true, english: true, knows: knowing(`k${seed}`, 0.35), knowsEnglish: knowingEnglish(`e${seed}`, 0.35) })
