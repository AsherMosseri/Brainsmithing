// Runs one session: serves items, grades answers, and records events. The UI
// shows `current()` and calls `answer()`, `next()` and `rate()`; everything
// that decides grades and order lives here so it can be tested without a screen.
//
// Grading (the plan's app-wide rules):
// - The first attempt of the day on a due card is its FSRS review. Right is
//   Good (Hard if hinted). Wrong gets a twin at once: twin right is Hard (a
//   slip), twin wrong is Again.
// - After an Again: re-ask after 3 other items and again at the end of the
//   session. Each correct retry sends Good; a wrong one is re-taught, never sent.
// - A placed trick (no card) whose twin is also missed gets a card (Again).
// - Cards (FTC) have one item each, so no twin: a card's first recall (the
//   session it's taught) and each due review send Good when right (Hard after
//   a hint or a "close"), Again when missed, and an Again gets the same retries.
// - Everything else is Elo-only practice, FTC dives included.
// - Math and English reviews, twins and retries work the same way. Their
//   lessons add problems one at a time as the learner climbs (math/lesson.ts),
//   and their checks pick each question from the answers so far (math/check.ts,
//   english/check.ts).
// - Words are cards with several sentences each, typed in reviews: no twin, the
//   same retries. A new one is met at the close; its first question there is
//   practice, and the next day's typed review makes its card.
// - A spelling word's first try sends nothing when it's right (it's placed and
//   never asked again) and Again when it isn't, which makes its card.
// - A trivia fact is never a review: a miss marks it to be asked once more.
// - Questions about a passage are practice, and stay with their passage: once
//   it's open, they're all asked, whatever the time, and nothing comes between.
// - Writing is a screen of its own (ui/Write.tsx) and no answer at all: the
//   session only marks a piece finished, or goes on without it.

