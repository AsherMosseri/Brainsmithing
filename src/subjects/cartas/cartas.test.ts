import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { expect, it } from 'vitest'
import { studyDay } from '../../engine/day.ts'
import { FOLD_VERSION } from '../../engine/fold.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { LETTERS } from '../../gen/cartas/letters.ts'
import { READS } from '../../gen/cartas/reads/index.ts'
import { CartaStore } from '../../sync/cartas.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { gapDays } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { answerEvent, blankCarta, choicesOf, nextLetter, nextRead, ratedEvent, readEvent } from './catalog.ts'

const DAY = 86_400_000, T0 = new Date(2026, 11, 28, 17).getTime()
async function world() {
  const clock = { t: T0 }, store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('cartas').next, now: () => clock.t })
  return { clock, store, today: () => studyDay(new Date(clock.t)) }
}
const NONE = new Map()

it('offers the texts in their order, once each, and then the one read longest ago', async () => {
  const { store, clock } = await world(), seen: string[] = []
  for (let i = 0; i < READS.length; i++) { const { read, again } = nextRead(store.derived, READS); expect(again).toBe(false); seen.push(read.id); await store.record(readEvent(store.derived, read.id)); clock.t += DAY }
  expect(seen).toEqual(READS.map((r) => r.id))
  expect(nextRead(store.derived, READS)).toEqual({ read: READS[0], again: true })
  await store.record(readEvent(store.derived, READS[0].id)); expect(nextRead(store.derived, READS).read).toBe(READS[1])
  expect(store.derived.marks[READS[0].id]).toMatchObject({ placed: studyDay(new Date(T0)), rebuilt: studyDay(new Date(clock.t)) })
})
it('offers what’s been begun, then a letter that was missed on another day, then a new one', async () => {
  const { store, clock, today } = await world(), [a, b, c] = LETTERS, kept = CartaStore.memory(), next = () => { const n = nextLetter(store.derived, LETTERS, kept.all, today()); return n && [n.why, n.letter.id] }
  expect(next()).toEqual(['new', a.id])
  await store.record(ratedEvent(store.derived, a.id, 'missed')); expect(next()).toEqual(['new', b.id])
  clock.t += DAY; expect(next()).toEqual(['back', a.id])
  kept.keep({ ...blankCarta(c.id), text: ' ' }); expect(next()).toEqual(['back', a.id])
  kept.keep({ ...blankCarta(c.id), text: 'Hola' }); expect(next()).toEqual(['begun', c.id])
  kept.keep({ ...kept.all.get(c.id)!, done: true }); await store.record(ratedEvent(store.derived, a.id, 'got')); expect(next()).toEqual(['new', b.id])
  for (const l of LETTERS) await store.record(ratedEvent(store.derived, l.id, 'close'))
  expect(next()).toBeNull()
})
it('puts the choices in another order each time, and the same one for the same seed', () => {
  const x = READS[0].questions[0], orders = new Set(Array.from({ length: 40 }, (_, i) => choicesOf(READS[0].id, 0, x, i).findIndex((c) => c.ok)))
  expect(orders).toEqual(new Set([0, 1, 2])); expect(choicesOf(READS[0].id, 0, x, 7)).toEqual(choicesOf(READS[0].id, 0, x, 7)); expect(nextLetter({ marks: {} } as never, LETTERS, NONE, 1)!.why).toBe('new')
})
it('never has the right choice in one place for three of a text’s four questions, and still has it anywhere', () => {
  for (const r of READS) {
    const all = Array.from({ length: 60 }, (_, seed) => r.questions.map((x, q) => choicesOf(r.id, q, x, seed).findIndex((c) => c.ok)))
    for (const at of all) for (const n of [0, 1, 2]) expect(at.filter((x) => x === n).length, `${r.id}: ${at.join()}`).toBeLessThan(3)
    for (const q of [0, 1, 2, 3]) expect(new Set(all.map((at) => at[q])), r.id).toEqual(new Set([0, 1, 2]))
    r.questions.forEach((x, q) => { expect([...choicesOf(r.id, q, x, 5)].sort((a, b) => (a.text < b.text ? -1 : 1))).toEqual([...x.choices].sort((a, b) => (a.text < b.text ? -1 : 1))) })
  }
})
it('an answer about a text is in the log with no grade, and changes no card, no session that’s waiting and no day away', async () => {
  const { store, clock, today } = await world(), before = store.derived, key = sessionKey(before), read = READS[7], right = read.questions[1].choices.find((c) => c.ok)!.text, wrong = read.questions[1].choices.find((c) => !c.ok)!.text, o = { seed: 3, ms: 9000, vis: true, inp: 'pad' } as const
  expect(answerEvent(read, 1, right, o)).toMatchObject({ k: 'at', skill: read.id, gen: `${read.id}.q2@1`, ok: true, g: null, c: 1 / 3, tier: 2, resp: right, ans: right })
  const { id } = await store.record(answerEvent(read, 1, wrong, o))
  expect(store.derived.skills[read.id].attempts).toBe(1); expect(store.derived.items[`${read.id}.q2@1:2`]).toMatchObject({ n: 1, wrong: 1 }); expect(store.derived.cards).toEqual({})
  await store.record({ k: 'fx', ref: id, fix: 'report' }); expect(store.derived.anomalies).toEqual([id])
  clock.t += 4 * DAY
  // A report is one more thing in the log, and nothing else here touches the session's own key.
  expect(sessionKey({ ...store.derived, anomalies: [] })).toBe(key); expect(gapDays(store.derived, today())).toBe(gapDays(before, today()))
  expect(FOLD_VERSION).toBe(19)
})
it('what the log hears of a letter is a mark, and none of its words', async () => {
  const { store } = await world(), id = LETTERS[0].id
  expect(ratedEvent(store.derived, id, 'close')).toEqual({ k: 'mk', skill: id, mark: 'placed' }); expect(ratedEvent(store.derived, id, 'missed')).toEqual({ k: 'mk', skill: id, mark: 'setback' })
})
