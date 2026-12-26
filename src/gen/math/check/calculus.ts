// Calculus done the slow way, for the checkers: a limit by going closer and
// closer, a slope from two places very near each other, and an area by adding
// up a great many thin strips. Nothing here knows a rule for any of them. Lines
// of working with limits, derivatives and integrals in them are tried with
// numbers here too. Test code only.

import { parse, pieces, type Ex } from '../alg/expr.ts'
import type { Problem } from '../types.ts'
import { close, exact, valueAt, type Fn } from './value.ts'
import { frac, type Truth } from './read.ts'

/** A value where there's none is NaN. */
export const tried = (f: Fn): Fn => (x) => { try { return f(x) } catch (e) { if (e instanceof RangeError) return NaN; throw e } }
/** What values taken twice as close each time are heading for (Neville's way). */
function heading(ys: number[]): number {
  let row = ys
  for (let k = 1; row.length > 1; k++) row = row.slice(1).map((y, i) => (2 ** k * y - row[i]) / (2 ** k - 1))
  return row[0]
}
/** From one side of a number. */
function beside(f: Fn, a: number, way: 1 | -1): number {
  const far = f(a + way * 1e-3), near = f(a + way * 1e-7)
  if (Math.abs(near) > 1e4 && Math.abs(near) > 50 * Math.abs(far)) return near > 0 ? Infinity : -Infinity
  return heading(Array.from({ length: 7 }, (_, k) => f(a + (way * 0.02) / 2 ** k)))
}
/** The limit of a function at a number or far out; null when it has none. */
export function limit(f_: Fn, a: number, side?: 'left' | 'right'): number | null {
  const f = tried(f_)
  if (Math.abs(a) === Infinity) {
    const s = a > 0 ? 1 : -1, at = (x: number) => f(s * x), [p, q] = [at(60), at(240)]
    if (Math.abs(q) > 30 && Math.abs(q) > 1.8 * Math.abs(p)) return q > 0 ? Infinity : -Infinity
    return heading(Array.from({ length: 6 }, (_, k) => at(200 * 2 ** k)))
  }
  const l = side === 'right' ? null : beside(f, a, -1), r = side === 'left' ? null : beside(f, a, 1)
  if (l === null || r === null) return (l ?? r)!
  return l === r || close(l, r, 1e-6) ? (Math.abs(l) === Infinity ? l : (l + r) / 2) : null
}
/** The slope of a graph at a place, from places on both sides of it. Beside a wall they have to be closer, so it's done three times, and the two that agree best count. */
export function slope(f: Fn, x: number): number {
  const d = (h: number) => (f(x + h) - f(x - h)) / (2 * h)
  const at = [1e-3, 1e-4, 1e-5].map((h) => { const [a, b, c] = [d(4 * h), d(2 * h), d(h)], [p, q] = [(4 * b - a) / 3, (4 * c - b) / 3]; return (16 * q - p) / 15 })
  return Math.abs(at[0] - at[1]) <= Math.abs(at[1] - at[2]) ? at[0] : at[1]
}
/** The area between a graph and the axis, counted as negative below it: thin strips, each weighed at two places. */
export function area(f: Fn, a: number, b: number, n = 400): number {
  const w = (b - a) / n, k = Math.sqrt(3 / 5) / 2
  let s = 0
  for (let i = 0; i < n; i++) { const m = a + (i + 0.5) * w; s += (5 * f(m - k * w) + 8 * f(m) + 5 * f(m + k * w)) / 18 }
  return s * w
}
/** Every place from lo to hi where a function is 0, to a millionth. */
export function zeros(f_: Fn, lo = -30, hi = 30, step = 1 / 48): number[] {
  const f = tried(f_), out: number[] = [], add = (x: number) => { if (!out.some((y) => Math.abs(x - y) < 1e-4)) out.push(Math.round(x * 1e9) / 1e9 + 0) }
  for (let a = lo, last = f(lo); a < hi; a += step) {
    const b = a + step, m = (a + b) / 2, [p, q, t] = [last, f(b), f(m)]
    last = q
    if (Math.abs(p) < 1e-11) { add(a); continue }
    if (p * q < 0 && Math.abs(p) < 1e6 && Math.abs(q) < 1e6) { let [l, r] = [a, b]; for (let i = 0; i < 60; i++) { const c = (l + r) / 2; if (f(l) * f(c) <= 0) r = c; else l = c } add((l + r) / 2) }
    // A touch: closest to 0 in the middle.
    else if (Math.abs(t) < Math.abs(p) && Math.abs(t) < Math.abs(q) && Math.min(Math.abs(p), Math.abs(q)) < 1) { let [l, r] = [a, b]; for (let i = 0; i < 80; i++) { const u = l + (r - l) / 3, v = r - (r - l) / 3; if (Math.abs(f(u)) < Math.abs(f(v))) r = v; else l = u } if (Math.abs(f((l + r) / 2)) < 1e-10) add((l + r) / 2) }
  }
  return out
}
/** A decimal as the number it has to be. */
export const number = (v: number, most = 400) => { const { p, q } = exact(v, most); return frac(p, q) }

