import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, newCard, type Schedulers } from '../../engine/fsrs.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { buildGraph } from '../../engine/graph.ts'
import { studyDay } from '../../engine/day.ts'
import { Grade } from '../../engine/grades.ts'
import { rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import { groupOf } from '../../engine/subjects.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import type { AttemptEv, NewEv, Stored } from '../../sync/events.ts'
import { MentalSession, type View } from './runner.ts'
import { alternatives, arrangeable, gapDays, mixedSlots, pickMix, planDay, practiceSlots, readyNew, spread, swapBlock, warmupSlots, type Length } from './plan.ts'
import { answerText } from './items.ts'
import { byId, MIXES, TECHNIQUES } from '../../gen/mental/index.ts'
import { OPTIONAL } from '../../gen/mental/late.ts'
import { BASELINE, beingLearned, EDGE_W, GRAPH, ORDER, practiceTargets, probed, SKILLS, statusOf } from './catalog.ts'
import '../../gen/mental/load-now.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

type ItemView = Extract<View, { type: 'item' }>
/** Returns [response, ms]. */
type Policy = (v: ItemView, ctx: { seen: Map<string, number> }) => [string, number]

const right = (v: ItemView): string => answerText(v.served.problem)
const wrong = (v: ItemView): string => (v.served.problem.answer.kind === 'yesno' ? (right(v) === 'yes' ? 'no' : 'yes') : '999999')

/** `n` counts sessions: seeds come from it, not the clock, whose epoch differs by time zone. */
interface World { d: Derived; events: Stored[]; clock: number; seq: number; n: number }
const newWorld = (start: Date): World => ({ d: empty(), events: [], clock: start.getTime(), seq: 0, n: 0 })

async function session(w: World, policy: Policy, opts: { len?: Length; light?: boolean; paused?: boolean; seed?: string } = {}) {
  const seed = opts.seed ?? `w${w.n++}`
  const plan = planDay({ d: w.d, now: new Date(w.clock), len: opts.len ?? 10, light: opts.light ?? false, paused: opts.paused ?? false }, rng(seed))
  let lastT = w.events.at(-1)?.t ?? 0
  const record = async (ev: NewEv): Promise<Stored> => {
    const t = nextTime(w.clock, lastT)
    lastT = t
    const s = { ...ev, t, id: eventId('waaaaa', w.seq++) } as Stored
    w.events.push(s)
    return s
  }
  const run = new MentalSession({ sch, derived: w.d, record, now: () => w.clock, seed, copyMs: 2000 }, plan)
  let v = await run.start()
  const seen = new Map<string, number>()
  for (let guard = 0; guard < 500 && v.type !== 'done'; guard++) {
    if (v.type === 'item') {
      const [resp, ms] = policy(v, { seen })
      seen.set(v.served.slot.tech, (seen.get(v.served.slot.tech) ?? 0) + 1)
      w.clock += ms
      await run.answer(resp, ms, { visible: true })
      w.clock += 2000
      v = await run.next()
    } else if (v.type === 'explain') v = await run.next()
    else if (v.type === 'block-end') v = await run.rate()
  }
  expect(v.type).toBe('done')
  w.d = run.derived
  return plan
}

const since = (w: World, from: number) => w.events.slice(from)
const attempts = (evs: Stored[]) => evs.filter((e): e is Stored & AttemptEv => e.k === 'at')
const marks = (evs: Stored[], skill: string) => evs.filter((e) => e.k === 'mk' && e.skill === skill).map((e) => (e as { mark: string }).mark)
const day0 = new Date(2026, 11, 7, 17, 0)
const at = (days: number, hour = 17) => new Date(day0.getFullYear(), day0.getMonth(), day0.getDate() + days, hour).getTime()

/** Fast and right on A1-A5, wrong on everything else: places A1-A5. */
const baselinePolicy: Policy = (v) => {
  const n = Number(v.served.slot.tech.slice(4))
  if (v.served.slot.role === 'baseline') return n <= 5 ? [right(v), 2500] : [wrong(v), 6000]
  return [right(v), 3000]
}

describe('first session', () => {
  it('runs the baseline, places what was fast and right, then teaches the next trick to a pass', async () => {
    const w = newWorld(day0)
    const plan = await session(w, baselinePolicy)
    expect(plan.mode).toBe('first')
    const at0 = attempts(w.events)
    expect(at0.filter((e) => e.blk === 'placement').length).toBe(28)
    for (const id of ['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4', 'mm.a5']) expect(marks(w.events, id)).toContain('placed')
    expect(marks(w.events, 'mm.a7')).not.toContain('placed')
    // A6 is the first trick not placed whose prerequisite (A4) is known.
    expect(marks(w.events, 'mm.a6')).toEqual(['started', 'passed'])
    const graded = at0.filter((e) => e.g !== null)
    expect(graded.map((e) => [e.skill, e.g])).toEqual([['mm.a6', 3]])
    expect(statusOf(w.d, 'mm.a6', studyDay(new Date(w.clock)))).toBe('learning')
    expect(w.events[0]).toMatchObject({ k: 'ss', phase: 'start' })
    expect(w.events.at(-1)).toMatchObject({ k: 'ss', phase: 'end', left: 0 })
  })

  it('places each trick as soon as both its baseline items are in, so ending early keeps them', async () => {
    const w = newWorld(day0)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng('early'))
    let lastT = 0
    const record = async (ev: NewEv): Promise<Stored> => {
      const t = nextTime(w.clock, lastT); lastT = t
      const st = { ...ev, t, id: eventId('waaaaa', w.seq++) } as Stored
      w.events.push(st); return st
    }
    const run = new MentalSession({ sch, derived: w.d, record, now: () => w.clock, seed: 'early', copyMs: 2000 }, plan)
    let v = await run.start()
    // The first pass and A1-A5's second items, then "End this session" (a stop, not a block end).
    for (let i = 0; i < BASELINE.length + 5; i++) {
      if (v.type !== 'item') throw new Error(`expected an item, got ${v.type}`)
      w.clock += 2500
      await run.answer(right(v), 2500, { visible: true })
      v = await run.next()
    }
    await run.stop()
    for (const id of ['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4', 'mm.a5']) expect(marks(w.events, id), id).toEqual(['placed'])
    expect(marks(w.events, 'mm.a6')).toEqual([]) // one item in: not decided
    const next = planDay({ d: run.derived, now: new Date(at(1)), len: 10, light: false, paused: false }, rng(1))
    expect(next.blocks.find((b) => b.kind === 'lesson')?.tech).not.toBe('mm.a1')
  })

  it('replays identically from the same seed', async () => {
    const a = newWorld(day0), b = newWorld(day0)
    await session(a, baselinePolicy)
    await session(b, baselinePolicy)
    expect(a.events).toEqual(b.events)
  })
})

