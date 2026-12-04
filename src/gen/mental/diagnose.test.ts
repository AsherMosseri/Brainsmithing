import { describe, expect, it } from 'vitest'
import { dec } from '../dec.ts'
import { firstWrongStep } from './diagnose.ts'
import { byId, makeItem } from './index.ts'
import type { Problem } from './types.ts'

const find = (id: string, want: (p: Problem) => boolean) => {
  for (let s = 0; s < 500; s++) { const p = makeItem(byId.get(id)!, s, 2); if (want(p)) return p }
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
})
