import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FRAMES } from '../src/gen/math/stories/index.ts'
import { asText, EDGES_119, EDGES_149, EDGES_182, EDGES_203, EDGES_263, enabledPrereqs, FIRST_EDGES, LIVE_EDGES, NEEDED_W, readMap, SHIPPED_FILE, shipped, type MapSkill, type SkillMap } from './math-map.ts'

const map = readMap()
const byId = new Map(map.skills.map((s) => [s.id, s]))

describe('the math skill map', () => {
  it('has all 342 skills in 26 strands, with unique ids that name their strand', () => {
    expect(map.skills).toHaveLength(342)
    expect(byId.size).toBe(342)
    expect(Object.keys(map.strands)).toEqual(Array.from({ length: 26 }, (_, i) => `s${i + 1}`))
    for (const s of map.skills) {
      expect(s.id).toMatch(/^ma\.s\d{1,2}\.\d{2}$/)
      expect(s.id.split('.')[1], s.id).toBe(s.strand)
      expect(s.title.length, s.id).toBeGreaterThan(3)
      expect(s.title, s.id).not.toMatch(/[—!]/)
    }
    // Each strand counts up from 01 with no gaps.
    for (const k of Object.keys(map.strands)) {
      const ids = map.skills.filter((s) => s.strand === k).map((s) => Number(s.id.split('.')[2]))
      expect(ids, k).toEqual(ids.map((_, i) => i + 1))
    }
    expect(new Set(map.skills.map((s) => s.title)).size).toBe(342)
  })

  it('uses known tags and courses, 3 to 5 tiers, and well-formed Common Core codes', () => {
    const courses = ['pre-alg', 'alg1', 'geo', 'alg2', 'precalc', 'stats', 'discrete', 'calc', 'contest']
    for (const s of map.skills) {
      expect(['G', 'GD', 'M', 'H'], s.id).toContain(s.tag)
      expect(courses, s.id).toContain(s.course)
      expect([3, 4, 5], s.id).toContain(s.tiers)
      for (const c of s.ccss ?? []) expect(c, s.id).toMatch(/^([3-8]\.[A-Z]{1,3}\.[A-H]\.\d{1,2}|HS[A-Z]-[A-Z]{1,3}\.[A-E]\.\d{1,2})$/)
    }
  })

  it('has every prerequisite, no cycles, and encompassed skills among the direct prerequisites', () => {
    for (const s of map.skills) {
      expect(new Set(s.prereqs).size, s.id).toBe(s.prereqs.length)
      for (const p of s.prereqs) expect(byId.has(p), `${s.id} needs ${p}`).toBe(true)
      for (const e of s.encompasses) {
        expect(s.prereqs, s.id).toContain(e.id)
        expect(e.weight, s.id).toBeGreaterThanOrEqual(0.2)
        expect(e.weight, s.id).toBeLessThanOrEqual(1)
      }
    }
    const done = new Set<string>(), open = new Set<string>()
    const walk = (id: string) => {
      if (done.has(id)) return
      expect(open.has(id), `a cycle through ${id}`).toBe(false)
      open.add(id)
      for (const p of byId.get(id)!.prereqs) walk(p)
      open.delete(id)
      done.add(id)
    }
    for (const s of map.skills) walk(s.id)
  })

  it('starts with first steps only: anything else that waits for nothing would turn up in a first lesson, whoever it is', () => {
    // Place value, times tables, kinds of angles, sets, truth tables, and graphs. Two of geometry's last eight stood here at first, and came second and third (decision 427).
    expect(map.skills.filter((s) => !s.prereqs.length).map((s) => s.id)).toEqual(['ma.s1.01', 'ma.s1.04', 'ma.s17.02', 'ma.s24.01', 'ma.s24.03', 'ma.s24.13'])
    expect(byId.get('ma.s17.01')!.prereqs).toEqual(['ma.s17.04']); expect(byId.get('ma.s18.17')!.prereqs).toEqual(['ma.s18.13'])
    // Logic doesn't wait for geometry.
    expect(byId.get('ma.s24.04')!.prereqs).toEqual(['ma.s24.03'])
  })

  it('keeps a story skill off until it has 30 frames, and has every skill on', () => {
    for (const s of map.skills) if (s.enabled && s.tag === 'M') expect(FRAMES[s.id]?.length ?? 0, s.id).toBeGreaterThanOrEqual(30)
    // The map is whole.
    expect(map.skills.filter((s) => !s.enabled).map((s) => s.id)).toEqual([]); expect(map.skills).toHaveLength(342)
  })

  it('gives enabled skills names short enough for the session header on a phone', () => {
    for (const s of map.skills) if (s.enabled) expect(s.title.length, s.title).toBeLessThanOrEqual(38)
  })

  it('ships exactly the enabled skills (run: node scripts/math-map.ts)', () => {
    expect(readFileSync(SHIPPED_FILE, 'utf8')).toBe(asText(shipped(map, LIVE_EDGES)))
  })
})