describe('reviews, twins and retries', () => {
  async function learnedA6() {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    w.clock = at(12)
    return w
  }

  it('grades a miss then a missed twin Again, retries after 3 items and at the end, each correct retry Good', async () => {
    const w = await learnedA6()
    const from = w.events.length
    const policy: Policy = (v, { seen }) => {
      const { tech, role } = v.served.slot
      if (tech === 'mm.a6' && (role === 'twin' || (seen.get(tech) ?? 0) === 0)) return [wrong(v), 4000]
      return [right(v), 3000]
    }
    await session(w, policy)
    const a6 = attempts(since(w, from)).filter((e) => e.skill === 'mm.a6')
    expect(a6.slice(0, 2).map((e) => [e.ok, e.g])).toEqual([[false, null], [false, 1]])
    expect(a6[1].tw).toBe(a6[0].id)
    const retries = a6.filter((e) => e.blk === 'retry')
    expect(retries.length).toBe(2)
    expect(retries.every((e) => e.g === 3)).toBe(true)
    // The first retry comes after at least 3 other items.
    const all = attempts(since(w, from))
    expect(all.indexOf(retries[0]) - all.indexOf(a6[1])).toBeGreaterThanOrEqual(4)
    // At most one Again per card per day.
    expect(attempts(since(w, from)).filter((e) => e.g === 1).length).toBe(1)
  })

  it('grades a miss with a correct twin Hard (a slip)', async () => {
    const w = await learnedA6()
    const from = w.events.length
    const policy: Policy = (v, { seen }) =>
      v.served.slot.tech === 'mm.a6' && v.served.slot.role !== 'twin' && (seen.get('mm.a6') ?? 0) === 0 ? [wrong(v), 4000] : [right(v), 3000]
    await session(w, policy)
    const a6 = attempts(since(w, from)).filter((e) => e.skill === 'mm.a6')
    expect(a6.slice(0, 2).map((e) => e.g)).toEqual([null, 2])
    expect(a6.some((e) => e.blk === 'retry')).toBe(false)
  })

  it('cards a placed trick only when its twin is missed too', async () => {
    const w = await learnedA6()
    const from = w.events.length
    const placed = new Set(['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4', 'mm.a5'])
    let target: string | null = null
    let done = false
    const policy: Policy = (v) => {
      const { tech, role } = v.served.slot
      if (!done && role !== 'decoy' && placed.has(tech) && (target === null || target === tech)) {
        target = tech
        if (role === 'twin') done = true
        return [wrong(v), 4000]
      }
      return [right(v), 3000]
    }
    await session(w, policy, { paused: true })
    expect(target).not.toBeNull()
    const hit = attempts(since(w, from)).filter((e) => e.skill === target)
    expect(hit.slice(0, 2).map((e) => e.g)).toEqual([null, 1])
    expect(w.d.cards[target!]).toBeDefined()
    // A placed trick missed once with a correct twin stays uncarded.
    const w2 = await learnedA6()
    let t2: string | null = null
    await session(w2, (v) => {
      const { tech, role } = v.served.slot
      if (t2 === null && role !== 'decoy' && placed.has(tech)) { t2 = tech; return [wrong(v), 4000] }
      return [right(v), 3000]
    }, { paused: true })
    expect(t2).not.toBeNull()
    expect(w2.d.cards[t2!]).toBeUndefined()
  })
})

describe('lessons', () => {
  it('sets a trick back a day after two gate failures, then continues it the next day', async () => {
    const w = newWorld(day0)
    const failGate: Policy = (v) => {
      if (v.served.slot.role === 'baseline') return baselinePolicy(v, { seen: new Map() })
      if (v.served.slot.role === 'gate') return v.n % 2 ? [right(v), 3000] : [wrong(v), 3000]
      return [right(v), 3000]
    }
    await session(w, failGate)
    expect(marks(w.events, 'mm.a6')).toEqual(['started', 'gate-fail', 'gate-fail', 'setback'])
    expect(w.d.cards['mm.a6']).toBeUndefined()
    const today = studyDay(new Date(w.clock))
    expect(statusOf(w.d, 'mm.a6', today)).toBe('setback')
    // Same day: no lesson offered.
    w.clock += 3_600_000
    const again = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng(1))
    expect(again.blocks.some((b) => b.kind === 'lesson')).toBe(false)
    // Next day: the lesson continues.
    w.clock = at(1)
    const next = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng(1))
    expect(next.blocks.find((b) => b.kind === 'lesson')?.tech).toBe('mm.a6')
    expect(next.line).toContain('back to')
  })

  it('counts a lesson as passed by its card when the app closed before the passed mark', () => {
    const d = empty()
    const day = studyDay(new Date(at(0)))
    d.marks['mm.a1'] = { started: day }
    d.cards['mm.a1'] = newCard(sch, 'mm.a1', groupOf('mm.a1'), new Date(at(0)))
    d.hist['mm.a1'] = [{ day, g: Grade.Good }]
    expect(beingLearned(d, 'mm.a1', day + 1)).toBe(true)
    d.hist['mm.a1'].push({ day: day + 2, g: Grade.Good })
    // Back Good on a later day: no longer holding one of the two learning places.
    expect(beingLearned(d, 'mm.a1', day + 3)).toBe(false)
  })

  it('sets a trick back after two gate failures today even without the setback mark', () => {
    const d = empty()
    const day = studyDay(new Date(at(0)))
    d.marks['mm.a1'] = { started: day, gateFails: { day, n: 2 } }
    expect(statusOf(d, 'mm.a1', day)).toBe('setback')
    expect(statusOf(d, 'mm.a1', day + 1)).toBe('lesson')
    d.marks['mm.a1'] = { started: day, gateFails: { day, n: 1 } }
    expect(statusOf(d, 'mm.a1', day)).toBe('lesson')
  })

  it('stops a lesson when 5 of the last 8 answers are wrong', async () => {
    const w = newWorld(day0)
    const policy: Policy = (v) => (v.served.slot.role === 'baseline' ? baselinePolicy(v, { seen: new Map() }) : [wrong(v), 3000])
    await session(w, policy)
    expect(marks(w.events, 'mm.a6')).toEqual(['started', 'stopped'])
    const lessonItems = attempts(w.events).filter((e) => e.skill === 'mm.a6' && e.blk === 'lesson')
    expect(lessonItems.length).toBe(5)
  })
})

