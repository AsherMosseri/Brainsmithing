// Making the next puzzle, so that it isn't the last one over again: a
// cryptarithm can come up with the same sum in other letters. What the last one
// was is a line on the device, and only for the kinds that need it.

import { rng } from '../../engine/rng.ts'
import type { PuzzleId } from '../../games/catalog.ts'
import type { Grade } from '../../games/logic/grid.ts'
import type { AnyPuzzle } from '../../games/logic/index.ts'
import type { Kit } from './Puzzle.tsx'

const lastKey = (id: PuzzleId) => `puzzle.last.${id}`
/** One that isn't the last one over again, and the seed it came from. */
export async function another(kit: Pick<Kit, 'make' | 'again'>, id: PuzzleId, size: number, grade: Grade, seeds: (k: number) => number, store: Pick<Storage, 'getItem' | 'setItem'> | null): Promise<{ p: AnyPuzzle; seed: number }> {
  let last = ''
  try { last = (kit.again && store?.getItem(lastKey(id))) || '' } catch { /* It isn't known, then. */ }
  for (let k = 0; ; k++) {
    const seed = seeds(k), p = await kit.make(size, grade, rng(seed))
    if (last && k < 50 && kit.again!.is(p, last)) continue
    try { if (kit.again) store?.setItem(lastKey(id), kit.again.trace(p)) } catch { /* It isn't remembered, and that's all. */ }
    return { p, seed }
  }
}
