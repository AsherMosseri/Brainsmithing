// Out loud's screens, drawn for every task. No browser: what can be read off the
// markup, which is the words, the names, what's announced and what's switched on.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { paragraphs } from '../format.ts'
import type { RecState, Take, Trouble, Why } from '../../app/recorder.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { SAY_TASKS, SAY_UNITS, sayTask, unitOf } from '../../gen/aloud/bank.ts'
import { LESSONS, lengthOf, timesOf, type SayTask } from '../../gen/aloud/kit.ts'
import { nextSay, saidEvent } from '../../subjects/aloud/catalog.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { TakeStore } from '../../sync/takes.ts'
import { Ctx } from '../ctx.tsx'
import { End, Page, Recordings } from './Aloud.tsx'
import { Check, Say, SayView } from './Say.tsx'
import type { Look, Mine } from './sitting.ts'
import { clock, lengthSays, NOT_KEPT, pauseSays, PRIVATE, reach, SILENT, STOPPED, troubleSays } from './words.ts'

// Drawn once, as things stand: a store is read, not watched.
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
let offered = true
vi.mock('../../games/catalog.ts', async (load) => ({ ...await load<typeof import('../../games/catalog.ts')>(), gamesOffered: () => offered }))

let store: EventStore, takes: TakeStore
beforeAll(async () => { vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false })) })
beforeEach(async () => {
  const idb = new IDBFactory()
  offered = true
  store = await EventStore.open({ local: await openLocal('a', idb), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
  takes = await TakeStore.open('b', idb)
})
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'aloud', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1')
const button = (html: string, name: string) => [...html.matchAll(/<button[^>]*>.*?<\/button>/g)].map((m) => m[0]).find((b) => plain(b).trim().startsWith(name))
/** What's in the page's live regions. */
const spoken = (html: string) => [...html.matchAll(/<(\w+)[^>]*role="(?:status|alert)"[^>]*>(.*?)<\/\1>/g)].map((m) => plain(m[2]).trim()).filter(Boolean)

/** One h1, headings that don't skip a level, every control with a name, and every id once. */
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/g)) expect(plain(b).trim(), `${where}: ${b}`).not.toBe('')
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, list] of html.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)) for (const id of list.split(' ')) expect(ids, where).toContain(id)
}
/** Nothing about points, clocks or grades, and none of the marks of a machine. */
const CALM = /\bscored?\b(?!, and you)|grade|points\b|streak|level|great job|well done|awesome|\bAI\b|—|!|\bum\b|words a minute|too long|too short|\bbad\b|\bshould\b/i

const IDLE: RecState = { at: 'idle' }
const say = (task: SayTask, x: Partial<Parameters<typeof SayView>[0]> = {}) => draw(<SayView task={task} turn={0} state={IDLE} able ms={0} dealt={null} homeScreen={false} onDeal={nothing} onPress={nothing} onSaid={nothing} onOut={nothing} {...x} />)
const take = (x: Partial<Take> = {}): Take => ({ bytes: new ArrayBuffer(4), type: 'audio/mp4', ms: 52_400, why: 'pressed', levels: [], silent: false, ...x })
const mine = (n: number, x: Partial<Take> = {}, y: Partial<Mine> = {}): Mine => ({ n, turn: 0, take: take(x), kept: true, id: `${n}`, ...y })
const check = (task: SayTask, x: Partial<Look> = {}) => draw(<Check task={task} look={{ stage: 'check', turn: task.turns.length - 1, tries: 1, taped: true, first: mine(1), last: mine(1), deleted: false, ...x }} onDelete={nothing} onAgain={nothing} onNext={nothing} onDone={nothing} onOut={nothing} />)
const goat = sayTask('say.goat')!, shorter = sayTask('say.shorter')!

