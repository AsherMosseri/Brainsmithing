// The form a typed expression is in, term by term: what's left to combine,
// simplify or multiply out. judge.ts and plane.ts put these to use once the
// value is known to be right.

import { feq, frac, type Frac } from '../../frac.ts'
import { bare, type Ex, type Rel } from './expr.ts'
import { asNumber, asSum, norm } from './norm.ts'
import type { MathFix } from './types.ts'

export const ONE = frac(1)


/** The terms of a sum, brackets around a whole sum opened, signs dropped. */
export function terms(x: Ex): Ex[] {
  const y = bare(x)
  return y.k === 'sum' ? y.xs.flatMap((t) => terms(t.x)) : [y]
}
/** What's multiplied on the top and the bottom of a term. A sum in brackets stays one part. */
export function parts(x: Ex): { top: Ex[]; bottom: Ex[] } {
  const y = bare(x)
  if (y.k === 'sum' && y.xs.length === 1) return parts(y.xs[0].x)
  if (y.k === 'frac') { const a = parts(y.a), b = parts(y.b); return { top: [...a.top, ...b.bottom], bottom: [...a.bottom, ...b.top] } }
  if (y.k === 'prod') {
    const out = { top: [] as Ex[], bottom: [] as Ex[] }
    y.xs.forEach((f, i) => { const p = parts(f), over = i > 0 && y.ops[i - 1] === '÷'; out[over ? 'bottom' : 'top'].push(...p.top); out[over ? 'top' : 'bottom'].push(...p.bottom) })
    return out
  }
  return { top: [y], bottom: [] }
}
/** Trig functions in an expression, and the fractions and extra terms round them: what's left to simplify. */
export function trigSize(x: Ex): number {
  const y = bare(x)
  return (y.k === 'trig' ? 1 : y.k === 'sum' ? y.xs.length - 1 : y.k === 'frac' && has(y.b, (z) => z.k === 'trig') ? 1 : 0) + (y.k === 'trig' ? 0 : kids(y).reduce((n, z) => n + trigSize(z), 0))
}
export const numberOf = (x: Ex): Frac | null => { const v = norm(x); return v && asNumber(v) }
export const gcd = (a: bigint, b: bigint): bigint => (b ? gcd(b, a % b) : a < 0n ? -a : a)
export const has = (x: Ex, f: (y: Ex) => boolean): boolean => f(x) || kids(x).some((y) => has(y, f))
const kids = (x: Ex): Ex[] => {
  switch (x.k) {
    case 'sum': return x.xs.map((t) => t.x)
    case 'prod': case 'rel': case 'list': case 'pair': case 'vec': return x.xs
    case 'frac': return [x.a, x.b]
    case 'pow': return [x.x, x.e]
    case 'root': case 'par': case 'abs': case 'trig': case 'deg': case 'sigma': case 'lim': case 'int': case 'deriv': case 'prime': return [x.x]
    case 'log': return [x.b, x.x]
    case 'span': return x.xs
    case 'mat': return x.rows.flat()
    default: return []
  }
}

export interface TermRules { roots?: boolean; negative?: boolean; letterBelow?: boolean }
/** What's left to do inside one term, if anything. */
export function termFix(x: Ex, o: TermRules = {}): MathFix | null {
  const { top, bottom } = parts(x)
  const nums: [bigint[], bigint[]] = [[], []], seen = new Set<string>()
  let roots = 0, decimal = false
  if (o.roots && bottom.some((f) => has(f, (y) => y.k === 'root'))) return 'rationalize'
  for (const [side, list] of [top, bottom].entries()) for (const f of list) {
    if (f.k === 'num') {
      if (f.s.includes('.')) decimal = true
      nums[side].push(BigInt(f.s.replace('.', '')))
      continue
    }
    if (f.k === 'mixed') return 'improper'
    if (f.k === 'sum' || f.k === 'prod') return 'expand'
    if (f.k === 'root') {
      if (!o.roots) return 'as-exponent'
      if (f.n !== 2) return 'radical'
      const r = rootFix(f.x)
      if (r) return r
      roots++
      continue
    }
    const base = f.k === 'pow' ? bare(f.x) : f
    if (base.k === 'trig' && !has(base, (y) => y.k === 'sym' && y.s !== 'π')) return 'evaluate'
    if (base.k !== 'sym') return base.k === 'num' || base.k === 'mixed' || base.k === 'root' ? 'evaluate' : base.k === 'frac' && numberOf(base) ? 'evaluate' : 'expand'
    if (seen.has(base.s)) return 'combine'
    seen.add(base.s)
    if (side === 1 && !o.letterBelow) return 'combine'
    if (f.k === 'pow') {
      const e = numberOf(f.e)
      if (!e) return 'combine'
      if (e.p === 0n) return 'evaluate'
      if (e.p < 0n && !o.negative) return 'positive'
      if (o.roots && e.q !== 1n) return 'as-root'
      const raw = parts(f.e)
      if (raw.top.length + raw.bottom.length > 1 && (e.q === 1n || !lowest(f.e))) return 'reduce-math'
      if (has(f.e, (y) => y.k === 'sum' && y.xs.length > 1)) return 'combine'
    }
  }
  if (roots > 1) return 'combine'
  // A 1 multiplied in changes nothing: 3(1/x^4) is as finished as 3/x^4.
  if (nums[0].length > 1) nums[0] = nums[0].filter((n) => n !== 1n)
  if (nums[0].length > 1 || nums[1].length > 1) return 'evaluate'
  if (nums[1].length && !decimal && (nums[1][0] === 1n || gcd(nums[0][0] ?? 1n, nums[1][0]) !== 1n)) return 'reduce-math'
  if (nums[1].length && decimal) return 'evaluate'
  return null
}
const lowest = (x: Ex): boolean => { const y = parts(x), a = y.top.filter((f) => f.k === 'num'), b = y.bottom.filter((f) => f.k === 'num'); return a.length <= 1 && b.length <= 1 && (!b.length || gcd(BigInt((a[0] as { s: string } | undefined)?.s ?? '1'), BigInt((b[0] as { s: string }).s)) === 1n) }

