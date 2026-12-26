// Every math skill the app can teach: its place in the map (from
// data/math/skills.json, by way of skills.gen.json) and its generator. A new
// strand is one more file and one more line here (docs/math-generators.md).

import { rng } from '../../engine/rng.ts'
import { HAND } from './hand.ts'
import { JUDGING, MARGIN } from './judging.ts'
import { MATH_SKILLS } from './map.ts'
import { PICTURES } from './pictures.ts'
import { S1 } from './s1.ts'
import { S2 } from './s2.ts'
import { S3 } from './s3.ts'
import { S4 } from './s4.ts'
import { S5 } from './s5.ts'
import { S6 } from './s6.ts'
import { S7 } from './s7.ts'
import { S8 } from './s8.ts'
import { S9 } from './s9.ts'
import { S10 } from './s10.ts'
import { S10_LATER } from './s10-later.ts'
import { S11 } from './s11.ts'
import { S11_LATER } from './s11-later.ts'
import { S12 } from './s12.ts'
import { S13 } from './s13.ts'
import { S14 } from './s14.ts'
import { S15 } from './s15.ts'
import { S16 } from './s16.ts'
import { S17 } from './s17.ts'
import { S18 } from './s18.ts'
import { S19 } from './s19.ts'
import { S20 } from './s20.ts'
import { S21 } from './s21.ts'
import { S22 } from './s22.ts'
import { S23 } from './s23.ts'
import { S24 } from './s24.ts'
import { S25 } from './s25.ts'
import { S26 } from './s26.ts'
import type { MathGenerator, Problem, Tier } from './types.ts'

/** Every generator, in map order whichever file it's in. */
const PLACE = new Map(MATH_SKILLS.map((s, i) => [s.id, i]))
export const GENERATORS: readonly MathGenerator[] = [...S1, ...S2, ...S3, ...S4, ...S5, ...S6, ...S7, ...S8, ...S9, ...S10, ...S10_LATER, ...S11, ...S11_LATER, ...S12, ...S13, ...S14, ...S15, ...S16, ...S17, ...S18, ...S19, ...S20, ...S21, ...S22, ...JUDGING, MARGIN, ...S23, ...S24, ...S25, ...S26, ...PICTURES, ...HAND]
  .sort((a, b) => (PLACE.get(a.id) ?? 0) - (PLACE.get(b.id) ?? 0))
/** The skills whose problems can have a picture. */
export const PICTURED: ReadonlySet<string> = new Set([
  ...[...S17, ...S18, ...S19, ...S20, ...S22, ...PICTURES].map((g) => g.id),
  'ma.s17.01', 'ma.s17.11', 'ma.s17.15', 'ma.s18.06', 'ma.s18.08', 'ma.s18.14', 'ma.s18.16',
  'ma.s10.14', 'ma.s10.17', 'ma.s10.18', 'ma.s11.07', 'ma.s11.10',
  'ma.s12.01', 'ma.s12.02', 'ma.s12.03', 'ma.s12.04', 'ma.s12.05', 'ma.s12.06', 'ma.s12.07', 'ma.s12.09', 'ma.s13.03', 'ma.s13.04', 'ma.s13.12',
  'ma.s14.06', 'ma.s14.07', 'ma.s14.09', 'ma.s15.01', 'ma.s16.04', 'ma.s16.10',
  'ma.s21.01', 'ma.s21.02', 'ma.s21.04', 'ma.s21.05', 'ma.s21.12', 'ma.s21.13', 'ma.s21.15', 'ma.s21.17', 'ma.s21.18', 'ma.s21.20', 'ma.s22.16',
  'ma.s23.01', 'ma.s23.03', 'ma.s23.08', 'ma.s23.09', 'ma.s23.12', 'ma.s23.16', 'ma.s24.01', 'ma.s24.03', 'ma.s24.13', 'ma.s24.14', 'ma.s24.15',
  'ma.s25.01', 'ma.s25.03', 'ma.s25.05', 'ma.s25.07', 'ma.s25.09', 'ma.s25.10', 'ma.s25.14', 'ma.s25.15', 'ma.s25.16',
  'ma.s5.09', 'ma.s7.06', 'ma.s8.01', 'ma.s8.03', 'ma.s8.04', 'ma.s8.05', 'ma.s8.07', 'ma.s8.10', 'ma.s8.12', 'ma.s8.13', 'ma.s8.14', 'ma.s9.01', 'ma.s9.06', 'ma.s9.08',
])
export const mathById: ReadonlyMap<string, MathGenerator> = new Map(GENERATORS.map((g) => [g.id, g]))

export { MATH_SKILLS, skillById, STRANDS } from './map.ts'

/** Rebuild a problem from (skill, version, tier, seed): the same inputs always give the same problem. */
export const makeMath = (g: MathGenerator, seed: number, tier: Tier): Problem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
