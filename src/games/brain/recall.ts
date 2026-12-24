// Number recall and Lit path: something in order, given back in order or
// backward. The sequences never repeat an item right away, so every step shows.

import type { Rng } from '../../engine/rng.ts'

/** Digits to remember, 1 to 9; no digit twice in a row, and no run like 4 5 6. */
export function digits(r: Rng, n: number): number[] {
  const out: number[] = []
  while (out.length < n) {
    const d = r.int(1, 9), a = out.at(-1), b = out.at(-2)
    if (d === a || (a !== undefined && b !== undefined && a - b === d - a && Math.abs(d - a) === 1)) continue
    out.push(d)
  }
  return out
}

export const PATH_SIDE = 4
/** Squares of the 4 by 4 board that light up, none twice. */
export const path = (r: Rng, n: number): number[] => r.shuffle(Array.from({ length: PATH_SIDE ** 2 }, (_, i) => i)).slice(0, n)

export const wanted = (seq: readonly number[], backward: boolean) => (backward ? [...seq].reverse() : [...seq])
export const spot = (i: number) => `row ${Math.floor(i / PATH_SIDE) + 1}, column ${(i % PATH_SIDE) + 1}`
/** How long each digit or square shows, and the gap after it. */
export const SHOW_MS = 900
export const GAP_MS = 250
