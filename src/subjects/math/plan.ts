// What math wants from a session: a part of its check, a lesson, or practice,
// plus its due reviews. The day's plan (mental/plan.ts) decides whether there's
// room, and gives it a time budget that the runner holds it to.

import type { Derived } from '../../engine/fold.ts'
import { pref } from '../../engine/elo.ts'
import { studyDay } from '../../engine/day.ts'
import { band, isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Block, Slot } from '../../engine/session.ts'
import { mathById, skillById } from '../../gen/math/index.ts'
import type { Kinds } from '../../gen/math/types.ts'
import { FTC } from '../ftc/catalog.ts'
import { beingLearned, MASTER_PREF, ORDER, statusOf, type Status } from '../mental/catalog.ts'
import { checkedOn, checkedStrand, checkBegun, checkOpen, CHECK_TIER, PER_PART, unsure } from './check.ts'
import { alongside, below, courseNow, MATH, MATH_FEEDBACK_S, MATH_GRAPH, MATH_ORDER, mathSeconds, strandOf } from './catalog.ts'
import { CLIMB } from './lesson.ts'

/** Skills being learned at once (taught, and not yet back right on a later day). */
export const MAX_LEARNING_MATH = 3
/** A lesson not passed this many study days after it started stops going first. */
export const STUCK_DAYS = 4
/** Of every 3 new skills from the classes, 2 fill gaps while there are any. */
export const GAPS_IN = 3
/** Of every 4 new skills, 1 is from statistics, discrete math or contests, while there's one to teach. */
export const ALONGSIDE_IN = 4
/** A part of the check needs room for at least this many questions. */
export const MIN_CHECK = 5
/** Seconds a check question takes, the learner thinking included. */
export const CHECK_S = 35
/** Seconds to read an explanation and its example. */
export const EXPLAIN_S = 40
/** A placed skill untouched this long gets a question in the review. */
export const RECHECK_DAYS = 30

export const mathStatus = (d: Derived, id: string, today: number): Status => statusOf(d, id, today)
/**
 * Being learned: taught, and not yet back right on a later day. A right answer
 * on a skill built on this one can be what brings it back (the credit for it
 * is a review too, and moves the next one weeks on), so that counts. Waiting
 * for a problem of its own would hold a place for months in a long chain.
 */
export function mathBeingLearned(d: Derived, id: string, today: number): boolean {
  if (!beingLearned(d, id, today)) return false
  const passed = d.marks[id]?.passed, last = d.cards[id]?.lastDay ?? null, own = d.hist[id]?.at(-1)?.day ?? 0
  return !(passed !== undefined && last !== null && last > passed && last > own)
}
const inUse = (s: Status) => s === 'learning' || s === 'known'

/** Due math skills, oldest due first, the most advanced first within a day (so its credit lands before the ones under it). */
export function dueMath(d: Derived, today: number): string[] {
  return MATH_ORDER.filter((id) => { const c = d.cards[id]; return c !== undefined && isDue(c, today) && !reviewedToday(c, today) })
    .sort((a, b) => d.cards[a].dueDay - d.cards[b].dueDay || MATH_GRAPH.depth.get(b)! - MATH_GRAPH.depth.get(a)!)
}

/** Skills that can be taught now: new, in a strand that's been checked, with everything they build on known or being learned. */
export function readyMath(d: Derived, today: number): string[] {
  return MATH_ORDER.filter((id) => checkedStrand(d, strandOf(id)) && mathStatus(d, id, today) === 'new'
    && (MATH_GRAPH.prereqs.get(id) ?? []).every((e) => inUse(mathStatus(d, e.id, today))))
}

