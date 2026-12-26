// Checking answers about lines and points: a pair of numbers, an equation of a
// line, an inequality in one letter or two. As in judge.ts, the value comes
// first and exactly (two equations are the same line when one is a multiple of
// the other), then the form the prompt asked for.

import { fcmp, fdiv, feq, fmul, fneg, frac, type Frac } from '../../frac.ts'
import { bare, parse, tryParse, WORD_ANSWERS, ALL_REALS, NO_SOLUTION, UNDEFINED, write, type Ex, type Rel } from './expr.ts'
import { FLIP, gcd, has, numberOf, ONE, parts, radicalFix, rayOf, sumFix, terms } from './form.ts'
import { asSum, equal, norm, same } from './norm.ts'
import type { MathAnswer, MathFix, MathForm } from './types.ts'

type Verdict = 'right' | 'wrong' | MathFix
export const PLANE_FORMS: ReadonlySet<MathForm> = new Set<MathForm>(['any', 'pair', 'system', 'points', 'slope', 'line', 'slope-int', 'point-slope', 'standard-line', 'region', 'region-y', 'interval', 'interval-any', 'circle', 'curve', 'span', 'between'])

const ZERO = frac(0)
const isLetter = (x: Ex, s: string) => { const y = bare(x); return y.k === 'sym' && y.s === s }
const mentions = (x: Ex, s: string) => has(x, (y) => y.k === 'sym' && y.s === s)
const anyLetter = (x: Ex) => has(x, (y) => y.k === 'sym')
/** "m = 3" typed for "3". */
const after = (x: Ex): Ex => (x.k === 'rel' && x.ops.length === 1 && x.ops[0] === '=' && bare(x.xs[0]).k === 'sym' ? x.xs[1] : x)
/** Arithmetic left undone in a side of an equation; a form that's only unusual is the caller's business. */
const undone = (x: Ex): MathFix | null => { const f = sumFix(x); return f && ['reduce-math', 'evaluate', 'combine', 'improper'].includes(f) ? f : null }

// ---------- points ----------

/** A point as typed, "(3, −2)" or "x = 3, y = −2", with a number for each letter; null when it's something else. */
function pointOf(x: Ex, letters: string): Ex[] | null {
  if (x.k === 'pair') return x.xs.length === letters.length ? x.xs : null
  if (x.k !== 'list' || x.sep !== ',' || x.xs.length !== letters.length) return null
  const out = [...letters].map((l) => x.xs.find((r) => r.k === 'rel' && r.ops.length === 1 && r.ops[0] === '=' && isLetter(r.xs[0], l)))
  return out.every((r) => r !== undefined) ? out.map((r) => (r as Ex & { k: 'rel' }).xs[1]) : null
}
/** Numbers without the parentheses, or only one of them: not a point yet, whatever they're worth. */
const loose = (x: Ex): boolean => (x.k === 'list' ? x.xs : [x]).every((y) => (y.k === 'rel' ? y.ops.length === 1 && y.ops[0] === '=' && !anyLetter(y.xs[1]) : y.k !== 'pair' && !anyLetter(y)))
const samePoint = (a: readonly Ex[], b: readonly Ex[]) => a.length === b.length && a.every((x, i) => equal(x, b[i]) === true)
const pointsOf = (x: Ex, letters: string): Ex[][] | null => {
  const one = pointOf(x, letters)
  if (one) return [one]
  if (x.k !== 'list') return null
  const all = x.xs.map((y) => pointOf(y, letters))
  return all.every((p) => p !== null) ? all : null
}
function judgePoints(a: MathAnswer, x: Ex): Verdict {
  if (loose(x) && !pointOf(x, a.letters)) return a.letters.length > 2 ? 'triple' : 'point'
  const got = a.form === 'points' ? pointsOf(x, a.letters) : [pointOf(x, a.letters)]
  if (!got || got.some((p) => p === null) || WORD_ANSWERS.has(a.text)) return 'wrong'
  const mine = (got as Ex[][]).filter((p, i, all) => !all.slice(0, i).some((q) => samePoint(p, q))), want = pointsOf(parse(a.text), a.letters)!
  if (mine.length !== want.length || !mine.every((p) => want.some((q) => samePoint(p, q)))) return 'wrong'
  for (const n of mine.flat()) { const f = radicalFix(n); if (f) return f }
  return 'right'
}
/** One of two points, and nothing that isn't one. */
export function somePoints(a: MathAnswer, resp: string): boolean {
  const x = tryParse(resp), got = x && pointsOf(x, a.letters)
  if (!got || WORD_ANSWERS.has(a.text)) return false
  const want = pointsOf(parse(a.text), a.letters)!
  return got.every((p) => want.some((q) => samePoint(p, q))) && want.some((q) => !got.some((p) => samePoint(p, q)))
}

