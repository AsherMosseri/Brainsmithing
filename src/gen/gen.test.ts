import { describe, expect, it } from 'vitest'
import { add, dec, div, mul, parseTyped, plain, show, sub, eq } from './dec.ts'
import { evaluate } from './expr.ts'
import { TECHNIQUES, makeItem } from './mental/index.ts'
import { verify } from './mental/verify.ts'
import type { Tier } from './mental/types.ts'

const SEEDS = 10_000
const TIERS: Tier[] = [1, 2, 3]

describe('exact decimals', () => {
  it('does arithmetic without float error', () => {
    expect(plain(add(dec('0.1'), dec('0.2')))).toBe('0.3')
    expect(plain(sub(dec('100'), dec('37.45')), 2)).toBe('62.55')
    expect(plain(mul(dec('4.5'), dec('18')))).toBe('81')
    expect(plain(div(dec('357'), dec('2')))).toBe('178.5')
    expect(() => div(dec(1), dec(3))).toThrow()
    expect(show(dec('-1234567.5'))).toBe('−1,234,567.5')
  })
  it('reads what the learner types', () => {
    expect(eq(parseTyped('1,200')!, dec(1200))).toBe(true)
    expect(eq(parseTyped('−35')!, dec(-35))).toBe(true)
    expect(eq(parseTyped('$6.70')!, dec('6.7'))).toBe(true)
    expect(eq(parseTyped('.5')!, dec('0.5'))).toBe(true)
    expect(parseTyped('12-3')).toBeNull()
    expect(parseTyped('')).toBeNull()
  })
  it('evaluates canonical expressions', () => {
    expect(plain(evaluate('1000 − 374'))).toBe('626')
    expect(plain(evaluate('−17 + 45'))).toBe('28')
    expect(plain(evaluate('2 × 37.6'))).toBe('75.2')
    expect(plain(evaluate('12.5 − 3.75'))).toBe('8.75')
    expect(() => evaluate('3 + ')).toThrow()
  })
})

describe('strand A generators', () => {
  it('has the 14 techniques with unique ids and known prerequisites', () => {
    const ids = TECHNIQUES.map((t) => t.id)
    expect(ids.length).toBe(14)
    expect(new Set(ids).size).toBe(14)
    for (const t of TECHNIQUES) for (const pre of t.prereqs) expect(ids).toContain(pre)
  })

  for (const t of TECHNIQUES) {
    it(`${t.id} passes ${SEEDS} seeds per tier, decoys included`, () => {
      const errs: string[] = []
      for (const tier of TIERS) {
        for (let seed = 0; seed < SEEDS; seed++) {
          errs.push(...verify(t, makeItem(t, seed, tier)))
          if (t.decoy && seed % 4 === 0) errs.push(...verify(t, makeItem(t, seed, tier, true)))
          if (errs.length > 5) break
        }
      }
      expect(errs).toEqual([])
    })
  }

  it('is deterministic for a fixed seed', () => {
    for (const t of TECHNIQUES) for (const tier of TIERS) expect(makeItem(t, 123, tier)).toEqual(makeItem(t, 123, tier))
  })

  it('keeps fixed-seed output stable unless the version is bumped', () => {
    const snap: Record<string, string[]> = {}
    for (const t of TECHNIQUES) {
      snap[`${t.id}@${t.v}`] = TIERS.flatMap((tier) => [0, 1].map((seed) => {
        const p = makeItem(t, seed, tier)
        return `${p.prompt} = ${p.answer.kind === 'num' ? plain(p.answer.value, p.answer.places) : p.answer.value ? 'yes' : 'no'}`
      }))
    }
    expect(snap).toMatchSnapshot()
  })

  it('varies items across seeds', () => {
    for (const t of TECHNIQUES) for (const tier of TIERS) {
      const prompts = new Set(Array.from({ length: 200 }, (_, s) => makeItem(t, s, tier).prompt))
      expect(prompts.size, `${t.id} T${tier}`).toBeGreaterThan(tier === 1 && (t.id === 'mm.a1' || t.id === 'mm.a3') ? 20 : 40) // A1 and A3 T1 have under 40 possible items
    }
  })
})
