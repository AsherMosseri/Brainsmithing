// The stories about functions, interest and half-lives, held to what every
// story has to be (stories/stories.test.ts), and to a little more.

import { describe, expect, it } from 'vitest'
import { rng } from '../../../../engine/rng.ts'
import { feq } from '../../../frac.ts'
import { plainText } from '../../alg/expr.ts'
import { sameAnswer } from '../../alg/judge.ts'
import { valueOf } from '../../build.ts'
import { STORIES } from '../../check/story.ts'
import { S12 } from '../../s12.ts'
import { S13 } from '../../s13.ts'
import { framesOf, loadStories, STORY_MAX, storyParts } from '../../story.ts'
import type { Problem, Tier } from '../../types.ts'

await loadStories()

const { FUN: ONLY } = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env
const TIERS: Tier[] = [1, 2, 3], IDS = (['ma.s12.10', 'ma.s13.02', 'ma.s13.11'] as const).filter((id) => !ONLY || id.includes(ONLY)), GEN = new Map([...S12, ...S13].map((g) => [g.id, g]))
const READ: Readonly<Record<string, (typeof STORIES)[keyof typeof STORIES]>> = STORIES

/** `n` problems a frame, at each of its tiers. */
function each(n: number, f: (p: Problem, at: string, tier: Tier) => void) {
  for (const id of IDS) for (const tier of TIERS) {
    const g = GEN.get(id)!, left = new Map(framesOf(id).filter((x) => x.tiers.includes(tier)).map((x) => [x.key, n]))
    for (let seed = 50_000; left.size; seed++) {
      const p = g.gen(rng(`${id}@${g.v}:${tier}:${seed}`), tier), key = String(p.params.frame), k = left.get(key)
      if (!k) continue
      if (k === 1) left.delete(key); else left.set(key, k - 1)
      f(p, `${id} ${key} T${tier}: ${p.prompt}`, tier)
    }
  }
}
const all = (p: Problem): string[] => { const g = GEN.get(p.tech)!; return [p.prompt, ...g.steps(p).map((s) => s.text), ...g.slips!(p).map((s) => s.note), ...g.mistakes!(p).map((s) => s.note)] }

