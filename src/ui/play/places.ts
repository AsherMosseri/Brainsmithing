// Where the letters of a cryptarithm stand on its board, and how arrow keys go between them.

import type { SumPlay } from '../../games/logic/clued.ts'

/** The letter in each place of the sum, three rows of the answer's width; null where a row is empty. */
export const layOut = ({ p }: SumPlay): (number | null)[] => {
  const w = p.words[2].length
  return p.words.flatMap((word) => [...word.padStart(w)].map((x) => (x === ' ' ? null : p.letters.indexOf(x))))
}
/** Where an arrow key goes: the next letter that way, or, up and down past an empty place, the nearest one in that row. */
export function stepSum(key: string, at: number, places: readonly (number | null)[]): number | null {
  const w = places.length / 3, side = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0, up = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0
  if (!side && !up) return null
  const r = Math.floor(at / w) + up
  if (r < 0 || r > 2) return at
  if (side) { const to = at + side; return Math.floor(to / w) === r && to >= 0 && places[to] !== null ? to : at }
  // A row is empty only at its left end.
  for (let c = at % w; c < w; c++) if (places[r * w + c] !== null) return r * w + c
  return at
}
