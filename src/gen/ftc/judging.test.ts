import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { plain } from '../dec.ts'
import { JUDGING } from './judging.ts'
import type { FtcProblem } from './rules.ts'

const value = (p: FtcProblem) => (p.answer.kind === 'num' ? Number(plain(p.answer.value)) : p.answer.value)

// Worked out again from the prompt's own words, with the tables typed out here.
const GROUP: Record<string, string> = { Think: 'think', Innovate: 'mci', Control: 'mci', Design: 'mci', Connect: 'ta', Reach: 'ta', Sustain: 'ta' }
const INSPIRE = [60, 30, 15], OTHER = [12, 6, 3]

function independent(p: FtcProblem): number | boolean {
  if (p.gen === 'ftc.j7') {
    const ranks = [...p.prompt.matchAll(/(Think|Innovate|Control|Design|Connect|Reach|Sustain) (\d+)(?:st|nd|rd|th)/g)].map((m) => ({ g: GROUP[m[1]], n: Number(m[2]) }))
    if (p.tier === 1) return ranks.length
    const best = (g: string) => Math.min(...ranks.filter((x) => x.g === g).map((x) => x.n))
    if (p.tier === 2) return best('think') + best('mci') + best('ta')
    return ['think', 'mci', 'ta'].every((g) => ranks.some((x) => x.g === g))
  }
  const award = /wins (\w+) (\d)(?:st|nd|rd) place/.exec(p.prompt)
  const awardPts = award ? (award[1] === 'Inspire' ? INSPIRE : OTHER)[Number(award[2]) - 1] : 0
  if (p.tier === 1) return awardPts
  const lead = Number(/leads alliance (\d)/.exec(p.prompt)![1])
  const run = (21 - lead) + (/as winners/.test(p.prompt) ? 40 : 20)
  return p.tier === 2 ? run : awardPts > run
}

describe('FTC judging generators', () => {
  for (const g of JUDGING) {
    it(`${g.id}: answers survive an independent check`, () => {
      for (const tier of [1, 2, 3] as const) for (let s = 0; s < 2000; s++) {
        const p = g.gen(rng(`${g.id}@${g.v}:${tier}:${s}`), tier)
        expect(value(p)).toEqual(independent(p))
        expect([p.prompt, ...p.steps].join('\n')).not.toMatch(/undefined|NaN|null|\[object|Infinity/)
      }
    })
  }

  it('J7 tier 3 asks about both candidates and non-candidates, and J11 tier 3 goes both ways', () => {
    for (const g of JUDGING) {
      const answers = new Set(Array.from({ length: 200 }, (_, s) => value(g.gen(rng(`mix:${s}`), 3))))
      expect(answers).toEqual(new Set([true, false]))
    }
  })
})
