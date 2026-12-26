// Three thousand seeds per tier for every English skill, against the
// independent check. Test code only. The strands are split over several files
// because each file runs on its own worker. A strand in none of them fails.

import { describe, expect, it } from 'vitest'
import { SECOND_2 } from '../check/second-2.ts'
import { verifyEnglish } from '../check/verify.ts'
import { makeEnglish } from '../english.ts'
import '../load-now.ts'
import { ENGLISH_SKILLS } from '../map.ts'
import type { Tier } from '../../mental/types.ts'

export const SEEDS = 3000
/** Which file checks which strands. */
export const SPLIT = [['b', 'k'], ['c', 'l'], ['a', 'd', 'e', 'f', 'i'], ['g', 'h', 'j']] as const

/** Wrong choices the check can only call wrong in meaning, not in form: an extra word, a lost one, or a tense that doesn't fit the time. Every one is in these skills. */
const BY_MEANING = new Set(['en.g.g07', 'en.g.k01', 'en.g.k02', ...Object.keys(SECOND_2)])

export function runSeeds(part: number): void {
  describe('every English question', () => {
    for (const s of ENGLISH_SKILLS.filter((x) => (SPLIT[part] as readonly string[]).includes(x.strand))) {
      it(`${s.id} ${s.title}: in ${SEEDS} seeds per tier, one choice fits and three don't, each for its own reason`, { timeout: 60_000 }, () => {
        const errs: string[] = [], loose = new Set<string>(), seen = new Set<string>()
        for (const tier of [1, 2, 3] as Tier[]) {
          for (let seed = 0; seed < SEEDS && errs.length < 6; seed++) {
            const p = makeEnglish(s.id, seed, tier), same = JSON.stringify([p.prompt, p.answer])
            if (seen.has(same)) continue
            seen.add(same)
            errs.push(...verifyEnglish(p, loose))
          }
        }
        expect(errs).toEqual([])
        if (!BY_MEANING.has(s.id)) expect([...loose]).toEqual([])
      })
    }
    it('leaves no strand out', () => {
      const covered = SPLIT.flat() as string[]
      expect(ENGLISH_SKILLS.filter((s) => !covered.includes(s.strand)).map((s) => s.id)).toEqual([])
    })
  })
}
