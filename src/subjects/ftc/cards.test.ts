import { describe, expect, it } from 'vitest'
import { plain } from '../../gen/dec.ts'
import { CARDS } from './cards.ts'

describe('FTC match-day cards', () => {
  it('have unique ids, a skill, a source and an answer', () => {
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length)
    for (const c of CARDS) {
      expect(c.skill).toMatch(/^ftc\.r\d+$/)
      expect(c.src.rules?.length || c.src.tables?.length || c.src.sections?.length).toBeTruthy()
      if (c.a.kind === 'self') expect(c.a.text.length).toBeGreaterThan(10)
    }
  })

  it('carry the dated config’s numbers', () => {
    const v = (id: string) => { const a = CARDS.find((c) => c.id === id)!.a; return a.kind === 'num' ? Number(plain(a.value)) : null }
    expect([v('ftc.c.tip'), v('ftc.c.swarm'), v('ftc.c.pol1'), v('ftc.c.pol2'), v('ftc.c.major'), v('ftc.c.nectarclock')]).toEqual([20, 16, 4, 7, 20, 60])
  })

  it('makes about 30 match-day cards, most of them general craft that outlives the season', () => {
    expect(CARDS.length).toBeGreaterThanOrEqual(30)
    expect(CARDS.filter((c) => c.season).length).toBeLessThan(CARDS.length)
  })
})
