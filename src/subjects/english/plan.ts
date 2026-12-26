// What English wants from a session: a part of its check, a lesson, or
// practice, plus its due reviews, by the rules math uses (math/plan.ts) with
// English's own order and pace. The day's plan (mental/plan.ts) decides whether
// there's room.

import { studyDay } from '../../engine/day.ts'
import { pref } from '../../engine/elo.ts'
import type { Derived } from '../../engine/fold.ts'
import { band, isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Block, Slot } from '../../engine/session.ts'
import { FTC } from '../ftc/catalog.ts'
import { MATH } from '../math/catalog.ts'
import { mathBeingLearned as beingLearned, MIN_CHECK, RECHECK_DAYS } from '../math/plan.ts'
import { MASTER_PREF, statusOf } from '../mental/catalog.ts'
import { VOCAB } from '../words/catalog.ts'
import { checkBegun, CHECKED, checkedCluster, checkedOn, checkOpen, isGap, PER_PART, questionsLeft, unsure } from './check.ts'
import { clusterOf, ENGLISH, ENGLISH_GRAPH, ENGLISH_ORDER, englishSeconds, levelOf, strandOf } from './catalog.ts'

/** Skills being learned at once. */
export const MAX_LEARNING_ENGLISH = 3
/** A lesson not passed this many study days after it started stops going first: longer than math's, since English's turns are further apart. */
export const ENGLISH_STUCK = 10
/** Clean answers in a row that pass a lesson: one more than math, since one choice in four is right by luck. */
export const ENGLISH_STREAK = 4
/** Seconds a check question takes, and reading an explanation with its two examples. */
export const ENGLISH_CHECK_S = 25, ENGLISH_EXPLAIN_S = 30

const inUse = (d: Derived, id: string, today: number) => ['learning', 'known'].includes(statusOf(d, id, today))

export function dueEnglish(d: Derived, today: number): string[] {
  return ENGLISH_ORDER.filter((id) => { const c = d.cards[id]; return c !== undefined && isDue(c, today) && !reviewedToday(c, today) })
    .sort((a, b) => d.cards[a].dueDay - d.cards[b].dueDay || ENGLISH_GRAPH.depth.get(b)! - ENGLISH_GRAPH.depth.get(a)!)
}

/** The parts of a sentence, a tenth of the lessons at most: naming them is a help to the rest, and not what editing is (decision 387). */
export const PARTS = 'a', PARTS_IN = 10
/** Whether fewer than nine lessons on other things have been taught since one on the parts of a sentence began. A skill its opening questions placed wasn't taught. */
function enoughParts(d: Derived): boolean {
  const last = Math.max(0, ...ENGLISH_ORDER.filter((id) => strandOf(id) === PARTS).map((id) => d.marks[id]?.started ?? 0))
  return last > 0 && ENGLISH_ORDER.filter((id) => strandOf(id) !== PARTS && (d.marks[id]?.started ?? 0) >= last && d.marks[id].placed === undefined).length < PARTS_IN - 1
}

/**
 * New skills in the order to teach them: gaps the check found first, then the
 * earlier school level, and within each, strands take turns. The parts of a
 * sentence wait behind everything else when there has been one lately.
 */
export function newEnglish(d: Derived, today: number): string[] {
  const last = new Map<string, number>()
  for (const id of ENGLISH_ORDER) last.set(strandOf(id), Math.max(last.get(strandOf(id)) ?? 0, d.marks[id]?.started ?? 0))
  const lastIn = (strand: string) => last.get(strand)!
  const gaps = new Map(CHECKED.map((c) => [c.id, isGap(d, c.first)])), gap = (id: string) => Number(gaps.get(clusterOf(id)))
  const wait = enoughParts(d) ? (id: string) => Number(strandOf(id) === PARTS) : () => 0
  return ENGLISH_ORDER.filter((id) => checkedCluster(d, clusterOf(id)) && statusOf(d, id, today) === 'new' && (ENGLISH_GRAPH.prereqs.get(id) ?? []).every((e) => inUse(d, e.id, today)))
    .sort((a, b) => wait(a) - wait(b) || gap(b) - gap(a) || levelOf(a) - levelOf(b) || lastIn(strandOf(a)) - lastIn(strandOf(b)))
}

