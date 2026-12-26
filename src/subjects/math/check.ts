// The math check: what the learner already knows, from as few questions as
// it takes. Each answer says something about more than its own skill: a right
// one makes the skills under it likelier to be known, a wrong one makes the
// skills built on it less likely. Everything here is worked out from the
// answers in the fold (Derived.checks), so any device gets the same result.
//
// The numbers (a careless miss 10% of the time, a lucky hit 5%, evidence at
// 0.7 a step, settled above 0.8 or below 0.2) are choices, not measured values.
// Each check asks one extra problem that counts for nothing, so they can be
// tuned from the log later.

import type { CheckAnswer, Derived } from '../../engine/fold.ts'
import type { Rng } from '../../engine/rng.ts'
import type { SkillGraph } from '../../engine/graph.ts'
import { mathById, skillById } from '../../gen/math/index.ts'
import { below, beyond, courseNow, MATH, MATH_GRAPH, MATH_ORDER, strandOf, type Course } from './catalog.ts'

/** A miss on a skill that's known, and a hit on one that isn't. Every answer is typed, so a hit is rarely a guess. */
export const CARELESS = 0.1, LUCKY = 0.05
/** Tapping "I haven't learned this" on a skill that's known after all. */
export const MISTAP = 0.02
export const PER_HOP = 0.7
/** Evidence fainter than this isn't passed on. */
const FAINT = 0.2
/** Right, but slower than this many times the usual time: half the evidence. */
export const SLOW = 3
export const KNOWN = 0.8, UNKNOWN = 0.2
/** The check stops once this share of its skills is settled. */
export const ENOUGH = 0.85
/**
 * A check that's allowed all three parts covers a map much bigger than its
 * questions can settle, so it's after what's known: it goes on a little
 * further, and what a right answer clears up counts half as much again. A
 * skill found known is a lesson saved, and one found unknown saves the two
 * questions its lesson would open with.
 */
export const BIG = { enough: 0.9, found: 1.5 } as const
/** Questions in one part, the uncounted one included; and counted ones in the whole check, so it's three parts at most. */
export const PER_PART = 10, MOST = 3 * (PER_PART - 1)
/** A check of a few strands added later is shorter: one part for every 18 of its skills or so, and one skill over doesn't add a part. The whole map takes the three. */
export const mostOf = (skills: number) => Math.min(MOST, (PER_PART - 1) * Math.max(1, Math.ceil((skills - 1) / (2 * (PER_PART - 1)))))
/** What clearing up a skill from a class past the current one counts for, against 1 for any other. */
export const AHEAD = 0.4
/** The class a check goes by when none was given: past it, skills count as ahead. */
const MIDDLE: Course = 'geo'
/** The standard problem. */
export const CHECK_TIER = 2

const logit = (p: number) => Math.log(p / (1 - p))
const squash = (x: number) => 1 / (1 + Math.exp(-x))

/**
 * How likely a skill is known before any question, from the class the learner
 * is in. The odds stay near even: the class steers which questions come first,
 * and the answers decide. Stronger odds let one lucky hit place a dozen skills
 * at once now that chains of prerequisites are long.
 */
export function prior(course: string, now: Course | null): number {
  const n = below(course, now)
  return n === null ? 0.5 : n >= 2 ? 0.6 : n === 1 ? 0.55 : n === 0 ? 0.4 : 0.25
}

/** Steps to every skill under (or built on) one, by the shortest way. */
function hops(edges: SkillGraph['prereqs'], from: string): Map<string, number> {
  const out = new Map<string, number>()
  let layer = [from]
  for (let n = 1; layer.length; n++) {
    const next: string[] = []
    for (const id of layer) for (const e of edges.get(id) ?? []) if (e.id !== from && !out.has(e.id)) { out.set(e.id, n); next.push(e.id) }
    layer = next
  }
  return out
}
const UNDER = new Map(MATH_ORDER.map((id) => [id, hops(MATH_GRAPH.prereqs, id)]))
const ABOVE = new Map(MATH_ORDER.map((id) => [id, hops(MATH_GRAPH.dependents, id)]))

