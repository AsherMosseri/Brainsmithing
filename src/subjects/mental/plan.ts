// A day's session: mental math, math, English, and the FTC drive-coach track,
// the last three when they're on.
// The numbers are the plan's: 10/20/30-minute sessions, reviews at most 40%,
// a 10-item warm-up round (4 learning, 4 review, 2 decoys), a lesson gate of
// 5 of 6 including the last 3, at most 2 tricks being learned at once. FTC
// cards join the review, oldest due first; new cards are taught after it and
// recalled at the end; an FTC dive takes the deep part on its days. Math has
// its own check, lessons and practice in the deep part (math/plan.ts), and its
// due skills join the review. English works like math (english/plan.ts), with a
// smaller share: with it off, every plan is what it was before there was any.
// Words (words/plan.ts) take the first of the review and the last minute, with
// a fact after the new one. Spelling (spelling/) takes a missed word or so of
// the review, and tries new ones only in time nothing else has a use for.
// Reading (reading/plan.ts) takes its share of English's turns, and before that
// any time the rest of the day leaves free. Writing (writing/plan.ts) takes its
// share of the turns and nothing more, one short piece at a time.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import { band, isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import { logMedian } from '../../engine/timing.ts'
import type { Rng } from '../../engine/rng.ts'
import { isPlay, subjectOf } from '../../engine/subjects.ts'
import type { Block, Mode, Plan, Slot } from '../../engine/session.ts'
import { isJava } from '../../gen/java/java.ts'
import { isCarta } from '../../gen/cartas/cartas.ts'
import { isEar } from '../../gen/listening/listening.ts'
import { isPlain } from '../../gen/plain/subjects.ts'
import { isSpanish } from '../../gen/spanish/spanish.ts'
import { EXPLANATIONS } from '../../gen/mental/content.ts'
import { byId, MIXES, type Mix } from '../../gen/mental/index.ts'
import { OPTIONAL } from '../../gen/mental/late.ts'
import { CARD_S, cardById, DIVE_ITEM_S, diveSlots, diveToday, dueCards, liveGenerators, MIN_DIVE_MINUTES, newCards, TEACH_S, titleFtc, weakestSkill } from '../ftc/catalog.ts'
import { ENGLISH, englishSeconds, englishTitle, isEnglish } from '../english/catalog.ts'
import { checkOpen as englishCheckOpen } from '../english/check.ts'
import {
  alternate, dueEnglish, ENGLISH_CHECK_S, ENGLISH_EXPLAIN_S, englishCheckBlock, englishLessonSeconds, englishLessonSlots, englishPractice, englishTurn, englishWants, fadedEnglish, mathAfter, newEnglish,
  recheckEnglish, type EnglishWant,
} from '../english/plan.ts'
import { isMath, MATH, mathSeconds } from '../math/catalog.ts'
import {
  CHECK_S, checkBlock, dueMath, EXPLAIN_S, LESSON_MOST_S, fadedMath, lessonSeconds, mathLessonSlots, mathPractice, mathTargets, mathTitle, mathTurn, mathWants, newMath, recheckMath, type MathWant,
} from '../math/plan.ts'
import { CHOICE_S, CLOSE_S, dueVocab, isVocab, meetsToday, PART_S, WORD_S } from '../words/catalog.ts'
import { closeBlock, partsBlock, partsToday, REVIEW_SHARE } from '../words/plan.ts'
import { dueSpell, FIRST_IN_REVIEW, IDEA_S, isFamily, isSpelling, SPELL_S, spellToday, TURN_S } from '../spelling/catalog.ts'
import { spellingBlock } from '../spelling/plan.ts'
import { FACT_S, factToday, isTrivia, TRIVIA } from '../trivia/catalog.ts'
import { factBlock } from '../trivia/plan.ts'
import { isReading, READ_S, READING } from '../reading/catalog.ts'
import { readable, readingBehind, readingBlock, readingFits, readingSeconds } from '../reading/plan.ts'
import { isWriting, WRITE_S, WRITING } from '../writing/catalog.ts'
import { turnGoesTo, writable, writingBlock, writingFits, type Part } from '../writing/plan.ts'
import { BASELINE, beingLearned, GRAPH, needsPractice, ORDER, practiceTargets, probed, statusOf, type Status } from './catalog.ts'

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
  /** FTC coaching is on (Settings): its due cards, new cards and dives join the day. */
  ftc?: boolean
  /** Math is on (Settings): its check, lessons, practice and reviews join the day. */
  math?: boolean
  /** English is on (Settings): the same for English. */
  english?: boolean
  /** Word of the day is on (Settings): a new word at the close, and typed reviews of the ones met. */
  words?: boolean
  /** Spelling is on (Settings): missed words in the review, and new ones where there's time to spare. */
  spelling?: boolean
  /** Reading is on (Settings), with English: short and medium passages, as part of English's share. */
  reading?: boolean
  /** Writing is on (Settings), with English: a short piece now and then, as part of English's share. */
  writing?: boolean
  /** Trivia is on (Settings): one fact at the close. */
  trivia?: boolean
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

const strand = (id: string) => byId.get(id)!.strand
/** Strands D and E build on the first three. */
const isLater = (id: string) => strand(id) > 'C'
/**
 * Whether a new trick may be checked or taught: what it needs is being learned
 * or known. Strands D and E wait until every trick of the first three has been
 * placed or started, and an optional trick until the rest of its strand is known.
 */
function readyIn(st: ReadonlyMap<string, Status>): (id: string) => boolean {
  const first = !ORDER.some((id) => !isLater(id) && st.get(id) === 'new')
  return (id) => (first || !isLater(id))
    && (GRAPH.prereqs.get(id) ?? []).every((e) => ['learning', 'known'].includes(st.get(e.id)!))
    && !(OPTIONAL.has(id) && ORDER.some((x) => strand(x) === strand(id) && !OPTIONAL.has(x) && st.get(x) !== 'known'))
}

