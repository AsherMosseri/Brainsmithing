// Strand D on its own: every item checked from its prompt with whole-number
// (BigInt) arithmetic that never sees how it was made, 10,000 seeds a tier.

import { describe, expect, it } from 'vitest'
import doc from '../../../content/mental/strandD.json'
import { add, dec, div, eq, mul, neg, plain, show, type Dec } from '../dec.ts'
import { evaluateFrac } from '../expr.ts'
import { feq, frac, fromDec, toDec } from '../frac.ts'
import { firstWrongStep } from './diagnose.ts'
import { exampleOf } from './examples.ts'
import { clean, equations, lintExplanation, type Explanation } from './explain-lint.ts'
import { makeItem } from './index.ts'
import { STRAND_A } from './strandA.ts'
import { STRAND_B } from './strandB.ts'
import { STRAND_C } from './strandC.ts'
import { MIX_D, OPTIONAL_D, STRAND_D } from './strandD.ts'
import type { Problem, Technique, Tier } from './types.ts'
import { verify } from './verify.ts'

const SEEDS = 10_000
const TIERS: Tier[] = [1, 2, 3]
const EARLIER = [...STRAND_A, ...STRAND_B, ...STRAND_C]
const byId = new Map(STRAND_D.map((t) => [t.id, t]))
const t = (n: number) => byId.get(`mm.d${n}`)!
const num = (p: Problem): Dec => { if (p.answer.kind !== 'num') throw new Error(p.prompt); return p.answer.value }
const diag = (p: Problem, resp: string) => firstWrongStep(byId.get(p.tech)!.steps(p), num(p), dec(resp), p.answer.kind === 'num' ? p.answer.places : 0)
const blamed = (p: Problem, resp: string) => { const m = diag(p, resp); return m && [byId.get(p.tech)!.steps(p)[m.step].text, m.kind] }

/** What a prompt asks for, worked out in whole numbers from its words alone: "yes"/"no", or digits with a decimal point. */
function fromPrompt(prompt: string): string {
  /** Whole-number digits and how many of them come after the point. */
  const read = (s: string): [bigint, number] => { const x = s.replace(/,/g, ''), at = x.indexOf('.'); return [BigInt(x.replace('.', '')), at < 0 ? 0 : x.length - at - 1] }
  const write = (n: bigint, places: number) => { const s = `${n}`.padStart(places + 1, '0'); return places ? `${s.slice(0, -places)}.${s.slice(-places)}`.replace(/\.?0+$/, '') : s }
  let m = /^Is (\d+) × (\d+) equal to ([\d,]+)\?$/.exec(prompt)
  if (m) return BigInt(m[1]) * BigInt(m[2]) === read(m[3])[0] ? 'yes' : 'no'
  m = /^(Square|Cube) root of ([\d,.]+)$/.exec(prompt)
  if (m) {
    const k = m[1] === 'Square' ? 2 : 3, [n, places] = read(m[2])
    let lo = 0n, hi = 100_000n
    while (lo < hi) { const mid = (lo + hi) / 2n; if (mid ** BigInt(k) < n) lo = mid + 1n; else hi = mid }
    if (lo ** BigInt(k) !== n || places % k) throw new Error(`no exact root: ${prompt}`)
    return write(lo, places / k)
  }
  const factors = prompt.split(' × ').flatMap((f) => { const e = /^([\d,.]+)([²³]?)$/.exec(f)!; return Array.from({ length: e[2] === '³' ? 3 : e[2] ? 2 : 1 }, () => read(e[1])) })
  return write(factors.reduce((x, f) => x * f[0], 1n), factors.reduce((x, f) => x + f[1], 0))
}

/** Every item of a trick, up to `seeds` a tier, a quarter as many decoys. */
function each(x: Technique, seeds: number, f: (p: Problem, tier: Tier) => void) {
  for (const tier of TIERS) for (let s = 0; s < seeds; s++) {
    f(makeItem(x, s, tier), tier)
    if (x.decoy && s % 4 === 0) f(makeItem(x, s, tier, true), tier)
  }
}

