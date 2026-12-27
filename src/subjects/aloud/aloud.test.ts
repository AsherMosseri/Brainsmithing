import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { SAY_TASKS, unitOf } from '../../gen/aloud/bank.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { gapDays } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { isDone, nextSay, OFFERED, saidEvent } from './catalog.ts'

const DAY = 86_400_000, T0 = new Date(2026, 11, 28, 17).getTime()
async function world() {
  const clock = { t: T0 }
  return { clock, store: await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('say').next, now: () => clock.t }) }
}

it('offers every task once, the short ones first, and rarely two of a unit together', () => {
  expect([...OFFERED].sort((a, b) => (a.id < b.id ? -1 : 1))).toEqual([...SAY_TASKS].sort((a, b) => (a.id < b.id ? -1 : 1)))
  const secs = OFFERED.map((t) => t.turns.reduce((n, x) => n + x.secs, 0))
  expect(Math.max(...secs.slice(0, 8))).toBeLessThanOrEqual(45); expect(secs[0]).toBeLessThanOrEqual(30); expect(OFFERED.at(-1)!.turns.length > 1 || secs.at(-1)! >= 90).toBe(true)
  expect(OFFERED.filter((t, i) => i > 0 && unitOf(t) === unitOf(OFFERED[i - 1])).length).toBeLessThanOrEqual(OFFERED.length / 6)
})
it('goes on to the next once one is done, and around again from the one done longest ago', async () => {
  const { store, clock } = await world()
  for (const t of OFFERED) {
    expect(nextSay(store.derived)).toBe(t); expect(isDone(store.derived, t.id)).toBe(false)
    await store.record(saidEvent(store.derived, t.id)); clock.t += DAY
    expect(isDone(store.derived, t.id)).toBe(true)
  }
  expect(nextSay(store.derived)).toBe(OFFERED[0])
  await store.record(saidEvent(store.derived, OFFERED[0].id))
  expect(nextSay(store.derived)).toBe(OFFERED[1])
})
it('the log hears that it was done and nothing else, and a session that’s waiting stays as it is', async () => {
  const { store, clock } = await world(), before = store.derived, key = sessionKey(before), today = Math.floor(clock.t / DAY) + 4
  expect(saidEvent(before, 'say.goat')).toEqual({ k: 'mk', skill: 'say.goat', mark: 'placed' })
  await store.record(saidEvent(before, 'say.goat'))
  expect(saidEvent(store.derived, 'say.goat')).toEqual({ k: 'mk', skill: 'say.goat', mark: 'rebuilt' })
  expect(sessionKey(store.derived)).toBe(key); expect(gapDays(store.derived, today)).toBe(gapDays(before, today))
  expect(store.derived.skills).toEqual({}); expect(store.derived.cards).toEqual({})
})
