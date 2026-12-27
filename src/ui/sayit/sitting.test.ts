import { describe, expect, it } from 'vitest'
import type { Recorder, Take } from '../../app/recorder.ts'
import { DILO } from '../../gen/sayit/es.ts'
import type { Item } from '../../gen/sayit/kit.ts'
import type { Rate } from '../../subjects/sayit/catalog.ts'
import { SayItSitting } from './sitting.ts'

const take = (ms: number): Take => ({ bytes: new ArrayBuffer(4), type: 'audio/mp4', ms, why: 'pressed', levels: [], silent: false })
function device(items: readonly Item[]) {
  const x = { left: 0, rated: [] as [string, Rate][] }, rec: { onTake: (t: Take) => void; leave: () => void } = { onTake: () => undefined, leave: () => { x.left++ } }
  return { x, rec, sit: new SayItSitting(items, rec as unknown as Recorder, (i, r) => { x.rated.push([i.id, r]) }) }
}
const [a, b] = DILO.of.back, goal = DILO.of.goal.find((x) => x.turns.length === 3)!

describe('a sitting', () => {
  it('hears a line, takes a take, and goes on once it’s rated, with nothing of the last one left', () => {
    const { x, rec, sit } = device([a, b])
    expect(sit.item).toBe(a); expect(sit.look).toMatchObject({ stage: 'say', heard: false })
    sit.hear(); sit.show('words'); rec.onTake(take(900))
    expect(sit.look).toMatchObject({ stage: 'look', heard: true, words: true, taped: true }); expect(sit.look.take!.ms).toBe(900)
    sit.rate('got')
    expect(x.rated).toEqual([[a.id, 'got']]); expect(sit.item).toBe(b); expect(sit.look).toMatchObject({ at: 1, stage: 'say', heard: false, words: false, take: null, over: false })
    sit.said(); expect(sit.look).toMatchObject({ stage: 'look', take: null }); sit.rate('missed')
    expect(sit.look).toMatchObject({ over: true, missed: 1, taped: true, take: null }); expect(x.rated).toHaveLength(2)
    // A second press as the end comes up isn't another answer.
    sit.rate('missed'); expect(x.rated).toHaveLength(2); expect(sit.item).toBe(b)
  })
  it('said again, the take before is gone, and only the last is here', () => {
    const { rec, sit } = device([a])
    rec.onTake(take(1)); sit.again(); expect(sit.look).toMatchObject({ stage: 'say', take: null, tries: 1 })
    rec.onTake(take(2)); expect(sit.look.take!.ms).toBe(2); expect(JSON.stringify(sit.look)).not.toContain('"ms":1,')
  })
  it('goes through a goal’s turns, and asks how it went once, at its end', () => {
    const { x, rec, sit } = device([goal, a])
    for (const i of [0, 1]) {
      expect(sit.now).toBe(goal.turns[i]); expect(sit.last).toBe(false); sit.next(); expect(sit.look.turn).toBe(i)
      sit.show('hint'); rec.onTake(take(5)); sit.rate('got'); expect(x.rated).toEqual([]); sit.next(); expect(sit.look).toMatchObject({ turn: i + 1, stage: 'say', hint: false, take: null })
    }
    expect(sit.last).toBe(true); sit.said(); sit.next(); expect(sit.look.turn).toBe(2); sit.rate('close')
    expect(x.rated).toEqual([[goal.id, 'close']]); expect(sit.look).toMatchObject({ at: 1, turn: 0, missed: 0 })
  })
  it('said without a recording, the recorder forgets what was wrong, so the next one doesn’t say it again', () => { const { x, sit } = device([a, b]); sit.said(); expect(x.left).toBe(1); sit.said(); expect(x.left).toBe(1) })
  it('can’t be rated before it’s said', () => { const { x, sit } = device([a]); sit.rate('got'); expect(x.rated).toEqual([]); expect(sit.look.at).toBe(0) })
  it('leaving ends the take and lets go of the last', () => { const { x, rec, sit } = device([a]); rec.onTake(take(1)); sit.leave(); expect(x.left).toBe(1); expect(sit.look.take).toBeNull() })
})