describe('before a take', () => {
  it('shows the whole task, its one idea and the lesson it’s from, and how long as a guide', () => {
    for (const t of SAY_TASKS) t.turns.forEach((turn, i) => {
      const html = say(t, { turn: i }), text = plain(html)
      sound(html, t.id)
      for (const x of [t.title, ...t.ask.flatMap(paragraphs).map((x) => x.replace(/^- /, '')), ...(t.show ? [t.show.title, ...t.show.of] : []), t.tip, LESSONS[t.lesson], `About ${lengthOf(turn.secs)}. That’s a guide`, ...(turn.name ? [`${i + 1} of ${t.turns.length}: ${turn.name}`] : [])]) expect(text, `${t.id}: ${x}`).toContain(x)
      // The questions come after, and so does everything about recordings but the button.
      expect(text, t.id).not.toContain(t.checks[0]); expect(text).not.toContain('Tick what’s there')
      expect(button(html, 'Record')).toMatch(/class="primary"/); expect(button(html, 'I’ve said it, no recording')).toBeDefined()
      expect(spoken(html)).toEqual([])
    })
  })
  it('hands over a question only when it’s asked for one, and reads it out', () => {
    const t = sayTask('say.surprise')!
    let html = say(t)
    for (const q of t.deal!) expect(plain(html)).not.toContain(q)
    expect(button(html, 'Get a question')).toBeDefined()
    html = say(t, { dealt: 3 })
    expect(spoken(html)).toEqual([t.deal![3]]); expect(button(html, 'Get another')).toBeDefined()
    // It stays put while it's being answered.
    html = say(t, { dealt: 3, state: { at: 'recording', since: 1, heard: true } })
    expect(plain(html)).toContain(t.deal![3]); expect(button(html, 'Get another')).toBeUndefined()
  })
  it('a browser that can’t record says so, and offers the rest', () => {
    const html = say(goat, { able: false })
    sound(html, 'cannot'); expect(plain(html)).toContain('This browser can’t record. It works without a recording, too.')
    expect(button(html, 'Record')).toBeUndefined(); expect(button(html, 'I’ve said it')).toMatch(/class="primary"/)
  })
  it('draws the real one, which asks for nothing by itself', () => {
    const ask = vi.fn()
    vi.stubGlobal('navigator', { vendor: 'Google Inc.', mediaDevices: { getUserMedia: ask } }); vi.stubGlobal('MediaRecorder', class { /* there */ })
    try { const html = draw(<Say task={goat} store={Promise.resolve(null)} onOut={nothing} onDone={nothing} />); expect(button(html, 'Record')).toBeDefined(); expect(ask).not.toHaveBeenCalled() } finally { vi.unstubAllGlobals(); vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false })) }
  })
})

describe('during one', () => {
  const on = (heard: boolean | null, ms = 12_300) => say(goat, { state: { at: 'recording', since: 1, heard }, ms })
  it('the one button says what it does, and can’t be pressed while it waits', () => {
    expect(button(say(goat, { state: { at: 'asking' } }), 'Waiting')).toContain('aria-disabled="true"')
    expect(button(on(true), 'Stop')).not.toContain('aria-disabled')
    expect(button(say(goat, { state: { at: 'stopping' } }), 'Stopping')).toContain('aria-disabled="true"')
    // Not `disabled`: that would drop the focus that's on it.
    expect(say(goat, { state: { at: 'asking' } })).not.toMatch(/ disabled/)
    for (const s of [on(true), say(goat, { state: { at: 'asking' } })]) expect(button(s, 'I’ve said it')).toBeUndefined()
  })
  it('the task stays on the page to talk from', () => { const html = on(true); sound(html, 'on'); for (const x of [...goat.show!.of, goat.tip]) expect(plain(html)).toContain(x) })
  it('the time shows and is never read out; that it’s recording is, once', () => {
    const html = on(true)
    expect(html).toMatch(/<p class="al-time" role="timer" aria-live="off">0:12<\/p>/); expect(spoken(html)).toEqual(['Recording.'])
    expect(spoken(on(true, 90_000))).toEqual(['Recording.'])
    expect(spoken(say(goat, { state: { at: 'asking' } }))).toEqual(['Waiting for the microphone.'])
  })
  it('says that it hears you in words as well as with a line, and in time that it doesn’t', () => {
    expect(plain(on(true))).toContain('It hears you'); expect(plain(on(false, 2000))).toContain('Listening')
    expect(on(true)).toMatch(/aria-hidden="true"><span class="al-line"><span><\/span><\/span><span>It hears you/)
    expect(spoken(on(false, 5000))).toEqual(['Nothing heard yet. Is the microphone covered, or muted?'])
    // Where it can't tell, it says nothing of it.
    const html = on(null, 9000)
    expect(html).not.toContain('al-line'); expect(spoken(html)).toEqual(['Recording.'])
  })
  it.each(['refused', 'missing', 'busy', 'empty'] as Trouble[])('no microphone (%s): one thing to do about it, read out, and the way on without', (what) => {
    const html = say(goat, { state: { at: 'trouble', what } })
    sound(html, what); expect(spoken(html)).toEqual([troubleSays(what, false)]); expect(spoken(html)[0]).toMatch(/It works without a recording, too\.$/)
    expect(button(html, 'Record')).not.toContain('aria-disabled'); expect(button(html, 'I’ve said it, no recording')).toBeDefined()
  })
  it('tells an app on a Home Screen what works there', () => {
    expect(troubleSays('refused', true)).toContain('close the app all the way and open it'); expect(troubleSays('refused', false)).toContain('this site’s settings in your browser')
  })
})

