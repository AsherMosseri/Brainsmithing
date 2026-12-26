// Checking a typed algebra answer. First its value, exactly (norm.ts): wrong is
// wrong. Then its form, read off what was typed: an equal answer that isn't
// factored, combined or simplified yet gets one sentence about what's left, and
// isn't scored until it's in the form the prompt asked for.

import { fcmp, feq, frac } from '../../frac.ts'
import { gcd, has, numberOf, ONE, parts, radicalFix, rayOf, sumFix, termFix, terms, trigSize, type TermRules } from './form.ts'
import { bare, parse, tryParse, WORD_ANSWERS, type Ex } from './expr.ts'
import { asSum, equal, norm, same, type Poly, type Term, type Value } from './norm.ts'
import { complexFix, matrixFix, sameMatrix } from './matrix.ts'
import { judgeSaid, LOG_FORMS, logFix, samelySaid, solutionFix } from './logs.ts'
import { judgePlane, samePlane, PLANE_FORMS } from './plane.ts'
import { judgeTurn, sameTurn, TURN_FORMS } from './turns.ts'
import { CALCULUS_FORMS, judgeCalculus, sameCalculus } from './calculus.ts'
import { quotientFix, rationalFix } from './rational.ts'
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
  point: 'Write it as a point: both numbers in parentheses, like (2, −5).',
  triple: 'Write it with all three numbers in parentheses, like (2, −5, 1).',
  'one-line': 'Write it as one inequality, like −2 < x ≤ 5, or as two with “or” between them.',
  'one-way': 'Turn both signs the same way, from small to large, like −2 < x ≤ 5.',
  equation: 'Now write it as an equation, starting with y =.',
  'slope-int': 'Right line. Now write it as y = mx + b, with y alone on one side.',
  'point-slope': 'Right line. Now write it like y − 3 = 2(x − 1), with the slope outside the parentheses.',
  'standard-line': 'Right line. Now write it as Ax + By = C: whole numbers, with both letters on the left.',
  region: 'Write it as an inequality with x and y, like y > 2x + 1.',
  'isolate-y': 'Right so far. Now get y alone on one side.',
  circle: 'Right circle. Now write it as (x − h)^2 + (y − k)^2 = r^2.',
  curve: 'Write it as an equation with x and y.',
  complex: 'Right value. Now write it as a + bi: a real part, and a part with one i.',
  'one-fraction': 'Right value. Now write it as one fraction, in whole numbers.',
  quotient: 'Right value. Now write it as a quotient, plus what’s left over the divisor.',
  'one-log': 'Right value. Now write it as one log, with no number in front.',
  logs: 'Right value. Now split it further, until each log has one letter or one number in it.',
  'log-value': 'Right value. One of those logs comes to a plain number. Work it out.',
  'log-base': 'Right value. Now use only logs of the base the question asks for.',
  'log-eq': 'That says the same thing. Now write it with a log.',
  'power-eq': 'That says the same thing. Now write it with an exponent.',
  'exact-log': 'That’s about the right size. Now give it exactly, with the log or the e left in.',
  span: 'Right numbers. Now write them as an interval, like [2, 5).',
  'open-end': 'Right numbers. Infinity isn’t a number to stop on, so it gets a parenthesis.',
  trig: 'Right value. Now simplify it until it’s as short as it goes.',
  vector: 'Right numbers. Now write them as a vector, one in each place.',
  polar: 'Right place. Now use a distance above 0, and an angle from 0 up to 2π.',
  'which-way': 'Right, it never settles on a number. Now say which way it goes: ∞ or −∞.',
  'plus-c': 'Right so far. Now add C, since any constant could be on the end.',
  exact: 'That’s about the right size. Now give it exactly, with the root or the π left in.',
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
    case 'rational': return rationalFix(x, parse(a.text))
    case 'quotient': return quotientFix(x)
    case 'complex': return complexFix(x)
    case 'trig': return trigSize(x) > trigSize(parse(a.text)) ? 'trig' : null
    default: return LOG_FORMS.has(a.form) ? logFix(x, a.form, parse(a.text)) : null
  }
}

