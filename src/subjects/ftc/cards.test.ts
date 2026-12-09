import { describe, expect, it } from 'vitest'
import { plain } from '../../gen/dec.ts'
import { CARDS } from './cards.ts'
import { sourceLine } from './items.ts'

describe('FTC cards', () => {
  it('have unique ids, a skill, a source and an answer', () => {
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length)
    for (const c of CARDS) {
      expect(c.skill).toMatch(/^ftc\.[rj]\d+$/)
      expect(c.src.rules?.length || c.src.tables?.length || c.src.sections?.length).toBeTruthy()
      if (c.a.kind === 'self') expect(c.a.text.length).toBeGreaterThan(10)
    }
  })

  it('carry the dated config’s numbers', () => {
    const v = (id: string) => { const a = CARDS.find((c) => c.id === id)!.a; return a.kind === 'num' ? Number(plain(a.value)) : null }
    expect([v('ftc.c.tip'), v('ftc.c.swarm'), v('ftc.c.pol1'), v('ftc.c.pol2'), v('ftc.c.major'), v('ftc.c.nectarclock')]).toEqual([20, 16, 4, 7, 20, 60])
  })

  it('makes about 30 match-day cards and about 20 judging cards, most of them general craft that outlives the season', () => {
    expect(CARDS.filter((c) => c.skill.startsWith('ftc.r')).length).toBeGreaterThanOrEqual(30)
    expect(CARDS.filter((c) => c.skill.startsWith('ftc.j')).length).toBeGreaterThanOrEqual(16)
    expect(CARDS.filter((c) => c.season).length).toBeLessThan(CARDS.length)
  })

  it('cite judging rules by number, and the judging process guide by page', () => {
    for (const c of CARDS.filter((x) => x.skill.startsWith('ftc.j'))) {
      if (c.src.doc === 'JPG') expect(c.src.sections?.every((x) => /^pages? \d/.test(x))).toBe(true)
      else for (const r of c.src.rules ?? []) expect(r).toMatch(/^A2\d\d$/)
    }
  })
  it('print their source as one sentence', () => {
    expect(sourceLine({ rules: ['G410'], tables: ['10-2'], sections: ['10.6'] })).toBe('In the competition manual: G410, Table 10-2, section 10.6.')
    expect(sourceLine({ doc: 'JPG', sections: ['page 31'] })).toBe('In the judging process guide: page 31.')
    expect(sourceLine({})).toBeNull()
  })
})
