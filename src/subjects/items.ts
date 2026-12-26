// Any slot, whichever subject it's from, as a concrete item; and checking
// answers. The runner and the session screen go through here, so neither
// special-cases a subject beyond what an item carries.

import { NOT_LEARNED } from '../sync/events.ts'
import { parseSpot, sameSpot } from '../diagram/mark.ts'
import type { Derived } from '../engine/fold.ts'
import type { Rng } from '../engine/rng.ts'
import type { Slot } from '../engine/session.ts'
import { subjectOf } from '../engine/subjects.ts'
import { abs, cmp, eq, parseTyped, plain, sub, type Dec } from '../gen/dec.ts'
import { closeEnough, isLeap, nearText, parseDay, parseSpan, spanSlip, storedAs, zerosOut } from '../gen/answers.ts'
import { feq, fromDec, parseFraction, parseMixed, plainFrac, plainMixed } from '../gen/frac.ts'
import { firstWrongStep, wrongFractionStep, type Misstep } from '../gen/mental/diagnose.ts'
import { byId } from '../gen/mental/index.ts'
import type { ItemAnswer, Problem, Step, Tier } from '../gen/mental/types.ts'
import { judge } from '../gen/math/alg/judge.ts'
import type { MathFix } from '../gen/math/alg/types.ts'
import type { Problem as MathProblem } from '../gen/math/types.ts'
import { ENGLISH, titleEnglish } from './english/catalog.ts'
import { serveEnglish, whyWrong } from './english/items.ts'
import { FTC, titleFtc } from './ftc/catalog.ts'
import { serveFtc } from './ftc/items.ts'
import { mathById } from '../gen/math/index.ts'
import { titleJava } from '../gen/java/java.ts'
import { titlePlain } from '../gen/plain/subjects.ts'
import { titleEar } from '../gen/listening/listening.ts'
import { titleSpanish } from '../gen/spanish/spanish.ts'
import { isMath, MATH, titleMath } from './math/catalog.ts'
import { serveMath, slipOf } from './math/items.ts'
import { serveMental } from './mental/items.ts'
import { judgeWord, wordNote } from '../gen/words/words.ts'
import { titleVocab, VOCAB } from './words/catalog.ts'
import { serveVocab } from './words/items.ts'
import { judgeSpelling } from '../gen/spelling/spelling.ts'
import { SPELLING, titleSpelling } from './spelling/catalog.ts'
import { serveSpelling } from './spelling/items.ts'
import { READING, titleReading } from './reading/catalog.ts'
import { serveReading } from './reading/items.ts'
import { titleWriting } from './writing/catalog.ts'
import { FACTS_SKILL, TRIVIA } from './trivia/catalog.ts'
import { serveFact } from './trivia/items.ts'

export interface ServedProblem extends Omit<Problem, 'answer'> {
  answer: ItemAnswer
}

export interface Served {
  slot: Slot
  /** The success target the item was chosen for. */
  pt?: number
  /** Skill the attempt is logged under. */
  skill: string
  tier: Tier
  seed: number
  problem: ServedProblem
  /** A bank card: answered as a review event (rv) on this card, not a generated attempt. */
  card?: string
  /** The question a card asked and its version, when it has more than one ("vo.mitigate#t2"): what the review is logged as. */
  item?: string
  cv?: number
  /** Generator and version logged with an attempt ("ftc.r3@1"); mental items build theirs from the technique. */
  gen?: string
  /** Worked lines, for items whose steps are plain text (FTC generators; a card's why; why an English choice is right). */
  lines?: string[]
  /** Where the item comes from, as a sentence ("In the competition manual: G410, Table 10-2."). */
  source?: string
}

/** `asked`: prompts already seen this session, which math and English don't ask again. */
export function serve(slot: Slot, d: Derived, pt: number, r: Rng, asked: ReadonlySet<string> = new Set()): Served {
  const subject = subjectOf(slot.tech)
  return subject === FTC ? serveFtc(slot, d, pt, r) : subject === MATH ? serveMath(slot, d, pt, r, asked) : subject === ENGLISH ? serveEnglish(slot, d, pt, r, asked) : subject === VOCAB ? serveVocab(slot, d, pt, r, asked) : subject === SPELLING ? serveSpelling(slot, pt) : subject === TRIVIA ? serveFact(slot, pt, r) : subject === READING ? serveReading(slot, pt, r) : serveMental(slot, d, pt, r)
}

/** The worked steps shown after a miss (and in examples). */
export function stepsOf(s: Served): Step[] {
  if (s.lines) return s.lines.map((text) => ({ text }))
  const trick = byId.get(s.slot.tech)
  return trick ? trick.steps(s.problem as Problem) : mathById.get(s.slot.tech)?.steps(s.problem as MathProblem) ?? []
}

