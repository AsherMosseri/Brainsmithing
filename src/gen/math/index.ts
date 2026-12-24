// Every math skill the app can teach: its place in the map (from
// data/math/skills.json, by way of skills.gen.json) and its generator. A new
// strand is one more file and one more line here (docs/math-generators.md).

import { rng } from '../../engine/rng.ts'
import { PICTURES } from './pictures.ts'
import map from './skills.gen.json'
import { S1 } from './s1.ts'
import { S17 } from './s17.ts'
import { S2 } from './s2.ts'
import { S22 } from './s22.ts'
import { S4 } from './s4.ts'
import type { MathGenerator, Problem, Tier } from './types.ts'

/** Every generator, in map order whichever file it's in. */
const PLACE = new Map(map.skills.map((s, i) => [s.id, i]))
export const GENERATORS: readonly MathGenerator[] = [...S1, ...S2, ...S4, ...S17, ...S22, ...PICTURES].sort((a, b) => (PLACE.get(a.id) ?? 0) - (PLACE.get(b.id) ?? 0))
export const mathById: ReadonlyMap<string, MathGenerator> = new Map(GENERATORS.map((g) => [g.id, g]))

/** The enabled skills in map order, with prerequisites among themselves. */
export const MATH_SKILLS: readonly { id: string; title: string; strand: string; course: string; prereqs: { id: string; w: number }[] }[] = map.skills
export const STRANDS: Readonly<Record<string, string>> = map.strands
export const skillById = new Map(MATH_SKILLS.map((s) => [s.id, s]))

/** Rebuild a problem from (skill, version, tier, seed): the same inputs always give the same problem. */
export const makeMath = (g: MathGenerator, seed: number, tier: Tier): Problem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