/**
 * New skills in the order to teach them. Gaps (skills from classes before the
 * current one) come first, two for every one from the current class. A later
 * class waits for both, whatever its skills build on: adding matrices needs
 * nothing past adding below 0, and comes in precalculus all the same. Once
 * nothing of the current class is left to begin, the next one takes its turns,
 * up to calculus after all of precalculus. Statistics, discrete math and
 * contest problems are outside the usual sequence of classes. They go alongside, one new skill in four,
 * each once what it builds on has come back right on a later day; otherwise
 * they wait behind the class. Within each, strands take turns: the
 * one whose last new skill is longest ago leads, in map order. With no class
 * given, everything from the classes takes turns, and calculus comes last.
 */
export function newMath(d: Derived, today: number): string[] {
  const now = courseNow(d), started = (id: string) => d.marks[id]?.started ?? 0
  const lastIn = (strand: string) => Math.max(0, ...MATH_ORDER.filter((id) => strandOf(id) === strand).map(started))
  const ready = readyMath(d, today).sort((a, b) => lastIn(strandOf(a)) - lastIn(strandOf(b)))
  const recent = MATH_ORDER.filter((id) => started(id) > 0).sort((a, b) => started(b) - started(a))
  // Alongside the classes, on what's firm: known, or taught and right again since.
  const firm = (id: string) => (MATH_GRAPH.prereqs.get(id) ?? []).every((e) => !mathBeingLearned(d, e.id, today))
  const side = ready.filter(alongside), sure = side.filter(firm), unsteady = side.filter((id) => !firm(id))
  // With no class given, all of the classes' skills are one list, but calculus, which waits for the rest.
  const under = (id: string) => below(skillById.get(id)!.course, now) ?? (skillById.get(id)!.course === 'calc' ? -1 : 0), gap = (id: string) => under(id) > 0
  const main = ready.filter((id) => !alongside(id)), gaps = main.filter(gap), here = main.filter((id) => under(id) === 0), later = main.filter((id) => under(id) < 0).sort((a, b) => under(b) - under(a))
  const left = here.length > 0 || MATH_ORDER.some((id) => !alongside(id) && under(id) === 0 && mathStatus(d, id, today) === 'new')
  const turn = left ? here : later.filter((id) => under(id) === -1), rest = later.filter((id) => !turn.includes(id))
  const last = recent.filter((id) => !alongside(id)).slice(0, GAPS_IN - 1)
  const classes = last.length === GAPS_IN - 1 && last.every(gap) ? [...turn, ...gaps] : [...gaps, ...turn]
  const lately = recent.slice(0, ALONGSIDE_IN - 1), due = lately.length === ALONGSIDE_IN - 1 && !lately.some(alongside)
  return [...(due ? [...sure, ...classes] : [...classes, ...sure]), ...unsteady, ...rest]
}

export interface MathLesson { skill: string; continuing: boolean }

/** Go on with a lesson not passed yet, or start the next new skill (one a day; one placed by its opening questions wasn't new). A lesson that's stuck lets a new one go first. */
export function chooseMath(d: Derived, today: number, opts: { paused: boolean; catchup: boolean }): MathLesson | null {
  if (opts.paused) return null
  const open = MATH_ORDER.filter((id) => mathStatus(d, id, today) === 'lesson')
  // Only a lesson not passed can be stuck: a passed one still counts as being learned.
  const stuck = (id: string) => open.includes(id) && today - (d.marks[id]?.started ?? today) >= STUCK_DAYS
  const going = open.find((id) => !stuck(id))
  if (going) return { skill: going, continuing: true }
  const room = !opts.catchup && MATH_ORDER.filter((id) => mathBeingLearned(d, id, today) && !stuck(id)).length < MAX_LEARNING_MATH
    && !MATH_ORDER.some((id) => d.marks[id]?.started === today && d.marks[id].placed === undefined)
  const next = room ? newMath(d, today)[0] : undefined
  // A stuck lesson comes round again every other day, or whenever there's nothing new.
  if (open.length && (next === undefined || today % 2 === 0)) return { skill: open[0], continuing: true }
  return next === undefined ? null : { skill: next, continuing: false }
}