describe('strand D', () => {
  it('has 18 tricks in order, each after what it builds on, and nothing needs an optional one', () => {
    expect(STRAND_D.map((x) => x.id)).toEqual(Array.from({ length: 18 }, (_, i) => `mm.d${i + 1}`))
    const before = EARLIER.map((x) => x.id)
    for (const x of STRAND_D) {
      expect(x.strand).toBe('D')
      for (const pre of x.prereqs) { expect(before, x.id).toContain(pre); expect(OPTIONAL_D, x.id).not.toContain(pre) }
      expect([...x.softTime], x.id).toEqual([...x.softTime].sort((a, b) => a - b))
      expect(x.when.startsWith('Optional. '), x.id).toBe((OPTIONAL_D as readonly string[]).includes(x.id))
      before.push(x.id)
    }
    expect([...MIX_D]).toEqual(STRAND_D.slice(0, 11).map((x) => x.id))
    expect(STRAND_D.filter((x) => !x.decoy).map((x) => x.id)).toEqual(['mm.d12']) // a check answers yes or no, whatever the numbers
  })

  for (const x of STRAND_D) {
    it(`${x.id} is right from its prompt alone, ${SEEDS} seeds a tier, decoys included`, { timeout: 60_000 }, () => {
      const errs: string[] = []
      each(x, SEEDS, (p) => {
        if (errs.length > 4) return
        errs.push(...verify(x, p))
        const got = p.answer.kind === 'yesno' ? (p.answer.value ? 'yes' : 'no') : plain(num(p))
        if (got !== fromPrompt(p.prompt)) errs.push(`${p.prompt}: ${got}, not ${fromPrompt(p.prompt)}`)
        // Nine digits is what the keypad takes.
        if (p.answer.kind === 'num' && plain(num(p)).replace('.', '').length > 9) errs.push(`${p.prompt}: too long to type`)
        if (p.prompt.length > 34) errs.push(`${p.prompt}: long`)
      })
      expect(errs).toEqual([])
    })
  }

  it('writes only true lines, with each running value in the line that reaches it', { timeout: 60_000 }, () => {
    const errs: string[] = []
    for (const x of STRAND_D) each(x, 1500, (p) => {
      if (errs.length > 4) return
      for (const s of x.steps(p)) {
        for (const [l, r] of equations(s.text)) if (!feq(evaluateFrac(clean(l)), evaluateFrac(clean(r)))) errs.push(`${p.prompt}: ${s.text}`)
        if (s.value && !s.text.includes(show(s.value))) errs.push(`${p.prompt}: ${show(s.value)} isn't in “${s.text}”`)
        if (s.text.split(/\s+/).length > 32) errs.push(`${p.prompt}: long line “${s.text}”`)
        // A slip is a wrong answer, and never one the running values already explain another way.
        if (s.slip && feq(s.slip, fromDec(num(p)))) errs.push(`${p.prompt}: a slip that's right`)
      }
    })
    expect(errs).toEqual([])
  })

  it('keeps each tier to the numbers it says, and varies them', () => {
    const count = (x: Technique, tier: Tier) => new Set(Array.from({ length: 200 }, (_, s) => makeItem(x, s, tier).prompt)).size
    for (const x of STRAND_D) for (const tier of TIERS) {
      // There are only 12 squares ending in 5 from 15 to 125, and 16 cubes under 20² worth asking, each written two ways.
      expect(count(x, tier), `${x.id} T${tier}`).toBeGreaterThan(tier === 1 && ['mm.d1', 'mm.d15'].includes(x.id) ? 20 : 40)
      expect(x.ranges[tier - 1].length, x.id).toBeLessThanOrEqual(60)
    }
    const within = (n: number, tier: Tier, lo: number, hi: number) => { for (let s = 0; s < 1000; s++) { const p = makeItem(t(n), s, tier); for (const k of ['n', 'm']) if (typeof p.params[k] === 'number') { expect(p.params[k], p.prompt).toBeGreaterThanOrEqual(lo); expect(p.params[k], p.prompt).toBeLessThanOrEqual(hi) } } }
    within(1, 1, 15, 125); within(1, 3, 255, 995); within(2, 2, 101, 199); within(2, 3, 211, 499)
    within(5, 1, 11, 39); within(5, 2, 41, 69); within(5, 3, 71, 99); within(8, 1, 13, 38); within(8, 2, 41, 58); within(8, 3, 61, 88)
    within(9, 1, 13, 49); within(9, 3, 51, 97); within(10, 1, 13, 49); within(10, 3, 51, 97); within(12, 1, 11, 44); within(12, 2, 21, 69); within(12, 3, 61, 99)
    within(15, 2, 21, 49); within(15, 3, 51, 99); within(3, 2, 34, 116); within(11, 3, 42, 95); within(16, 1, 11, 59); within(16, 2, 51, 99); within(17, 1, 11, 59); within(17, 2, 51, 99)
  })

  it('leaves out numbers another way is plainly quicker for', () => {
    const of = (n: number, tier: Tier, f: (a: number, b: number, p: Problem) => void) => { for (let s = 0; s < 3000; s++) { const p = makeItem(t(n), s, tier); f(Number(p.params.n), Number(p.params.m), p) } }
    for (const tier of TIERS) {
      // By a number ending in 1, it's one more of the other: 57 × 81 is 57 × 80 + 57.
      for (const n of [10, 11]) of(n, tier, (a, b, p) => { expect(a % 10, p.prompt).not.toBe(1); expect(b % 10, p.prompt).not.toBe(1) })
      of(6, tier, (a, b, p) => { expect([a, b], p.prompt).not.toContain(101) })
      // Next to an easy square, or a round number and one more.
      of(13, tier, (a, _, p) => { expect([1, 49], p.prompt).not.toContain(a % 50) })
      of(14, tier, (a, b, p) => { const big = Math.max(a, b); expect(big % 100, p.prompt).not.toBe(1); expect(big % 50, p.prompt).not.toBe(0) })
    }
    // By 96 or 97, it's a hundred of the other number, less a few.
    of(9, 2, (a, b, p) => { if (!p.decoy) expect(Math.max(a, b), p.prompt).toBeLessThan(96) })
    of(9, 3, (a, b, p) => { if (!p.decoy) expect(Math.max(a, b), p.prompt).toBeLessThan(96) })
    of(11, 3, (a, b, p) => { expect(Math.max(a, b), p.prompt).toBeLessThan(96) })
    of(14, 3, (a, b, p) => { expect(Math.min(a, b), p.prompt).toBeLessThan(95) })
    // Both in one ten (D8), or two or three from a ten and far from 100 (D5).
    of(7, 2, (a, b, p) => { expect(Math.max(a, b), p.prompt).toBeGreaterThan(91) })
    of(3, 2, (a, _, p) => { expect((a > 80 && a < 85) || a > 116, p.prompt).toBe(false) })
  })

  it('makes a pair for one way that no shortcut before it does better', () => {
    // D8's never add to 10 (that's D2), and D9 to D11's are never in one ten, evenly spaced, or a 5 beside an even number.
    for (const n of [9, 10, 11]) each(t(n), 2000, (p) => {
      const [a, b] = [Number(p.params.n), Number(p.params.m)]
      expect(Math.floor(a / 10), p.prompt).not.toBe(Math.floor(b / 10))
      expect((a + b) % 10, p.prompt).not.toBe(0)
      expect((a % 10 === 5 && b % 2 === 0) || (b % 10 === 5 && a % 2 === 0), p.prompt).toBe(false)
    })
    for (const tier of TIERS) for (let s = 0; s < 2000; s++) {
      const p = makeItem(t(8), s, tier), q = makeItem(t(7), s, tier)
      expect((Number(p.params.n) + Number(p.params.m)) % 10, p.prompt).not.toBe(0)
      expect((Number(q.params.n) + Number(q.params.m)) % 10, q.prompt).not.toBe(0)
    }
  })
})