// ---------- answers ----------

const SPOTS = [0.37, 0.71, 1.21, 1.7, 2.23, 2.94, 3.46]
/** An answer in x that comes to the same as this wherever both have values. */
export const sameRule = (want: Fn, spots: readonly number[] = SPOTS) => (answer: string): boolean => {
  let n = 0
  for (const x of spots) { const a = tried(want)(x), b = tried((t) => valueAt(answer, { x: t }))(x); if (Number.isNaN(a) && Number.isNaN(b)) continue; if (!close(a, b, 1e-7)) return false; n++ }
  if (n < 3) throw new Error('too few places to try')
  return true
}
/** An answer whose own slope is this everywhere, with a C in it that only moves it up or down. */
export const hasSlope = (want: Fn, spots: readonly number[] = SPOTS) => (answer: string): boolean => {
  const at = (x: number, c: number) => valueAt(answer, { x, C: c })
  return /\bC\b/.test(answer) && spots.every((x) => close(slope((t) => at(t, 2), x), tried(want)(x), 1e-7) && close(at(x, 5) - at(x, 2), 3, 1e-9))
}
/** What a limit's answer has to say. */
export const limitIs = (v: number | null): Truth => (answer) => {
  if (v === null || answer === 'does not exist') return v === null && answer === 'does not exist'
  const got = answer === 'infinity' ? Infinity : answer === '−infinity' ? -Infinity : valueAt(answer)
  return got === v || (Math.abs(v) < Infinity && close(got, v, 1e-6))
}

// ---------- lines of working ----------

