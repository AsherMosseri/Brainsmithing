// FTC in a day's session: cards join the review, new cards are taught and
// recalled at the end, dives run on their days, and cards are graded the
// app-wide way (no twin; an Again comes back as retries).

import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { rng } from '../../engine/rng.ts'
import type { Plan } from '../../engine/session.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import type { AttemptEv, NewEv, ReviewEv, Stored } from '../../sync/events.ts'
import { answerText } from '../items.ts'
import { alternatives, planDay, type Length } from '../mental/plan.ts'
import { MentalSession, sessionKey, type View } from '../mental/runner.ts'
import { cardById, INTRO_ORDER } from './catalog.ts'
import { ftcStats, hasFtc } from './stats.ts'
import { CARDS } from './cards.ts'
import '../../gen/mental/load-now.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

type ItemView = Extract<View, { type: 'item' }>
type Policy = (v: ItemView) => string

const right = (v: ItemView): string => (v.served.problem.answer.kind === 'self' ? 'got' : answerText(v.served.problem))
const wrong = (v: ItemView): string => {
  const a = v.served.problem.answer
  return a.kind === 'self' ? 'missed' : a.kind === 'yesno' ? (a.value ? 'no' : 'yes') : '999999'
}

interface World { d: Derived; events: Stored[]; clock: number; seq: number; n: number }
const day0 = new Date(2027, 0, 4, 17, 0)
const at = (days: number) => new Date(day0.getFullYear(), day0.getMonth(), day0.getDate() + days, 17).getTime()
const newWorld = (): World => ({ d: empty(), events: [], clock: day0.getTime(), seq: 0, n: 0 })

async function run(w: World, policy: Policy, opts: { len?: Length; paused?: boolean; plan?: Plan; ftc?: boolean } = {}) {
  const seed = `f${w.n++}`
  const plan = opts.plan ?? planDay({ d: w.d, now: new Date(w.clock), len: opts.len ?? 20, light: false, paused: opts.paused ?? false, ftc: opts.ftc ?? true }, rng(seed))
  let lastT = w.events.at(-1)?.t ?? 0
  const record = async (ev: NewEv): Promise<Stored> => {
    const t = nextTime(w.clock, lastT)
    lastT = t
    const s = { ...ev, t, id: eventId('waaaaa', w.seq++) } as Stored
    w.events.push(s)
    return s
  }
  const r = new MentalSession({ sch, derived: w.d, record, now: () => w.clock, seed, copyMs: 2000 }, structuredClone(plan))
  let v = await r.start()
  const shown: View[] = []
  for (let guard = 0; guard < 500 && v.type !== 'done'; guard++) {
    shown.push(v)
    if (v.type === 'item') {
      w.clock += 4000
      await r.answer(policy(v), 4000, { visible: true })
      w.clock += 2000
      v = await r.next()
    } else if (v.type === 'explain') v = await r.next()
    else if (v.type === 'block-end') v = await r.rate()
  }
  expect(v.type).toBe('done')
  w.d = r.derived
  return { plan, shown }
}

const reviews = (evs: Stored[]) => evs.filter((e): e is Stored & ReviewEv => e.k === 'rv')
const attempts = (evs: Stored[]) => evs.filter((e): e is Stored & AttemptEv => e.k === 'at')
const kinds = (p: Plan) => p.blocks.map((b) => b.kind)

/** Day 0 is mental math's baseline (FTC waits for it); answers everything right. */
async function pastBaseline(): Promise<World> {
  const w = newWorld()
  await run(w, right)
  expect(reviews(w.events)).toHaveLength(0)
  return w
}

