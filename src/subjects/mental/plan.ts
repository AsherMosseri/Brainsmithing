// A day's mental-math session while it is the only subject (slice 1a).
// The numbers are the plan's: 10/20/30-minute sessions, reviews at most 40%,
// a 10-item warm-up round (4 learning, 4 review, 2 decoys), a lesson gate of
// 5 of 6 including the last 3, at most 2 tricks being learned at once.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import { band, isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import { logMedian } from '../../engine/timing.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Block, Mode, Plan, Slot } from '../../engine/session.ts'
import { EXPLANATIONS, MIX_INTRO } from '../../gen/mental/content.ts'
import { MIX_A } from '../../gen/mental/strandA.ts'
import { byId } from '../../gen/mental/index.ts'
import { beingLearned, GRAPH, needsPractice, ORDER, practiceTargets, probed, statusOf, type Status } from './catalog.ts'

export type Length = 10 | 20 | 30

/** Minutes per part of a session, by length. "deep" is the lesson or practice. */
export const MINUTES: Record<Length, { warmup: number; review: number; deep: number }> = {
  10: { warmup: 2, review: 4, deep: 4 },
  20: { warmup: 3, review: 8, deep: 9 },
  30: { warmup: 3, review: 12, deep: 15 },
}
export const LIGHT_MINUTES = 10
export const ROUND = { learning: 4, review: 4, decoy: 2 } as const
export const GATE = { items: 6, needed: 5, lastClean: 3 } as const
export const BASELINE_PER_TECH = 2
/** A lesson's untimed part takes about this long. */
export const LESSON_MINUTES = 5
/** A rebuild block: the explanation again, then 5 items. */
export const REBUILD_MINUTES = 2
export const REBUILD_P = [0.9, 0.9, 0.9, 0.8, 0.8] as const
export const MAX_LEARNING = 2
export const GAP_DAYS = 3
export const CATCHUP_FACTOR = 1.5
/** Seconds of reading feedback per item, on top of answering. */
export const FEEDBACK_S = 4

export interface DayInput {
  d: Derived
  now: Date
  len: Length
  /** After bedtime: light review only. */
  light: boolean
  /** Pause switch: no new tricks. */
  paused: boolean
  /** For the recall-based faded band; without it only surprise misses mark a trick faded. */
  sch?: Schedulers
}

/** Seconds per mental-math item including feedback, from Asher's own times when there are some. */
export function itemSeconds(d: Derived): number {
  // Every trick's times (medianMs would keep only the last 20, all from the last trick listed).
  const m = logMedian(ORDER.flatMap((id) => d.skills[id]?.times ?? []))
  return Math.round((m === null ? 8 : m / 1000) + FEEDBACK_S)
}

export function statuses(d: Derived, today: number): Map<string, Status> {
  return new Map(ORDER.map((id) => [id, statusOf(d, id, today)]))
}

/** Due technique cards, oldest due first, and the most advanced first within a day (so implicit credit lands first). */
export function dueTechs(d: Derived, today: number): string[] {
  return ORDER.filter((id) => {
    const c = d.cards[id]
    return c !== undefined && isDue(c, today) && !reviewedToday(c, today)
  }).sort((a, b) => d.cards[a].dueDay - d.cards[b].dueDay || (GRAPH.depth.get(b) ?? 0) - (GRAPH.depth.get(a) ?? 0))
}

export interface LessonPick {
  tech: string
  continuing: boolean
}

/** Continue a started lesson, or start the next new trick whose prerequisites are being learned or known. */
export function chooseLesson(d: Derived, today: number, opts: { paused: boolean; catchup: boolean }): LessonPick | null {
  if (opts.paused) return null
  const st = statuses(d, today)
  const continuing = ORDER.find((id) => st.get(id) === 'lesson')
  if (continuing) return { tech: continuing, continuing: true }
  if (opts.catchup) return null
  const learning = ORDER.filter((id) => beingLearned(d, id, today)).length
  if (learning >= MAX_LEARNING) return null
  // One new trick a day while mental math is the only subject (my call).
  if (ORDER.some((id) => d.marks[id]?.started === today)) return null
  const next = readyNew(d, today)[0]
  return next ? { tech: next, continuing: false } : null
}

/** New tricks whose prerequisites are being learned or known, in curriculum order. */
export function readyNew(d: Derived, today: number): string[] {
  const st = statuses(d, today)
  const ready = (id: string) => (GRAPH.prereqs.get(id) ?? []).every((e) => ['learning', 'known'].includes(st.get(e.id)!))
  return ORDER.filter((id) => st.get(id) === 'new' && probed(d, id) && ready(id))
}