/** A skill or card's name for the screen. */
export const titleOf = (id: string): string => byId.get(id)?.title ?? titleMath(id) ?? titleEnglish(id) ?? titleFtc(id) ?? titleVocab(id) ?? titleSpelling(id) ?? titleReading(id) ?? titleWriting(id) ?? titleJava(id) ?? titleSpanish(id) ?? titlePlain(id) ?? titleEar(id) ?? (id === FACTS_SKILL ? 'Trivia' : id)

export const answerOf = (a: ItemAnswer): string =>
  a.kind === 'num' ? plain(a.value, a.places) : a.kind === 'near' || a.kind === 'day' || a.kind === 'span' ? storedAs(a) : a.kind === 'frac' ? plainFrac(a.value) : a.kind === 'mixed' ? plainMixed(a.value) : a.kind === 'yesno' ? (a.value ? 'yes' : 'no') : a.kind === 'spot' ? (a.up ? `(${plainFrac(a.value)}, ${plainFrac(a.up)})` : plainFrac(a.value)) : a.text
export const answerText = (p: ServedProblem): string => answerOf(p.answer)

/** Self-ratings: what a self-rated card's answer is, and which count as right. */
export type SelfRating = 'got' | 'close' | 'missed'
export const SELF_RATINGS: readonly SelfRating[] = ['got', 'close', 'missed']

export function check(p: ServedProblem, resp: string): boolean {
  if (p.answer.kind === 'self') return resp === 'got' || resp === 'close'
  if (p.answer.kind === 'math') return judge(p.answer, resp) === 'right'
  if (p.answer.kind === 'choice') return resp === p.answer.text
  // Another of the word's forms, or a small typo, is still the word; the screen says which (noteOn).
  if (p.answer.kind === 'word') return ['right', 'form', 'spelling'].includes(judgeWord(p.answer, resp))
  if (p.answer.kind === 'spell') return ['right', 'also'].includes(judgeSpelling(p.answer, resp))
  if (p.answer.kind === 'yesno') {
    const r = resp.trim().toLowerCase()
    return r === 'yes' ? p.answer.value : r === 'no' ? !p.answer.value : false
  }
  if (p.answer.kind === 'frac') {
    const f = parseMixed(resp) ? null : parseFraction(resp)
    return f !== null && f.lowest && feq(f.value, p.answer.value)
  }
  if (p.answer.kind === 'mixed') {
    const m = parseMixed(resp)
    return m !== null && m.lowest && m.proper && feq(m.value, p.answer.value)
  }
  if (p.answer.kind === 'spot') {
    const at = parseSpot(resp)
    return at !== null && sameSpot(at, p.answer)
  }
  if (p.answer.kind === 'day') return parseDay(resp) === p.answer.value
  if (p.answer.kind === 'span') {
    const x = parseSpan(resp)
    return x !== null && x.carried && x.min === p.answer.value
  }
  const x = parseTyped(resp)
  // A guess in range is right, as far off as the question said it could be.
  if (p.answer.kind === 'near') return x !== null && closeEnough(p.answer, x)
  return x !== null && eq(x, p.answer.value)
}

/**
 * The right value in the wrong form, for an item that asks for a fraction in
 * lowest terms: 6/8 for 3/4 wants simplifying, 0.75 wants writing as a
 * fraction, and 5 5/6 for 35/6 as one with no whole number beside it. The screen says so and lets the learner fix it; nothing is scored
 * until the form is right or the value is wrong. Algebra has its own list of
 * things left to do (math/alg/judge.ts). A typed word that means nearly the
 * same as the one asked for isn't scored either, nor is one built from it, nor a
 * spelling nothing like the word said, which was misheard. Null for anything else.
 */
export type FormFix = 'simplify' | 'fraction' | 'mixed' | 'simplify-mixed' | 'other-word' | 'other-form' | 'misheard' | 'round' | 'round-last' | 'carry-hour' | MathFix
export function formToFix(p: ServedProblem, resp: string): FormFix | null {
  // "I haven't learned this" is an answer in any form.
  if (resp === NOT_LEARNED) return null
  if (p.answer.kind === 'math') { const v = judge(p.answer, resp); return v === 'right' || v === 'wrong' ? null : v }
  if (p.answer.kind === 'word') { const v = judgeWord(p.answer, resp); return v === 'near' ? 'other-word' : v === 'kin' ? 'other-form' : null }
  if (p.answer.kind === 'spell') return judgeSpelling(p.answer, resp) === 'different' ? 'misheard' : null
  if (p.answer.kind === 'mixed') {
    const m = parseMixed(resp), typed = m?.value ?? parseFraction(resp)?.value ?? (parseTyped(resp) ? fromDec(parseTyped(resp)!) : null)
    if (typed === null || !feq(typed, p.answer.value)) return null
    return !m || !m.proper ? 'mixed' : m.lowest ? null : 'simplify-mixed'
  }
  // 3:95 is as long as 4:35, but a clock's minutes stop at 59.
  if (p.answer.kind === 'span') { const x = parseSpan(resp); return x && !x.carried && x.min === p.answer.value ? 'carry-hour' : null }
  if (p.answer.kind === 'num' && p.answer.raw) return roundingLeft(p.answer.value, p.answer.places, p.answer.raw, parseTyped(resp))
  if (p.answer.kind !== 'frac') return null
  // First as a mixed number: without its space, 5 5/6 would read as 55/6.
  const m = parseMixed(resp)
  if (m) return feq(m.value, p.answer.value) ? 'improper' : null
  const f = parseFraction(resp)
  if (f) return feq(f.value, p.answer.value) && !f.lowest ? 'simplify' : null
  const x = parseTyped(resp)
  return x !== null && feq(fromDec(x), p.answer.value) ? 'fraction' : null
}

