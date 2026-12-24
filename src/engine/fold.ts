// Derived state is a pure, versioned fold over the event log in canonical
// order, with corrections applied first. Any two devices holding the same
// events (and the same skill graph) compute the same state.

import { NOT_LEARNED, type Input, type Stored } from '../sync/events.ts'
import { compareEvents, parseEventId } from '../sync/ids.ts'
import { studyDay } from './day.ts'
import { initialBeta, predict, update, type Estimate } from './elo.ts'
import { isDue, newCard, review, reviewedToday, type CardState, type Schedulers } from './fsrs.ts'
import { Grade } from './grades.ts'
import { creditTargets, pullDays, type SkillGraph } from './graph.ts'
import { groupOf, isFluency, isGraphPlaced, isPlay, subjectOf } from './subjects.ts'
import { eloScore, medianMs, rtValid } from './timing.ts'

/** Bump when the fold's meaning changes; snapshots from older versions are discarded. */
export const FOLD_VERSION = 11

/** A predicted success at or above this, answered wrong, is a surprise miss. */
export const SURPRISE_P = 0.8
/** A lapse this many days back or fewer blocks implicit credit. */
export const RECENT_LAPSE_DAYS = 14
/** Implicit credit skips cards harder than this (FSRS difficulty, 1-10). */
export const CREDIT_MAX_DIFFICULTY = 7

export interface SkillState extends Estimate {
  attempts: number
  /** Valid correct times (ms), newest last, at most 20. */
  times: number[]
  lastT: number
  /** The last 3 attempts: true where it was a surprise miss. */
  last3: boolean[]
}

export interface Marks {
  started?: number
  placed?: number
  passed?: number
  /** Lesson gate failures on one study day. */
  gateFails?: { day: number; n: number }
  setback?: number
  /** Lessons stopped by the frustration guard since the lesson started (day of the last one). */
  stops?: { day: number; n: number }
  /** The last day a rebuild block ran for it (once a day at most). */
  rebuilt?: number
  /** The first day after it passed that a review of it came back Good (not a retry): it stops counting as being learned. */
  backGood?: number
  /** For a subject (skill id "ftc"): study days of its deep dives, the last 14 days. */
  dives?: number[]
}

/** One answer in a graph subject's placement check, as it stands after corrections. */
export interface CheckAnswer {
  skill: string
  ok: boolean
  ms: number
  tier: number
  day: number
  /** Answered "I haven't learned this". */
  never?: true
}

export interface Derived {
  fv: number
  subjects: Record<string, Estimate>
  skills: Record<string, SkillState>
  cards: Record<string, CardState>
  settings: Record<string, { val: unknown; t: number; w: string }>
  marks: Record<string, Marks>
  /** Implicit credit waiting to become a review, per skill card. */
  credit: Record<string, number>
  /** Study day of each card's last Again. */
  lastAgain: Record<string, number>
  /** The first graded review of each day per card, newest last, at most 3. */
  hist: Record<string, { day: number; g: Grade }[]>
  /**
   * Per card, the first try at each day's review of it while due (no twins,
   * decoys, lessons, placement, rebuilds or retries), for the last
   * FIRSTS_DAYS days: whether it was right. Stats' review success reads it.
   */
  firsts: Record<string, { day: number; ok: boolean }[]>
  /** Event ids marked "I was right" or reported, oldest first. */
  anomalies: string[]
  /** Per study day, the last DAYS_KEPT days: explicit reviews sent, and answering time. */
  days: Record<number, { rv: number; ms: number }>
  /** The last session end: its study day and how many due reviews it left. */
  lastEnd: { day: number; left: number } | null
  /** Last folded event, for resuming. */
  last: { id: string; t: number } | null
  /** How many events are folded in, so a snapshot that missed some can be told apart. */
  n: number
  /** Event ids voided or re-scored by corrections. */
  fixed: Record<string, 'right' | 'void'>
  /** Correct copy-a-number times (ms) per device and input method, newest last, at most COPY_KEPT. */
  copy: Record<string, Partial<Record<Input, number[]>>>
  /** Per question (a bank item at its content version, or a generator version at a tier): attempts, misses, summed predicted P. */
  items: Record<string, { n: number; wrong: number; p: number }>
  /**
   * Per study day, the last TREND_DAYS days: each subject's ability and each
   * skill's estimate as that day ended, for the ones answered that day. Stats
   * draws the 30-day improvement from it.
   */
  trend: Record<number, { th: Record<string, number>; b: Record<string, number> }>
  /** Placement answers of each subject placed over its skill graph (math), oldest first. */
  checks: Record<string, CheckAnswer[]>
}

