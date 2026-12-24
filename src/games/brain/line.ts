// Spot on the line: a number, and a line with only its two ends marked. Near
// enough counts, and how near is part of the difficulty.

import type { Rng } from '../../engine/rng.ts'

export interface Spot { lo: number; hi: number; n: number; /** How far off still counts, as a share of the line. */ near: number }
const top = (r: Rng) => r.pick([r.int(3, 9) * 10 + r.pick([0, 5]), r.int(12, 95) * 10, r.int(12, 60) * 100])

/** The catalog's steps, in the same order. */
const ENDS: readonly ((r: Rng) => [number, number, number])[] = [
  () => [0, 10, 0.12], () => [0, 100, 0.1], () => [0, 100, 0.06], () => [0, 1000, 0.06],
  (r) => [0, top(r), 0.07], (r) => [0, top(r), 0.05],
  (r) => { const lo = r.int(2, 30) * 10; return [lo, lo + r.int(12, 60) * 10, 0.06] },
  (r) => { const lo = r.int(2, 30) * 10; return [lo, lo + r.int(12, 60) * 10, 0.045] },
  (r) => { const lo = -r.int(2, 20) * 10; return [lo, r.int(3, 30) * 10, 0.045] },
]
export function makeSpot(r: Rng, step: number): Spot {
  const [lo, hi, near] = ENDS[step](r)
  for (;;) {
    const n = r.int(lo + 1, hi - 1), at = (n - lo) / (hi - lo)
    // Not at an end or dead center, which take no judging.
    if (at > 0.06 && at < 0.94 && Math.abs(at - 0.5) > 0.03) return { lo, hi, n, near }
  }
}
export const placeOf = (s: Spot) => ((s.n - s.lo) / (s.hi - s.lo)) * 100
/** The number at a place along the line, 0 to 100. */
export const numberAt = (s: Spot, at: number) => Math.round(s.lo + (at / 100) * (s.hi - s.lo))
export const isNear = (s: Spot, at: number) => Math.abs(at - placeOf(s)) <= s.near * 100 + 1e-9
export const plain = (n: number) => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US')