/**
 * The lesson's fixed start; its problems are added one by one as it climbs
 * (lesson.ts). A skill the check couldn't settle opens with two questions. One
 * with kinds of problem has an example of each kind its first tier can ask,
 * two at most (the climb brings in the rest); any other has two of the same.
 */
export function mathLessonSlots(d: Derived, id: string): Slot[] {
  const kinds = mathById.get(id)?.kinds
  const probe: Slot = { tech: id, role: 'probe', tier: CHECK_TIER }
  return [
    ...(d.marks[id]?.started === undefined && unsure(d, id) ? [probe, { ...probe }] : []),
    { tech: id, role: 'explain', tier: 1 },
    ...(kinds ? openers(kinds).map((x): Slot => ({ tech: id, role: 'example', tier: 1, fade: 1, ...x }))
      : [{ tech: id, role: 'example', tier: 1, fade: 1 }, { tech: id, role: 'example', tier: 1, fade: 2 }] as Slot[]),
  ]
}
/** The examples after the explanation: the first tier's other kinds, or one more of the only one. */
const openers = ([[lead, ...others]]: Kinds): Pick<Slot, 'kinds' | 'fresh'>[] =>
  others.length ? others.slice(0, OPENERS).map((k) => ({ kinds: [k], fresh: true })) : [{ kinds: [lead] }]

/** The most a lesson is planned for. One with longer problems, like three equations in three unknowns, has time for a clean climb, and otherwise goes on another day. */
export const LESSON_MOST_S = 480
/** Examples right after an explanation, at most. */
const OPENERS = 2
/** How many examples a lesson is likely to have at each tier: one of each kind a clean climb meets. */
const examples = (id: string, atTop: number): [number, number, number] => {
  const kinds = mathById.get(id)?.kinds
  return kinds ? [openers(kinds).length, Math.min(1, kinds[1].length), Math.min(atTop, kinds[2].length)] : [2, 0, 0]
}
/** About how long a lesson takes: reading, its examples, and six problems on the way up. */
export const lessonSeconds = (id: string): number => {
  const [one, two, three] = examples(id, 2)
  return Math.min(LESSON_MOST_S, EXPLAIN_S + (one + 1) * mathSeconds(id, 1) + (two + 2) * mathSeconds(id, 2) + (three + 3) * mathSeconds(id, 3))
}
/** How many clean answers at the top pass a skill: two, or one where even a clean climb to two would run past the longest lesson there is. The first review comes the next day either way. */
export const topNeeded = (id: string): number => {
  const [one, two, three] = examples(id, 1)
  return EXPLAIN_S + (one + 1) * mathSeconds(id, 1) + (two + 1) * mathSeconds(id, 2) + (three + CLIMB.atTop) * mathSeconds(id, 3) > LESSON_MOST_S ? 1 : CLIMB.atTop
}

/** Learned skills under the mastery bar: worth practising. */
export function mathTargets(d: Derived, today: number): string[] {
  const th = d.subjects[MATH]?.v ?? 0
  return MATH_ORDER.filter((id) => mathStatus(d, id, today) === 'learning' && pref(th, d.skills[id]?.v ?? 0) < MASTER_PREF)
    .sort((a, b) => (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0))
}

/** Practice sized to need: three in a row on up to three skills, then a mixed round of what's been learned. */
export function mathPractice(d: Derived, today: number, r: Rng): Slot[] {
  const focus = mathTargets(d, today).slice(0, 3)
  if (!focus.length) return []
  const pool = r.shuffle(MATH_ORDER.filter((id) => mathStatus(d, id, today) === 'learning')), last = focus.at(-1)
  const mixed = pool.length > 1 ? [...pool.filter((id) => id !== last), last!].slice(0, 5) : []
  return [
    ...focus.flatMap((tech) => Array.from({ length: 3 }, (): Slot => ({ tech, role: 'practice', blocked: true }))),
    ...mixed.map((tech): Slot => ({ tech, role: 'practice' })),
  ]
}

