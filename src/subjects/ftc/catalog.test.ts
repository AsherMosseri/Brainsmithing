import { beforeAll, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, type Derived } from '../../engine/fold.ts'
import { createSchedulers, newCard, review, type Schedulers } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { rng } from '../../engine/rng.ts'
import { CARDS } from './cards.ts'
import { diveSlots, diveToday, dueCards, GENERATORS, INTRO_ORDER, inPrep, newCards, nextEventDay } from './catalog.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const noon = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12)
const T = studyDay(noon(2027, 1, 4)) // an even day number or not, the tests below use parity explicitly

const withDives = (days: number[]): Derived => ({ ...empty(), marks: { ftc: { dives: days } } })
const setting = (d: Derived, key: string, val: unknown): Derived => ({ ...d, settings: { ...d.settings, [key]: { val, t: 1, w: 'w' } } })

/** Cards created (and reviewed Good) on `day`, due on `due`. */
function carded(ids: readonly string[], day: number, due = day + 3): Derived {
  const d = empty()
  for (const id of ids) {
    const c = review(sch, newCard(sch, id, 'vocab', noon(2027, 1, 1)), Grade.Good, noon(2027, 1, 1))
    d.cards[id] = { ...c, dueDay: due, lastDay: day }
    d.hist[id] = [{ day, g: Grade.Good }]
  }
  return d
}

describe('new FTC cards', () => {
  it('teaches 2 and 1 on alternate days until every card is started', () => {
    const even = T % 2 === 0 ? T : T + 1
    expect(newCards(empty(), even)).toHaveLength(2)
    expect(newCards(empty(), even + 1)).toHaveLength(1)
    const allButOne = carded(INTRO_ORDER.slice(0, -1).map((c) => c.id), even - 10)
    expect(newCards(allButOne, even).map((c) => c.id)).toEqual([INTRO_ORDER.at(-1)!.id])
    expect(newCards(carded(CARDS.map((c) => c.id), even - 10), even)).toHaveLength(0)
  })

  it('reaches the judging cards within the first week and starts them all by day 40', () => {
    const firstJudging = INTRO_ORDER.findIndex((c) => c.skill.startsWith('ftc.j'))
    expect(firstJudging).toBeLessThan(10)
    // 1.5 a day.
    expect(Math.ceil(CARDS.length / 1.5)).toBeLessThanOrEqual(40)
  })

  it('counts cards already started today against the day', () => {
    const even = T % 2 === 0 ? T : T + 1
    const d = carded([INTRO_ORDER[0].id], even)
    const fresh = newCards(d, even)
    expect(fresh).toHaveLength(1)
    expect(fresh[0].id).toBe(INTRO_ORDER[1].id)
  })

  it('starts with the Driver Hub routine and mixes topics, covering every card once', () => {
    expect(INTRO_ORDER[0].skill).toBe('ftc.r12')
    expect(INTRO_ORDER[1].skill).not.toBe(INTRO_ORDER[0].skill)
    expect(new Set(INTRO_ORDER.map((c) => c.id)).size).toBe(CARDS.length)
  })
})

describe('due FTC cards', () => {
  it('lists cards due today or earlier, oldest due first, leaving out ones reviewed today', () => {
    const d = carded(['ftc.c.tip', 'ftc.c.leave', 'ftc.c.park'], T - 5)
    d.cards['ftc.c.tip'].dueDay = T
    d.cards['ftc.c.leave'].dueDay = T - 2
    d.cards['ftc.c.park'].dueDay = T + 1
    expect(dueCards(d, T)).toEqual(['ftc.c.leave', 'ftc.c.tip'])
    d.cards['ftc.c.leave'].lastDay = T
    expect(dueCards(d, T)).toEqual(['ftc.c.tip'])
  })
})

describe('dive days', () => {
  it('dives twice a week, never two days running, at most once a day', () => {
    expect(diveToday(empty(), T, 20)).toBe(true)
    expect(diveToday(withDives([T]), T, 20)).toBe(false)
    expect(diveToday(withDives([T - 1]), T, 20)).toBe(false)
    expect(diveToday(withDives([T - 2]), T, 20)).toBe(true)
    expect(diveToday(withDives([T - 2, T - 5]), T, 20)).toBe(false)
    expect(diveToday(withDives([T - 2, T - 7]), T, 20)).toBe(true)
  })

  it('dives three times in the week before an event, and twice as often in 30-minute sessions', () => {
    const d = setting(withDives([T - 2, T - 4]), 'ftc.next', '2027-01-09')
    expect(nextEventDay(d)).toBe(studyDay(noon(2027, 1, 9)))
    expect(inPrep(d, T)).toBe(true)
    expect(diveToday(d, T, 20)).toBe(true)
    expect(inPrep(d, studyDay(noon(2027, 1, 9)))).toBe(false)
    expect(diveToday(withDives([T - 1, T - 3]), T, 30)).toBe(true)
  })

  it('ignores a malformed event date', () => {
    expect(nextEventDay(setting(empty(), 'ftc.next', 'Jan 9'))).toBeNull()
  })
})

describe('a dive', () => {
  it('starts with worked examples of the first two new skills, 3 items each', () => {
    const slots = diveSlots(empty(), rng('dive'))
    expect(slots.map((s) => `${s.tech}:${s.role}`)).toEqual([
      `${GENERATORS[0].id}:explain`, ...Array(3).fill(`${GENERATORS[0].id}:practice`),
      `${GENERATORS[1].id}:explain`, ...Array(3).fill(`${GENERATORS[1].id}:practice`),
    ])
  })

  it('once some are known: one new skill, then a mixed round with no more than 2 of one in a row', () => {
    const d = empty()
    for (const g of GENERATORS.slice(0, 4)) d.skills[g.id] = { v: 0, n: 3, attempts: 3, times: [], lastT: 1, last3: [] }
    const slots = diveSlots(d, rng('dive2'), 14)
    expect(slots[0]).toMatchObject({ tech: GENERATORS[4].id, role: 'explain' })
    const mixed = slots.slice(4)
    expect(mixed.length).toBe(10)
    for (const s of mixed) expect(GENERATORS.slice(0, 4).map((g) => g.id)).toContain(s.tech)
    for (let i = 2; i < mixed.length; i++) expect(mixed[i].tech === mixed[i - 1].tech && mixed[i].tech === mixed[i - 2].tech).toBe(false)
  })

  it('centres on the weakest skill when every one is known', () => {
    const d = empty()
    for (const g of GENERATORS) d.skills[g.id] = { v: g.id === 'ftc.s5' ? -1 : 0.5, n: 5, attempts: 5, times: [], lastT: 1, last3: [] }
    const slots = diveSlots(d, rng('dive3'))
    expect(slots.slice(0, 3).every((s) => s.tech === 'ftc.s5' && s.role === 'practice' && s.blocked)).toBe(true)
  })
})
