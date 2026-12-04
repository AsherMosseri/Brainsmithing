import { rng } from '../../engine/rng.ts'
import { STRAND_A } from './strandA.ts'
import type { Problem, Technique, Tier } from './types.ts'

export const TECHNIQUES: readonly Technique[] = [...STRAND_A]
export const byId = new Map(TECHNIQUES.map((t) => [t.id, t]))

/** Rebuild an item from (technique, version, seed). The version is part of the seed, so a bump changes every item. */
export function makeItem(t: Technique, seed: number, tier: Tier, decoy = false): Problem {
  const r = rng(`${t.id}@${t.v}:${tier}:${decoy ? 'd' : 'n'}:${seed}`)
  if (decoy) {
    if (!t.decoy) throw new Error(`${t.id} has no decoys`)
    return t.decoy(r, tier)
  }
  return t.gen(r, tier)
}