describe('planning', () => {
  it('probes an unchecked trick in the warm-up before anything else', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    // Pretend A7 was never checked. Paused, so no new lesson replaces the warm-up.
    delete w.d.skills['mm.a7']
    w.clock = at(1)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: true }, rng(3))
    const warm = plan.blocks.find((b) => b.kind === 'warmup')!
    expect(warm.slots.slice(0, 2)).toEqual([{ tech: 'mm.a7', role: 'probe', tier: 2 }, { tech: 'mm.a7', role: 'probe', tier: 2 }])
    expect(warm.slots.length).toBe(10)
    // No technique more than twice in a row.
    const techs = warm.slots.map((s) => s.tech)
    expect(techs.some((t, i) => i >= 2 && t === techs[i - 1] && t === techs[i - 2])).toBe(false)
  })

  it('starts a new trick in place of the warm-up, at most one a day, none when paused', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    w.clock = at(1)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng(4))
    expect(plan.blocks.map((b) => b.kind)).toEqual(expect.arrayContaining(['lesson']))
    expect(plan.blocks.some((b) => b.kind === 'warmup')).toBe(false)
    expect(plan.line).toMatch(/^A new trick: /)
    const paused = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: true }, rng(4))
    expect(paused.blocks.some((b) => b.kind === 'lesson')).toBe(false)
  })

  it('after bedtime plans only a light review', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    w.clock = at(12, 22)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 20, light: true, paused: false }, rng(5))
    expect(plan.mode).toBe('light')
    expect(plan.blocks.every((b) => b.kind === 'review')).toBe(true)
  })

  it('caps reviews after a gap, and its sessions-left count is what clearing the backlog takes', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    // Every placed trick gets a card due long ago, answers are slow (so a session's
    // time runs out before its practice reaches every trick), and reviews were light.
    const d = structuredClone(w.d)
    const base = d.cards['mm.a6']
    const owed = ['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4', 'mm.a5', 'mm.a6']
    for (const id of owed) {
      d.cards[id] = { ...base, id, dueDay: studyDay(new Date(at(2))) }
      d.skills[id] = { ...d.skills[id], times: [30_000] }
    }
    const today = studyDay(new Date(at(20)))
    d.days = { [today - 10]: { rv: 1, ms: 60_000 }, [today - 9]: { rv: 1, ms: 60_000 } }
    const plan = planDay({ d, now: new Date(at(20)), len: 10, light: false, paused: false }, rng(6))
    expect(plan.mode).toBe('catchup')
    expect(plan.planned).toBe(2) // 1.5 x 1 review a day, rounded
    expect(plan.due).toBe(6)
    expect(plan.blocks.some((b) => b.kind === 'lesson' && !b.tech)).toBe(false)
    const said = /^Catching up: about (\d+) sessions? left\./.exec(plan.line)
    const n = said ? Number(said[1]) : 1
    expect(n, plan.line).toBeGreaterThan(1)
    // Then sessions on the next days, until every trick owed has had its review.
    w.d = d
    let sessions = 0
    for (let k = 20; owed.some((id) => (w.d.cards[id].lastDay ?? 0) < today) && k < 30; k++) {
      w.clock = at(k)
      await session(w, (v) => [right(v), 30_000])
      sessions++
    }
    expect(sessions, plan.line).toBe(n)
  })

  it('caps catch-up reviews at the session cap when there was no review day in the last 28', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    const d = structuredClone(w.d)
    const base = d.cards['mm.a6']
    for (const id of ['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4', 'mm.a5']) d.cards[id] = { ...base, id, dueDay: studyDay(new Date(at(2))) }
    const plan = planDay({ d, now: new Date(at(40)), len: 10, light: false, paused: false }, rng(6))
    expect(plan.mode).toBe('catchup')
    // 1.5 times an average of 0 would allow 1 review a session; the session's own cap holds instead.
    expect([plan.due, plan.planned]).toEqual([6, 6])
    expect(plan.line).not.toMatch(/Catching up/)
  })

  it('still teaches after a gap when nothing is due, even if the first session only got through the check', async () => {
    const w = newWorld(day0)
    // Everything missed, so nothing is placed; then the session is ended before its first lesson.
    const seed = 'only-baseline'
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng(seed))
    plan.blocks = plan.blocks.slice(0, 1)
    let lastT = 0
    const record = async (ev: NewEv): Promise<Stored> => {
      const t = nextTime(w.clock, lastT); lastT = t
      const s = { ...ev, t, id: eventId('waaaaa', w.seq++) } as Stored
      w.events.push(s)
      return s
    }
    const run = new MentalSession({ sch, derived: w.d, record, now: () => w.clock, seed, copyMs: 2000 }, plan)
    let v = await run.start()
    while (v.type === 'item') { await run.answer(wrong(v), 4000, { visible: true }); w.clock += 5000; v = await run.next() }
    await run.stop()
    w.d = run.derived
    w.clock = at(10)
    const back = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng('back'))
    expect(back.blocks.map((b) => b.kind)).toEqual(['lesson'])
  })

  it('counts a paused, never-ended session as a day studied, so daily practice is no gap', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    // Days 1 to 4: a few answers, then Pause, and the app closed without "End this session".
    for (let k = 1; k <= 4; k++) {
      w.clock = at(k)
      const plan = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng(`p${k}`))
      expect(plan.mode, `day ${k}`).toBe('normal')
      let lastT = w.events.at(-1)!.t
      const record = async (ev: NewEv): Promise<Stored> => {
        const t = nextTime(w.clock, lastT); lastT = t
        const st = { ...ev, t, id: eventId('waaaaa', w.seq++) } as Stored
        w.events.push(st); return st
      }
      const run = new MentalSession({ sch, derived: w.d, record, now: () => w.clock, seed: `p${k}`, copyMs: 2000 }, plan)
      let v = await run.start()
      for (let i = 0; i < 6; i++) {
        if (v.type === 'item') { w.clock += 3000; await run.answer(right(v), 3000, { visible: true }); v = await run.next() } else if (v.type === 'block-end') v = await run.rate(); else v = await run.next()
      }
      w.d = run.derived
    }
    expect(w.events.filter((e) => e.k === 'ss' && e.phase === 'end')).toHaveLength(1) // only the first session's
    expect(gapDays(w.d, studyDay(new Date(at(5))))).toBe(1)
    expect(gapDays(w.d, studyDay(new Date(at(8))))).toBe(4)
  })
})

