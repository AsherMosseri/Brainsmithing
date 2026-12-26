// The skills whose lessons show a worked example of each kind of problem:
// their lists of kinds are true, every kind has enough problems, and what
// their pictures, choices and stories say is fair.

import { describe, expect, it } from 'vitest'
import type { Diagram } from '../../diagram/types.ts'
import { askedAs, say } from '../../diagram/say.ts'
import { NO_SOLUTION } from './alg/expr.ts'
import { CHECKERS } from './check/index.ts'
import { GENERATORS, makeMath, mathById } from './index.ts'
import { storyParts } from './story.ts'
import { FRAMES } from './stories/index.ts'
import './stories/load-now.ts'
import type { Problem, Tier } from './types.ts'
import { drawnAs, verify as verifyWith } from './verify.ts'

const TIERS: Tier[] = [1, 2, 3]
const verify = (p: Problem, opts = {}) => verifyWith(mathById.get(p.tech)!, p, CHECKERS[p.tech], opts)
const KINDS = GENERATORS.filter((g) => g.kinds)
const MADE = new Map<string, Problem[]>()
/** A tier's first problems, made once. */
const many = (id: string, tier: Tier, n = 400): Problem[] => {
  const key = `${id} ${tier}`, had = MADE.get(key) ?? []
  for (let seed = had.length; seed < n; seed++) had.push(makeMath(mathById.get(id)!, seed, tier))
  MADE.set(key, had)
  return had.slice(0, n)
}

