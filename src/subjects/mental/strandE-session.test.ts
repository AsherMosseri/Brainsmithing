// A range, a weekday and a length of time, from the lesson to the stored event and back.
import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import type { AttemptEv, NewEv, Stored } from '../../sync/events.ts'
import { eventId } from '../../sync/ids.ts'
import { openLocal } from '../../sync/local.ts'
import { BACKUP_FORMAT, EventStore } from '../../sync/store.ts'
import { openSession } from '../../ui/session.ts'
import { answerText, check } from '../items.ts'
import { GRAPH, ORDER } from './catalog.ts'
import type { View } from './runner.ts'
import '../../gen/mental/load-now.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
const T0 = new Date(2027, 0, 4, 17).getTime(), DAY = 86_400_000
function allBut(tech: string): Stored[] {
  let n = 0
  const ev = (e: NewEv) => ({ ...e, t: T0 - DAY + n * 1000, id: eventId('wseeds', n++) }) as Stored
  return [
    ...['ftc', 'math', 'english'].map((key) => ev({ k: 'st', key, val: false })),
    ev({ k: 'at', skill: tech, gen: `${tech}@1`, seed: 1, tier: 2, prompt: 'x', ans: '1', resp: '2', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' }),
    ...ORDER.filter((id) => id !== tech).map((id) => ev({ k: 'mk', skill: id, mark: 'placed' })),
  ]
}
const backup = (events: Stored[]) => new Response(new Blob([JSON.stringify({ format: BACKUP_FORMAT, version: 1, events })]).stream().pipeThrough(new CompressionStream('gzip'))).blob()
const open = async (idb: IDBFactory) => EventStore.open({ local: await openLocal('t', idb), sch, graph: GRAPH, random: () => 0.5, now: () => T0 })

describe('lessons answered with the new kinds', () => {
  for (const [tech, kind, wrong] of [['mm.e1', 'near', '7'], ['mm.e12', 'day', null], ['mm.e11', 'span', '0:01']] as const) {
    it(`${tech}: stored as typed, resumed the same, and back from a backup`, async () => {
      const store = await open(new IDBFactory())
      await store.importBackup(await backup(allBut(tech)))
      const { run } = await openSession(store, sch, 'pad', () => T0)
      let v: View = run.current()
      expect(v.type === 'explain' && v.served.slot.tech).toBe(tech)
      const typed: string[] = []
      for (let i = 0; i < 4; i++) {
        v = await run.next()
        if (v.type !== 'item') throw new Error(`expected an item, got ${v.type}`)
        const p = v.served.problem
        expect(p.answer.kind).toBe(kind)
        if (i === 2) { const again = await openSession(store, sch, 'pad', () => T0); expect(again.view).toEqual(v) }
        const resp = i === 1 ? wrong ?? (answerText(p) === 'Monday' ? 'Tuesday' : 'Monday') : answerText(p)
        typed.push(resp)
        const fb = await run.answer(resp, 3000, { visible: true, inp: 'pad' })
        expect(fb.ok).toBe(i !== 1)
        expect(check(p, resp)).toBe(i !== 1)
      }
      const at = (evs: Stored[]) => evs.filter((e): e is Stored & AttemptEv => e.k === 'at' && e.t >= T0).sort((a, b) => a.t - b.t).map((e) => [e.prompt, e.ans, e.resp, e.ok])
      const out = JSON.parse(await new Response((await store.exportBackup()).stream().pipeThrough(new DecompressionStream('gzip'))).text()) as { events: Stored[] }
      expect(at(out.events).map((x) => x[2])).toEqual(typed)
      const other = await open(new IDBFactory())
      await other.importBackup(await store.exportBackup())
      expect(other.derived.skills[tech]).toEqual(store.derived.skills[tech])
    })
  }
})