describe('strand B after strand A', () => {
  const isB = (id: string) => byId.get(id)?.strand === 'B'
  const day = (k: number) => studyDay(new Date(at(k)))
  const plan = (d: Derived, k: number, seed = `b${k}`) => planDay({ d, now: new Date(at(k)), len: 10, light: false, paused: false }, rng(seed))

  it('keeps the first session to strand A: 14 tricks, 2 items each', () => {
    const first = plan(empty(), 0)
    expect(first.mode).toBe('first')
    expect(first.blocks[0].slots).toHaveLength(28)
    expect(first.blocks[0].slots.some((s) => isB(s.tech))).toBe(false)
  })

  it('probes B1 the next day when the baseline placed all of strand A, and teaches it the day after a miss', async () => {
    const w = newWorld(day0)
    await session(w, (v) => [right(v), 2500])
    for (const id of BASELINE) expect(statusOf(w.d, id, day(0)), id).toBe('known')
    w.clock = at(1)
    const p1 = plan(w.d, 1)
    expect(p1.mode).toBe('normal')
    expect(p1.blocks[0].slots.slice(0, 2)).toEqual([{ tech: 'mm.b1', role: 'probe', tier: 2 }, { tech: 'mm.b1', role: 'probe', tier: 2 }])
    await session(w, (v) => [v.served.slot.role === 'probe' ? wrong(v) : right(v), 2500])
    expect(statusOf(w.d, 'mm.b1', day(1))).toBe('new')
    expect(w.d.skills['mm.b2']).toBeUndefined() // the branch stops at its first miss
    w.clock = at(2)
    const p2 = await session(w, (v) => [right(v), 2500])
    expect(p2.blocks.find((b) => b.kind === 'lesson')?.tech).toBe('mm.b1')
    expect(marks(w.events, 'mm.b1')).toEqual(['started', 'passed'])
  })

  it('moves through strands B to E by probes alone when every one is right, one a session, each after its prerequisites', async () => {
    const w = newWorld(day0)
    for (let k = 0; k <= ORDER.length - BASELINE.length; k++) { w.clock = at(k); await session(w, (v) => [right(v), 2500]) }
    const placed = w.events.filter((e) => e.k === 'mk' && e.mark === 'placed').map((e) => (e as { skill: string }).skill)
    // In order, but for the optional ones: each comes once the rest of its strand is known.
    const strands = [...new Set(ORDER.map((id) => byId.get(id)!.strand))]
    expect(placed).toEqual(strands.flatMap((s) => [false, true].flatMap((extra) => ORDER.filter((id) => byId.get(id)!.strand === s && OPTIONAL.has(id) === extra))))
    expect(w.events.some((e) => e.k === 'mk' && e.mark === 'started')).toBe(false)
  })

  it('alternates strands: the next new trick comes from the one started longest ago', () => {
    const d = empty()
    const seen = { v: 0, n: 2, attempts: 2, times: [], lastT: at(0), last3: [] }
    for (const id of [...BASELINE, 'mm.b1']) d.skills[id] = seen
    d.marks['mm.a1'] = { started: day(0), passed: day(0), backGood: day(1) }
    d.cards['mm.a1'] = newCard(sch, 'mm.a1', groupOf('mm.a1'), new Date(at(0)))
    expect(readyNew(d, day(2))[0]).toBe('mm.b1')
    expect(readyNew(d, day(2)).slice(1)).toEqual(['mm.a2', 'mm.a3', 'mm.a4'])
    d.marks['mm.b1'] = { started: day(2), passed: day(2) }
    d.cards['mm.b1'] = newCard(sch, 'mm.b1', groupOf('mm.b1'), new Date(at(2)))
    d.skills['mm.b2'] = seen
    expect(readyNew(d, day(3))[0]).toBe('mm.a2')
    expect(readyNew(d, day(3)).at(-1)).toBe('mm.b2')
  })

  it('never leaves a trick stuck: whatever is placed or missed, there’s always a next one to check or teach', { timeout: 30_000 }, () => {
    for (let k = 0; k < 200; k++) {
      const r = rng(`stuck:${k}`)
      const d = empty()
      const today = day(3)
      const card = (id: string) => { d.cards[id] = newCard(sch, id, groupOf(id), new Date(at(0))); d.marks[id] = { started: day(0), passed: day(0), backGood: day(1) } }
      // The baseline may stop early, leaving strand A tricks unchecked too. Its first item is always answered.
      const checked = r.int(1, BASELINE.length), share = r.next()
      BASELINE.slice(0, checked).forEach((id) => {
        d.skills[id] = { v: 0, n: 2, attempts: 2, times: [], lastT: at(0), last3: [] }
        if (r.bool(share)) d.marks[id] = { placed: day(0) }
      })
      // Whatever isn't optional: an optional one waits for the rest of its strand to be known, so not being offered it isn't being stuck.
      for (let step = 0; ORDER.some((id) => !OPTIONAL.has(id) && statusOf(d, id, today) === 'new'); step++) {
        expect(step, `world ${k}`).toBeLessThan(ORDER.length * 2 + 1)
        const probe = warmupSlots(d, today, r).find((s) => s.role === 'probe')
        const next = readyNew(d, today)[0]
        expect(probe ?? next, `world ${k}: stuck at ${ORDER.filter((id) => statusOf(d, id, today) === 'new').join(', ')}`).toBeDefined()
        if (probe && (next === undefined || r.bool())) {
          expect(probed(d, probe.tech)).toBe(false)
          d.skills[probe.tech] = { v: 0, n: 2, attempts: 2, times: [], lastT: at(0), last3: [] }
          if (r.bool(share)) d.marks[probe.tech] = { placed: today }
        } else card(next)
      }
      // With the rest known, the optional ones come too, one after another.
      for (const id of ORDER) if (!OPTIONAL.has(id)) { delete d.cards[id]; d.marks[id] = { placed: today } }
      for (const id of OPTIONAL) if (statusOf(d, id, today) === 'new') { delete d.skills[id]; expect(warmupSlots(d, today, r).find((s) => s.role === 'probe')?.tech, `world ${k}`).toBe(id); d.marks[id] = { placed: today } }
    }
  })

  /** The log `days` of the app without the `later` tricks would have left (by default, two weeks with strand A alone). */
  async function oldLog(policy: Policy, later = ORDER.filter((id) => !BASELINE.includes(id)), days = 14) {
    const w = newWorld(day0)
    for (let k = 0; k < days; k++) {
      w.clock = at(k)
      // Set back for the day, a trick is neither checked nor taught, so nothing of a later strand is served.
      const d = structuredClone(w.d)
      for (const id of later) d.marks[id] = { setback: day(k) }
      w.d = d
      await session(w, policy)
      w.d = fold(sch, w.events, undefined, GRAPH)
    }
    expect(w.events.some((e) => (e.k === 'at' || e.k === 'mk') && later.includes(e.skill))).toBe(false)
    return w
  }

  it('continues an old log with strand A only: same state, no new baseline, and strand B begins', async () => {
    const w = await oldLog(baselinePolicy)
    // Re-folding it gives the same state as before strand B existed: nothing learned is lost or changed.
    const oldGraph = buildGraph(SKILLS.filter((s) => BASELINE.includes(s.id)))
    const saved = fold(sch, w.events, undefined, oldGraph)
    expect(w.d).toEqual(saved)
    const attemptsBefore = w.d.skills['mm.a1'].attempts
    // The next two weeks on the new version.
    const from = w.events.length
    for (let k = 14; k < 28; k++) {
      w.clock = at(k)
      const p = await session(w, (v) => [v.served.slot.tech === 'mm.b1' && v.served.slot.role === 'probe' ? wrong(v) : right(v), 2500])
      expect(p.mode, `day ${k}`).not.toBe('first')
      expect(p.blocks.some((b) => b.kind === 'baseline'), `day ${k}`).toBe(false)
    }
    const after = since(w, from)
    // B1 is checked in the first two sessions (a new trick's lesson takes the warm-up's place on its day).
    const check = after.find((e) => e.k === 'at' && e.skill === 'mm.b1')!
    expect(studyDay(new Date(check.t))).toBeLessThanOrEqual(day(15))
    expect(after.filter((e) => e.k === 'at' && e.blk === 'placement' && !isB(e.skill))).toEqual([])
    expect(marks(after, 'mm.b1').slice(0, 2)).toEqual(['started', 'passed'])
    expect(w.d.skills['mm.a1'].attempts).toBeGreaterThanOrEqual(attemptsBefore)
    for (const id of BASELINE) expect(statusOf(w.d, id, day(28)), id).not.toBe('new')
  })

  it('folds a log from before strand C to the same state, and strand C then begins', async () => {
    // Before strand C there was no D or E either, and what they need includes strand C.
    const isC = (id: string) => byId.get(id)!.strand >= 'C'
    const w = await oldLog((v) => [right(v), 2500], ORDER.filter(isC), 20)
    expect(ORDER.filter((id) => !isC(id)).every((id) => statusOf(w.d, id, day(20)) === 'known')).toBe(true)
    expect(w.d).toEqual(fold(sch, w.events, undefined, buildGraph(SKILLS.filter((s) => !isC(s.id)))))
    w.clock = at(20)
    const p = plan(w.d, 20)
    expect(p.blocks[0].slots.slice(0, 2)).toEqual([{ tech: 'mm.c1', role: 'probe', tier: 2 }, { tech: 'mm.c1', role: 'probe', tier: 2 }])
    await session(w, (v) => [v.served.slot.role === 'probe' ? wrong(v) : right(v), 2500])
    w.clock = at(21)
    expect((await session(w, (v) => [right(v), 2500])).blocks.find((b) => b.kind === 'lesson')?.tech).toBe('mm.c1')
  })

  const isLater = (id: string) => byId.get(id)!.strand > 'C'

  it('folds a log from before strands D and E to the same state, and they begin once the rest is placed or started', async () => {
    const w = await oldLog((v) => [right(v), 2500], ORDER.filter(isLater), 40)
    expect(ORDER.filter((id) => !isLater(id)).every((id) => statusOf(w.d, id, day(40)) === 'known')).toBe(true)
    expect(w.d).toEqual(fold(sch, w.events, undefined, buildGraph(SKILLS.filter((s) => !isLater(s.id)))))
    w.clock = at(40)
    expect(plan(w.d, 40).blocks[0].slots.slice(0, 2)).toEqual([{ tech: 'mm.d1', role: 'probe', tier: 2 }, { tech: 'mm.d1', role: 'probe', tier: 2 }])
    await session(w, (v) => [v.served.slot.role === 'probe' ? wrong(v) : right(v), 2500])
    w.clock = at(41)
    expect((await session(w, (v) => [right(v), 2500])).blocks.find((b) => b.kind === 'lesson')?.tech).toBe('mm.d1')
  })

  it('keeps strands D and E back while any trick of the first three is neither placed nor started, then alternates the two', () => {
    const d = empty()
    const seen = { v: 0, n: 2, attempts: 2, times: [], lastT: at(0), last3: [] }
    for (const id of ORDER) { d.skills[id] = seen; if (!isLater(id) && id !== 'mm.c21') d.marks[id] = { placed: day(0) } }
    expect(readyNew(d, day(1))).toEqual(['mm.c21'])
    // Started is enough: the last of strand C needn't be known yet.
    d.marks['mm.c21'] = { started: day(1), passed: day(1) }
    d.cards['mm.c21'] = newCard(sch, 'mm.c21', groupOf('mm.c21'), new Date(at(1)))
    expect(statusOf(d, 'mm.c21', day(2))).toBe('learning')
    expect(readyNew(d, day(2))[0]).toBe('mm.d1')
    d.marks['mm.d1'] = { started: day(2), passed: day(2) }
    d.cards['mm.d1'] = newCard(sch, 'mm.d1', groupOf('mm.d1'), new Date(at(2)))
    expect(readyNew(d, day(3))[0]).toBe('mm.e1')
    d.marks['mm.e1'] = { started: day(3), passed: day(3) }
    d.cards['mm.e1'] = newCard(sch, 'mm.e1', groupOf('mm.e1'), new Date(at(3)))
    expect(readyNew(d, day(4))[0]).toBe('mm.d2')
  })

  it('never picks an optional trick while another of its strand isn’t known', () => {
    const d = empty()
    for (const id of ORDER) if (!OPTIONAL.has(id)) d.marks[id] = { placed: day(0) }
    const offered = () => { const probe = warmupSlots(d, day(1), rng('x')).find((s) => s.role === 'probe')?.tech; return [...(probe ? [probe] : []), ...readyNew(d, day(1))] }
    expect(offered()).toEqual(['mm.d12'])
    // One of strand D slips into review: its optional ones wait, and strand E's come.
    delete d.marks['mm.d3']
    d.cards['mm.d3'] = newCard(sch, 'mm.d3', groupOf('mm.d3'), new Date(at(0)))
    expect(offered()).toEqual(['mm.e14'])
    delete d.marks['mm.e16']
    d.cards['mm.e16'] = newCard(sch, 'mm.e16', groupOf('mm.e16'), new Date(at(0)))
    expect(offered()).toEqual([])
    // Checked and missed changes nothing: it's only taught once the rest is known.
    for (const id of OPTIONAL) d.skills[id] = { v: 0, n: 2, attempts: 2, times: [], lastT: at(0), last3: [] }
    expect(offered()).toEqual([])
    d.marks['mm.d3'] = { placed: day(0) }; delete d.cards['mm.d3']
    expect(offered()).toEqual(['mm.d12', 'mm.d15', 'mm.d18'])
  })

  it('gives a strand B Good partial credit toward the strand A tricks it uses', () => {
    const edges = SKILLS.flatMap((s) => s.prereqs.map((e) => ({ from: s.id, ...e })))
    expect(edges.every((e) => e.w === EDGE_W)).toBe(true)
    expect(edges.filter((e) => isB(e.from) && !isB(e.id)).map((e) => e.id)).toEqual(expect.arrayContaining(['mm.a1', 'mm.a2', 'mm.a3', 'mm.a5', 'mm.a7']))
    // Times tables need nothing from strand A, so strand B can always begin.
    expect(GRAPH.prereqs.get('mm.b1')).toEqual([])
    expect(GRAPH.depth.size).toBe(TECHNIQUES.length)
  })
})

