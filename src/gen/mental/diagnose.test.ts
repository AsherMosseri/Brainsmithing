import { describe, expect, it } from 'vitest'
import { add, dec, neg, plain, show, type Dec } from '../dec.ts'
import { firstWrongStep } from './diagnose.ts'
import { byId, makeItem, TECHNIQUES } from './index.ts'
import type { Problem, Tier } from './types.ts'

const find = (id: string, want: (p: Problem) => boolean, tier: Tier = 2) => {
  for (let s = 0; s < 5000; s++) { const p = makeItem(byId.get(id)!, s, tier); if (want(p)) return p }
  throw new Error('no item')
}
const value = (p: Problem) => (p.answer.kind === 'num' ? p.answer.value : dec(0))
const diag = (p: Problem, resp: string) => firstWrongStep(byId.get(p.tech)!.steps(p), value(p), dec(resp), p.answer.kind === 'num' ? p.answer.places : 0)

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

  it('only blames a step that builds on the one before it, in every technique', () => {
    // A blamed step must carry on from the previous running value, so
    // "leaving it out" really gives the learner's answer. Its line shows that value.
    const offs: Dec[] = []
    for (let k = -2; k <= 3; k++) for (let d = 1; d <= 9; d++) { const x = dec(k >= 0 ? String(d * 10 ** k) : (d / 10 ** -k).toFixed(-k)); offs.push(x, neg(x)) }
    const shows = (text: string, v: Dec) => [...new Set([show(v), show(v, 2), plain(v), plain(v, 2)])]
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