/** The skills an answer reaches: right passes down, wrong passes up. */
function reached(id: string, ok: boolean): [string, number][] {
  const far = (ok ? UNDER : ABOVE).get(id) ?? new Map<string, number>()
  return [[id, 1], ...[...far].map(([k, n]): [string, number] => [k, PER_HOP ** n]).filter(([, w]) => w >= FAINT)]
}

/** What an answer is worth, as a change in log-odds. */
const RIGHT = Math.log((1 - CARELESS) / LUCKY), WRONG = Math.log(CARELESS / (1 - LUCKY)), NEVER = Math.log(MISTAP)
export function weigh(a: CheckAnswer): number {
  if (a.never) return NEVER
  if (!a.ok) return WRONG
  const usual = (mathById.get(a.skill)?.softTime[a.tier - 1] ?? 20) * 1000
  return RIGHT * (a.ms > SLOW * usual ? 0.5 : 1)
}

export interface Belief {
  /** Chance the skill is known. */
  p: number
  /** Some answer has said something about it. Nothing is placed on the class alone. */
  seen: boolean
}

/** What the answers so far say about every enabled skill. */
export function beliefs(answers: readonly CheckAnswer[], now: Course | null): Map<string, Belief> {
  const x = new Map(MATH_ORDER.map((id) => [id, { l: logit(prior(skillById.get(id)!.course, now)), seen: false }]))
  for (const a of answers) {
    const w = weigh(a)
    for (const [id, share] of reached(a.skill, a.ok)) {
      const b = x.get(id)
      if (b) { b.l += w * share; b.seen = true }
    }
  }
  return new Map([...x].map(([id, b]) => [id, { p: squash(b.l), seen: b.seen }]))
}
export const beliefsOf = (d: Derived) => beliefs(d.checks[MATH] ?? [], courseNow(d))
export const settled = (b: Belief) => b.seen && (b.p >= KNOWN || b.p <= UNKNOWN)

/** Strands whose check is done: a mark on "ma.s1" and so on, so a strand added later gets a check of its own. */
export const strandMark = (strand: string) => `${MATH}.${strand}`
export const checkedStrand = (d: Derived, strand: string) => d.marks[strandMark(strand)]?.placed !== undefined

/**
 * The skills still to check: those in strands not checked yet, up to one class
 * past the current one. A strand made only of later skills waits for the class
 * to move up, or for everything nearer to be placed or taught, so no class
 * leaves part of the map out for good.
 */
export function toCheck(d: Derived): string[] {
  const now = courseNow(d), open = MATH_ORDER.filter((id) => !checkedStrand(d, strandOf(id))), near = open.filter((id) => !beyond(id, now))
  if (near.length || !open.length) return near
  // One built on a skill in a strand still open (geometric probability, on areas) can't be taught first, so it isn't waited for: the two would wait for each other.
  const had = (id: string) => d.marks[id]?.placed !== undefined || d.marks[id]?.passed !== undefined, blocked = new Map<string, boolean>()
  const waits = (id: string): boolean => {
    let w = blocked.get(id)
    if (w === undefined) blocked.set(id, w = (MATH_GRAPH.prereqs.get(id) ?? []).some((e) => !had(e.id) && (!checkedStrand(d, strandOf(e.id)) || waits(e.id))))
    return w
  }
  return MATH_ORDER.some((id) => checkedStrand(d, strandOf(id)) && !had(id) && !waits(id)) ? near : open
}

/** Answers that belong to the check now open: on skills in strands not checked yet. */
const current = (d: Derived): CheckAnswer[] => (d.checks[MATH] ?? []).filter((a) => skillById.has(a.skill) && !checkedStrand(d, strandOf(a.skill)))

/**
 * What the check goes on: every answer so far, less the misses on skills
 * taught since. Months later, an old miss would otherwise rule out a new
 * strand built on a skill the learner now has, without a question about it.
 */
