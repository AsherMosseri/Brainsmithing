import { describe, expect, it } from 'vitest'
import { EXPLANATIONS, MIX_INTRO, equations, lintExplanation } from './content.ts'
import { TECHNIQUES } from './index.ts'
import { MIX_A } from './strandA.ts'

const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ')

describe('explanation checks', () => {
  it('finds equations and chains', () => {
    const tidy = (pairs: [string, string][]) => pairs.map(([a, b]) => [a.trim(), b.trim().replace(/[.,]$/, '')])
    expect(tidy(equations('So 196 + 4 = 200, and 200 + 3 = 203.'))).toEqual([['196 + 4', '200'], ['200 + 3', '203']])
    expect(tidy(equations('Here 1,000 − 617 = 383 = 400 − 17.'))).toEqual([['1,000 − 617', '383'], ['383', '400 − 17']])
  })
  it('passes a good explanation and catches the usual mistakes', () => {
    const ok = { id: 'x', v: 1, explanation: `${words(30)} Take 100 − 37 = 63, then $4.99 + $3 = $7.99, and 2 × 1,250 = 2,500.` }
    expect(lintExplanation(ok)).toEqual([])
    const bad = (text: string) => lintExplanation({ id: 'x', v: 1, explanation: `${words(30)} ${text}` })
    expect(bad('Then 100 − 37 = 73.')[0]).toMatch(/false equation/)
    expect(bad('Then 100 - 37 is 63.')[0]).toMatch(/hyphen/)
    expect(bad('Then 4 x 25 is 100.')[0]).toMatch(/×/)
    expect(bad('It is simply done.')[0]).toMatch(/hype/)
    expect(bad('Great work!')[0]).toMatch(/exclamation/)
    expect(lintExplanation({ id: 'x', v: 1, explanation: words(121) })[0]).toMatch(/121 words/)
  })
})

describe('strand A explanations', () => {
  it('cover every technique plus the mixed round, and pass the checks', () => {
    if (EXPLANATIONS.size === 0) return // written by the content pipeline; checked once present
    for (const t of TECHNIQUES) expect(EXPLANATIONS.has(t.id), t.id).toBe(true)
    expect(EXPLANATIONS.has(MIX_INTRO)).toBe(true)
    const errs = [...EXPLANATIONS.values()].flatMap((e) => lintExplanation(e).map((m) => `${e.id}: ${m}`))
    expect(errs).toEqual([])
  })

  it('mixes every addition and subtraction trick in the pick-your-method round, as its introduction says', () => {
    // The digit-sum check (A14) checks a sum; it isn't a way to work one out.
    expect([...MIX_A]).toEqual(TECHNIQUES.map((t) => t.id).filter((id) => id !== 'mm.a14'))
    expect(EXPLANATIONS.get(MIX_INTRO)?.explanation).toMatch(/^This round mixes all the addition and subtraction methods you know/)
    expect(TECHNIQUES.some((t) => t.id === MIX_INTRO)).toBe(false) // a round type, not a card (decision 38)
  })

  it('describes every tier of every technique in a short plain phrase', () => {
    for (const t of TECHNIQUES) {
      expect(t.ranges, t.id).toHaveLength(3)
      for (const r of t.ranges) {
        expect(r.length, `${t.id}: ${r}`).toBeGreaterThan(5)
        expect(r.length, `${t.id}: ${r}`).toBeLessThanOrEqual(60)
        expect(r, t.id).toMatch(/^[A-Z0-9$]/)
        expect(r, t.id).not.toMatch(/[—!]|\.$/)
      }
      expect(new Set(t.ranges).size, t.id).toBe(3)
    }
  })

  it('never uses a hyphen for a minus or a range in the lines shown with a trick', () => {
    // "ends in 6-9" reads as a subtraction; write "6 to 9".
    for (const t of TECHNIQUES) for (const s of [t.when, ...t.ranges]) expect(s, t.id).not.toMatch(/\d\s?-\s?\d/)
  })
})

