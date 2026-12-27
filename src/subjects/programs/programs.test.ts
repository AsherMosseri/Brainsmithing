import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { GROUPS, PROGRAMS } from '../../gen/programs/bank.ts'
import { openLocal } from '../../sync/local.ts'
import type { KeptProgram } from '../../sync/programs.ts'
import { EventStore } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { gapDays } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { doneEvent, isDone, keptAs, nextProgram, OFFERED } from './catalog.ts'

const DAY = 86_400_000, T0 = new Date(2026, 11, 28, 17).getTime()
async function world() {
  const clock = { t: T0 }
  return { clock, store: await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('prog').next, now: () => clock.t }) }
}
const kept = (...xs: [string, number][]) => new Map(xs.map(([id, at]): [string, KeptProgram] => [`the.${id}`, { id: `the.${id}`, text: '', step: 1, far: 1, at }]))

it('offers the first that hasn’t been begun, or the last one worked on that isn’t finished', async () => {
  const { store } = await world()
  expect(nextProgram(store.derived, kept())).toEqual({ p: PROGRAMS[0], begun: false })
  expect(nextProgram(store.derived, kept(['maze', 5], ['snake', 9], ['tip', 2]))).toMatchObject({ p: { id: 'snake' }, begun: true })
  await store.record(doneEvent(store.derived, PROGRAMS.find((p) => p.id === 'snake')!))
  expect(nextProgram(store.derived, kept(['maze', 5], ['snake', 9]))).toMatchObject({ p: { id: 'maze' }, begun: true })
  // Someone's own says nothing about which is next.
  expect(nextProgram(store.derived, new Map([['own.1', { id: 'own.1', text: '', step: 0, far: 0, at: 99 }]]))).toEqual({ p: PROGRAMS[0], begun: false })
})
it('offers each once: the ones to begin with first, then a robot before long', () => {
  expect(new Set(OFFERED).size).toBe(PROGRAMS.length); expect(OFFERED).toHaveLength(PROGRAMS.length)
  expect(OFFERED.slice(0, GROUPS[0].of.length)).toEqual(GROUPS[0].of)
  expect(OFFERED.findIndex((p) => GROUPS.at(-1)!.of.includes(p))).toBeLessThan(10)
})
it('offers none once every one is done', async () => {
  const { store } = await world()
  for (const p of OFFERED) { expect(nextProgram(store.derived, kept())?.p).toBe(p); await store.record(doneEvent(store.derived, p)) }
  expect(nextProgram(store.derived, kept(['maze', 5]))).toBeNull()
})
it('the log hears that it was finished and nothing else, and a session that’s waiting stays as it is', async () => {
  const { store, clock } = await world(), p = PROGRAMS[0], before = store.derived, key = sessionKey(before), today = Math.floor(clock.t / DAY) + 4
  expect(isDone(before, p)).toBe(false); expect(keptAs(p)).toBe('the.tip'); expect(doneEvent(before, p)).toEqual({ k: 'mk', skill: 'prog.tip', mark: 'placed' })
  await store.record(doneEvent(before, p))
  expect(isDone(store.derived, p)).toBe(true); expect(doneEvent(store.derived, p)).toEqual({ k: 'mk', skill: 'prog.tip', mark: 'rebuilt' })
  expect(sessionKey(store.derived)).toBe(key); expect(gapDays(store.derived, today)).toBe(gapDays(before, today))
  expect(store.derived.skills).toEqual({}); expect(store.derived.cards).toEqual({})
})