/** What's under a square root should be a whole number with no square in it, or letters without powers. */
function rootFix(x: Ex): MathFix | null {
  const v = asSum(x)
  if (!v || v.size !== 1) return 'radical'
  const [t] = [...v.values()]
  if (t.c.q !== 1n) return 'rationalize'
  if (t.c.p <= 0n || (t.c.p === 1n && !t.m.size)) return 'radical'
  for (let k = 2n; k * k <= t.c.p; k++) if (t.c.p % (k * k) === 0n) return 'radical'
  for (const e of t.m.values()) if (!feq(e, ONE)) return 'radical'
  return has(x, (y) => y.k === 'root' || y.k === 'pow' || (y.k === 'sum' && y.xs.length > 1)) || parts(x).top.filter((f) => f.k === 'num').length > 1 ? 'evaluate' : null
}

/** A sum whose terms are each finished, with none that still belong together. */
export function sumFix(x: Ex, o: TermRules = {}): MathFix | null {
  const ts = terms(x), whole = bare(x)
  if (whole.k === 'sum' && whole.xs.some((t) => t.sign === '−' && terms(t.x).length > 1)) return 'expand'
  for (const t of ts) { const f = termFix(t, o); if (f) return f }
  const v = asSum(x)
  return v && ts.length > Math.max(1, v.size) ? 'combine' : null
}

/** (−3 + √5)/2 and 1 + √3 are both finished; (2 + 2√3)/2 isn't. */
export function radicalFix(x: Ex): MathFix | null {
  const y = bare(x), over = y.k === 'frac' ? y : y.k === 'sum' && y.xs.length === 1 && bare(y.xs[0].x).k === 'frac' ? bare(y.xs[0].x) as Ex & { k: 'frac' } : null
  if (!over || terms(over.a).length < 2) return sumFix(y, { roots: true })
  if (has(over.b, (z) => z.k === 'root')) return 'rationalize'
  const top = sumFix(over.a, { roots: true }), d = numberOf(over.b), v = asSum(over.a)
  if (top) return top
  if (bare(over.b).k !== 'num' || !d || !v || d.q !== 1n) return 'evaluate'
  const all = [...v.values()].map((t) => t.c)
  if (all.some((c) => c.q !== 1n)) return 'reduce-math'
  return d.p === 1n || all.reduce((g, c) => gcd(g, c.p), d.p) !== 1n ? 'reduce-math' : null
}

/** What an expression comes to, near enough to compare with a decimal someone typed. */
export function size(x: Ex): number {
  const y = bare(x)
  switch (y.k) {
    case 'num': return Number(y.s)
    case 'sym': return y.s === 'π' ? Math.PI : y.s === 'e' ? Math.E : NaN
    case 'sum': return y.xs.reduce((s, t) => s + (t.sign === '−' ? -1 : 1) * size(t.x), 0)
    case 'prod': return y.xs.slice(1).reduce((v, t, i) => (y.ops[i] === '÷' ? v / size(t) : v * size(t)), size(y.xs[0]))
    case 'frac': return size(y.a) / size(y.b)
    case 'root': return size(y.x) ** (1 / y.n)
    case 'pow': return size(y.x) ** size(y.e)
    case 'log': return Math.log(size(y.x)) / Math.log(size(y.b))
    case 'trig': { const v = size(y.x), of = { sin: Math.sin(v), cos: Math.cos(v), tan: Math.tan(v), sec: 1 / Math.cos(v), csc: 1 / Math.sin(v), cot: 1 / Math.tan(v), arcsin: Math.asin(v), arccos: Math.acos(v), arctan: Math.atan(v) }; return of[y.f] }
    case 'deg': return (size(y.x) * Math.PI) / 180
    default: return NaN
  }
}

// ---------- inequalities in one letter ----------

export const FLIP: Record<Rel, Rel> = { '=': '=', '<': '>', '>': '<', '≤': '≥', '≥': '≤' }
/** A linear inequality in one letter as "letter, side, boundary". */
export interface Ray { letter: string; op: Rel; at: Frac }
export function rayOf(x: Ex): Ray | null {
  if (x.k !== 'rel' || x.ops.length !== 1) return null
  const v = asSum({ k: 'sum', xs: [{ sign: '+', x: x.xs[0] }, { sign: '−', x: x.xs[1] }] })
  if (!v) return null
  let a = frac(0), b = frac(0), letter = ''
  for (const t of v.values()) {
    if (!t.m.size) { b = t.c; continue }
    const [[k, e]] = [...t.m]
    if (t.m.size !== 1 || k.startsWith('#') || !feq(e, ONE) || letter) return null
    letter = k
    a = t.c
  }
  if (!letter) return null
  return { letter, op: a.p < 0n ? FLIP[x.ops[0]] : x.ops[0], at: frac(-b.p * a.q, b.q * a.p) }
}