describe('strand D’s slips', () => {
  const find = (n: number, prompt: string | RegExp, tier: Tier) => {
    for (let s = 0; s < 60_000; s++) { const p = makeItem(t(n), s, tier); if (typeof prompt === 'string' ? p.prompt === prompt : prompt.test(p.prompt)) return p }
    throw new Error(`never makes ${prompt}`)
  }
  it('names an end written with a digit too few', () => {
    expect(blamed(find(2, '41 × 49', 1), '209')).toEqual(['The end takes two digits, so write 9 as 09.', 'skipped'])
    expect(blamed(find(3, '47²', 1), '229')).toEqual(['The end takes two digits, so write 9 as 09.', 'skipped'])
    expect(blamed(find(3, '103 × 103', 1), '1069')?.[1]).toBe('skipped')
    expect(blamed(find(3, '996²', 3), '99216')).toEqual(['The end takes three digits, so write 16 as 016.', 'skipped'])
    expect(blamed(find(7, '998 × 996', 3), '9948')).toEqual(['The end takes three digits, so write 8 as 008.', 'skipped'])
  })
  it('names a lost carry', () => {
    expect(blamed(find(3, '112²', 2), '12444')).toEqual(['144 has three digits, so its first one carries: 12,400 + 100 = 12,500', 'skipped'])
    expect(blamed(find(7, '87 × 92', 2), '7904')?.[0]).toMatch(/^104 has three digits, so its first one carries/)
  })
  it('names a middle or last part gone the wrong way', () => {
    expect(blamed(find(7, '97 × 94', 1), '10318')).toEqual(['94 is 6 below 100, so take away 6 hundreds: 9,700 − 600 = 9,100', 'backwards'])
    expect(blamed(find(7, '103 × 98', 3), '10106')).toEqual(['One is above and one below, so take that away: 10,100 − 6 = 10,094', 'backwards'])
    expect(blamed(find(3, '47²', 1), '2809')?.[1]).toBe('backwards')
    expect(blamed(find(3, '97²', 1), '9709')).toEqual(['97 is 3 below 100, so take away 3 hundreds: 9,700 − 300 = 9,400', 'skipped'])
    expect(blamed(find(4, '39²', 1), '1679')).toBeNull() // added both when both come away: two lines, so neither is named
    expect(blamed(find(6, '47 × 53', 1), '2509')).toEqual(['2,500 − 9 = 2,491', 'backwards'])
    expect(blamed(find(10, '64 × 38', 2), '2688')?.[1]).toBe('backwards')
  })
  it('names the part left out', () => {
    expect(blamed(find(5, '77²', 3), '5920')).toEqual(['5,920 + 9 = 5,929', 'skipped'])
    expect(blamed(find(4, '41²', 1), '1640')).toEqual(['Then 41: 1,640 + 41 = 1,681', 'skipped'])
    expect(blamed(find(8, '43 × 48', 2), '2040')?.[1]).toBe('skipped')
    expect(blamed(find(11, '37 × 42', 1), '259')?.[1]).toBe('skipped')
    expect(blamed(find(15, '42³', 2), '73920')?.[1]).toBe('skipped')
  })
  it('names the other choice of root, and a last digit not swapped, in decimals too', () => {
    expect(blamed(find(16, 'Square root of 1,369', 1), '33')?.[0]).toMatch(/so it’s 37, not 33\.$/)
    expect(blamed(find(17, 'Cube root of 74,088', 1), '48')?.[0]).toMatch(/8 swaps with 2/)
    expect(blamed(find(17, 'Cube root of 74.088', 3), '4.8')?.[0]).toMatch(/8 swaps with 2/)
    expect(blamed(find(17, 'Cube root of 74.088', 3), '42')?.[0]).toMatch(/^Three decimal places/)
  })

  it('blames a step only when leaving it out gives that very answer, and builds on the value before it', { timeout: 60_000 }, () => {
    // The two checks diagnose.test.ts makes, with every slip a line names added to the answers tried.
    const bad: string[] = [], offs: Dec[] = []
    for (let k = -2; k <= 3; k++) for (let d = 1; d <= 9; d++) { const x = dec(k >= 0 ? String(d * 10 ** k) : (d / 10 ** -k).toFixed(-k)); offs.push(x, neg(x)) }
    const shows = (text: string, v: Dec) => [show(v), plain(v)].some((f) => new RegExp(`(?<![\\d.,])${f.replace(/\./g, '\\.')}(?![\\d]|[.,]\\d)`).test(text))
    for (const x of STRAND_D) each(x, 600, (p) => {
      if (p.answer.kind !== 'num' || bad.length > 4) return
      const steps = x.steps(p), ans = num(p), { places } = p.answer
      const chain = steps.flatMap((s, i) => (s.value ? [{ i, v: s.value, scale: s.scale === true }] : []))
      const without = (step: number) => {
        let run = chain[0].v
        for (let k = 1; k < chain.length; k++) {
          if (chain[k].i === step) continue
          run = chain[k].scale ? div(mul(run, chain[k].v), chain[k - 1].v) : add(run, add(chain[k].v, neg(chain[k - 1].v)))
        }
        return run
      }
      const slips = steps.flatMap((s) => (s.slip ? [toDec(s.slip)] : []))
      for (const resp of [...chain.slice(1).flatMap(({ i, v }, k) => [without(i), add(ans, add(chain[k].v, neg(v)))]), ...slips, ...offs.map((o) => add(ans, o))]) {
        const m = firstWrongStep(steps, ans, resp, places)
        if (!m) { if (slips.some((s) => eq(s, resp))) bad.push(`${p.prompt}: ${show(resp)} isn't named`); continue }
        const own = steps[m.step].slip, named = own !== undefined && feq(own, fromDec(resp))
        if (m.kind === 'skipped' && !named && !eq(without(m.step), resp)) bad.push(`${p.prompt} answered ${show(resp)}: ${steps[m.step].text}`)
        if (offs.some((o) => eq(add(ans, o), resp))) {
          const prev = steps.slice(0, m.step).findLast((s) => s.value)
          if (!prev || !shows(steps[m.step].text, prev.value!)) bad.push(`${p.prompt} answered ${show(resp)}: “${steps[m.step].text}” doesn't build on the line before`)
        }
      }
    })
    expect(bad).toEqual([])
    expect(firstWrongStep(t(2).steps(find(2, '41 × 49', 1)), dec(2009), dec(2009))).toBeNull()
    expect(frac(209)).toEqual(t(2).steps(find(2, '41 × 49', 1)).find((s) => s.slip)!.slip)
  })
})

