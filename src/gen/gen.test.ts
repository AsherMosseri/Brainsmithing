import { describe, expect, it } from 'vitest'
import { add, dec, div, mul, parseTyped, plain, show, sub, eq, type Dec } from './dec.ts'
import { evaluate } from './expr.ts'
import { TECHNIQUES, byId, makeItem } from './mental/index.ts'
import { verify } from './mental/verify.ts'
import type { Problem, Tier } from './mental/types.ts'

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

  it('keeps fixed-seed output stable unless the version is bumped, decoys included', () => {
    const snap: Record<string, string[]> = {}
    const shown = (p: Problem) => `${p.prompt} = ${p.answer.kind === 'num' ? plain(p.answer.value, p.answer.places) : p.answer.value ? 'yes' : 'no'}`
    for (const t of TECHNIQUES) {
      snap[`${t.id}@${t.v}`] = TIERS.flatMap((tier) => [0, 1].map((seed) => shown(makeItem(t, seed, tier))))
      if (t.decoy) snap[`${t.id}@${t.v}/d`] = TIERS.flatMap((tier) => [0, 1].map((seed) => shown(makeItem(t, seed, tier, true))))
    }
    expect(snap).toMatchSnapshot()
  })

  it('asks about the numbers it grades: the prompt alone gives the answer', () => {
    // Read the prompt the way the learner does, never through expr.
    const fromPrompt = (prompt: string): Dec | boolean => {
      const p = prompt.replace(/\$/g, '').replace(/,(?=\d{3}\b)/g, '')
      const check = /^Does (.+) = (\d+) pass the digit-sum check\?$/.exec(p)
      if (check) return (evaluate(check[1]).n - BigInt(check[2])) % 9n === 0n
      const change = /^Change from (\S+) for (\S+)$/.exec(p)
      if (change) return evaluate(`${change[1]} − ${change[2]}`)
      if (p.startsWith('Double ')) return evaluate(`2 × ${p.slice(7)}`)
      if (p.startsWith('Half of ')) return evaluate(`${p.slice(8)} ÷ 2`)
      return evaluate(p)
    }
    const errs: string[] = []
    for (const t of TECHNIQUES) for (const tier of TIERS) for (let seed = 0; seed < 1000 && errs.length < 5; seed++) {
      for (const p of [makeItem(t, seed, tier), ...(t.decoy ? [makeItem(t, seed, tier, true)] : [])]) {
        const got = fromPrompt(p.prompt)
        const ok = p.answer.kind === 'num' ? typeof got !== 'boolean' && eq(got, p.answer.value) : got === p.answer.value
        if (!ok) errs.push(`${t.id} T${tier}: "${p.prompt}"`)
      }
    }
    expect(errs).toEqual([])
  })

  it('has a decoy for every technique where a trick can fail to apply', () => {
    // A14 asks whether a sum passes the check, and the check applies to every sum.
    expect(TECHNIQUES.filter((t) => !t.decoy).map((t) => t.id)).toEqual(['mm.a14'])
  })

  it('makes a decoy that rounding really wins: a tier-1 adding decoy still carries', () => {
    const a4 = byId.get('mm.a4')!
    for (const tier of TIERS) for (let seed = 0; seed < 300; seed++) {
      const p = makeItem(a4, seed, tier, true), a = Number(p.params.a), b = Number(p.params.b)
      expect((a % 10) + (b % 10), `T${tier} ${p.prompt}`).toBeGreaterThanOrEqual(10)
    }
  })

  it('counts up only where column subtraction would borrow', () => {
    const a9 = byId.get('mm.a9')!
    for (const tier of TIERS) for (let seed = 0; seed < 2000; seed++) {
      const p = makeItem(a9, seed, tier)
      const top = String(p.params.a).split('').reverse(), below = String(p.params.b).split('').reverse()
      expect(below.some((d, i) => Number(top[i] ?? 0) < Number(d)), `T${tier} ${p.prompt}`).toBe(true)
    }
  })

  it('starts from the bigger number when making a ten (5 + 9 starts from the 9)', () => {
    const a1 = byId.get('mm.a1')!
    for (let seed = 0; seed < 300; seed++) {
      const p = makeItem(a1, seed, 1), big = Math.max(Number(p.params.a), Number(p.params.b))
      expect(a1.steps(p)[1].text, p.prompt).toMatch(new RegExp(`^${big} \\+ `))
    }
  })

  it('varies items across seeds', () => {
    for (const t of TECHNIQUES) for (const tier of TIERS) {
      const prompts = new Set(Array.from({ length: 200 }, (_, s) => makeItem(t, s, tier).prompt))
      expect(prompts.size, `${t.id} T${tier}`).toBeGreaterThan(tier === 1 && (t.id === 'mm.a1' || t.id === 'mm.a3') ? 20 : 40) // A1 and A3 T1 have under 40 possible items
    }
  })
})
