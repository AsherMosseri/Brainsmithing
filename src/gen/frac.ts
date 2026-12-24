// Exact fractions, for answers a decimal can't hold: value = p / q, always in
// lowest terms with q > 0, so equal values are equal parts.

import { dec, div, norm, show, type Dec } from './dec.ts'

export interface Frac {
  readonly p: bigint
  readonly q: bigint
}

const gcdBig = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a }

export function frac(p: number | bigint, q: number | bigint = 1n): Frac {
  let a = BigInt(p), b = BigInt(q)
  if (b === 0n) throw new RangeError('divide by zero')
  if (b < 0n) { a = -a; b = -b }
  const g = gcdBig(a, b)
  return { p: a / g, q: b / g }
}

export const fadd = (a: Frac, b: Frac): Frac => frac(a.p * b.q + b.p * a.q, a.q * b.q)
export const fsub = (a: Frac, b: Frac): Frac => frac(a.p * b.q - b.p * a.q, a.q * b.q)
export const fmul = (a: Frac, b: Frac): Frac => frac(a.p * b.p, a.q * b.q)
export const fdiv = (a: Frac, b: Frac): Frac => frac(a.p * b.q, a.q * b.p)
export const fneg = (a: Frac): Frac => ({ p: -a.p, q: a.q })
export const fcmp = (a: Frac, b: Frac): number => { const x = a.p * b.q, y = b.p * a.q; return x < y ? -1 : x > y ? 1 : 0 }
export const feq = (a: Frac, b: Frac) => fcmp(a, b) === 0

export const fromDec = (d: Dec): Frac => frac(d.n, 10n ** BigInt(d.s))
/** The same value as a decimal; throws when it never ends (or needs more than 12 places). */
export const toDec = (f: Frac): Dec => div(dec(f.p), dec(f.q))

/** The first `places` decimals of a value, the rest cut off (not rounded). */
export function cutOff(f: Frac, places: number): Dec {
  return norm({ n: (f.p * 10n ** BigInt(places)) / f.q, s: places }) // BigInt division drops the rest, toward zero
}

/** "-3/4", or "5" for a whole number: how an answer is stored. */
export const plainFrac = (f: Frac): string => (f.q === 1n ? `${f.p}` : `${f.p}/${f.q}`)
/** Display form: a real minus sign, thousands separators. */
export const showFrac = (f: Frac): string => (f.q === 1n ? show(dec(f.p)) : `${show(dec(f.p))}/${show(dec(f.q))}`)

/** What was typed for a fraction, and whether it's written in lowest terms; null when it isn't a fraction like 3/4. */
export function parseFraction(raw: string): { value: Frac; lowest: boolean } | null {
  const m = /^(-?)(\d+)\/(\d+)$/.exec(raw.replace(/[,\s]/g, '').replace(/[−–]/g, '-'))
  if (!m || BigInt(m[3]) === 0n) return null
  const value = frac(BigInt(m[1] + m[2]), BigInt(m[3]))
  return { value, lowest: BigInt(m[3]) === value.q }
}

// ---------- mixed numbers ----------

/** The whole part and the fraction part of a value's size: 11/4 is 2 and 3/4, and so is −11/4 (its sign goes in front). */
export function mixedParts(f: Frac): { neg: boolean; whole: bigint; part: Frac } {
  const p = f.p < 0n ? -f.p : f.p
  return { neg: f.p < 0n, whole: p / f.q, part: frac(p % f.q, f.q) }
}
const asMixed = (f: Frac, gap: string, minus: string, whole: (n: bigint) => string): string => {
  const { neg, whole: w, part } = mixedParts(f)
  const words = part.p === 0n ? [whole(w)] : w === 0n ? [plainFrac(part)] : [whole(w), plainFrac(part)]
  return (neg ? minus : '') + words.join(gap)
}
/** "-2 3/4": how a mixed answer is stored. */
export const plainMixed = (f: Frac): string => asMixed(f, ' ', '-', (n) => `${n}`)
/** "−2 3/4", with a space that never breaks across lines. */
export const showMixed = (f: Frac): string => asMixed(f, '\u00a0', '−', (n) => show(dec(n)))

/** What was typed for a mixed number: its value, and whether the fraction part is less than 1 and in lowest terms. Null when it isn't one. */
export function parseMixed(raw: string): { value: Frac; proper: boolean; lowest: boolean } | null {
  const m = /^([-−–]?)(\d+)[ \u00a0]+(\d+)\/(\d+)$/.exec(raw.trim().replace(/,/g, ''))
  if (!m || BigInt(m[4]) === 0n) return null
  const p = BigInt(m[3]), q = BigInt(m[4]), part = frac(p, q)
  const size = fadd(frac(BigInt(m[2])), part)
  return { value: m[1] ? fneg(size) : size, proper: p < q && p > 0n && m[2] !== '0', lowest: part.q === q }
}
