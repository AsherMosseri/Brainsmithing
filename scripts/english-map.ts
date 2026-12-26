// The English skill map, data/english/skills.json, holds all 150 skills of
// grammar, usage and mechanics. The app ships only the enabled ones, as
// src/gen/english/skills.gen.json: a line each with id, title, level, cluster
// and prerequisites. A prerequisite that isn't enabled is skipped over to its own,
// the same way as for math (math-map.ts), and an edge that has shipped stays.
//
// Knowing the parts of a sentence (strand a) helps with a good deal, and holds
// nothing up: no skill of another strand has one of strand a's for a
// prerequisite, and each of their lessons explains what it needs (decision 387).
//
// After changing the map: node scripts/english-map.ts
// english-map.test.ts fails when the shipped file is out of date.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { enabledPrereqs, type Edges, type SkillMap } from './math-map.ts'

export interface EnglishMapSkill {
  id: string
  title: string
  strand: string
  /** G: made by code from written frames. GH: written frames with coded variants. H: written by hand. */
  kind: 'G' | 'GH' | 'H'
  /** 1: grades 3 to 5. 2: grades 6 to 8. 3: grades 9 to 12. 4: beyond school. */
  level: 1 | 2 | 3 | 4
  /** Skills the check asks about together. */
  cluster: string
  prereqs: string[]
  /** Prerequisites this skill also practices, and how much of a review of each one it amounts to (0 to 1). */
  encompasses: { id: string; weight: number }[]
  /** Common Core language standards, only where the match is sure. */
  ccss?: string[]
  /** In the app now: it has frames. */
  enabled: boolean
}
export interface EnglishMap { strands: Record<string, string>; clusters: Record<string, string>; skills: EnglishMapSkill[] }

/** The edges among the 56 skills live in fold versions 11 to 16. They stay whatever joins the graph (decision 388). */
export const LIVE_ENGLISH = JSON.parse(readFileSync(new URL('../data/english/live-edges.json', import.meta.url), 'utf8')) as Edges

export function shippedEnglish(map: EnglishMap) {
  const skills = map.skills.filter((s) => s.enabled).map((s) => ({
    id: s.id, title: s.title, strand: s.strand, level: s.level, cluster: s.cluster, prereqs: enabledPrereqs(map as unknown as SkillMap, s.id, LIVE_ENGLISH),
  }))
  const used = (all: Record<string, string>, of: (s: EnglishMapSkill) => string) => Object.fromEntries(Object.entries(all).filter(([k]) => map.skills.some((s) => s.enabled && of(s) === k)))
  return { strands: used(map.strands, (s) => s.strand), clusters: used(map.clusters, (s) => s.cluster), skills }
}
/** A skill as one short line, since the main file carries all 150: "b11|A dash between clauses|3|colons|b10:0.35". map.ts reads them back. */
const row = (s: ReturnType<typeof shippedEnglish>['skills'][number]): string => [s.id.slice('en.g.'.length), s.title, s.level, s.cluster, s.prereqs.map((p) => `${p.id.slice('en.g.'.length)}:${p.w}`).join()].join('|')
export const englishText = (m: ReturnType<typeof shippedEnglish>): string =>
  `{\n"strands": ${JSON.stringify(m.strands)},\n"clusters": ${JSON.stringify(Object.keys(m.clusters))},\n"skills": [\n${m.skills.map((s) => `  ${JSON.stringify(row(s))}`).join(',\n')}\n]\n}\n`

export const ENGLISH_FILE = fileURLToPath(new URL('../data/english/skills.json', import.meta.url))
export const ENGLISH_SHIPPED = fileURLToPath(new URL('../src/gen/english/skills.gen.json', import.meta.url))
export const readEnglish = (): EnglishMap => JSON.parse(readFileSync(ENGLISH_FILE, 'utf8')) as EnglishMap

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const m = shippedEnglish(readEnglish())
  writeFileSync(ENGLISH_SHIPPED, englishText(m))
  console.log(`${m.skills.length} of ${readEnglish().skills.length} English skills in the app`)
}
