// Look back: letters come one at a time, and for each one the question is
// whether it's the same as the one so many back. The learner sets the pace: a
// new letter comes when they answer, so there's no clock and nothing to miss.

import type { Rng } from '../../engine/rng.ts'

/** Letters that don't look or sound alike. */
export const LETTERS = ['B', 'F', 'H', 'K', 'M', 'Q', 'R', 'T'] as const
export interface BackLevel { back: number; near: boolean }
/** The catalog's steps, in the same order. */
export const BACK_LEVELS: readonly BackLevel[] = [
  { back: 1, near: false }, { back: 2, near: false }, { back: 2, near: true }, { back: 3, near: false },
  { back: 3, near: true }, { back: 4, near: false }, { back: 4, near: true }, { back: 5, near: true },
]
/** Letters asked about in a set, and how many of them match. */
export const ASKED = 10
export const MATCHES = 3
/** A set goes well with this many slips at most. */
export const SLIPS = 1

/**
 * A set of letters. The first `back` have nothing to compare with. Exactly 3
 * of the rest match; a near miss (when the level has them) is the same as the
 * letter one place nearer or farther than the one that counts.
 */
export function letters(r: Rng, { back, near }: BackLevel): string[] {
  for (;;) {
    const n = back + ASKED, at = new Set(r.shuffle(Array.from({ length: ASKED }, (_, i) => back + i)).slice(0, MATCHES))
    const lures = new Set(near ? r.shuffle(Array.from({ length: ASKED }, (_, i) => back + i).filter((i) => !at.has(i))).slice(0, 2) : [])
    const out: string[] = []
    for (let i = 0; i < n; i++) {
      if (at.has(i)) { out.push(out[i - back]); continue }
      const off = [out[i - back + 1], out[i - back - 1]].filter((x) => x !== undefined && x !== out[i - back])
      if (lures.has(i) && off.length) { out.push(r.pick(off)); continue }
      out.push(r.pick(LETTERS.filter((x) => x !== out[i - back] && x !== out[i - back + 1] && x !== out[i - back - 1])))
    }
    if (matchesIn(out, back).length === MATCHES && (!near || nearIn(out, back).length >= 1)) return out
  }
}
export const isMatch = (xs: readonly string[], i: number, back: number) => i >= back && xs[i] === xs[i - back]
export const matchesIn = (xs: readonly string[], back: number) => xs.flatMap((_, i) => (isMatch(xs, i, back) ? [i] : []))
/** Places where a letter one too near or too far is the same, and the right one isn't. With one back there are none. */
export const nearIn = (xs: readonly string[], back: number) =>
  xs.flatMap((x, i) => (back > 1 && i >= back && !isMatch(xs, i, back) && (xs[i - back + 1] === x || (i > back && xs[i - back - 1] === x)) ? [i] : []))
