import { beforeAll, describe, expect, it } from 'vitest'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { DEFAULTS, type Settings } from '../../engine/settings.ts'
import { byId } from '../../gen/mental/index.ts'
import { LATE } from '../../gen/mental/late.ts'
import '../../gen/mental/load-now.ts'
import type { Problem } from '../../gen/mental/types.ts'
import type { Stored } from '../../sync/events.ts'
import { eventId } from '../../sync/ids.ts'
import { answerText, check } from '../items.ts'
import { GRAPH, mastered, ORDER } from './catalog.ts'
import { sessionKey } from './runner.ts'
import { masteredLog } from './sprint-fixture.ts'
import {
  APART, ASLEEP_MS, bestKey, bestOf, dealer, FACTS, isNewBest, OTHER_EVERY, pauseClock, QUICK_S, readClock, resumeClock, rightCount, secondsLeft,
  SPRINT_MS, sprintOffered, sprintPool, sprintTime, startClock, timeUp, usedMs, versus, type SprintAnswer,
} from './sprint.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

// Dec 2026: Thu 3, Fri 4, Sat 5, Sun 6.
const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m)
const NOW = at(3, 17)
const s: Settings = { ...DEFAULTS, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '09:00' } }
const logOf = (techs: readonly string[]) => fold(sch, masteredLog(techs, NOW.getTime()), undefined, GRAPH)
const deal = (pool: readonly string[], seed: string, n: number) => { const next = dealer(pool, rng(seed)); return Array.from({ length: n }, next) }
const factOf = (p: Problem) => [Number(p.params.n), Number(p.params.m)].sort((a, b) => a - b).join('x')

describe('who gets a sprint, and when', () => {
  it('is offered only once times tables are known, whatever else is', () => {
    expect(sprintPool(empty())).toEqual([])
    const others = logOf(['mm.a1', 'mm.a2'])
    expect(mastered(others, 'mm.a1')).toBe(true)
    expect(sprintPool(others)).toEqual([])
    expect(sprintOffered(others, NOW, s)).toBe(false)
    const d = logOf([FACTS])
    expect(sprintPool(d)).toEqual([FACTS])
    expect(sprintOffered(d, NOW, s)).toBe(true)
  })

  it('counts times tables a check placed, until one is missed', () => {
    const t = NOW.getTime() - 5 * 86_400_000
    const placed = { id: eventId('waaaaa', 0), k: 'mk', t, skill: FACTS, mark: 'placed' } as Stored
    const d = fold(sch, [placed], undefined, GRAPH)
    expect(mastered(d, FACTS)).toBe(false)
    expect(sprintPool(d)).toEqual([FACTS])
    // A miss gives it a card, so it's being learned again.
    const last = masteredLog([FACTS], NOW.getTime()).at(-1)!
    const miss = { ...last, t: t + 86_400_000, id: eventId('waaaaa', 1), ok: false, resp: '54', g: 1 } as Stored
    const after = fold(sch, [placed, miss], undefined, GRAPH)
    expect(after.cards[FACTS]).toBeDefined()
    expect(sprintPool(after)).toEqual([])
  })

  it('stops being offered once a review of times tables is missed', () => {
    const log = masteredLog([FACTS], NOW.getTime())
    const miss = { ...log.at(-1)!, t: NOW.getTime() - 3_600_000, id: eventId('waaaaa', log.length), ok: false, resp: '54', g: 1 } as Stored
    expect(sprintPool(fold(sch, [...log, miss], undefined, GRAPH))).toEqual([])
  })

  it('adds only known tricks with quick problems', () => {
    const d = logOf([FACTS, 'mm.a1', 'mm.a5', 'mm.a14', 'mm.b2'])
    expect(mastered(d, 'mm.a5')).toBe(true) // mastered, but its easiest problems are slow
    expect(sprintPool(d)).toEqual([FACTS, 'mm.a1', 'mm.b2'])
    for (const id of sprintPool(d)) expect(byId.get(id)!.softTime[0]).toBeLessThanOrEqual(QUICK_S)
  })

  it('is never offered in wind-down or after bedtime, through midnight, until wake time', () => {
    const calm: Settings = { ...s, windDown: 45 }
    expect(sprintTime(at(3, 21, 14), calm)).toBe(true)
    expect(sprintTime(at(3, 21, 15), calm)).toBe(false) // wind-down before a 10:00 pm school night
    expect(sprintTime(at(3, 21, 59), s)).toBe(true) // no wind-down set
    expect(sprintTime(at(3, 22, 0), s)).toBe(false)
    expect(sprintTime(at(3, 23, 59), s)).toBe(false)
    expect(sprintTime(at(4, 0, 0), s)).toBe(false)
    expect(sprintTime(at(4, 6, 29), s)).toBe(false)
    expect(sprintTime(at(4, 6, 30), s)).toBe(true)
    expect(sprintTime(at(4, 22, 30), s)).toBe(true) // Friday's bedtime is 11:00 pm
    expect(sprintTime(at(4, 0, 0), DEFAULTS)).toBe(true) // no bedtime set
    expect(sprintOffered(logOf([FACTS]), at(3, 22, 0), s)).toBe(false)
  })
})