export const empty = (): Derived => ({
  fv: FOLD_VERSION, subjects: {}, skills: {}, cards: {}, settings: {}, marks: {}, credit: {}, lastAgain: {}, hist: {},
  anomalies: [], days: {}, lastEnd: null, last: null, n: 0, fixed: {}, copy: {}, items: {}, trend: {}, firsts: {}, checks: {},
})

export const COPY_KEPT = 10
export const FIRSTS_DAYS = 30
/** Blocks whose answers can be a card's review (the others are lessons, placement, rebuilds and retries). */
const REVIEW_BLOCKS = new Set(['review', 'warmup', 'practice'])

export const DAYS_KEPT = 40
/** Enough for the last 30 days against the 30 before, plus slack. */
export const TREND_DAYS = 70

/** Corrections are applied first: an "I was right" re-scores an attempt; a void drops it. Reports don't change scoring. */
function corrections(events: readonly Stored[], prior: Derived['fixed']): Derived['fixed'] {
  const out = { ...prior }
  for (const e of events) if (e.k === 'fx' && e.fix !== 'report') out[e.ref] = e.fix
  return out
}

/** A skill's ability estimate, or for an unseen skill the starting value from its prerequisites. */
export function betaOf(d: Derived, skill: string, graph?: SkillGraph): number {
  const k = d.skills[skill]
  if (k) return k.v
  const pre = (graph?.prereqs.get(skill) ?? []).map((e) => d.skills[e.id]?.v).filter((v): v is number => v !== undefined)
  return initialBeta(pre)
}

const difficulty = (sch: Schedulers, c: CardState) => (sch.primary === '7' ? c.c7.difficulty : c.c6.difficulty)

/** A Good on a skill credits its prerequisites; a full point of credit becomes a Good review (once a day). */
function applyCredit(d: Derived, sch: Schedulers, g: SkillGraph, skill: string, now: Date) {
  const today = studyDay(now)
  for (const { id, w } of creditTargets(g, skill)) {
    let credit = (d.credit[id] ?? 0) + w
    const card = d.cards[id]
    const lapsed = d.lastAgain[id] !== undefined && today - d.lastAgain[id] <= RECENT_LAPSE_DAYS
    if (credit >= 1 && card && !reviewedToday(card, today) && !lapsed && difficulty(sch, card) <= CREDIT_MAX_DIFFICULTY) {
      d.cards[id] = review(sch, card, Grade.Good, now)
      credit -= 1
    }
    d.credit[id] = Math.min(2, Math.round(credit * 1000) / 1000)
  }
}

/** A failure pulls the skills built on it forward, sooner for heavier edges. */
function pullForward(d: Derived, g: SkillGraph, skill: string, today: number) {
  for (const { id, w } of g.dependents.get(skill) ?? []) {
    const card = d.cards[id]
    if (card) d.cards[id] = { ...card, dueDay: Math.min(card.dueDay, today + pullDays(w)) }
  }
}

