import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { FOLD_VERSION } from '../../engine/fold.ts'
import { PAIRS } from '../../gen/hand/bank.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { sessionKey } from '../mental/runner.ts'
import { doneEvent, isDone, lettersOf, nextLetter, nextSheet } from './catalog.ts'

const T0 = new Date(2026, 11, 28, 17).getTime()
async function world() {
  const clock = { t: T0 }
  return { clock, store: await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('hand').next, now: () => clock.t }) }
}
it('offers each hand’s letters in turn, and around again from the one done longest ago', async () => {
  const { store, clock } = await world()
  expect(lettersOf('print')).toHaveLength(62); expect(lettersOf('cursive')).toHaveLength(52)
  for (const l of lettersOf('cursive')) {
    expect(nextLetter(store.derived, 'cursive')).toBe(l); expect(isDone(store.derived, l.id)).toBe(false)
    await store.record(doneEvent(store.derived, l.id)); clock.t += 86_400_000
    expect(isDone(store.derived, l.id)).toBe(true)
  }
  const [a, b] = lettersOf('cursive')
  expect(nextLetter(store.derived, 'cursive')).toBe(a)
  await store.record(doneEvent(store.derived, a.id))
  expect(nextLetter(store.derived, 'cursive')).toBe(b)
  // The other hand is its own.
  expect(nextLetter(store.derived, 'print')).toBe(lettersOf('print')[0]); expect(nextSheet(store.derived, PAIRS)).toBe(PAIRS[0])
})
it('the log hears that it was done and nothing else, small and capital letters apart, and a waiting session stays as it was', async () => {
  const { store } = await world(), key = sessionKey(store.derived)
  expect(doneEvent(store.derived, 'hand.p.a')).toEqual({ k: 'mk', skill: 'hand.p.a', mark: 'placed' })
  await store.record(doneEvent(store.derived, 'hand.p.a'))
  expect(isDone(store.derived, 'hand.p.A')).toBe(false); expect(sessionKey(store.derived)).toBe(key)
  expect(doneEvent(store.derived, 'hand.p.a')).toEqual({ k: 'mk', skill: 'hand.p.a', mark: 'rebuilt' })
  expect(FOLD_VERSION).toBe(19)
})