describe('the problems', () => {
  it('are four facts in every five, the rest from other mastered tricks at their easiest', () => {
    const pool = [FACTS, 'mm.a1', 'mm.b2']
    for (const seed of ['a', 'b', 'c']) {
      const ps = deal(pool, seed, 100)
      for (let i = 0; i < ps.length; i += OTHER_EVERY) expect(ps.slice(i, i + OTHER_EVERY).filter((p) => p.tech === FACTS)).toHaveLength(OTHER_EVERY - 1)
      expect(new Set(ps.map((p) => p.tech))).toEqual(new Set(pool))
      expect(ps.filter((p) => p.tech !== FACTS).every((p) => p.tier === 1)).toBe(true)
    }
  })

  it('are all facts when nothing else is mastered', () => {
    expect(deal([FACTS], 'solo', 60).every((p) => p.tech === FACTS)).toBe(true)
  })

  it('never come from strands D and E: the sprint opens without fetching them, and none of theirs is quick enough', () => {
    const d = logOf(ORDER)
    expect(LATE.every((t) => mastered(d, t.id))).toBe(true)
    expect(sprintPool(d).filter((id) => LATE.some((t) => t.id === id))).toEqual([])
  })

  it('go round the three tiers evenly, so one sprint is about as hard as the next', () => {
    const ps = deal([FACTS], 'tiers', 60)
    for (let i = 0; i < ps.length; i += 3) expect(ps.slice(i, i + 3).map((p) => p.tier).sort()).toEqual([1, 2, 3])
  })

  it('never repeat a fact soon, either way round', () => {
    const ps = deal([FACTS], 'repeat', 300).map(factOf)
    ps.forEach((f, i) => expect(ps.slice(Math.max(0, i - APART), i), `problem ${i}`).not.toContain(f))
  })

  it('are never decoys, and every answer is typed as a number', () => {
    // Every trick, slow and yes-or-no ones included: the dealer itself keeps those answers out.
    for (const p of deal(ORDER, 'all', 400)) {
      expect(p.decoy).toBe(false)
      expect(p.answer.kind).toBe('num')
      expect(check(p, answerText(p))).toBe(true)
    }
  })

  it('are the same for the same seed', () => {
    expect(deal([FACTS, 'mm.a1'], 'x', 20)).toEqual(deal([FACTS, 'mm.a1'], 'x', 20))
    expect(deal([FACTS], 'x', 20)).not.toEqual(deal([FACTS], 'y', 20))
  })
})