describe('a day with FTC on', () => {
  it('teaches new cards after the review, recalls each at the end as its first review, and dives', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    const from = w.events.length
    const { plan, shown } = await run(w, right)
    expect(kinds(plan)).toEqual(expect.arrayContaining(['new', 'dive', 'recall']))
    expect(kinds(plan).at(-1)).toBe('recall')
    expect(plan.line).toMatch(/new FTC card/)
    const taught = plan.blocks.find((b) => b.kind === 'new')!.slots.map((s) => s.tech)
    expect(taught).toEqual(INTRO_ORDER.slice(0, taught.length).map((c) => c.id))
    // Each new card shows its teaching screen, then is asked once at the end and graded Good.
    for (const id of taught) {
      expect(shown.some((v) => v.type === 'explain' && v.served.card === id)).toBe(true)
      const rv = reviews(w.events.slice(from)).filter((e) => e.card === id)
      expect(rv).toHaveLength(1)
      expect(rv[0]).toMatchObject({ g: Grade.Good, ok: true, blk: 'recall', skill: cardById.get(id)!.skill })
      expect(w.d.cards[id].dueDay).toBeGreaterThan(studyDay(new Date(at(1))))
    }
    // The dive: marked, generated items logged as attempts with their generator, never graded.
    expect(w.events.slice(from).some((e) => e.k === 'mk' && e.skill === 'ftc' && e.mark === 'dive')).toBe(true)
    const dive = attempts(w.events.slice(from)).filter((e) => e.skill.startsWith('ftc.'))
    expect(dive.length).toBeGreaterThan(3)
    for (const e of dive) expect(e).toMatchObject({ g: null, blk: 'dive' })
    expect(dive[0].gen).toMatch(/^ftc\.[rs]\d+@1$/)
    expect(w.d.marks.ftc?.dives).toEqual([studyDay(new Date(at(1)))])
    // Stats: the taught cards are started and due again later; practised skills are listed.
    expect(hasFtc(w.d)).toBe(true)
    const st = ftcStats(w.d, sch, new Date(at(1)))
    expect(st.cards).toEqual({ started: taught.length, total: CARDS.length, due: 0 })
    expect(st.pref).not.toBeNull()
    expect(st.skills.length).toBeGreaterThan(0)
    expect(st.skills.reduce((t, k) => t + k.attempts, 0)).toBe(dive.length)
    expect(st.forecast.slice(1).reduce((a, b) => a + b, 0)).toBeGreaterThan(0)
    expect(st.reviewSuccess).toEqual({ right: 0, of: 0 })
    // Coach drills follow the dive skills in Stats, by name.
    w.d.skills['ftc.s4'] = { v: 0, n: 2, attempts: 2, times: [], lastT: at(1), last3: [] }
    const after = ftcStats(w.d, sch, new Date(at(1))).skills
    expect(after.at(-1)).toMatchObject({ id: 'ftc.s4', title: 'Calling real matches', attempts: 2 })
    expect(after.slice(0, -1).map((k) => k.id)).toEqual(st.skills.map((k) => k.id))
  })

  it('brings a due card back in the review, and doesn’t dive two days running', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    await run(w, right)
    const first = Object.keys(w.d.cards).filter((id) => cardById.has(id))
    const due = Math.min(...first.map((id) => w.d.cards[id].dueDay))
    w.clock = at(2)
    const { plan } = await run(w, right)
    expect(kinds(plan)).not.toContain('dive')
    let day = 3
    while (studyDay(new Date(at(day))) < due) day++
    w.clock = at(day)
    const from = w.events.length
    const p = await run(w, right)
    const review = p.plan.blocks.find((b) => b.kind === 'review')!
    expect(review.slots.some((s) => cardById.has(s.tech))).toBe(true)
    const graded = reviews(w.events.slice(from)).filter((e) => e.blk === 'review')
    expect(graded.length).toBeGreaterThan(0)
    for (const e of graded) expect(e.g).toBe(Grade.Good)
  })

  it('leaves FTC out when it’s off, and new cards out on Pause', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    const off = planDay({ d: w.d, now: new Date(w.clock), len: 20, light: false, paused: false, ftc: false }, rng('x'))
    expect(kinds(off).some((k) => k === 'new' || k === 'dive' || k === 'recall')).toBe(false)
    const paused = planDay({ d: w.d, now: new Date(w.clock), len: 20, light: false, paused: true, ftc: true }, rng('x'))
    expect(kinds(paused)).not.toContain('new')
    expect(kinds(paused)).not.toContain('recall')
  })
})

/** A hand-made plan: teach these cards, then recall them. */
const cardPlan = (ids: string[]): Plan => ({
  mode: 'normal', minutes: 2, line: '', due: 0, planned: 0,
  blocks: [
    { kind: 'new', slots: ids.map((tech) => ({ tech, role: 'explain' })), budgetS: null },
    { kind: 'recall', slots: ids.map((tech) => ({ tech, role: 'first' })), budgetS: null },
  ],
})

describe('swapping an FTC block', () => {
  it('a dive swaps for its weakest skill or for mental-math practice; new cards and their recall don’t swap', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    await run(w, right)
    w.clock = at(3)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 20, light: false, paused: false, ftc: true }, rng('swap'))
    const dive = plan.blocks.find((b) => b.kind === 'dive')!
    const alts = alternatives(dive, w.d, new Date(w.clock), rng(3))
    expect(alts.map((a) => a.block.kind)).toEqual(['dive', 'practice'])
    expect(alts[0].label).toMatch(/^Focus on /)
    const focus = alts[0].block.slots
    expect(focus.every((sl) => sl.tech === focus[0].tech && sl.tech.startsWith('ftc.') && sl.blocked)).toBe(true)
    expect(alts[1].block.slots.every((sl) => sl.tech.startsWith('mm.'))).toBe(true)
    for (const k of ['new', 'recall'] as const) {
      const b = plan.blocks.find((x) => x.kind === k)
      if (b) expect(alternatives(b, w.d, new Date(w.clock), rng(3))).toEqual([])
    }
  })

  it('a dive swapped for mental math leaves no dive mark, so it tries again the next day', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 20, light: false, paused: false, ftc: true }, rng('swap2'))
    const i = plan.blocks.findIndex((b) => b.kind === 'dive')
    const alt = alternatives(plan.blocks[i], w.d, new Date(w.clock), rng(4)).find((a) => a.block.kind === 'practice')
    expect(alt).toBeDefined()
    const swapped = { ...plan, blocks: plan.blocks.map((b, k) => (k === i ? alt!.block : b)) }
    const from = w.events.length
    await run(w, right, { plan: swapped })
    expect(w.events.slice(from).some((e) => e.k === 'mk' && e.mark === 'dive')).toBe(false)
    w.clock = at(2)
    const next = planDay({ d: w.d, now: new Date(w.clock), len: 20, light: false, paused: false, ftc: true }, rng('swap3'))
    expect(next.blocks.some((b) => b.kind === 'dive')).toBe(true)
  })
})