export interface EnglishLesson { skill: string; continuing: boolean }
/** Go on with a lesson not passed yet, or start the next new skill: one a day, three being learned at most. A stuck lesson lets a new one go first every other day. */
export function chooseEnglish(d: Derived, today: number, opts: { paused: boolean; catchup: boolean }): EnglishLesson | null {
  if (opts.paused) return null
  const lessons = ENGLISH_ORDER.filter((id) => statusOf(d, id, today) === 'lesson')
  const stuck = (id: string) => lessons.includes(id) && today - (d.marks[id]?.started ?? today) >= ENGLISH_STUCK
  const going = lessons.find((id) => !stuck(id))
  if (going) return { skill: going, continuing: true }
  const room = !opts.catchup && ENGLISH_ORDER.filter((id) => beingLearned(d, id, today) && !stuck(id)).length < MAX_LEARNING_ENGLISH
    && !ENGLISH_ORDER.some((id) => d.marks[id]?.started === today && d.marks[id].placed === undefined)
  const next = room ? newEnglish(d, today)[0] : undefined
  if (lessons.length && (next === undefined || today % 2 === 0)) return { skill: lessons[0], continuing: true }
  return next === undefined ? null : { skill: next, continuing: false }
}

/** The lesson's fixed start; its questions are added one by one as it climbs. A skill the check left open begins with two questions. */
export function englishLessonSlots(d: Derived, id: string): Slot[] {
  const probe: Slot = { tech: id, role: 'probe', tier: 2 }
  return [...(d.marks[id]?.started === undefined && unsure(d, id) ? [probe, { ...probe, tier: 3 as const }] : []), { tech: id, role: 'explain', tier: 1 }]
}
/** About how long a lesson takes: reading, and six questions on the way up. */
export const englishLessonSeconds = (id: string): number => ENGLISH_EXPLAIN_S + 2 * (englishSeconds(id, 1) + englishSeconds(id, 2) + englishSeconds(id, 3))

/** Learned skills under the mastery bar: worth practicing. */
export function englishTargets(d: Derived, today: number): string[] {
  const th = d.subjects[ENGLISH]?.v ?? 0
  return ENGLISH_ORDER.filter((id) => statusOf(d, id, today) === 'learning' && pref(th, d.skills[id]?.v ?? 0) < MASTER_PREF)
    .sort((a, b) => (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0))
}
/** Two in a row on up to three skills, then a mixed round of what's been learned, so telling the mistakes apart is part of it. */
export function englishPractice(d: Derived, today: number, r: Rng): Slot[] {
  const focus = englishTargets(d, today).slice(0, 3)
  if (!focus.length) return []
  const pool = r.shuffle(ENGLISH_ORDER.filter((id) => statusOf(d, id, today) === 'learning')), last = focus.at(-1)!
  const mixed = pool.length > 1 ? [...pool.filter((id) => id !== last), last].slice(0, 6) : []
  return [...focus.flatMap((tech) => [0, 1].map((): Slot => ({ tech, role: 'practice', blocked: true }))), ...mixed.map((tech): Slot => ({ tech, role: 'practice' }))]
}

/** Faded skills, by the rule the other subjects use. */
export function fadedEnglish(d: Derived, now: Date, opts: { sch?: Schedulers; catchup: boolean }): string[] {
  const today = studyDay(now)
  return ENGLISH_ORDER.filter((id) => {
    if (!inUse(d, id, today)) return false
    if ((d.skills[id]?.last3.filter(Boolean).length ?? 0) >= 2) return true
    const card = d.cards[id]
    return !opts.catchup && opts.sch !== undefined && card !== undefined && band(opts.sch, card, now) === 'faded'
  })
}

/** Placed skills to look at again: ones never asked about first, then any untouched for a month. */
export function recheckEnglish(d: Derived, today: number): string[] {
  return ENGLISH_ORDER.filter((id) => {
    if (d.cards[id] || d.marks[id]?.placed === undefined || d.marks[id].placed === today) return false
    const last = d.skills[id]?.lastT
    return last === undefined || today - studyDay(new Date(last)) >= RECHECK_DAYS
  }).sort((a, b) => (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0) || ENGLISH_GRAPH.depth.get(b)! - ENGLISH_GRAPH.depth.get(a)!)
}

