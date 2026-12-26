// Every mental-math trick the app can teach. Strands A to C are here whole; D and
// E bring only what planning needs until loadTricks() fetches the rest (late.ts).

import { rng } from '../../engine/rng.ts'
import { LATE } from './late.ts'
import { MIX_A, STRAND_A } from './strandA.ts'
import { MIX_B, STRAND_B } from './strandB.ts'
import { MIX_C, STRAND_C } from './strandC.ts'
import type { Problem, Technique, Tier } from './types.ts'

export const TECHNIQUES: readonly Technique[] = [...STRAND_A, ...STRAND_B, ...STRAND_C, ...LATE]
export const byId = new Map(TECHNIQUES.map((t) => [t.id, t]))

/** A strand's "pick your method" round (a round type, not a card: decision 38). */
export interface Mix {
  /** The id of its introduction in content/mental. */
  intro: string
  /** The tricks it draws from, once each is in use. */
  techs: readonly string[]
}
/** Strand D's is D1 to D11, the ways to work out a product or a square (MIX_D in strandD.ts). Strand E has none: its tricks answer different questions. */
export const MIXES: readonly Mix[] = [{ intro: 'mm.a15', techs: MIX_A }, { intro: 'mm.b16', techs: MIX_B }, { intro: 'mm.c22', techs: MIX_C }, { intro: 'mm.d19', techs: Array.from({ length: 11 }, (_, i) => `mm.d${i + 1}`) }]

/** Rebuild an item from (technique, version, seed). The version is part of the seed, so a bump changes every item. */
export function makeItem(t: Technique, seed: number, tier: Tier, decoy = false): Problem {
  const r = rng(`${t.id}@${t.v}:${tier}:${decoy ? 'd' : 'n'}:${seed}`)
  if (decoy) {
    if (!t.decoy) throw new Error(`${t.id} has no decoys`)
    return t.decoy(r, tier)
  }
  return t.gen(r, tier)
}