function applyAnswer(d: Derived, sch: Schedulers, e: Stored & ({ k: 'at' } | { k: 'rv' }), graph?: SkillGraph) {
  const fix = d.fixed[e.id]
  if (fix === 'void') return
  const ok = fix === 'right' ? true : e.ok
  const skillId = e.skill
  const cardId = e.k === 'rv' ? e.card : skillId
  const today = studyDay(new Date(e.t))
  const g = rescored(d, e, fix, cardId, today)
  const subj = subjectOf(skillId)
  // A check's extra problem is only logged: it moves no estimate, so it can test the check fairly.
  if (e.k === 'at' && e.blk === 'calib') { tally(d, today, Math.min(e.ms, 120_000), 0); return }
  if (e.k === 'at' && e.blk === 'placement' && isGraphPlaced(subj)) {
    const answer: CheckAnswer = { skill: skillId, ok, ms: e.ms, tier: e.tier, day: today, ...(!ok && e.resp === NOT_LEARNED ? { never: true } : {}) }
    d.checks[subj] = [...(d.checks[subj] ?? []), answer]
  }
  const s0 = d.subjects[subj] ?? { v: 0, n: 0 }
  const k0: SkillState = d.skills[skillId] ?? { v: betaOf(d, skillId, graph), n: 0, attempts: 0, times: [], lastT: 0, last3: [] }
  const c = e.k === 'rv' ? (e.c ?? 0) : 0
  const p = predict(s0.v, k0.v, e.b, c)
  const timed = { ms: e.ms, visible: e.vis === true, hinted: e.hint }
  const fluency = isFluency(skillId)
  const score = eloScore(ok, fluency, timed, medianMs(k0.times))
  const { subj: s1, skill: k1 } = update(s0, k0, e.b, score, { c, w: e.self ? 0.5 : 1, placement: e.blk === 'placement' })
  d.subjects[subj] = s1
  const times = ok && fluency && rtValid(timed) ? [...k0.times, e.ms].slice(-20) : k0.times
  const last3 = [...k0.last3, !ok && p >= SURPRISE_P].slice(-3)
  if (isPlay(skillId)) {
    // A game moves its own estimate and stops there: no day counted as studied, no question to check, no card.
    d.skills[skillId] = { v: k1.v, n: k1.n, attempts: k0.attempts + 1, times, lastT: e.t, last3 }
    return
  }
  const key = itemKey(e)
  const it = d.items[key] ?? { n: 0, wrong: 0, p: 0 }
  d.items[key] = { n: it.n + 1, wrong: it.wrong + (ok ? 0 : 1), p: it.p + p }
  d.skills[skillId] = { v: k1.v, n: k1.n, attempts: k0.attempts + 1, times, lastT: e.t, last3 }
  if (!d.trend[today]) {
    d.trend[today] = { th: {}, b: {} }
    trimTrend(d, today)
  }
  d.trend[today].th[subj] = s1.v
  d.trend[today].b[skillId] = k1.v
  const now = new Date(e.t)
  noteFirst(d, e, cardId, ok, today)
  tally(d, today, Math.min(e.ms, 120_000), g === null ? 0 : 1)
  if (g === null) return
  const c0 = d.cards[cardId] ?? newCard(sch, cardId, groupOf(cardId), now)
  d.cards[cardId] = review(sch, c0, g, now)
  const h = d.hist[cardId] ?? []
  if (h.at(-1)?.day !== today) d.hist[cardId] = [...h, { day: today, g }].slice(-3)
  const m = d.marks[cardId]
  if (g === Grade.Good && cardId === skillId && e.blk !== 'retry' && m?.passed !== undefined && today > m.passed && m.backGood === undefined) {
    d.marks[cardId] = { ...m, backGood: today }
  }
  if (g === Grade.Again) {
    d.lastAgain[cardId] = today
    if (graph && cardId === skillId) pullForward(d, graph, skillId, today)
  }
  // Retries recover a lapse; they don't earn credit for prerequisites.
  if (g === Grade.Good && graph && cardId === skillId && e.blk !== 'retry') applyCredit(d, sch, graph, skillId, now)
}