describe('the minute', () => {
  /** Reads the clock every 250 ms, as the screen does. */
  const run = (c: ReturnType<typeof startClock>, from: number, ms: number) => {
    for (let t = from + 250; t <= from + ms; t += 250) c = readClock(c, t)
    return c
  }
  it('counts down from 60 and ends at 60 seconds', () => {
    let c = startClock(5000)
    expect(secondsLeft(c, 5000)).toBe(60)
    c = run(c, 5000, 59_750)
    expect(secondsLeft(c, 64_750)).toBe(1)
    expect(timeUp(c, 64_999)).toBe(false)
    expect(timeUp(c, 65_000)).toBe(true)
    expect(secondsLeft(c, 70_000)).toBe(0)
  })
  it('stops while paused, however long', () => {
    let c = pauseClock(run(startClock(0), 0, 20_000), 20_100)
    expect(usedMs(c, 9_000_000)).toBe(20_100)
    expect(readClock(c, 9_000_000)).toEqual(c)
    c = resumeClock(c, 9_000_000)
    expect(secondsLeft(c, 9_000_000)).toBe(40)
    expect(timeUp(run(c, 9_000_000, SPRINT_MS - 20_250), 9_000_000 + SPRINT_MS - 20_100)).toBe(true)
  })
  it('doesn’t count time the device slept through: it pauses at the last reading', () => {
    const c = run(startClock(0), 0, 10_000)
    const woke = readClock(c, 10_000 + ASLEEP_MS + 1)
    expect(woke.since).toBeNull()
    expect(usedMs(woke, 10_000_000)).toBe(10_000)
    // Pausing on the way back from sleep is the same.
    expect(usedMs(pauseClock(c, 500_000), 600_000)).toBe(10_000)
    // A slow moment isn't sleep.
    expect(readClock(c, 10_000 + ASLEEP_MS).since).toBe(0)
  })
  it('shows whole seconds whatever the browser’s clock reads in between', () => {
    const t = 300_123.456
    expect(secondsLeft(startClock(t), t + 2000 - 1e-9)).toBe(58)
    expect(timeUp(startClock(t), t + SPRINT_MS - 1e-9)).toBe(true)
  })
  it('pausing or resuming twice changes nothing', () => {
    const c = pauseClock(startClock(0), 1000)
    expect(pauseClock(c, 1500)).toEqual(c)
    const on = resumeClock(c, 3000)
    expect(resumeClock(on, 3500)).toEqual(on)
  })
})

describe('the score and the best', () => {
  const set = (d: Derived, key: string, val: unknown) => { d.settings[key] = { val, t: 1, w: 'waaaaa' }; return d }

  it('counts right answers only; wrong and skipped ones just don’t add', () => {
    const [a, b, c] = deal([FACTS], 'score', 3)
    const xs: SprintAnswer[] = [{ problem: a, resp: answerText(a), ok: true }, { problem: b, resp: '1', ok: false }, { problem: c, resp: null, ok: false }]
    expect(rightCount(xs)).toBe(1)
    expect(rightCount([])).toBe(0)
  })

  it('says first, beaten, matched or below', () => {
    expect(versus(12, null)).toBe('first')
    expect(versus(0, null)).toBe('none')
    expect(versus(13, 12)).toBe('beat')
    expect(versus(12, 12)).toBe('met')
    expect(versus(11, 12)).toBe('below')
    expect(versus(0, 12)).toBe('below')
    expect([isNewBest(13, 12), isNewBest(12, 12), isNewBest(3, null), isNewBest(0, null)]).toEqual([true, false, true, false])
  })

  it('takes the highest across devices, apart for keypad and keyboard, and ignores anything that isn’t a count', () => {
    const d = empty()
    expect(bestOf(d, 'pad')).toBeNull()
    set(d, bestKey('pad', 'waaaaa'), 18)
    set(d, bestKey('pad', 'wbbbbb'), 15)
    set(d, bestKey('kbd', 'waaaaa'), 27)
    set(d, bestKey('pad', 'wccccc'), 'lots')
    set(d, bestKey('pad', 'wddddd'), 40.5)
    expect(bestOf(d, 'pad')).toBe(18)
    expect(bestOf(d, 'kbd')).toBe(27)
  })

  it('survives two offline devices: a lower best recorded later doesn’t replace a higher one', () => {
    const st = (t: number, w: string, val: number): Stored => ({ k: 'st', key: bestKey('pad', w), val, t, id: eventId(w, t) })
    const d = fold(sch, [st(1, 'waaaaa', 14), st(3, 'waaaaa', 20), st(5, 'wbbbbb', 16)], undefined, GRAPH)
    expect(bestOf(d, 'pad')).toBe(20)
  })

  it('leaves reviews, ability, stats and a paused session exactly as they were', () => {
    const log = masteredLog([FACTS, 'mm.a1'], NOW.getTime())
    const before = fold(sch, log, undefined, GRAPH)
    const after = fold(sch, [{ k: 'st', key: bestKey('kbd', 'waaaaa'), val: 21, t: NOW.getTime(), id: eventId('waaaaa', log.length) }], before, GRAPH)
    expect(bestOf(after, 'kbd')).toBe(21)
    expect({ ...after, settings: {}, last: null, n: 0 }).toEqual({ ...before, settings: {}, last: null, n: 0 })
    expect(sessionKey(after)).toBe(sessionKey(before))
  })
})
