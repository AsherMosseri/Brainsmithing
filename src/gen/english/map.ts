// The enabled English skills, without their frames: all the skill graph, the
// planner and Stats need, so starting the app and the background fold load no
// sentences.

import type { Tier } from '../mental/types.ts'
import map from './skills.gen.json'

export interface EnglishMapped { id: string; title: string; strand: string; level: number; cluster: string; prereqs: { id: string; w: number }[] }

const full = (short: string) => `en.g.${short}`
/** The enabled skills in map order, with prerequisites among themselves. Each is a line of the map: "b11|A dash between clauses|3|colons|b10:0.35". */
export const ENGLISH_SKILLS: readonly EnglishMapped[] = map.skills.map((line) => {
  const [id, title, level, cluster, needs] = line.split('|')
  return { id: full(id), title, strand: id[0], level: Number(level), cluster, prereqs: needs ? needs.split(',').map((x) => { const [p, w] = x.split(':'); return { id: full(p), w: Number(w) } }) : [] }
})
export const ENGLISH_STRANDS: Readonly<Record<string, string>> = map.strands
/** What the check asks about together, in the order it asks. */
export const CLUSTERS: readonly string[] = map.clusters
export const englishSkill: ReadonlyMap<string, EnglishMapped> = new Map(ENGLISH_SKILLS.map((s) => [s.id, s]))

/** Bump a skill's version whenever its question for a fixed seed changes. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = { 'en.g.d02': 2, 'en.g.d03': 2, 'en.g.d04': 2, 'en.g.d05': 2, 'en.g.d07': 2, 'en.g.d08': 2, 'en.g.d13': 2, 'en.g.e03': 2, 'en.g.b10': 2, 'en.g.g17': 2, 'en.g.k13': 2, 'en.g.k14': 2 }
export const englishVersion = (id: string): number => VERSIONS[id] ?? 1

/** Seconds a question takes someone who knows the skill, by tier: more where every choice is a whole sentence. */
const WHOLE = new Set(['en.g.a03', 'en.g.b01', 'en.g.b07', 'en.g.c18', 'en.g.e07', 'en.g.b12', 'en.g.h07', 'en.g.j01', 'en.g.j03', 'en.g.j04', 'en.g.j05', 'en.g.j06',
  'en.g.g11', 'en.g.g12', 'en.g.g15', 'en.g.h05', 'en.g.h06', 'en.g.h08', 'en.g.h09', 'en.g.i08', 'en.g.j02', 'en.g.j07', 'en.g.j08', 'en.g.j09', 'en.g.j10', 'en.g.j11', 'en.g.j13', 'en.g.j14', 'en.g.k09', 'en.g.k11', 'en.g.k14', 'en.g.k15', 'en.g.k16'])
export const englishSoftTime = (id: string, tier: Tier): number => (WHOLE.has(id) ? [16, 20, 24] : [10, 13, 16])[tier - 1]