// ---------- lines ----------

/** ax + by (relation) c. */
interface Linear { a: Frac; b: Frac; c: Frac }
function linear(l: Ex, r: Ex): Linear | null {
  const v = asSum({ k: 'sum', xs: [{ sign: '+', x: l }, { sign: '−', x: r }] })
  if (!v) return null
  const out: Linear = { a: ZERO, b: ZERO, c: ZERO }
  for (const { c, m } of v.values()) {
    if (!m.size) { out.c = fneg(c); continue }
    const [[k, e]] = [...m]
    if (m.size > 1 || !feq(e, ONE) || (k !== 'x' && k !== 'y')) return null
    out[k === 'x' ? 'a' : 'b'] = c
  }
  return out.a.p === 0n && out.b.p === 0n ? null : out
}
/** What one is of the other: 2 when 4x + 2y = 6 is twice 2x + y = 3; null when they aren't multiples. */
function ratio(p: Linear, q: Linear): Frac | null {
  const k = q.a.p !== 0n ? fdiv(p.a, q.a) : fdiv(p.b, q.b)
  return k.p !== 0n && (['a', 'b', 'c'] as const).every((n) => feq(p[n], fmul(q[n], k))) ? k : null
}
/** The line an equation in x and y stands for, or null. */
export const lineOf = (x: Ex): Linear | null => (x.k === 'rel' && x.ops.length === 1 && x.ops[0] === '=' ? linear(x.xs[0], x.xs[1]) : null)
export const sameLine = (x: Ex, y: Ex): boolean => { const p = lineOf(x), q = lineOf(y); return !!p && !!q && ratio(p, q) !== null }

/** The other side of an equation or inequality with a letter alone on one side. */
const besides = (x: Ex & { k: 'rel' }, letter: string): Ex | null => {
  const [l, r] = x.xs, rest = isLetter(l, letter) ? r : isLetter(r, letter) ? l : null
  return rest && !mentions(rest, letter) ? rest : null
}
/** y − k = m(x − h): y with a number, and the slope beside x with a number. */
function pointSlopeFix(x: Ex & { k: 'rel' }): MathFix | null {
  const [l, r] = mentions(x.xs[0], 'y') ? x.xs : [x.xs[1], x.xs[0]]
  if (mentions(l, 'x') || mentions(r, 'y')) return 'point-slope'
  const one = (s: Ex, letter: string) => { const v = asSum(s), t = v && [...v.values()].find((u) => u.m.size); return terms(s).length <= 2 && !!t && feq(t.c, ONE) && mentions(s, letter) }
  if (!one(l, 'y')) return 'point-slope'
  const { top, bottom } = parts(r), sums = top.filter((f) => f.k === 'sum'), nums = top.filter((f) => f.k === 'num'), lone = top.length === 1 && bottom.length === 0
  if (sums.length !== 1 || nums.length + 1 !== top.length || nums.length > 1 || bottom.length > 1 || bottom.some((f) => f.k !== 'num')) return 'point-slope'
  if (!one(sums[0], 'x') || terms(sums[0]).length !== 2) return 'point-slope'
  if (lone) return null
  const whole = (f: Ex | undefined) => (f?.k === 'num' && !f.s.includes('.') ? BigInt(f.s) : 1n)
  return bottom.length && gcd(whole(nums[0]), whole(bottom[0])) !== 1n ? 'reduce-math' : null
}
function standardFix(x: Ex & { k: 'rel' }): MathFix | null {
  const [l, r] = anyLetter(x.xs[0]) ? x.xs : [x.xs[1], x.xs[0]]
  if (anyLetter(r)) return 'standard-line'
  const v = asSum(l), c = asSum(r)
  if (!v || !c || [...v.values(), ...c.values()].some((t) => t.c.q !== 1n) || [...v.values()].some((t) => !t.m.size)) return 'standard-line'
  if (terms(l).length < v.size) return 'standard-line'
  return undone(l) ?? undone(r)
}
function judgeLine(a: MathAnswer, x: Ex): Verdict {
  const want = parse(a.text) as Ex & { k: 'rel' }
  if (x.k !== 'rel') { const rest = besides(want, 'y'); return rest && equal(x, rest) === true ? 'equation' : 'wrong' }
  if (!sameLine(x, want)) return 'wrong'
  const rest = besides(x, 'y')
  if (a.form === 'point-slope') return pointSlopeFix(x) ?? 'right'
  if (a.form === 'standard-line') return standardFix(x) ?? 'right'
  if (a.form === 'line') return (rest && undone(rest)) ?? 'right'
  return !rest ? 'slope-int' : undone(rest) ?? (sumFix(rest) ? 'slope-int' : 'right')
}

