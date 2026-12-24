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

import { studyDay } from '../../engine/day.ts'
import { fold, type Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import { settingsOf } from '../../engine/settings.ts'
import { Grade } from '../../engine/grades.ts'
import { pref } from '../../engine/elo.ts'
import { rng, rngFrom, type Rng } from '../../engine/rng.ts'
import type { Block, BlockKind, Plan, Slot } from '../../engine/session.ts'
import { buttonBias, frustrated, nudgeBias, OPEN_STALE_P, shouldStopLesson, STALE_MS, target, type BlockKind as TargetKind } from '../../engine/targets.ts'
import type { Input, NewEv, Stored } from '../../sync/events.ts'
import { subjectOf } from '../../engine/subjects.ts'
import { byId } from '../../gen/mental/index.ts'
import { parseTyped } from '../../gen/dec.ts'
import { firstWrongStep, type Misstep } from '../../gen/mental/diagnose.ts'
import type { Step } from '../../gen/mental/types.ts'
import { cardById, DRILL_SKILLS, dueCards, FTC } from '../ftc/catalog.ts'
import { answerText, check, serve, stepsOf, type Served } from '../items.ts'
import { GRAPH, SUBJECT } from './catalog.ts'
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
}

export const SNAP_VERSION = 1

/** Everything a session needs to carry on: structured-clone data (exact answers are BigInt), kept in IndexedDB. */
export interface SessionSnap {
  v: typeof SNAP_VERSION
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
  lesson: { tech: string; answers: boolean[]; gate: { ok: boolean; hint: boolean }[] } | null
  placement: [string, { ok: boolean; ms: number; tier: number }[]][]
  lastEvent: Stored | null
}

/**
 * The parts of the log a saved session depends on: answers from any device,
 * marks, session ends, corrections, and the two settings the runner writes
 * itself (its bias and catch-up). Other settings, like bedtime, the theme or
 * the timer, and copy checks don't count: the runner reads settings live.
 */
export function sessionKey(d: Derived): string {
  let answers = 0
  for (const [id, k] of Object.entries(d.skills)) if (!DRILL_SKILLS.has(id)) answers += k.attempts
  const marks = Object.keys(d.marks).sort().map((id) => [id, Object.entries(d.marks[id]).sort(([a], [b]) => (a < b ? -1 : 1))])
  const own = (key: string) => d.settings[key]?.t ?? 0
  // FTC's bias joins only once set, so sessions saved before FTC existed stay current.
  const ftcBias = own(`bias.${FTC}`)
  return JSON.stringify([answers, marks, d.lastEnd, Object.keys(d.fixed).length, d.anomalies.length, own(`bias.${SUBJECT}`), own('catchup'), ...(ftcBias ? [ftcBias] : [])])
}

export type View =
  | { type: 'item'; served: Served; block: BlockKind; n: number }
  | { type: 'explain'; served: Served; block: 'lesson' | 'rebuild' | 'new' | 'dive' }
  | { type: 'block-end'; block: BlockKind; rate: boolean }
  | { type: 'done'; answered: number; right: number }

export interface Feedback {
  ok: boolean
  answer: string
  steps: Step[]
  /** The step that went wrong, when the code can tell (misses only). */
  misstep: Misstep | null
  /** A twin of this item comes next. */
  twin: boolean
  gate?: 'passed' | 'failed' | 'setback'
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
  new: 'review', recall: 'review', dive: 'practice',
}

