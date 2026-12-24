// Checking a typed algebra answer. First its value, exactly (norm.ts): wrong is
// wrong. Then its form, read off what was typed: an equal answer that isn't
// factored, combined or simplified yet gets one sentence about what's left, and
// isn't scored until it's in the form the prompt asked for.

import { fcmp, feq, frac, type Frac } from '../../frac.ts'
import { bare, parse, tryParse, WORD_ANSWERS, type Ex, type Rel } from './expr.ts'
import { asNumber, asSum, equal, norm, same, type Poly, type Term, type Value } from './norm.ts'
import type { MathAnswer, MathFix, MathForm } from './types.ts'

export type Verdict = 'right' | 'wrong' | MathFix

export const FIX_NOTES: Readonly<Record<MathFix, string>> = {
  expand: 'Right value. Now multiply it out, so no parentheses are left.',
  combine: 'Right value. Now put the parts that match together.',
  'reduce-math': 'Right value. Now simplify the fraction: the top and bottom still share a factor.',
  evaluate: 'Right value. Now work out the number part.',
  improper: 'Right value. Now write it without a mixed number, like 5/2.',
  order: 'Right value. Now put the highest power first.',
  factor: 'Right value. Now write it as factors multiplied together.',
  'factor-more': 'Right value. There’s still more to factor.',
  'whole-factors': 'Right value. Now use only whole numbers inside the parentheses.',
  positive: 'Right value. Now write it with positive exponents only.',
  'as-exponent': 'Right value. Now write it with an exponent in place of the root.',
  'as-power': 'Right value. Now leave it as a power.',
  'one-power': 'Right value. Now write it as one power.',
  radical: 'Right value. A square can still come out of the root.',
  rationalize: 'Right value. Now clear the root from the bottom.',
  'as-root': 'Right value. Now write it with a root sign.',
  scientific: 'Right value. Now make the first number at least 1 and less than 10, times a power of 10.',
  vertex: 'Right value. Now write it with the parentheses squared, plus or minus a number.',
  isolate: 'Right so far. Now get the letter alone on one side.',
  inequality: 'Write it as an inequality, like x > 3.',
}

const ONE = frac(1)

// ---------- terms ----------