/**
 * New tricks that may be taught. Strands alternate: the strand whose last new
 * trick started longest ago comes first, each strand in curriculum order.
 */
export function readyNew(d: Derived, today: number): string[] {
  const st = statuses(d, today), ready = readyIn(st)
  const lastStart = (s: string) => Math.max(0, ...ORDER.filter((id) => strand(id) === s).map((id) => d.marks[id]?.started ?? 0))
  return ORDER.filter((id) => st.get(id) === 'new' && probed(d, id) && ready(id))
    .sort((a, b) => lastStart(strand(a)) - lastStart(strand(b)))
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

/** The chances its problems are picked for: five, or as many of the last ones as there's room for, and never under three. Three equations in three unknowns take a minute and a half each. */
const rebuildChances = (tech: string, roomS: number): readonly number[] => (isMath(tech) ? REBUILD_P.slice(-Math.max(3, Math.floor((Math.min(roomS, LESSON_MOST_S) - EXPLAIN_S) / mathSeconds(tech)))) : REBUILD_P)
/** Re-teach, then 3 items at 0.90 and 2 at 0.80. Elo-only practice: never an FSRS review. `roomS`: the seconds the day has for it. */
export function rebuildSlots(tech: string, roomS = LESSON_MOST_S): Slot[] {
  return [{ tech, role: 'explain', tier: 1 }, ...rebuildChances(tech, roomS).map((pt): Slot => ({ tech, role: 'practice', pt }))]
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
  return Array.from({ length: BASELINE_PER_TECH }, () => BASELINE.map((tech): Slot => ({ tech, role: 'baseline', tier: 2 }))).flat()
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
export function warmupSlots(d: Derived, today: number, r: Rng, opts: { probe?: boolean } = {}): Slot[] {
  const st = statuses(d, today)
  const learning = ORDER.filter((id) => st.get(id) === 'learning')
  const known = ORDER.filter((id) => st.get(id) === 'known')
  if (learning.length + known.length === 0) return []
  const due = new Set(dueTechs(d, today))
  const staleFirst = (ids: string[]) => [...ids].sort((a, b) =>
    Number(due.has(b)) - Number(due.has(a)) || (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0))
  const cycle = (ids: string[], n: number) => (ids.length ? Array.from({ length: n }, (_, i) => ids[i % ids.length]) : [])
  const learnPick = cycle(staleFirst(learning), ROUND.learning)
  const ready = readyIn(st)
  const probe = opts.probe === false ? undefined : ORDER.find((id) => st.get(id) === 'new' && !probed(d, id) && ready(id))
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
 * Days since the learner last answered anything (0 when today already has answers; games don't count, nor do spelling, reading, writing and the lesson pages, which can be done outside a session).
 * A paused session that never formally ended still counts as a day studied;
 * the last session end stands in only when no answer is on record.
 */
export function gapDays(d: Derived, today: number): number {
  let lastT = 0
  for (const [id, s] of Object.entries(d.skills)) if (!isPlay(id) && !isSpelling(id) && !isReading(id) && !isJava(id) && !isSpanish(id) && !isPlain(id) && !isEar(id) && !isCarta(id)) lastT = Math.max(lastT, s.lastT)
  const last = lastT > 0 ? studyDay(new Date(lastT)) : d.lastEnd?.day
  return last === undefined ? 0 : Math.max(0, today - last)
}

/** Mean explicit reviews per active day over the last 28 days. */
export function avgReviews(d: Derived, today: number): number {
  const active = Object.entries(d.days).filter(([k, v]) => Number(k) > today - 28 && Number(k) < today && v.ms > 0)
  return active.length ? active.reduce((s, [, v]) => s + v.rv, 0) / active.length : 0
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Rough seconds an item takes, feedback included. */
function slotSeconds(slot: Slot, secs: number): number {
  if (cardById.has(slot.tech)) return slot.role === 'explain' ? TEACH_S : CARD_S
  if (isVocab(slot.tech)) return slot.role === 'explain' ? PART_S : slot.role === 'practice' ? CHOICE_S : WORD_S
  if (isSpelling(slot.tech)) return isFamily(slot.tech) ? IDEA_S : SPELL_S
  if (isTrivia(slot.tech)) return FACT_S
  if (isReading(slot.tech)) return READ_S.s
  if (isWriting(slot.tech)) return WRITE_S[1]
  if (slot.tech.startsWith('ftc.')) return slot.role === 'explain' ? TEACH_S : DIVE_ITEM_S
  if (slot.role === 'check' || slot.role === 'calib') return slot.tech === ENGLISH ? ENGLISH_CHECK_S : CHECK_S
  if (isEnglish(slot.tech)) return slot.role === 'explain' ? ENGLISH_EXPLAIN_S : englishSeconds(slot.tech, slot.tier)
  if (isMath(slot.tech)) return slot.role === 'explain' ? EXPLAIN_S : mathSeconds(slot.tech, slot.tier)
  return secs
}

/** Two due lists as one, oldest due first (the first list first on a tie; each keeps its own order). */
function mergeDue(d: Derived, tricks: readonly string[], cards: readonly string[]): string[] {
  const out: string[] = []
  let i = 0, j = 0
  while (i < tricks.length || j < cards.length) {
    if (j >= cards.length || (i < tricks.length && d.cards[tricks[i]].dueDay <= d.cards[cards[j]].dueDay)) out.push(tricks[i++])
    else out.push(cards[j++])
  }
  return out
}

/** "3 tricks", "2 FTC cards", or "2 words, 3 tricks and 1 math skill". */
function dueWords(ids: readonly string[]): string {
  const cards = ids.filter((id) => cardById.has(id)).length
  const math = ids.filter(isMath).length
  const english = ids.filter(isEnglish).length
  const words = ids.filter(isVocab).length
  const spelling = ids.filter(isSpelling).length
  const tricks = ids.length - cards - math - english - words - spelling
  const parts = [words ? plural(words, 'word', 'words') : '', spelling ? plural(spelling, 'spelling word', 'spelling words') : '', tricks ? plural(tricks, 'trick', 'tricks') : '', math ? plural(math, 'math skill', 'math skills') : '', english ? plural(english, 'English skill', 'English skills') : '', cards ? plural(cards, 'FTC card', 'FTC cards') : ''].filter(Boolean)
  return parts.length < 3 ? parts.join(' and ') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`
}

/** Seconds a refresher takes: the explanation, then its problems. */
const rebuildSeconds = ({ tech, slots }: Block) => (isEnglish(tech!) ? ENGLISH_EXPLAIN_S + (slots.length - 1) * englishSeconds(tech!) : isMath(tech!) ? EXPLAIN_S + (slots.length - 1) * mathSeconds(tech!) : REBUILD_MINUTES * 60)
/** In a ten-minute session, a math lesson's time beside a full review. It can run a problem over, and goes on another day if it isn't passed by then. */
const TEN_LESSON_S = 360
/** The least room a math lesson is started in. A long one may run a minute or two over, as a trick's lesson may. */
const MATH_ROOM_S = 330
/** In a longer session, English's share of the deep part, and the least it's worth starting in. */
const ENGLISH_ROOM_S = { 20: 210, 30: 300 } as const, ENGLISH_LEAST_S = 120
/** The math part of the plan's sentence. */
function mathWords(w: MathWant): string {
  if (w.kind === 'check') return w.first ? 'a math check to see what you already know' : 'the next part of the math check'
  if (w.kind === 'practice') return 'math practice'
  return w.lesson.continuing ? `back to math: ${mathTitle(w.lesson.skill)}` : `math: ${mathTitle(w.lesson.skill)}`
}

/** What English's turn goes to: something of its own, word parts, reading, or writing. The last two say who has the turn when there's no room for them. */
type EnglishTurn = EnglishWant | { kind: 'parts' } | { kind: 'reading'; else: EnglishWant | null } | { kind: 'writing'; else: EnglishTurn | null }
/** The English part of it. */
function englishWords(w: EnglishTurn): string {
  if (w.kind === 'parts') return 'word parts'
  if (w.kind === 'reading') return 'reading'
  if (w.kind === 'writing') return 'a short piece of writing'
  if (w.kind === 'check') return w.first ? 'an English check to see what you already know' : 'the next part of the English check'
  if (w.kind === 'practice') return 'English practice'
  return w.lesson.continuing ? `back to English: ${englishTitle(w.lesson.skill)}` : `English: ${englishTitle(w.lesson.skill)}`
}

export function planDay(input: DayInput, r: Rng): Plan {
  const { d, len, light, paused } = input
  const today = studyDay(input.now)
  const secs = itemSeconds(d)
  const due = dueTechs(d, today)
  const ftcDue = input.ftc ? dueCards(d, today) : []
  const allDue = mergeDue(d, mergeDue(d, mergeDue(d, due, input.math ? dueMath(d, today) : []), input.english ? dueEnglish(d, today) : []), ftcDue)
  // Words come off the top: a third of the review is theirs first, and any room the others leave.
  const dueWord = input.words ? dueVocab(d, today) : []
  const top = (seconds: number, count = Infinity) => dueWord.slice(0, Math.max(1, Math.floor(Math.min(count, seconds / WORD_S) * REVIEW_SHARE)))
  const dueSpelling = input.spelling ? dueSpell(d, today) : [], firstSpelling = dueSpelling.slice(0, FIRST_IN_REVIEW[light ? 10 : len])
  const anyMental = ORDER.some((id) => d.skills[id] !== undefined)
  const cost = (id: string) => slotSeconds({ tech: id, role: 'review' }, secs)

  if (light) {
    const slots: Slot[] = []
    let used = 0
    const first = top(LIGHT_MINUTES * 60)
    for (const tech of [...first, ...firstSpelling, ...allDue, ...dueWord.slice(first.length), ...dueSpelling.slice(firstSpelling.length)]) {
      if (used + cost(tech) > LIGHT_MINUTES * 60) break
      used += cost(tech)
      slots.push({ tech, role: 'review' })
    }
    const line = slots.length
      ? `Light review: ${dueWords(slots.map((x) => x.tech))}, then done for today.`
      : 'Nothing due. Done for today; this keeps until tomorrow.'
    return {
      mode: 'light', due: allDue.length + dueWord.length + dueSpelling.length, planned: slots.length, line, parts: slots.length ? [dueWords(slots.map((x) => x.tech))] : [],
      minutes: Math.max(1, Math.round(used / 60)),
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
  // Nothing due means nothing to catch up on. Without that check, a first session ended
  // before its lesson left every later day with no reviews and no new trick: no Begin at all.
  const catchup = allDue.length + dueWord.length > 0 && (gapDays(d, today) >= GAP_DAYS || d.settings.catchup?.val === true)
  let reviewCap = Math.floor((m.review * 60) / secs)
  // With no review days in the last 28 there's no average to scale, so the session's own cap holds.
  const avg = avgReviews(d, today)
  if (catchup && avg > 0) reviewCap = Math.min(reviewCap, Math.max(1, Math.round(CATCHUP_FACTOR * avg)))

  // What math would do, and whether it gets the deep part today. Ten minutes
  // has room for one deep part: math takes two days, then mental math one. A
  // part of math's check goes ahead of anything else, and there's never a
  // second placement (a warm-up probe) beside it.
  const wantMath = input.math ? mathWants(d, today, { paused, catchup }) : null
  const one = len === 10
  const checking = wantMath?.kind === 'check'
  // An FTC dive takes the deep part on its days; a new trick then waits a day (one continuing keeps its place).
  const dive = input.ftc === true && diveToday(d, today, len) && !(one && checking)
  const trick = chooseLesson(d, today, { paused, catchup })
  const practiceWorthIt = needsPractice(d, today)
  // English takes a ten-minute session's deep part every fourth day, and joins a longer one every other day.
  // It waits for a part of math's check, and for an FTC dive's day unless there are thirty minutes.
  const enNext = input.english && !(checking && one) ? englishWants(d, today, { paused, catchup }) : null
  // About one of its turns in five goes to word parts, once its check is done and with no lesson part-way.
  const wordParts = input.english === true && input.words === true && !paused && !catchup && !(checking && one) && !englishCheckOpen(d) && partsToday(d, today, one) && !(enNext?.kind === 'lesson' && enNext.lesson.continuing)
  // What's left of its turns is split between reading, grammar and writing by the plan's shares, on the same terms.
  const mayTurn = input.english === true && !paused && !catchup && !englishCheckOpen(d)
  const mayRead = input.reading === true && mayTurn && readable(d, today), mayWrite = input.writing === true && mayTurn && writable(d, today)
  const split = !wordParts && !(checking && one) && !(enNext?.kind === 'lesson' && enNext.lesson.continuing)
  const mine: Part[] = [...(mayRead ? ['reading' as const] : []), ...(enNext ? ['grammar' as const] : [])]
  const readTurn = split && mayRead && (input.writing === true ? turnGoesTo(d, today, mine) === 'reading' : readingBehind(d))
  const otherEn: EnglishTurn | null = readTurn ? { kind: 'reading', else: enNext } : enNext
  const writeTurn = split && mayWrite && turnGoesTo(d, today, [...mine, 'writing']) === 'writing'
  const wantEn: EnglishTurn | null = wordParts ? { kind: 'parts' } : writeTurn ? { kind: 'writing', else: otherEn } : otherEn
  // A session has one placement: beside a part of math's check, English neither checks nor opens with questions.
  const enPlaces = wantEn !== null && (wantEn.kind === 'check' || (wantEn.kind === 'lesson' && wantEn.opening))
  const enMay = wantEn !== null && !(checking && enPlaces) && (!dive || len === 30)
  const enTurn = enMay && (englishTurn(d, today, !one || !input.math ? 2 : englishCheckOpen(d) ? 3 : 4) || (one && !wantMath && !trick && !practiceWorthIt))
  const opens = (w: MathWant | null) => w?.kind === 'lesson' && mathLessonSlots(d, w.lesson.skill)[0].role === 'probe'
  // On the few days with a part of English's check, math starts nothing that opens with questions.
  const want: MathWant | null = enTurn && wantEn?.kind === 'check' && opens(wantMath) ? (mathTargets(d, today).length ? { kind: 'practice' } : null) : wantMath
  const waited = trick !== null && !trick.continuing && !mathTurn(d, today, true) && mathTurn(d, today, false)
  const mathFirst = checking || (input.english && one ? !waited && mathAfter(d, today) : mathTurn(d, today, trick !== null && !trick.continuing))
  const mathGoes = want !== null && (checking || ((!dive || len === 30) && (!one || (!enTurn && (mathFirst || !(trick || practiceWorthIt))))))
  const mathOnly = one && mathGoes
  // One faded trick or math skill a session gets a rebuild; anything new waits a day when there is one.
  const rebuild = [...fadedTechs(d, input.now, { sch: input.sch, catchup }), ...(input.math ? fadedMath(d, input.now, { sch: input.sch, catchup }) : []), ...(input.english ? fadedEnglish(d, input.now, { sch: input.sch, catchup }) : [])]
    .find((id) => d.marks[id]?.rebuilt !== today)
  const pick = mathOnly || (one && enTurn) ? null : trick
  // Two new skills a session at most: where math and English both go, a new trick waits too.
  const lesson = (rebuild || dive || enTurn) && pick && !pick.continuing ? null : pick
  // A math lesson that opens with two placing questions is the session's one placement too.
  const opening = mathGoes && opens(want)
  const enOpens = enTurn && enPlaces && !opening
  const blocks: Block[] = []
  // On a day a new trick starts, its lesson replaces the warm-up round; in ten minutes, math's part does too.
  const warm = mathOnly || (lesson && !lesson.continuing) ? [] : warmupSlots(d, today, r, { probe: !checking && !opening && !enOpens })
  // Due items in the warm-up are that day's reviews; they count against the cap.
  const dueInWarm = due.filter((id) => warm.some((s) => s.tech === id && !s.decoy && s.role !== 'probe'))
  const warmDue = dueInWarm.slice(0, reviewCap)
  if (warm.length) blocks.push({ kind: 'warmup', slots: warm, budgetS: Math.max(m.warmup * 60, warm.length * secs) })
  // The rest of the review, oldest due first, within the cap's count and the review minutes. In ten minutes, on a day with only practice after it, what's due can have half of the practice's time too, or what an FTC dive can do without: a hard math problem or two can fill the usual four minutes.
  const spareDay = one && !mathGoes && !lesson && !enTurn && !rebuild, reviewS = (m.review + (!spareDay ? 0 : dive ? m.deep - MIN_DIVE_MINUTES : m.deep / 2)) * 60
  const reviewList: string[] = []
  let reviewUsed = warmDue.length * secs
  const addDue = (ids: readonly string[]) => {
    for (const id of ids) {
      if (warmDue.length + reviewList.length >= reviewCap || reviewUsed + cost(id) > reviewS) break
      reviewList.push(id)
      reviewUsed += cost(id)
    }
  }
  const topWords = top(m.review * 60 - reviewUsed, reviewCap - warmDue.length)
  addDue(topWords)
  addDue(firstSpelling)
  addDue(allDue.filter((id) => !warmDue.includes(id)))
  addDue(dueWord.slice(topWords.length))
  addDue(dueSpelling.slice(firstSpelling.length))
  // Review time left over goes to a math skill or two the check placed: most were never asked about directly.
  const again: string[] = []
  if ((input.math || input.english) && !catchup && !mathOnly) {
    const ma = input.math ? recheckMath(d, today) : [], en = input.english ? recheckEnglish(d, today) : []
    // With both on, they take turns at it: by day where there's room for one, one each where there's room for two.
    const from = ma.length && en.length ? (one ? [today % 2 ? ma[0] : en[0]] : [ma[0], en[0]]) : [...ma, ...en].slice(0, one ? 1 : 2)
    for (const id of from) if (reviewUsed + cost(id) <= m.review * 60) { again.push(id); reviewUsed += cost(id) }
  }
  // Next to each other, two questions from one subject only where there's nothing to put between them.
  // Words and spelling stay together at the start, so the phone's keyboard comes up once.
  const words = [...reviewList.filter(isVocab), ...reviewList.filter(isSpelling)], listed = [...reviewList.filter((id) => !words.includes(id)), ...again], asked = input.english ? alternate(listed, subjectOf, warm.length && !words.length ? 'mm' : undefined) : listed
  if (words.length + listed.length) blocks.push({ kind: 'review', slots: [...words, ...asked].map((tech): Slot => ({ tech, role: 'review' })), budgetS: Math.max(m.review * 60, reviewUsed) })
  const unusedReview = m.review * 60 - Math.min(reviewUsed, reviewS)
  // The session ends with a new word, out of the deep part's time. A lesson or a check that would have fit still goes ahead: it may run a little over, as they can.
  // With two days' worth of words already waiting, no new one is added to the pile.
  const closing = input.words === true && !paused && !catchup && meetsToday(d, today) && dueWord.length <= 2 * Math.floor((m.review * 60 * REVIEW_SHARE) / WORD_S), slack = closing ? CLOSE_S : 0
  let deepS = m.deep * 60 + unusedReview + (mathGoes && !warm.length ? m.warmup * 60 : 0) - slack
  // Today's new FTC cards: taught now, each recalled once at the end (its first review). Not in catch-up or on Pause.
  const fresh = input.ftc && !paused && !catchup ? newCards(d, today) : []
  if (fresh.length) {
    blocks.push({ kind: 'new', slots: fresh.map((c): Slot => ({ tech: c.id, role: 'explain' })), budgetS: null })
    deepS -= fresh.length * (TEACH_S + CARD_S)
  }
  let refreshed = false
  if (rebuild) {
    const b: Block = { kind: 'rebuild', tech: rebuild, ...(isMath(rebuild) ? { subject: MATH } : isEnglish(rebuild) ? { subject: ENGLISH } : {}), slots: rebuildSlots(rebuild, deepS), budgetS: null }
    // Ten minutes with a full review and a long math lesson that goes on: a refresher as well would be three minutes over, so it waits a day.
    refreshed = !(one && mathGoes && want?.kind === 'lesson' && want.lesson.continuing && Math.round((blocks.reduce((t, x) => t + blockSeconds(x, secs), 0) + rebuildSeconds(b) + lessonSeconds(want.lesson.skill)) / 60) > len + 2)
    if (refreshed) { blocks.push(b); deepS -= rebuildSeconds(b) }
  }
  const deep: string[] = [], deepFrom = blocks.length
  // Beside math, English's share is set aside first, so math's lesson is held to the time that's really left.
  const mathNeeds = !mathGoes || one ? 0 : want?.kind === 'practice' ? ENGLISH_LEAST_S : MATH_ROOM_S
  const roomFor = (w: EnglishTurn | null) => (!enTurn || !w ? 0 : one ? deepS : Math.min(w.kind === 'reading' ? Math.max(ENGLISH_ROOM_S[len], READ_S.m) : w.kind === 'writing' ? Math.max(ENGLISH_ROOM_S[len], WRITE_S[2]) : ENGLISH_ROOM_S[len], deepS + slack - mathNeeds - (dive ? MIN_DIVE_MINUTES * 60 : 0)))
  // With no room to write, whatever would have had the turn without writing has it, in its own share.
  const hasTurn = wantEn?.kind === 'writing' && !writingFits(d, today, roomFor(wantEn) + (one ? slack : 0)) ? wantEn.else : wantEn, share = roomFor(hasTurn)
  const enBlock = hasTurn && share + slack >= ENGLISH_LEAST_S ? englishBlock(d, today, r, hasTurn, share, one ? slack : 0, rebuild !== undefined, opening) : null
  if (enBlock) deepS -= enBlock.took
  if (enBlock && input.writing === true && (enBlock.did.kind === 'lesson' || enBlock.did.kind === 'practice')) enBlock.block.grammar = true
  const addTrick = () => {
    // Beside math, a new trick needs its five minutes; one continuing keeps its place.
    if (!lesson || (mathGoes && !lesson.continuing && deepS + slack < LESSON_MINUTES * 60)) return
    blocks.push({ kind: 'lesson', tech: lesson.tech, slots: lessonSlots(lesson.tech), budgetS: null })
    deepS -= LESSON_MINUTES * 60
    const title = byId.get(lesson.tech)!.title.toLowerCase()
    deep.push(lesson.continuing ? `back to ${title}` : `a new trick: ${title}`)
  }
  const addMath = () => {
    if (!mathGoes || !want) return
    let b: Block | null = null, took = 0, did: MathWant = want
    if (want.kind === 'check') {
      b = checkBlock(d, today, deepS + slack)
      took = (b?.slots.length ?? 0) * CHECK_S
    } else if (want.kind === 'lesson' && deepS + slack >= Math.min(MATH_ROOM_S, lessonSeconds(want.lesson.skill)) && !(rebuild && !want.lesson.continuing)) {
      const { skill } = want.lesson
      took = lessonSeconds(skill)
      b = { kind: 'lesson', subject: MATH, tech: skill, slots: mathLessonSlots(d, skill), budgetS: Math.max(deepS, one ? Math.min(took, TEN_LESSON_S) : took) }
    } else if (deepS >= 120) {
      const slots = mathPractice(d, today, r)
      did = { kind: 'practice' }
      if (slots.length) b = { kind: 'practice', subject: MATH, slots, budgetS: Math.min(deepS, m.deep * 60) }
      took = Math.min(b?.budgetS ?? 0, slots.reduce((t, sl) => t + slotSeconds(sl, secs), 0))
    }
    if (!b) return
    blocks.push(b)
    deepS -= took
    deep.push(mathWords(did))
  }
  if (mathGoes && mathFirst) { addMath(); addTrick() } else { addTrick(); addMath() }
  if (enBlock) { blocks.push(enBlock.block); deep.push(englishWords(enBlock.did)) }
  let dived = false
  // No dive when a Team Update has held back every FTC skill.
  const diving = dive && deepS + slack >= MIN_DIVE_MINUTES * 60 ? diveSlots(d, r, Math.max(4, Math.floor(deepS / DIVE_ITEM_S) + 1)) : []
  if (diving.length) {
    blocks.push({ kind: 'dive', slots: diving, budgetS: deepS })
    dived = true
    deep.push('FTC practice')
  } else if (deepS >= 120 && practiceWorthIt) {
    const practice = practiceSlots(d, today, r)
    if (practice.length) {
      blocks.push({ kind: 'practice', slots: practice, budgetS: deepS })
      if (!deep.length) deep.push('practice')
    }
  }
  if (enBlock) {
    // The deep parts in the order that puts the fewest from one subject side by side, the usual order otherwise.
    const parts = blocks.splice(deepFrom), of = (b: Block) => b.subject ?? (b.kind === 'dive' ? 'ftc' : 'mm')
    const touching = (xs: Block[]) => xs.filter((b, i) => { const p = i ? xs[i - 1] : blocks.at(-1); return p !== undefined && p.kind !== 'review' && p.kind !== 'new' && of(p) === of(b) }).length
    const best = orders(parts).reduce((a, b) => (touching(b) < touching(a) ? b : a))
    // Every part but mental math's practice has its words, in the order it was added.
    const words = new Map(parts.filter((b) => b.kind !== 'practice' || b.subject).map((b, i) => [b, deep[i]]))
    blocks.push(...best)
    deep.splice(0, deep.length, ...best.map((b) => words.get(b)).filter((x) => x !== undefined))
  }
  // A turn at spelling only where the plan leaves the time free, so no other subject's part is any smaller for it.
  const willClose = (closing ? CLOSE_S : 0) + fresh.length * CARD_S
  const spells = input.spelling === true && !paused && !catchup && spellToday(d, today) && blocks.length > 0 && blocks.reduce((t, b) => t + blockSeconds(b, secs), 0) + willClose + TURN_S <= len * 60
  // Reading, too, takes time the plan leaves free, and is listed before the spelling. Reading in English's own turn has had the day's.
  const left = len * 60 - blocks.reduce((t, b) => t + blockSeconds(b, secs), 0) - willClose - (spells ? TURN_S : 0) - (input.trivia ? FACT_S : 0)
  // Nor beside a piece of writing, which can run over: how long one takes is the writer's to say.
  const spare = mayRead && len !== 10 && blocks.length > 0 && !blocks.some((b) => b.subject === READING || b.subject === WRITING) ? readingFits(d, today, left) : null
  if (spare) { blocks.push(readingBlock(spare, false)); deep.push('reading') }
  if (spells) { blocks.push(spellingBlock()); deep.push('some spelling') }
  if (fresh.length) blocks.push({ kind: 'recall', slots: fresh.map((c): Slot => ({ tech: c.id, role: 'first' })), budgetS: null })
  if (closing) blocks.push(closeBlock())
  // One fact, after the word: a quarter of a minute more, taken from nothing.
  const fact = input.trivia === true && !paused && !catchup && factToday(d, today) && blocks.length > 0
  if (fact) blocks.push(factBlock())

  const planned = warmDue.length + reviewList.length
  const parts: string[] = []
  if (warm.length) parts.push('a mental-math warm-up')
  if (reviewList.length) parts.push(`${dueWords(reviewList)} to review`)
  else if (again.length) {
    const what = again.every(isMath) ? ' math' : again.every(isEnglish) ? ' English' : ''
    parts.push(again.length === 1 ? (what === ' English' ? 'an English question you likely know' : 'a math question you likely know') : `${again.length}${what} questions you likely know`)
  }
  if (fresh.length) parts.push(plural(fresh.length, 'new FTC card', 'new FTC cards'))
  if (rebuild && refreshed) parts.push(`a refresher on ${isMath(rebuild) ? mathTitle(rebuild) : isEnglish(rebuild) ? englishTitle(rebuild) : byId.get(rebuild)!.title.toLowerCase()}`)
  const all = [...parts, ...deep]
  if (closing || fact) all.push(closing && fact ? 'a new word and a quick fact' : closing ? 'a new word' : 'a quick fact')
  let line = (deep.length || closing || fact) && all.length > 1 ? `${all.slice(0, -1).join(', ')}, then ${all.at(-1)}` : all.join(', ')
  line = line ? line[0].toUpperCase() + line.slice(1) + '.' : 'Nothing to do today. This keeps until tomorrow.'
  const solid = !deep.length && !dived && !practiceWorthIt && blocks.length > 0
  if (solid) line += ' Everything else is solid, so that’s all for today.'
  const mode: Mode = catchup ? 'catchup' : 'normal'
  // A session grades every due item it serves outside a rebuild or lesson (the
  // warm-up and practice too, not just the review list), so that's its pace.
  const servedIn = (b: Block) => {
    if (b.kind !== 'warmup' && b.kind !== 'review' && b.kind !== 'practice') return []
    const out: Slot[] = []
    let t = 0
    for (const sl of b.slots) { t += slotSeconds(sl, secs); if (t > (b.budgetS ?? Infinity)) break; out.push(sl) }
    return out
  }
  let toGo: number | undefined
  const everyDue = [...allDue, ...dueWord], reaches = everyDue.filter((id) => blocks.some((b) => servedIn(b).some((sl) => sl.tech === id && !sl.decoy && sl.role !== 'probe'))).length
  if (catchup && everyDue.length > reaches) {
    const sessions = Math.ceil(everyDue.length / Math.max(1, reaches))
    toGo = sessions
    line = `Catching up: about ${plural(sessions, 'session', 'sessions')} left. ${line}`
  }
  const minutes = Math.round(blocks.reduce((t, b) => t + blockSeconds(b, secs), 0) / 60)
  return { mode, blocks, minutes, line, parts: all, ...(solid ? { solid } : {}), ...(toGo ? { left: toGo } : {}), due: everyDue.length + dueSpelling.length, planned }
}

/** About how long a block takes: it ends when its items run out or its budget does, whichever comes first. */
function blockSeconds(b: Block, secs: number): number {
  if (b.kind === 'lesson') return b.subject === MATH ? lessonSeconds(b.tech!) : b.subject === ENGLISH ? englishLessonSeconds(b.tech!) : LESSON_MINUTES * 60
  if (b.kind === 'rebuild') return rebuildSeconds(b)
  if (b.kind === 'close') return b.subject === TRIVIA ? FACT_S : CLOSE_S
  if (b.defer === 'parts' || b.defer === 'spelling' || b.defer === 'reading' || b.defer === 'writing') return b.budgetS!
  return Math.min(b.budgetS ?? Infinity, b.slots.reduce((t, sl) => t + slotSeconds(sl, secs), 0))
}

/** Every order of a few things, the given one first. */
function orders<T>(xs: readonly T[]): T[][] {
  return xs.length < 2 ? [[...xs]] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest]))
}

/** English's part of the day, held to its share of the time, or null when nothing it wants fits. */
function englishBlock(d: Derived, today: number, r: Rng, want: EnglishTurn, share: number, slack: number, rebuilding: boolean, mathOpens: boolean): { block: Block; did: EnglishTurn; took: number } | null {
  if (want.kind === 'parts') return { block: partsBlock(share), did: want, took: share }
  if (want.kind === 'reading') {
    const size = readingFits(d, today, share + slack)
    if (size) return { block: readingBlock(size, true), did: want, took: readingSeconds(size) }
    // Too little time for any: English has the turn, with no opening questions, which the rest of the day wasn't planned around.
    return want.else && englishBlock(d, today, r, want.else, share, slack, rebuilding, true)
  }
  if (want.kind === 'writing') {
    const size = writingFits(d, today, share + slack)
    return size && { block: writingBlock(size), did: want, took: WRITE_S[size] }
  }
  if (want.kind === 'check') {
    const block = mathOpens ? null : englishCheckBlock(d, today, share + slack)
    return block && { block, did: want, took: block.slots.length * ENGLISH_CHECK_S }
  }
  if (want.kind === 'lesson' && !(rebuilding && !want.lesson.continuing)) {
    const { skill } = want.lesson, took = englishLessonSeconds(skill)
    // Opening questions are a placement, and math's lesson has had the session's one: this one starts with its explanation.
    const slots = englishLessonSlots(d, skill).filter((x) => !(mathOpens && x.role === 'probe'))
    if (share + slack >= took - 30) return { block: { kind: 'lesson', subject: ENGLISH, tech: skill, slots, budgetS: Math.max(share, took) }, did: want, took: Math.max(took, Math.min(share, took + 60)) }
  }
  const slots = englishPractice(d, today, r)
  if (!slots.length) return null
  const took = Math.min(share, slots.reduce((t, sl) => t + slotSeconds(sl, 0), 0))
  return { block: { kind: 'practice', subject: ENGLISH, slots, budgetS: took }, did: { kind: 'practice' }, took }
}

// ---------- swapping a block ----------

export interface Alternative {
  /** Shown on the swap button, e.g. "Focus on Make a ten". */
  label: string
  block: Block
  /** What the round is, a line at a time, shown when it's picked (the pick-your-method round's introduction: A15, B16, C22 or D19). */
  intro?: readonly string[]
}

/** The weakest trick in use: lowest skill estimate, then the longest unseen. */
export function weakest(d: Derived, today: number): string | null {
  const st = statuses(d, today)
  const pool = ORDER.filter((id) => st.get(id) === 'learning' || st.get(id) === 'known')
  if (!pool.length) return null
  return [...pool].sort((a, b) => (d.skills[a]?.v ?? 0) - (d.skills[b]?.v ?? 0) || (d.skills[a]?.lastT ?? 0) - (d.skills[b]?.lastT ?? 0))[0]
}

/** A strand's round needs a few methods to pick from. */
const MIX_MIN = 3

/** The mix's tricks in use now: being learned or known. */
const mixPool = (d: Derived, today: number, mix: Mix): string[] =>
  mix.techs.filter((id) => ['learning', 'known'].includes(statusOf(d, id, today)))

/**
 * Which strand's "pick your method" round to offer: one with at least 3 tricks
 * in use, taken at random when there are several, or else the one with the most.
 */
export function pickMix(d: Derived, today: number, r: Rng): Mix {
  const sized = MIXES.map((mix) => ({ mix, n: mixPool(d, today, mix).length }))
  const enough = sized.filter((x) => x.n >= MIX_MIN)
  if (enough.length > 1) return r.pick(enough).mix
  return sized.reduce((best, x) => (x.n > best.n ? x : best)).mix
}

/**
 * A "pick your method" round: every trick in use from one strand's mix, about
 * 3 in 10 decoys or no-trick items. A mix holds only ways to work a problem
 * out, so A14's yes/no check stays out, and strand E has none.
 */
export function mixedSlots(d: Derived, today: number, r: Rng, n: number, mix: Mix = MIXES[0]): Slot[] {
  const pool = mixPool(d, today, mix)
  if (!pool.length) return []
  const decoyPool = pool.filter((id) => byId.get(id)?.decoy)
  const decoys = decoyPool.length ? Math.round(n * 0.3) : 0
  const slots: Slot[] = [
    ...dealt(pool, n - decoys, r).map((tech): Slot => ({ tech, role: 'practice' })),
    ...dealt(decoyPool, decoys, r).map((tech): Slot => ({ tech, role: 'decoy', decoy: true })),
  ]
  return spread(r.shuffle(slots))
}

const mixIntro = (mix: Mix): readonly string[] => { const e = EXPLANATIONS.get(mix.intro); return e ? [...e.steps, ...e.notes] : [] }

/**
 * Up to 2 alternatives for a block that hasn't started. Review and placement
 * blocks have none: the scheduler owns review timing, and placement runs once.
 */
export function alternatives(b: Block, d: Derived, now: Date, r: Rng): Alternative[] {
  // New cards and their recall have no stand-in: they are the day's intake and its check.
  if (b.defer || b.kind === 'review' || b.kind === 'baseline' || b.kind === 'rebuild' || b.kind === 'new' || b.kind === 'recall' || b.kind === 'check') return []
  const today = studyDay(now)
  const size = b.slots.length
  const out: Alternative[] = []
  if (b.subject === MATH) {
    // Another math skill that's ready, or mental math instead (math's part then comes back the next day).
    // A lesson under way is finished first. No opening questions here: the session may have placed something already.
    const fresh = b.kind === 'lesson' && b.tech !== undefined && statusOf(d, b.tech, today) === 'new'
    const other = fresh ? newMath(d, today).find((id) => id !== b.tech) : undefined
    if (other) out.push({ label: `Learn ${mathTitle(other)} instead`, block: { kind: 'lesson', subject: MATH, tech: other, slots: mathLessonSlots(d, other).filter((x) => x.role !== 'probe'), budgetS: b.budgetS } })
    const practice = practiceSlots(d, today, r)
    if (practice.length) out.push({ label: 'Mental-math practice instead', block: { kind: 'practice', slots: practice, budgetS: b.kind === 'lesson' ? lessonSeconds(b.tech!) : b.budgetS } })
    return out
  }
  if (b.subject === ENGLISH) {
    // The same for English.
    const fresh = b.kind === 'lesson' && b.tech !== undefined && statusOf(d, b.tech, today) === 'new'
    const other = fresh ? newEnglish(d, today).find((id) => id !== b.tech) : undefined
    if (other) out.push({ label: `Learn ${englishTitle(other)} instead`, block: { kind: 'lesson', subject: ENGLISH, tech: other, slots: englishLessonSlots(d, other).filter((x) => x.role !== 'probe'), budgetS: b.budgetS } })
    const practice = practiceSlots(d, today, r)
    if (practice.length) out.push({ label: 'Mental-math practice instead', block: { kind: 'practice', slots: practice, budgetS: b.kind === 'lesson' ? englishLessonSeconds(b.tech!) : b.budgetS } })
    return out
  }
  if (b.kind === 'dive') {
    // The weakest FTC skill practised so far, or mental math instead (the dive then tries again another day).
    const w = weakestSkill(d, liveGenerators().map((g) => g.id).filter((id) => d.skills[id] !== undefined))
    if (w) out.push({ label: `Focus on ${titleFtc(w) ?? w}`, block: { kind: 'dive', slots: Array.from({ length: size }, (): Slot => ({ tech: w, role: 'practice', blocked: true })), budgetS: b.budgetS } })
    const practice = practiceSlots(d, today, r)
    if (practice.length) out.push({ label: 'Mental-math practice instead', block: { kind: 'practice', slots: practice, budgetS: b.budgetS } })
    return out
  }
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
  const mix = pickMix(d, today, r)
  const mixed = mixedSlots(d, today, r, size, mix)
  if (mixed.length) out.push({ label: 'Pick-your-method round', block: { kind: b.kind, slots: mixed, budgetS: b.budgetS }, intro: mixIntro(mix) })
  return out
}

/** The plan with block i swapped (from the home screen, before Begin). */
export function swapBlock(plan: Plan, i: number, alt: Alternative): Plan {
  return { ...plan, blocks: plan.blocks.map((b, k) => (k === i ? alt.block : b)) }
}

