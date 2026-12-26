// Checking answers that come with trigonometry: an exact value or "undefined",
// a vector by its parts, and a place by its distance and angle. As in judge.ts,
// the value comes first and exactly, then the form.

import { fcmp, frac } from '../../frac.ts'
import { bare, parse, tryParse, WORD_ANSWERS, type Ex } from './expr.ts'
import { gcd, numberOf, radicalFix, size, sumFix } from './form.ts'
import { asSum, equal } from './norm.ts'
import type { MathAnswer, MathFix, MathForm } from './types.ts'

type Verdict = 'right' | 'wrong' | MathFix
export const TURN_FORMS: ReadonlySet<MathForm> = new Set<MathForm>(['exact-value', 'vector', 'polar'])

const same = (a: Ex, b: Ex) => equal(a, b) === true
const squared = (x: Ex): Ex => ({ k: 'pow', x: { k: 'par', x }, e: { k: 'num', s: '2' } })
/** With a root inside a root, norm.ts can't match (√6 − √2)/4 and √(2 − √3)/2. They're the same number when their squares are and neither is the other's opposite. */
const sameNumber = (a: Ex, b: Ex): boolean => same(a, b) || (Math.abs(size(a) - size(b)) < 1e-9 && same(squared(a), squared(b)))
/** What's left to do in an exact value. A root over a finished sum with a root in it, like √(2 − √3), counts as one number. */
function exactFix(x: Ex): MathFix | null {
  let inside: MathFix | null = null
  const go = (y: Ex): Ex => {
    if (y.k === 'root' && y.n === 2 && (asSum(y.x)?.size ?? 0) > 1) {
      const f = radicalFix(y.x), cs = [...asSum(y.x)!.values()].map((t) => t.c), all = cs.reduce((g, c) => gcd(g, c.p), 0n)
      if (cs.every((c) => c.q === 1n)) for (let k = 2n; k * k <= all; k++) if (all % (k * k) === 0n) inside ??= 'radical'
      if (f && f !== 'rationalize') inside ??= f === 'radical' ? f : 'evaluate'
      return { ...y, x: { k: 'num', s: '2' } }
    }
    return y.k === 'sum' ? { ...y, xs: y.xs.map((t) => ({ ...t, x: go(t.x) })) } : y.k === 'prod' ? { ...y, xs: y.xs.map(go) } : y.k === 'frac' ? { ...y, a: go(y.a), b: go(y.b) } : y.k === 'par' ? { ...y, x: go(y.x) } : y
  }
  const plain = go(x)
  return inside ?? radicalFix(plain)
}
/** "x = 3" typed for "3". */
const after = (x: Ex): Ex => (x.k === 'rel' && x.ops.length === 1 && x.ops[0] === '=' && bare(x.xs[0]).k === 'sym' ? x.xs[1] : x)
/** What's in ⟨ ⟩, or in the ( ) of a point. */
const partsOf = (x: Ex): Ex[] | null => { const y = bare(after(x)); return y.k === 'vec' || y.k === 'pair' ? y.xs : null }
const firstFix = (xs: readonly Ex[], f: (x: Ex) => MathFix | null): MathFix | null => xs.map(f).find((v) => v !== null) ?? null

/** Where a distance and an angle lead, across and up. */
const place = ([r, t]: readonly Ex[]): [Ex, Ex] => { const by = (f: 'sin' | 'cos'): Ex => ({ k: 'prod', xs: [{ k: 'par', x: r }, { k: 'trig', f, x: t }], ops: ['·'] }); return [by('cos'), by('sin')] }
const samePlace = (a: readonly Ex[], b: readonly Ex[]) => a.length === 2 && b.length === 2 && place(a).every((x, i) => same(x, place(b)[i]))
/** Whether an angle is from 0 up to 2π, once π is counted as 1. */
const oneLap = (t: Ex): boolean => { const v = numberOf({ k: 'frac', a: t, b: { k: 'sym', s: 'π' } }); return v !== null && fcmp(v, frac(0)) >= 0 && fcmp(v, frac(2)) < 0 }
const backwards = (r: Ex): boolean => { const v = numberOf(r), y = bare(r); return v ? v.p < 0n : y.k === 'sum' && y.xs.length === 1 && y.xs[0].sign === '−' }
const usual = ([r, t]: readonly Ex[]): boolean => !backwards(r) && oneLap(t)

export function judgeTurn(a: MathAnswer, resp: string): Verdict {
  if (WORD_ANSWERS.has(resp) || WORD_ANSWERS.has(a.text)) return resp === a.text ? 'right' : 'wrong'
  const x = tryParse(resp)
  if (!x) return 'wrong'
  if (a.form === 'exact-value') {
    if (!sameNumber(after(x), parse(a.text))) return 'wrong'
    // 1/√2 is as exact as √2/2, and 5(e^2 − 1) as 5e^2 − 5.
    const f = exactFix(after(x))
    return f === null || f === 'rationalize' || (f === 'expand' && !numberOf(parse(a.text))) ? 'right' : f
  }
  const got = partsOf(x), want = partsOf(parse(a.text))!
  if (!got) return a.form === 'polar' ? 'point' : 'wrong'
  if (a.form === 'polar') return !samePlace(got, want) ? 'wrong' : usual(want) && !usual(got) ? 'polar' : radicalFix(got[0]) ?? sumFix(got[1]) ?? 'right'
  if (got.length !== want.length || !got.every((g, i) => same(g, want[i]))) return 'wrong'
  return bare(after(x)).k === 'pair' ? 'vector' : firstFix(got, radicalFix) ?? 'right'
}
/** Whether two answers are worth the same, whatever form they're in. */
export function sameTurn(a: MathAnswer, resp: string, other: string): boolean {
  if (WORD_ANSWERS.has(resp) || WORD_ANSWERS.has(other)) return resp === other
  const x = tryParse(resp), y = tryParse(other)
  if (!x || !y) return false
  if (a.form === 'exact-value') return sameNumber(after(x), after(y))
  const p = partsOf(x), q = partsOf(y)
  return !!p && !!q && (a.form === 'polar' ? samePlace(p, q) : p.length === q.length && p.every((u, i) => same(u, q[i])))
}
