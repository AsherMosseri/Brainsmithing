// Items answered with a number close enough (types.ts, NearAnswer). Only strand E
// makes them, so this comes in its file and not in the app's main one.

import { norm, show, type Dec } from '../dec.ts'
import { fadd, feq, fmul, frac, fromDec, fsub, type Frac } from '../frac.ts'
import type { Problem, Tier } from './types.ts'

/** `x` rounded to so many decimals, a half going up. */
export function roundTo(x: Frac, places: number): Dec {
  const n = x.p * 10n ** BigInt(places) * 2n + x.q, q = 2n * x.q
  return norm({ n: n >= 0n || n % q === 0n ? n / q : n / q - 1n, s: places })
}
/** The edge of a range at so many decimals, always outward, so that nothing the words allow is turned away. */
function outward(x: Frac, places: number, up: boolean): Dec {
  const n = x.p * 10n ** BigInt(places), down = n >= 0n || n % x.q === 0n ? n / x.q : n / x.q - 1n
  return norm({ n: up && down * x.q !== n ? down + 1n : down, s: places })
}
/** Fewer decimals the bigger the number: 7.42, 48.3, 8169. */
export const placesFor = (x: Frac): number => (x.p >= 100n * x.q ? 0 : x.p >= 10n * x.q ? 1 : 2)

/**
 * An item answered with a number close enough: within so many percent of the
 * truth, or within a fixed amount (`by`). `why` follows "Within 10% counts" on
 * the screen, before they answer.
 */
export function makeNear(
  tech: string, tier: Tier, decoy: boolean, params: Problem['params'],
  prompt: string, expr: string, truth: Frac, within: { pct: number } | { by: Dec; unit?: string }, why: string, b: number, places = placesFor(truth),
): Problem {
  const value = roundTo(truth, places), exact = feq(fromDec(value), truth)
  const off = 'pct' in within ? fmul(truth, frac(within.pct, 100)) : fromDec(within.by)
  const said = 'pct' in within ? `${within.pct}%` : `${show(within.by)}${within.unit ? ` ${within.unit}` : ''}`
  const answer = { kind: 'near' as const, value, places, lo: outward(fsub(truth, off), places, false), hi: outward(fadd(truth, off), places, true), close: `Within ${said} counts${why}`, ...(exact ? { exact: true as const } : {}) }
  return { tech, tier, decoy, params, prompt, expr, answer, b: Math.round(b * 100) / 100 }
}
