// Items answered with a fraction, from the lesson to the stored event: what
// counts as right, when the learner is asked to fix the form instead, and that
// the answer survives a backup, another device and a resumed session.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { frac } from '../../gen/frac.ts'
import { byId, makeItem } from '../../gen/mental/index.ts'
import type { AttemptEv, NewEv, Stored } from '../../sync/events.ts'
import { eventId } from '../../sync/ids.ts'
import { openLocal } from '../../sync/local.ts'
import { BACKUP_FORMAT, EventStore } from '../../sync/store.ts'
import { openSession } from '../../ui/session.ts'
import { answerText, check, formToFix, misstepOf, stepsOf, type ServedProblem } from '../items.ts'
import { GRAPH, ORDER } from './catalog.ts'
import type { View } from './runner.ts'
import '../../gen/mental/load-now.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const T0 = new Date(2027, 0, 4, 17).getTime()
const DAY = 86_400_000

const threeQuarters: ServedProblem = {
  tech: 'mm.c9', tier: 1, decoy: false, params: { a: 18, b: 24 }, prompt: '18/24 in lowest terms', expr: '18 ÷ 24', b: 0,
  answer: { kind: 'frac', value: frac(3, 4) },
}

describe('checking a fraction', () => {
  it('takes only the fraction in lowest terms as right', () => {
    expect(answerText(threeQuarters)).toBe('3/4')
    expect(check(threeQuarters, '3/4')).toBe(true)
    for (const resp of ['6/8', '18/24', '0.75', '4/3', '3', '−3/4', '3/', '', '999999']) expect(check(threeQuarters, resp), resp).toBe(false)
  })

  it('asks for the form to be fixed when the value is right, and never for a wrong value', () => {
    expect(formToFix(threeQuarters, '6/8')).toBe('simplify')
    expect(formToFix(threeQuarters, '18/24')).toBe('simplify')
    expect(formToFix(threeQuarters, '0.75')).toBe('fraction')
    for (const resp of ['3/4', '2/3', '4/6', '0.7', '3', '3/']) expect(formToFix(threeQuarters, resp), resp).toBeNull()
  })

  it('asks for one fraction when a mixed number has the right value', () => {
    const p: ServedProblem = { ...threeQuarters, answer: { kind: 'frac', value: frac(35, 6) } }
    expect(check(p, '5 5/6')).toBe(false)
    expect(check({ ...p, answer: { kind: 'frac', value: frac(11, 6) } }, '1 1/6')).toBe(false)
    for (const resp of ['5 5/6', '5 10/12', '4 11/6']) expect(formToFix(p, resp), resp).toBe('improper')
    for (const resp of ['5 1/6', '6 5/6', '5 5']) expect(formToFix(p, resp), resp).toBeNull()
    expect(formToFix({ ...p, answer: { kind: 'frac', value: frac(-35, 6) } }, '−5 5/6')).toBe('improper')
  })

  it('has no form to fix on an item answered with a number', () => {
    const p: ServedProblem = { ...threeQuarters, answer: { kind: 'num', value: { n: 75n, s: 2 }, places: 2 } }
    expect(formToFix(p, '0.750')).toBeNull()
    expect(check(p, '0.75')).toBe(true)
    expect(check(p, '3/4')).toBe(false)
  })

  it('points at the flip when a division was done without it', () => {
    const t = byId.get('mm.c14')!, p = makeItem(t, 1, 1), [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => Number(p.params[k]))
    expect(misstepOf(p, t.steps(p), `${a * c}/${b * d}`)).toEqual({ step: 0, kind: 'skipped' })
    expect(misstepOf(p, t.steps(p), '999999')).toBeNull()
  })
})

/** A log with every trick known but one, which has been checked and missed: today's session opens with its lesson. */
function allBut(tech: string): Stored[] {
  let n = 0
  const ev = (e: NewEv) => ({ ...e, t: T0 - DAY + n * 1000, id: eventId('wseeds', n++) }) as Stored
  return [
    ev({ k: 'st', key: 'ftc', val: false }),
    ev({ k: 'st', key: 'math', val: false }),
    ev({ k: 'st', key: 'english', val: false }),
    ev({ k: 'at', skill: tech, gen: `${tech}@1`, seed: 1, tier: 2, prompt: 'x', ans: '1/2', resp: '1/3', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' }),
    ...ORDER.filter((id) => id !== tech).map((id) => ev({ k: 'mk', skill: id, mark: 'placed' })),
  ]
}

const backup = (events: Stored[]) =>
  new Response(new Blob([JSON.stringify({ format: BACKUP_FORMAT, version: 1, events })]).stream().pipeThrough(new CompressionStream('gzip'))).blob()

const open = async (idb: IDBFactory) => EventStore.open({ local: await openLocal('t', idb), sch, graph: GRAPH, random: () => 0.5, now: () => T0 })

describe('a lesson answered in fractions', () => {
  it('stores each answer as typed, and it comes back the same from a backup and after a restart mid-item', async () => {
    const store = await open(new IDBFactory())
    await store.importBackup(await backup(allBut('mm.c9')))
    const { run } = await openSession(store, sch, 'pad', () => T0)
    let v: View = run.current()
    expect(v.type === 'explain' && v.served.slot.tech).toBe('mm.c9')
    const typed: string[] = []
    for (let i = 0; i < 4; i++) {
      v = await run.next()
      if (v.type !== 'item') throw new Error(`expected an item, got ${v.type}`)
      const p = v.served.problem
      expect(p.answer.kind).toBe('frac')
      if (i === 2) {
        // iOS closes the app with the item on screen: the same item, its exact answer included, is there again.
        const again = await openSession(store, sch, 'pad', () => T0)
        expect(again.resumed).toBe(true)
        expect(again.view).toEqual(v)
      }
      const resp = i === 1 ? '98/99' : answerText(p)
      typed.push(resp)
      const fb = await run.answer(resp, 3000, { visible: true, inp: 'pad' })
      expect(fb.ok).toBe(i !== 1)
      expect(fb.answer).toMatch(/^\d+\/\d+$/)
      expect(stepsOf(v.served).at(-1)!.text).toContain(fb.answer)
    }
    const answers = (evs: Stored[]) => evs.filter((e): e is Stored & AttemptEv => e.k === 'at' && e.t >= T0).sort((a, b) => a.t - b.t).map((e) => [e.prompt, e.ans, e.resp, e.ok])
    const exported = JSON.parse(await new Response((await store.exportBackup()).stream().pipeThrough(new DecompressionStream('gzip'))).text()) as { events: Stored[] }
    expect(answers(exported.events).map(([, , resp]) => resp)).toEqual(typed)
    const other = await open(new IDBFactory())
    await other.importBackup(await store.exportBackup())
    expect(answers(await other.events(exported.events.map((e) => e.id)))).toEqual(answers(exported.events))
    expect(other.derived.skills['mm.c9']).toEqual(store.derived.skills['mm.c9'])
  })
})