describe('after one', () => {
  it('for every task: what worked comes first, then what they’d get, and stopping is the first button', () => {
    for (const t of SAY_TASKS) {
      const html = check(t), text = plain(html)
      sound(html, t.id)
      expect(text.indexOf(unitOf(t).well), t.id).toBeGreaterThan(0); expect(text.indexOf(unitOf(t).well)).toBeLessThan(text.indexOf(t.checks[0]))
      for (const q of t.checks) expect(text, t.id).toContain(q)
      expect([...html.matchAll(/<input type="checkbox"\/>/g)]).toHaveLength(3)
      expect(button(html, 'Good enough, stop here')).toMatch(/class="primary"/); expect(button(html, 'Try it again')).toMatch(/class="secondary"/)
    }
  })
  it('one take: play it, how long it is, delete it. Two: the first beside this one', () => {
    let html = check(goat)
    expect(button(html, 'Play your recording')).toBeDefined(); expect(button(html, 'Delete your recording')).toBeDefined()
    expect(plain(html)).toContain('It’s 52 seconds long.'); expect(html).not.toContain('The first one')
    html = check(goat, { tries: 2, last: mine(2, { ms: 65_000 }) })
    sound(html, 'two')
    for (const x of ['Play the first one', 'Play this one', 'Delete the first one', 'Delete this one']) expect(button(html, x), x).toBeDefined()
    expect(plain(html)).toContain('This one is 1 minute 5 seconds long.')
  })
  it('between turns there’s the next one, or stopping here', () => {
    const html = check(shorter, { turn: 0 })
    sound(html, 'turn'); expect(button(html, 'Next: in 45 seconds')).toMatch(/class="primary"/); expect(button(html, 'Stop here instead')).toBeDefined()
    expect(plain(html)).toContain(unitOf(shorter).well); expect(html).not.toContain('checkbox')
    const over = check(shorter, { last: mine(3, {}, { turn: 2 }) })
    expect(plain(over)).toContain('The first one The whole story'); expect(plain(over)).toContain('This one In 30 seconds')
  })
  it('said without a recording: the same questions, and nothing to play', () => {
    for (const x of [{ first: null, last: null }, {}]) {
      const html = check(goat, { taped: false, ...x })
      sound(html, 'said'); expect(plain(html)).toContain('Look back at it'); expect(plain(html)).toContain(goat.checks[0]); expect(button(html, 'Play')).toBeUndefined(); expect(plain(html)).not.toContain('No sound?')
    }
  })
  it('says why it stopped by itself, that it wasn’t kept, and that nothing reached the microphone', () => {
    for (const why of ['hidden', 'cut', 'long', 'broke'] as Exclude<Why, 'pressed'>[]) expect(plain(check(goat, { last: mine(1, { why }) }))).toContain(STOPPED[why])
    expect(plain(check(goat, { last: mine(1, {}, { kept: false }) }))).toContain(NOT_KEPT); expect(plain(check(goat))).not.toContain(NOT_KEPT)
    expect(plain(check(goat, { last: mine(1, { silent: true }) }))).toContain(SILENT)
  })
  it('names the longest pause only where it can be told', () => {
    const levels = Array.from({ length: 200 }, (_, i) => ({ t: i * 50, v: i > 80 && i < 141 ? 0.001 : 0.1 }))
    expect(plain(check(goat, { last: mine(1, { levels }) }))).toContain('The longest pause was about 3 seconds, at 0:04. It feels longer to you than to them.')
    expect(plain(check(goat))).not.toContain('pause')
  })
  it('after three times through, says that’s plenty', () => {
    expect(plain(check(goat, { tries: 2 }))).not.toContain('plenty'); expect(plain(check(goat, { tries: 3 }))).toContain('That’s three times through, which is plenty. You can stop here.'); expect(plain(check(goat, { tries: 5 }))).toContain('That’s 5 times')
  })
  it('a deleted one is gone, and that’s read out', () => {
    const html = check(goat, { first: null, last: null, deleted: true })
    sound(html, 'gone'); expect(spoken(html)).toEqual(['That recording is deleted.']); expect(button(html, 'Play')).toBeUndefined()
  })
})