/** Faded skills, by the rule mental math uses: two surprise misses in the last three, or recall far under target (not in catch-up). */
export function fadedMath(d: Derived, now: Date, opts: { sch?: Schedulers; catchup: boolean }): string[] {
  const today = studyDay(now)
  return MATH_ORDER.filter((id) => {
    if (!inUse(mathStatus(d, id, today))) return false
    if ((d.skills[id]?.last3.filter(Boolean).length ?? 0) >= 2) return true
    const card = d.cards[id]
    return !opts.catchup && opts.sch !== undefined && card !== undefined && band(opts.sch, card, now) === 'faded'
  })
}

/**
 * Placed skills to look at again: the check mostly infers them, so one never
 * asked about comes first, then any untouched for a month. A miss, and another
 * on its twin, turns one into a card to learn.
 */
export function recheckMath(d: Derived, today: number): string[] {
  return MATH_ORDER.filter((id) => {
    if (d.cards[id] || d.marks[id]?.placed === undefined || d.marks[id].placed === today) return false
    const last = d.skills[id]?.lastT
    return last === undefined || today - studyDay(new Date(last)) >= RECHECK_DAYS
  }).sort((a, b) => (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0) || MATH_GRAPH.depth.get(b)! - MATH_GRAPH.depth.get(a)!)
}

/** Part of the check, if it's open, hasn't run today, and fits in the time. */
export function checkBlock(d: Derived, today: number, seconds: number): Block | null {
  if (!checkOpen(d) || checkedOn(d, today)) return null
  const n = Math.min(PER_PART, Math.floor(seconds / CHECK_S))
  if (n < MIN_CHECK) return null
  // One place in the middle is the uncounted problem.
  const slots = Array.from({ length: n }, (_, i): Slot => ({ tech: MATH, role: i === Math.floor(n / 2) ? 'calib' : 'check', tier: CHECK_TIER }))
  return { kind: 'check', subject: MATH, slots, budgetS: seconds }
}

export const mathTitle = (id: string): string => skillById.get(id)!.title.toLowerCase()

export type MathWant =
  | { kind: 'check'; first: boolean }
  | { kind: 'lesson'; lesson: MathLesson }
  | { kind: 'practice' }

/** What math would do with the deep part of today's session, or null when it has nothing worth doing. */
export function mathWants(d: Derived, today: number, opts: { paused: boolean; catchup: boolean }): MathWant | null {
  if (!opts.paused && !opts.catchup && checkOpen(d) && !checkedOn(d, today)) return { kind: 'check', first: !checkBegun(d) }
  // On a day the check ran, the rest of math waits.
  if (checkedOn(d, today) && checkOpen(d)) return null
  const lesson = chooseMath(d, today, opts)
  if (lesson) return { kind: 'lesson', lesson }
  return mathTargets(d, today).length ? { kind: 'practice' } : null
}

/** A new trick that has waited this many days goes first, whatever the turns say. */
export const TRICK_WAIT = 7

/**
 * Turns, for a session with room for one deep part: math takes two, then
 * mental math has one. An FTC dive's day is nobody's turn, or a weekly dive
 * landing on mental math's day would keep new tricks waiting for good.
 */
export function mathTurn(d: Derived, today: number, newTrick: boolean): boolean {
  if (newTrick && today - Math.max(0, ...ORDER.map((id) => d.marks[id]?.started ?? 0)) >= TRICK_WAIT) return false
  const math = new Set(d.marks[MATH]?.dives ?? []), ftc = new Set(d.marks[FTC]?.dives ?? [])
  const days = Object.entries(d.days).map(([k, v]) => [Number(k), v.ms] as const)
    .filter(([day, ms]) => day < today && ms > 0 && (math.has(day) || !ftc.has(day))).map(([day]) => day).sort((a, b) => b - a).slice(0, 2)
  return days.length < 2 || !days.every((day) => math.has(day))
}

export { mathById, MATH_FEEDBACK_S }
