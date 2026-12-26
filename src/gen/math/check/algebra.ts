// A second way to work out algebra, for the independent check. It shares
// nothing with the app's own reader or its exact form (math/alg): this one
// turns a prompt's text straight into a calculation, puts numbers in for the
// letters, and compares what comes out, in whole-number arithmetic carried to
// 40 places. Test code only.

import { frac, type Frac } from '../../frac.ts'
import { tidy } from './read.ts'

// ---------- numbers to 40 places ----------

const PLACES = 40, ONE = 10n ** BigInt(PLACES)
/** Closer than this, two values count as equal: far finer than any two different answers. */
const CLOSE = 10n ** 14n
type Num = bigint
const of = (p: bigint, q = 1n): Num => (p * ONE) / q
/** Made once: a solution is looked for at hundreds of places, many with no value, and a new error each time takes longer than the arithmetic. */
const BY_ZERO = new RangeError('divide by zero'), NO_ROOT = new RangeError('an even root of a negative')
const abs = (x: bigint) => (x < 0n ? -x : x)
export const times = (a: Num, b: Num): Num => (a * b) / ONE
const mul = times
const div = (a: Num, b: Num) => { if (abs(b) < CLOSE) throw BY_ZERO; return (a * ONE) / b }
/** The whole-number n-th root, rounded down: Newton's steps down from a start that's too big. */
function iroot(x: bigint, n: bigint): bigint {
  if (x === 0n) return 0n
  const about = Number(x) ** (1 / Number(n)) * (1 + 1e-9)
  let r = Number.isFinite(about) ? BigInt(Math.ceil(about)) + 1n : 1n << (BigInt(x.toString(16).length * 4) / n + 1n)
  for (;;) { const next = ((n - 1n) * r + x / r ** (n - 1n)) / n; if (next >= r) return r; r = next }
}
function power(a: Num, e: Frac): Num {
  const p = abs(e.p)
  let base = a
  if (e.q !== 1n) {
    if (a < 0n && e.q % 2n === 0n) throw NO_ROOT
    base = iroot(abs(a) * ONE ** (e.q - 1n), e.q) * (a < 0n ? -1n : 1n)
  }
  let v = ONE
  for (let i = 0n; i < p; i++) v = mul(v, base)
  return e.p < 0n ? div(ONE, v) : v
}
export const near = (a: Num, b: Num): boolean => abs(a - b) < CLOSE * (1n + (abs(a) + abs(b)) / ONE)

// ---------- text to a calculation ----------

export type Env = Readonly<Record<string, Frac | Num>>
type Calc = (env: Env) => Num
const value = (x: Frac | Num): Num => (typeof x === 'bigint' ? x : of(x.p, x.q))