describe('rounds: never more than 2 of one trick in a row', () => {
  const maxRun = (slots: readonly Slot[]) => {
    let best = 0, run = 0
    slots.forEach((s, i) => { run = i > 0 && slots[i - 1].tech === s.tech ? run + 1 : 1; best = Math.max(best, run) })
    return best
  }
  const tally = (techs: readonly string[]) => { const m = new Map<string, number>(); for (const t of techs) m.set(t, (m.get(t) ?? 0) + 1); return m }

  /** Brute force: can `techs` follow `run` of `last` with no 3 in a row? */
  function canArrange(techs: string[], last: string | undefined, run: number): boolean {
    if (!techs.length) return true
    return [...new Set(techs)].some((t) => {
      const r = t === last ? run + 1 : 1
      if (r > 2) return false
      const rest = [...techs]; rest.splice(rest.indexOf(t), 1)
      return canArrange(rest, t, r)
    })
  }

  it('decides exactly whether an order exists', () => {
    const r = rng('arrangeable')
    for (let k = 0; k < 3000; k++) {
      const techs = Array.from({ length: r.int(1, 8) }, () => 'abcd'[r.int(0, r.int(1, 3))])
      const last = r.bool(0.7) ? 'abcd'[r.int(0, 3)] : undefined
      const run = last ? r.int(1, 3) : 0
      expect(arrangeable(tally(techs), last, run), `${techs.join('')} after ${last ?? '-'}x${run}`).toBe(canArrange(techs, last, run))
    }
  })

  it('finds an order whenever one exists, keeping every slot, and after what came before', () => {
    const r = rng('spread')
    for (let k = 0; k < 3000; k++) {
      const slots = Array.from({ length: r.int(1, 14) }, (): Slot => ({ tech: 'abcd'[r.int(0, r.int(0, 3))], role: 'practice' }))
      const after = Array.from({ length: r.int(0, 3) }, (): Slot => ({ tech: 'a', role: 'practice' }))
      const out = spread(slots, after)
      expect(out.map((s) => s.tech).sort()).toEqual(slots.map((s) => s.tech).sort())
      const run = after.length
      if (arrangeable(tally(slots.map((s) => s.tech)), run ? 'a' : undefined, run)) expect(maxRun([...after.slice(-2), ...out]), slots.map((s) => s.tech).join('')).toBeLessThanOrEqual(2)
    }
    // A greedy pass would put the third a last; a valid order exists.
    expect(spread(['a', 'b', 'a', 'a', 'a'].map((tech): Slot => ({ tech, role: 'practice' }))).map((s) => s.tech).join('')).toBe('aabaa')
  })

  /** Tricks with cards (being learned) and placed ones (known), the rest unseen. */
  function inUse(learning: string[], known: string[] = []): Derived {
    const d = empty()
    const day = studyDay(new Date(at(0)))
    for (const id of learning) { d.cards[id] = newCard(sch, id, groupOf(id), new Date(at(0))); d.marks[id] = { started: day, passed: day } }
    for (const id of known) d.marks[id] = { placed: day }
    return d
  }

  it('holds in real warm-ups, practice and pick-your-method rounds, across the seam after blocked practice', () => {
    const today = studyDay(new Date(at(1)))
    const worlds = [
      inUse(['mm.a1', 'mm.a2']),
      inUse(['mm.a1', 'mm.a2', 'mm.a3']),
      inUse(['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4']),
      inUse(['mm.a6'], ['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4', 'mm.a5']),
      inUse(['mm.a5', 'mm.a6'], ['mm.a1']),
    ]
    for (const [wi, d] of worlds.entries()) {
      const blocked = practiceTargets(d, today).length * 3
      for (let k = 0; k < 400; k++) {
        const r = rng(`rounds:${wi}:${k}`)
        const warm = warmupSlots(d, today, r)
        expect(maxRun(warm), `world ${wi} warm-up ${k}: ${warm.map((s) => s.tech).join(',')}`).toBeLessThanOrEqual(2)
        const practice = practiceSlots(d, today, r)
        const mixed = practice.slice(blocked)
        expect(maxRun(mixed), `world ${wi} practice ${k}`).toBeLessThanOrEqual(2)
        if (blocked) expect(mixed[0].tech, `world ${wi} practice ${k}`).not.toBe(practice[blocked - 1].tech)
        expect(maxRun(mixedSlots(d, today, r, 10)), `world ${wi} mix ${k}`).toBeLessThanOrEqual(2)
      }
    }
  })
})