import { studyDay } from '../../engine/day.ts'
import { fold, type Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import { settingsOf } from '../../engine/settings.ts'
import { Grade } from '../../engine/grades.ts'
import { pref } from '../../engine/elo.ts'
import { rng, rngFrom, type Rng } from '../../engine/rng.ts'
import type { Block, BlockKind, Plan, Slot } from '../../engine/session.ts'
import { buttonBias, frustrated, nudgeBias, OPEN_STALE_P, shouldStopLesson, STALE_MS, target, type BlockKind as TargetKind } from '../../engine/targets.ts'
import { NOT_LEARNED, type Input, type NewEv, type Stored } from '../../sync/events.ts'
import { isPlay, subjectOf } from '../../engine/subjects.ts'
import { byId } from '../../gen/mental/index.ts'
import { englishSkill, englishSoftTime, englishVersion } from '../../gen/english/map.ts'
import { isJava } from '../../gen/java/java.ts'
import { isCarta } from '../../gen/cartas/cartas.ts'
import { isEar } from '../../gen/listening/listening.ts'
import { isPlain } from '../../gen/plain/subjects.ts'
import { isSpanish } from '../../gen/spanish/spanish.ts'
import { sentenceKey } from '../../gen/english/english.ts'
import type { Misstep } from '../../gen/mental/diagnose.ts'
import type { Step, Tier } from '../../gen/mental/types.ts'
import { ENGLISH, isEnglish } from '../english/catalog.ts'
import * as english from '../english/check.ts'
import { luck } from '../english/items.ts'
import { chooseEnglish, dueEnglish, ENGLISH_STREAK, englishLessonSeconds, englishLessonSlots } from '../english/plan.ts'
import { cardById, DRILL_SKILLS, dueCards, FTC } from '../ftc/catalog.ts'
import { GRAPH } from '../graph.ts'
import { answerText, check, misstepOf, noteOn, serve, slipIn, stepsOf, type Served } from '../items.ts'
import { COURSE_KEY, isMath, MATH, mathSeconds, type Course } from '../math/catalog.ts'
import { checkBegun, extraProblem, nextQuestion, outcome, SLOW } from '../math/check.ts'
import { climb, exampleFirst, type Rung, type Shown } from '../math/lesson.ts'
import { alikeKey, askedKeys } from '../math/items.ts'
import { chooseMath, dueMath, lessonSeconds, mathLessonSlots, topNeeded } from '../math/plan.ts'
import { mathById } from '../../gen/math/index.ts'
import type { Problem as MathProblem } from '../../gen/math/types.ts'
import { canPass, dueVocab, isPart, isVocab, known, nextWord, VOCAB } from '../words/catalog.ts'
import { meetSlots, partsSlots } from '../words/plan.ts'
import { wordKey, wordsLoaded, wordVersion } from '../../gen/words/words.ts'
import { isSpelling, knownSpelling, SPELLING, turnSlots } from '../spelling/catalog.ts'
import { spellingsLoaded, spellingVersion } from '../../gen/spelling/spelling.ts'
import { factMark, factToday, isTrivia, knownFact, nextFacts, TRIVIA } from '../trivia/catalog.ts'
import { factsLoaded, factVersion } from '../../gen/trivia/trivia.ts'
import { answeredReading, isReading, knownPassage, levelNow, nextPassage, passageSlots, READING, READING_TURN, readingSlots, sizeOf, slowRead } from '../reading/catalog.ts'
import { findPassage, passageVersion, readingLoaded } from '../../gen/reading/reading.ts'
import { proseOf, wordCount } from '../../gen/reading/kit.ts'
import { GRAMMAR_TURN, isWriting, knownTask, nextTask, sizeOf as lengthOf, WRITING, writingSlots, wroteToday } from '../writing/catalog.ts'
import { beganEvents, finishedEvent } from '../writing/finish.ts'
import { SUBJECT } from './catalog.ts'
import { alternatives, chooseLesson, dueTechs, GATE, lessonSlots, type Alternative } from './plan.ts'

export interface RunnerDeps {
  sch: Schedulers
  derived: Derived
  record: (ev: NewEv) => Promise<Stored>
  /**
   * Derived state as it stands after the last record (the store's, which
   * re-folds when needed: an "I was right" on an earlier answer, another
   * device's events). Without it the session folds each event itself.
   */
  current?: () => Derived
  now: () => number
  /** Seeds item choice; differs per session. */
  seed: string
  /** This device's time to copy a number (ms); placement allows for it. */
  copyMs?: number
  /**
   * Called after every step with the session's state, or null once it ends.
   * The app keeps it on the device, so a session iOS closed mid-way resumes
   * exactly where it was (same item, lesson gate, retries).
   */
  save?: (snap: SessionSnap | null) => void | Promise<void>
  /** Writing tasks with a draft on this device, which come before new ones. Absent where there's nowhere to keep writing: then there's none in the session. */
  drafted?: () => readonly string[]
}

/**
 * 1: a session without math. 2: one with math in it, which a version of the
 * app from before math can't carry on, so it starts a fresh one instead.
 * 3: the same, from when math can have stories, algebra or a picture in it, or
 * be answered on the picture. A version from before those can't show them, so
 * it starts fresh too. 4: the same, from when there can be English in it. 5:
 * the same, from when there can be words. 6: the same, from when there can be
 * spelling or a trivia fact. 7: the same, from when there can be reading. 8: the
 * same, from when there can be writing. This version carries on all eight.
 */
export type SnapVersion = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

/** A lesson under way: every answer for the frustration guard, and its graded problems (with their tiers, for math's climb). */
interface Lesson extends Shown { tech: string; answers: boolean[]; gate: { ok: boolean; hint: boolean; tier?: Tier }[]; /** Stopped by the guard: no more problems. */ over?: true }

/** Everything a session needs to carry on: structured-clone data (exact answers are BigInt), kept in IndexedDB. */
export interface SessionSnap {
  v: SnapVersion
  /** The study day it belongs to; a session never resumes on another day. */
  day: number
  seed: string
  rng: number[]
  plan: Plan
  /** The newest event when this was saved. */
  lastRecId: string | null
  /**
   * sessionKey() when this was saved. A change since (a crash between an answer
   * and the save, or another device's answers) makes it stale; a settings change
   * doesn't. Snapshots saved before it existed compare lastRecId instead.
   */
  key?: string
  bi: number
  queue: Slot[]
  blockMs: number
  view: View | null
  answeredCurrent: boolean
  pending: Pending | null
  retries: Pending[]
  endRetry: string[]
  wrapping: boolean
  answered: number
  right: number
  recent: boolean[]
  /** Absent in snapshots saved before FTC answers were kept apart. */
  recentFtc?: boolean[]
  /** The rest are absent in snapshots saved before math. */
  recentMath?: boolean[]
  /** Absent in snapshots saved before English. */
  recentEn?: boolean[]
  /** Absent in snapshots saved before words. */
  recentWords?: boolean[]
  /** Pieces of writing finished. Absent in snapshots saved before writing. */
  wrote?: number
  asked?: string[]
  checked?: number
  lesson: Lesson | null
  placement: [string, { ok: boolean; ms: number; tier: number }[]][]
  lastEvent: Stored | null
}

/** Subjects whose lessons climb, whose checks go by the answers so far, and whose skills are in a map. */
const mapped = (id: string) => isMath(id) || isEnglish(id)
const hasSkill = (id: string) => (isMath(id) ? mathById.has(id) : englishSkill.has(id))
/** Whether this version of the app has every math and English skill, and every word, spelling word, passage and fact, a saved session holds: a version put back after a newer one may not. */
function servable(snap: SessionSnap): boolean {
  const shown = snap.view && 'served' in snap.view ? [snap.view.served.slot] : snap.view?.type === 'write' ? [{ tech: snap.view.task }] : []
  return [...snap.plan.blocks.flatMap((b) => b.slots), ...snap.queue, ...shown].every((x) => (mapped(x.tech) ? hasSkill(x.tech) : isSpelling(x.tech) ? knownSpelling(x.tech) : isTrivia(x.tech) ? knownFact(x.tech) : isReading(x.tech) ? knownPassage(x.tech) : isWriting(x.tech) ? knownTask(x.tech) : !wordsLoaded() || x.tech === VOCAB || known(x.tech)))
}

/**
 * The parts of the log a saved session depends on: answers from any device,
 * marks, session ends, corrections, and the two settings the runner writes
 * itself (its bias and catch-up). Other settings, like bedtime, the theme or
 * the timer, and copy checks don't count: the runner reads settings live. Nor
 * do games, trivia, riddles, spelling, reading and writing, which can all be done while a session waits.
 */
export function sessionKey(d: Derived): string {
  let answers = 0
  for (const [id, k] of Object.entries(d.skills)) if (!DRILL_SKILLS.has(id) && !isPlay(id) && !aside(id)) answers += k.attempts
  const marks = Object.keys(d.marks).filter((id) => !aside(id)).sort().map((id) => [id, Object.entries(d.marks[id]).sort(([a], [b]) => (a < b ? -1 : 1))])
  const own = (key: string) => d.settings[key]?.t ?? 0
  // FTC's, math's and English's bias join only once set, so sessions saved before those existed stay current.
  const ftcBias = own(`bias.${FTC}`), mathBias = own(`bias.${MATH}`), enBias = own(`bias.${ENGLISH}`)
  return JSON.stringify([answers, marks, d.lastEnd, Object.keys(d.fixed).length, d.anomalies.length, own(`bias.${SUBJECT}`), own('catchup'), ...(ftcBias ? [ftcBias] : []), ...(mathBias ? [MATH, mathBias] : []), ...(enBias ? [ENGLISH, enBias] : [])])
}

/** What the games list, the lesson pages and Coach's talks can add to while a session waits. */
const aside = (id: string) => isJava(id) || isSpanish(id) || isPlain(id) || isEar(id) || isCarta(id) || ['tr', 'rd', 'sp', 'say', 'sayit', 'hand', 'prog', 'part', 'talk', READING, WRITING].includes(subjectOf(id))

export type View =
  /** `subject` is set on math's and English's blocks; `canSkip` offers "I haven't learned this". */
  | { type: 'item'; served: Served; block: BlockKind; n: number; subject?: string; canSkip?: true }
  | { type: 'explain'; served: Served; block: 'lesson' | 'rebuild' | 'new' | 'dive'; subject?: string }
  /** The word of the day, before its question. `canPass`: "I know this one" is still offered today. */
  | { type: 'meet'; word: string; block: 'close'; subject: string; canPass: boolean }
  /** A piece to write (ui/Write.tsx, which keeps the draft). It ends with wrote(), leaveWriting() or skipTask(). */
  | { type: 'write'; task: string; block: 'dive'; subject: string }
  /** What a check is, before its first question. */
  | { type: 'intro'; block: 'check'; subject: string; questions: number; first: boolean }
  /** `rest`: a check, a lesson or a piece of writing that isn't finished, and goes on another day. */
  | { type: 'block-end'; block: BlockKind; rate: boolean; subject?: string; rest?: true }
  /** Counts leave out a check's questions, which are given on their own. */
  | { type: 'done'; answered: number; right: number; checked?: number; /** The check's subject, when it isn't math. */ checkOf?: string; /** Pieces of writing finished. */ wrote?: number }

export interface Feedback {
  ok: boolean
  answer: string
  steps: Step[]
  /** The step that went wrong, when the code can tell (misses only). */
  misstep: Misstep | null
  /** A twin of this item comes next. */
  twin: boolean
  gate?: 'passed' | 'failed' | 'setback'
  /** What the wrong answer looks like it came from, when it matches a mistake the code knows. */
  slip?: string
  /** Something to know about a right answer: how the word typed is spelled, or the form the sentence takes. */
  note?: string
  /** A missed fact is asked once more, another day. */
  again?: boolean
  /** Answered "I haven't learned this". */
  never?: boolean
  /** The lesson's opening questions showed the skill is known already, so the lesson ends. */
  placed?: boolean
  /** The frustration guard stopped the lesson. */
  stopped?: boolean
  /** A missed card comes back later in this session. */
  retry?: boolean
  eventId: string
}

export interface Pending {
  slot: Slot
  /** For a twin: the missed attempt and whether it was a review, or a placed trick without a card. */
  tw?: { id: string; review: boolean; placed: boolean }
  /** For a retry: serve once this many answers have been given. */
  after?: number
}

const BLK_TARGET: Record<BlockKind, TargetKind> = {
  baseline: 'placement', warmup: 'warmup', review: 'review', lesson: 'practice', practice: 'practice', rebuild: 'practice',
  new: 'review', recall: 'review', dive: 'practice', check: 'placement', close: 'practice',
}

/** The subject whose Harder / Same / Easier a block's end sets: the block's own, FTC for a dive, mental math for its blocks and the review. */
const blockSubject = (b: { kind: BlockKind; subject?: string }) => b.subject ?? (b.kind === 'dive' ? FTC : SUBJECT)
/** Teaching and recalling today's new cards, placement, words and writing have no difficulty to rate. Reading sets its own (reading/catalog.ts). */
const rated = (b: { kind: BlockKind; subject?: string }) => !['baseline', 'new', 'recall', 'check', 'close'].includes(b.kind) && !(b.subject && [VOCAB, SPELLING, TRIVIA, READING, WRITING].includes(b.subject))
/** Seconds per item for feedback, counted against a block's budget. */
const FEEDBACK_MS = 3000
const RETRY_AFTER = 3
/** How far past its time a math review or practice may end before the mental-math practice after it is cut to fit. */
const LATE_S = 90
const SLOW_FACTOR = 1.5

/** Whether a saved math problem's or English question's generator, or a word's, spelling word's, fact's or passage's version, is still the one that made it: its working comes from that code. */
function canShow(view: View | null): boolean {
  if (view?.type !== 'item' && view?.type !== 'explain') return true
  const { skill, gen, card, cv } = view.served
  if (card && isVocab(card)) return !wordsLoaded() || cv === wordVersion(card)
  if (card && isSpelling(card)) return !spellingsLoaded() || cv === spellingVersion(card)
  if (card && isTrivia(card)) return !factsLoaded() || cv === factVersion(card)
  if (card && isReading(card)) return !readingLoaded() || cv === passageVersion(card)
  return isMath(skill) ? gen === `${skill}@${mathById.get(skill)?.v}` : !isEnglish(skill) || gen === `${skill}@${englishVersion(skill)}`
}

export class MentalSession {
  private d: Derived
  private r: Rng
  private bi = -1
  private queue: Slot[] = []
  private blockMs = 0
  private view: View | null = null
  private pending: Pending | null = null
  private retries: Pending[] = []
  private endRetry: string[] = []
  private wrapping = false
  private answered = 0
  private right = 0
  /** Answers this session in mental math, and in FTC, for each one's own frustration guard and bias. */
  private recent: boolean[] = []
  private recentFtc: boolean[] = []
  private recentMath: boolean[] = []
  private recentEn: boolean[] = []
  private recentWords: boolean[] = []
  /** Math prompts, story frames and English sentences seen this session, so none is asked twice. */
  private asked = new Set<string>()
  /** Check questions answered; the Done screen counts them apart. */
  private checked = 0
  private lesson: Lesson | null = null
  private placement = new Map<string, { ok: boolean; ms: number; tier: number }[]>()
  private lastEvent: Stored | null = null
  /** Pieces of writing finished; and whether the one on screen was left for later. */
  private written = 0
  private leftOff = false
  private ended = false
  /** The item on screen has been answered (next() comes next). */
  private answeredCurrent = false
  private lastRecId: string | null
  private day: number

  private readonly deps: RunnerDeps
  private plan: Plan

  constructor(deps: RunnerDeps, plan: Plan) {
    this.deps = deps
    this.plan = plan
    this.d = deps.derived
    this.r = rng(deps.seed)
    this.lastRecId = deps.derived.last?.id ?? null
    this.day = this.today()
  }

  /** The state to save. The view and plan are copied, so later steps don't change a saved snapshot. */
  snapshot(): SessionSnap {
    const holds = (subject: string) => this.plan.blocks.some((b) => b.subject === subject || b.slots.some((x) => subjectOf(x.tech) === subject))
    return structuredClone({
      v: holds(WRITING) ? 8 : holds(READING) ? 7 : holds(SPELLING) || holds(TRIVIA) ? 6 : holds(VOCAB) ? 5 : holds(ENGLISH) ? 4 : holds(MATH) ? 3 : 1, day: this.day, seed: this.deps.seed, rng: this.r.state(), plan: this.plan,
      lastRecId: this.lastRecId, key: sessionKey(this.d), bi: this.bi, queue: this.queue, blockMs: this.blockMs, view: this.view,
      answeredCurrent: this.answeredCurrent, pending: this.pending, retries: this.retries, endRetry: this.endRetry,
      wrapping: this.wrapping, answered: this.answered, right: this.right, recent: this.recent, recentFtc: this.recentFtc, recentMath: this.recentMath, recentEn: this.recentEn, recentWords: this.recentWords,
      asked: [...this.asked], checked: this.checked, lesson: this.lesson,
      placement: [...this.placement], lastEvent: this.lastEvent, ...(this.written ? { wrote: this.written } : {}),
    })
  }

  /**
   * A session from a saved snapshot, or null when it can't safely carry on:
   * another version, another day, or answers, marks or session events recorded
   * since it was saved (see sessionKey).
   */
  static restore(deps: RunnerDeps, snap: SessionSnap): MentalSession | null {
    if (![1, 2, 3, 4, 5, 6, 7, 8].includes(snap.v) || snap.seed !== deps.seed || !servable(snap) || !canShow(snap.view) || (snap.view?.type === 'write' && !deps.drafted)) return null
    if (snap.day !== studyDay(new Date(deps.now()))) return null
    if (snap.key === undefined ? (deps.derived.last?.id ?? null) !== snap.lastRecId : sessionKey(deps.derived) !== snap.key) return null
    const s = new MentalSession(deps, snap.plan)
    s.r = rngFrom(snap.rng)
    s.bi = snap.bi
    s.queue = snap.queue
    s.blockMs = snap.blockMs
    s.view = snap.view
    s.answeredCurrent = snap.answeredCurrent
    s.pending = snap.pending
    s.retries = snap.retries
    s.endRetry = snap.endRetry
    s.wrapping = snap.wrapping
    s.answered = snap.answered
    s.right = snap.right
    s.recent = snap.recent
    s.recentFtc = snap.recentFtc ?? []
    s.recentMath = snap.recentMath ?? []
    s.recentEn = snap.recentEn ?? []
    s.recentWords = snap.recentWords ?? []
    s.asked = new Set(snap.asked ?? [])
    s.checked = snap.checked ?? 0
    s.lesson = snap.lesson
    s.placement = new Map(snap.placement)
    s.lastEvent = snap.lastEvent
    s.written = snap.wrote ?? 0
    return s
  }

  /** The screen to show after restore(): the same item, or the next one if it was already answered. */
  async resume(): Promise<View> {
    if (this.view?.type === 'item' && (this.answeredCurrent || this.answeredElsewhere(this.view.served))) { this.answeredCurrent = true; return this.next() }
    // The piece was finished from "Write something" meanwhile, or just before the app closed: the day has had its writing.
    if (this.view?.type === 'write' && wroteToday(this.d, this.today())) { this.queue = []; return this.next() }
    return this.current()
  }

  /** A fact, a spelling word or a passage's question answered since this was saved: by another device, or just before the app closed. sessionKey() leaves those out. */
  private answeredElsewhere({ slot }: Served): boolean {
    if (isReading(slot.tech)) return answeredReading(this.d, slot.tech, slot.q ?? 0, this.today())
    return isTrivia(slot.tech) ? !factToday(this.d, this.today()) : slot.role === 'try' && this.d.marks[slot.tech] !== undefined
  }

  private async persist(): Promise<void> {
    await this.deps.save?.(this.ended ? null : this.snapshot())
  }

  get derived(): Derived { return this.d }
  current(): View { if (!this.view) throw new Error('call start() first'); return this.view }

  private async rec(ev: NewEv): Promise<Stored> {
    const s = await this.deps.record(ev)
    this.d = this.deps.current ? this.deps.current() : fold(this.deps.sch, [s], this.d, GRAPH)
    this.lastRecId = s.id
    return s
  }
  private today() { return studyDay(new Date(this.deps.now())) }
  private get block(): Block | undefined { return this.plan.blocks[this.bi] }
  private recentIn(subject: string) { return subject === FTC ? this.recentFtc : subject === MATH ? this.recentMath : subject === ENGLISH ? this.recentEn : subject === VOCAB ? this.recentWords : this.recent }
  private bias(subject = SUBJECT) { const v = this.d.settings[`bias.${subject}`]?.val; return typeof v === 'number' ? v : 0 }

  async start(): Promise<View> {
    await this.rec({ k: 'ss', phase: 'start', len: this.plan.minutes })
    if (this.plan.mode === 'catchup' && this.d.settings.catchup?.val !== true) await this.rec({ k: 'st', key: 'catchup', val: true })
    await this.enterBlock(0)
    await this.persist()
    return this.current()
  }

  private async enterBlock(i: number): Promise<void> {
    this.bi = i
    this.blockMs = 0
    this.lesson = null
    const b = this.block
    if (!b) return this.advance()
    if (b.kind === 'check') {
      // Another device may have finished the check since the plan was made, or this one closed before its marks.
      await this.settleCheck()
      if (!this.checkLeft) return this.enterBlock(i + 1)
      this.queue = [...b.slots]
      const subject = b.subject ?? MATH
      await this.rec({ k: 'mk', skill: subject, mark: 'dive' })
      this.view = { type: 'intro', block: 'check', subject, questions: b.slots.length, first: !(subject === ENGLISH ? english.checkBegun(this.d) : checkBegun(this.d)) }
      return
    }
    if (b.defer === 'lesson') {
      const pick = chooseLesson(this.d, this.today(), { paused: false, catchup: false })
      if (!pick) return this.enterBlock(i + 1)
      b.tech = pick.tech
      b.slots = lessonSlots(pick.tech)
      delete b.defer
    }
    if (b.defer === 'parts') { b.slots = partsSlots(this.d, this.today(), this.r); delete b.defer }
    if (b.defer === 'word') {
      const id = nextWord(this.d)
      b.slots = id ? meetSlots(id) : []
      delete b.defer
    }
    if (b.defer === 'spelling') { b.slots = turnSlots(this.d); delete b.defer }
    if (b.defer === 'reading') { b.slots = readingSlots(this.d, this.today(), b.read ?? 's'); delete b.defer }
    if (b.defer === 'writing') { b.slots = !this.deps.drafted || wroteToday(this.d, this.today()) ? [] : writingSlots(this.d, this.today(), b.write ?? 1, this.deps.drafted()); delete b.defer }
    if (b.defer === 'fact') {
      const [id] = factsLoaded() && factToday(this.d, this.today()) ? nextFacts(this.d, this.today(), 1) : []
      b.slots = id ? [{ tech: id, role: 'practice' }] : []
      delete b.defer
    }
    if (b.subject && [VOCAB, SPELLING, TRIVIA, READING, WRITING].includes(b.subject) && !b.slots.length) return this.enterBlock(i + 1)
    this.queue = [...b.slots]
    if (b.kind === 'lesson' && b.tech) {
      this.lesson = { tech: b.tech, answers: [], gate: [] }
      await this.rec({ k: 'mk', skill: b.tech, mark: 'started' })
    }
    if (b.kind === 'rebuild' && b.tech) await this.rec({ k: 'mk', skill: b.tech, mark: 'rebuilt' })
    if (b.kind === 'dive' && !b.subject) await this.rec({ k: 'mk', skill: FTC, mark: 'dive' })
    // A turn at word parts is English's turn too.
    if (b.kind === 'dive' && b.subject === VOCAB) await this.rec({ k: 'mk', skill: ENGLISH, mark: 'dive' })
    // So is reading, when it takes one and not time to spare, and writing, which always does.
    if (b.turn) { await this.rec({ k: 'mk', skill: ENGLISH, mark: 'dive' }); if (b.subject === READING) await this.rec({ k: 'mk', skill: READING_TURN, mark: 'dive' }) }
    if (b.grammar) await this.rec({ k: 'mk', skill: GRAMMAR_TURN, mark: 'dive' })
    if (b.subject && b.kind !== 'rebuild' && b.kind !== 'close') await this.rec({ k: 'mk', skill: b.subject, mark: 'dive' })
    return this.advance()
  }

  /** The class the learner is in now, asked on the check's first screen: it sets how likely each skill is known before any question. */
  async setCourse(course: Course): Promise<void> {
    await this.rec({ k: 'st', key: COURSE_KEY, val: course })
    await this.persist()
  }

  /** Whether the block's check has a question left to ask. */
  private get checkLeft(): boolean { return this.block?.subject === ENGLISH ? english.nextQuestion(this.d) !== null : nextQuestion(this.d) !== null }

  /** Once the check has what it needs, mark what it found known and the strands (in English, the clusters) it covered. */
  private async settleCheck(): Promise<void> {
    const en = this.block?.subject === ENGLISH ? english.outcome(this.d) : null, ma = this.block?.subject === ENGLISH ? null : outcome(this.d)
    const out = en ? [...en.known, ...en.clusters] : ma ? [...ma.known, ...ma.strands] : null
    if (!out) return
    for (const id of out) await this.rec({ k: 'mk', skill: id, mark: 'placed' })
  }

  /** A check's open place, filled with the skill its next question is about; undefined when there's nothing left to ask. */
  private checkSlot(open: Slot): Slot | undefined {
    if (this.block?.subject === ENGLISH) { const q = english.nextQuestion(this.d); return q ? { ...open, tech: q.skill, tier: q.tier } : undefined }
    const next = nextQuestion(this.d)
    if (next === null) return undefined
    const extra = open.role === 'calib' ? extraProblem(this.d, this.r) : null
    return extra ? { ...open, tech: extra } : { ...open, role: 'check', tech: next }
  }

  /** Where a lesson's climb stands. */
  private climbed(L: Lesson, more: readonly Rung[] = []) {
    return climb([...L.gate.map((x) => ({ ok: x.ok, hint: x.hint, tier: x.tier ?? 1 })), ...more], isEnglish(L.tech) ? ENGLISH_STREAK : undefined, isMath(L.tech) ? topNeeded(L.tech) : undefined)
  }

  /** In a math or English lesson, the next problem on the way up, once its fixed start is done. */
  private climbSlot(): Slot | undefined {
    const L = this.lesson
    if (!L || L.over || !mapped(L.tech) || this.block?.kind !== 'lesson') return undefined
    const next = this.climbed(L)
    if (typeof next === 'string') return undefined
    // Out of time: it stops here and starts again another day, unless one more right answer would pass it, or an example has just been shown. The problem like that one comes first, or its working was read for nothing.
    const b = this.block
    const over = b.budgetS !== null && this.blockMs >= b.budgetS * 1000
    if (over && !L.then && this.climbed(L, [{ ok: true, hint: false, tier: next.tier }]) !== 'passed') return undefined
    // With no time left for an example and a problem like it, it keeps to the kinds it has shown.
    const late = b.budgetS !== null && isMath(L.tech) && this.blockMs / 1000 + mathSeconds(L.tech, next.tier) >= b.budgetS
    const kinds = late ? L.seen : L.then
    L.then = undefined
    return { tech: L.tech, role: 'gate', tier: next.tier, stepsHelp: isMath(L.tech) && next.tier < 3, ...(kinds ? { kinds: [...kinds] } : {}) }
  }

  private serveSlot(asks: Slot, block: BlockKind) {
    let slot = asks
    if (slot.role === 'meet') {
      this.view = { type: 'meet', word: slot.tech, block: 'close', subject: VOCAB, canPass: canPass(this.d, this.today()) }
      return
    }
    if (isWriting(slot.tech)) { this.leftOff = false; this.view = { type: 'write', task: slot.tech, block: 'dive', subject: WRITING }; return }
    const pt = this.targetFor(slot, block)
    const served: Served = { ...serve(slot, this.d, pt, this.r, this.asked), pt }
    if (this.lesson && isMath(slot.tech)) served.slot = slot = exampleFirst(slot, served.problem as MathProblem, this.lesson)
    if (isMath(slot.tech)) { for (const k of askedKeys(served.problem)) this.asked.add(k); const like = alikeKey(served.problem as MathProblem); if (like) this.asked.add(like) }
    // An English explanation shows its own examples, not the sentence drawn for its slot.
    const sentence = isEnglish(slot.tech) && slot.role !== 'explain' ? sentenceKey(served.problem) : null
    if (sentence) this.asked.add(sentence)
    if (isVocab(slot.tech) && slot.role !== 'explain') this.asked.add(wordKey(served.problem))
    // A miss from earlier, asked again before the word of the day, isn't part of the close.
    const subject = this.block?.kind === 'close' && block !== 'close' ? undefined : this.block?.subject
    const own = subject ? { subject } : {}
    this.answeredCurrent = false
    const explainAs = block === 'rebuild' || block === 'new' || block === 'dive' ? block : 'lesson'
    this.view = slot.role === 'explain' ? { type: 'explain', served, block: explainAs, ...own }
      : { type: 'item', served, block, n: this.answered + 1, ...own, ...(mapped(slot.tech) && ['check', 'calib', 'probe'].includes(slot.role) ? { canSkip: true } : {}) }
  }

  /**
   * The success target for an item: the slot's own (rebuild) or the block's,
   * except three misses in a row ask an easy one, and a skill untouched for
   * 30 days opens at 0.90 or easier. Placement keeps its own target.
   */
  private targetFor(slot: Slot, block: BlockKind): number {
    const placement = block === 'baseline' || block === 'check' || slot.role === 'baseline' || slot.role === 'probe'
    const recent = this.recentIn(subjectOf(slot.tech))
    let pt = slot.pt !== undefined && !placement && !frustrated(recent) ? slot.pt : target(BLK_TARGET[block], this.bias(subjectOf(slot.tech)), recent)
    const lastT = this.d.skills[slot.tech]?.lastT ?? 0
    if (!placement && lastT > 0 && this.deps.now() - lastT >= STALE_MS) pt = Math.max(pt, OPEN_STALE_P)
    return pt
  }

  /** Pick what to show next: a pending twin, a due retry, the block's next slot, or the end of the block. */
  private async advance(): Promise<void> {
    const b = this.block
    if (this.pending) { this.serveSlot(this.pending.slot, b?.kind ?? 'review'); return }
    // Retries wait out a lesson rather than interrupt its gate, and a check, which teaches nothing.
    // The word of the day comes last: anything missed is asked again before it.
    if (b?.kind === 'close') {
      this.gatherRetries()
      const tech = this.endRetry.shift()
      if (tech) { this.pending = { slot: { tech, role: 'retry' } }; this.serveSlot(this.pending.slot, 'review'); return }
    }
    // A passage already open keeps its questions together.
    while (this.queue[0] && isReading(this.queue[0].tech) && answeredReading(this.d, this.queue[0].tech, this.queue[0].q ?? 0, this.today())) this.queue.shift()
    const midway = this.queue[0]?.q !== undefined && !this.queue[0].opens
    const due = midway || b?.kind === 'lesson' || b?.kind === 'check' ? -1 : this.retries.findIndex((x) => (x.after ?? 0) <= this.answered)
    if (due !== -1 && b) { this.pending = this.retries.splice(due, 1)[0]; this.serveSlot(this.pending.slot, b.kind); return }
    if (this.wrapping) {
      const tech = this.endRetry.shift()
      if (tech) { this.pending = { slot: { tech, role: 'retry' } }; this.serveSlot(this.pending.slot, 'review'); return }
      return this.finish()
    }
    if (!b) return this.wrap()
    const over = b.budgetS !== null && this.blockMs >= b.budgetS * 1000
    // A math or English lesson always gets through its explanation and examples; its climb watches the time itself.
    const next = over && b.kind !== 'lesson' && !midway ? undefined : this.queue.shift() ?? this.climbSlot()
    const slot = next && b.kind === 'check' ? this.checkSlot(next) : next
    if (slot) {
      this.serveSlot(slot, b.kind)
      if (slot.opens) await this.rec({ k: 'mk', skill: slot.tech, mark: 'started' })
      return
    }
    if (await this.nextLesson(b)) return this.advance()
    if (b.kind === 'close') return this.enterBlock(this.bi + 1)
    await this.endBlock()
  }

  /**
   * A math or English lesson whose opening questions showed the skill is known
   * taught nothing, so it wasn't the day's new skill: with time for a lesson
   * left, the subject goes on to the next one. A check that asks 27 questions of a big map
   * leaves many known skills open, and a day for each would take months.
   */
  private async nextLesson(b: Block): Promise<boolean> {
    if (b.kind !== 'lesson' || !b.subject || this.lesson || b.tech === undefined || this.d.marks[b.tech]?.placed !== this.today()) return false
    const en = b.subject === ENGLISH, pick = (en ? chooseEnglish : chooseMath)(this.d, this.today(), { paused: false, catchup: false })
    if (!pick || b.budgetS === null || this.blockMs / 1000 + (en ? englishLessonSeconds : lessonSeconds)(pick.skill) > b.budgetS) return false
    b.tech = pick.skill
    b.slots = (en ? englishLessonSlots : mathLessonSlots)(this.d, pick.skill)
    this.queue = [...b.slots]
    this.lesson = { tech: pick.skill, answers: [], gate: [] }
    await this.rec({ k: 'mk', skill: pick.skill, mark: 'started' })
    return true
  }

  private async endBlock() {
    const b = this.block!
    const subject = blockSubject(b)
    if (b.kind === 'check') await this.settleCheck()
    this.holdPractice(b)
    const rest = b.subject !== undefined && (b.subject === WRITING ? this.leftOff : b.kind === 'check' ? this.checkLeft : b.kind === 'lesson' && b.tech !== undefined && this.lessonCut)
    const nudged = nudgeBias(this.bias(subject), this.recentIn(subject).slice(-10))
    if (rated(b) && nudged !== this.bias(subject)) await this.rec({ k: 'st', key: `bias.${subject}`, val: nudged })
    this.view = { type: 'block-end', block: b.kind, rate: rated(b), ...(b.subject ? { subject: b.subject } : {}), ...(rest ? { rest: true } : {}) }
  }

  /**
   * A math lesson may go past the time it was planned for, into the time after
   * it, and so may a review or practice where a long problem is missed: three
   * equations in three unknowns take two minutes, and come back twice. (Any
   * block can end a question late, so for those it takes more than that.) The
   * mental-math practice that would fill that time gets what's left, and is
   * dropped when that's under a minute.
   */
  private holdPractice(b: Block): void {
    const planned = b.kind === 'lesson' ? (b.tech !== undefined && isMath(b.tech) ? lessonSeconds(b.tech) : null) : ['review', 'practice'].includes(b.kind) && b.slots.some((x) => isMath(x.tech)) ? b.budgetS : null
    if (planned === null) return
    const over = this.blockMs / 1000 - planned, at = this.plan.blocks.findIndex((x, i) => i > this.bi && x.kind === 'practice' && !x.subject && x.budgetS !== null)
    if (over <= (b.kind === 'lesson' ? 0 : LATE_S) || at < 0) return
    const left = this.plan.blocks[at].budgetS! - over
    if (left < 60) this.plan.blocks.splice(at, 1)
    else this.plan.blocks[at].budgetS = left
  }

  /** The math or English lesson ran out of time part-way up: neither passed, nor out of tries, nor stopped, nor placed by its opening questions. */
  private get lessonCut(): boolean {
    const L = this.lesson
    if (!L || L.over) return false
    return typeof this.climbed(L) !== 'string'
  }

  /** At a block's end: what the next block could be swapped for (up to 2). */
  nextAlternatives(): Alternative[] {
    if (this.view?.type !== 'block-end') return []
    const next = this.plan.blocks[this.bi + 1]
    return next ? alternatives(next, this.d, new Date(this.deps.now()), this.r) : []
  }

  /**
   * The Harder / Same / Easier buttons at a block's end (or skip). Then on to
   * the next block, or to the alternative picked for it.
   */
  async rate(choice?: 'harder' | 'same' | 'easier', swapTo?: Alternative): Promise<View> {
    if (this.view?.type !== 'block-end') throw new Error('not at a block end')
    const subject = blockSubject({ kind: this.view.block, subject: this.view.subject })
    if (choice && choice !== 'same') await this.rec({ k: 'st', key: `bias.${subject}`, val: buttonBias(this.bias(subject), choice) })
    if (swapTo && this.plan.blocks[this.bi + 1]) this.plan.blocks[this.bi + 1] = swapTo.block
    await this.enterBlock(this.bi + 1)
    await this.persist()
    return this.current()
  }

  /** Continue past an explanation, or past feedback to the next item. */
  async next(): Promise<View> {
    if (this.view?.type === 'item' && !this.answeredCurrent) throw new Error('answer the item first')
    if (this.view?.type === 'meet') await this.rec({ k: 'mk', skill: this.view.word, mark: 'started' })
    if (this.view?.type === 'explain' && isPart(this.view.served.slot.tech)) await this.rec({ k: 'mk', skill: this.view.served.slot.tech, mark: 'started' })
    await this.advance()
    await this.persist()
    return this.current()
  }

  /** "I know this one": the word is put aside, and the next one shown. */
  async knowWord(): Promise<View> {
    if (this.view?.type !== 'meet' || !this.view.canPass) throw new Error('no word to pass over')
    await this.rec({ k: 'mk', skill: this.view.word, mark: 'placed' })
    const id = nextWord(this.d)
    this.queue = id ? meetSlots(id) : []
    await this.advance()
    await this.persist()
    return this.current()
  }

  /** "Not today": nothing is recorded, and the same word is there tomorrow. */
  async skipWord(): Promise<View> {
    if (this.view?.type !== 'meet') throw new Error('no word to skip')
    this.queue = []
    await this.advance()
    await this.persist()
    return this.current()
  }

  /** "Not today" on the fact: nothing is recorded, and it's there next time. */
  async skipFact(): Promise<View> {
    if (this.view?.type !== 'item' || !isTrivia(this.view.served.slot.tech) || this.answeredCurrent) throw new Error('no fact to skip')
    this.queue = []
    await this.advance()
    await this.persist()
    return this.current()
  }

  /** "Not this one" on a passage: it's put aside until the others have been read, and another is opened. */
  async skipPassage(): Promise<View> {
    if (this.view?.type !== 'item' || !isReading(this.view.served.slot.tech) || this.answeredCurrent) throw new Error('no passage to skip')
    const id = this.view.served.slot.tech
    await this.rec({ k: 'mk', skill: id, mark: 'stopped' })
    this.queue = this.queue.filter((x) => x.tech !== id)
    const other = this.queue.length ? null : nextPassage(this.d, this.today(), sizeOf(id), levelNow(this.d).band, [id])
    if (other) this.queue = passageSlots(this.d, other, this.today())
    await this.advance()
    await this.persist()
    return this.current()
  }

  /** The first words of the piece on screen: another device knows then that it's begun here. */
  async beganWriting(): Promise<void> {
    if (this.view?.type !== 'write') return
    for (const ev of beganEvents(this.d, this.view.task)) await this.rec(ev)
    await this.persist()
  }

  /** The piece on screen is finished, and kept as `of` (sync/pieces.ts). `ms`: how long it was worked on, if anyone knows. */
  async wrote(piece: { of: string; words: number }, ms = 0): Promise<View> {
    if (this.view?.type !== 'write') throw new Error('nothing being written')
    await this.rec(finishedEvent(this.d, this.view.task, piece))
    this.written++
    this.blockMs += ms
    this.queue = []
    await this.advance()
    await this.persist()
    return this.current()
  }

  /** "Finish it later": the draft stays on the device, and the session goes on. */
  async leaveWriting(): Promise<View> {
    if (this.view?.type !== 'write') throw new Error('nothing being written')
    this.leftOff = true
    this.queue = []
    await this.advance()
    await this.persist()
    return this.current()
  }

  /** "Not this one": it's put behind the others, and another of its length is opened. With no other, the session goes on. */
  async skipTask(): Promise<View> {
    if (this.view?.type !== 'write') throw new Error('nothing being written')
    const id = this.view.task
    await this.rec({ k: 'mk', skill: id, mark: 'stopped' })
    const other = nextTask(this.d, this.today(), lengthOf(id), [], [id])
    this.queue = other ? [{ tech: other, role: 'practice' }] : []
    await this.advance()
    await this.persist()
    return this.current()
  }

  private async wrap(): Promise<void> {
    this.wrapping = true
    this.gatherRetries()
    return this.advance()
  }
  private gatherRetries() {
    for (const x of this.retries.splice(0)) if (!this.endRetry.includes(x.slot.tech)) this.endRetry.push(x.slot.tech)
  }

  private async finish(): Promise<void> {
    if (!this.ended) {
      this.ended = true
      const today = this.today()
      // Only what a session would ask: FTC cards with FTC off, or held back by a Team Update, would keep catch-up on for good.
      const on = settingsOf(this.d)
      const left = dueTechs(this.d, today).length + (on.ftc ? dueCards(this.d, today).length : 0) + (on.math ? dueMath(this.d, today).length : 0) + (on.english ? dueEnglish(this.d, today).length : 0) + (on.words ? dueVocab(this.d, today).length : 0)
      await this.rec({ k: 'ss', phase: 'end', left, day: this.day })
      if (left === 0 && this.d.settings.catchup?.val === true) await this.rec({ k: 'st', key: 'catchup', val: false })
    }
    const checkOf = this.plan.blocks.find((b) => b.kind === 'check')?.subject
    this.view = { type: 'done', answered: this.answered - this.checked, right: this.right, ...(this.checked ? { checked: this.checked, ...(checkOf && checkOf !== MATH ? { checkOf } : {}) } : {}), ...(this.written ? { wrote: this.written } : {}) }
  }

  /** Stop early (Pause). Records the session end; answers so far are kept. */
  async stop(): Promise<View> {
    this.queue = []
    this.retries = []
    this.endRetry = []
    this.pending = null
    await this.finish()
    await this.persist()
    return this.current()
  }

  async answer(resp: string, ms: number, opts: { visible: boolean; hinted?: boolean; inp?: Input }): Promise<Feedback> {
    const v = this.view
    if (v?.type !== 'item') throw new Error('no item to answer')
    if (this.answeredCurrent) throw new Error('already answered')
    const { served } = v
    const { slot, problem } = served
    const t = byId.get(slot.tech)
    const ok = check(problem, resp)
    const today = this.today()
    const hinted = opts.hinted === true || slot.role === 'example'
    const cardId = served.card ?? served.skill
    const card = this.d.cards[cardId]
    const pend = this.pending
    this.pending = null

    let g: Grade | null = null
    let twinNext = false
    let gate: Feedback['gate']
    let stopped = false
    let retry = false
    let again = false
    let placed = false
    const marks: NewEv[] = []
    // Rebuild items are practice after re-teaching, never the card's review.
    const isReview = !slot.decoy && card !== undefined && isDue(card, today) && !reviewedToday(card, today)
      && ['review', 'practice'].includes(slot.role) && v.block !== 'rebuild'

    if (served.card !== undefined) {
      // A card: no twin. Its first recall, or a due review, is graded; an Again comes back as retries.
      const fresh = card === undefined || (isDue(card, today) && !reviewedToday(card, today))
      if (slot.role === 'retry') {
        if (ok && resp !== 'close' && this.d.lastAgain[cardId] === today) g = Grade.Good
      } else if (fresh && (slot.role === 'first' || slot.role === 'review')) {
        g = !ok ? Grade.Again : hinted || resp === 'close' ? Grade.Hard : Grade.Good
      } else if (slot.role === 'try' && card === undefined) {
        g = ok ? null : Grade.Again
        marks.push({ k: 'mk', skill: slot.tech, mark: ok ? 'placed' : 'started' })
      }
      if (isTrivia(slot.tech)) { const mark = factMark(this.d, slot.tech, ok); again = mark === 'started'; marks.push({ k: 'mk', skill: slot.tech, mark }) }
      if (isReading(slot.tech)) {
        const page = findPassage(slot.tech)
        if (slot.opens && opts.visible && page && slowRead(wordCount(proseOf(page)), ms)) marks.push({ k: 'mk', skill: slot.tech, mark: 'setback' })
        if (!this.queue.some((x) => x.tech === slot.tech)) marks.push({ k: 'mk', skill: slot.tech, mark: this.d.marks[slot.tech]?.placed === undefined ? 'placed' : 'rebuilt' })
      }
      if (g === Grade.Again) { this.scheduleRetry(slot.tech); retry = true }
    } else switch (slot.role) {
      case 'review':
      case 'practice':
        if (isReview && ok) g = hinted ? Grade.Hard : Grade.Good
        else if (!ok) twinNext = true
        break
      case 'twin':
        if (pend?.tw?.review) g = ok ? Grade.Hard : Grade.Again
        else if (pend?.tw?.placed && !ok) g = Grade.Again
        if (!ok) { this.scheduleRetry(slot.tech); retry = true }
        break
      case 'retry':
        if (ok && this.d.lastAgain[served.skill] === today) g = Grade.Good
        break
      case 'gate': {
        const L = this.lesson!
        L.gate.push({ ok, hint: hinted, ...(mapped(L.tech) ? { tier: served.tier } : {}) })
        if (mapped(L.tech)) {
          const now = this.climbed(L)
          if (now === 'passed') {
            gate = 'passed'
            g = Grade.Good
            marks.push({ k: 'mk', skill: L.tech, mark: 'passed' })
          } else if (now === 'out') {
            gate = 'setback'
            marks.push({ k: 'mk', skill: L.tech, mark: 'gate-fail' }, { k: 'mk', skill: L.tech, mark: 'setback' })
          }
        } else if (L.gate.length === GATE.items) {
          const lastClean = L.gate.slice(-GATE.lastClean).every((x) => x.ok && !x.hint)
          if (L.gate.filter((x) => x.ok).length >= GATE.needed && lastClean) {
            gate = 'passed'
            g = Grade.Good
            marks.push({ k: 'mk', skill: L.tech, mark: 'passed' })
          } else {
            const fails = (this.d.marks[L.tech]?.gateFails?.day === today ? this.d.marks[L.tech]!.gateFails!.n : 0) + 1
            marks.push({ k: 'mk', skill: L.tech, mark: 'gate-fail' })
            if (fails >= 2) {
              gate = 'setback'
              marks.push({ k: 'mk', skill: L.tech, mark: 'setback' })
              this.queue = []
            } else {
              gate = 'failed'
              L.gate = []
              const again = this.block!.slots.filter((s) => s.role === 'explain' || s.role === 'gate')
              this.queue = [...again]
            }
          }
        }
        break
      }
      default:
        break
    }

    const blk = slot.role === 'retry' ? 'retry' : slot.role === 'calib' ? 'calib' : slot.role === 'baseline' || slot.role === 'probe' || slot.role === 'check' ? 'placement' : v.block
    const self = problem.answer.kind === 'self'
    const ev = served.card !== undefined
      ? await this.rec({
        k: 'rv', card: served.card, item: served.item ?? served.card, skill: served.skill, b: problem.b, ...(problem.answer.kind === 'choice' && served.item ? { c: luck(problem.answer) } : {}), cv: served.cv ?? cardById.get(served.card)?.v ?? 1, g, ok, ms,
        vis: opts.visible, ...(hinted ? { hint: true } : {}), ...(self ? { self: true } : {}), blk, resp,
      })
      : await this.rec({
        k: 'at', skill: served.skill, gen: served.gen ?? `${t!.id}@${t!.v}${slot.decoy ? '/d' : ''}`, seed: served.seed, tier: served.tier,
        prompt: problem.prompt, ans: answerText(problem), resp, ok, ms, b: problem.b, ...(problem.answer.kind === 'choice' ? { c: luck(problem.answer) } : {}), g,
        vis: opts.visible, ...(hinted ? { hint: true } : {}), ...(opts.inp ? { inp: opts.inp } : {}), blk,
        ...(slot.role === 'twin' && pend?.tw ? { tw: pend.tw.id } : {}),
      })
    for (const m of marks) await this.rec(m)
    this.answeredCurrent = true
    this.lastEvent = ev
    this.answered++
    const checking = v.block === 'check'
    if (checking) this.checked++
    else if (ok) this.right++
    // A passage's first question has the reading in its time.
    this.blockMs += Math.min(ms, slot.opens ? 600_000 : 120_000) + FEEDBACK_MS
    if (!slot.decoy && !checking && !aside(slot.tech)) this.recentIn(subjectOf(slot.tech)).push(ok)

    if (slot.role === 'baseline' || slot.role === 'probe') {
      const list = this.placement.get(slot.tech) ?? []
      list.push({ ok, ms, tier: served.tier })
      this.placement.set(slot.tech, list)
      // A math or English lesson's two opening questions: a miss goes straight on to the explanation.
      if (mapped(slot.tech) && !ok) {
        this.placement.delete(slot.tech)
        this.queue = this.queue.filter((x) => x.role !== 'probe')
      }
      // Placed as soon as both of its items are in, so ending or losing the session keeps it.
      if (list.length === 2 && this.placement.has(slot.tech)) {
        this.placement.delete(slot.tech)
        placed = await this.place(slot.tech, list) && mapped(slot.tech)
      }
    }

    if (this.lesson && (slot.role === 'gate' || slot.role === 'example')) {
      this.lesson.answers.push(ok)
      if (!gate && shouldStopLesson(this.lesson.answers)) {
        stopped = true
        this.lesson.over = true
        await this.rec({ k: 'mk', skill: this.lesson.tech, mark: 'stopped' })
        this.queue = []
        if ((this.d.marks[this.lesson.tech]?.stops?.n ?? 0) >= 2) this.queue = this.prereqReview(this.lesson.tech)
      }
    }

    if (twinNext && !slot.decoy) {
      const placed = card === undefined && this.d.marks[served.skill]?.placed !== undefined
      this.pending = { slot: { tech: slot.tech, role: 'twin', tier: served.tier }, tw: { id: ev.id, review: isReview, placed } }
    }

    // A check only finds out; its working and mistakes wait for the lesson.
    const steps = checking ? [] : stepsOf(served)
    const misstep = ok ? null : misstepOf(problem, steps, resp)
    const slip = ok || checking ? null : slipIn(problem, resp)
    const note = ok && !checking ? noteOn(problem, resp) : null
    await this.persist()
    return {
      ok, answer: answerText(problem), steps, misstep, twin: this.pending !== null, gate, stopped, retry, eventId: ev.id,
      ...(slip ? { slip } : {}), ...(again ? { again } : {}), ...(note ? { note } : {}), ...(resp === NOT_LEARNED ? { never: true } : {}), ...(placed ? { placed } : {}),
    }
  }

  /** After an Again (or a missed practice twin): re-ask after 3 other items, and again at the end. */
  private scheduleRetry(tech: string) {
    this.retries.push({ slot: { tech, role: 'retry' }, after: this.answered + 1 + RETRY_AFTER })
    if (!this.endRetry.includes(tech)) this.endRetry.push(tech)
  }

  /** Placement: both items right, each within 1.5x the soft time plus the time to copy a number. */
  private async place(tech: string, list: { ok: boolean; ms: number; tier: number }[]): Promise<boolean> {
    if (mapped(tech)) {
      const usual = (tier: number) => (isEnglish(tech) ? englishSoftTime(tech, tier as Tier) : mathById.get(tech)!.softTime[tier - 1])
      // Neither math nor English is a race: right, and not far slower than usual. Nothing left to teach, so the lesson ends.
      const known = list.every((x) => x.ok && x.ms <= usual(x.tier) * 1000 * SLOW)
      if (known) {
        await this.rec({ k: 'mk', skill: tech, mark: 'placed' })
        this.queue = []
        this.lesson = null
      }
      return known
    }
    const t = byId.get(tech)!
    const ok = list.every((x) => x.ok && x.ms <= t.softTime[x.tier - 1] * 1000 * SLOW_FACTOR + (this.deps.copyMs ?? 2000))
    if (ok) await this.rec({ k: 'mk', skill: tech, mark: 'placed' })
    return ok
  }

  /** A second lesson stop today: practise the weakest prerequisites instead. */
  private prereqReview(tech: string): Slot[] {
    const theta = this.d.subjects[subjectOf(tech)]?.v ?? 0
    const pre = (GRAPH.prereqs.get(tech) ?? []).map((e) => e.id)
      .sort((a, b) => pref(theta, this.d.skills[a]?.v ?? 0) - pref(theta, this.d.skills[b]?.v ?? 0))
      .slice(0, 2)
    return pre.flatMap((id) => [0, 1, 2].map((): Slot => ({ tech: id, role: 'practice' })))
  }

  /** "I was right": re-score the last answer. */
  async iWasRight(): Promise<void> {
    const last = this.lastEvent
    if (!last || this.d.fixed[last.id] === 'right') return
    await this.rec({ k: 'fx', ref: last.id, fix: 'right' })
    // A check's questions are counted apart, right or wrong.
    if ((last.k === 'at' || last.k === 'rv') && !last.ok && this.block?.kind !== 'check') this.right++
    await this.persist()
  }

  /** Report the last item for checking (scoring unchanged). */
  async report(): Promise<void> {
    if (!this.lastEvent) return
    await this.rec({ k: 'fx', ref: this.lastEvent.id, fix: 'report' })
    await this.persist()
  }
}