describe('strand D’s pages', () => {
  const items = doc.items as Explanation[]
  it('has one for every trick and for the mixed round, each short and true', () => {
    expect(items.map((e) => e.id)).toEqual([...STRAND_D.map((x) => x.id), 'mm.d19'])
    expect(items.flatMap((e) => lintExplanation(e).map((m) => `${e.id}: ${m}`))).toEqual([])
    expect(items.at(-1)!.examples).toEqual([])
    expect(items.at(-1)!.steps[0]).toMatch(/^This round mixes all the squaring and 2-digit multiplying methods you know/)
  })
  it('shows examples its own generator makes, that need the trick, and never only easy ones', () => {
    for (const x of STRAND_D) {
      const { examples } = items.find((e) => e.id === x.id)!
      expect(examples.length, x.id).toBeGreaterThan(0)
      expect(examples.some((e) => e.tier > 1), x.id).toBe(true)
      for (const e of examples) {
        const p = exampleOf(x, e)
        expect(p.prompt, x.id).toBe(e.prompt)
        expect([p.decoy, x.applies(p)], e.prompt).toEqual([false, true])
        expect(x.steps(p).length, e.prompt).toBeGreaterThan(1)
      }
    }
  })
  it('says when to use each in one plain line, and what its tiers ask', () => {
    for (const x of STRAND_D) {
      expect(x.when.split(/\s+/).length, x.id).toBeLessThanOrEqual(24)
      for (const s of [x.when, ...x.ranges]) { expect(s, x.id).not.toMatch(/\d\s?-\s?\d|[—!]/); expect(s, x.id).toMatch(/^[A-Z0-9]/) }
      for (const s of x.ranges) expect(s, x.id).not.toMatch(/\.$/)
      expect(new Set(x.ranges).size, x.id).toBe(3)
    }
  })
})