/** Part of the check, if it's open, hasn't run today, and fits in the time. */
export function englishCheckBlock(d: Derived, today: number, seconds: number): Block | null {
  if (!checkOpen(d) || checkedOn(d, today)) return null
  const left = questionsLeft(d), n = Math.min(PER_PART, left, Math.floor(seconds / ENGLISH_CHECK_S))
  if (n < Math.min(MIN_CHECK, left)) return null
  return { kind: 'check', subject: ENGLISH, slots: Array.from({ length: n }, (): Slot => ({ tech: ENGLISH, role: 'check', tier: 2 })), budgetS: null }
}

export type EnglishWant = { kind: 'check'; first: boolean } | { kind: 'lesson'; lesson: EnglishLesson; opening: boolean } | { kind: 'practice' }
/** What English would do with the deep part of today's session, or null when it has nothing worth doing. */
export function englishWants(d: Derived, today: number, opts: { paused: boolean; catchup: boolean }): EnglishWant | null {
  if (checkOpen(d)) {
    // A lesson part-way when more was added to the check is finished first.
    const lesson = checkedOn(d, today) ? null : chooseEnglish(d, today, opts)
    if (lesson?.continuing && today - (d.marks[lesson.skill]?.started ?? 0) < ENGLISH_STUCK) return { kind: 'lesson', lesson, opening: false }
    if (!checkedOn(d, today) && !opts.paused && !opts.catchup) return { kind: 'check', first: !checkBegun(d) }
    // On a day the check ran, the rest of English waits.
    if (checkedOn(d, today)) return null
  }
  const lesson = chooseEnglish(d, today, opts)
  if (lesson) return { kind: 'lesson', lesson, opening: englishLessonSlots(d, lesson.skill)[0].role === 'probe' }
  return englishTargets(d, today).length ? { kind: 'practice' } : null
}

/** Study days on or before yesterday with a deep part, newest first. An FTC dive's day is nobody's turn. */
function turns(d: Derived, today: number): { day: number; math: boolean; english: boolean; parts: boolean }[] {
  const of = (subject: string) => new Set(d.marks[subject]?.dives ?? [])
  const mine = of(ENGLISH), math = of(MATH), ftc = of(FTC), parts = of(VOCAB)
  return Object.entries(d.days).map(([k, v]) => [Number(k), v.ms] as const)
    .filter(([day, ms]) => day < today && ms > 0 && (mine.has(day) || math.has(day) || !ftc.has(day)))
    .map(([day]) => ({ day, math: math.has(day), english: mine.has(day), parts: parts.has(day) })).sort((a, b) => b.day - a.day)
}

/**
 * Whether it's English's turn: every fourth day with a deep part in a
 * ten-minute session, and every third while its check is open. When there's no
 * math, and in longer sessions, which have room for more than one deep part,
 * every other day. After a turn that went to word parts, the next comes a day
 * sooner in a ten-minute session, so that grammar gives up less for them.
 */
export const englishTurn = (d: Derived, today: number, every: 2 | 3 | 4): boolean => !turns(d, today).slice(0, every - 1).some((x, i) => x.english && !(every === 4 && i === 2 && x.parts))

/** Ten minutes with English on: math goes every other day, so mental math and English share the rest. */
export const mathAfter = (d: Derived, today: number): boolean => { const last = turns(d, today)[0]; return last === undefined || !last.math }

/** Slots in an order where neighbors are from different subjects where that's possible, each subject's own order kept. */
export function alternate<T>(xs: readonly T[], subject: (x: T) => string, before?: string): T[] {
  const left = new Map<string, T[]>()
  for (const x of xs) left.set(subject(x), [...(left.get(subject(x)) ?? []), x])
  const out: T[] = []
  let last = before
  while (out.length < xs.length) {
    // The subject with the most left goes next, unless it has just been: anything else would leave it bunched at the end.
    const [s] = [...left].filter(([, q]) => q.length).sort(([a, p], [b, q]) => Number(a === last) - Number(b === last) || q.length - p.length)[0]
    out.push(left.get(s)!.shift()!)
    last = s
  }
  return out
}
