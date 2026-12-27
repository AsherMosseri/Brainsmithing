import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { GRAPH } from '../graph.ts'
import { gapDays } from '../mental/plan.ts'
import { sessionKey } from '../mental/runner.ts'
import { goOn } from '../../ui/lessons/next.ts'
import { ftcStats, hasFtc } from './stats.ts'
import { BLANK, cleanDebrief, debriefsOf, forEvidence, MAX_ANSWER, newId, PREFIX, QUESTIONS } from './debrief.ts'
import { cleanEntry, evidenceOf, MAX_TEXT, PREFIX as EVIDENCE } from './evidence.ts'
import { isTalked, TALK_LIST, talkedEvent } from './talks.ts'

const four = { day: '2030-01-05', meant: 'Three tips and a park', happened: 'Two tips, no park.', why: 'Nobody called it', change: 'I call it at the whistle' }

describe('after the match', () => {
  it('keeps what’s well formed, trimmed, and one answer is enough', () => {
    expect(cleanDebrief({ ...four, why: '  Nobody called it  ' })).toEqual(four)
    expect(cleanDebrief({ day: '2030-01-05', happened: 'We tipped twice.' })).toEqual({ day: '2030-01-05', ...BLANK, happened: 'We tipped twice.' })
    expect(cleanDebrief({ day: '2030-01-05', ...BLANK, meant: '   ' })).toBeNull()
    expect(cleanDebrief({ ...four, day: '2030-02-30' })).toBeNull()
    expect(cleanDebrief({ ...four, why: 'x'.repeat(MAX_ANSWER + 1) })).toBeNull()
    expect(cleanDebrief({ ...four, why: 5 })).toBeNull()
    expect(cleanDebrief(null)).toBeNull()
  })
  it('reads them from settings, newest day first, and apart from the evidence log', () => {
    const settings = {
      [`${PREFIX}a`]: { val: four, t: 5 }, [`${PREFIX}b`]: { val: { ...four, day: '2030-01-09' }, t: 1 }, [`${PREFIX}c`]: { val: { ...four, day: '2030-01-09' }, t: 9 },
      [`${PREFIX}d`]: { val: null, t: 12 }, [`${EVIDENCE}e`]: { val: { day: '2030-01-05', text: 'Ran a demo', awards: [] }, t: 2 }, 'ftc.team': { val: '900001', t: 3 },
    }
    expect(debriefsOf(settings).map((x) => x.id)).toEqual(['c', 'b', 'a'])
    expect(evidenceOf(settings).map((x) => x.id)).toEqual(['e'])
  })
  it('is copied as one evidence entry, with only what was answered', () => {
    expect(forEvidence(four)).toBe('Plan: Three tips and a park. What happened: Two tips, no park. Why: Nobody called it. Next time: I call it at the whistle.')
    expect(forEvidence({ ...BLANK, happened: 'We tipped twice!' })).toBe('What happened: We tipped twice!')
    expect(cleanEntry({ day: four.day, text: forEvidence(four), awards: [], proof: null })).not.toBeNull()
    // Four answers of about 25 words each still fit.
    const long = 'x'.repeat(135)
    expect(forEvidence({ meant: long, happened: long, why: long, change: long }).length).toBeLessThanOrEqual(MAX_TEXT)
    expect(QUESTIONS.map((q) => q.key)).toEqual(Object.keys(BLANK))
  })
})

describe('what the log hears', () => {
  let sch: Schedulers
  beforeAll(async () => { sch = await createSchedulers() })
  const T0 = new Date(2026, 11, 28, 17).getTime(), DAY = 86_400_000
  const world = async () => EventStore.open({ local: await openLocal('a', new IDBFactory()), sch, graph: GRAPH, random: rng('talk').next, now: () => T0 })

  it('a finished talk is a mark, and changes nothing else: a waiting session, the days away, a next lesson or FTC’s numbers', async () => {
    const store = await world(), before = store.derived, key = sessionKey(before), today = Math.floor(T0 / DAY) + 4, [{ id }] = TALK_LIST
    expect(isTalked(before, id)).toBe(false)
    expect(talkedEvent(before, id)).toEqual({ k: 'mk', skill: 'talk.wren', mark: 'placed' })
    await store.record(talkedEvent(before, id))
    expect(isTalked(store.derived, id)).toBe(true)
    expect(talkedEvent(store.derived, id)).toEqual({ k: 'mk', skill: 'talk.wren', mark: 'rebuilt' })
    await store.record(talkedEvent(store.derived, id))
    expect(sessionKey(store.derived)).toBe(key); expect(gapDays(store.derived, today)).toBe(gapDays(before, today))
    expect(store.derived.skills).toEqual({}); expect(store.derived.cards).toEqual({})
    expect(goOn(store.derived, today)).toBeNull()
    expect(hasFtc(store.derived)).toBe(hasFtc(before)); expect(ftcStats(store.derived, sch, new Date(T0))).toEqual(ftcStats(before, sch, new Date(T0)))
  })
  it('a match is a setting of its own, gone when it’s deleted, and a waiting session stays as it was', async () => {
    const store = await world(), key = sessionKey(store.derived), id = newId()
    await store.record({ k: 'st', key: PREFIX + id, val: four })
    expect(debriefsOf(store.derived.settings)).toMatchObject([{ ...four, id }])
    expect(sessionKey(store.derived)).toBe(key)
    await store.record({ k: 'st', key: PREFIX + id, val: null })
    expect(debriefsOf(store.derived.settings)).toEqual([])
  })
})
