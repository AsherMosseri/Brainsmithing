// Small helpers every strand's generators share: exact numbers in and out of an
// item's params, worked lines, and place-value parts.

import { dec, norm, plain, show, type Dec } from '../dec.ts'
import { fadd, feq, fmul, frac, fromDec, fsub, type Frac } from '../frac.ts'
import type { Problem, Step, Tier } from './types.ts'

export const I = (n: number): Dec => dec(n)
export const cents = (c: number): Dec => norm({ n: BigInt(c), s: 2 })
export const tenths = (t: number): Dec => norm({ n: BigInt(t), s: 1 })
export const ones = (n: number) => n % 10
export const tens = (n: number) => Math.floor(n / 10) % 10
export const S = (d: Dec | number, places?: number) => show(typeof d === 'number' ? I(d) : d, places)
export const P = (d: Dec | number, places?: number) => plain(typeof d === 'number' ? I(d) : d, places)
export const pdec = (p: Problem, k: string): Dec => {
  const v = p.params[k]
  if (typeof v === 'number') return I(v)
  if (typeof v === 'string') return dec(v)
  throw new Error(`param ${k} is not a number`)
}
export const pnum = (p: Problem, k: string): number => {
  const v = p.params[k]
  if (typeof v !== 'number') throw new Error(`param ${k} is not an integer`)
  return v
}

export function until<T>(f: () => T | null): T {
  for (let i = 0; i < 100_000; i++) {
    const x = f()
    if (x !== null) return x
  }
  throw new Error('generator gave up')
}

export function make(
  tech: string, tier: Tier, decoy: boolean, params: Problem['params'],
  prompt: string, expr: string, value: Dec, places: number, b: number, cut = false,
): Problem {
  return { tech, tier, decoy, params, prompt, expr, answer: { kind: 'num', value: norm(value), places, ...(cut ? { cut } : {}) }, b: Math.round(b * 100) / 100 }
}

/** An item answered with a fraction in lowest terms. */
export function makeFrac(
  tech: string, tier: Tier, decoy: boolean, params: Problem['params'],
  prompt: string, expr: string, value: Frac, b: number,
): Problem {
  return { tech, tier, decoy, params, prompt, expr, answer: { kind: 'frac', value }, b: Math.round(b * 100) / 100 }
}

/** A worked line; `value` only when it is the running total (see Step). */
export const line = (text: string, value?: Dec): Step => (value ? { text, value } : { text })
/** A line that only gives the answer its sign. */
export const signLine = (text: string, value: Dec): Step => ({ text, value, sign: true })

/** Place-value parts, biggest first, skipping zeros: 357 -> [300, 50, 7]; 37.6 -> [30, 7, 0.6]. */
export function parts(d: Dec): Dec[] {
  const s = plain(d)
  const [i, f = ''] = s.split('.')
  const out: Dec[] = []
  for (let k = 0; k < i.length; k++) if (i[k] !== '0') out.push(dec(i[k] + '0'.repeat(i.length - 1 - k)))
  for (let k = 0; k < f.length; k++) if (f[k] !== '0') out.push(dec('0.' + '0'.repeat(k) + f[k]))
  return out
}
/** A line that multiplies the running value or takes a fraction of it (see Step.scale). */
export const scaleLine = (text: string, value: Dec): Step => ({ text, value, scale: true })
/** A line of a fraction item: the value it arrives at, and what leaving the line out would give (see Step.slip). */
export const fracLine = (text: string, value?: Frac, slip?: Frac): Step => ({ text, ...(value ? { frac: value } : {}), ...(slip && !(value && feq(slip, value)) ? { slip } : {}) })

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
