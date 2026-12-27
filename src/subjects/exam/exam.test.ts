import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { EXAM } from '../../gen/exam/index.ts'
import { blank, keyAnswer } from '../../gen/plain/problem.ts'
import { PART_TASKS, TASK_GROUPS, taskOf } from '../../gen/exam/tasks/index.ts'
import type { KeptAnswer } from '../../sync/answers.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { gapDays } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { plainPage, type Sitting } from '../plain/course.ts'
import { goOn } from '../../ui/lessons/next.ts'
import { asText, blankAnswer, countSays, doneEvent, finished, halfDone, isDone, marked, nextTask, OFFERED, wrote } from './catalog.ts'

const DAY = 86_400_000, T0 = new Date(2026, 11, 28, 17).getTime()
const world = async () => EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('exam').next, now: () => T0 })
const ages = taskOf('ages')!, bare = (id: string, n: number, more: Partial<KeptAnswer> = {}): [string, KeptAnswer] => { const x = { ...blankAnswer(taskOf(id)!, n), at: n, ...more }; return [x.id, x] }

it('offers each once, a different heading each time to begin with', () => {
  expect(new Set(OFFERED).size).toBe(PART_TASKS.length)
  expect(OFFERED.slice(0, 4).map((t) => TASK_GROUPS.findIndex((g) => g.of.includes(t)))).toEqual([0, 1, 2, 3])
})
it('goes on with the last one that isn’t finished, or else offers the first that hasn’t been done', async () => {
  const store = await world(), d = () => store.derived
  expect(nextTask(d(), new Map())).toEqual({ t: OFFERED[0], half: null })
  const all = new Map([bare('ages', 5), bare('beans', 9), bare('gold', 20, { stage: 'done' })])
  expect(nextTask(d(), all)).toMatchObject({ t: { id: 'beans' } }); expect(halfDone(all, taskOf('gold')!)).toBeUndefined(); expect(finished(all).map((x) => x.task)).toEqual(['gold'])
  await store.record(doneEvent(d(), OFFERED[0])); expect(nextTask(d(), new Map())!.t).toBe(OFFERED[1])
  for (const t of OFFERED.slice(1)) await store.record(doneEvent(d(), t))
  expect(nextTask(d(), new Map())).toBeNull(); expect(nextTask(d(), all)).toMatchObject({ t: { id: 'beans' } })
})
it('starts with an empty part for each question, and counts only what its writer marked', () => {
  const x = blankAnswer(ages, 36)
  expect(x).toMatchObject({ id: 'ages.10', task: 'ages', stage: 'write' }); expect(x.asks).toEqual(ages.parts.map((p) => p.ask)); expect(wrote(x)).toBe(false); expect(marked(x)).toBe(false)
  expect(wrote({ text: ['', ' ', 'a'] })).toBe(true); expect(marked({ marks: [true, false] })).toBe(true); expect(countSays({ marks: [true, false, true, true, true, false, true] })).toBe('5 of 7 parts')
  expect(asText({ ...x, at: 1, text: ['Niger', '', '', '', ''], again: ['', 'Japan has more', '', '', ''] })).toContain('A. Identify the country with the larger share of people under 15.\nNiger\n\nB. Describe the difference between the two countries in people over 64.\n(nothing)\nAgain: Japan has more')
})
it('the log hears that it was finished and nothing else, and a session that’s waiting stays as it is', async () => {
  const store = await world(), before = store.derived, key = sessionKey(before), today = Math.floor(T0 / DAY) + 4
  expect(doneEvent(before, ages)).toEqual({ k: 'mk', skill: 'part.ages', mark: 'placed' })
  await store.record(doneEvent(before, ages))
  expect(isDone(store.derived, ages)).toBe(true); expect(doneEvent(store.derived, ages)).toEqual({ k: 'mk', skill: 'part.ages', mark: 'rebuilt' })
  expect(sessionKey(store.derived)).toBe(key); expect(gapDays(store.derived, today)).toBe(gapDays(before, today)); expect(store.derived.skills).toEqual({}); expect(store.derived.cards).toEqual({})
  // It isn't a lesson, so Today doesn't take it for one.
  expect(goOn(store.derived, today)).toBeNull()
})
it('a lesson, a check or a practice never asks the same question twice, however many are missed', async () => {
  const { bank, sit, course } = plainPage('sources', EXAM), took = { ms: 1000, vis: true, inp: 'pad' as const }, store = await world()
  /** Plays it to its end, missing what `right` says to, and gives every question it asked, by its words. */
  const asked = (s: Sitting, right: (i: number) => boolean): string[] => {
    const out: string[] = []
    for (let i = 0; !s.over && i < 60; i++) {
      out.push(JSON.stringify(course.face(sit.problemNow(s))))
      s = sit.next(right(i) ? sit.check(sit.typing(s, keyAnswer(sit.problemNow(s))), took) : sit.showMe(sit.typing(s, blank()), took), store.derived, 0).s
    }
    expect(s.over).toBe(true); return out
  }
  const twice: string[] = [], look = (where: string, all: string[]) => { if (new Set(all).size !== all.length) twice.push(where) }
  for (const { id } of bank.skills) for (let n = 0; n < 12; n++) {
    look(`${id} ${n}`, asked(sit.startLesson(id, `n${n}`), () => true)); look(`${id} ${n}, all missed`, asked(sit.startLesson(id, `n${n}`), () => false)); look(`${id} ${n}, a check`, asked(sit.startCheck(id, `n${n}`), () => true))
  }
  // Practice with two skills begun, so each comes round more than once.
  for (const { id } of bank.skills.slice(0, 2)) { await store.record({ k: 'mk', skill: id, mark: 'started' }); for (let s = sit.startLesson(id, 'p'); !s.over;) { const to = sit.next(sit.check(sit.typing(s, keyAnswer(sit.problemNow(s))), took), store.derived, 0); for (const ev of to.events) await store.record(ev); s = to.s } }
  for (let n = 0; n < 60; n++) { const s = sit.startPractice(store.derived, Math.floor(T0 / DAY) + 1, `p${n}`)!; look(`practice ${n}`, asked(s, () => true)); look(`practice ${n}, all missed`, asked(s, () => false)) }
  expect(twice).toEqual([])
}, 60_000)