/** Record the day's first try at a due card's review (see Derived.firsts). */
function noteFirst(d: Derived, e: Stored & ({ k: 'at' } | { k: 'rv' }), cardId: string, ok: boolean, today: number) {
  if (e.k === 'at' && (e.gen.endsWith('/d') || e.tw !== undefined || !REVIEW_BLOCKS.has(e.blk ?? ''))) return
  if (e.k === 'rv' && e.blk !== undefined && !REVIEW_BLOCKS.has(e.blk)) return
  const card = d.cards[cardId]
  if (!card || !isDue(card, today) || reviewedToday(card, today)) return
  const f = d.firsts[cardId] ?? []
  if (f.at(-1)?.day === today) return
  d.firsts[cardId] = [...f.filter((x) => x.day > today - FIRSTS_DAYS), { day: today, ok }]
}

/**
 * The grade an answer sends once "I was right" corrections are applied. A
 * twin carries its pair's grade: a review twin sends Hard when right (a slip)
 * and Again when wrong; a placed trick's twin sends nothing when right and
 * Again (which creates its card) when wrong. A review twin needs a card, so
 * no card means the placed path. A wrong retry was never sent and stays unsent.
 */
function rescored(d: Derived, e: Stored & ({ k: 'at' } | { k: 'rv' }), fix: 'right' | undefined, cardId: string, today: number): Grade | null {
  let g = e.g
  if (g === null) return null
  const tw = e.k === 'at' ? e.tw : undefined
  if (tw !== undefined) {
    const placed = d.cards[cardId] === undefined
    if (d.fixed[tw] === 'right') g = placed ? null : Grade.Good // the first try was right after all: no slip
    else if (fix === 'right') g = placed ? null : Grade.Hard // the twin was right: a slip
  } else if (fix === 'right') g = Grade.Good
  // A retry only follows today's Again. If that Again was re-scored, a retry would be a second review today.
  if (g !== null && e.blk === 'retry' && d.lastAgain[cardId] !== today) g = null
  return g
}

/** "mm.a6@1:2" for a generator version at a tier (decoys keep their "/d"), "item@cv" for a bank item. */
export const itemKey = (e: { k: 'at'; gen: string; tier: number } | { k: 'rv'; item: string; cv: number }) =>
  e.k === 'at' ? `${e.gen}:${e.tier}` : `${e.item}@${e.cv}`

export const CHECK_RULE = { attempts: 3, wrong: 2, meanP: 0.85 } as const

/**
 * Questions to check by hand: missed at least twice in 3+ tries although the
 * model expected them right (mean predicted P at least 0.85). A broken
 * generator or a wrong answer key looks like this.
 */
export function checkList(d: Derived): string[] {
  return Object.entries(d.items)
    .filter(([, x]) => x.n >= CHECK_RULE.attempts && x.wrong >= CHECK_RULE.wrong && x.p / x.n >= CHECK_RULE.meanP)
    .map(([k]) => k)
    .sort()
}

/**
 * Days that leave the trend window merge into one entry at its edge, newest
 * value winning, so a subject or skill not answered for a while still has a
 * value to carry forward.
 */
function trimTrend(d: Derived, today: number) {
  const edge = today - TREND_DAYS
  const old = Object.keys(d.trend).map(Number).filter((k) => k <= edge).sort((a, b) => a - b)
  if (old.length === 0 || (old.length === 1 && old[0] === edge)) return
  const base: Derived['trend'][number] = { th: {}, b: {} }
  for (const k of old) {
    Object.assign(base.th, d.trend[k].th)
    Object.assign(base.b, d.trend[k].b)
    delete d.trend[k]
  }
  d.trend[edge] = base
}

function tally(d: Derived, day: number, ms: number, rv: number) {
  const cur = d.days[day] ?? { rv: 0, ms: 0 }
  d.days[day] = { rv: cur.rv + rv, ms: cur.ms + ms }
  for (const k of Object.keys(d.days)) if (Number(k) <= day - DAYS_KEPT) delete d.days[Number(k)]
}

