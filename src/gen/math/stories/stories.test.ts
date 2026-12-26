// What every story frame has to be, beyond the checks each math problem gets
// (math.test.ts): enough of them, one reading each, plain words, and nothing
// this app shouldn't put in front of a learner.

import { describe, expect, it } from 'vitest'
import map from '../../../../data/math/skills.json'
import { rng } from '../../../engine/rng.ts'
import { feq } from '../../frac.ts'
import { plainText } from '../alg/expr.ts'
import { sameAnswer } from '../alg/judge.ts'
import { valueOf } from '../build.ts'
import { STORIES } from '../check/story.ts'
import { makeMath, mathById } from '../index.ts'
import { frameKey, framesOf, STORY_MAX, storyParts } from '../story.ts'
import type { Problem, Tier } from '../types.ts'
import { FRAMES } from './index.ts'
import './load-now.ts'

const TIERS: Tier[] = [1, 2, 3]
const IDS = Object.keys(FRAMES)
/** Frames needed at a tier, so no session can run out of new ones: a lesson that never gets past a tier asks 15 there at most. */
const PER_TIER = 15

/** `n` problems a frame, at each of its tiers. */
function each(n: number, f: (p: Problem, key: string, tier: Tier) => void) {
  for (const id of IDS) for (const tier of TIERS) {
    const left = new Map(framesOf(id).filter((x) => x.tiers.includes(tier)).map((x) => [x.key, n]))
    for (let seed = 50_000; left.size; seed++) {
      const p = makeMath(mathById.get(id)!, seed, tier), key = String(p.params.frame), k = left.get(key)
      if (!k) continue
      if (k === 1) left.delete(key); else left.set(key, k - 1)
      f(p, `${id} ${key} T${tier}`, tier)
    }
  }
}

