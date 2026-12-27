// Turning a math slot into a concrete problem: at the slot's tier, or matched
// to the learner's estimate the way mental math's are. A question already
// asked this session (its words and its picture's) is drawn again, and so is a
// story already told, whatever its numbers. A slot can also say which kinds of
// problem it takes (lesson.ts).

import { parseSpot, sameSpot } from '../../diagram/mark.ts'
import { askedAs } from '../../diagram/say.ts'
import { targetB } from '../../engine/elo.ts'
import { betaOf, type Derived } from '../../engine/fold.ts'
import { rng, type Rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import { feq, fromDec, parseFraction, parseMixed, type Frac } from '../../gen/frac.ts'
import { parseTyped } from '../../gen/dec.ts'
import { makeMath, mathById } from '../../gen/math/index.ts'
import { canLead, leadTier } from '../../gen/math/leads.ts'
import { matchSet, sameAnswer } from '../../gen/math/alg/judge.ts'
import { somePoints } from '../../gen/math/alg/plane.ts'
import type { Problem, Tier } from '../../gen/math/types.ts'
import { frameKey } from '../../gen/math/story.ts'
import type { Served } from '../items.ts'
import { MATH, MATH_GRAPH } from './catalog.ts'

const DRAWS = 24
/** Tries at a problem not asked yet; every tier has at least 20 different ones. */
const TRIES = 200
const SEED_MAX = 2 ** 31 - 1

/** What a problem leaves behind in the session's list, so it isn't asked again: its words with its picture's, and for a story its frame. */
export function askedKeys(p: Pick<Problem, 'tech' | 'params' | 'prompt' | 'diagram'>): string[] {
  const frame = frameKey(p)
  return frame === null ? [askedAs(p)] : [askedAs(p), frame]
}
/** The same for a problem with the same numbers under other letters. One like that comes back only when nothing else is in reach. */
export const alikeKey = (p: Problem): string | null => mathById.get(p.tech)?.alike?.(p) ?? null

export function serveMath(slot: Slot, d: Derived, pt: number, r: Rng, asked: ReadonlySet<string>): Served {
  const g = mathById.get(slot.tech)
  if (!g) throw new Error(`unknown math skill ${slot.tech}`)
  const draw = (tier: Tier, from = r) => { const seed = from.int(0, SEED_MAX); return { tier, seed, problem: makeMath(g, seed, tier) } }
  const seen = (p: Problem) => askedKeys(p).some((k) => asked.has(k)), like = (p: Problem) => { const k = alikeKey(p); return k !== null && asked.has(k) }
  // An explanation shows its skill's first kind of problem, and one that needs the lesson's idea; a lesson says which kinds its others may be.
  const kinds = slot.kinds ?? (slot.role === 'explain' && g.kinds ? [g.kinds[0][0]] : null)
  const fits = (p: Problem) => (!kinds || kinds.includes(g.kindOf?.(p) ?? '')) && (slot.role !== 'explain' || (g.leads?.(p) ?? true))
  // One that fits and is new, numbers too; with none in reach, one that fits, and then a new one of any kind.
  const good = (p: Problem) => !seen(p) && fits(p) && !like(p)
  const fresh = (tier: Tier) => {
    let x = draw(tier), close: typeof x | null = null, spare: typeof x | null = null
    for (let i = 0; i < TRIES && !good(x.problem); i++) {
      if (!seen(x.problem)) { if (fits(x.problem)) close ??= x; else spare ??= x }
      x = draw(tier)
    }
    return good(x.problem) ? x : close ?? spare ?? x
  }
  // Too easy to stand beside the words? Another in its place, from chances of its own, so the rest of the day is dealt as it would have been.
  const lead = (x: ReturnType<typeof draw>) => {
    if (slot.role !== 'explain' || canLead(g, x.problem)) return x
    const own = rng(`lead:${x.seed}`)
    for (let i = 0; i < TRIES; i++) { const y = draw(leadTier(g.id) ?? x.tier, own); if (good(y.problem) && canLead(g, y.problem)) return y }
    return x
  }
  const served = ({ tier, seed, problem }: { tier: Tier; seed: number; problem: Problem }): Served => ({ slot, skill: g.id, tier, seed, problem, gen: `${g.id}@${g.v}` })
  if (slot.tier) return served(lead(fresh(slot.tier)))
  const tb = targetB(d.subjects[MATH]?.v ?? 0, betaOf(d, g.id, MATH_GRAPH), pt)
  let best = draw(1)
  for (let i = 1; i < DRAWS; i++) { const x = draw((i % 3 + 1) as Tier); if (Math.abs(x.problem.b - tb) < Math.abs(best.problem.b - tb)) best = x }
  return served(seen(best.problem) || like(best.problem) ? fresh(best.tier) : best)
}

/** What was typed, as a value, whichever form it's in. */
export const typedValue = (resp: string): Frac | null => {
  const m = parseMixed(resp) ?? parseFraction(resp)
  if (m) return m.value
  const x = parseTyped(resp)
  return x && fromDec(x)
}

/** What a wrong answer looks like it came from, when it matches a mistake the generator knows. */
export function slipOf(p: Problem, resp: string): string | null {
  if (p.answer.kind === 'math') {
    const a = p.answer, note = mathById.get(p.tech)?.mistakes?.(p).find((x) => sameAnswer(a, resp, x.text) && !sameAnswer(a, a.text, x.text))?.note
    if (note) return note
    return (a.form === 'solutions' && matchSet(a, resp) === 'some') || (a.form === 'points' && somePoints(a, resp)) ? 'That’s a solution, and there’s another one.' : null
  }
  if (p.answer.kind === 'spot') {
    const at = parseSpot(resp), right = p.answer
    if (!at || sameSpot(at, right)) return null
    return mathById.get(p.tech)?.slips?.(p).find((x) => sameSpot(at, x))?.note ?? null
  }
  const v = typedValue(resp)
  if (!v || p.answer.kind === 'yesno' || p.answer.kind === 'choice' || p.answer.kind === 'near') return null
  const right = p.answer.kind === 'num' ? fromDec(p.answer.value) : p.answer.value
  if (feq(v, right)) return null
  return mathById.get(p.tech)?.slips?.(p).find((x) => feq(x.value, v))?.note ?? null
}
