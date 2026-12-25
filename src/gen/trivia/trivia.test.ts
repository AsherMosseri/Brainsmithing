import { describe, expect, it } from 'vitest'
import { FACT_COUNT, SET_SIZE } from '../../subjects/trivia/catalog.ts'
import { TOPICS } from './bank/facts.ts'
import { verifyFact } from './check/verify.ts'
import './load-now.ts'
import { allFacts, factVersion, makeFact, whyFact } from './trivia.ts'

const bare = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

describe('the facts', () => {
  it('are as many as the planner thinks, spread over every topic, none twice', () => {
    const all = allFacts()
    expect(all).toHaveLength(FACT_COUNT)
    expect(all.length).toBeGreaterThanOrEqual(360)
    expect(new Set(all.map((f) => f.id)).size).toBe(all.length)
    expect(new Set(all.map((f) => bare(f.ask))).size).toBe(all.length)
    expect(new Set(all.map((f) => bare(f.why))).size).toBe(all.length)
    for (const t of Object.keys(TOPICS)) expect(all.filter((f) => f.topic === t).length, t).toBeGreaterThanOrEqual(15)
  })
  it('pass the check written apart from them', () => {
    expect(allFacts().flatMap(verifyFact)).toEqual([])
  })
  it('come in an order that mixes topics: no more than two alike in any six', () => {
    const topics = allFacts().map((f) => f.topic)
    for (let i = 0; i + SET_SIZE <= topics.length; i++) {
      const six = topics.slice(i, i + SET_SIZE)
      expect(Math.max(...six.map((t) => six.filter((x) => x === t).length)), `${i}: ${six.join(' ')}`).toBeLessThanOrEqual(2)
    }
  })
  it('have the right choice in every place about as often, and not the longest much more than chance', () => {
    const at = [0, 0, 0, 0]
    let longest = 0, shortest = 0, n = 0
    for (const f of allFacts()) for (const seed of [1, 2, 3]) {
      const o = makeFact(f.id, seed).answer.options, k = o.findIndex((x) => x.text === f.right)
      if (o.length !== 4) continue
      at[k]++; n++
      if (o.every((x, i) => i === k || x.text.length < f.right.length)) longest++
      if (o.every((x, i) => i === k || x.text.length > f.right.length)) shortest++
    }
    for (const x of at) expect(x / n).toBeGreaterThan(0.2)
    expect(longest / n).toBeLessThan(0.3)
    expect(shortest / n).toBeLessThan(0.3)
  })
  it('stay the same question for the same id, unless the version is bumped', () => {
    const snap: Record<string, string> = {}
    for (const f of allFacts()) {
      let h = 2166136261
      const p = makeFact(f.id, 7)
      for (const c of JSON.stringify([p.prompt, p.answer.text, p.answer.options.map((o) => o.text), whyFact(f.id)])) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0
      snap[`${f.id}@${factVersion(f.id)}`] = h.toString(16)
    }
    expect(snap).toMatchSnapshot()
  })
})