/**
 * An answer to be rounded, typed with places to spare or a little off in the
 * last one asked for: right in every way but the rounding, so it isn't scored.
 * More than one step off in that place is another number, and wrong.
 */
function roundingLeft(value: Dec, places: number, raw: Dec, typed: Dec | null): 'round' | 'round-last' | null {
  const off = typed && abs(sub(typed, raw))
  if (!off || eq(typed, value) || cmp(off, { n: 1n, s: places }) >= 0) return null
  return typed.s > places && cmp(off, { n: 2n, s: places + 1 }) < 0 ? 'round' : 'round-last'
}

/** The step a wrong answer matches leaving out or doing backwards, when the code can tell. */
export function misstepOf(p: ServedProblem, steps: readonly Step[], resp: string): Misstep | null {
  if (p.answer.kind === 'num') {
    const x = parseTyped(resp)
    return x && firstWrongStep(steps, p.answer.value, x, p.answer.places)
  }
  if (p.answer.kind === 'near') {
    // The steps lead to the trick's estimate, so it's that which a step left out would change.
    const x = parseTyped(resp), end = steps.findLast((s) => s.value)?.value
    return x && end && !closeEnough(p.answer, x) ? firstWrongStep(steps, end, x, end.s) : null
  }
  if (p.answer.kind === 'frac') {
    const f = parseFraction(resp)
    return f && wrongFractionStep(steps, f.value)
  }
  return null
}

/** One day out is nearly always a leap year's January or February, or counting the day you start from. */
function daySlip(p: ServedProblem, resp: string): string | null {
  const day = parseDay(resp)
  if (day === null || p.answer.kind !== 'day') return null
  const off = (day - p.answer.value + 7) % 7, y = Number(p.params.y), early = Number(p.params.m) <= 2 && p.params.from === undefined
  if (off !== 1 && off !== 6) return null
  if (early && isLeap(y) && off === 1) return `One day out. ${y} is a leap year, so January’s anchor is the 4th and February’s is the 29th.`
  if (early && y % 4 === 0 && !isLeap(y) && off === 6) return `One day out. ${y} isn’t a leap year: a year ending in 00 is one only if 400 goes into it.`
  return 'One day out. Count the next day as 1, not the day you start from.'
}

/** A sentence about a common mistake a wrong math answer matches, what's wrong with a choice, or what the word typed means; or null. */
export function slipIn(p: ServedProblem, resp: string): string | null {
  if (p.answer.kind === 'choice') return whyWrong(p.answer, resp) || null
  if (p.answer.kind === 'word') return wordNote(p.answer, resp)
  if (p.answer.kind === 'near') return zerosOut(p.answer, resp)
  if (p.answer.kind === 'span') return spanSlip(p.answer, resp)
  if (p.answer.kind === 'day') return daySlip(p, resp)
  return isMath(p.tech) && p.answer.kind !== 'self' ? slipOf(p as MathProblem, resp) : null
}
/** What to say about an answer that counts as right but isn't quite what's asked for: how the word is spelled, or the form it takes. */
export const noteOn = (p: ServedProblem, resp: string): string | null =>
  p.answer.kind === 'near' ? (check(p, resp) ? nearText(p.answer) : null) : p.answer.kind === 'word' && check(p, resp) ? wordNote(p.answer, resp) : p.answer.kind === 'spell' && judgeSpelling(p.answer, resp) === 'also' ? `That spelling is right too. “${p.answer.text}” is the usual one in American English.` : null

/** The start of a worked step that ends in its result, up to the colon before it ("Divide both sides by 5:"), for an example whose last line is left to finish; or null when it has no such start. */
export const cueOf = (s: Step): string | null => /^(.*:) `[^`]+`(?:, which is the same as `[^`]+`)?\.?$/.exec(s.text)?.[1] ?? null
