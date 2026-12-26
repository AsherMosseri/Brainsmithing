// The math skill map, data/math/skills.json, holds all 342 skills. The app
// ships only the enabled ones, as src/gen/math/skills.gen.json: id, title,
// strand, course and prerequisites. A prerequisite that isn't enabled yet (it
// needs a diagram, a story or a hand-written item) is skipped over: the skills
// under it stand in for it, so the order still holds and nothing waits on a
// skill the app can't teach.
//
// After changing the map: node scripts/math-map.ts
// math-map.test.ts fails when the shipped file is out of date.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export interface MapSkill {
  id: string
  title: string
  strand: string
  /** G: made by code. GD: made by code, with a diagram. M: a story with code-filled numbers. H: written by hand. */
  tag: 'G' | 'GD' | 'M' | 'H'
  course: string
  /** Direct prerequisites only. */
  prereqs: string[]
  /** Prerequisites this skill also practises, and how much of a review of each one it amounts to (0 to 1). */
  encompasses: { id: string; weight: number }[]
  tiers: number
  /** Common Core codes, only where the match is sure. */
  ccss?: string[]
  /** In the app now: it has a generator (or enough written items). */
  enabled: boolean
}
export interface SkillMap { strands: Record<string, string>; skills: MapSkill[] }

export interface ShippedSkill { id: string; title: string; strand: string; course: string; prereqs: { id: string; w: number }[] }
export interface ShippedMap { strands: Record<string, string>; skills: ShippedSkill[] }

/** Prerequisites and their weights, by skill. */
export type Edges = Readonly<Record<string, Readonly<Record<string, number>>>>

/** The weight of a prerequisite that is needed but not practised: under the graph's 0.2 cutoff, so it carries no review credit. */
export const NEEDED_W = 0.1
/** Standing in for a skipped prerequisite is one more hop, at the graph's own decay. */
export const SKIP_DECAY = 0.8

const round = (x: number) => Math.round(x * 1000) / 1000

/** A skill's prerequisites among the enabled skills: its own, or for one that isn't enabled, that skill's in turn. */
export function enabledPrereqs(map: SkillMap, id: string, kept: Edges = {}): { id: string; w: number }[] {
  const byId = new Map(map.skills.map((s) => [s.id, s]))
  const best = new Map<string, number>()
  const walk = (from: string, carried: number) => {
    const s = byId.get(from)!
    for (const p of s.prereqs) {
      const w = carried * (s.encompasses.find((e) => e.id === p)?.weight ?? NEEDED_W)
      if (byId.get(p)!.enabled) best.set(p, Math.max(best.get(p) ?? 0, round(Math.max(NEEDED_W, w))))
      else walk(p, w * SKIP_DECAY)
    }
  }
  walk(id, 1)
  // An edge that has shipped stays, even once a skill between its ends is on
  // (then it's a shortcut past that skill). Old answers fold over the edges
  // there are, so losing one would change what they come to (decision 126).
  for (const [p, w] of Object.entries(kept[id] ?? {})) if (byId.get(p)?.enabled) best.set(p, Math.max(best.get(p) ?? 0, w))
  const order = map.skills.map((s) => s.id)
  return [...best].map(([p, w]) => ({ id: p, w })).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
}

export function shipped(map: SkillMap, kept: Edges = {}): ShippedMap {
  const skills = map.skills.filter((s) => s.enabled)
    .map((s) => ({ id: s.id, title: s.title, strand: s.strand, course: s.course, prereqs: enabledPrereqs(map, s.id, kept) }))
  const used = new Set(skills.map((s) => s.strand))
  return { strands: Object.fromEntries(Object.entries(map.strands).filter(([k]) => used.has(k))), skills }
}

/** One skill a line, so two branches that enable different strands merge cleanly, and short, since the app's main file carries it: "2.04|Adding fractions|pre-alg|2.02:0.5,2.03:0.35" (src/gen/math/map.ts reads it). */
const short = (id: string) => id.replace('ma.s', '')
const asLine = (s: ShippedMap['skills'][number]) => [short(s.id), s.title, s.course, s.prereqs.map((p) => `${short(p.id)}:${p.w}`).join()].join('|')
export const asText = (m: ShippedMap): string =>
  `{\n"strands": ${JSON.stringify(m.strands)},\n"skills": [\n${m.skills.map((s) => `  ${JSON.stringify(asLine(s))}`).join(',\n')}\n]\n}\n`

export const MAP_FILE = fileURLToPath(new URL('../data/math/skills.json', import.meta.url))
/** The edges between the first 37 skills, as they were when math first shipped (fold version 9). */
export const FIRST_EDGES = JSON.parse(readFileSync(new URL('../data/math/first-edges.json', import.meta.url), 'utf8')) as Edges
/** The edges among the 119 skills that were live in fold version 11: every one of the first 37's is in here too (decision 221). */
export const EDGES_119 = JSON.parse(readFileSync(new URL('../data/math/edges-119.json', import.meta.url), 'utf8')) as Edges
/** The edges among the 149 skills that were live in fold version 12 (decision 232). */
export const EDGES_149 = JSON.parse(readFileSync(new URL('../data/math/edges-149.json', import.meta.url), 'utf8')) as Edges
/** The edges among the 182 skills that were live in fold version 13 (decision 245). */
export const EDGES_182 = JSON.parse(readFileSync(new URL('../data/math/edges-182.json', import.meta.url), 'utf8')) as Edges
/** The edges among the 203 skills that were live in fold versions 14 and 15 (decision 374). */
export const EDGES_203 = JSON.parse(readFileSync(new URL('../data/math/edges-203.json', import.meta.url), 'utf8')) as Edges
/** The edges among the 263 skills that were live in fold versions 16 and 17 (decision 410). */
export const EDGES_263 = JSON.parse(readFileSync(new URL('../data/math/edges-263.json', import.meta.url), 'utf8')) as Edges
/** The edges among all 334 skills that were live in fold version 18, with every one from before. They stay whatever joins the graph (decision 422). */
export const LIVE_EDGES = JSON.parse(readFileSync(new URL('../data/math/live-edges.json', import.meta.url), 'utf8')) as Edges
export const SHIPPED_FILE = fileURLToPath(new URL('../src/gen/math/skills.gen.json', import.meta.url))
export const readMap = (): SkillMap => JSON.parse(readFileSync(MAP_FILE, 'utf8')) as SkillMap

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const m = shipped(readMap(), LIVE_EDGES)
  writeFileSync(SHIPPED_FILE, asText(m))
  console.log(`${m.skills.length} of ${readMap().skills.length} skills in the app`)
}
