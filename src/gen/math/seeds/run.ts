// Ten thousand seeds per tier for every skill of some strands. Test code only.
// The strands are split over several files because each file runs on its own
// worker, and together they take minutes. A skill in none of them fails.

import { describe, expect, it } from 'vitest'
import { CHECKERS } from '../check/index.ts'
import { GENERATORS, makeMath, skillById } from '../index.ts'
import '../stories/load-now.ts'
import type { Tier } from '../types.ts'
import { verify, verifyPicture } from '../verify.ts'

const SEEDS = 10_000
/** Drawing a circle with its labels takes longer than anything else here, and making one of those problems means drawing it, to see that it isn't crowded. The same goes for a few skills about graphs, and an equation with roots in it is tried at 600 numbers. A slope or an area is checked by going closer and closer, or adding up thin strips, and the shortest way through a network by trying every way. */
const FEWER: Readonly<Record<string, number>> = { s18: 3000, s19: 3000, s20: 1500, 'ma.s10.18': 3000, 'ma.s12.02': 3000, 'ma.s14.06': 3000, 'ma.s14.08': 5000, 'ma.s14.09': 3000, 'ma.s24.14': 5000, 'ma.s25.06': 3000, 'ma.s25.09': 3000, 'ma.s25.10': 1500, 'ma.s25.15': 3000, 'ma.s25.16': 5000 }
/** How many of them also have their working and their picture's drawing checked. */
const CLOSE = 1500
/** Which file checks which strands, or which skills of a strand that takes too long for one: those whose ids start so. */
export const SPLIT = [['s1', 's2', 's3', 's4'], ['s5', 's7'], ['s6', 's11'], ['s10'], ['s17', 's22'], ['s8'], ['s9'], ['s18'], ['s19'], ['s20'], ['s23'], ['s12'], ['s13'], ['s14'], ['s15', 's16'], ['s21.0'], ['s21.1', 's21.2'], ['s24'], ['s25.01', 's25.02', 's25.03', 's25.04', 's25.05', 's25.10'], ['s25.06', 's25.07', 's25.08', 's25.09'], ['s25.11', 's25.12', 's25.13', 's25.14', 's25.15', 's25.16'], ['s26']] as const
const checks = (part: readonly string[], id: string) => part.some((x) => id.startsWith(`ma.${x}${x.includes('.') ? '' : '.'}`))
const strandOf = (id: string) => id.split('.')[1]

export function runSeeds(part: number): void {
  describe('every math problem', () => {
    for (const g of GENERATORS.filter((x) => checks(SPLIT[part], x.id))) {
      const most = FEWER[g.id] ?? FEWER[strandOf(g.id)] ?? SEEDS
      it(`${g.id} ${skillById.get(g.id)?.title}: ${most} seeds per tier match an independent answer`, { timeout: 120_000 }, () => {
        const errs: string[] = []
        for (const tier of [1, 2, 3] as Tier[]) {
          // A small tier gives the same problem many times over. Once checked, it needn't be again.
          const seen = new Set<string>()
          for (let seed = 0; seed < most && errs.length < 6; seed++) {
            const p = makeMath(g, seed, tier), same = JSON.stringify([p.prompt, p.answer, p.params, p.diagram], (_, v: unknown) => (typeof v === 'bigint' ? `${v}` : v))
            if (seen.has(same)) continue
            seen.add(same)
            errs.push(...verify(g, p, CHECKERS[g.id], { steps: seed < CLOSE }))
            // A picture has room for every label, and words for all of it.
            if ((p.diagram || p.answer.kind === 'choice') && seed < CLOSE) errs.push(...verifyPicture(p))
          }
        }
        expect(errs).toEqual([])
      })
    }
    it('leaves no skill out, and does none twice', () => {
      expect(GENERATORS.filter((g) => SPLIT.filter((part) => checks(part, g.id)).length !== 1).map((g) => g.id)).toEqual([])
    })
  })
}
