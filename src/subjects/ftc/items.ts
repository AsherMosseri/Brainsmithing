// FTC slots as items: a card asks its question as written; a generator's item
// is matched to the target difficulty the same way mental math's are.

import { targetB } from '../../engine/elo.ts'
import { betaOf, type Derived } from '../../engine/fold.ts'
import { rng, type Rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import type { FtcGenerator, FtcProblem } from '../../gen/ftc/rules.ts'
import type { Tier } from '../../gen/mental/types.ts'
import type { Served, ServedProblem } from '../items.ts'
import { cardById, FTC, genById } from './catalog.ts'

/** A card's item difficulty: the bank's tier 3 (about 60% for someone just taught it). */
export const CARD_B = -0.5
const DRAWS = 24
const SEED_MAX = 2 ** 31 - 1

const cites = (src: { rules?: string[]; tables?: string[] }) => [...(src.rules ?? []), ...(src.tables ?? []).map((t) => `Table ${t}`)]

/** A generator's item for a seed and tier: the same inputs always give the same item. */
export const makeFtc = (g: FtcGenerator, seed: number, tier: Tier): FtcProblem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)

export function serveFtc(slot: Slot, d: Derived, pt: number, r: Rng): Served {
  const card = cardById.get(slot.tech)
  if (card) {
    const problem: ServedProblem = { tech: card.id, tier: 3, decoy: false, params: {}, prompt: card.q, expr: '', answer: card.a, b: CARD_B }
    return { slot, skill: card.skill, tier: 3, seed: 0, problem, card: card.id, lines: card.why ? [card.why] : [], cites: cites(card.src) }
  }
  const g = genById.get(slot.tech)
  if (!g) throw new Error(`unknown FTC item ${slot.tech}`)
  let best: { tier: Tier; seed: number; p: FtcProblem }
  if (slot.tier) {
    const seed = r.int(0, SEED_MAX)
    best = { tier: slot.tier, seed, p: makeFtc(g, seed, slot.tier) }
  } else {
    const tb = targetB(d.subjects[FTC]?.v ?? 0, betaOf(d, g.id), pt)
    let pick: typeof best | null = null
    for (let i = 0; i < DRAWS; i++) {
      const tier = ((i % 3) + 1) as Tier
      const seed = r.int(0, SEED_MAX)
      const p = makeFtc(g, seed, tier)
      if (!pick || Math.abs(p.b - tb) < Math.abs(pick.p.b - tb)) pick = { tier, seed, p }
    }
    best = pick!
  }
  const { tier, seed, p } = best
  const problem: ServedProblem = { tech: g.id, tier, decoy: false, params: {}, prompt: p.prompt, expr: '', answer: p.answer, b: p.b }
  return { slot, skill: g.id, tier, seed, problem, gen: `${g.id}@${g.v}`, lines: p.steps, cites: cites(p.src) }
}
