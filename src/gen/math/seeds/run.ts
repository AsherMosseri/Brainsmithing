// Ten thousand seeds per tier for every skill of some strands. Test code only.
// The strands are split over several files because each file runs on its own
// worker, and together they take minutes. A strand in none of them fails.

import { describe, expect, it } from 'vitest'
import { CHECKERS } from '../check/index.ts'
import { GENERATORS, makeMath, skillById } from '../index.ts'
import type { Tier } from '../types.ts'
import { verify } from '../verify.ts'

const SEEDS = 10_000
/** Which file checks which strands. */
export const SPLIT = [['s1', 's2', 's3', 's4'], ['s5', 's7'], ['s6', 's11'], ['s10']] as const
const strandOf = (id: string) => id.split('.')[1]

export function runSeeds(part: number): void {
  describe('every math problem', () => {
    for (const g of GENERATORS.filter((x) => (SPLIT[part] as readonly string[]).includes(strandOf(x.id)))) {
      it(`${g.id} ${skillById.get(g.id)?.title}: ${SEEDS} seeds per tier match an independent answer`, { timeout: 120_000 }, () => {
        const errs: string[] = []
        for (const tier of [1, 2, 3] as Tier[]) {
          for (let seed = 0; seed < SEEDS && errs.length < 6; seed++) errs.push(...verify(g, makeMath(g, seed, tier), CHECKERS[g.id], { steps: seed < 1500 }))
        }
        expect(errs).toEqual([])
      })
    }
    it('leaves no strand out', () => {
      const covered = SPLIT.flat() as string[]
      expect(GENERATORS.filter((g) => !covered.includes(strandOf(g.id))).map((g) => g.id)).toEqual([])
    })
  })
}
