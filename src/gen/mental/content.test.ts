import { describe, expect, it } from 'vitest'
import { EXPLANATIONS } from './content.ts'
import { equations, lintExplanation, type Explanation } from './explain-lint.ts'
import { exampleOf } from './examples.ts'
import { byId, MIXES, TECHNIQUES } from './index.ts'
import './load-now.ts'
import { MIX_D } from './strandD.ts'

const page = (...notes: string[]): Explanation => ({ id: 'x', v: 1, steps: ['Do one thing.', 'Then the next.'], examples: [], notes })

describe('explanation checks', () => {
  it('finds equations and chains', () => {
    const tidy = (pairs: [string, string][]) => pairs.map(([a, b]) => [a.trim(), b.trim().replace(/[.,]$/, '')])
    expect(tidy(equations('So 196 + 4 = 200, and 200 + 3 = 203.'))).toEqual([['196 + 4', '200'], ['200 + 3', '203']])
    expect(tidy(equations('Here 1,000 − 617 = 383 = 400 − 17.'))).toEqual([['1,000 − 617', '383'], ['383', '400 − 17']])
  })
  it('passes a good explanation and catches the usual mistakes', () => {
    expect(lintExplanation(page('Take 100 − 37 = 63, then $4.99 + $3 = $7.99, and 2 × 1,250 = 2,500.'))).toEqual([])
    const bad = (text: string) => lintExplanation(page(text))
    expect(bad('Then 100 − 37 = 73.')[0]).toMatch(/false equation/)
    expect(bad('Then 100 - 37 is 63.')[0]).toMatch(/hyphen/)
    expect(bad('Then 4 x 25 is 100.')[0]).toMatch(/×/)
    expect(bad('It is simply done.')[0]).toMatch(/hype/)
    expect(bad('Great work!').join()).toMatch(/exclamation/)
  })
  it('catches a wall of text, and examples that are all too easy', () => {
    const line = (n: number) => `Word${' word'.repeat(n - 1)}.`
    expect(lintExplanation(page(line(25)))[0]).toMatch(/25 words in one line/)
    expect(lintExplanation({ ...page(), steps: Array.from({ length: 5 }, () => line(20)) }).join()).toMatch(/5 steps.*100 words/)
    expect(lintExplanation({ ...page(), examples: [{ tier: 1, seed: 1, prompt: 'Double 15' }] })[0]).toMatch(/easiest tier/)
  })
})

describe('fractions and percents in explanations', () => {
  it('reads them as numbers, and catches a false one', () => {
    const ok = (text: string) => lintExplanation(page(text))
    expect(ok('For 7/20, 20 × 5 = 100, so 7/20 = 35/100 = 0.35, and 15% of 80 = 12.')).toEqual([])
    expect(ok('Then 3/4 ÷ 2/5 = 15/8.')).toEqual([])
    expect(ok('So 1/6 + 3/8 = 4/14.')).toHaveLength(1)
    expect(ok('So 15% of 80 = 8.')).toHaveLength(1)
    expect(ok('The pair 36 repeats, so 4/11 = 0.3636.')).toHaveLength(1) // it goes on, so it isn't equal
  })
})

