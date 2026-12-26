// Test code: what every English skill is held to, for skills written ahead of
// the map. The importing file has to swap the map in first (ahead.ts).

import { describe, expect, it } from 'vitest'
import type { Tier } from '../mental/types.ts'
import { verifyEnglish, verifyLesson } from './check/verify.ts'
import { framesFor, makeEnglish, sentenceKey, sentenceParts } from './english.ts'
import { WRITTEN } from './frames/written.ts'
import './load-now.ts'

const TIERS: Tier[] = [1, 2, 3], SEEDS = 3000
const words = (s: string) => s.split(/\s+/).filter(Boolean).length

export function checkAhead(which: RegExp): void {
  for (const s of WRITTEN.filter((x) => which.test(x.id))) describe(s.id, () => {
    const all = [...(s.all ?? []), ...(s.low ?? []), ...(s.high ?? [])]
    it('has 20 different frames, 10 a tier, and a lesson with an idea of 60 words at most', () => {
      expect(all.length).toBeGreaterThanOrEqual(20)
      expect(new Set(all).size).toBe(all.length)
      for (const t of TIERS) expect(framesFor(s.id, t).length, `tier ${t}`).toBeGreaterThanOrEqual(10)
      expect(verifyLesson(s.id, s.lesson)).toEqual([])
      expect(words(s.lesson.idea), 'words in the idea').toBeLessThanOrEqual(60)
    })
    it(`has one right choice in ${SEEDS} seeds a tier, and three wrong ones, each for its own reason`, { timeout: 60_000 }, () => {
      const errs = new Set<string>(), seen = new Set<string>()
      for (const tier of TIERS) for (let seed = 0; seed < SEEDS && errs.size < 40; seed++) {
        const p = makeEnglish(s.id, seed, tier), same = JSON.stringify([p.prompt, p.answer])
        if (seen.has(same)) continue
        seen.add(same)
        for (const e of verifyEnglish(p)) errs.add(e)
      }
      expect([...errs]).toEqual([])
    })
    it('gives nothing away by place, length or opening word', () => {
      const ps = TIERS.flatMap((t) => Array.from({ length: 400 }, (_, i) => makeEnglish(s.id, i * 7919, t))), at = [0, 0, 0, 0]
      let longest = 0, shortest = 0
      const first = new Map<string, string>()
      for (const p of ps) {
        const len = p.answer.options.map((o) => o.text.length), k = p.answer.options.findIndex((o) => o.text === p.answer.text), one = len.filter((x) => x === len[k]).length === 1
        at[k]++
        if (one && len[k] === Math.max(...len)) longest++
        if (one && len[k] === Math.min(...len)) shortest++
        first.set(sentenceKey(p)!, (sentenceParts(p)!.text || p.answer.text).split(' ')[0])
      }
      for (const n of at) { expect(n / ps.length).toBeGreaterThan(0.18); expect(n / ps.length).toBeLessThan(0.32) }
      expect(longest / ps.length, 'longest').toBeLessThan(0.75)
      expect(shortest / ps.length, 'shortest').toBeLessThan(0.75)
      const n = new Map<string, number>()
      for (const w of first.values()) n.set(w, (n.get(w) ?? 0) + 1)
      expect(Math.max(...n.values()) / first.size, 'one opening word').toBeLessThan(0.9)
    })
  })
  it('has something to check', () => { expect(WRITTEN.some((x) => which.test(x.id))).toBe(true) })
}