describe('pick-your-method rounds', () => {
  const today = studyDay(new Date(at(1)))
  const known = (ids: readonly string[]) => { const d = empty(); for (const id of ids) d.marks[id] = { placed: today - 1 }; return d }
  const [A, B, C, D] = MIXES

  it('is one strand’s, with its own introduction, once that strand has 3 tricks in use', () => {
    const picks = (d: Derived) => new Set(Array.from({ length: 40 }, (_, k) => pickMix(d, today, rng(`mix:${k}`)).intro))
    expect(picks(known(['mm.a1']))).toEqual(new Set([A.intro]))
    expect(picks(known([...A.techs, 'mm.b1', 'mm.b2']))).toEqual(new Set([A.intro]))
    expect(picks(known(['mm.a1', 'mm.a3', 'mm.b1', 'mm.b2', 'mm.b3']))).toEqual(new Set([B.intro]))
    expect(picks(known([...A.techs, 'mm.b1', 'mm.b2', 'mm.b3']))).toEqual(new Set([A.intro, B.intro]))
    // C2, the divisibility check, isn't a way to work something out, so it doesn't count toward the three.
    expect(picks(known(['mm.a1', 'mm.b1', 'mm.c1', 'mm.c2', 'mm.c3', 'mm.c4']))).toEqual(new Set([C.intro]))
    expect(picks(known([...A.techs, ...B.techs, 'mm.c1', 'mm.c2', 'mm.c3']))).toEqual(new Set([A.intro, B.intro]))
    // Checking a product, 3-digit work, cubes and roots don't count toward strand D's three, and strand E has no round.
    expect(picks(known(['mm.d1', 'mm.d2', 'mm.d12', 'mm.d13', ...ORDER.filter((id) => id.startsWith('mm.e'))]))).toEqual(new Set([D.intro]))
    expect(picks(known(['mm.a1', 'mm.b1', 'mm.c1', 'mm.c3', 'mm.d1', 'mm.d2', 'mm.d5']))).toEqual(new Set([D.intro]))
    expect(picks(known(ORDER))).toEqual(new Set([A.intro, B.intro, C.intro, D.intro]))
  })

  it('serves only that strand’s tricks, and shows its introduction', () => {
    const d = known([...BASELINE, 'mm.b1', 'mm.b2', 'mm.b3', 'mm.b4'])
    const warm = { kind: 'warmup' as const, slots: warmupSlots(d, today, rng('w')), budgetS: 180 }
    const seen = new Set<string>()
    for (let k = 0; k < 40; k++) {
      const alt = alternatives(warm, d, new Date(at(1)), rng(`alt:${k}`)).find((a) => a.label === 'Pick-your-method round')!
      const strands = new Set(alt.block.slots.map((x) => byId.get(x.tech)!.strand))
      expect(strands.size).toBe(1)
      const [s] = strands
      seen.add(s)
      expect(alt.intro?.[0]).toMatch(s === 'A' ? /addition and subtraction methods/ : /multiplication methods/)
    }
    expect(seen).toEqual(new Set(['A', 'B']))
  })
})

