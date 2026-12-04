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
// - Everything else is Elo-only practice.

import { studyDay } from '../../engine/day.ts'
import { fold, type Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { pref } from '../../engine/elo.ts'
import { rng, type Rng } from '../../engine/rng.ts'
import type { Block, BlockKind, Plan, Slot } from '../../engine/session.ts'
import { buttonBias, nudgeBias, shouldStopLesson, target, type BlockKind as TargetKind } from '../../engine/targets.ts'
import type { Input, NewEv, Stored } from '../../sync/events.ts'
import { byId } from '../../gen/mental/index.ts'
import { parseTyped } from '../../gen/dec.ts'
import { firstWrongStep, type Misstep } from '../../gen/mental/diagnose.ts'
import type { Step } from '../../gen/mental/types.ts'
import { GRAPH, SUBJECT } from './catalog.ts'
import { answerText, check, serve, type Served } from './items.ts'
import { alternatives, GATE, type Alternative } from './plan.ts'

export interface RunnerDeps {
  sch: Schedulers
  derived: Derived
  record: (ev: NewEv) => Promise<Stored>
  now: () => number
  /** Seeds item choice; differs per session. */
  seed: string
  /** This device's time to copy a number (ms); placement allows for it. */
  copyMs?: number
}

export type View =
  | { type: 'item'; served: Served; block: BlockKind; n: number }
  | { type: 'explain'; served: Served; block: 'lesson' }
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
  eventId: string
}

interface Pending {
  slot: Slot
  /** For a twin: the missed attempt and whether it was a review, or a placed trick without a card. */
  tw?: { id: string; review: boolean; placed: boolean }
  /** For a retry: serve once this many answers have been given. */
  after?: number
}

const BLK_TARGET: Record<BlockKind, TargetKind> = { baseline: 'placement', warmup: 'warmup', review: 'review', lesson: 'practice', practice: 'practice' }
/** Seconds per item for feedback, counted against a block's budget. */
const FEEDBACK_MS = 3000
const RETRY_AFTER = 3
const SLOW_FACTOR = 1.5

export class MentalSession {
  private d: Derived
  private readonly r: Rng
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
  /** Answers this session in mental math, for the frustration guard and bias. */
  private recent: boolean[] = []
  private lesson: { tech: string; answers: boolean[]; gate: { ok: boolean; hint: boolean }[] } | null = null
  private placement = new Map<string, { ok: boolean; ms: number; tier: number }[]>()
  private lastEvent: Stored | null = null
  private ended = false

  private readonly deps: RunnerDeps
  private readonly plan: Plan

  constructor(deps: RunnerDeps, plan: Plan) {
    this.deps = deps
    this.plan = plan
    this.d = deps.derived
    this.r = rng(deps.seed)
  }

  get derived(): Derived { return this.d }
  current(): View { if (!this.view) throw new Error('call start() first'); return this.view }

  private async rec(ev: NewEv): Promise<Stored> {
    const s = await this.deps.record(ev)
    this.d = fold(this.deps.sch, [s], this.d, GRAPH)
    return s
  }
  private today() { return studyDay(new Date(this.deps.now())) }
  private get block(): Block | undefined { return this.plan.blocks[this.bi] }
  private bias() { const v = this.d.settings[`bias.${SUBJECT}`]?.val; return typeof v === 'number' ? v : 0 }

  async start(): Promise<View> {
    await this.rec({ k: 'ss', phase: 'start', len: this.plan.minutes })
    if (this.plan.mode === 'catchup' && this.d.settings.catchup?.val !== true) await this.rec({ k: 'st', key: 'catchup', val: true })
    await this.enterBlock(0)
    return this.current()
  }

  private async enterBlock(i: number): Promise<void> {
    this.bi = i
    this.blockMs = 0
    this.lesson = null
    const b = this.block
    if (!b) return this.advance()
    if (b.resolve) {
      const got = b.resolve(this.d)
      if (!got) return this.enterBlock(i + 1)
      b.tech = got.tech
      b.slots = got.slots
    }
    this.queue = [...b.slots]
    if (b.kind === 'lesson' && b.tech) {
      this.lesson = { tech: b.tech, answers: [], gate: [] }
      await this.rec({ k: 'mk', skill: b.tech, mark: 'started' })
    }
    return this.advance()
  }