/**
 * Faded tricks: 2 surprise misses in the last 3 attempts, or recall under
 * retention minus 0.30. During catch-up only surprise misses count, so a
 * long-unseen card gets its normal review first and only a miss rebuilds it.
 */
export function fadedTechs(d: Derived, now: Date, opts: { sch?: Schedulers; catchup: boolean }): string[] {
  const today = studyDay(now)
  return ORDER.filter((id) => {
    const s = statusOf(d, id, today)
    if (s !== 'learning' && s !== 'known') return false
    if ((d.skills[id]?.last3.filter(Boolean).length ?? 0) >= 2) return true
    const card = d.cards[id]
    return !opts.catchup && opts.sch !== undefined && card !== undefined && band(opts.sch, card, now) === 'faded'
  })
}

/** Re-teach, then 3 items at 0.90 and 2 at 0.80. Elo-only practice: never an FSRS review. */
export function rebuildSlots(tech: string): Slot[] {
  return [{ tech, role: 'explain', tier: 1 }, ...REBUILD_P.map((pt): Slot => ({ tech, role: 'practice', pt }))]
}

export function lessonSlots(tech: string): Slot[] {
  return [
    { tech, role: 'explain', tier: 1 },
    { tech, role: 'example', tier: 1, fade: 1 },
    { tech, role: 'example', tier: 1, fade: 2 },
    ...Array.from({ length: GATE.items }, (_, i): Slot => ({
      tech, role: 'gate', tier: i < 2 ? 1 : 2, stepsHelp: i < GATE.items - GATE.lastClean,
    })),
  ]
}

export function baselineSlots(): Slot[] {
  return Array.from({ length: BASELINE_PER_TECH }, () => ORDER.map((tech): Slot => ({ tech, role: 'baseline', tier: 2 }))).flat()
}

/** How many of `tech` would end `out` in a row with one more added. */
function runWith(out: readonly Slot[], tech: string): number {
  let n = 1
  for (let i = out.length - 1; i >= 0 && out[i].tech === tech; i--) n++
  return n
}

/**
 * Whether slots with these counts per technique can still be ordered with none
 * more than twice in a row, after `run` of `last`. Exact: each technique needs
 * enough others to break it into pairs, and `last` can open with only 2 - run.
 */
export function arrangeable(counts: ReadonlyMap<string, number>, last?: string, run = 0): boolean {
  let n = 0
  for (const c of counts.values()) n += c
  for (const [tech, c] of counts) if (c > (tech === last ? Math.max(0, 2 - run) : 2) + 2 * (n - c)) return false
  return true
}

/**
 * Reorder so no technique appears more than twice in a row (a decoy counts as
 * its technique), keeping the order otherwise: each step takes the first slot
 * after which the rest can still be arranged. `after` is what comes just
 * before, so a round doesn't open with a third of the trick before it. When no
 * such order exists (one trick alone), it does the best it can.
 */
export function spread(slots: readonly Slot[], after: readonly Slot[] = []): Slot[] {
  const out = [...after]
  const rest = [...slots]
  const counts = new Map<string, number>()
  for (const s of rest) counts.set(s.tech, (counts.get(s.tech) ?? 0) + 1)
  while (rest.length) {
    let pick = -1, fallback = -1
    for (let i = 0; i < rest.length && pick === -1; i++) {
      const { tech } = rest[i]
      const run = runWith(out, tech)
      if (run > 2) continue
      if (fallback === -1) fallback = i
      counts.set(tech, counts.get(tech)! - 1)
      if (arrangeable(counts, tech, run)) pick = i
      counts.set(tech, counts.get(tech)! + 1)
    }
    const [s] = rest.splice(pick !== -1 ? pick : Math.max(0, fallback), 1)
    counts.set(s.tech, counts.get(s.tech)! - 1)
    out.push(s)
  }
  return out.slice(after.length)
}

/** n slots' techniques taken in turn from a shuffled pool, so none is over-picked. */
const dealt = (pool: readonly string[], n: number, r: Rng): string[] => {
  const order = r.shuffle(pool)
  return order.length ? Array.from({ length: n }, (_, i) => order[i % order.length]) : []
}

/**
 * The warm-up round: 4 learning, 4 review (due ones first) and 2 decoys. A
 * technique the placement check hasn't seen gets a probe pair in place of two
 * review items. Empty when nothing has been learned or placed yet.
 */