describe('a prerequisite that isn’t enabled', () => {
  const skill = (id: string, prereqs: string[], enabled: boolean, weight?: number): MapSkill => ({
    id, title: id, strand: 's1', tag: 'G', course: 'pre-alg', prereqs, encompasses: weight ? prereqs.map((p) => ({ id: p, weight })) : [], tiers: 3, enabled,
  })
  const small = (skills: MapSkill[]): SkillMap => ({ strands: { s1: 'x' }, skills })

  it('is skipped over to its own prerequisites, however many are in a row, at a lighter weight', () => {
    const m = small([skill('a', [], true), skill('b', ['a'], false, 1), skill('c', ['b'], false, 1), skill('d', ['c'], true, 1)])
    expect(enabledPrereqs(m, 'd')).toEqual([{ id: 'a', w: 0.64 }])
  })
  it('leaves nothing behind when nothing is under it', () => {
    expect(enabledPrereqs(small([skill('a', [], false), skill('b', ['a'], true)]), 'b')).toEqual([])
  })
  it('keeps a direct prerequisite’s own weight when a skipped one leads to it too', () => {
    const m = small([skill('a', [], true), skill('b', ['a'], false, 0.5), { ...skill('c', ['a', 'b'], true), encompasses: [{ id: 'a', weight: 0.7 }] }])
    expect(enabledPrereqs(m, 'c')).toEqual([{ id: 'a', w: 0.7 }])
  })
  it('counts as needed, with no review credit, when the link isn’t practice', () => {
    expect(enabledPrereqs(small([skill('a', [], true), skill('b', ['a'], true)]), 'b')).toEqual([{ id: 'a', w: NEEDED_W }])
  })

  it('on the real map, every enabled skill still comes after what it builds on', () => {
    const ship = new Map(shipped(map).skills.map((s) => [s.id, s]))
    const under = (id: string): Set<string> => { // enabled ancestors on the full map
      const out = new Set<string>()
      const walk = (x: string) => { for (const p of byId.get(x)!.prereqs) { if (byId.get(p)!.enabled) out.add(p); walk(p) } }
      walk(id)
      return out
    }
    const reach = (id: string, out = new Set<string>()): Set<string> => {
      for (const p of ship.get(id)!.prereqs) if (!out.has(p.id)) { out.add(p.id); reach(p.id, out) }
      return out
    }
    for (const id of ship.keys()) expect([...reach(id)].sort(), id).toEqual([...under(id)].sort())
    // Surface area comes after nets. It went to what's under them while they were off, and that edge stays (decision 126).
    const { 'ma.s17.14': area } = Object.fromEntries(shipped(map, LIVE_EDGES).skills.map((s) => [s.id, s.prereqs]))
    expect(area).toEqual([{ id: 'ma.s17.07', w: 0.1 }, { id: 'ma.s17.08', w: 0.7 }, { id: 'ma.s17.09', w: 0.5 }, { id: 'ma.s17.11', w: 0.1 }])
    expect(byId.get('ma.s17.14')!.prereqs).toEqual(['ma.s17.08', 'ma.s17.09', 'ma.s17.11'])
    expect(ship.get('ma.s17.14')!.prereqs.map((p) => p.id)).toEqual(['ma.s17.08', 'ma.s17.09', 'ma.s17.11'])
  })

  it.each([['first 37', FIRST_EDGES, 37], ['119 live in fold version 11', EDGES_119, 119], ['149 live in fold version 12', EDGES_149, 149], ['182 live in fold version 13', EDGES_182, 182], ['203 live in fold versions 14 and 15', EDGES_203, 203], ['263 live in fold versions 16 and 17', EDGES_263, 263], ['334 live in fold version 18', LIVE_EDGES, 334]] as const)('keeps every edge the %s skills shipped with, as strong as it was, and adds none that skips more', (_, was, count) => {
    const ship = new Map(shipped(map, LIVE_EDGES).skills.map((s) => [s.id, new Map(s.prereqs.map((p) => [p.id, p.w]))]))
    expect(Object.keys(was)).toHaveLength(count)
    for (const [id, edges] of Object.entries(was)) {
      const now = [...ship.get(id)!].filter(([p]) => p in was)
      expect(Object.fromEntries(now), id).toEqual(edges)
    }
  })
})
