// Checking answers in calculus: a limit, which can be ∞ or not be there at all;
// a derivative, right however it's put together once its arithmetic is done; and
// an antiderivative, right when it differs from the kept one by a constant and
// has its + C. As in judge.ts, the value comes first and exactly, then the form.

import { bare, parse, tryParse, WORD_ANSWERS, type Ex } from './expr.ts'
import { has, numberOf, radicalFix, terms } from './form.ts'
import { asSum, equal, norm, put } from './norm.ts'
import type { MathAnswer, MathFix, MathForm } from './types.ts'

type Verdict = 'right' | 'wrong' | MathFix
export const CALCULUS_FORMS: ReadonlySet<MathForm> = new Set<MathForm>(['limit', 'rule', 'antiderivative'])

const same = (a: Ex, b: Ex) => equal(a, b) === true
const minus = (a: Ex, b: Ex): Ex => ({ k: 'sum', xs: [{ sign: '+', x: a }, { sign: '−', x: b }] })
/** "y = 3x" or "f'(x) = 3x" typed for "3x". */
const after = (x: Ex): Ex => (x.k === 'rel' && x.ops.length === 1 && x.ops[0] === '=' ? x.xs[1] : x)

/** ∞ as 1, −∞ as −1, and anything else as 0. */
function endless(x: Ex): number {
  const y = bare(x)
  return y.k === 'sym' && y.s === '∞' ? 1 : y.k === 'sum' && y.xs.length === 1 ? endless(y.xs[0].x) * (y.xs[0].sign === '−' ? -1 : 1) : 0
}

/** Two plain numbers side by side in a product, a sum in an exponent, or terms that still belong together. */
export function ruleFix(x: Ex): MathFix | null {
  const number = (y: Ex) => numberOf(y) !== null && !has(y, (z) => ['sym', 'root', 'log', 'trig'].includes(z.k)), all = (y: Ex): Ex[] => (bare(y).k === 'prod' ? (bare(y) as Ex & { k: 'prod' }).xs.flatMap(all) : [y])
  if (has(x, (y) => (y.k === 'prod' && all(y).filter(number).length > 1) || (y.k === 'pow' && bare(y.e).k === 'sum' && (bare(y.e) as Ex & { k: 'sum' }).xs.length > 1 && number(y.e)))) return 'evaluate'
  if (has(x, (y) => y.k === 'sum' && y.xs.filter((t) => number(t.x)).length > 1)) return 'combine'
  const v = asSum(x), ts = terms(x)
  return v && ts.length > Math.max(1, v.size) && ts.every((t) => bare(t).k !== 'sum' && (asSum(t)?.size ?? 9) < 2) ? 'combine' : null
}

// ---------- antiderivatives ----------

/** |x| as x: ln|x| and ln x are the same wherever ln x has a value. */
const unbarred = (x: Ex): Ex => {
  switch (x.k) {
    case 'abs': return { k: 'par', x: unbarred(x.x) }
    case 'sum': return { ...x, xs: x.xs.map((t) => ({ ...t, x: unbarred(t.x) })) }
    case 'prod': return { ...x, xs: x.xs.map(unbarred) }
    case 'frac': return { ...x, a: unbarred(x.a), b: unbarred(x.b) }
    case 'par': case 'log': case 'pow': case 'root': return { ...x, x: unbarred(x.x) }
    default: return x
  }
}
const C = 'C', ZERO: Ex = { k: 'num', s: '0' }, without = (x: Ex) => put(x, C, ZERO)
/** Whether two of them differ by a number, or by nothing, once each one's C is gone. */
const byConstant = (a: Ex, b: Ex, letter: string): boolean => { const d = minus(without(a), without(b)); return same(d, put(d, letter, { k: 'sym', s: letter === 'z' ? 'y' : 'z' })) }
/** Whether it ends in + C: its C is there once, times a number or not. */
const hasC = (x: Ex): boolean => { const only = minus(x, without(x)), n = norm({ k: 'frac', a: only, b: { k: 'sym', s: C } }); return n !== null && !same(only, ZERO) && numberOf({ k: 'frac', a: only, b: { k: 'sym', s: C } }) !== null }

export function judgeCalculus(a: MathAnswer, resp: string): Verdict {
  const x = tryParse(resp)
  if (a.form === 'limit') {
    if (WORD_ANSWERS.has(resp) || WORD_ANSWERS.has(a.text)) return resp === a.text ? 'right' : resp && !WORD_ANSWERS.has(a.text) && endless(parse(a.text)) ? 'which-way' : 'wrong'
    if (!x) return 'wrong'
    const got = after(x), want = parse(a.text)
    if (endless(want) || endless(got)) return endless(want) === endless(got) ? 'right' : 'wrong'
    return same(got, want) ? radicalFix(got) ?? 'right' : 'wrong'
  }
  if (!x) return 'wrong'
  const got = after(x), want = parse(a.text)
  if (a.form === 'rule') return same(got, want) ? ruleFix(got) ?? 'right' : 'wrong'
  const mine = unbarred(got)
  if (!byConstant(mine, unbarred(want), a.letters[0])) return 'wrong'
  if (!has(mine, (y) => y.k === 'sym' && y.s === C)) return 'plus-c'
  return hasC(mine) ? ruleFix(got) ?? 'right' : 'wrong'
}
/** Whether two answers are worth the same, whatever form they're in. */
export function sameCalculus(a: MathAnswer, resp: string, other: string): boolean {
  if (WORD_ANSWERS.has(resp) || WORD_ANSWERS.has(other)) return resp === other
  const x = tryParse(resp), y = tryParse(other)
  if (!x || !y) return false
  const p = after(x), q = after(y)
  if (endless(p) || endless(q)) return endless(p) === endless(q)
  return a.form === 'antiderivative' ? byConstant(unbarred(p), unbarred(q), a.letters[0]) : same(p, q)
}