describe('technique explanations', () => {
  it('cover every technique plus each strand’s mixed round, and pass the checks', () => {
    if (EXPLANATIONS.size === 0) return // written by the content pipeline; checked once present
    for (const t of TECHNIQUES) expect(EXPLANATIONS.has(t.id), t.id).toBe(true)
    for (const m of MIXES) expect(EXPLANATIONS.has(m.intro), m.intro).toBe(true)
    expect(EXPLANATIONS.size).toBe(TECHNIQUES.length + MIXES.length)
    const errs = [...EXPLANATIONS.values()].flatMap((e) => lintExplanation(e).map((m) => `${e.id}: ${m}`))
    expect(errs).toEqual([])
  })

  it('shows every trick with examples its own generator makes, that need the trick', () => {
    for (const t of TECHNIQUES) {
      const { examples } = EXPLANATIONS.get(t.id)!
      expect(examples.length, t.id).toBeGreaterThan(0)
      for (const e of examples) {
        const p = exampleOf(t, e)
        // A changed generator moves the seeds: run `node scripts/trick-examples.ts`.
        expect(p.prompt, t.id).toBe(e.prompt)
        expect(p.decoy, `${t.id}: ${e.prompt}`).toBe(false)
        expect(t.applies(p), `${t.id}: ${e.prompt}`).toBe(true)
      }
      expect(Math.max(...examples.map((e) => t.steps(exampleOf(t, e)).length)), t.id).toBeGreaterThan(1)
    }
    for (const m of MIXES) expect(EXPLANATIONS.get(m.intro)!.examples).toEqual([])
  })

  it('keeps what a page leaves for later to the same rules, and shows the weekday tricks a part at a time', () => {
    const later = TECHNIQUES.flatMap((t) => (EXPLANATIONS.get(t.id)!.later ?? []).map((x) => ({ t, x })))
    expect([...new Set(later.map(({ t }) => t.id))]).toEqual(['mm.e12', 'mm.e13', 'mm.e14'])
    for (const { t, x } of later) if (x.example) {
      const p = exampleOf(t, x.example)
      expect(p.prompt, t.id).toBe(x.example.prompt)
      expect(p.decoy, x.title).toBe(false)
      expect(t.applies(p), x.title).toBe(true)
    }
    // Every anchor date is on the page, open or folded.
    const e = EXPLANATIONS.get('mm.e12')!, all = [...e.steps, ...e.later!.flatMap((x) => x.lines)].join(' ')
    for (const day of ['January 3', 'January 4', 'last day of February', 'March 7', 'April 4', 'May 9', 'June 6', 'July 11', 'August 8', 'September 5', 'October 10', 'November 7', 'December 12']) expect(all).toContain(day)
  })

  it('shows doubling and halving both, each with more than two places', () => {
    const { examples } = EXPLANATIONS.get('mm.a3')!
    expect(examples.map((e) => e.prompt)).toEqual(['Double 367', 'Half of 476'])
    expect(byId.get('mm.a3')!.steps(exampleOf(byId.get('mm.a3')!, examples[1])).at(-1)!.text).toBe('200 + 35 + 3 = 238')
  })

  it('mixes every trick of its strand in a pick-your-method round, as its introduction says', () => {
    const of = (strand: string) => TECHNIQUES.filter((t) => t.strand === strand).map((t) => t.id)
    const [a, b, c, dd] = MIXES
    // Strand E has no round: its tricks answer different questions, so there's no method to pick.
    expect(MIXES).toHaveLength(4)
    // The digit-sum check (A14) checks a sum; it isn't a way to work one out.
    expect([...a.techs]).toEqual(of('A').filter((id) => id !== 'mm.a14'))
    expect(EXPLANATIONS.get(a.intro)?.steps[0]).toMatch(/^This round mixes all the addition and subtraction methods you know/)
    expect([...b.techs]).toEqual(of('B'))
    expect(EXPLANATIONS.get(b.intro)?.steps[0]).toMatch(/^This round mixes all the multiplication methods you know/)
    // The divisibility check (C2) answers yes or no, like A14; it isn't a way to work something out.
    expect([...c.techs]).toEqual(of('C').filter((id) => id !== 'mm.c2'))
    expect(EXPLANATIONS.get(c.intro)?.steps[0]).toMatch(/^This round mixes all the division, fraction and percent methods you know/)
    // Checking a product (D12), 3-digit work, cubes and roots (D13 to D18) aren't among the ways to work out one product or square.
    expect([...dd.techs]).toEqual([...MIX_D])
    expect(of('D').slice(0, 11)).toEqual([...MIX_D])
    expect(EXPLANATIONS.get(dd.intro)?.steps[0]).toMatch(/^This round mixes all the .*squaring.* methods you know/)
    for (const m of MIXES) expect(TECHNIQUES.some((t) => t.id === m.intro)).toBe(false) // a round type, not a card (decision 38)
  })

  it('names Trachtenberg only for times 11 and times 12', () => {
    for (const e of EXPLANATIONS.values()) {
      if (/Trachtenberg/.test(`${e.steps.join(' ')} ${e.notes.join(' ')} ${e.origin ?? ''}`)) expect(['mm.b6', 'mm.b7'], e.id).toContain(e.id)
    }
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

