// Checking a typed complex number, a + bi, and a typed matrix. As in judge.ts,
// the value comes first and exactly, then the form. norm.ts knows that i times
// i is −1.

import { bare, type Ex } from './expr.ts'
import { has, numberOf, radicalFix, termFix, terms } from './form.ts'
import { equal } from './norm.ts'
import type { MathFix } from './types.ts'

const isI = (x: Ex) => x.k === 'sym' && x.s === 'i'
const SMALL: ReadonlySet<MathFix> = new Set(['evaluate', 'reduce-math', 'improper', 'radical', 'rationalize'])
const lone = (x: Ex): Ex => { const y = bare(x); return y.k === 'sum' && y.xs.length === 1 ? lone(y.xs[0].x) : y }

/** What's left to do to an equal answer: one real part and one part with i, each as simple as it goes. Either can be missing, and they can come in either order. */
export function complexFix(x: Ex): MathFix | null {
  if (has(x, (y) => (y.k === 'pow' && has(y.x, isI)) || (y.k === 'root' && (numberOf(y.x)?.p ?? 1n) < 0n))) return 'complex'
  const ts = terms(x), other = ts.filter((t) => has(t, isI)).length
  if (other > 1 || ts.length - other > 1) return 'combine'
  for (const t of ts) { const f = termFix(lone(t), { roots: true }); if (f) return SMALL.has(f) ? f : 'complex' }
  return null
}

/** Whether two matrices have the same shape and the same numbers. */
export function sameMatrix(x: Ex, y: Ex): boolean {
  const a = bare(x), b = bare(y)
  return a.k === 'mat' && b.k === 'mat' && a.rows.length === b.rows.length && a.rows[0].length === b.rows[0].length
    && a.rows.every((r, i) => r.every((c, j) => equal(c, b.rows[i][j]) === true))
}
/** The first number in a matrix that isn't as simple as it goes yet. */
export function matrixFix(x: Ex): MathFix | null {
  const y = bare(x)
  if (y.k === 'mat') for (const c of y.rows.flat()) { const f = radicalFix(c); if (f) return f }
  return null
}
