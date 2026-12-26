// A cliff seen from the side, in rows of letters: one letter for each layer of
// rock, X for melted rock that filled a crack, and a bar for a fault. It's made by
// doing to it what time does, in order: layers settle, something happens to them,
// the top is worn flat, and more settles on top.

import type { Rng } from '../../engine/rng.ts'

export interface Cliff { rows: string[]; /** What happened, first to last. */ steps: string[]; kind: 'crack' | 'tilt' | 'fault'; /** The layers there before it happened, and after, lowest first. */ before: string[]; after: string[] }
export const WIDE = 9
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const
export const laid = (l: string): string => `Layer ${l} is laid down`
export const HAPPENS = { crack: 'Melted rock fills the crack, X', tilt: 'The layers are tilted', fault: 'The ground breaks and slips' } as const

export function cliff(r: Rng): Cliff {
  const kind = r.pick(['crack', 'tilt', 'fault'] as const), names = r.shuffle(LETTERS), full = (l: string) => Array.from({ length: WIDE }, () => l)
  const n = kind === 'fault' ? 4 : r.int(2, 3), m = kind === 'fault' ? 1 : r.int(1, 2), before = names.slice(0, n), after = names.slice(n, n + m)
  const top = [...after].reverse().map(full)
  let low: string[][]
  if (kind === 'crack') {
    const at = r.int(2, WIDE - 3)
    low = [...before].reverse().map((l) => full(l).map((x, i) => (i === at ? 'X' : x)))
    // Two layers alone would be a thin picture: each is drawn two rows thick.
    if (n === 2) low = low.flatMap((x) => [x, x])
  } else if (kind === 'tilt') {
    // Older layers lie toward one side at the surface, and go down under the younger ones.
    const wide = n === 2 ? 5 : 3, flip = r.bool()
    low = [0, 1, 2].map((row) => { const x = Array.from({ length: WIDE }, (_, i) => before[Math.min(n - 1, Math.max(0, Math.floor((i - row) / wide)))]); return flip ? x.reverse() : x })
  } else {
    // One side has gone up by a layer, and lost its top one when the ground was worn flat.
    const at = r.int(3, WIDE - 4), up = [...before].reverse(), left = up.slice(0, 3), right = up.slice(1, 4), [a, b] = r.bool() ? [left, right] : [right, left]
    low = [0, 1, 2].map((row) => Array.from({ length: WIDE }, (_, i) => (i < at ? a[row] : i === at ? '|' : b[row])))
  }
  return { rows: [...top, ...low].map((x) => x.join(' ')), steps: [...before.map(laid), HAPPENS[kind], ...after.map(laid)], kind, before, after }
}
