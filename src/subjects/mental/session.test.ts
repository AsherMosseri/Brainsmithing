import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { empty, type Derived } from '../../engine/fold.ts'
import { studyDay } from '../../engine/day.ts'
import { rng } from '../../engine/rng.ts'
import { eventId, nextTime } from '../../sync/ids.ts'
import type { AttemptEv, NewEv, Stored } from '../../sync/events.ts'
import { MentalSession, type View } from './runner.ts'
import { alternatives, planDay, swapBlock, type Length } from './plan.ts'
import { answerText } from './items.ts'
import { statusOf } from './catalog.ts'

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

  it('caps reviews after a gap and says how many sessions catching up takes', async () => {
    const w = newWorld(day0)
    await session(w, baselinePolicy)
    // Give every placed trick a card due long ago, and a light review history.
    const d = structuredClone(w.d)
    const base = d.cards['mm.a6']
    for (const id of ['mm.a1', 'mm.a2', 'mm.a3', 'mm.a4', 'mm.a5']) d.cards[id] = { ...base, id, dueDay: studyDay(new Date(at(2))) }
    const today = studyDay(new Date(at(20)))
    d.days = { [today - 10]: { rv: 1, ms: 60_000 }, [today - 9]: { rv: 1, ms: 60_000 } }
    d.lastEnd = { day: today - 9, left: 0 }
    const plan = planDay({ d, now: new Date(at(20)), len: 10, light: false, paused: false }, rng(6))
    expect(plan.mode).toBe('catchup')
    expect(plan.planned).toBe(2) // 1.5 x 1 review a day, rounded
    expect(plan.due).toBe(6)
    expect(plan.line).toMatch(/^Catching up: about 3 sessions left\./)
    expect(plan.blocks.some((b) => b.kind === 'lesson' && !b.tech)).toBe(false)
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
    })
    expect(first.length).toBeGreaterThan(0)
    expect(Math.min(...first)).toBeGreaterThanOrEqual(0.9)
    expect(Math.min(...later)).toBeLessThan(0.9)
  })
})

