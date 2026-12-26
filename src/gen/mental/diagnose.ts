// After a miss, point at the first step that went wrong, but only when the
// code can tell. Steps that carry a running value form a chain; each one
// changes the total by a known amount. A wrong answer that is off by exactly
// minus that amount means the step was skipped; off by minus twice that
// amount means it went the wrong way (added instead of took back). A step
// that only sets the sign can be skipped but has no wrong way, and neither
// has one that doubles, halves or multiplies the running value. A step with
// one of those after it is never blamed, because its slip would have grown
// with it. Anything else (a dropped carry, a slip inside a step) stays
// unmarked, and so does an answer off by a power of ten above its last place
// (10 on a whole number, 0.1 on cents), which a dropped carry explains just as
// well. Lines that work out separate parts (pair sums, one place doubled)
// carry no running value, so they are never blamed. A line can also carry the
// wrong answer that leaving it out gives (Step.slip): an end written with a
// digit too few, or a carry lost. That is only looked at when the running
// values say nothing.

import { abs, add, cmp, eq, neg, sub, type Dec } from '../dec.ts'
import { feq, fromDec, type Frac } from '../frac.ts'
import type { Step } from './types.ts'

export interface Misstep {
  /** Index into the steps array. */
  step: number
  kind: 'skipped' | 'backwards'
}

export function firstWrongStep(steps: readonly Step[], answer: Dec, resp: Dec, places = 0): Misstep | null {
  if (eq(resp, answer)) return null
  return offByStep(steps, answer, resp, places) ?? wrongFractionStep(steps, fromDec(resp))
}

function offByStep(steps: readonly Step[], answer: Dec, resp: Dec, places: number): Misstep | null {
  const off = sub(resp, answer)
  if (powerOfTen(abs(off)) && cmp(abs(off), { n: 1n, s: places }) > 0) return null
  let prev: Dec | undefined
  for (let i = 0; i < steps.length; i++) {
    const v = steps[i].value
    if (v === undefined) continue
    if (prev !== undefined) {
      const change = sub(v, prev)
      if (change.n !== 0n) {
        if (scaledLater(steps, i)) { prev = v; continue }
        if (eq(off, neg(change))) return { step: i, kind: 'skipped' }
        if (!steps[i].sign && !steps[i].scale && eq(off, neg(add(change, change)))) return { step: i, kind: 'backwards' }
      }
    }
    prev = v
  }
  return null
}

/** Whether a later line scales the running value, so leaving line i out isn't off by just its own amount. */
const scaledLater = (steps: readonly Step[], i: number) => steps.slice(i + 1).some((s) => s.scale)

function powerOfTen(d: Dec): boolean {
  let n = d.n
  while (n % 10n === 0n) n /= 10n
  return n === 1n
}

/**
 * A line that says itself what leaving it out gives (Step.slip). For a
 * fraction answer it's the only way, since its lines don't add up to a running
 * total: dividing without the flip, or adding tops and bottoms straight across.
 */
export function wrongFractionStep(steps: readonly Step[], resp: Frac): Misstep | null {
  const step = steps.findIndex((s) => s.slip && feq(s.slip, resp))
  return step === -1 ? null : { step, kind: 'skipped' }
}
