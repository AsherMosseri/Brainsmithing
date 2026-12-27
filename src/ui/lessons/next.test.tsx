// "Go on with Java": which subject it's for, what's next there, and that the
// list in the main file is the Lessons page's own.

import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { GRAPH } from '../../subjects/graph.ts'
import type { NewEv, Stored } from '../../sync/events.ts'
import { eventId } from '../../sync/ids.ts'
import { askOn, goOn, LESSONS_LINE, loadTitles, PAGES, takeOn } from './next.ts'
import { SUBJECTS } from './subjects.ts'
import { TITLES } from './titles.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const DAY = 86_400_000, T0 = new Date(2027, 0, 4, 17).getTime(), TODAY = studyDay(new Date(T0))
type At = [NewEv, number]
const log = (evs: At[]): Derived => fold(sch, evs.map(([e, t], i) => ({ ...e, t, id: eventId('waaaaa', i) }) as Stored), empty(), GRAPH)
const start = (skill: string, t = T0): At => [{ k: 'mk', skill, mark: 'started' }, t]
/** A lesson's last answer, which makes its card. */
const pass = (skill: string, t = T0, g: 1 | 3 = 3): At => [{ k: 'at', skill, gen: `${skill}@1`, seed: 1, tier: 8, prompt: 'q', ans: '1', resp: '1', ok: g === 3, ms: 1000, b: 0, g, vis: true, blk: 'lesson', inp: 'kbd' } as NewEv, t]
const answer = (skill: string, t = T0): At => { const [e, at] = pass(skill, t); return [{ ...e, g: null } as NewEv, at] }

describe('the pages', () => {
  it('are the Lessons page’s, by the same names, and their skills start as they say', () => {
    expect(PAGES.map((p) => [p.screen, p.name]).sort()).toEqual(SUBJECTS.map((s) => [s.screen, s.name]).sort())
    for (const p of PAGES) for (const { id } of TITLES[p.screen]) expect(PAGES.filter((x) => id.startsWith(x.prefix)), id).toEqual([p])
  })
  it('make a line that’s counted, not typed', () => {
    expect(LESSONS_LINE).toBe(`Java, Spanish, history and ${SUBJECTS.length - 3} more`)
    for (const n of ['java', 'spanish', 'history']) expect(SUBJECTS.some((s) => s.name.toLowerCase() === n)).toBe(true)
  })
})

describe('go on with', () => {
  const [one, two, three] = TITLES.java.map((x) => x.id)
  it('says nothing before a lesson has been started, whatever else has been done', () => {
    expect(goOn(empty(), TODAY)).toBeNull()
    expect(goOn(log([start('mm.a1'), answer('mm.a1'), answer('bg-recall.f'), answer('tr.x')]), TODAY)).toBeNull()
  })
  it('knows what comes next before the names are here, and names it once they are', async () => {
    const d = log([start(one), pass(one)])
    expect(goOn(d, TODAY)).toEqual({ screen: 'java', label: 'Go on with Java', to: 'lesson', line: null })
    await loadTitles()
    expect(goOn(d, TODAY)).toEqual({ screen: 'java', label: 'Go on with Java', to: 'lesson', line: TITLES.java[1].title })
  })
  describe('with the names here', () => {
    beforeEach(loadTitles)
    const line = (d: Derived, today = TODAY) => { const x = goOn(d, today); return x && [x.label, x.to, x.line] }
    it('is the lesson that was started, till it’s done', () => {
      expect(line(log([start(one)]))).toEqual(['Go on with Java', 'lesson', TITLES.java[0].title])
      expect(line(log([start(one), answer(one)]))).toEqual(['Go on with Java', 'lesson', TITLES.java[0].title])
      // Out of order: the one left part-way comes before the first untouched.
      expect(line(log([start(three), answer(three)]))).toEqual(['Go on with Java', 'lesson', TITLES.java[2].title])
    })
    it('is practice when some is due, and the next lesson again once it’s done', () => {
      const learned = [start(one, T0 - 9 * DAY), pass(one, T0 - 9 * DAY)], d = log(learned)
      expect(d.cards[one].dueDay).toBeLessThanOrEqual(TODAY)
      expect(line(d)).toEqual(['Go on with Java', 'practice', 'Practice'])
      expect(line(d, d.cards[one].dueDay - 1)).toEqual(['Go on with Java', 'lesson', TITLES.java[1].title])
      const [e] = pass(one)
      expect(line(log([...learned, [{ ...e, blk: 'review' } as NewEv, T0]]))).toEqual(['Go on with Java', 'lesson', TITLES.java[1].title])
      // A lesson left part-way is what there is to go on with, due or not.
      expect(line(log([...learned, start(two, T0 - DAY)]))).toEqual(['Go on with Java', 'lesson', TITLES.java[1].title])
    })
    it('is for the subject used last, and only for that one', () => {
      const money = TITLES.money[0].id, think = TITLES.thinking[0].id
      expect(line(log([start(one, T0 - 2 * DAY), pass(one, T0 - 2 * DAY), start(money, T0 - DAY), pass(money, T0 - DAY), start(think), answer(think)]))![0]).toBe('Go on with clear thinking')
      expect(line(log([start(money, T0 - DAY), pass(money, T0 - DAY), pass(one)]))![0]).toBe('Go on with Java')
      // Opened today, with nothing answered yet.
      expect(line(log([start(one, T0 - DAY), pass(one, T0 - DAY), start(money)]))![0]).toBe('Go on with money')
    })
    it('tells the subjects whose names begin alike apart', () => {
      for (const p of PAGES) expect(goOn(log([start(TITLES[p.screen][0].id)]), TODAY)!.label.toLowerCase(), p.name).toBe(`go on with ${p.name.toLowerCase()}`)
      expect(line(log([start(TITLES['spanish-by-ear'][0].id)]))![0]).toBe('Go on with Spanish by ear')
      expect(line(log([start(TITLES.sat[0].id)]))![0]).toBe('Go on with SAT')
    })
    it('is practice once every lesson is done', () => {
      expect(line(log(TITLES.money.map((x) => pass(x.id))))).toEqual(['Go on with money', 'practice', 'Practice'])
    })
    it('counts nothing', () => {
      for (const d of [log([start(one)]), log([start(one, T0 - 9 * DAY), pass(one, T0 - 9 * DAY)])]) expect(line(d)!.join(' ')).not.toMatch(/\d|left|not started/)
    })
  })
})

it('a page takes what it was asked to open with once, and nobody else’s', () => {
  askOn({ screen: 'java', to: 'practice' })
  expect(takeOn('money')).toBeNull()
  expect(takeOn('java')).toBe('practice')
  expect(takeOn('java')).toBeNull()
  askOn({ screen: 'java', to: 'lesson' }); askOn(null)
  expect(takeOn('java')).toBeNull()
})
