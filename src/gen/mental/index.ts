import { rng } from '../../engine/rng.ts'
import { MIX_A, STRAND_A } from './strandA.ts'
import { MIX_B, STRAND_B } from './strandB.ts'
import { MIX_C, STRAND_C } from './strandC.ts'
import type { Problem, Technique, Tier } from './types.ts'

export const TECHNIQUES: readonly Technique[] = [...STRAND_A, ...STRAND_B, ...STRAND_C]
export const byId = new Map(TECHNIQUES.map((t) => [t.id, t]))

/** A strand's "pick your method" round (a round type, not a card: decision 38). */
export interface Mix {
  /** The id of its introduction in content/mental. */
  intro: string
  /** The tricks it draws from, once each is in use. */
  techs: readonly string[]
}
export const MIXES: readonly Mix[] = [{ intro: 'mm.a15', techs: MIX_A }, { intro: 'mm.b16', techs: MIX_B }, { intro: 'mm.c22', techs: MIX_C }]

/** Rebuild an item from (technique, version, seed). The version is part of the seed, so a bump changes every item. */
export function makeItem(t: Technique, seed: number, tier: Tier, decoy = false): Problem {
  const r = rng(`${t.id}@${t.v}:${tier}:${decoy ? 'd' : 'n'}:${seed}`)
  if (decoy) {
    if (!t.decoy) throw new Error(`${t.id} has no decoys`)
    return t.decoy(r, tier)
  }
  return t.gen(r, tier)
}
