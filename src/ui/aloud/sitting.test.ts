import { describe, expect, it } from 'vitest'
import type { Recorder, Take } from '../../app/recorder.ts'
import { sayTask } from '../../gen/aloud/bank.ts'
import type { KeptTake } from '../../sync/takes.ts'
import { SaySitting } from './sitting.ts'

const take = (ms: number): Take => ({ bytes: new ArrayBuffer(4), type: 'audio/mp4', ms, why: 'pressed', levels: [], silent: false })
/** A store that remembers what it was asked, and can be told to be full, or slow. */
function device(id = 'say.shorter') {
  const x = { log: [] as string[], full: false, left: 0, wait: Promise.resolve() }
  const store = {
    add: async (a: Omit<KeptTake, 'id'>, bytes: ArrayBuffer, spare?: string) => { await x.wait; if (x.full || !bytes.byteLength) throw new Error('full'); x.log.push(`add ${a.ms}${spare ? `, spare ${spare}` : ''}`); return { ...a, id: `id${a.ms}` } },
    remove: async (y: string) => { x.log.push(`remove ${y}`) },
  }
  const rec: { onTake: (t: Take) => void; leave: () => void } = { onTake: () => undefined, leave: () => { x.left++ } }
  return { x, rec, sit: new SaySitting(sayTask(id)!, rec as unknown as Recorder, Promise.resolve(store), () => 1) }
}
const shown = ({ sit: { look } }: ReturnType<typeof device>) => [look.first?.take.ms ?? null, look.last?.take.ms ?? null]

describe('a sitting', () => {
  it('holds the first take beside the last, and spares the first on the device', async () => {
    const d = device()
    for (const ms of [1, 2, 3]) { d.rec.onTake(take(ms)); expect(d.sit.look.stage).toBe('check'); d.sit.again() }
    await d.sit.settled()
    expect(shown(d)).toEqual([1, 3]); expect(d.sit.look.tries).toBe(3)
    expect(d.x.log).toEqual(['add 1', 'add 2, spare id1', 'add 3, spare id1'])
    expect(d.sit.look.first).toMatchObject({ id: 'id1', kept: true })
  })
  it('goes through a task’s turns, and the first of all is still the first', () => {
    const d = device()
    d.rec.onTake(take(60)); d.sit.next(); expect(d.sit.look).toMatchObject({ stage: 'say', turn: 1, tries: 0 })
    d.rec.onTake(take(45)); d.sit.next(); d.rec.onTake(take(30))
    expect(d.sit.look).toMatchObject({ turn: 2, first: { turn: 0 }, last: { turn: 2 } })
  })
  it('works with nothing recorded, and doesn’t offer an older take as this one', () => {
    const d = device()
    d.sit.said(); expect(d.sit.look).toMatchObject({ stage: 'check', taped: false, tries: 1 }); expect(shown(d)).toEqual([null, null])
    d.sit.again(); d.rec.onTake(take(5)); expect(d.sit.look.taped).toBe(true)
    d.sit.again(); d.sit.said(); expect(d.sit.look).toMatchObject({ taped: false, tries: 3 }); expect(shown(d)).toEqual([5, 5])
  })
  it('deletes one from the screen and the device, and the other takes its place', async () => {
    const d = device()
    d.rec.onTake(take(1)); d.sit.again(); d.rec.onTake(take(2)); await d.sit.settled()
    d.sit.drop(d.sit.look.first!.n); await d.sit.settled()
    expect(shown(d)).toEqual([2, 2]); expect(d.x.log.at(-1)).toBe('remove id1'); expect(d.sit.look.deleted).toBe(true)
    d.sit.again(); expect(d.sit.look.deleted).toBe(false)
    d.rec.onTake(take(3)); await d.sit.settled()
    expect(d.x.log.at(-1)).toBe('add 3, spare id2'); expect(shown(d)).toEqual([2, 3])
    d.sit.drop(d.sit.look.last!.n); d.sit.drop(d.sit.look.last!.n); await d.sit.settled()
    expect(shown(d)).toEqual([null, null]); expect(d.x.log.slice(-2)).toEqual(['remove id3', 'remove id2'])
    // Nothing left to delete is nothing to do.
    d.sit.drop(99); await d.sit.settled()
  })
  it('deleted while it’s still being kept, it doesn’t stay behind', async () => {
    const d = device()
    let go = () => undefined as void
    d.x.wait = new Promise((r) => { go = r })
    d.rec.onTake(take(1)); await Promise.resolve(); await Promise.resolve(); await Promise.resolve()
    d.sit.drop(1); go(); await d.sit.settled()
    expect(d.x.log).toEqual(['add 1', 'remove id1'])
    // Deleted before that even began, it was never written.
    d.sit.again(); d.rec.onTake(take(2)); d.sit.drop(2); await d.sit.settled()
    expect(d.x.log).toHaveLength(2)
  })
  it('with no room, or nowhere to keep it, the take is still here and says so', async () => {
    const d = device()
    d.x.full = true
    d.rec.onTake(take(1)); await d.sit.settled()
    expect(d.sit.look.last).toMatchObject({ kept: false }); expect(d.sit.look.last!.id).toBeUndefined()
    d.x.full = false
    d.sit.again(); d.rec.onTake(take(2)); await d.sit.settled()
    expect(d.sit.look).toMatchObject({ first: { kept: false }, last: { kept: true } })
    const none = new SaySitting(sayTask('say.goat')!, d.rec as unknown as Recorder, Promise.resolve(null))
    d.rec.onTake(take(3)); await none.settled()
    expect(none.look.last).toMatchObject({ kept: false })
  })
  it('leaving ends the take', () => { const d = device(); d.sit.leave(); expect(d.x.left).toBe(1) })
})