// ---------- circles and parabolas ----------

/** Whether two equations in x and y are true at the same points: one is a multiple of the other, everything moved to one side. */
export function sameCurve(x: Ex, y: Ex): boolean {
  if (x.k !== 'rel' || y.k !== 'rel' || x.ops.length !== 1 || y.ops.length !== 1 || x.ops[0] !== '=' || y.ops[0] !== '=') return false
  const [p, q] = [x, y].map((e) => asSum({ k: 'sum', xs: [{ sign: '+', x: e.xs[0] }, { sign: '−', x: e.xs[1] }] }))
  if (!p?.size || !q || p.size !== q.size) return false
  const [key, first] = [...p][0], other = q.get(key), k = other && fdiv(first.c, other.c)
  return !!k && [...p].every(([n, t]) => { const u = q.get(n); return u !== undefined && feq(t.c, fmul(u.c, k)) })
}
/** (x − 3)^2 + y^2 = 25: a square for each letter, nothing in front of either, and one number on the other side. */
function circleFix(x: Ex & { k: 'rel' }): MathFix | null {
  const [l, r] = anyLetter(x.xs[0]) ? x.xs : [x.xs[1], x.xs[0]], ts = terms(l)
  const square = (t: Ex, v: string) => { const y = bare(t); return y.k === 'pow' && mentions(y.x, v) && !['x', 'y'].some((w) => w !== v && mentions(y.x, w)) && equal(y.e, { k: 'num', s: '2' }) === true }
  if (anyLetter(r) || ts.length !== 2 || !(['x', 'y'].every((v) => ts.some((t) => square(t, v))))) return 'circle'
  // 5^2 on the right is as good as 25.
  return bare(r).k === 'pow' ? null : undone(r)
}
function judgeCurve(a: MathAnswer, x: Ex): Verdict {
  if (x.k !== 'rel') return anyLetter(x) ? 'curve' : 'wrong'
  if (!sameCurve(x, parse(a.text))) return 'wrong'
  return a.form === 'circle' ? circleFix(x) ?? 'right' : 'right'
}

// ---------- inequalities in x and y ----------

export const sameRegion = (x: Ex, y: Ex): boolean => {
  if (x.k !== 'rel' || y.k !== 'rel' || x.ops.length !== 1 || y.ops.length !== 1) return false
  const p = linear(x.xs[0], x.xs[1]), q = linear(y.xs[0], y.xs[1]), k = p && q && ratio(p, q)
  return !!k && x.ops[0] === (k.p < 0n ? FLIP[y.ops[0]] : y.ops[0])
}
function judgeRegion(a: MathAnswer, x: Ex): Verdict {
  if (x.k !== 'rel' || x.ops[0] === '=') return 'region'
  if (!sameRegion(x, parse(a.text))) return 'wrong'
  if (a.form === 'region') return 'right'
  const rest = besides(x, 'y')
  return !rest ? 'isolate-y' : sumFix(rest) ?? 'right'
}

// ---------- between two ends ----------

/** A stretch of the number line; null for an end that goes on for good. */
interface Span { lo: Frac | null; loIn: boolean; hi: Frac | null; hiIn: boolean }
const spanOf = (op: Rel, at: Frac): Span => (op === '=' ? { lo: at, loIn: true, hi: at, hiIn: true }
  : op === '<' || op === '≤' ? { lo: null, loIn: false, hi: at, hiIn: op === '≤' } : { lo: at, loIn: op === '≥', hi: null, hiIn: false })
