// A second way to work out numbers with i in them, to 40 places: the text goes
// straight to a real and an imaginary part. It also takes a power with a letter
// in it, a sine or a cosine of any number of degrees, and a sum written with Σ.
// Shares nothing with math/alg. Test code only.

import type { Frac } from '../../frac.ts'
import { exactly, near, times } from './algebra.ts'
import { tidy } from './read.ts'

const ONE = 10n ** 40n
export type Pair = readonly [re: bigint, im: bigint]
export const real = (p: bigint, q = 1n): Pair => [(p * ONE) / q, 0n]
const ZERO: Pair = [0n, 0n], UNIT = real(1n)
export const plus = (a: Pair, b: Pair): Pair => [a[0] + b[0], a[1] + b[1]]
export const minus = (a: Pair, b: Pair): Pair => [a[0] - b[0], a[1] - b[1]]
export const by = (a: Pair, b: Pair): Pair => [times(a[0], b[0]) - times(a[1], b[1]), times(a[0], b[1]) + times(a[1], b[0])]
export const over = (a: Pair, b: Pair): Pair => { const d = times(b[0], b[0]) + times(b[1], b[1]); if (d < 10n ** 20n) throw new RangeError('divide by zero'); const t = by(a, [b[0], -b[1]]); return [(t[0] * ONE) / d, (t[1] * ONE) / d] }
export const alike = (a: Pair, b: Pair): boolean => near(a[0], b[0]) && near(a[1], b[1])
export function root(x: bigint): bigint {
  if (x <= 0n) return 0n
  let r = x * ONE, last = r + 1n
  const n = r
  while (r < last) { last = r; r = (r + n / r) / 2n }
  return last
}
/** Cosine and sine of degrees, by their series. */
export function turn(deg: bigint): Pair {
  const PI = 31415926535897932384626433832795028841972n, d = ((deg % 360n) + 540n) % 360n - 180n, x = (d * PI) / 180n
  let c = 0n, s = 0n, t = ONE
  for (let k = 1n; t !== 0n; k++) { const part = (k - 1n) % 4n; if (part === 0n) c += t; else if (part === 1n) s += t; else if (part === 2n) c -= t; else s -= t; t = times(t, x) / k }
  return [c, s]
}
const whole = (x: Pair): bigint => { const f = exactly(x[0], 1n); if (!near(x[1], 0n)) throw new Error('not a real number'); return f.p }

const SIGMA = /sum from ([a-z]) = (\d+) to (\d+|infinity) of (.+)$/
/** What some text comes to. Its letters get their values from the env; i is the imaginary unit. */
export function worked(src: string, env: Readonly<Record<string, Pair>> = {}): Pair {
  const series = SIGMA.exec(src)
  if (series) {
    if (series.index) throw new Error('something before a sum')
    // One that never ends is added up until what's left is too small to see.
    const from = Number(series[2]), to = series[3] === 'infinity' ? from + 300 : Number(series[3])
    let v = ZERO
    for (let k = from; k <= to; k++) v = plus(v, worked(series[4], { ...env, [series[1]]: real(BigInt(k)) }))
    return v
  }
  const toks = tidy(src).replace(/−/g, '-').match(/sin|cos|\d+(?:\.\d+)?|[A-Za-z²³√^()|+\-×·÷/°]/g) ?? []
  let i = 0
  const eat = (t: string) => { if (toks[i++] !== t) throw new Error(`expected ${t} in "${src}"`) }
  const atom = (): Pair => {
    const t = toks[i++] ?? ''
    if (t === '(') { const v = sum(); eat(')'); return v }
    if (t === '|') { const v = sum(); eat('|'); return [root(times(v[0], v[0]) + times(v[1], v[1])), 0n] }
    if (t === '√') { const v = atom(); if (v[1] !== 0n) throw new Error('a root of i'); return v[0] < 0n ? [0n, root(-v[0])] : [root(v[0]), 0n] }
    if (t === 'sin' || t === 'cos') { const at = whole(atom()); if (toks[i] === '°') i++; return [turn(at)[t === 'cos' ? 0 : 1], 0n] }
    if (/^\d/.test(t)) { const [w, d = ''] = t.split('.'); return real(BigInt(w + d), 10n ** BigInt(d.length)) }
    if (env[t]) return env[t]
    if (t === 'i') return [0n, ONE]
    throw new Error(`can't read ${t} in "${src}"`)
  }
  const raised = (): Pair => {
    let v = atom()
    for (;;) {
      const t = toks[i]
      if (t !== '^' && t !== '²' && t !== '³') return v
      i++
      let e: bigint
      if (t === '^') { const minus_ = toks[i] === '-' ? (i++, -1n) : 1n; e = minus_ * whole(atom()) } else e = t === '²' ? 2n : 3n
      let w = UNIT
      for (let k = 0n; k < (e < 0n ? -e : e); k++) w = by(w, v)
      v = e < 0n ? over(UNIT, w) : w
    }
  }
  const divided = (): Pair => { let v = raised(); while (toks[i] === '/') { i++; v = over(v, raised()) } return v }
  const product = (): Pair => {
    let v = divided()
    for (;;) {
      const t = toks[i]
      if (t === '×' || t === '·') { i++; v = by(v, divided()) } else if (t === '÷') { i++; v = over(v, divided()) } else if (t !== undefined && /^[A-Za-z(√\d]/.test(t)) v = by(v, divided()); else return v
    }
  }
  const sum = (): Pair => {
    let v: Pair
    if (toks[i] === '-') { i++; v = minus(ZERO, product()) } else v = product()
    while (toks[i] === '+' || toks[i] === '-') v = toks[i++] === '+' ? plus(v, product()) : minus(v, product())
    return v
  }
  const v = sum()
  if (i !== toks.length) throw new Error(`can't read all of "${src}"`)
  return v
}
/** The same for text that has to come to a plain number. */
export const number = (src: string, env: Readonly<Record<string, Pair>> = {}, most = 100_000n): Frac => { const v = worked(src, env); if (!near(v[1], 0n)) throw new Error(`"${src}" isn't real`); return exactly(v[0], most) }
export const of = (f: Frac): Pair => real(f.p, f.q)