function applyMark(d: Derived, e: Stored & { k: 'mk' }) {
  const day = studyDay(new Date(e.t))
  const m = { ...d.marks[e.skill] }
  const bump = (x: { day: number; n: number } | undefined) => ({ day, n: x?.day === day ? x.n + 1 : 1 })
  switch (e.mark) {
    case 'started': m.started ??= day; break
    case 'placed': m.placed ??= day; break
    case 'passed': m.passed ??= day; delete m.stops; break
    case 'gate-fail': m.gateFails = bump(m.gateFails); break
    case 'setback': m.setback = day; break
    // A second stop runs a prerequisite review, whether it comes the same day or a later one.
    case 'stopped': m.stops = { day, n: (m.stops?.n ?? 0) + 1 }; break
    case 'rebuilt': m.rebuilt = day; break
    case 'dive': m.dives = [...(m.dives ?? []).filter((x) => x > day - 14 && x !== day), day]; break
  }
  d.marks[e.skill] = m
}

/**
 * Fold `events` (any order; they're sorted here) on top of `from`. Every event
 * must be newer than `from.last`; otherwise re-fold from an earlier snapshot
 * (see needsRefold). The skill graph turns on implicit credit and pull-forward.
 */
export const fold = (sch: Schedulers, events: readonly Stored[], from: Derived = empty(), graph?: SkillGraph): Derived =>
  foldInto(structuredClone(from), sch, events, graph)

/** The same, changing `d` itself. For a state nothing else holds: copying it for every answer is most of what months of simulated sessions would do. */
export function foldInto(d: Derived, sch: Schedulers, events: readonly Stored[], graph?: SkillGraph): Derived {
  const evs = [...events].sort(compareEvents)
  d.fixed = corrections(evs, d.fixed)
  for (const e of evs) {
    if (d.last && compareEvents(e, d.last) <= 0) throw new Error(`event ${e.id} is not after ${d.last.id}; re-fold`)
    if (e.k === 'at' || e.k === 'rv') applyAnswer(d, sch, e, graph)
    else if (e.k === 'mk') applyMark(d, e)
    else if (e.k === 'ss' && e.phase === 'end') d.lastEnd = { day: e.day ?? studyDay(new Date(e.t)), left: e.left ?? 0 }
    else if (e.k === 'fx' && (e.fix === 'right' || e.fix === 'report')) {
      if (!d.anomalies.includes(e.ref)) d.anomalies.push(e.ref)
    } else if (e.k === 'st') {
      const w = parseEventId(e.id).writer
      const cur = d.settings[e.key]
      if (!cur || e.t > cur.t || (e.t === cur.t && w > cur.w)) d.settings[e.key] = { val: e.val, t: e.t, w }
    } else if (e.k === 'cp' && e.resp === e.text && d.fixed[e.id] !== 'void') {
      const dev = (d.copy[parseEventId(e.id).writer] ??= {})
      dev[e.inp] = [...(dev[e.inp] ?? []), e.ms].slice(-COPY_KEPT)
    }
    d.last = { id: e.id, t: e.t }
    d.n++
  }
  return d
}

/**
 * New events can be folded onto a snapshot only if all of them sort after it
 * and none re-scores or voids an event the snapshot already folded.
 */
export function needsRefold(snapshot: Derived, incoming: readonly Stored[]): boolean {
  if (snapshot.fv !== FOLD_VERSION) return true
  const last = snapshot.last
  if (!last) return false
  return incoming.some((e) => compareEvents(e, last) <= 0
    || (e.k === 'fx' && e.fix !== 'report' && !(e.ref in snapshot.fixed) && refBefore(e.ref, last, incoming)))
}

function refBefore(ref: string, last: { id: string; t: number }, incoming: readonly Stored[]): boolean {
  const target = incoming.find((e) => e.id === ref)
  return target ? compareEvents(target, last) <= 0 : true // not in the new batch, so it's already folded
}
