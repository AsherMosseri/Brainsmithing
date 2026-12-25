// The helpers these makers use, from one place.

import { frac, type Frac } from '../../build.ts'
import { settled } from '../geo/kit.ts'

export { D, fromDec, scaled, type Dec } from '../../build.ts'
export { fadd, fdiv, fmul, frac, fsub, gcd, m, N, S, str, sum, until, words, type Frac, type Problem, type Tier } from '../parts.ts'
export { rounded, skill, type Ask, type R, type Vals, type Way, type Wrong } from '../geo/kit.ts'
export type { FullMaker } from '../../late.ts'
/** Whether a percent is well clear of where rounding it to a whole one turns. */
export const settledAt = (percent: Frac): boolean => settled(percent, percent, 0) && percent.q > 0n
export const half = frac(1, 2)