describe('stories about functions, interest and half-lives', () => {
  it('are at least 30 a skill, 15 at every tier, and 5 with a number that isn’t needed', () => {
    for (const id of IDS) {
      const xs = framesOf(id)
      expect(xs.length, id).toBeGreaterThanOrEqual(30)
      expect(new Set(xs.map((f) => f.key)).size, id).toBe(xs.length)
      for (const t of TIERS) expect(xs.filter((f) => f.tiers.includes(t)).length, `${id} T${t}`).toBeGreaterThanOrEqual(15)
      expect(xs.filter((f) => f.extra).length, id).toBeGreaterThanOrEqual(5)
      for (const f of xs) if (f.extra) expect(f.tiers, `${id} ${f.key}`).toContain(3)
    }
  })

  it('are each read by one line of the independent solutions, a different one for every frame', { timeout: 60_000 }, () => {
    const used = new Map<string, Set<string>>(), bad = new Set<string>()
    each(40, (p, at) => {
      const hits = READ[p.tech].matching(p.prompt)
      if (hits.length !== 1) { bad.add(`${hits.length} lines read ${at}`); return }
      const line = `${p.tech} ${hits[0]}`
      used.set(line, (used.get(line) ?? new Set()).add(String(p.params.frame)))
    })
    expect([...bad].slice(0, 6)).toEqual([])
    for (const [line, keys] of used) expect([...keys], line).toHaveLength(1)
    for (const id of IDS) expect([...used.keys()].filter((k) => k.startsWith(`${id} `)).length, id).toBe(READ[id].lines)
  })

  it('split into what happens and one question, in plain words', { timeout: 60_000 }, () => {
    const no = /\b(beer|wine|alcohol|vodka|bet|bets|gambl\w*|casino|lottery|poker|gun|guns|bullet|weapon|knife|knives|war|kill\w*|die|died|dead|death|sick|ill|illness|disease|medicine|drug|drugs|calorie\w*|diet\w*|weigh\w*|weight|church|cigar\w*|smok\w*)\b/i
    each(25, (p, at) => {
      const x = storyParts(p)!
      expect(plainText(`${x.story} ${x.ask}`), at).toBe(p.prompt)
      expect(x.ask, at).toMatch(/^[A-Z].*\?$/)
      expect(x.ask.length, at).toBeLessThanOrEqual(130)
      expect(p.prompt.length, at).toBeLessThanOrEqual(STORY_MAX)
      expect(p.prompt, at).not.toMatch(no)
      for (const text of all(p)) {
        expect(text, at).not.toMatch(/\b(he|she|him|her|his|hers|himself|herself)\b/i)
        expect(text, at).not.toMatch(/!|—|\b(simply|obviously|of course|easy|easily|just)\b(?! \d)/i)
        expect(text, at).not.toMatch(/\ba \$?(8|11|18|8\d|8\d\d|8,\d+|11,\d+|18,\d+)\b/)
        expect(text, at).not.toMatch(/(?<![\d/.,\u00a0−] ?)(?<!\d[.,])\b1 (?!is|means|has|was|of|and|to|on|−|\+|×|÷|=|in|at|for|the)[a-z]{2,}s\b/)
      }
    })
  })

  it('have numbers that could be true, whatever is drawn', { timeout: 100_000 }, () => {
    const fits: Record<string, (p: Record<string, number>) => boolean> = {
      // The rock is still falling at the later time.
      drop: (v) => v.q >= v.p + 2 && 16 * v.q ** 2 < 600,
      lake: (v) => v.v > 0 && v.u > v.v,
      drain: (v) => v.b - v.a * v.n > 0,
      bus: (v) => v.b - v.a * v.n > 0,
      burn: (v) => v.b <= 40 && v.b === v.a * v.n,
      // A pool somebody would swim in.
      warm: (v) => v.n >= 15 && v.n <= 35,
      beam: (v) => v.n / 2 <= 12,
      tray: (v) => v.a > 0,
      train: (v) => v.rate <= 120,
      bounce: (v) => v.a <= 1000,
    }
    const met = new Set<string>()
    each(400, (p, at) => { const key = String(p.params.frame), ok = fits[key]; if (!ok) return; met.add(key); if (!ok(p.params as unknown as Record<string, number>)) throw new Error(at) })
    if (!ONLY) expect([...met].sort()).toEqual(Object.keys(fits).sort())
  })

  it('come out with sensible numbers, a reason beside the sums, and mistakes to name', { timeout: 60_000 }, () => {
    let two = 0, n = 0
    each(40, (p, at) => {
      const g = GEN.get(p.tech)!, v = valueOf(p), a = p.answer
      expect(g.steps(p).map((s) => s.text).join(' ').replace(/[^a-z ]/gi, '').split(/\s+/).filter((w) => w.length > 2).length, at).toBeGreaterThanOrEqual(4)
      const wrong = new Set(v ? g.slips!(p).filter((s) => !feq(s.value, v)).map((s) => `${s.value.p}/${s.value.q}`) : a.kind === 'math' ? g.mistakes!(p).filter((x) => !sameAnswer(a, a.text, x.text)).map((x) => x.text) : [])
      n++
      if (wrong.size >= 2) two++
      if (!v) { expect(a.kind === 'math' && /^(?!.*\b0\b)[^.]+$/.test(a.text), at).toBe(true); return }
      const x = Number(v.p) / Number(v.q), { ask } = storyParts(p)!
      expect(x, at).toBeGreaterThan(0)
      if (/^How many (?!(more )?(miles|cups|pounds|hours|liters|inches|centimeters|kilometers|feet|acres|millimeters|meters))/.test(ask)) expect(v.q, at).toBe(1n)
      if (/percent/.test(ask)) expect(v.q === 1n && x <= 100, at).toBe(true)
      if (/in dollars/.test(ask)) expect(100n % v.q, at).toBe(0n)
    })
    expect(two / n).toBeGreaterThan(0.85)
  })
})