describe('story frames', () => {
  it('are there for every enabled story skill, at least 30 each and 15 at every tier', () => {
    expect(IDS).toEqual(map.skills.filter((s) => s.enabled && s.tag === 'M').map((s) => s.id))
    for (const [id, all] of Object.entries(FRAMES)) {
      expect(all.length, id).toBeGreaterThanOrEqual(30)
      expect(new Set(all.map((f) => f.key)).size, id).toBe(all.length)
      for (const t of TIERS) expect(all.filter((f) => f.tiers.includes(t)).length, `${id} T${t}`).toBeGreaterThanOrEqual(PER_TIER)
      // Some at the top tier have a number that isn't needed.
      expect(all.filter((f) => f.extra).length, id).toBeGreaterThanOrEqual(5)
      for (const f of all) if (f.extra) expect(f.tiers, `${id} ${f.key}`).toContain(3)
    }
  })

  it('are each read by one line of the independent solutions, a different one for every frame', { timeout: 60_000 }, () => {
    const used = new Map<string, Set<string>>()
    each(40, (p, at) => {
      const all = STORIES[p.tech as keyof typeof STORIES].matching(p.prompt)
      expect(all, `${at}: ${p.prompt}`).toHaveLength(1)
      const line = `${p.tech} ${all[0]}`, keys = used.get(line) ?? new Set()
      used.set(line, keys.add(String(p.params.frame)))
    })
    for (const [line, keys] of used) expect([...keys], line).toHaveLength(1)
    // Three frames word an "in one hour" or "a year early" differently, so they have more than one line.
    for (const id of IDS) expect([...used.keys()].filter((k) => k.startsWith(`${id} `)).length, id).toBe(STORIES[id as keyof typeof STORIES].lines)
  })

  it('split into what happens and one question, whatever the numbers', { timeout: 60_000 }, () => {
    each(12, (p, at) => {
      const x = storyParts(p)!
      expect(plainText(`${x.story} ${x.ask}`), at).toBe(p.prompt)
      expect(x.ask, at).toMatch(/^[A-Z].*\?$/)
      expect(x.ask.length, at).toBeLessThanOrEqual(130)
      expect(p.prompt.length, at).toBeLessThanOrEqual(STORY_MAX)
    })
    expect(storyParts(makeMath(mathById.get('ma.s1.03')!, 1, 1))).toBeNull()
    expect(frameKey(makeMath(mathById.get('ma.s1.03')!, 1, 1))).toBeNull()
  })

  it('use plain words: no pronoun for a person, no hype, no stray "a 8" or "1 cups"', { timeout: 60_000 }, () => {
    each(25, (p, at) => {
      const g = mathById.get(p.tech)!
      for (const text of [p.prompt, ...g.steps(p).map((s) => s.text), ...g.slips!(p).map((s) => s.note), ...g.mistakes!(p).map((s) => s.note)]) {
        expect(text, at).not.toMatch(/\b(he|she|him|her|his|hers|himself|herself)\b/i)
        expect(text, at).not.toMatch(/!|—|\b(simply|obviously|of course|easy|easily|just)\b(?! \d)/i)
        expect(text, `${at}: ${text}`).not.toMatch(/\ba \$?(8|11|18|8\d|8\d\d|8,\d+|11,\d+|18,\d+)\b/)
        expect(text, `${at}: ${text}`).not.toMatch(/(?<![\d/.,\u00a0−] ?)(?<!\d[.,])\b1 (?!is|means|has|was|of|and|to|on|−|\+|×|÷|=|in|at|for|the)[a-z]{2,}s\b/)
        expect(text, `${at}: ${text}`).not.toMatch(/\d\/\d+ (miles|cups|pounds|hours|inches|feet|acres) (?=in the|of sugar|of trail)(?<!\u00a0\d+\/\d+ \w+ )/)
      }
    })
  })

  it('keep to settings anyone can meet', { timeout: 60_000 }, () => {
    const no = /\b(beer|wine|alcohol|vodka|bet|bets|gambl\w*|casino|lottery|poker|gun|guns|bullet|weapon|knife|knives|war|kill\w*|die|died|dead|death|sick|ill|illness|disease|medicine|drug|drugs|calorie\w*|diet\w*|weigh\w*|weight|fat person|skinny|bacon|ham|pork|shrimp|lobster|crab|pepperoni|sausage|christmas|easter|hanukkah|ramadan|church|mosque|synagogue|cigar\w*|smok\w*)\b/i
    each(6, (p, at) => {
      expect(p.prompt, at).not.toMatch(no)
    })
  })

  it('come out with sensible numbers', { timeout: 60_000 }, () => {
    let algebra = 0
    each(40, (p, at) => {
      const v = valueOf(p)
      // An expression or an equation has no one value; its own numbers are whole, and none is 0.
      if (!v) { algebra++; expect(p.answer.kind === 'math' && /^(?!.*\b0\b)[^.]+$/.test(p.answer.text), `${at}: ${p.prompt}`).toBe(true); return }
      const n = Number(v.p) / Number(v.q)
      expect(n, `${at}: ${p.prompt}`).toBeGreaterThan(0)
      // Whole things are whole, and money has at most two places.
      const { ask } = storyParts(p)!
      if (/^How many (?!(more )?(miles|cups|pounds|hours|liters|inches|centimeters|kilometers|feet|acres|millimeters|meters))/.test(ask)) expect(v.q, `${at}: ${p.prompt}`).toBe(1n)
      if (/percent/.test(ask)) expect(v.q === 1n && n <= 100, `${at}: ${p.prompt}`).toBe(true)
      if (/in dollars/.test(ask)) expect(100n % v.q, `${at}: ${p.prompt}`).toBe(0n)
      // A car, bus or truck keeps under 80 miles an hour.
      for (const m of /\b(car|bus|buses|van|truck|motorcycle)\b/i.test(p.prompt) ? p.prompt.matchAll(/(\d+) miles per hour/g) : []) expect(Number(m[1]), p.prompt).toBeLessThanOrEqual(80)
      // Asked for, that is: a speed the question gives (“at 50 miles per hour?”) has been held to it already.
      if (/(?<!\d )miles per hour/.test(ask) && /\b(car|bus|van|truck|motorcycle|driv\w+)\b/i.test(p.prompt)) expect(n, p.prompt).toBeLessThanOrEqual(80)
    })
    expect(algebra).toBeGreaterThan(500)
  })

  it('name no one mistake that is really the answer, and most have at least two', { timeout: 60_000 }, () => {
    let two = 0, all = 0
    each(10, (p) => {
      const g = mathById.get(p.tech)!, v = valueOf(p), a = p.answer
      const wrong = new Set(v ? g.slips!(p).filter((s) => !feq(s.value, v)).map((s) => `${s.value.p}/${s.value.q}`) : a.kind === 'math' ? g.mistakes!(p).filter((x) => !sameAnswer(a, a.text, x.text)).map((x) => x.text) : [])
      all++
      if (wrong.size >= 2) two++
    })
    expect(two / all).toBeGreaterThan(0.85)
  })

  it('explain why, not only the arithmetic: every working has at least one sentence beside its sums', () => {
    each(3, (p, at) => {
      const words = mathById.get(p.tech)!.steps(p).map((s) => s.text).join(' ').replace(/[^a-z ]/gi, '').split(/\s+/).filter((w) => w.length > 2)
      expect(words.length, at).toBeGreaterThanOrEqual(4)
    })
  })

  it('come from the seed alone', () => {
    const g = mathById.get('ma.s3.10')!, r = rng('x')
    for (let i = 0; i < 20; i++) { const s = r.int(0, 1e6); expect(makeMath(g, s, 3)).toEqual(makeMath(g, s, 3)) }
  })
})
