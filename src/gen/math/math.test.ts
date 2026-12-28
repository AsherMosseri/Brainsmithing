import { describe, expect, it } from 'vitest'
import map from '../../../data/math/skills.json'
import { askedAs } from '../../diagram/say.ts'
import { feq, frac, parseMixed, plainFrac, plainMixed, showMixed } from '../frac.ts'
import { hasMath } from './alg/expr.ts'
import { sameAnswer } from './alg/judge.ts'
import { valueOf } from './build.ts'
import { CHECKERS } from './check/index.ts'
import { falseNumbers } from './check/lines.ts'
import { calc, missing } from './check/read.ts'
import { answerOf } from '../../subjects/items.ts'
import { GENERATORS, makeMath, MATH_SKILLS, mathById } from './index.ts'
import { hasBrackets, neg, op, pow, value, working, write } from './ops.ts'
import { falseEquations, verify } from './verify.ts'
import './stories/load-now.ts'
import type { Problem, Tier } from './types.ts'

const TIERS: Tier[] = [1, 2, 3]
const shown = (p: Problem) => answerOf(p.answer)

describe('math generators and the skill map', () => {
  it('has a generator and a checker for every enabled skill, and none for the rest', () => {
    const enabled = map.skills.filter((s) => s.enabled).map((s) => s.id)
    expect(GENERATORS.map((g) => g.id)).toEqual(enabled)
    expect(MATH_SKILLS.map((s) => s.id)).toEqual(enabled)
    expect(Object.keys(CHECKERS).sort()).toEqual([...enabled].sort())
    expect(new Set(enabled).size).toBe(enabled.length)
  })
  // A pattern to fold is asked about in the same words each time, and its picture is the problem.
  it('has 30 different problems or more in each skill that\'s written by hand', () => {
    for (const s of map.skills) if (s.enabled && s.tag === 'H') expect(new Set(TIERS.flatMap((tier) => Array.from({ length: 60 }, (_, seed) => askedAs(makeMath(mathById.get(s.id)!, seed, tier))))).size, s.id).toBeGreaterThanOrEqual(30)
  })
  it('says what each skill is for and how it works, plainly and briefly', () => {
    for (const g of GENERATORS) {
      for (const text of [g.when, g.idea]) {
        // A factorial is the one use for "!".
        expect(text.replace(/(?<=\d)!/g, ''), g.id).not.toMatch(/!|—|\b(simply|obviously|of course|brackets?|just simply|easy|easily|he|his|him)\b/i)
        expect(text, g.id).toMatch(/^[A-Z√0-9`].*[.?]$/)
        expect(hasMath(text) ? falseNumbers(text) : falseEquations(text), g.id).toEqual([])
      }
      expect(g.idea.split(/\s+/).length, g.id).toBeLessThanOrEqual(65)
      expect(g.idea.split(/\s+/).length, g.id).toBeGreaterThan(15)
      expect(g.when.split(/\s+/).length, g.id).toBeLessThanOrEqual(20)
      expect([...g.softTime], g.id).toEqual([...g.softTime].sort((a, b) => a - b))
    }
  })
})

// Ten thousand seeds per tier for each skill are in seeds/, split so they run side by side.
describe('every math problem', () => {
  it('is the same every time for a fixed seed, and stays so unless the version is bumped', () => {
    const snap: Record<string, string[]> = {}
    for (const g of GENERATORS) {
      snap[`${g.id}@${g.v}`] = TIERS.flatMap((tier) => [0, 1].map((seed) => { const p = makeMath(g, seed, tier); return `${askedAs(p)} = ${shown(p)}` }))
      for (const tier of TIERS) expect(makeMath(g, 123, tier)).toEqual(makeMath(g, 123, tier))
    }
    expect(snap).toMatchSnapshot()
  })

  it('gets harder by tier, and has enough different problems not to repeat in a session', { timeout: 60_000 }, () => {
    for (const g of GENERATORS) {
      const b = TIERS.map((t) => makeMath(g, 1, t).b)
      expect(b[0] < b[1] && b[1] < b[2], g.id).toBe(true)
      for (const tier of TIERS) {
        const prompts = new Set(Array.from({ length: 400 }, (_, s) => askedAs(makeMath(g, s, tier))))
        expect(prompts.size, `${g.id} T${tier}`).toBeGreaterThanOrEqual(20)
      }
    }
  })

  it('can be rebuilt from JSON: the params survive storage, and give the same steps', { timeout: 60_000 }, () => {
    for (const g of GENERATORS) for (const tier of TIERS) for (let seed = 0; seed < 30; seed++) {
      const p = makeMath(g, seed, tier), again = { ...p, params: JSON.parse(JSON.stringify(p.params)) as Problem['params'] }
      expect(g.steps(again)).toEqual(g.steps(p))
    }
  })

  it('asks for a number, not a yes or no, a tap or a choice, at the standard tier (a check needs answers a guess won’t get)', { timeout: 60_000 }, () => {
    for (const g of GENERATORS) for (let seed = 0; seed < 500; seed++) expect(['yesno', 'spot', 'choice'], g.id).not.toContain(makeMath(g, seed, 2).answer.kind)
  })
})

describe('named mistakes', () => {
  it('recognizes one for most problems in nearly every skill, never the right answer', { timeout: 60_000 }, () => {
    const without: string[] = []
    for (const g of GENERATORS) {
      let some = 0, all = 0
      for (const tier of TIERS) for (let seed = 0; seed < 200; seed++) {
        const p = makeMath(g, seed, tier), v = valueOf(p), typed = p.answer
        if (typed.kind === 'math') {
          all++
          const others = (g.mistakes?.(p) ?? []).filter((x) => !sameAnswer(typed, typed.text, x.text))
          if (others.length) some++
          for (const x of others) expect(x.note, g.id).toMatch(/^[A-Z0-9√`].*\.$/)
        }
        if (!v) continue
        all++
        const wrong = (g.slips?.(p) ?? []).filter((x) => !feq(x.value, v))
        if (wrong.length) some++
        for (const x of wrong) expect(x.note, g.id).toMatch(/^[A-Z0-9√`].*[.0-9]$/)
      }
      if (some / all < 0.3) without.push(g.id)
    }
    expect(without).toEqual([])
  })
  const slipFor = (id: string, wrong: (p: Problem) => boolean, tier: Tier = 2) => {
    for (let seed = 0; seed < 2000; seed++) { const p = makeMath(mathById.get(id)!, seed, tier); if (wrong(p)) return { p, slips: mathById.get(id)!.slips!(p) } }
    throw new Error('no such problem')
  }
  it('knows adding straight across', () => {
    const { p, slips } = slipFor('ma.s2.07', (x) => x.params.op === '+')
    const [a, b, c, e] = ['a', 'b', 'c', 'd'].map((k) => Number(p.params[k]))
    expect(slips.find((s) => feq(s.value, frac(a + c, b + e)))?.note).toMatch(/straight across/)
  })
  it('knows a double negative read as one', () => {
    const { p, slips } = slipFor('ma.s4.02', (x) => x.params.o === '−' && Number(x.params.b) < 0)
    expect(slips.find((s) => feq(s.value, frac(Number(p.params.a) + Number(p.params.b))))?.note).toMatch(/Two minus signs/)
  })
  it('knows working from left to right', () => {
    const { p, slips } = slipFor('ma.s1.08', (x) => /^\d+ \+ \d+ × \d+$/.test(x.prompt), 1)
    const [a, b, c] = p.prompt.match(/\d+/g)!.map(Number)
    expect(slips.find((s) => feq(s.value, frac((a + b) * c)))?.note).toMatch(/left to right/)
  })
})

describe('mixed numbers', () => {
  it('writes and reads them, and says when the fraction part isn’t in form', () => {
    expect(plainMixed(frac(11, 4))).toBe('2 3/4')
    expect(plainMixed(frac(-11, 4))).toBe('-2 3/4')
    expect(showMixed(frac(-4931, 4))).toBe('−1,232\u00a03/4')
    expect(plainMixed(frac(3, 4))).toBe('3/4')
    expect(plainMixed(frac(8, 4))).toBe('2')
    expect(parseMixed('2 3/4')).toEqual({ value: frac(11, 4), proper: true, lowest: true })
    expect(parseMixed('−2 6/8')).toEqual({ value: frac(-11, 4), proper: true, lowest: false })
    expect(parseMixed('1 7/4')).toEqual({ value: frac(11, 4), proper: false, lowest: true })
    for (const bad of ['3/4', '2', '2 3', '2 3/', '2 3/0', '', '2.5 1/2']) expect(parseMixed(bad), bad).toBeNull()
  })
})

describe('order of operations', () => {
  it('writes brackets only where they matter, and works in the right order', () => {
    const t = op(op(48, '÷', op(2, '+', 6)), '×', 3)
    expect(write(t)).toBe('48 ÷ (2 + 6) × 3')
    expect(working(t)).toEqual(['48 ÷ (2 + 6) × 3 = 48 ÷ 8 × 3', '48 ÷ 8 × 3 = 6 × 3', '6 × 3 = 18'])
    expect(write(op(20, '−', op(5, '−', 2)))).toBe('20 − (5 − 2)')
    expect(write(op(op(20, '−', 5), '−', 2))).toBe('20 − 5 − 2')
    expect(write(op(3, '−', -4))).toBe('3 − (−4)')
    expect(hasBrackets(op(3, '−', -4))).toBe(false)
  })
  it('keeps −3² and (−3)² apart', () => {
    expect(write(neg(pow(3)))).toBe('−3²')
    expect(value(neg(pow(3)))).toBe(-9)
    expect(write(pow(-3))).toBe('(−3)²')
    expect(value(pow(-3))).toBe(9)
    expect(working(op(neg(pow(3)), '+', 10))).toEqual(['−3² + 10 = −9 + 10', '−9 + 10 = 1'])
    expect(plainFrac(calc('−3² + 10'))).toBe('1')
    expect(plainFrac(calc('(−3)² + (2 − 6)²'))).toBe('25')
  })
})

describe('a system of two inequalities', () => {
  it('has its shaded part in plain sight, and not off in a corner of the grid', () => {
    const g = mathById.get('ma.s9.06')!
    for (const tier of [2, 3] as const) for (let seed = 0; seed < 300; seed++) {
      const { params: v } = makeMath(g, seed, tier); if (v.kind !== 'other' && v.kind !== 'pick') continue
      const line = (i: 1 | 2) => (x: number) => Number(v[`p${i}`]) * x / Number(v[`q${i}`]) + Number(v[`b${i}`]), is = (i: 1 | 2, x: number, y: number) => (/[>≥]/.test(String(v[`o${i}`])) ? y > line(i)(x) : y < line(i)(x))
      let inside = 0; for (let x = -4.95; x < 5; x += 0.1) for (let y = -4.95; y < 5; y += 0.1) if (is(1, x, y) && is(2, x, y)) inside++
      expect(inside / 100, `tier ${tier}, seed ${seed}, in squares`).toBeGreaterThan(5)
    }
  })
})
describe('the check itself', () => {
  it('finds a missing number on either side, on the top or the bottom', () => {
    for (const [eq, x] of [['? × 8 = 56', 7], ['3/4 = ?/20', 15], ['3/4 = 15/?', 20], ['6 × (40 − 3) = 240 − ?', 18], ['−4 × (8 − 3) = −32 + ?', 12]] as const) expect(plainFrac(missing(eq)), eq).toBe(String(x))
  })
  it('catches a wrong answer, a false line, an answer that can’t be typed and a prompt that doesn’t name its form', () => {
    const g = mathById.get('ma.s2.07')!, p = makeMath(g, 1, 2), ok = CHECKERS[g.id]
    expect(verify(g, p, ok)).toEqual([])
    expect(verify(g, { ...p, answer: { kind: 'frac', value: frac(1, 97) } }, ok).join()).toMatch(/but the prompt gives/)
    expect(verify({ ...g, steps: (x) => [{ text: '2 + 2 = 5' }, ...g.steps(x)] }, p, ok).join()).toMatch(/a false line/)
    expect(verify(g, { ...p, prompt: p.prompt.split(',')[0] }, calc).join()).toMatch(/doesn’t ask for a fraction/)
    expect(verify(g, { ...p, answer: { kind: 'frac', value: frac(123457, 123458) } }, () => frac(123457, 123458)).join()).toMatch(/too long to type/)
    expect(verify(g, p, undefined).join()).toMatch(/no checker/)
    expect(falseEquations('So 1/2 + 1/3 = 2/5.')).toHaveLength(1)
    expect(falseEquations('So 2 3/4 = 11/4, and 3² = 9.')).toEqual([])
    expect(falseEquations('So 2 3/4 = 12/4.')).toHaveLength(1)
  })
})