describe('the page', () => {
  it('has one to try, every task under its heading, folded, and one line on where recordings go', () => {
    const html = draw(<Page takes={takes} onOpen={nothing} />), text = plain(html), up = nextSay(store.derived)
    sound(html, 'page')
    expect(text).toContain(PRIVATE); expect(text).toContain(`Something to say ${up.title} ${timesOf(up)}.`)
    expect([...html.matchAll(/<details class="jv-unit">/g)]).toHaveLength(SAY_UNITS.length)
    for (const u of SAY_UNITS) for (const t of [u, ...u.tasks]) expect(text).toContain(t.title)
    expect(text).not.toContain('done'); expect(text).toContain('Nothing here. The newest six you make are kept on this device.'); expect(button(html, 'Delete')).toBeUndefined()
  })
  it('says which have been done, and offers another', async () => {
    const was = nextSay(store.derived)
    await store.record(saidEvent(store.derived, was.id))
    const html = draw(<Page takes={null} onOpen={nothing} />)
    expect(plain(html)).toContain(`${was.title} ${timesOf(was)}. done`); expect(plain(html)).toContain(`Something to say ${nextSay(store.derived).title}`); expect(nextSay(store.derived)).not.toBe(was)
    // With nowhere to keep them, nothing is said of recordings kept.
    expect(plain(html)).not.toContain('Your recordings')
  })
  it('left open into the evening, it’s done for today, and the recordings can still be deleted', async () => {
    await store.record({ k: 'ss', phase: 'start', len: 10 }); await store.record({ k: 'ss', phase: 'end', left: 0 })
    await takes.add({ task: 'say.goat', title: 'The goat', t: 1, ms: 5000, type: 'audio/mp4' }, new ArrayBuffer(4))
    offered = false
    const html = draw(<Page takes={takes} onOpen={nothing} />)
    expect(plain(html)).toContain('It’s late enough that this is done for today.'); expect([...html.matchAll(/aria-disabled="true"/g)]).toHaveLength(SAY_TASKS.length + 1)
    expect(button(html, 'Delete recording 1')).not.toContain('disabled'); expect(button(html, 'Delete all recordings')).toBeDefined()
  })
  it('lists the recordings by name, each with its own way out, and all of them together', async () => {
    const at = new Date(2026, 11, 27, 16, 5).getTime()
    await takes.add({ task: 'say.goat', title: 'An older name', t: at, ms: 52_000, type: 'audio/mp4' }, new ArrayBuffer(4))
    await takes.add({ task: 'say.long-gone', title: 'One we took out', t: at + 1, ms: 5000, type: 'audio/mp4' }, new ArrayBuffer(4))
    const html = draw(<Recordings store={takes} />), text = plain(html)
    expect(text).toMatch(/Your recordings The newest six are kept/); expect(text).toMatch(/One we took out.*The goat at the concert Dec 27, 4:05.PM\. 52 seconds\./)
    for (const x of ['Play recording 1, One we took out', 'Delete recording 2, The goat at the concert', 'Delete all recordings']) expect(button(html, x), x).toBeDefined()
    expect(text).toContain('No sound? Turn the volume up')
  })
  it('ends with a way home, and what’s kept', () => {
    for (const [recorded, told] of [[true, true], [false, true], [false, false]]) {
      const html = draw(<End task={goat} recorded={recorded} told={told} onPage={nothing} />), text = plain(html)
      sound(html, 'end'); expect(button(html, 'Back to today')).toMatch(/class="primary"/); expect(text.includes('Your recording is on')).toBe(recorded); expect(text.includes('is marked as done')).toBe(told)
    }
  })
})

it('is calm on every screen: no score, no clock to beat, nothing that calls a take bad', async () => {
  const pages = [draw(<Page takes={takes} onOpen={nothing} />), draw(<End task={goat} recorded told onPage={nothing} />), say(goat), say(goat, { state: { at: 'recording', since: 1, heard: true }, ms: 170_000 }), check(goat, { tries: 4, last: mine(2, { why: 'long', silent: true }, { kept: false }) }), check(shorter, { turn: 0 })]
  for (const html of pages) expect(plain(html).replaceAll('Nothing is scored', '')).not.toMatch(CALM)
  for (const what of ['refused', 'missing', 'busy', 'empty', 'cannot'] as Trouble[]) for (const home of [true, false]) expect(troubleSays(what, home)).not.toMatch(CALM)
})
it('says lengths as the clock does', () => {
  expect([0, 999, 52_999, 60_000, 65_000, 121_000, 180_000].map(clock)).toEqual(['0:00', '0:00', '0:52', '1:00', '1:05', '2:01', '3:00'])
  expect([999, 1000, 52_999, 60_000, 121_000, 180_000].map(lengthSays)).toEqual(['1 second', '1 second', '52 seconds', '1 minute', '2 minutes 1 second', '3 minutes'])
  expect(pauseSays({ ms: 1600, at: 41_000 })).toBe('The longest pause was about 2 seconds, at 0:41. It feels longer to you than to them.')
  expect([0, 0.003, 0.05, 0.9].map((v) => Math.round(reach(v) * 100))).toEqual([2, 19, 68, 100])
})