/** The subject whose Harder / Same / Easier a block's end sets: FTC for a dive, mental math for its own blocks and the review. */
const blockSubject = (k: BlockKind) => (k === 'dive' ? FTC : SUBJECT)
/** Teaching and recalling today's new cards have no difficulty to rate. */
const rated = (k: BlockKind) => k !== 'baseline' && k !== 'new' && k !== 'recall'
/** Seconds per item for feedback, counted against a block's budget. */
const FEEDBACK_MS = 3000
const RETRY_AFTER = 3
const SLOW_FACTOR = 1.5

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
  private lesson: { tech: string; answers: boolean[]; gate: { ok: boolean; hint: boolean }[] } | null = null
  private placement = new Map<string, { ok: boolean; ms: number; tier: number }[]>()
  private lastEvent: Stored | null = null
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
    return structuredClone({
      v: SNAP_VERSION, day: this.day, seed: this.deps.seed, rng: this.r.state(), plan: this.plan,
      lastRecId: this.lastRecId, key: sessionKey(this.d), bi: this.bi, queue: this.queue, blockMs: this.blockMs, view: this.view,
      answeredCurrent: this.answeredCurrent, pending: this.pending, retries: this.retries, endRetry: this.endRetry,
      wrapping: this.wrapping, answered: this.answered, right: this.right, recent: this.recent, recentFtc: this.recentFtc, lesson: this.lesson,
      placement: [...this.placement], lastEvent: this.lastEvent,
    })
  }

  /**
   * A session from a saved snapshot, or null when it can't safely carry on:
   * another version, another day, or answers, marks or session events recorded
   * since it was saved (see sessionKey).
   */
  static restore(deps: RunnerDeps, snap: SessionSnap): MentalSession | null {
    if (snap.v !== SNAP_VERSION || snap.seed !== deps.seed) return null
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
    s.lesson = snap.lesson
    s.placement = new Map(snap.placement)
    s.lastEvent = snap.lastEvent
    return s
  }

  /** The screen to show after restore(): the same item, or the next one if it was already answered. */
  async resume(): Promise<View> {
    if (this.view?.type === 'item' && this.answeredCurrent) return this.next()
    return this.current()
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
  private recentIn(subject: string) { return subject === FTC ? this.recentFtc : this.recent }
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
    if (b.defer === 'lesson') {
      const pick = chooseLesson(this.d, this.today(), { paused: false, catchup: false })
      if (!pick) return this.enterBlock(i + 1)
      b.tech = pick.tech
      b.slots = lessonSlots(pick.tech)
      delete b.defer
    }
    this.queue = [...b.slots]
    if (b.kind === 'lesson' && b.tech) {
      this.lesson = { tech: b.tech, answers: [], gate: [] }
      await this.rec({ k: 'mk', skill: b.tech, mark: 'started' })
    }
    if (b.kind === 'rebuild' && b.tech) await this.rec({ k: 'mk', skill: b.tech, mark: 'rebuilt' })
    if (b.kind === 'dive') await this.rec({ k: 'mk', skill: FTC, mark: 'dive' })
    return this.advance()
  }

  private serveSlot(slot: Slot, block: BlockKind) {
    const pt = this.targetFor(slot, block)
    const served: Served = { ...serve(slot, this.d, pt, this.r), pt }
    this.answeredCurrent = false
    const explainAs = block === 'rebuild' || block === 'new' || block === 'dive' ? block : 'lesson'
    this.view = slot.role === 'explain' ? { type: 'explain', served, block: explainAs } : { type: 'item', served, block, n: this.answered + 1 }
  }

  /**
   * The success target for an item: the slot's own (rebuild) or the block's,
   * except three misses in a row ask an easy one, and a skill untouched for
   * 30 days opens at 0.90 or easier. Placement keeps its own target.
   */
  private targetFor(slot: Slot, block: BlockKind): number {
    const placement = block === 'baseline' || slot.role === 'baseline' || slot.role === 'probe'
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
    // Retries wait out a lesson rather than interrupt its gate.
    const due = b?.kind === 'lesson' ? -1 : this.retries.findIndex((x) => (x.after ?? 0) <= this.answered)
    if (due !== -1 && b) { this.pending = this.retries.splice(due, 1)[0]; this.serveSlot(this.pending.slot, b.kind); return }
    if (this.wrapping) {
      const tech = this.endRetry.shift()
      if (tech) { this.pending = { slot: { tech, role: 'retry' } }; this.serveSlot(this.pending.slot, 'review'); return }
      return this.finish()
    }
    if (!b) return this.wrap()
    const over = b.budgetS !== null && this.blockMs >= b.budgetS * 1000
    const slot = over ? undefined : this.queue.shift()
    if (slot) { this.serveSlot(slot, b.kind); return }
    await this.endBlock()
  }

  private async endBlock() {
    const b = this.block!
    const subject = blockSubject(b.kind)
    const nudged = nudgeBias(this.bias(subject), this.recentIn(subject).slice(-10))
    if (rated(b.kind) && nudged !== this.bias(subject)) await this.rec({ k: 'st', key: `bias.${subject}`, val: nudged })
    this.view = { type: 'block-end', block: b.kind, rate: rated(b.kind) }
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
    const subject = blockSubject(this.view.block)
    if (choice && choice !== 'same') await this.rec({ k: 'st', key: `bias.${subject}`, val: buttonBias(this.bias(subject), choice) })
    if (swapTo && this.plan.blocks[this.bi + 1]) this.plan.blocks[this.bi + 1] = swapTo.block
    await this.enterBlock(this.bi + 1)
    await this.persist()
    return this.current()
  }

  /** Continue past an explanation, or past feedback to the next item. */
  async next(): Promise<View> {
    if (this.view?.type === 'item' && !this.answeredCurrent) throw new Error('answer the item first')
    await this.advance()
    await this.persist()
    return this.current()
  }

  private async wrap(): Promise<void> {
    this.wrapping = true
    for (const x of this.retries.splice(0)) if (!this.endRetry.includes(x.slot.tech)) this.endRetry.push(x.slot.tech)
    return this.advance()
  }

  private async finish(): Promise<void> {
    if (!this.ended) {
      this.ended = true
      const today = this.today()
      // Only what a session would ask: FTC cards with FTC off, or held back by a Team Update, would keep catch-up on for good.
      const left = dueTechs(this.d, today).length + (settingsOf(this.d).ftc ? dueCards(this.d, today).length : 0)
      await this.rec({ k: 'ss', phase: 'end', left, day: this.day })
      if (left === 0 && this.d.settings.catchup?.val === true) await this.rec({ k: 'st', key: 'catchup', val: false })
    }
    this.view = { type: 'done', answered: this.answered, right: this.right }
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
        L.gate.push({ ok, hint: hinted })
        if (L.gate.length === GATE.items) {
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

    const blk = slot.role === 'retry' ? 'retry' : slot.role === 'baseline' || slot.role === 'probe' ? 'placement' : v.block
    const self = problem.answer.kind === 'self'
    const ev = served.card !== undefined
      ? await this.rec({
        k: 'rv', card: served.card, item: served.card, skill: served.skill, b: problem.b, cv: cardById.get(served.card)?.v ?? 1, g, ok, ms,
        vis: opts.visible, ...(hinted ? { hint: true } : {}), ...(self ? { self: true } : {}), blk, resp,
      })
      : await this.rec({
        k: 'at', skill: served.skill, gen: served.gen ?? `${t!.id}@${t!.v}${slot.decoy ? '/d' : ''}`, seed: served.seed, tier: served.tier,
        prompt: problem.prompt, ans: answerText(problem), resp, ok, ms, b: problem.b, g,
        vis: opts.visible, ...(hinted ? { hint: true } : {}), ...(opts.inp ? { inp: opts.inp } : {}), blk,
        ...(slot.role === 'twin' && pend?.tw ? { tw: pend.tw.id } : {}),
      })
    for (const m of marks) await this.rec(m)
    this.answeredCurrent = true
    this.lastEvent = ev
    this.answered++
    if (ok) this.right++
    this.blockMs += Math.min(ms, 120_000) + FEEDBACK_MS
    if (!slot.decoy) this.recentIn(subjectOf(slot.tech)).push(ok)

    if (slot.role === 'baseline' || slot.role === 'probe') {
      const list = this.placement.get(slot.tech) ?? []
      list.push({ ok, ms, tier: served.tier })
      this.placement.set(slot.tech, list)
      // Placed as soon as both of its items are in, so ending or losing the session keeps it.
      if (list.length === 2) {
        this.placement.delete(slot.tech)
        await this.place(slot.tech, list)
      }
    }

    if (this.lesson && (slot.role === 'gate' || slot.role === 'example')) {
      this.lesson.answers.push(ok)
      if (!gate && shouldStopLesson(this.lesson.answers)) {
        stopped = true
        await this.rec({ k: 'mk', skill: this.lesson.tech, mark: 'stopped' })
        this.queue = []
        if ((this.d.marks[this.lesson.tech]?.stops?.n ?? 0) >= 2) this.queue = this.prereqReview(this.lesson.tech)
      }
    }

    if (twinNext && !slot.decoy) {
      const placed = card === undefined && this.d.marks[served.skill]?.placed !== undefined
      this.pending = { slot: { tech: slot.tech, role: 'twin', tier: served.tier }, tw: { id: ev.id, review: isReview, placed } }
    }

    const steps = stepsOf(served)
    const typed = problem.answer.kind === 'num' && !ok ? parseTyped(resp) : null
    const misstep = typed && problem.answer.kind === 'num' ? firstWrongStep(steps, problem.answer.value, typed, problem.answer.places) : null
    await this.persist()
    return { ok, answer: answerText(problem), steps, misstep, twin: this.pending !== null, gate, stopped, retry, eventId: ev.id }
  }

  /** After an Again (or a missed practice twin): re-ask after 3 other items, and again at the end. */
  private scheduleRetry(tech: string) {
    this.retries.push({ slot: { tech, role: 'retry' }, after: this.answered + 1 + RETRY_AFTER })
    if (!this.endRetry.includes(tech)) this.endRetry.push(tech)
  }

  /** Placement: both items right, each within 1.5x the soft time plus the time to copy a number. */
  private async place(tech: string, list: { ok: boolean; ms: number; tier: number }[]) {
    const t = byId.get(tech)!
    const ok = list.every((x) => x.ok && x.ms <= t.softTime[x.tier - 1] * 1000 * SLOW_FACTOR + (this.deps.copyMs ?? 2000))
    if (ok) await this.rec({ k: 'mk', skill: tech, mark: 'placed' })
  }

  /** A second lesson stop today: practise the weakest prerequisites instead. */
  private prereqReview(tech: string): Slot[] {
    const theta = this.d.subjects[SUBJECT]?.v ?? 0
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
    if ((last.k === 'at' || last.k === 'rv') && !last.ok) this.right++
    await this.persist()
  }

  /** Report the last item for checking (scoring unchanged). */
  async report(): Promise<void> {
    if (!this.lastEvent) return
    await this.rec({ k: 'fx', ref: this.lastEvent.id, fix: 'report' })
    await this.persist()
  }
}
