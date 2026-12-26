// The form of an answer with a polynomial on the bottom: one fraction in lowest
// terms, factored or multiplied out, or a quotient with what's left over the
// divisor. judge.ts asks these once the value is known to be right.

import { bare, type Ex } from './expr.ts'
import { gcd, has, parts, sumFix, termFix, terms } from './form.ts'
import { norm, type Poly } from './norm.ts'
import type { MathFix } from './types.ts'

const degree = (p: Poly): number => Math.max(0, ...[...p.values()].map((t) => [...t.m.values()].reduce((s, e) => s + Number(e.p) / Number(e.q), 0)))
/** The number every coefficient shares; 0 when one of them isn't whole. */
const content = (p: Poly): bigint => ([...p.values()].some((t) => t.c.q !== 1n) ? 0n : [...p.values()].reduce((g, t) => gcd(g, t.c.p), 0n))
const lettered = (x: Ex): boolean => has(x, (y) => y.k === 'sym')
const single = (x: Ex): Ex => { const y = bare(x); return y.k === 'sum' && y.xs.length === 1 ? single(y.xs[0].x) : y }
const bars = (x: Ex): number => { let n = 0; has(x, (y) => { if (y.k === 'frac' || (y.k === 'prod' && y.ops.includes('÷'))) n++; return false }); return n }

/** What's multiplied on one side of the bar: numbers worked out, each letter once, each sum finished. */
function sideFix(fs: readonly Ex[]): MathFix | null {
  const seen = new Set<string>()
  let numbers = 0
  for (const f of fs) {
    if (f.k === 'mixed') return 'improper'
    if (f.k === 'num') { if (f.s.includes('.')) return 'one-fraction'; if (f.s !== '1') numbers++; continue }
    const base = f.k === 'pow' ? bare(f.x) : f, up = f.k === 'pow' ? bare(f.e) : null
    if (base.k === 'num') return 'evaluate'
    if (up && up.k !== 'num') return up.k === 'sum' && up.xs[0].sign === '−' ? 'positive' : null
    if (base.k === 'sym') { if (seen.has(base.s)) return 'combine'; seen.add(base.s) } else if (base.k === 'sum') { const fix = sumFix(base); if (fix) return fix }
  }
  return numbers > 1 ? 'evaluate' : null
}

/** One fraction with nothing left to cancel. `want` is the answer, which is in lowest terms already. */
export function rationalFix(x: Ex, want: Ex): MathFix | null {
  const y = single(x), whole = norm(want)!, got = norm(x)!
  if (degree(whole.den) === 0 && !bars(y)) return terms(y).length > 1 ? sumFix(y) : sideFix(parts(y).top)
  if (terms(y).length > 1 || bars(y) > 1) return 'one-fraction'
  if (degree(got.num) > degree(whole.num)) return 'reduce-math'
  const { top, bottom } = parts(y), a = content(got.num), b = content(got.den)
  if (a === 0n || b === 0n) return 'one-fraction'
  if (gcd(a, b) !== 1n || (degree(whole.den) === 0 && b === 1n)) return 'reduce-math'
  return sideFix(top) ?? sideFix(bottom)
}

/** A polynomial, and at most one fraction beside it whose top has a lower power than its bottom. */
export function quotientFix(x: Ex): MathFix | null {
  const ts = terms(x), over = ts.filter((t) => parts(t).bottom.some(lettered)), rest = ts.filter((t) => !over.includes(t))
  if (over.length > 1) return 'quotient'
  for (const t of over) {
    const v = norm(t)!, { top } = parts(t)
    if (bars(t) > 1 || degree(v.num) >= degree(v.den)) return 'quotient'
    for (const f of top) if (f.k === 'sum') { const fix = sumFix(f); if (fix) return fix }
  }
  for (const t of rest) { const fix = termFix(t); if (fix) return fix }
  const powers = rest.map((t) => { const v = norm(t); return v ? [...v.num.keys()].join() : '' })
  return new Set(powers).size < powers.length ? 'combine' : null
}