describe('kinds of problem', () => {
  it('are named at the tier each one starts, with none missing and none that never comes', { timeout: 60_000 }, () => {
    expect(KINDS.length).toBe(144)
    for (const g of KINDS) {
      const met = new Set<string>()
      for (const tier of TIERS) {
        const here = new Map<string, Set<string>>()
        for (const p of many(g.id, tier)) { const k = g.kindOf!(p); here.set(k, (here.get(k) ?? new Set()).add(askedAs(p))) }
        const fresh = [...here.keys()].filter((k) => !met.has(k)).sort()
        expect(fresh, `${g.id} T${tier}`).toEqual([...g.kinds![tier - 1]].sort())
        // An example, and then a problem like it, with some to spare.
        for (const [k, asks] of here) expect(asks.size, `${g.id} T${tier} ${k}`).toBeGreaterThanOrEqual(6)
        fresh.forEach((k) => met.add(k))
      }
      expect(g.kinds![0].length, g.id).toBeGreaterThan(0)
    }
  })
  it('of stories have two situations at least at the tier they start', { timeout: 60_000 }, () => {
    for (const g of KINDS) for (const tier of TIERS) for (const k of g.kinds![tier - 1]) {
      const frames = new Set(many(g.id, tier).filter((p) => g.kindOf!(p) === k).map((p) => p.params.frame))
      if (![...frames].includes(undefined as never)) expect(frames.size, `${g.id} ${k}`).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('a pick from four graphs', () => {
  const pick = many('ma.s9.01', 3).find((p) => p.answer.kind === 'choice')!
  /** The same problem with one wrong graph drawn as another is. */
  const repeated = (p: Problem, change: (d: Diagram) => Diagram): Problem => {
    if (p.answer.kind !== 'choice') throw new Error('not a choice')
    const a = p.answer, [one, two] = a.options.filter((o) => o.text !== a.text)
    return { ...p, answer: { ...a, options: a.options.map((o) => (o === two ? { ...o, graph: change(one.graph!) } : o)) } }
  }
  const turned = (d: Diagram): Diagram => (d.kind === 'grid' ? { ...d, lines: [...d.lines!].reverse() } : d)
  const SAME = 'two choices draw the same picture'
  it('has no two that draw the same picture, even the same two lines in another order', () => {
    expect(verify(pick).filter((m) => m.includes(SAME))).toEqual([])
    const twice = repeated(pick, turned)
    expect(verify(twice).some((m) => m.includes(SAME))).toBe(true)
    expect(verify(twice, { steps: false }).some((m) => m.includes(SAME))).toBe(true)
  })
  it('goes by the drawing: a line given by two other points on it is the same line', () => {
    const line = (a: [number, number], b: [number, number]): Diagram => ({ kind: 'grid', x: [-5, 5], y: [-5, 5], lines: [{ a, b }] })
    expect(drawnAs(line([0, 1], [1, 2]))).toBe(drawnAs(line([2, 3], [-1, 0])))
    expect(drawnAs(line([0, 1], [1, 2]))).not.toBe(drawnAs(line([0, 1], [1, 0])))
  })
})

describe('a drawn system in words', () => {
  it('gives each line by its points, the shared one among them, and never says where they cross', () => {
    let crossing = 0
    for (const [id, tier] of [['ma.s9.01', 1], ['ma.s9.01', 2]] as const) for (const p of many(id, tier)) {
      const words = say(p.diagram!)
      expect(words.replace('1 across', '')).not.toMatch(/\bcross|\bmeet|\bnever\b/i)
      if (p.answer.kind === 'math' && p.answer.text === NO_SOLUTION) continue
      const [a, b] = [...words.matchAll(/Line [AB] goes through these grid points: ([^.]+)\./g)].map((m) => m[1].split('; '))
      expect(a.filter((x) => b.includes(x)), words).toHaveLength(1)
      // One more than two, so neither list ends up being only the answer and one other.
      expect(Math.min(a.length, b.length)).toBeGreaterThanOrEqual(2)
      crossing++
    }
    expect(crossing).toBeGreaterThan(400)
  })
})

describe('what a question says about its answer', () => {
  const asks = (id: string) => TIERS.flatMap((t) => many(id, t)).filter((p) => p.answer.kind === 'math')
  it('names every answer in words it could have, whether or not this one has it', () => {
    for (const p of asks('ma.s9.04')) if (!p.prompt.startsWith('For what')) expect(p.prompt).toMatch(/no solution, or every point on the line\.$/)
    for (const id of ['ma.s9.01', 'ma.s9.08']) for (const p of asks(id)) expect(p.prompt).toMatch(/or say no solution\.$/)
    for (const p of asks('ma.s8.04')) if (/^What is the slope/.test(p.prompt)) expect(p.prompt).toMatch(/If it has none, say undefined\.$/)
  })
  it('asks for no fractions, not for whole numbers, which leave negatives in doubt', () => {
    for (const p of asks('ma.s8.07')) { expect(p.prompt).not.toMatch(/whole number/); if (/standard form/.test(p.prompt)) expect(p.prompt).toMatch(/with no fractions\.$/) }
  })
})

describe('stories that could happen', () => {
  const told = new Map(KINDS.filter((g) => FRAMES[g.id]).flatMap((g) => TIERS.flatMap((t) => many(g.id, t, 600))).filter((p) => storyParts(p)).map((p) => [p.prompt, p]))
  /** The numbers in every story these words match. */
  const nums = (like: RegExp) => { const all = [...told.keys()].map((x) => like.exec(x.replace(/(\d),(\d{3})/g, '$1$2'))).filter((m) => m !== null).map((m) => m.slice(1).map(Number)); expect(all.length, String(like)).toBeGreaterThan(5); return all }
  it('never start a sentence with a digit', () => { for (const x of told.keys()) expect(x).not.toMatch(/(^|[.?] )\d/) })
  it('say what to work with after everything the story tells, and start by naming the number that isn’t needed', () => {
    let spare = 0
    for (const [x, p] of told) if (/^ma\.s(17\.17|20)/.test(p.tech)) {
      expect(x).not.toMatch(/Use (?:sin|a calculator|3\.14)[^?]*?(?:°\. |[a-zπ]\. )(?!Round|Use)[A-Z][^?]*\. (?=[A-Z][^?.]*\?)/)
      const first = /^You don’t need (?:the (\d[\d,]*) |the )/.exec(mathById.get(p.tech)!.steps(p)[0].text)
      if (first) { spare++; if (first[1]) expect(x).toContain(first[1]) }
    }
    expect(spare).toBeGreaterThan(20)
  })
  it('have people walk at a walking pace', () => {
    for (const [miles, minutes] of nums(/walks (\d+) more miles\. The walk takes (\d+) minutes/)) { expect(minutes / miles).toBeGreaterThanOrEqual(15); expect(minutes / miles).toBeLessThanOrEqual(30) }
  })
  it('have a school concert’s adults be a fair part of the crowd, not three among seventy', () => {
    for (const [n, p, q, all] of nums(/^A school concert sells (\d+) tickets\. Adults pay \$(\d+) and students pay \$(\d+), and the tickets bring in \$(\d+)\./)) {
      const adults = (all - q * n) / (p - q) / n
      expect(adults).toBeGreaterThanOrEqual(0.2)
      expect(adults).toBeLessThanOrEqual(0.6)
    }
  })
})
