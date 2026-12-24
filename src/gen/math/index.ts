// Every math skill the app can teach: its place in the map (from
// data/math/skills.json, by way of skills.gen.json) and its generator. A new
// strand is one more file and one more line here (docs/math-generators.md).

import { rng } from '../../engine/rng.ts'
import { MATH_SKILLS } from './map.ts'
import { PICTURES } from './pictures.ts'
import { S1 } from './s1.ts'
import { S2 } from './s2.ts'
import { S3 } from './s3.ts'
import { S4 } from './s4.ts'
import { S5 } from './s5.ts'
import { S6 } from './s6.ts'
import { S7 } from './s7.ts'
import { S10 } from './s10.ts'
import { S11 } from './s11.ts'
import { S17 } from './s17.ts'
import { S22 } from './s22.ts'
import type { MathGenerator, Problem, Tier } from './types.ts'

/** Every generator, in map order whichever file it's in. */
const PLACE = new Map(MATH_SKILLS.map((s, i) => [s.id, i]))
export const GENERATORS: readonly MathGenerator[] = [...S1, ...S2, ...S3, ...S4, ...S5, ...S6, ...S7, ...S10, ...S11, ...S17, ...S22, ...PICTURES]
  .sort((a, b) => (PLACE.get(a.id) ?? 0) - (PLACE.get(b.id) ?? 0))
/** The skills whose problems can have a picture. */
export const PICTURED: ReadonlySet<string> = new Set([...S17, ...S22, ...PICTURES].map((g) => g.id))
export const mathById: ReadonlyMap<string, MathGenerator> = new Map(GENERATORS.map((g) => [g.id, g]))

export { MATH_SKILLS, skillById, STRANDS } from './map.ts'

/** Rebuild a problem from (skill, version, tier, seed): the same inputs always give the same problem. */
export const makeMath = (g: MathGenerator, seed: number, tier: Tier): Problem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