type Known = { fns: Record<string, Fn>; slopes: Record<string, Fn>; points: Map<string, number> }
/** What the question says about its functions: their rules, and single values ("f(2) = 5", or a table's). */
function known(p: Problem): Known {
  const out: Known = { fns: {}, slopes: {}, points: new Map() }
  for (const x of pieces(p.math ?? '')) {
    if (!('math' in x)) continue
    const rule = /^([a-zA-Z])('?)\(([a-z])\) = (.+)$/.exec(x.math), one = /^([a-zA-Z]'?)\((−?\d+)\) = (−?[\d/.]+)$/.exec(x.math)
    if (one) out.points.set(`${one[1]} ${one[2]}`, valueAt(one[3]))
    else if (rule) { const body = parse(rule[4]); (rule[2] ? out.slopes : out.fns)[rule[1]] = (t) => value(body, { [rule[3]]: t }, out) }
  }
  if (p.diagram?.kind === 'table') { const [head, ...rows] = p.diagram.rows; for (const r of rows) r.cells.forEach((c, i) => out.points.set(`${r.name.replace('’', "'").replace(/\(.*/, '')} ${head.cells[i]}`, valueAt(c))) }
  return out
}
const N = (x: number) => `${x}`.replace('-', '−')
type Env = Readonly<Record<string, number>>
/** What an expression comes to, with numbers for its letters. NaN where it has no value or something in it isn't known. */
function value(x: Ex, env: Env, k: Known): number {
  const go = (y: Ex, e = env) => value(y, e, k), as = (v: string, y: Ex): Fn => (t) => go(y, { ...env, [v]: t })
  switch (x.k) {
    case 'num': return Number(x.s)
    case 'mixed': return Number(x.w) + Number(x.a) / Number(x.b)
    case 'sym': return x.s === 'π' ? Math.PI : x.s === '∞' ? Infinity : env[x.s] ?? (x.s === 'e' ? Math.E : NaN)
    case 'par': return go(x.x)
    case 'sum': return x.xs.reduce((s, t) => s + (t.sign === '−' ? -1 : 1) * go(t.x), 0)
    case 'prod': {
      let v = 1
      for (let i = 0; i < x.xs.length; i++) {
        const f = x.xs[i], next = x.xs[i + 1], name = f.k === 'sym' ? f.s : f.k === 'prime' && f.x.k === 'sym' ? `${f.x.s}'` : ''
        const called = name && next?.k === 'par' && x.ops[i] === '' && (k.fns[name[0]] || k.slopes[name[0]] || [...k.points.keys()].some((y) => y.startsWith(name[0])))
        const y = called ? apply(name, go(next), k) : go(f)
        v = i && x.ops[i - 1] === '÷' ? v / y : v * y
        if (called) i++
      }
      return v
    }
    case 'frac': return go(x.a) / go(x.b)
    case 'pow': { const b = go(x.x), e = go(x.e); return b < 0 && !Number.isInteger(e) ? NaN : b ** e }
    case 'root': { const v = go(x.x); return x.n === 3 ? Math.cbrt(v) : v < 0 ? NaN : v ** (1 / x.n) }
    case 'abs': return Math.abs(go(x.x))
    case 'trig': { const v = go(x.x), f = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (t: number) => 1 / Math.cos(t), csc: (t: number) => 1 / Math.sin(t), cot: (t: number) => 1 / Math.tan(t), arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan }; return f[x.f](v) }
    case 'log': return Math.log(go(x.x)) / Math.log(go(x.b))
    case 'lim': return limit(as(x.v, x.x), go(x.to), x.side) ?? NaN
    case 'int': return x.ends ? area(as(x.v, x.x), go(x.ends[0]), go(x.ends[1]), 60) : NaN
    case 'deriv': return slope(as(x.v, x.x), env[x.v] ?? NaN)
    default: return NaN
  }
}
function apply(name: string, at: number, k: Known): number {
  const one = k.points.get(`${name} ${N(at)}`)
  if (one !== undefined) return one
  const f = name[0]
  if (name.length === 1) return k.fns[f]?.(at) ?? NaN
  return k.slopes[f]?.(at) ?? (k.fns[f] ? slope(k.fns[f], at) : NaN)
}
const CALLED = /limit |integral |d\/d[a-z]|[a-zA-Z]'|[fghFsv]\(/
/** Whether a line is one of these; the rest are read as plain algebra. */
export const isCalculus = (line: string): boolean => CALLED.test(line)
/** Whether every "=" in it holds: at the x the question is about, or at any x, when tried. */
export function trueOfCalculus(line: string, p: Problem): boolean {
  let x: Ex
  try { x = parse(line) } catch { return false }
  if (x.k !== 'rel') return true
  if (!x.ops.every((o) => o === '=')) return false
  const k = known(p), a = p.answer, asked = a.kind === 'num' ? Number(a.value.n) / 10 ** a.value.s : a.kind === 'frac' ? Number(a.value.p) / Number(a.value.q) : null
  // A function the answer itself gives.
  if (a.kind === 'math' && (a.form === 'rule' || a.form === 'antiderivative')) { const name = /What is ([a-z])(’?)\(x\)/.exec(p.prompt); if (name) { const body = parse(a.text); (name[2] ? k.slopes : k.fns)[name[1]] ??= (t) => value(body, { x: t, C: 0 }, k) } }
  const rel = x, holds = (env: Env): boolean | null => {
    const vs = rel.xs.map((s) => value(s, env, k))
    if (vs.some((v) => Number.isNaN(v))) return null
    return vs.slice(1).every((v, i) => v === vs[i] || close(v, vs[i], 1e-6))
  }
  const tries = SPOTS.map((t) => holds({ x: t, h: 0.31 + t / 7, C: 2, t: t + 0.13, u: t + 0.4, n: 2 + Math.round(t) })).filter((v) => v !== null)
  if (tries.length > 2 && tries.every((v) => v)) return true
  return asked !== null && holds({ x: asked, k: asked, a: asked, c: asked, t: asked }) === true
}