export function warmupSlots(d: Derived, today: number, r: Rng): Slot[] {
  const st = statuses(d, today)
  const learning = ORDER.filter((id) => st.get(id) === 'learning')
  const known = ORDER.filter((id) => st.get(id) === 'known')
  if (learning.length + known.length === 0) return []
  const due = new Set(dueTechs(d, today))
  const staleFirst = (ids: string[]) => [...ids].sort((a, b) =>
    Number(due.has(b)) - Number(due.has(a)) || (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0))
  const cycle = (ids: string[], n: number) => (ids.length ? Array.from({ length: n }, (_, i) => ids[i % ids.length]) : [])
  const learnPick = cycle(staleFirst(learning), ROUND.learning)
  const ready = (id: string) => (GRAPH.prereqs.get(id) ?? []).every((e) => ['learning', 'known'].includes(st.get(e.id)!))
  const probe = ORDER.find((id) => st.get(id) === 'new' && !probed(d, id) && ready(id))
  const reviewN = ROUND.review + (ROUND.learning - learnPick.length) - (probe ? 2 : 0)
  const reviewPool = staleFirst(known.length ? known : learning)
  const reviewPick = cycle(reviewPool, Math.max(0, reviewN))
  const decoyPool = [...learning, ...known].filter((id) => byId.get(id)?.decoy)
  const decoys = dealt(decoyPool, ROUND.decoy, r)
  const slots: Slot[] = [
    ...learnPick.map((tech): Slot => ({ tech, role: 'practice' })),
    ...reviewPick.map((tech): Slot => ({ tech, role: 'review' })),
    ...decoys.map((tech): Slot => ({ tech, role: 'decoy', decoy: true })),
  ]
  const mixed = spread(r.shuffle(slots))
  // Probes go first, as a pair, so a miss can stop the branch before it's used elsewhere.
  return probe ? [{ tech: probe, role: 'probe', tier: 2 }, { tech: probe, role: 'probe', tier: 2 }, ...mixed] : mixed
}

/**
 * Practice sized to need (decision 49): 3 in a row for each trick that needs
 * work, then one mixed round across every trick so far, which doesn't open
 * with the last blocked trick. No filler: when nothing needs work, it's the
 * mixed round alone, and planDay skips it.
 */
export function practiceSlots(d: Derived, today: number, r: Rng, n = 40): Slot[] {
  const st = statuses(d, today)
  const pool = ORDER.filter((id) => st.get(id) === 'learning' || st.get(id) === 'known')
  if (pool.length === 0) return []
  const blocked = practiceTargets(d, today).flatMap((tech) => Array.from({ length: 3 }, (): Slot => ({ tech, role: 'practice', blocked: true })))
  const decoyPool = pool.filter((id) => byId.get(id)?.decoy)
  const round: Slot[] = [
    ...dealt(pool, 8, r).map((tech): Slot => ({ tech, role: 'practice' })),
    ...dealt(decoyPool, 2, r).map((tech): Slot => ({ tech, role: 'decoy', decoy: true })),
  ]
  return [...blocked, ...spread(r.shuffle(round), blocked)].slice(0, n)
}

/**
 * Days since Asher last answered anything (0 when today already has answers).
 * A paused session that never formally ended still counts as a day studied;
 * the last session end stands in only when no answer is on record.
 */
export function gapDays(d: Derived, today: number): number {
  let lastT = 0
  for (const s of Object.values(d.skills)) lastT = Math.max(lastT, s.lastT)
  const last = lastT > 0 ? studyDay(new Date(lastT)) : d.lastEnd?.day
  return last === undefined ? 0 : Math.max(0, today - last)
}