const cache = new Map<string, Calc>()
/** A line of algebra as a calculation. A letter's value comes from the env when it's run. */
export function calculation(src: string): Calc {
  const had = cache.get(src)
  if (had) return had
  if (cache.size > 5000) cache.clear()
  const toks = tidy(src).replace(/cube root of/g, '#3').replace(/(\d+)(?:st|nd|rd|th) root of/g, '#$1').match(/#\d+|\d+(?:\.\d+)?|[A-Za-zπ?²³√^()|+\-−×·÷/]/g) ?? []
  let i = 0, inBars = false
  const eat = (t: string) => { if (toks[i++] !== t) throw new Error(`expected ${t} in "${src}"`) }
  const exact = (): Frac => {
    // An exponent: a whole number, or a signed fraction in brackets.
    if (toks[i] === '(') { i++; const neg = toks[i] === '−' ? (i++, -1n) : 1n, p = BigInt(toks[i++]); let q = 1n; if (toks[i] === '/') { i++; q = BigInt(toks[i++]) } eat(')'); return frac(neg * p, q) }
    return frac(BigInt(toks[i++]))
  }
  const atom = (): Calc => {
    const t = toks[i++]
    if (t === '(') { const saved = inBars; inBars = false; const v = sum(); inBars = saved; eat(')'); return v }
    if (t === '|') { inBars = true; const v = sum(); inBars = false; eat('|'); return (e) => abs(v(e)) }
    if (t === '√') { const v = atom(); return (e) => power(v(e), frac(1, 2)) }
    if (t?.startsWith('#')) { const n = Number(t.slice(1)), v = atom(); return (e) => power(v(e), frac(1, n)) }
    if (/^\d/.test(t ?? '')) { const [w, d = ''] = t.split('.'), v = of(BigInt(w + d), 10n ** BigInt(d.length)); return () => v }
    if (t === 'π') return () => of(355n, 113n) // any fixed number will do: both sides get the same one
    if (/^[A-Za-z?]$/.test(t ?? '')) return (e) => { const x = e[t]; if (x === undefined) throw new Error(`no value for ${t}`); return value(x) }
    throw new Error(`can't read ${t} in "${src}"`)
  }
  const raised = (): Calc => {
    let v = atom()
    for (;;) {
      const t = toks[i]
      if (t !== '^' && t !== '²' && t !== '³') return v
      i++
      const e = t === '^' ? exact() : frac(t === '²' ? 2 : 3), b = v
      v = (env) => power(b(env), e)
    }
  }
  const over = (): Calc => {
    let v = raised()
    while (toks[i] === '/') { i++; const a = v, b = raised(); v = (e) => div(a(e), b(e)) }
    return v
  }
  const product = (): Calc => {
    let v = over()
    for (;;) {
      const t = toks[i], a = v
      if (t === '×' || t === '·') { i++; const b = over(); v = (e) => mul(a(e), b(e)) } else if (t === '÷') { i++; const b = over(); v = (e) => div(a(e), b(e)) } else if (t !== undefined && (/^[A-Za-zπ?√(\d#]/.test(t) || (t === '|' && !inBars))) { const b = over(); v = (e) => mul(a(e), b(e)) } else return v
    }
  }
  const sum = (): Calc => {
    let v: Calc
    if (toks[i] === '−' || toks[i] === '-') { i++; const a = product(); v = (e) => -a(e) } else v = product()
    while (toks[i] === '+' || toks[i] === '−' || toks[i] === '-') { const t = toks[i++], a = v, b = product(); v = t === '+' ? (e) => a(e) + b(e) : (e) => a(e) - b(e) }
    return v
  }
  const v = sum()
  if (i !== toks.length) throw new Error(`can't read all of "${src}"`)
  cache.set(src, v)
  return v
}
export const valueAt = (src: string, env: Env = {}): Num => calculation(src)(env)

// ---------- comparing ----------

/** Awkward positive numbers, so nothing is equal by accident; the first pair suits expressions with roots in them too. */
const SPOTS: readonly Frac[] = [frac(17, 10), frac(29, 13), frac(43, 11), frac(5, 7), frac(61, 9), frac(23, 19), frac(37, 8), frac(53, 17)]
const letters = (s: string) => [...new Set(s.replace(/cube root of|\d+(?:st|nd|rd|th) root of/g, '').match(/[A-Za-z]/g) ?? [])]
export function spots(names: readonly string[], n = 4): Env[] {
  return Array.from({ length: n }, (_, k) => Object.fromEntries(names.map((x, j) => [x, SPOTS[(k * 3 + j) % SPOTS.length]])))
}
/** Whether two expressions come out the same at every spot. */
export const agree = (a: string, b: string): boolean => spots(letters(a + b)).every((e) => near(valueAt(a, e), valueAt(b, e)))
/** A proof for an answer that must be worth what the prompt's expression is. */
export const worth = (expr: string) => (answer: string): boolean => agree(expr, answer)

// ---------- equations ----------

/** Left side minus right side. */
const gapOf = (equation: string): Calc => { const [l, r] = equation.split('=').map((s) => calculation(s.trim())); return (e) => l(e) - r(e) }
const zero = (x: Num) => abs(x) < CLOSE

/** What makes a linear equation true: a number (exact), none, or all. Three tries show it's linear; two find it. */
export function solveLinear(equation: string, letter = 'x'): Frac | 'none' | 'all' {
  const found = crossing(equation, letter)
  return typeof found === 'bigint' ? exactly(found) : found
}
/** The same, before it's turned back into a fraction. Other letters get their values from the env. */
export function crossing(equation: string, letter = 'x', env: Env = {}): Num | 'none' | 'all' {
  const g = gapOf(equation), at = (n: bigint) => g({ ...env, [letter]: of(n) }), g0 = at(0n), g1 = at(1n), slope = g1 - g0
  if (!near(at(7n), g0 + 7n * slope)) throw new Error(`"${equation}" isn't linear`)
  if (zero(slope)) return zero(g0) ? 'all' : 'none'
  return div(-g0, slope)
}
/** A value as the fraction it is: the smallest bottom that fits to 26 places. */
export function exactly(x: Num, most = 1000n): Frac {
  for (let q = 1n; q <= most; q++) { const p = (x * q + (x < 0n ? -ONE / 2n : ONE / 2n)) / ONE; if (abs(of(p, q) - x) < CLOSE) return frac(p, q) }
  throw new Error('not a simple fraction')
}
/** A number-only expression's exact value. */
export const calculate = (src: string): Frac => { if (src.includes('!')) throw new Error('a factorial isn’t read here'); return exactly(valueAt(src), 100_000n) }
export const linear = (equation: string, letter = 'x'): Frac => { const v = solveLinear(equation, letter); if (typeof v === 'string') throw new Error(`"${equation}" has ${v}`); return v }

/** The separate numbers in an answer: "x = 3 ± √7" isn't used by generators, so a comma is all there is to split on. */
export const listed = (answer: string): string[] => answer.split(', ')
/** Whether an answer's numbers all solve a quadratic, and there are as many as it has. */
export const solvesQuadratic = (equation: string) => (answer: string): boolean => {
  const g = gapOf(equation), at = (n: bigint) => g({ x: of(n) }), [y0, y1, y2] = [at(0n), at(1n), at(2n)]
  const a = (y2 - 2n * y1 + y0) / 2n, b = y1 - y0 - a, d = mul(b, b) - 4n * mul(a, y0)
  if (!near(at(5n), 25n * a + 5n * b + y0)) throw new Error(`"${equation}" isn't quadratic`)
  const count = zero(d) ? 1 : d > 0n ? 2 : 0
  if (answer === 'no solution') return count === 0
  const roots = listed(answer).map((x) => valueAt(x))
  return roots.length === count && new Set(roots.map(String)).size === count && roots.every((x) => zero(g({ x })))
}
/** The same for an equation with a bar in it, by walking along the number line and counting where the sides cross. */
export const solvesCrossing = (equation: string) => (answer: string): boolean => {
  const g = gapOf(equation)
  let count = 0, last = 0n
  for (let k = -480n; k <= 480n; k++) { const y = g({ x: of(k, 12n) }); if (zero(y)) count++; else if (last !== 0n && y > 0n !== last > 0n) count++; last = zero(y) ? 0n : y }
  if (answer === 'no solution') return count === 0
  const roots = listed(answer).map((x) => valueAt(x))
  return roots.length === count && new Set(roots.map(String)).size === count && roots.every((x) => zero(g({ x })))
}
/** Whether putting the answer in for the letter makes the formula true. */
export const solvesFor = (equation: string, letter: string) => (answer: string): boolean => {
  if (answer.includes(letter)) return false
  const g = gapOf(equation)
  return spots(letters(equation + answer).filter((x) => x !== letter)).every((e) => zero(g({ ...e, [letter]: valueAt(answer, e) })))
}

const HOLDS: Record<string, (d: Num) => boolean> = { '<': (d) => d < 0n && !zero(d), '>': (d) => d > 0n && !zero(d), '≤': (d) => d < 0n || zero(d), '≥': (d) => d > 0n || zero(d) }
/** Whether an inequality is true at a number. */
export function holds(s: string, x: Num): boolean {
  const m = /^(.+?) ([<>≤≥]) (.+)$/.exec(s)
  if (!m) throw new Error(`"${s}" isn't an inequality`)
  return HOLDS[m[2]](valueAt(m[1], { x }) - valueAt(m[3], { x }))
}
/** Whether two inequalities are true at the same places: far out, close in, and right at the edge. */
export const sameRay = (given: string) => (answer: string): boolean => {
  const at = valueAt(/[<>≤≥] (.+)$/.exec(answer)![1])
  return [-1000n * ONE, -ONE, -ONE / 1000n, 0n, ONE / 1000n, ONE, 1000n * ONE].every((d) => holds(given, at + d) === holds(answer, at + d))
}
