// Turning an English slot into a concrete question: at the slot's tier, or at
// the one nearest the learner's estimate. A sentence already used this session
// is passed over, whatever its choices.

import { nearest, targetB } from '../../engine/elo.ts'
import { betaOf, type Derived } from '../../engine/fold.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import { ENGLISH_B, makeEnglish, sentenceKey, type EnglishProblem } from '../../gen/english/english.ts'
import { englishSkill, englishVersion } from '../../gen/english/map.ts'
import type { ChoiceAnswer, Tier } from '../../gen/mental/types.ts'
import type { Served } from '../items.ts'
import { ENGLISH, ENGLISH_GRAPH } from './catalog.ts'

const TRIES = 200
const SEED_MAX = 2 ** 31 - 1
/** The chance of a right answer by luck, with this many choices. */
export const luck = (a: ChoiceAnswer): number => 1 / a.options.length

export function serveEnglish(slot: Slot, d: Derived, pt: number, r: Rng, asked: ReadonlySet<string>): Served {
  const id = slot.tech
  const wanted = targetB(d.subjects[ENGLISH]?.v ?? 0, betaOf(d, id, ENGLISH_GRAPH), pt, 0.25)
  let tier: Tier = slot.tier ?? nearest([1, 2, 3] as Tier[], (t) => ENGLISH_B[t - 1], wanted)
  const draw = () => { const seed = r.int(0, SEED_MAX); return { seed, problem: makeEnglish(id, seed, tier) } }
  let x = draw()
  for (let i = 0; i < TRIES && asked.has(sentenceKey(x.problem)!); i++) x = draw()
  // Every sentence of an easy or hard tier used up, as in a long lesson after a review: the middle tier has the others too.
  if (tier !== 2 && asked.has(sentenceKey(x.problem)!)) { tier = 2; for (let i = 0; i < TRIES && asked.has(sentenceKey(x.problem)!); i++) x = draw() }
  return { slot, skill: id, tier, seed: x.seed, problem: x.problem, gen: `${id}@${englishVersion(id)}`, lines: [whyRight(x.problem)] }
}

const whyRight = (p: EnglishProblem): string => p.answer.options.find((o) => o.text === p.answer.text)!.why

/** What's wrong with the choice made, and the skill it belongs to when that's another one. */
export function whyWrong(a: ChoiceAnswer, resp: string): string | null {
  const o = a.options.find((x) => x.text === resp)
  if (!o || o.text === a.text) return null
  const other = o.skill && englishSkill.get(o.skill)?.title
  return other ? `${o.why} The skill for that is “${other}”.` : o.why
}