describe('swapping blocks', () => {
  it('offers a focused round and a pick-your-method round for a warm-up, the same size', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    w.clock = at(1)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: true }, rng(6))
    const warm = plan.blocks.find((b) => b.kind === 'warmup')!
    const alts = alternatives(warm, w.d, new Date(w.clock), rng(7))
    expect(alts.map((a) => a.label)).toEqual([expect.stringMatching(/^Focus on /), 'Pick-your-method round'])
    for (const a of alts) { expect(a.block.kind).toBe('warmup'); expect(a.block.slots.length).toBe(warm.slots.length) }
    expect(new Set(alts[0].block.slots.map((x) => x.tech)).size).toBe(1)
    expect(alts[1].block.slots.filter((x) => x.decoy).length).toBe(3)
    // Picking the mixed round shows the A15 introduction; the focused round needs none.
    expect(alts[1].intro?.join(' ')).toMatch(/pick a method that fits, or none/)
    expect(alts[0].intro).toBeUndefined()
    const review = { kind: 'review' as const, slots: [{ tech: 'mm.a1', role: 'review' as const }], budgetS: 240 }
    expect(alternatives(review, w.d, new Date(w.clock), rng(7))).toEqual([])
  })

  it('swaps a new trick for practice from the home screen without starting it', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    w.clock = at(1)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng(8))
    const i = plan.blocks.findIndex((b) => b.kind === 'lesson')
    const tech = plan.blocks[i].tech!
    const alts = alternatives(plan.blocks[i], w.d, new Date(w.clock), rng(9))
    const practice = alts.find((a) => a.label === 'Practice instead')!
    expect(practice.block.kind).toBe('practice')
    for (const a of alts.filter((x) => x.label.startsWith('Learn '))) expect(a.block.tech).not.toBe(tech)
    const swapped = swapBlock(plan, i, practice)
    expect(swapped.blocks[i]).toBe(practice.block)
    expect(plan.blocks[i].kind).toBe('lesson') // the original plan is untouched
  })

  it('swaps the next block at a block end', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    w.clock = at(1)
    const plan = planDay({ d: w.d, now: new Date(w.clock), len: 20, light: false, paused: true }, rng(10))
    expect(plan.blocks.length).toBeGreaterThanOrEqual(2)
    let lastT = w.events.at(-1)!.t
    const record = async (ev: NewEv): Promise<Stored> => {
      const t = nextTime(w.clock, lastT); lastT = t
      const st = { ...ev, t, id: eventId('waaaaa', w.seq++) } as Stored
      w.events.push(st); return st
    }
    const run = new MentalSession({ sch, derived: w.d, record, now: () => w.clock, seed: 'swap', copyMs: 2000 }, plan)
    let v = await run.start()
    let swappedTo: string | null = null
    for (let guard = 0; guard < 300 && v.type !== 'done'; guard++) {
      if (v.type === 'item') {
        if (swappedTo && v.block === 'practice') { expect(v.served.slot.tech).toBe(swappedTo); break }
        w.clock += 3000; await run.answer(right(v), 3000, { visible: true }); w.clock += 2000; v = await run.next()
      } else if (v.type === 'explain') v = await run.next()
      else if (v.type === 'block-end') {
        const alts = run.nextAlternatives()
        const focus = alts.find((a) => a.label.startsWith('Focus on '))
        if (!swappedTo && focus) { swappedTo = focus.block.slots[0].tech; v = await run.rate('same', focus) } else v = await run.rate()
      }
    }
    expect(swappedTo).not.toBeNull()
  })

  it('rebuilds a faded trick after the reviews: re-teach, 3 at 0.90, 2 at 0.80, no FSRS grade, once a day', async () => {
    const w = newWorld(day0)
    // Slow baseline answers place nothing, so the first lesson teaches a trick and cards it.
    await session(w, (v) => [right(v), v.served.slot.role === 'baseline' ? 30_000 : 2500])
    const today = studyDay(new Date(at(1)))
    const tech = Object.keys(w.d.cards).find((id) => statusOf(w.d, id, today) === 'learning')!
    expect(tech).toBeDefined()
    // Two surprise misses in the last three attempts mark it faded.
    w.d.skills[tech] = { ...w.d.skills[tech], last3: [true, false, true] }
    w.clock = at(1)
    const from = w.events.length
    const plan = await session(w, (v) => [right(v), 2500])
    const kinds = plan.blocks.map((b) => b.kind)
    expect(kinds).toContain('rebuild')
    expect(kinds.indexOf('rebuild')).toBeGreaterThan(Math.max(kinds.indexOf('warmup'), kinds.indexOf('review')))
    expect(plan.line).toMatch(/refresher on/)
    expect(kinds.includes('lesson') ? plan.blocks.find((b) => b.kind === 'lesson')!.tech : null).not.toBe(plan.blocks.find((b) => b.kind === 'rebuild')!.tech)
    const rb = plan.blocks.find((b) => b.kind === 'rebuild')!
    expect(rb.slots.map((x) => x.role)).toEqual(['explain', 'practice', 'practice', 'practice', 'practice', 'practice'])
    expect(rb.slots.slice(1).map((x) => x.pt)).toEqual([0.9, 0.9, 0.9, 0.8, 0.8])
    const rebuilt = attempts(since(w, from)).filter((e) => e.blk === 'rebuild')
    expect(rebuilt).toHaveLength(5)
    expect(rebuilt.every((e) => e.g === null)).toBe(true)
    expect(marks(since(w, from), tech)).toContain('rebuilt')
    // A second session the same day doesn't rebuild it again.
    w.d.skills[tech] = { ...w.d.skills[tech], last3: [true, false, true] }
    const again = planDay({ d: w.d, now: new Date(w.clock), len: 10, light: false, paused: false }, rng('again'))
    expect(again.blocks.some((b) => b.kind === 'rebuild')).toBe(false)
  })

  it('opens a skill untouched for 30 days at 0.90 or easier', async () => {
    const w = newWorld(day0)
    await session(w, (v) => [right(v), 2500])
    // Times tables are checked already, so the warm-up is all review: with a probe
    // pair in it no trick comes up twice, and "later" would have nothing to look at.
    w.d.skills['mm.b1'] = { v: 0, n: 2, attempts: 2, times: [], lastT: 0, last3: [] }
    // An easier-going bias puts the warm-up target at 0.80, so the stale rule is what lifts the first items.
    w.clock = at(31)
    const t = nextTime(w.clock, w.events.at(-1)!.t)
    const st = { k: 'st', key: 'bias.mm', val: -0.1, t, id: eventId('waaaaa', w.seq++) } as Stored
    w.events.push(st)
    const { fold } = await import('../../engine/fold.ts')
    const { GRAPH } = await import('./catalog.ts')
    w.d = fold(sch, [st], w.d, GRAPH)
    const first: number[] = [], later: number[] = []
    const seenTech = new Set<string>()
    await session(w, (v) => {
      const role = v.served.slot.role
      if (role !== 'baseline' && role !== 'probe') {
        const stale = (w.d.skills[v.served.slot.tech]?.lastT ?? 0) > 0 && !seenTech.has(v.served.slot.tech)
        ;(stale ? first : later).push(v.served.pt!)
        seenTech.add(v.served.slot.tech)
      }
      return [right(v), 2500]
    }, { paused: true })
    expect(first.length).toBeGreaterThan(0)
    expect(Math.min(...first)).toBeGreaterThanOrEqual(0.9)
    expect(Math.min(...later)).toBeLessThan(0.9)
  })
})