const both = (s: Span, t: Span): Span => {
  const low = s.lo === null ? t : t.lo === null ? s : fcmp(s.lo, t.lo) > 0 ? s : fcmp(s.lo, t.lo) < 0 ? t : s.loIn ? t : s
  const high = s.hi === null ? t : t.hi === null ? s : fcmp(s.hi, t.hi) < 0 ? s : fcmp(s.hi, t.hi) > 0 ? t : s.hiIn ? t : s
  return { lo: low.lo, loIn: low.loIn, hi: high.hi, hiIn: high.hiIn }
}
const empty = ({ lo, hi, loIn, hiIn }: Span) => lo !== null && hi !== null && (fcmp(lo, hi) > 0 || (feq(lo, hi) && !(loIn && hiIn)))
/** Stretches in order, with any that meet joined up. */
function joined(all: readonly Span[]): Span[] {
  const left = (s: Span, t: Span) => (s.lo === null ? (t.lo === null ? 0 : -1) : t.lo === null ? 1 : fcmp(s.lo, t.lo) || Number(t.loIn) - Number(s.loIn))
  const out: Span[] = []
  for (const s of all.filter((x) => !empty(x)).sort(left)) {
    const p = out.at(-1), gap = p && p.hi !== null && s.lo !== null ? fcmp(p.hi, s.lo) : 1
    if (!p || gap < 0 || (gap === 0 && !p.hiIn && !s.loIn)) { out.push({ ...s }); continue }
    if (p.hi !== null && (s.hi === null || fcmp(s.hi, p.hi) > 0 || (feq(s.hi, p.hi) && s.hiIn))) { p.hi = s.hi; p.hiIn = s.hiIn }
  }
  return out
}
const sameSpans = (s: readonly Span[], t: readonly Span[]) => {
  const end = (p: Frac | null, q: Frac | null) => (p === null || q === null ? p === q : feq(p, q))
  return s.length === t.length && s.every((x, i) => end(x.lo, t[i].lo) && end(x.hi, t[i].hi) && x.loIn === t[i].loIn && x.hiIn === t[i].hiIn)
}
/** The numbers one inequality, or a chain of two, allows. */
function stretch(x: Ex, letter: string): Span | null {
  if (x.k !== 'rel' || x.ops.length > 2) return null
  const spans = x.ops.map((op, i) => rayOf({ k: 'rel', xs: [x.xs[i], x.xs[i + 1]], ops: [op] }))
  if (spans.some((r) => r === null || r.letter !== letter) || (x.ops.length === 2 && x.ops.includes('='))) return null
  return spans.map((r) => spanOf(r!.op, r!.at)).reduce(both)
}
/** An interval as it's written: (2, 5), [2, 5), (−∞, 3]. */
function written(x: Ex): Span | null {
  const [ends, lo, hi] = x.k === 'span' ? [x.xs, ...x.shut] : x.k === 'pair' ? [x.xs, false, false] : x.k === 'mat' && x.rows.length === 1 ? [x.rows[0], true, true] : []
  if (ends?.length !== 2) return null
  const end = (y: Ex, sign: '' | '−'): Frac | null | undefined => (write(bare(y)) === `${sign}infinity` ? null : numberOf(y) ?? undefined), a = end(ends[0], '−'), b = end(ends[1], '')
  return a === undefined || b === undefined || (a && b && fcmp(a, b) >= 0) ? null : { lo: a, loIn: a !== null && !!lo, hi: b, hiIn: b !== null && !!hi }
}
/** Infinity with a square bracket. */
const shutOnInfinity = (text: string): boolean => /\[−infinity|infinity\]/.test(text)
/** The numbers an answer allows: stretches in order. None for "no solution", the whole line for "all real numbers". */
export function spansOf(text: string, letter: string): Span[] | null {
  if (text === NO_SOLUTION) return []
  if (text === ALL_REALS) return [{ lo: null, loIn: false, hi: null, hiIn: false }]
  const x = tryParse(text)
  if (!x || (x.k === 'list' && x.sep !== 'or')) return null
  const each = (x.k === 'list' ? x.xs : [x]).map((y) => written(y) ?? stretch(y, letter))
  return each.every((s) => s !== null) ? joined(each) : null
}
/** Interval notation: the same numbers written with < and > are right so far. */
function judgeSpan(a: MathAnswer, resp: string, x: Ex): Verdict {
  const got = spansOf(resp, a.letters[0])
  if (!got?.length || !sameSpans(got, spansOf(a.text, a.letters[0])!)) return 'wrong'
  return (x.k === 'list' ? x.xs : [x]).some((y) => y.k === 'rel') ? 'span' : shutOnInfinity(write(x)) ? 'open-end' : 'right'
}
const without = (all: readonly Span[]): Span[] => all.map((s) => ({ ...s, loIn: false, hiIn: false }))
const between = (a: MathAnswer, x: string, y: string): boolean => { const p = spansOf(x, a.letters[0]), q = spansOf(y, a.letters[0]); return !!p?.length && !!q && sameSpans(without(p), without(q)) }
function judgeInterval(a: MathAnswer, resp: string, x: Ex): Verdict {
  const each = x.k === 'list' ? x.xs : [x]
  if (each.every((y) => y.k !== 'rel')) return 'inequality'
  if ((x.k === 'list' && x.sep !== 'or') || each.some((y) => y.k !== 'rel')) return 'one-line'
  const rels = each as (Ex & { k: 'rel' })[]
  if (rels.some((y) => y.ops.length === 2 && !y.ops.includes('=') && /[<≤]/.test(y.ops[0]) !== /[<≤]/.test(y.ops[1]))) return 'one-way'
  const got = spansOf(resp, a.letters[0]), want = spansOf(a.text, a.letters[0])!
  if (!got?.length || !sameSpans(got, want)) return 'wrong'
  for (const y of rels) {
    const alone = y.ops.length === 2 ? isLetter(y.xs[1], a.letters[0]) : besides(y, a.letters[0]) !== null
    if (!alone || y.xs.some((s) => !isLetter(s, a.letters[0]) && anyLetter(s))) return 'isolate'
    for (const s of y.xs) if (!isLetter(s, a.letters[0])) { const f = radicalFix(s); if (f) return f }
  }
  return 'right'
}