// ---------- inequalities ----------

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
  if (matchSet(a, resp) !== 'all') return a.form === 'log-solutions' && nearSet(a, resp) ? 'exact-log' : 'wrong'
  if (WORD_ANSWERS.has(resp)) return 'right'
  for (const x of solutions(parse(resp), a.letters[0])!) { const f = a.form === 'log-solutions' ? solutionFix(x) : radicalFix(x); if (f) return f }
  return 'right'
}
/** Every solution as a decimal, each one about right. */
function nearSet(a: MathAnswer, resp: string): boolean {
  const typed = tryParse(resp), got = typed && solutions(typed, a.letters[0]), want = solutions(parse(a.text), a.letters[0])
  return !!got && !!want && got.length === want.length && got.every((x) => want.some((w) => isClose(x, w)))
}

// ---------- the whole answer ----------

export function judge(a: MathAnswer, resp: string): Verdict {
  if (PLANE_FORMS.has(a.form)) return judgePlane(a, resp.trim())
  if (TURN_FORMS.has(a.form)) { const v = judgeTurn(a, resp.trim()), x = tryParse(resp), w = tryParse(a.text); return v === 'wrong' && a.exact && x && w && isClose(x, w) ? 'exact' : v }
  if (CALCULUS_FORMS.has(a.form)) { const v = judgeCalculus(a, resp.trim()), x = tryParse(resp), w = tryParse(a.text); return v === 'wrong' && a.exact && x && w && isClose(x, w) ? 'exact' : v }
  if (a.form === 'solutions' || a.form === 'solution' || a.form === 'set' || a.form === 'log-solutions') return judgeSolutions(a, resp.trim())
  const typed = tryParse(resp)
  if (!typed) return 'wrong'
  if (a.form === 'inequality') return judgeInequality(a, typed)
  if (a.form === 'log-eq' || a.form === 'power-eq') return judgeSaid(a.form, typed, parse(a.text))
  const x = withoutLead(typed)
  if (a.form === 'matrix') return sameMatrix(x, parse(a.text)) ? matrixFix(x) ?? 'right' : 'wrong'
  return equal(x, withoutLead(parse(a.text))) === true ? formFix(x, a) ?? 'right' : a.exact && isClose(x, parse(a.text)) ? 'exact' : 'wrong'
}
/** What an expression comes to, near enough to compare with a decimal someone typed. */
function size(x: Ex): number {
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
/** A decimal that's the exact answer cut off or rounded: 8.66 for 5√3. One place at least, so a whole number that's near by chance is still wrong. */
function isClose(typed: Ex, exact: Ex): boolean {
  const lone = typed.k === 'sum' && typed.xs.length === 1 ? typed.xs[0].x : typed, places = lone.k === 'num' ? lone.s.split('.')[1]?.length ?? 0 : 0
  return places > 0 && Math.abs(size(typed) - size(exact)) < 10 ** -places
}
/** "y = 3x" typed for "3x": the part after the equals sign is the answer. */
const withoutLead = (x: Ex): Ex => (x.k === 'rel' && x.ops.length === 1 && x.ops[0] === '=' && bare(x.xs[0]).k === 'sym' ? x.xs[1] : x)

/** Whether two typed answers are worth the same, whatever form they're in: how a common mistake is recognized. */
export function sameAnswer(a: MathAnswer, resp: string, other: string): boolean {
  if (PLANE_FORMS.has(a.form)) return samePlane(a, resp, other)
  if (TURN_FORMS.has(a.form)) return sameTurn(a, resp, other)
  if (CALCULUS_FORMS.has(a.form)) return sameCalculus(a, resp, other)
  if (a.form === 'solutions' || a.form === 'solution' || a.form === 'set' || a.form === 'log-solutions') return matchSet({ ...a, text: other }, resp) === 'all'
  const x = tryParse(resp), y = tryParse(other)
  if (!x || !y) return false
  if (a.form === 'inequality') { const p = rayOf(x), q = rayOf(y); return !!p && !!q && p.letter === q.letter && p.op === q.op && feq(p.at, q.at) }
  if (a.form === 'log-eq' || a.form === 'power-eq') return samelySaid(a.form, x, y)
  if (a.form === 'matrix') return sameMatrix(withoutLead(x), withoutLead(y))
  return equal(withoutLead(x), withoutLead(y)) === true
}

/** Whether what's typed can be checked: it reads as an expression (or a set, or an inequality), or is one of the words. */
export const readable = (resp: string): boolean => WORD_ANSWERS.has(resp) || tryParse(resp) !== null

export { rayOf }
export type { MathForm, Poly }