  private serveSlot(slot: Slot, block: BlockKind) {
    const pt = target(BLK_TARGET[block], this.bias(), this.recent)
    const served = serve(slot, this.d, pt, this.r)
    this.view = slot.role === 'explain' ? { type: 'explain', served, block: 'lesson' } : { type: 'item', served, block, n: this.answered + 1 }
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
    if (b.kind === 'baseline') await this.placeAll()
    const last10 = this.recent.slice(-10)
    const nudged = nudgeBias(this.bias(), last10)
    if (nudged !== this.bias()) await this.rec({ k: 'st', key: `bias.${SUBJECT}`, val: nudged })
    this.view = { type: 'block-end', block: b.kind, rate: b.kind !== 'baseline' }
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
    if (choice && choice !== 'same') await this.rec({ k: 'st', key: `bias.${SUBJECT}`, val: buttonBias(this.bias(), choice) })
    if (swapTo && this.plan.blocks[this.bi + 1]) this.plan.blocks[this.bi + 1] = swapTo.block
    await this.enterBlock(this.bi + 1)
    return this.current()
  }

  /** Continue past an explanation, or past feedback to the next item. */
  async next(): Promise<View> {
    if (this.view?.type === 'explain') { await this.advance(); return this.current() }
    await this.advance()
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
      const left = Object.values(this.d.cards).filter((c) => byId.has(c.id) && isDue(c, today) && !reviewedToday(c, today)).length
      await this.rec({ k: 'ss', phase: 'end', left })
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
    return this.current()
  }

  async answer(resp: string, ms: number, opts: { visible: boolean; hinted?: boolean; inp?: Input }): Promise<Feedback> {
    const v = this.view
    if (v?.type !== 'item') throw new Error('no item to answer')
    const { served } = v
    const { slot, problem } = served
    const t = byId.get(slot.tech)!
    const ok = check(problem, resp)
    const today = this.today()
    const hinted = opts.hinted === true || slot.role === 'example'
    const card = this.d.cards[served.skill]
    const pend = this.pending
    this.pending = null

    let g: Grade | null = null
    let twinNext = false
    let gate: Feedback['gate']
    let stopped = false
    const marks: NewEv[] = []
    const isReview = !slot.decoy && card !== undefined && isDue(card, today) && !reviewedToday(card, today)
      && ['review', 'practice'].includes(slot.role)

    switch (slot.role) {
      case 'review':
      case 'practice':
        if (isReview && ok) g = hinted ? Grade.Hard : Grade.Good
        else if (!ok) twinNext = true
        break
      case 'twin':
        if (pend?.tw?.review) g = ok ? Grade.Hard : Grade.Again
        else if (pend?.tw?.placed && !ok) g = Grade.Again
        if (!ok) this.scheduleRetry(slot.tech)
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
    const ev = await this.rec({
      k: 'at', skill: served.skill, gen: `${t.id}@${t.v}${slot.decoy ? '/d' : ''}`, seed: served.seed, tier: served.tier,
      prompt: problem.prompt, ans: answerText(problem), resp, ok, ms, b: problem.b, g,
      vis: opts.visible, ...(hinted ? { hint: true } : {}), ...(opts.inp ? { inp: opts.inp } : {}), blk,
      ...(slot.role === 'twin' && pend?.tw ? { tw: pend.tw.id } : {}),
    })
    for (const m of marks) await this.rec(m)
    this.lastEvent = ev
    this.answered++
    if (ok) this.right++
    this.blockMs += Math.min(ms, 120_000) + FEEDBACK_MS
    if (!slot.decoy) this.recent.push(ok)

    if (slot.role === 'baseline' || slot.role === 'probe') {
      const list = this.placement.get(slot.tech) ?? []
      list.push({ ok, ms, tier: served.tier })
      this.placement.set(slot.tech, list)
      if (slot.role === 'probe' && list.length === 2) await this.place(slot.tech, list)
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

    const steps = t.steps(problem)
    const typed = problem.answer.kind === 'num' && !ok ? parseTyped(resp) : null
    const misstep = typed && problem.answer.kind === 'num' ? firstWrongStep(steps, problem.answer.value, typed, problem.answer.places) : null
    return { ok, answer: answerText(problem), steps, misstep, twin: this.pending !== null, gate, stopped, eventId: ev.id }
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
  private async placeAll() {
    for (const [tech, list] of this.placement) await this.place(tech, list)
    this.placement.clear()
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
    if (!this.lastEvent) return
    await this.rec({ k: 'fx', ref: this.lastEvent.id, fix: 'right' })
  }

  /** Report the last item for checking (scoring unchanged). */
  async report(): Promise<void> {
    if (!this.lastEvent) return
    await this.rec({ k: 'fx', ref: this.lastEvent.id, fix: 'report' })
  }
}
