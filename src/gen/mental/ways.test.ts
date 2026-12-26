import { describe, expect, it } from 'vitest'
import { eq, dec, plain, show } from '../dec.ts'
import { evaluateFrac } from '../expr.ts'
import { feq } from '../frac.ts'
import bank from '../../../content/mental/guesses.json'
import { clean, equations } from './explain-lint.ts'
import { closeness, comparison, GUESSES } from './guesses.ts'
import { otherWays, waysToMultiply } from './ways.ts'

describe('other ways to work out a product', () => {
  it('reaches the same answer by every way, in true lines, for every product they cover', () => {
    const counts: number[] = [], used = new Set<string>()
    for (let a = 2; a <= 999; a++) for (let b = 2; b <= Math.min(a, 99); b++) {
      const ways = waysToMultiply(a, b)
      if (!ways.length) continue
      counts.push(ways.length)
      expect(new Set(ways.map((w) => w.tech)).size, `${a} × ${b}`).toBe(ways.length)
      for (const w of ways) {
        used.add(w.tech)
        if (!eq(w.steps.at(-1)!.value!, dec(BigInt(a) * BigInt(b))) || !w.steps.at(-1)!.text.includes(show(dec(a * b)))) throw new Error(`${a} × ${b} by ${w.tech}: ${w.steps.at(-1)!.text}`)
        if (a > 120 && a % 7) continue
        for (const s of w.steps) for (const [l, r] of equations(s.text)) if (!feq(evaluateFrac(clean(l)), evaluateFrac(clean(r)))) throw new Error(`${a} × ${b} by ${w.tech}: ${s.text}`)
      }
    }
    expect(counts.length).toBeGreaterThan(20_000)
    expect([...used].sort()).toEqual(['mm.b10', 'mm.b14', 'mm.b3', 'mm.b4', 'mm.b6', 'mm.b8', 'mm.b9', 'mm.d1', 'mm.d10', 'mm.d11', 'mm.d14', 'mm.d2', 'mm.d5', 'mm.d6', 'mm.d8', 'mm.d9'])
  })
  it('says two numbers are in the same ten only when they are', () => {
    const same = (a: number, b: number) => waysToMultiply(a, b).some((w) => w.tech === 'mm.d8')
    expect([same(13, 21), same(48, 51), same(43, 48)]).toEqual([false, false, true])
  })
  it('leaves out the trick just used and any the learner hasn’t met, and shows three at most', () => {
    const p = { tech: 'mm.d6', expr: '47 × 53', decoy: false }
    expect(otherWays(p, () => true).map((w) => w.tech)).not.toContain('mm.d6')
    expect(otherWays(p, () => true).length).toBeLessThanOrEqual(3)
    expect(otherWays(p, (t) => t === 'mm.d9').map((w) => w.steps.map((s) => s.text))).toEqual([['53 × 40 = 2,120', 'Add 53 × 7: 2,120 + 371 = 2,491']])
    expect(otherWays(p, () => false)).toEqual([])
    expect(otherWays({ tech: 'mm.a1', expr: '4 + 9', decoy: false }, () => true)).toEqual([])
    expect(otherWays({ tech: 'mm.b1', expr: '7 × 8', decoy: false }, () => true)).toEqual([])
  })
})

describe('rough guesses', () => {
  it('has a page behind every figure, and a breakdown that really gets near it', () => {
    expect(GUESSES.length).toBeGreaterThanOrEqual(20)
    expect(new Set(GUESSES.map((g) => g.id)).size).toBe(GUESSES.length)
    expect(bank.checked).toMatch(/^\d{4}-\d\d-\d\d$/)
    for (const g of GUESSES) {
      expect(g.source.url, g.id).toMatch(/^https:\/\//)
      expect(g.source.name.length, g.id).toBeGreaterThan(5)
      const f = evaluateFrac(g.work), est = Number(f.p) / Number(f.q)
      // The breakdown is a good guess itself, well inside 3 times.
      expect(Math.max(est / Number(g.value), Number(g.value) / est), g.id).toBeLessThan(1.4)
      expect(g.ask, g.id).toMatch(/^[A-Z].*[?.]$/)
      expect(g.steps).toHaveLength(3)
      for (const s of g.steps) {
        expect(s.split(' ').length, s).toBeLessThanOrEqual(26)
        expect(s).toMatch(/^[A-Z0-9].*\.$/)
        for (const [l, r] of equations(s)) if (/\d/.test(clean(l)) && /\d/.test(clean(r))) expect(feq(evaluateFrac(clean(l)), evaluateFrac(clean(r))), s).toBe(true)
      }
      // It can be typed on the keypad: nine digits at most.
      expect(plain(dec(g.value)).replace(/\D/g, '').length, g.id).toBeLessThanOrEqual(9)
    }
  })
  it('compares by times, not by difference', () => {
    const g = { ...GUESSES[0], value: '6000' }
    expect(['2000', '18,000', '1999', '18001', '600', '60000', '599', '60001'].map((x) => closeness(g, x))).toEqual(['good', 'good', 'size', 'size', 'size', 'size', 'far', 'far'])
    expect(closeness(g, '0')).toBeNull()
    expect(closeness(g, '')).toBeNull()
    expect(comparison(g, '6100')).toBe('nearly spot on')
    expect(comparison(g, '24000')).toBe('about 4 times too big')
    expect(comparison(g, '1')).toBe('about 6,000 times too small')
  })
})