/** The terms of a sum, brackets around a whole sum opened, signs dropped. */
function terms(x: Ex): Ex[] {
  const y = bare(x)
  return y.k === 'sum' ? y.xs.flatMap((t) => terms(t.x)) : [y]
}
/** What's multiplied on the top and the bottom of a term. A sum in brackets stays one part. */
function parts(x: Ex): { top: Ex[]; bottom: Ex[] } {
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
const numberOf = (x: Ex): Frac | null => { const v = norm(x); return v && asNumber(v) }
const gcd = (a: bigint, b: bigint): bigint => (b ? gcd(b, a % b) : a < 0n ? -a : a)
const has = (x: Ex, f: (y: Ex) => boolean): boolean => f(x) || kids(x).some((y) => has(y, f))
const kids = (x: Ex): Ex[] => {
  switch (x.k) {
    case 'sum': return x.xs.map((t) => t.x)
    case 'prod': case 'rel': case 'list': return x.xs
    case 'frac': return [x.a, x.b]
    case 'pow': return [x.x, x.e]
    case 'root': case 'par': case 'abs': return [x.x]
    default: return []
  }
}

interface TermRules { roots?: boolean; negative?: boolean; letterBelow?: boolean }
/** What's left to do inside one term, if anything. */
function termFix(x: Ex, o: TermRules = {}): MathFix | null {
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
function sumFix(x: Ex, o: TermRules = {}): MathFix | null {
  const ts = terms(x), whole = bare(x)
  if (whole.k === 'sum' && whole.xs.some((t) => t.sign === '−' && terms(t.x).length > 1)) return 'expand'
  for (const t of ts) { const f = termFix(t, o); if (f) return f }
  const v = asSum(x)
  return v && ts.length > Math.max(1, v.size) ? 'combine' : null
}

/** (−3 + √5)/2 and 1 + √3 are both finished; (2 + 2√3)/2 isn't. */
function radicalFix(x: Ex): MathFix | null {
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

// ---------- factors ----------

interface Factors { numbers: Ex[]; letters: number; sums: Ex[]; over: boolean }
function factorsOf(x: Ex, out: Factors = { numbers: [], letters: 0, sums: [], over: false }): Factors {
  const y = bare(x)
  if (y.k === 'sum' && y.xs.length === 1) return factorsOf(y.xs[0].x, out)
  if (y.k === 'prod' && !y.ops.includes('÷')) { for (const f of y.xs) factorsOf(f, out); return out }
  const e = y.k === 'pow' ? numberOf(y.e) : null
  if (y.k === 'pow' && e && e.q === 1n && e.p > 0n && e.p < 20n) { for (let i = 0n; i < e.p; i++) factorsOf(y.x, out); if (bare(y.x).k === 'num') out.over = true; return out }
  if (y.k === 'sym') out.letters++
  else if (y.k === 'num') out.numbers.push(y)
  else if (y.k === 'sum') out.sums.push(y)
  else out.over = true
  return out
}
function factorFix(x: Ex, a: MathAnswer): MathFix | null {
  const f = factorsOf(x), want = factorsOf(parse(a.text)), count = (y: Factors) => y.letters + y.sums.length
  if (f.over) return 'factor'
  if (count(f) + f.numbers.length <= 1 && f.sums.length === 1 && (count(want) > 1 || want.numbers.length)) return 'factor'
  for (const s of f.sums) {
    const fix = sumFix(s)
    if (fix) return fix
    const ts = [...asSum(s)!.values()]
    if (ts.some((t) => t.c.q !== 1n)) return 'whole-factors'
    if (ts.reduce((g, t) => gcd(g, t.c.p), 0n) !== 1n) return 'factor-more'
    if ([...ts[0].m.keys()].some((k) => ts.every((t) => t.m.has(k)))) return 'factor-more'
  }
  if (f.numbers.length > 1) return 'evaluate'
  return a.form === 'factored' && count(f) < count(want) ? 'factor-more' : null
}

// ---------- the other forms ----------

const degree = (t: Term) => [...t.m.values()].reduce((s, e) => s + Number(e.p) / Number(e.q), 0)
function orderFix(x: Ex): MathFix | null {
  const ds = terms(x).map((t) => { const v = asSum(t); return v ? degree([...v.values()][0]) : 0 })
  return ds.every((d, i) => i === 0 || d < ds[i - 1]) ? null : 'order'
}
function vertexFix(x: Ex): MathFix | null {
  const ts = terms(x), square = (t: Ex) => parts(t).top.some((f) => f.k === 'pow' && bare(f.x).k === 'sum' && feq(numberOf(f.e) ?? frac(0), frac(2)))
  const squares = ts.filter(square), rest = ts.filter((t) => !square(t))
  if (squares.length !== 1 || rest.length > 1 || rest.some((t) => t.k !== 'num')) return 'vertex'
  const { top, bottom } = parts(squares[0]), nums = top.filter((f) => f.k === 'num'), base = top.find((f) => f.k === 'pow') as Ex & { k: 'pow' }
  const lead = [...(asSum(base.x)?.values() ?? [])].find((t) => t.m.size)
  return bottom.length || nums.length > 1 || top.length > nums.length + 1 || terms(base.x).length !== 2 || !lead || !feq(lead.c, ONE) ? 'vertex' : null
}
function scientificFix(x: Ex): MathFix | null {
  const y = bare(x), z = y.k === 'sum' && y.xs.length === 1 ? bare(y.xs[0].x) : y
  if (z.k !== 'prod' || z.xs.length !== 2) return 'scientific'
  const [a, b] = z.xs.map(bare), n = a.k === 'num' ? numberOf(a) : null
  return n && fcmp(n, ONE) >= 0 && fcmp(n, frac(10)) < 0 && b.k === 'pow' && bare(b.x).k === 'num' && (bare(b.x) as { s: string }).s === '10' && plainExponent(b.e) ? null : 'scientific'
}
const plainExponent = (e: Ex): boolean => { const x = bare(e); return x.k === 'num' || (x.k === 'sum' && x.xs.length === 1 && x.xs[0].x.k === 'num') }
function baseFix(x: Ex): MathFix | null {
  const y = bare(x)
  if (y.k === 'pow' && bare(y.x).k === 'num' && plainExponent(y.e)) return null
  return has(y, (z) => z.k === 'pow') ? 'one-power' : 'as-power'
}
const single = (x: Ex): Ex => { const y = bare(x); return y.k === 'sum' && y.xs.length === 1 ? single(y.xs[0].x) : y }
function powerFix(x: Ex, o: TermRules): MathFix | null {
  return terms(x).length > 1 ? 'combine' : termFix(single(x), { letterBelow: true, ...o })
}

function formFix(x: Ex, a: MathAnswer): MathFix | null {
  switch (a.form) {
    case 'simplest': return sumFix(x)
    case 'standard': return sumFix(x) ?? orderFix(x)
    case 'factored': case 'gcf': return factorFix(x, a)
    case 'power': return powerFix(x, {})
    case 'exponent': return powerFix(x, { negative: true })
    case 'base': return baseFix(x)
    case 'radical': return radicalFix(x)
    case 'scientific': return scientificFix(x)
    case 'vertex': return vertexFix(x)
    default: return null
  }
}

// ---------- inequalities ----------

const FLIP: Record<Rel, Rel> = { '=': '=', '<': '>', '>': '<', '≤': '≥', '≥': '≤' }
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
function judgeInequality(a: MathAnswer, typed: Ex): Verdict {
  const want = rayOf(parse(a.text))!
  if (typed.k !== 'rel') return 'inequality'
  const got = rayOf(typed)
  if (!got || got.letter !== want.letter || got.op !== want.op || !feq(got.at, want.at)) return 'wrong'
  const [l, r] = typed.xs.map(bare), alone = l.k === 'sym' ? r : r.k === 'sym' ? l : null
  return !alone || has(alone, (y) => y.k === 'sym') ? 'isolate' : radicalFix(alone) ?? 'right'
}

// ---------- solutions ----------

/** Both readings of each ±: 3 ± √5 is two numbers. */
export function split(x: Ex): Ex[] {
  if (!has(x, (y) => y.k === 'sum' && y.xs.some((t) => t.sign === '±'))) return [x]
  const pick = (y: Ex, s: '+' | '−'): Ex => {
    switch (y.k) {
      case 'sum': return { k: 'sum', xs: y.xs.map((t) => ({ sign: t.sign === '±' ? s : t.sign, x: pick(t.x, s) })) }
      case 'prod': return { ...y, xs: y.xs.map((t) => pick(t, s)) }
      case 'frac': return { ...y, a: pick(y.a, s), b: pick(y.b, s) }
      case 'par': case 'root': case 'abs': return { ...y, x: pick(y.x, s) }
      case 'pow': return { ...y, x: pick(y.x, s) }
      default: return y
    }
  }
  return [pick(x, '+'), pick(x, '−')]
}
/** The typed solutions, with any "x =" in front dropped; null for anything else. */
export function solutions(x: Ex, letter: string): Ex[] | null {
  const each = x.k === 'list' ? x.xs : [x], out: Ex[] = []
  for (const y of each) {
    if (y.k === 'rel') {
      if (y.ops.length !== 1 || y.ops[0] !== '=' || bare(y.xs[0]).k !== 'sym' || (y.xs[0] as { s: string }).s !== letter) return null
      out.push(...split(y.xs[1]))
    } else out.push(...split(y))
  }
  return out
}
const distinct = (vs: Value[]): Value[] => vs.filter((v, i) => !vs.slice(0, i).some((w) => same(v, w)))
/** Which of the answer's solutions a typed set has: all of them, some and nothing else, or something that isn't one. */
export function matchSet(a: MathAnswer, resp: string): 'all' | 'some' | 'no' {
  if (WORD_ANSWERS.has(resp) || WORD_ANSWERS.has(a.text)) return resp === a.text ? 'all' : 'no'
  const typed = tryParse(resp), got = typed && solutions(typed, a.letters[0])?.map(norm)
  if (!got || got.some((v) => v === null)) return 'no'
  const want = solutions(parse(a.text), a.letters[0])!.map((x) => norm(x)!), mine = distinct(got as Value[])
  if (!mine.every((v) => want.some((w) => same(v, w)))) return 'no'
  return mine.length === want.length ? 'all' : 'some'
}
function judgeSolutions(a: MathAnswer, resp: string): Verdict {
  if (matchSet(a, resp) !== 'all') return 'wrong'
  if (WORD_ANSWERS.has(resp)) return 'right'
  for (const x of solutions(parse(resp), a.letters[0])!) { const f = radicalFix(x); if (f) return f }
  return 'right'
}

// ---------- the whole answer ----------

export function judge(a: MathAnswer, resp: string): Verdict {
  if (a.form === 'solutions' || a.form === 'solution') return judgeSolutions(a, resp.trim())
  const typed = tryParse(resp)
  if (!typed) return 'wrong'
  if (a.form === 'inequality') return judgeInequality(a, typed)
  const x = withoutLead(typed)
  return equal(x, parse(a.text)) === true ? formFix(x, a) ?? 'right' : 'wrong'
}
/** "y = 3x" typed for "3x": the part after the equals sign is the answer. */
const withoutLead = (x: Ex): Ex => (x.k === 'rel' && x.ops.length === 1 && x.ops[0] === '=' && bare(x.xs[0]).k === 'sym' ? x.xs[1] : x)

/** Whether two typed answers are worth the same, whatever form they're in: how a common mistake is recognized. */
export function sameAnswer(a: MathAnswer, resp: string, other: string): boolean {
  if (a.form === 'solutions' || a.form === 'solution') return matchSet({ ...a, text: other }, resp) === 'all'
  const x = tryParse(resp), y = tryParse(other)
  if (!x || !y) return false
  if (a.form === 'inequality') { const p = rayOf(x), q = rayOf(y); return !!p && !!q && p.letter === q.letter && p.op === q.op && feq(p.at, q.at) }
  return equal(withoutLead(x), withoutLead(y)) === true
}

/** Whether what's typed can be checked: it reads as an expression (or a set, or an inequality), or is one of the words. */
export const readable = (resp: string): boolean => WORD_ANSWERS.has(resp) || tryParse(resp) !== null

export type { MathForm, Poly }
