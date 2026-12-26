// What the makers of trigonometry share: angles by the degree, written either
// way; the exact values all around the circle, each a fraction times a root;
// and questions that pick from four sentences. Skills are lists of ways of
// asking, as in geometry (../geo/kit.ts).

import { frac, m, N, type Frac, type R, type Vals } from '../fun/kit.ts'

export type Fn = 'sin' | 'cos' | 'tan' | 'csc' | 'sec' | 'cot'
export const THREE = ['sin', 'cos', 'tan'] as const, SIX = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'] as const
export const NAME: Readonly<Record<Fn, string>> = { sin: 'sine', cos: 'cosine', tan: 'tangent', csc: 'cosecant', sec: 'secant', cot: 'cotangent' }

// ---------- angles ----------

/** The angles with exact values that aren't on an axis, and the ones that are. */
export const SLANTED = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330] as const, STRAIGHT = [0, 90, 180, 270] as const
export const FIRST = [30, 45, 60] as const, BEYOND = SLANTED.filter((d) => d > 90)
export const lap = (deg: number): number => ((deg % 360) + 360) % 360
export const quadrant = (deg: number): number => Math.floor(lap(deg) / 90) + 1
/** The angle left to the nearest part of the x-axis. */
export const near = (deg: number): number => { const t = lap(deg); return t <= 90 ? t : t <= 180 ? 180 - t : t <= 270 ? t - 180 : 360 - t }
/** A fraction of π: "(5π)/6", "−π/3", "2π", "0". */
export function piOf(f: Frac): string {
  const k = f.p < 0n ? -f.p : f.p, top = k === 1n ? 'π' : `${k}π`
  return k === 0n ? '0' : `${f.p < 0n ? '−' : ''}${f.q === 1n ? top : `${k === 1n ? top : `(${top})`}/${f.q}`}`
}
export const rad = (deg: number): string => piOf(frac(2 * deg, 360))
export const angle = (deg: number, radians: boolean | number): string => (radians ? rad(deg) : `${N(deg)}°`)
/** "sin 150°", "cos((5π)/6)", "tan(−45°)". */
export const at = (f: string, deg: number, radians: boolean | number): string => (radians || deg < 0 ? `${f}(${angle(deg, radians)})` : `${f} ${deg}°`)
export const PART = ['', 'first', 'second', 'third', 'fourth'] as const
/** How the angle left to the x-axis is found. */
export const toAxis = (deg: number, radians: boolean | number): string => {
  const t = lap(deg), a = (d: number) => angle(d, radians)
  return t < 90 ? a(t) : t < 180 ? `${a(180)} − ${a(t)} = ${a(180 - t)}` : t < 270 ? `${a(t)} − ${a(180)} = ${a(t - 180)}` : `${a(360)} − ${a(t)} = ${a(360 - t)}`
}

// ---------- exact values ----------

/** A fraction times the root of a whole number with no square in it. */
export type Exact = readonly [Frac, number]
const F = (p: number, q = 1): Frac => frac(p, q)
export function times(a: Exact, b: Exact): Exact {
  let k = a[1] * b[1], out = 1
  for (let j = 2; j * j <= k; j++) while (k % (j * j) === 0) { k /= j * j; out *= j }
  return [frac(a[0].p * b[0].p * BigInt(out), a[0].q * b[0].q), k]
}
const flip = ([f, r]: Exact): Exact => [frac(f.q, f.p * BigInt(r)), r]
export const whole = (n: number | Frac): Exact => [typeof n === 'number' ? F(n) : n, 1]
export const minus = ([f, r]: Exact): Exact => [frac(-f.p, f.q), r]
/** "−√3/2", "(2√3)/3", "5√2", "1/2". */
export function text([f, r]: Exact): string {
  if (r === 1 || f.p === 0n) return N(f)
  const k = f.p < 0n ? -f.p : f.p, top = `${k === 1n ? '' : k}√${r}`
  return `${f.p < 0n ? '−' : ''}${f.q === 1n ? top : `${k === 1n ? top : `(${top})`}/${f.q}`}`
}
const SIN: Readonly<Record<number, Exact>> = { 0: whole(0), 30: whole(F(1, 2)), 45: [F(1, 2), 2], 60: [F(1, 2), 3], 90: whole(1) }
/** One of the six for an angle that has an exact value; null where it has none. */
export function value(f: Fn, deg: number): Exact | null {
  const t = lap(deg), n = near(t), s = t > 180 ? minus(SIN[n]) : SIN[n], c = t > 90 && t < 270 ? minus(SIN[90 - n]) : SIN[90 - n]
  const over = (a: Exact, b: Exact) => (b[0].p === 0n ? null : times(a, flip(b)))
  return f === 'sin' ? s : f === 'cos' ? c : f === 'tan' ? over(s, c) : f === 'cot' ? over(c, s) : f === 'sec' ? over(whole(1), c) : over(whole(1), s)
}
export const said = (f: Fn, deg: number): string => { const v = value(f, deg); return v ? text(v) : 'undefined' }
export const EXACT = { form: 'exact-value', letters: 'x', exact: true } as const
/** Without the promise that a root is in it, for an answer that's a plain number. */
export const exactly = (v: string) => ({ text: v, form: 'exact-value', letters: 'x', ...(v.includes('√') ? { exact: true as const } : {}) }) as const
export const inPi = (v: string) => ({ text: v, form: 'simplest', letters: 'π', ...(v.includes('π') ? { exact: true as const } : {}) }) as const
export const PI = ', in terms of π'

// ---------- wording ----------

export const texts = (xs: readonly (readonly [string, string])[]) => xs.map(([t, why]) => ({ text: t, why }))
export const word = (v: Vals, k: string): string => String((v as Readonly<Record<string, unknown>>)[k])
export const fOf = (v: Vals, k = 'f'): Fn => word(v, k) as Fn
/** Keeps words beside a problem's numbers. */
export const flag = (b: boolean): number => Number(b)
export const Say = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
/** A right triangle's sides with no factor in common, smaller leg first. */
export const NEAT = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const
export const neat = (r: R, most = 29): [number, number, number] => { const [a, b, c] = r.pick(NEAT.filter((t) => t[2] <= most)); return r.bool() ? [a, b, c] : [b, a, c] }
export const mm = (...xs: readonly string[]): string => m(xs.join(' = '))

export { grid, skill, choice, pt, signed, until, frac, gcd, m, N, neg, sum, str, surd, outOf, words, rounded, settled, six, D, scaled, feq, fadd, fdiv, fmul, fneg, fsub, type Ask, type At, type Frac, type FullMaker, type Grid, type Problem, type R, type Vals, type Way, type Wrong } from './parts.ts'