function standing(d: Derived): Map<string, Belief> {
  const since = (day: number | undefined, a: CheckAnswer) => day !== undefined && day >= a.day
  return beliefs((d.checks[MATH] ?? []).filter((a) => a.ok || !(since(d.marks[a.skill]?.passed, a) || since(d.marks[a.skill]?.placed, a))), courseNow(d))
}

const entropy = (p: number) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p))
/**
 * How much a question should clear up: the uncertainty it's expected to take
 * away, over every skill either answer reaches. What's ahead of the class
 * counts for less. It's a wide part of the map now, and questions on it say
 * little about what's under it, which is taught first.
 */
function worth(id: string, b: ReadonlyMap<string, Belief>, among: ReadonlyMap<string, number>, found: number): number {
  const p = b.get(id)!.p, right = p * (1 - CARELESS) + (1 - p) * LUCKY
  const cleared = (ok: boolean) => reached(id, ok).reduce((sum, [k, share]) => {
    const now = b.get(k)!.p, counts = among.get(k) ?? 0
    return sum + counts * (entropy(now) - entropy(squash(logit(now) + share * (ok ? RIGHT : WRONG))))
  }, 0)
  return found * right * cleared(true) + (1 - right) * cleared(false)
}

/**
 * The next question, or null when the check has what it needs: enough settled,
 * nothing left to ask, or as many parts asked as its size allows. It asks whatever should clear up the most,
 * so no fixed list of questions is needed and a small map takes few of them.
 */
export function nextQuestion(d: Derived): string | null {
  const skills = toCheck(d)
  if (!skills.length) return null
  const asked = current(d), done = new Set(asked.map((a) => a.skill)), b = standing(d), course = courseNow(d) ?? MIDDLE
  const among = new Map(skills.map((id) => [id, (below(skillById.get(id)!.course, course) ?? 0) < 0 ? AHEAD : 1]))
  const big = mostOf(skills.length) === MOST
  if (asked.length >= mostOf(skills.length)) return null
  if (skills.filter((id) => settled(b.get(id)!)).length >= (big ? BIG.enough : ENOUGH) * skills.length) return null
  let best: string | null = null, most = -Infinity
  for (const id of skills) {
    if (done.has(id)) continue
    const w = worth(id, b, among, big ? BIG.found : 1)
    if (w > most) { most = w; best = id }
  }
  return best
}

/** The part's one uncounted problem: a skill the check hasn't asked and isn't about to, so its answer can be held against the prediction. */
export function extraProblem(d: Derived, r: Rng): string | null {
  const skip = new Set([...current(d).map((a) => a.skill), nextQuestion(d)])
  const pool = toCheck(d).filter((id) => !skip.has(id))
  return pool.length ? r.pick(pool) : null
}

export const checkOpen = (d: Derived): boolean => toCheck(d).length > 0
/** Whether any question of the open check has been answered. */
export const checkBegun = (d: Derived): boolean => current(d).length > 0
/** Whether the open check is only for topics added since an earlier one was finished. */
export const checkIsLater = (d: Derived): boolean => checkOpen(d) && MATH_ORDER.some((id) => checkedStrand(d, strandOf(id)))
/** Placement questions answered on a study day; a day has at most one part. */
export const checkedOn = (d: Derived, day: number): boolean => (d.checks[MATH] ?? []).some((a) => a.day === day)

/** Once the check has what it needs: the skills it found known, and the strands it covered. */
export function outcome(d: Derived): { known: string[]; strands: string[] } | null {
  if (!checkOpen(d) || nextQuestion(d) !== null) return null
  const b = standing(d), skills = toCheck(d)
  return {
    known: skills.filter((id) => b.get(id)!.seen && b.get(id)!.p >= KNOWN && d.marks[id]?.placed === undefined && !d.cards[id]),
    strands: [...new Set(skills.map(strandOf))].map(strandMark),
  }
}

/** Not asked about, and not likely unknown either: its lesson opens with two quick questions, which can place it. */
export function unsure(d: Derived, id: string): boolean {
  const b = beliefsOf(d).get(id)
  return b !== undefined && b.p > UNKNOWN && !(d.checks[MATH] ?? []).some((a) => a.skill === id)
}
