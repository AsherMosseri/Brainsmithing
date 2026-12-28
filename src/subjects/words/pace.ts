// A year of made-up days with mental math, math, English and FTC, with words or
// without them. Test code only: pace.test.ts and plan.test.ts run it.

import type { Schedulers } from '../../engine/fsrs.ts'
import { knowing, knowingEnglish, simulateMath } from '../math/sim-learner.ts'
import type { Length } from '../mental/plan.ts'

export const yearWith = (sch: Schedulers, len: Length, words: boolean, seed = '', days = 365) =>
  simulateMath({ sch, days, seed: seed || 'year', len, words, ftc: true, english: true, knows: knowing(`k${seed}`, 0.35), knowsEnglish: knowingEnglish(`e${seed}`, 0.35) })
