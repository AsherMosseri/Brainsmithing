// Checking answers with logarithms in them. norm.ts settles what one is worth.
// Here is the form: one log or several, the base asked for, a log that's only a
// plain number, and an equation said the other way round.

import { bare, type Ex } from './expr.ts'
import { has, numberOf, termFix, terms } from './form.ts'
import { equal } from './norm.ts'
import type { MathFix, MathForm } from './types.ts'

export const LOG_FORMS: ReadonlySet<MathForm> = new Set<MathForm>(['one-log', 'logs', 'log-base'])
type Log = Ex & { k: 'log' }
const inside = (x: Ex): Ex => { const y = bare(x); return y.k === 'sum' && y.xs.length === 1 && y.xs[0].sign === '+' ? inside(y.xs[0].x) : y }
/** Every log in an expression. */
export function logsIn(x: Ex): Log[] { const out: Log[] = []; has(x, (y) => { if (y.k === 'log') out.push(y); return false }); return out }
/** A log that comes to a plain number, like log_2(8). */
const plain = (l: Log): boolean => numberOf(l) !== null

export function logFix(x: Ex, form: MathForm, want: Ex): MathFix | null {
  const logs = logsIn(x)
  if (form === 'one-log') {
    const y = inside(x)
    if (y.k !== 'log') return 'one-log'
    // What's inside can stay as factors, but numbers in it are worked out.
    const f = terms(y.x).length === 1 ? termFix(y.x, { letterBelow: true, roots: true }) : null
    return f === 'evaluate' || f === 'reduce-math' ? f : null
  }
  if (form === 'log-base') return logs.every((l) => logsIn(want).some((w) => equal(l.b, w.b) === true)) ? null : 'log-base'
  if (form === 'logs' && logs.some((l) => !['sym', 'num'].includes(inside(l.x).k))) return 'logs'
  return logs.some(plain) ? 'log-value' : null
}
/** What's left to do in one solution: a log that's only a number, or arithmetic. */
export const solutionFix = (x: Ex): MathFix | null => (logsIn(x).some(plain) ? 'log-value' : numberOf(x) && !['num', 'frac', 'sum'].includes(bare(x).k) ? 'evaluate' : null)

type Says = { base: Ex; power: Ex; value: Ex }
/** What an equation says, "base to this power is that value", written with a power or with a log. */
function says(x: Ex, k: 'log' | 'pow'): Says | null {
  if (x.k !== 'rel' || x.ops.length !== 1 || x.ops[0] !== '=') return null
  for (const [a, b] of [x.xs, [x.xs[1], x.xs[0]]]) {
    const y = inside(a)
    if (k === 'log' && y.k === 'log') return { base: y.b, power: b, value: y.x }
    if (k === 'pow' && y.k === 'pow') return { base: y.x, power: y.e, value: b }
  }
  return null
}
const sameSaid = (a: Says, b: Says) => equal(a.base, b.base) === true && equal(a.power, b.power) === true && equal(a.value, b.value) === true
/** An equation to write the other way: right, right but still the way it was given, or not what it says. */
export function judgeSaid(form: 'log-eq' | 'power-eq', x: Ex, answer: Ex): 'right' | 'wrong' | MathFix {
  const [k, other] = form === 'log-eq' ? (['log', 'pow'] as const) : (['pow', 'log'] as const), want = says(answer, k)!, got = says(x, k)
  if (got && sameSaid(got, want)) return 'right'
  const back = says(x, other)
  return back && sameSaid(back, want) ? form : 'wrong'
}
/** Whether two typed equations say the same in the same way. */
export const samelySaid = (form: 'log-eq' | 'power-eq', x: Ex, y: Ex): boolean => { const k = form === 'log-eq' ? 'log' : 'pow', a = says(x, k), b = says(y, k); return !!a && !!b && sameSaid(a, b) }
