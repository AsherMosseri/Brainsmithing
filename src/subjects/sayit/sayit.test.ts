import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { FOLD_VERSION, type Derived } from '../../engine/fold.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { DILO } from '../../gen/sayit/es.ts'
import { DICO } from '../../gen/sayit/it.ts'
import { KINDS, lengthOf } from '../../gen/sayit/kit.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { gapDays } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { BACK, comesBack, ratedEvent, sittingOf, SITTING, taught, type Rate } from './catalog.ts'

const DAY = 86_400_000, T0 = new Date(2026, 11, 28, 17).getTime()
async function world() {
  const clock = { t: T0 }, store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('sayit').next, now: () => clock.t })
  return { clock, store, today: () => studyDay(new Date(clock.t)), rate: (id: string, r: Rate) => store.record(ratedEvent(store.derived, id, r)) }
}
/** With these lessons done, and nothing else changed. */
const done = (d: Derived, ...ids: string[]): Derived => ({ ...d, cards: { ...d.cards, ...Object.fromEntries(ids.map((id) => [id, {} as Derived['cards'][string]])) } })

it('starts with the shortest lines there are, from the first lessons, in both languages', async () => {
  const { store, today } = await world()
  for (const bank of [DILO, DICO]) {
    for (const k of KINDS) expect(sittingOf(store.derived, bank, k, today())).toHaveLength(SITTING[k])
    const six = sittingOf(store.derived, bank, 'back', today())
    expect(six.map(lengthOf)).toEqual(six.map(lengthOf).sort((a, b) => a - b)); expect(Math.max(...six.map(lengthOf))).toBeLessThanOrEqual(5)
    expect(six.every((x) => bank.of.back.indexOf(x) < 7)).toBe(true)
  }
})
it('takes lines from lessons that are done before any others, short ones first', async () => {
  const { store, today } = await world(), ids = DILO.of.back.map((x) => x.lesson)
  const some = done(store.derived, ...ids.slice(30)), six = sittingOf(some, DILO, 'back', today())
  expect(six.every((x) => taught(some, x))).toBe(true)
  const all = done(store.derived, ...ids), lens = DILO.of.back.map(lengthOf).sort((a, b) => a - b)
  expect(sittingOf(all, DILO, 'back', today()).map(lengthOf)).toEqual(lens.slice(0, 6))
  // With only two lessons done, theirs come first, and the rest are the next in the course.
  const two = done(store.derived, 'es.g.compare', 'es.g.fui'), q = sittingOf(two, DILO, 'answer', today())
  expect(q.slice(0, 3).map((x) => x.lesson)).toEqual(['es.g.fui', 'es.g.fui', 'es.g.compare']); expect(q.slice(3)).toEqual(DILO.of.answer.slice(0, 3))
})
it('goes through every one before any comes round again, longest ago first', async () => {
  const { store, clock, today, rate } = await world(), seen: string[] = []
  for (let i = 0; i < 5; i++) { for (const x of sittingOf(store.derived, DILO, 'answer', today())) { seen.push(x.id); await rate(x.id, i % 2 ? 'close' : 'got') } clock.t += DAY }
  expect(new Set(seen).size).toBe(30)
  expect(sittingOf(store.derived, DILO, 'answer', today()).map((x) => x.id).sort()).toEqual(seen.slice(0, 6).sort())
})
it('a missed one comes back on another day, until it isn’t missed, and three at most at a time', async () => {
  const { store, clock, today, rate } = await world(), [a, ...rest] = DICO.of.answer.map((x) => x.id), ids = () => sittingOf(store.derived, DICO, 'answer', today()).map((x) => x.id)
  await rate(a, 'missed')
  // Not straight away: there's plenty that hasn't been said.
  expect(comesBack(store.derived, a, today())).toBe(false); expect(ids()).not.toContain(a)
  clock.t += DAY; expect(ids()[0]).toBe(a)
  await rate(a, 'missed'); expect(ids()).not.toContain(a)
  clock.t += DAY; expect(ids()[0]).toBe(a)
  await rate(a, 'got'); clock.t += DAY; expect(comesBack(store.derived, a, today())).toBe(false); expect(ids()).not.toContain(a)
  // Missed once more after it went well, it's back again.
  await rate(a, 'missed'); clock.t += DAY; expect(ids()[0]).toBe(a)
  for (const id of rest.slice(0, 5)) await rate(id, 'missed')
  clock.t += DAY; expect(ids().filter((id) => comesBack(store.derived, id, today()))).toHaveLength(BACK)
})
it('the log hears that it was said, or missed, and nothing else, and a session that’s waiting stays as it is', async () => {
  const { store, today } = await world(), before = store.derived, key = sessionKey(before), id = DILO.of.back[0].id
  expect(ratedEvent(before, id, 'got')).toEqual({ k: 'mk', skill: id, mark: 'placed' }); expect(ratedEvent(before, id, 'close')).toEqual(ratedEvent(before, id, 'got')); expect(ratedEvent(before, id, 'missed')).toEqual({ k: 'mk', skill: id, mark: 'setback' })
  await store.record(ratedEvent(before, id, 'got'))
  expect(ratedEvent(store.derived, id, 'got')).toEqual({ k: 'mk', skill: id, mark: 'rebuilt' })
  expect(sessionKey(store.derived)).toBe(key); expect(gapDays(store.derived, today() + 4)).toBe(gapDays(before, today() + 4))
  expect(store.derived.skills).toEqual({}); expect(store.derived.cards).toEqual({}); expect(FOLD_VERSION).toBe(19)
})