// ---------- the whole answer ----------

/** An upright line's slope is “undefined”, and “none” and “no slope” say the same. */
const said = (a: MathAnswer, resp: string): string => (a.form === 'slope' && /^(none|no slope)$/i.test(resp.trim()) ? UNDEFINED : resp)
export function judgePlane(a: MathAnswer, resp: string): Verdict {
  if (WORD_ANSWERS.has(said(a, resp))) return said(a, resp) === a.text ? 'right' : 'wrong'
  const x = tryParse(resp)
  if (!x) return 'wrong'
  switch (a.form) {
    case 'any': return equal(after(x), parse(a.text)) === true ? 'right' : 'wrong'
    case 'slope': return !WORD_ANSWERS.has(a.text) && equal(after(x), parse(a.text)) === true ? radicalFix(after(x)) ?? 'right' : 'wrong'
    case 'pair': case 'system': case 'points': return judgePoints(a, x)
    case 'region': case 'region-y': return judgeRegion(a, x)
    case 'circle': case 'curve': return judgeCurve(a, x)
    case 'span': return judgeSpan(a, resp, x)
    case 'between': return x.k !== 'rel' && !spansOf(resp, a.letters[0]) ? 'one-line' : between(a, resp, a.text) ? 'right' : 'wrong'
    case 'interval': case 'interval-any': return judgeInterval(a, resp, x)
    default: return judgeLine(a, x)
  }
}

/** Whether two answers are worth the same, whatever form they're in. */
export function samePlane(a: MathAnswer, resp: string, other: string): boolean {
  if (WORD_ANSWERS.has(said(a, resp)) || WORD_ANSWERS.has(said(a, other))) return said(a, resp) === said(a, other)
  const x = tryParse(resp), y = tryParse(other)
  if (!x || !y) return false
  switch (a.form) {
    case 'any': case 'slope': { const p = norm(after(x)), q = norm(after(y)); return !!p && !!q && same(p, q) }
    case 'pair': case 'system': case 'points': {
      const p = pointsOf(x, a.letters), q = pointsOf(y, a.letters)
      return !!p && !!q && p.length === q.length && p.every((u) => q.some((v) => samePoint(u, v)))
    }
    case 'region': case 'region-y': return sameRegion(x, y)
    case 'circle': case 'curve': return sameCurve(x, y)
    case 'between': return between(a, resp, other)
    case 'span': case 'interval': case 'interval-any': { const p = spansOf(resp, a.letters[0]), q = spansOf(other, a.letters[0]); return !!p && !!q && sameSpans(p, q) }
    // A mistake that's only the right-hand side is matched with or without its "y =".
    default: return sameLine(x, y) || (x.k !== 'rel' && y.k === 'rel' && besides(y, 'y') !== null && equal(x, besides(y, 'y')!) === true)
  }
}