/** Mean explicit reviews per active day over the last 28 days. */
export function avgReviews(d: Derived, today: number): number {
  const active = Object.entries(d.days).filter(([k, v]) => Number(k) > today - 28 && Number(k) < today && v.ms > 0)
  return active.length ? active.reduce((s, [, v]) => s + v.rv, 0) / active.length : 0
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function planDay(input: DayInput, r: Rng): Plan {
  const { d, len, light, paused } = input
  const today = studyDay(input.now)
  const secs = itemSeconds(d)
  const due = dueTechs(d, today)
  const anyMental = ORDER.some((id) => d.skills[id] !== undefined)

  if (light) {
    const cap = Math.floor((LIGHT_MINUTES * 60) / secs)
    const slots = due.slice(0, cap).map((tech): Slot => ({ tech, role: 'review' }))
    const line = slots.length
      ? `Light review: ${plural(slots.length, 'trick', 'tricks')}, then done for today.`
      : 'Nothing due. Done for today; this keeps until tomorrow.'
    return {
      mode: 'light', due: due.length, planned: slots.length, line,
      minutes: Math.max(1, Math.round((slots.length * secs) / 60)),
      blocks: slots.length ? [{ kind: 'review', slots, budgetS: LIGHT_MINUTES * 60 }] : [],
    }
  }

  if (!anyMental) {
    const base = baselineSlots()
    // The first trick is picked once the baseline shows what's already known (Pause skips it).
    const blocks: Block[] = [{ kind: 'baseline', slots: base, budgetS: null }]
    if (!paused) blocks.push({ kind: 'lesson', slots: [], budgetS: null, defer: 'lesson' })
    return {
      mode: 'first', due: 0, planned: 0,
      line: paused ? 'A quick mental-math check to see what you already know.' : 'A quick mental-math check to see what you already know, then your first trick.',
      minutes: Math.round((base.length * secs) / 60) + (paused ? 0 : LESSON_MINUTES),
      blocks,
    }
  }

  const m = MINUTES[len]
  const catchup = gapDays(d, today) >= GAP_DAYS || d.settings.catchup?.val === true
  let reviewCap = Math.floor((m.review * 60) / secs)
  // With no review days in the last 28 there's no average to scale, so the session's own cap holds.
  const avg = avgReviews(d, today)
  if (catchup && avg > 0) reviewCap = Math.min(reviewCap, Math.max(1, Math.round(CATCHUP_FACTOR * avg)))

  // One faded trick a session gets a rebuild; a new trick waits a day when there is one.
  const rebuild = fadedTechs(d, input.now, { sch: input.sch, catchup }).find((id) => d.marks[id]?.rebuilt !== today)
  const pick = chooseLesson(d, today, { paused, catchup })
  const lesson = rebuild && pick && !pick.continuing ? null : pick
  const blocks: Block[] = []
  // On a day a new trick starts, its lesson replaces the warm-up round.
  const warm = lesson && !lesson.continuing ? [] : warmupSlots(d, today, r)
  // Due items in the warm-up are that day's reviews; they count against the cap.
  const dueInWarm = due.filter((id) => warm.some((s) => s.tech === id && !s.decoy && s.role !== 'probe'))
  const warmDue = dueInWarm.slice(0, reviewCap)
  if (warm.length) blocks.push({ kind: 'warmup', slots: warm, budgetS: Math.max(m.warmup * 60, warm.length * secs) })
  const reviewList = due.filter((id) => !warmDue.includes(id)).slice(0, Math.max(0, reviewCap - warmDue.length))
  if (reviewList.length) blocks.push({ kind: 'review', slots: reviewList.map((tech): Slot => ({ tech, role: 'review' })), budgetS: m.review * 60 })
  const unusedReview = Math.max(0, m.review * 60 - (warmDue.length + reviewList.length) * secs)
  let deepS = m.deep * 60 + unusedReview
  if (rebuild) {
    blocks.push({ kind: 'rebuild', tech: rebuild, slots: rebuildSlots(rebuild), budgetS: null })
    deepS -= REBUILD_MINUTES * 60
  }
  if (lesson) {
    blocks.push({ kind: 'lesson', tech: lesson.tech, slots: lessonSlots(lesson.tech), budgetS: null })
    deepS -= LESSON_MINUTES * 60
  }
  const practiceWorthIt = needsPractice(d, today)
  if (deepS >= 120 && practiceWorthIt) {
    const practice = practiceSlots(d, today, r)
    if (practice.length) blocks.push({ kind: 'practice', slots: practice, budgetS: deepS })
  }

  const planned = warmDue.length + reviewList.length
  const parts: string[] = []
  if (warm.length) parts.push('a mental-math warm-up')
  if (reviewList.length) parts.push(`${plural(reviewList.length, 'trick', 'tricks')} to review`)
  if (rebuild) parts.push(`a refresher on ${byId.get(rebuild)!.title.toLowerCase()}`)
  const title = lesson ? byId.get(lesson.tech)!.title.toLowerCase() : ''
  const deep = lesson ? (lesson.continuing ? `back to ${title}` : `a new trick: ${title}`)
    : blocks.some((b) => b.kind === 'practice') ? 'practice' : ''
  let line = parts.length ? parts.join(', ') : ''
  if (deep) line = line ? `${line}, then ${deep}` : deep
  line = line ? line[0].toUpperCase() + line.slice(1) + '.' : 'Nothing to do today. This keeps until tomorrow.'
  if (!lesson && !practiceWorthIt && blocks.length) line += ' Everything else is solid, so that’s all for today.'
  const mode: Mode = catchup ? 'catchup' : 'normal'
  // A session grades every due trick it serves outside a rebuild or lesson (the
  // warm-up and practice too, not just the review list), so that's its pace.
  const served = (b: Block) => (b.kind === 'warmup' || b.kind === 'review' || b.kind === 'practice' ? b.slots.slice(0, Math.floor((b.budgetS ?? Infinity) / secs)) : [])
  const reaches = due.filter((id) => blocks.some((b) => served(b).some((s) => s.tech === id && !s.decoy && s.role !== 'probe'))).length
  if (catchup && due.length > reaches) {
    const sessions = Math.ceil(due.length / Math.max(1, reaches))
    line = `Catching up: about ${plural(sessions, 'session', 'sessions')} left. ${line}`
  }
  // A block ends when its items run out or its budget does, whichever comes first.
  const minutes = Math.round(blocks.reduce((s, b) => s + (b.kind === 'lesson' ? LESSON_MINUTES * 60 : b.kind === 'rebuild' ? REBUILD_MINUTES * 60 : Math.min(b.budgetS ?? Infinity, b.slots.length * secs)), 0) / 60)
  return { mode, blocks, minutes, line, due: due.length, planned }
}

// ---------- swapping a block ----------

export interface Alternative {
  /** Shown on the swap button, e.g. "Focus on Make a ten". */
  label: string
  block: Block
  /** What the round is, shown when it's picked (the pick-your-method round's A15 introduction). */
  intro?: string
}

/** The weakest trick in use: lowest skill estimate, then the longest unseen. */
export function weakest(d: Derived, today: number): string | null {
  const st = statuses(d, today)
  const pool = ORDER.filter((id) => st.get(id) === 'learning' || st.get(id) === 'known')
  if (!pool.length) return null
  return [...pool].sort((a, b) => (d.skills[a]?.v ?? 0) - (d.skills[b]?.v ?? 0) || (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0))[0]
}

/** A "pick your method" round: every trick in use mixed, about 3 in 10 decoys or no-trick items. */
export function mixedSlots(d: Derived, today: number, r: Rng, n: number): Slot[] {
  const st = statuses(d, today)
  // The pick-your-method round is strand A's addition and subtraction methods (MIX_A), so A14's yes/no check stays out.
  const pool = ORDER.filter((id) => (MIX_A as readonly string[]).includes(id) && (st.get(id) === 'learning' || st.get(id) === 'known'))
  if (!pool.length) return []
  const decoyPool = pool.filter((id) => byId.get(id)?.decoy)
  const decoys = decoyPool.length ? Math.round(n * 0.3) : 0
  const slots: Slot[] = [
    ...dealt(pool, n - decoys, r).map((tech): Slot => ({ tech, role: 'practice' })),
    ...dealt(decoyPool, decoys, r).map((tech): Slot => ({ tech, role: 'decoy', decoy: true })),
  ]
  return spread(r.shuffle(slots))
}

/**
 * Up to 2 alternatives for a block that hasn't started. Review and placement
 * blocks have none: the scheduler owns review timing, and placement runs once.
 */
export function alternatives(b: Block, d: Derived, now: Date, r: Rng): Alternative[] {
  if (b.defer || b.kind === 'review' || b.kind === 'baseline' || b.kind === 'rebuild') return []
  const today = studyDay(now)
  const size = b.slots.length
  const out: Alternative[] = []
  const weak = weakest(d, today)
  if (b.kind === 'lesson') {
    const continuing = b.tech !== undefined && statuses(d, today).get(b.tech) === 'lesson'
    const other = continuing ? undefined : readyNew(d, today).find((id) => id !== b.tech)
    if (other) out.push({ label: `Learn ${byId.get(other)!.title} instead`, block: { kind: 'lesson', tech: other, slots: lessonSlots(other), budgetS: null } })
    const practice = practiceSlots(d, today, r)
    if (practice.length) out.push({ label: 'Practice instead', block: { kind: 'practice', slots: practice, budgetS: LESSON_MINUTES * 60 } })
    return out
  }
  if (weak) out.push({ label: `Focus on ${byId.get(weak)!.title}`, block: { kind: b.kind, slots: Array.from({ length: size }, (): Slot => ({ tech: weak, role: 'practice', blocked: true })), budgetS: b.budgetS } })
  const mixed = mixedSlots(d, today, r, size)
  if (mixed.length) out.push({ label: 'Pick-your-method round', block: { kind: b.kind, slots: mixed, budgetS: b.budgetS }, intro: EXPLANATIONS.get(MIX_INTRO)?.explanation })
  return out
}

/** The plan with block i swapped (from the home screen, before Begin). */
export function swapBlock(plan: Plan, i: number, alt: Alternative): Plan {
  return { ...plan, blocks: plan.blocks.map((b, k) => (k === i ? alt.block : b)) }
}