describe('grading a card', () => {
  it('a missed first recall is Again, comes back as a retry, and a right retry is Good', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    const from = w.events.length
    let missed = false
    await run(w, (v) => {
      if (v.served.card === 'ftc.c.tip' && !missed) { missed = true; return wrong(v) }
      return right(v)
    }, { plan: cardPlan(['ftc.c.tip']) })
    const rv = reviews(w.events.slice(from))
    expect(rv.map((e) => [e.blk, e.g, e.resp])).toEqual([['recall', Grade.Again, '999999'], ['retry', Grade.Good, '20']])
    expect(w.d.lastAgain['ftc.c.tip']).toBe(studyDay(new Date(at(1))))
  })

  it('self-rated: Close is Hard and not retried; Missed is Again; both logged as self-graded', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    const from = w.events.length
    await run(w, (v) => (v.served.card === 'ftc.c.dh.setup' ? 'close' : v.served.card === 'ftc.c.dh.start' && v.served.slot.role === 'first' ? 'missed' : right(v)),
      { plan: cardPlan(['ftc.c.dh.setup', 'ftc.c.dh.start']) })
    const rv = reviews(w.events.slice(from))
    expect(rv.filter((e) => e.card === 'ftc.c.dh.setup').map((e) => [e.g, e.ok, e.self])).toEqual([[Grade.Hard, true, true]])
    expect(rv.filter((e) => e.card === 'ftc.c.dh.start').map((e) => [e.blk, e.g])).toEqual([['recall', Grade.Again], ['retry', Grade.Good]])
  })

  it('a card not due is practice: answered, never graded', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    await run(w, right, { plan: cardPlan(['ftc.c.tip']) })
    const from = w.events.length
    await run(w, right, { plan: { ...cardPlan([]), blocks: [{ kind: 'review', slots: [{ tech: 'ftc.c.tip', role: 'review' }], budgetS: null }] } })
    expect(reviews(w.events.slice(from)).map((e) => e.g)).toEqual([null])
  })
})

describe('a paused session', () => {
  it('ignores Coach-screen drill answers', () => {
    const d = empty()
    const key = sessionKey(d)
    d.skills['ftc.c2'] = { v: 0.2, n: 4, attempts: 4, times: [], lastT: 1, last3: [] }
    d.skills['ftc.s4'] = { v: -0.1, n: 2, attempts: 2, times: [], lastT: 1, last3: [] }
    expect(sessionKey(d)).toBe(key)
    d.skills['ftc.r3'] = { v: 0.2, n: 1, attempts: 1, times: [], lastT: 1, last3: [] }
    expect(sessionKey(d)).not.toBe(key)
  })
})

describe('FTC beside mental math', () => {
  it('catch-up ends with FTC coaching off, though cards from before still count as due', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    await run(w, right, { plan: cardPlan(['ftc.c.tip', 'ftc.c.leave']) })
    w.d = { ...w.d, settings: { ...w.d.settings, ftc: { val: false, t: w.clock, w: 'waaaaa' }, catchup: { val: true, t: w.clock, w: 'waaaaa' } } }
    // Weeks later: both cards are due, but no session will ever ask them.
    w.clock = at(60)
    await run(w, right, { ftc: false })
    expect(w.d.lastEnd?.left).toBe(0)
    expect(w.d.settings.catchup?.val).toBe(false)
  })

  it('missed FTC cards don’t make mental math easier, or the other way round', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    const before = w.d.settings['bias.mm']?.val
    const ids = INTRO_ORDER.slice(0, 8).map((c) => c.id)
    await run(w, wrong, { plan: { ...cardPlan([]), blocks: [{ kind: 'review', slots: ids.map((tech) => ({ tech, role: 'review' as const })), budgetS: null }] } })
    expect(w.d.settings['bias.mm']?.val).toBe(before)
  })

  it('counts an “I was right” in the score at the end', async () => {
    const w = await pastBaseline()
    w.clock = at(1)
    let lastT = w.events.at(-1)!.t
    const record = async (ev: NewEv): Promise<Stored> => {
      lastT = nextTime(w.clock, lastT)
      return { ...ev, t: lastT, id: eventId('waaaaa', w.seq++) } as Stored
    }
    const r = new MentalSession({ sch, derived: w.d, record, now: () => w.clock, seed: 'fix' }, { ...cardPlan([]), blocks: [{ kind: 'review', slots: [{ tech: 'mm.a1', role: 'review' }], budgetS: null }] })
    const v = await r.start()
    await r.answer(wrong(v as ItemView), 4000, { visible: true })
    await r.iWasRight()
    await r.iWasRight()
    expect(await r.stop()).toEqual({ type: 'done', answered: 1, right: 1 })
  })
})
