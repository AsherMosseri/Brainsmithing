import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { LATE, OPTIONAL, tricksLoaded } from './late.ts'
import { EXPLANATIONS } from './content.ts'
import { TECHNIQUES } from './index.ts'
import { OPTIONAL_D, STRAND_D } from './strandD.ts'
import { STRAND_E } from './strandE.ts'
import { loadTricks, otherWays } from './tricks.ts'

const REAL = [...STRAND_D, ...STRAND_E]

describe('strands D and E, which come in a file of their own', () => {
  it('have what planning needs from the start, and say so when a problem is asked of them too soon', () => {
    expect(tricksLoaded()).toBe(false)
    expect(LATE.map(({ id, v, strand, title, prereqs, softTime, decoy }) => ({ id, v, strand, title, prereqs, softTime, decoy: decoy !== undefined })))
      .toEqual(REAL.map(({ id, v, strand, title, prereqs, softTime, decoy }) => ({ id, v, strand, title, prereqs, softTime, decoy: decoy !== undefined })))
    expect(() => LATE[0].gen(rng(1), 1)).toThrow(/aren’t loaded/)
    expect(LATE[0].ranges).toEqual(['', '', ''])
    expect(EXPLANATIONS.has('mm.d1')).toBe(false)
    expect(otherWays({ tech: 'mm.d9', expr: '35 × 35', decoy: false }, () => true)).toEqual([])
  })

  it('mark as optional the ones that say so, and nothing needs one of those', () => {
    expect([...OPTIONAL]).toEqual(REAL.filter((t) => t.when.startsWith('Optional.')).map((t) => t.id))
    expect([...OPTIONAL].filter((id) => id.startsWith('mm.d'))).toEqual([...OPTIONAL_D])
    expect(TECHNIQUES.flatMap((t) => t.prereqs).filter((id) => OPTIONAL.has(id))).toEqual([])
  })

  it('make what their own files make, once loaded', async () => {
    await loadTricks()
    expect(tricksLoaded()).toBe(true)
    for (const [i, t] of REAL.entries()) {
      const late = LATE[i]
      expect([late.when, late.ranges]).toEqual([t.when, t.ranges])
      for (const tier of [1, 2, 3] as const) for (let seed = 0; seed < 50; seed++) {
        const p = late.gen(rng(seed), tier)
        expect(p).toEqual(t.gen(rng(seed), tier))
        expect(late.steps(p)).toEqual(t.steps(p))
        expect(late.applies(p)).toBe(true)
        if (t.decoy) expect(late.decoy!(rng(seed), tier)).toEqual(t.decoy(rng(seed), tier))
      }
    }
    expect(EXPLANATIONS.get('mm.e17')).toBeDefined()
    expect(otherWays({ tech: 'mm.d9', expr: '35 × 35', decoy: false }, () => true).map((w) => w.tech)).toContain('mm.d1')
  })
})
