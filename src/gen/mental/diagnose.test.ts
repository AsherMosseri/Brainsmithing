import { describe, expect, it } from 'vitest'
import { add, dec, div, eq, mul, neg, plain, show, type Dec } from '../dec.ts'
import { feq, fmul, frac, parseFraction, type Frac } from '../frac.ts'
import { firstWrongStep, wrongFractionStep } from './diagnose.ts'
import { byId, makeItem, TECHNIQUES } from './index.ts'
import './load-now.ts'
import type { Problem, Tier } from './types.ts'

const find = (id: string, want: (p: Problem) => boolean, tier: Tier = 2) => {
  for (let s = 0; s < 5000; s++) { const p = makeItem(byId.get(id)!, s, tier); if (want(p)) return p }
  throw new Error('no item')
}
const value = (p: Problem) => (p.answer.kind === 'num' ? p.answer.value : dec(0))
const diag = (p: Problem, resp: string) => firstWrongStep(byId.get(p.tech)!.steps(p), value(p), dec(resp), p.answer.kind === 'num' ? p.answer.places : 0)

const fdiag = (p: Problem, resp: Frac) => wrongFractionStep(byId.get(p.tech)!.steps(p), resp)

describe('first wrong step', () => {
  it('spots a take-back done the wrong way, and a forgotten one', () => {
    const p = find('mm.a6', (q) => byId.get('mm.a6')!.steps(q).length === 2)
    const steps = byId.get('mm.a6')!.steps(p)
    const back = Number(steps[0].value!.n) - Number(value(p).n) // how much was taken back
    expect(diag(p, String(Number(value(p).n) + 2 * back))).toEqual({ step: 1, kind: 'backwards' })
    expect(diag(p, String(Number(value(p).n) + back))).toEqual({ step: 1, kind: 'skipped' })
  })

  it('spots the ones added the wrong way in left-to-right addition', () => {
    const p = makeItem(byId.get('mm.a4')!, 3, 1)
    const [a, b] = [Number(p.params.a), Number(p.params.b)]
    expect(diag(p, String(a + b - 2 * (b % 10)))).toEqual({ step: 1, kind: 'backwards' })
  })

  it('stays quiet when it can’t tell', () => {
    const p = makeItem(byId.get('mm.a4')!, 3, 2)
    const ans = Number(value(p).n)
    expect(diag(p, String(ans - 10))).toBeNull() // a dropped carry
    expect(diag(p, String(ans + 1))).toBeNull()
    expect(diag(p, String(ans))).toBeNull()
  })

  it('stays quiet when a backwards step and a dropped carry look the same', () => {
    const p = find('mm.a4', (q) => Number(q.params.b) % 10 === 5)
    expect(diag(p, String(Number(value(p).n) - 10))).toBeNull()
  })

  it('reads cents: a take-back of 0.05 done backwards is off by 0.1, which stays unmarked', () => {
    const p = find('mm.a12', (q) => q.prompt.includes('.95') && q.prompt.includes('−'))
    const ans = value(p)
    const off = (x: string) => diag(p, (Number(ans.n) / 10 ** ans.s + Number(x)).toFixed(2))
    expect(off('-0.1')).toBeNull()
    expect(off('-0.05')).toEqual({ step: 1, kind: 'skipped' })
  })

  it('never blames a pair sum or one place of a double: they are parts, not a running total', () => {
    const list = find('mm.a11', (q) => q.prompt === '69 + 65 + 95 + 51') // pairs 69 + 51 = 120 and 65 + 95 = 160
    expect(diag(list, '240')).toBeNull()
    expect(diag(list, '200')).toBeNull()
    const dbl = find('mm.a3', (q) => q.prompt === 'Double 17', 1) // Double 10 = 20, Double 7 = 14, 20 + 14 = 34
    expect(diag(dbl, '40')).toBeNull()
  })

  it('spots a forgotten sign, but never calls a sign step backwards', () => {
    const a13 = (prompt: string) => find('mm.a13', (q) => q.prompt === prompt, 1)
    expect(diag(a13('7 − 8'), '1')).toEqual({ step: 1, kind: 'skipped' }) // the size without its sign
    expect(diag(a13('7 − 8'), '3')).toBeNull()
    expect(diag(a13('−8 + 5'), '3')).toEqual({ step: 1, kind: 'skipped' })
    expect(diag(a13('−9 + 4'), '15')).toBeNull()
    expect(diag(a13('−9 − 4'), '13')).toEqual({ step: 1, kind: 'skipped' })
    expect(diag(a13('−9 − 4'), '39')).toBeNull()
  })

  it('spots one doubling or halving left out, and never calls it backwards', () => {
    const eight = find('mm.b4', (q) => q.params.m === 8)
    const n = Number(eight.params.n)
    expect(diag(eight, String(4 * n))).toEqual({ step: 2, kind: 'skipped' }) // doubled twice, not three times
    // 6n is off by exactly the second doubling, but leaving that out gives 4n, so 6n says nothing.
    expect(diag(eight, String(6 * n))).toBeNull()
    const five = find('mm.b3', () => true)
    const k = Number(five.params.n)
    expect(diag(five, String(10 * k))).toEqual({ step: 1, kind: 'skipped' }) // ten times, never halved
    expect(diag(five, String(15 * k))).toBeNull() // the half added on: not this step gone the wrong way
  })

  it('spots a take-back left out or added on when multiplying by 9', () => {
    const p = find('mm.b5', (q) => q.params.m === 9 && q.params.n !== 50), n = Number(p.params.n)
    expect(diag(p, String(10 * n))).toEqual({ step: 1, kind: 'skipped' })
    expect(diag(p, String(11 * n))).toEqual({ step: 1, kind: 'backwards' })
  })

  it('spots one halving left out when dividing by 8, and a percent’s extra never added on', () => {
    const eight = find('mm.c4', (q) => q.params.d === 8), n = Number(eight.params.n)
    expect(diag(eight, String(n / 4))).toEqual({ step: 2, kind: 'skipped' })
    const plus = find('mm.c20', (q) => q.params.p === 15 && q.params.n === 60)
    const last = byId.get('mm.c20')!.steps(plus).length - 1
    expect(plus.answer.kind === 'num' && plain(plus.answer.value)).toBe('69')
    expect(diag(plus, '9')).toEqual({ step: last, kind: 'skipped' }) // the 15%, not the total
  })

  it('spots the wholes forgotten after a repeating decimal, and three quarters stopped at one', () => {
    const p = find('mm.c10', (q) => Number(q.params.a) > 11 && Number(q.params.a) % 11 !== 10)
    const whole = dec(Math.floor(Number(p.params.a) / 11))
    expect(diag(p, plain(add(value(p), neg(whole))))?.kind).toBe('skipped')
    const q = find('mm.c18', (x) => x.params.n === 75, 3)
    expect(diag(q, plain(div(value(q), dec(3))))).toEqual({ step: 2, kind: 'skipped' })
  })

  it('spots a division of fractions done without the flip', () => {
    const p = find('mm.c14', (q) => q.params.b !== q.params.d), [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => Number(p.params[k]))
    expect(fdiag(p, fmul(frac(a, b), frac(c, d)))).toEqual({ step: 0, kind: 'skipped' })
    expect(fdiag(p, frac(b * c, a * d))).toBeNull() // the first one flipped instead
  })

  it('spots tops and bottoms added straight across, typed simplified or not', () => {
    const p = find('mm.c11', (q) => q.prompt.startsWith('1/6 + 3/8 '), 3)
    expect(fdiag(p, parseFraction('4/14')!.value)).toEqual({ step: 0, kind: 'skipped' })
    expect(fdiag(p, parseFraction('2/7')!.value)).toEqual({ step: 0, kind: 'skipped' })
    expect(fdiag(p, parseFraction('5/24')!.value)).toBeNull()
  })

  it('never lets a fraction’s slip be its own answer, and names at most one line per item', () => {
    for (const t of TECHNIQUES.filter((x) => x.strand === 'C')) for (const tier of [1, 2, 3] as const) for (let s = 0; s < 500; s++) {
      const p = makeItem(t, s, tier), { answer } = p
      if (answer.kind !== 'frac') continue
      const slips = t.steps(p).filter((x) => x.slip)
      expect(slips.length, p.prompt).toBeLessThanOrEqual(1)
      expect(slips.some((x) => feq(x.slip!, answer.value)), p.prompt).toBe(false)
    }
  })

  it('blames a step only when working on without it, later lines included, gives that very answer', () => {
    // Replays each item's steps with one left out: a later sum adds its own amount, a later scaling multiplies what it was given.
    const bad: string[] = []
    for (const t of TECHNIQUES.filter((x) => x.strand !== 'A')) for (const tier of [1, 2, 3] as const) for (const decoy of [false, true]) {
      if (decoy && !t.decoy) continue
      for (let s = 0; s < 150 && bad.length < 5; s++) {
        const p = makeItem(t, s, tier, decoy), steps = t.steps(p), ans = value(p)
        if (p.answer.kind !== 'num') continue
        const chain = steps.flatMap((x, i) => (x.value ? [{ i, v: x.value, scale: x.scale === true }] : []))
        const without = (step: number) => {
          let run = chain[0].v
          for (let k = 1; k < chain.length; k++) {
            if (chain[k].i === step) continue
            const [from, to] = [chain[k - 1].v, chain[k].v]
            run = chain[k].scale ? div(mul(run, to), from) : add(run, add(to, neg(from)))
          }
          return run
        }
        const resps = chain.slice(1).flatMap(({ i, v }, k) => [without(i), add(ans, add(chain[k].v, neg(v)))])
        for (const resp of resps) {
          const m = firstWrongStep(steps, ans, resp)
          if (m?.kind === 'skipped' && !eq(without(m.step), resp)) bad.push(`${t.id} T${tier} "${p.prompt}" answered ${show(resp)}: blamed "${steps[m.step].text}"`)
        }
      }
    }
    expect(bad).toEqual([])
  })

  it('only blames a step that builds on the one before it, in every technique', { timeout: 60_000 }, () => {
    // A blamed step must carry on from the previous running value, so
    // "leaving it out" really gives the learner's answer. Its line shows that value.
    const offs: Dec[] = []
    for (let k = -2; k <= 3; k++) for (let d = 1; d <= 9; d++) { const x = dec(k >= 0 ? String(d * 10 ** k) : (d / 10 ** -k).toFixed(-k)); offs.push(x, neg(x)) }
    const shows = (text: string, v: Dec) => [...new Set([undefined, 2, 4].filter((k) => k === undefined || k >= v.s).flatMap((k) => [show(v, k), plain(v, k)]))]
      .some((f) => new RegExp(`(?<![\\d.,])${f.replace(/[.$]/g, '\\$&')}(?![\\d]|[.,]\\d)`).test(text))
    const bad: string[] = []
    for (const t of TECHNIQUES) for (const tier of [1, 2, 3] as const) for (const decoy of [false, true]) {
      if (decoy && !t.decoy) continue
      for (let s = 0; s < 150 && bad.length < 5; s++) {
        const p = makeItem(t, s, tier, decoy)
        if (p.answer.kind !== 'num') continue
        const steps = t.steps(p)
        for (const o of offs) {
          const m = firstWrongStep(steps, p.answer.value, add(p.answer.value, o), p.answer.places)
          if (!m) continue
          let j = m.step - 1
          while (j >= 0 && !steps[j].value) j--
          if (j < 0 || !shows(steps[m.step].text, steps[j].value!)) bad.push(`${t.id} T${tier}${decoy ? ' decoy' : ''} "${p.prompt}" answered ${show(add(p.answer.value, o))}: ${m.kind} at "${steps[m.step].text}"`)
        }
      }
    }
    expect(bad).toEqual([])
  })
})
