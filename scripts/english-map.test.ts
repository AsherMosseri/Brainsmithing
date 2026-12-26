import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FRAMES } from '../src/gen/english/frames/index.ts'
import { ENGLISH_SHIPPED, englishText, LIVE_ENGLISH, readEnglish, shippedEnglish } from './english-map.ts'

const map = readEnglish()
const byId = new Map(map.skills.map((s) => [s.id, s]))

describe('the English skill map', () => {
  it('has all 150 skills in 12 strands, with unique ids that name their strand', () => {
    expect(map.skills).toHaveLength(150)
    expect(byId.size).toBe(150)
    expect(Object.keys(map.strands)).toEqual([...'abcdefghijkl'])
    for (const s of map.skills) {
      expect(s.id).toMatch(/^en\.g\.[a-l]\d{2}$/)
      expect(s.id[5], s.id).toBe(s.strand)
      expect(s.title, s.id).not.toMatch(/[—!]/)
      expect(s.title.length, s.title).toBeGreaterThan(3)
      expect(['G', 'GH', 'H'], s.id).toContain(s.kind)
      expect([1, 2, 3, 4], s.id).toContain(s.level)
      expect(map.clusters[s.cluster], `${s.id} is in ${s.cluster}`).toBeTruthy()
      for (const c of s.ccss ?? []) expect(c, s.id).toMatch(/^L\.(K|\d{1,2}|9-10|11-12)\.\d[a-z]?$/)
    }
    for (const k of Object.keys(map.strands)) {
      const ids = map.skills.filter((s) => s.strand === k).map((s) => Number(s.id.slice(6)))
      expect(ids, k).toEqual(ids.map((_, i) => i + 1))
    }
    expect(new Set(map.skills.map((s) => s.title)).size).toBe(150)
  })

  it('has every prerequisite, no cycles, and encompassed skills among the direct prerequisites', () => {
    const done = new Set<string>(), open = new Set<string>()
    const walk = (id: string) => {
      if (done.has(id)) return
      expect(open.has(id), `a cycle through ${id}`).toBe(false)
      open.add(id)
      for (const p of byId.get(id)!.prereqs) walk(p)
      open.delete(id)
      done.add(id)
    }
    for (const s of map.skills) {
      expect(new Set(s.prereqs).size, s.id).toBe(s.prereqs.length)
      for (const p of s.prereqs) expect(byId.has(p), `${s.id} needs ${p}`).toBe(true)
      for (const e of s.encompasses) {
        expect(s.prereqs, s.id).toContain(e.id)
        expect(e.weight, s.id).toBeGreaterThanOrEqual(0.2)
        expect(e.weight, s.id).toBeLessThanOrEqual(1)
      }
      walk(s.id)
    }
  })

  it('turns on exactly the skills with frames, with titles that fit the session header', () => {
    // The hand-written ones (H) were left out here while nobody had written them.
    expect(map.skills.filter((s) => s.enabled).map((s) => s.id).sort()).toEqual([...FRAMES.keys()].sort())
    for (const s of map.skills) if (s.enabled) expect(s.title.length, s.title).toBeLessThanOrEqual(38)
    expect(map.skills.filter((s) => s.enabled && s.kind === 'H')).toHaveLength(33)
  })

  it('gives the check at least two enabled skills in every cluster that has any', () => {
    const n = new Map<string, number>()
    for (const s of map.skills) if (s.enabled) n.set(s.cluster, (n.get(s.cluster) ?? 0) + 1)
    for (const [c, k] of n) expect(k, c).toBeGreaterThanOrEqual(2)
    // 15 while 56 skills were on.
    expect(n.size).toBe(24)
  })

  it('keeps every edge the first 56 skills shipped with, as strong as it was, and adds none among them', () => {
    const ship = new Map(shippedEnglish(map).skills.map((s) => [s.id, new Map(s.prereqs.map((p) => [p.id, p.w]))]))
    expect(Object.keys(LIVE_ENGLISH)).toHaveLength(56)
    for (const [id, edges] of Object.entries(LIVE_ENGLISH)) expect(Object.fromEntries([...ship.get(id)!].filter(([p]) => p in LIVE_ENGLISH)), id).toEqual(edges)
  })

  it('lets nothing outside strand a wait for the parts of a sentence, and asks about them last', () => {
    for (const s of map.skills) if (s.strand !== 'a') expect(s.prereqs.filter((p) => byId.get(p)!.strand === 'a'), s.id).toEqual([])
    expect(Object.keys(map.clusters).at(-1)).toBe('anatomy')
  })

  it('ships exactly the enabled skills (run: node scripts/english-map.ts)', () => {
    expect(readFileSync(ENGLISH_SHIPPED, 'utf8')).toBe(englishText(shippedEnglish(map)))
  })
})
