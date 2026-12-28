// The screens of "Say it", drawn for every line. No browser: what can be read
// off the markup, and a whole sitting with the real recorder over a made-up
// microphone, where the voice has to be quiet before the microphone is asked for.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { Recorder, type Gear, type RecState, type Take, type Trouble } from '../../app/recorder.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { DILO } from '../../gen/sayit/es.ts'
import { DICO } from '../../gen/sayit/it.ts'
import { hasCapitals, KINDS, type Bank, type Item } from '../../gen/sayit/kit.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { troubleSays } from '../aloud/words.ts'
import { Ctx } from '../ctx.tsx'
import ItalianPage from '../italian/Italian.tsx'
import SpanishPage from '../spanish/Spanish.tsx'
import SayItalian from './Italian.tsx'
import { End, Page } from './Page.tsx'
import { LookView, SayView, Sitting } from './Say.tsx'
import { SayItSitting, type Look } from './sitting.ts'
import SaySpanish from './Spanish.tsx'
import { CAPITALS, JUDGE, NAMES, NO_SOUND, PRIVATE } from './words.ts'

/** What the screens ask React to do after drawing. Nothing does it here, unless a test runs one itself. */
const effects: { fn: () => unknown; deps?: readonly unknown[]; layout: boolean }[] = []
vi.mock('react', async (load) => ({
  ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read(),
  useEffect: (fn: () => unknown, deps?: readonly unknown[]) => { effects.push({ fn, deps, layout: false }) }, useLayoutEffect: (fn: () => unknown, deps?: readonly unknown[]) => { effects.push({ fn, deps, layout: true }) },
}))
let offered = true
vi.mock('../../games/catalog.ts', async (load) => ({ ...await load<typeof import('../../games/catalog.ts')>(), gamesOffered: () => offered }))

let store: EventStore
beforeAll(async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false })); vi.stubGlobal('navigator', { vendor: '' })
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
})
beforeEach(() => { offered = true; effects.length = 0 })
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'say-spanish', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,?!…])/g, '$1')
const button = (html: string, name: string) => [...html.matchAll(/<button[^>]*>.*?<\/button>/g)].map((m) => m[0]).find((b) => plain(b).trim().startsWith(name))
const spoken = (html: string) => [...html.matchAll(/<(\w+)[^>]*role="(?:status|alert)"[^>]*>(.*?)<\/\1>/g)].map((m) => plain(m[2]).trim()).filter(Boolean)
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1); levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/g)) expect(plain(b).trim(), `${where}: ${b}`).not.toBe('')
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, id] of html.matchAll(/aria-labelledby="([^"]+)"/g)) expect(ids, where).toContain(id)
  expect(html, where).not.toContain('`')
}
/** What the page itself says, without the lines and the errands' names: "Too bad!" is what a friend would say. */
const own = (html: string) => plain(html.replace(/<p class="hr-means">.*?<\/p>|<div class="sy-where">.*?<\/div>/g, ''))
const CALM = /\bpoints\b|streak|level|great job|well done|awesome|\bAI\b|—|\bbad\b|\bshould\b|\bwrong\b|percent|out of \d/i

const IDLE: RecState = { at: 'idle' }, LOOK: Look = { at: 0, turn: 0, stage: 'say', tries: 0, heard: false, words: false, hint: false, take: null, taped: false, missed: 0, over: false }
const take = (x: Partial<Take> = {}): Take => ({ bytes: new ArrayBuffer(4), type: 'audio/mp4', ms: 2400, why: 'pressed', levels: [], silent: false, ...x })
const VOICE = { there: true, failed: false, play: nothing }
type SayProps = Parameters<typeof SayView>[0]
type LookProps = Parameters<typeof LookView>[0]
const say = (b: Bank, item: Item, look: Partial<Look> = {}, x: Partial<SayProps> = {}) => draw(<SayView lang={b.lang} item={item} now={item.turns[look.turn ?? 0]} look={{ ...LOOK, ...look }} of={6} voice={VOICE} state={IDLE} able ms={0} homeScreen={false} onOut={nothing} onHeard={nothing} onShow={nothing} onTalk={nothing} onPress={nothing} onSaid={nothing} {...x} />)
const after = (b: Bank, item: Item, look: Partial<Look> = {}, x: Partial<LookProps> = {}) => draw(<LookView lang={b.lang} item={item} now={item.turns[look.turn ?? 0]} look={{ ...LOOK, stage: 'look', take: take(), ...look }} of={6} voice={VOICE} last={(look.turn ?? 0) === item.turns.length - 1} capitals={false} onOut={nothing} onHush={nothing} onAgain={nothing} onNext={nothing} onRate={nothing} {...x} />)
const every = [DILO, DICO].flatMap((b) => b.items.flatMap((x) => x.turns.map((now, turn) => ({ b, x, now, turn }))))
const [line] = DILO.of.back, [question] = DILO.of.answer, goal = DILO.of.goal.find((x) => x.turns[0].them === null)!

describe('before it’s said', () => {
  it('has something to hear and to record, and keeps the words, and what others say, until they’re asked for', () => {
    for (const { b, x, now, turn } of every) {
      const html = say(b, x, { turn }), text = plain(html), first = x.kind === 'back' ? now.models[0] : now.them
      sound(html, x.id); expect(button(html, 'Record'), x.id).toMatch(/class="primary"/); expect(button(html, 'I’ve said it, no recording')).toBeDefined(); expect(button(html, 'I can’t talk now')).toBeDefined()
      expect(Boolean(button(html, 'Hear it'))).toBe(first !== null); expect(Boolean(button(html, 'Show the words'))).toBe(first !== null); expect(button(html, 'Slower')).toBeUndefined()
      for (const l of [first, ...now.models]) if (l) { expect(text, x.id).not.toContain(l.say); expect(text, x.id).not.toContain(l.en) }
      if (x.kind === 'goal') { for (const s of [x.title, x.scene, now.ask]) expect(text).toContain(s); expect(text.includes('You speak first.')).toBe(first === null) }
      const shown = say(b, x, { turn, heard: true, words: true, hint: true })
      sound(shown, x.id); if (first) { expect(shown).toContain(`<p lang="${b.lang}" class="hr-line">`); expect(plain(shown)).toContain(first.en); expect(button(shown, 'Hear it again')).toBeDefined(); expect(button(shown, 'Slower')).toBeDefined() }
      for (const h of now.hint) expect(plain(shown), x.id).toContain(h)
      if (x.kind !== 'back') expect(plain(shown), x.id).not.toContain(now.models[0].en)
      for (const s of [html, shown]) expect(own(s)).not.toMatch(CALM)
    }
  })
  it('while it records, and while it asks, there’s nothing that makes a sound', () => {
    for (const at of [{ at: 'recording', since: 1, heard: true }, { at: 'asking' }, { at: 'stopping' }] as RecState[]) {
      const html = say(DILO, question, { heard: true, words: true }, { state: at })
      sound(html, at.at); for (const x of ['Hear it', 'Slower', 'I can’t talk now', 'Play']) expect(button(html, x), `${at.at}: ${x}`).toBeUndefined()
    }
    expect(spoken(say(DILO, line, {}, { state: { at: 'recording', since: 1, heard: true } }))).toEqual(['Recording.'])
  })
  it('with no voice it’s there to read, with nothing to hear', () => {
    for (const { b, x, now, turn } of every) {
      const voice = { ...VOICE, there: false }, first = x.kind === 'back' ? now.models[0] : now.them, html = say(b, x, { turn }, { voice }), then = after(b, x, { turn }, { voice })
      for (const h of [html, then]) { sound(h, x.id); expect(button(h, 'Hear it')).toBeUndefined(); expect(button(h, 'Slower')).toBeUndefined() }
      if (first) expect(plain(html)).toContain(first.en); if (x.kind === 'back') expect(plain(html)).toContain('Read it, then say it.')
    }
  })
  it('a voice that makes no sound says so, shows the words, and can be tried again', () => {
    const html = say(DILO, line, { heard: true }, { voice: { ...VOICE, failed: true } })
    expect(spoken(html)).toEqual([NO_SOUND]); expect(plain(html)).toContain(line.turns[0].models[0].say); expect(button(html, 'Hear it again')).toBeDefined()
  })
  it('the place where that’s said is there from the start, and empty, before and after', () => {
    for (const draw of [say, after]) {
      expect(draw(DILO, line).match(/<p role="status" class="visually-hidden"><\/p>/g), draw.name).not.toBeNull(); expect(plain(draw(DILO, line))).not.toContain(NO_SOUND)
      expect(draw(DILO, line, {}, { voice: { ...VOICE, failed: true } })).toContain(`<p role="status" class="hr-note">${NO_SOUND}</p>`)
      const places = (html: string) => [...html.matchAll(/role="status"/g)].length
      expect(places(draw(DILO, line))).toBe(places(draw(DILO, line, {}, { voice: { ...VOICE, failed: true } })))
    }
  })
  it('a voice that failed gets another try on the next line, and not only on the next page', () => {
    draw(<Sitting lang="es" items={DILO.of.goal.slice(0, 2)} there onRate={nothing} onTalk={nothing} onOut={nothing} onOver={nothing} />)
    // It runs as the item or the turn changes, and not when it goes from saying to looking.
    const clears = effects.filter((x) => !x.layout && x.deps?.length === 3 && x.deps[0] === 0 && x.deps[1] === 0 && typeof x.deps[2] === 'function')
    expect(clears).toHaveLength(1); expect(clears[0].fn()).toBe(clears[0].deps![2])
  })
  it.each(['refused', 'missing', 'busy', 'empty'] as Trouble[])('no microphone (%s): it says so, and goes on without', (what) => {
    const html = say(DILO, line, {}, { state: { at: 'trouble', what } })
    expect(spoken(html)).toEqual([troubleSays(what, false)]); expect(button(html, 'I’ve said it, no recording')).toBeDefined()
  })
  it('a browser that can’t record says so once, and the rest is there', () => {
    const html = say(DILO, line, {}, { able: false })
    expect(plain(html)).toContain('This browser can’t record.'); expect(button(html, 'Record')).toBeUndefined(); expect(button(html, 'I’ve said it')).toMatch(/class="primary"/)
    expect(plain(say(DILO, line, { at: 1 }, { able: false }))).not.toContain('This browser can’t record.')
  })
})

describe('after it', () => {
  it('has the take beside every way to say it, one thing to listen for, and at the end of an item how it went', () => {
    for (const { b, x, now, turn } of every) {
      const html = after(b, x, { turn }), text = plain(html), last = turn === x.turns.length - 1
      sound(html, x.id); expect(button(html, 'Play your recording')).toBeDefined(); expect(button(html, 'Delete')).toBeUndefined(); expect(button(html, 'Say it again')).toBeDefined()
      for (const m of now.models) { expect(text, x.id).toContain(m.en); expect(button(html, `Hear it : ${m.say}`), m.say).toBeDefined(); expect(button(html, `Slower : ${m.say}`)).toBeDefined() }
      expect(text.split('One thing to listen for'), x.id).toHaveLength(2); expect(html).toContain(`<span lang="${b.lang}" class="hr-in">`)
      for (const r of ['Got it', 'Close', 'Missed']) expect(Boolean(button(html, r)), x.id).toBe(last)
      expect(Boolean(button(html, 'Go on'))).toBe(!last); expect(own(html)).not.toMatch(CALM)
    }
  })
  it('says what the capitals are where they’re first seen, and nowhere else', () => {
    const drawn = DILO.of.back.find((x) => hasCapitals(x.turns[0].models[0]))!, spelled = DILO.of.back.find((x) => !hasCapitals(x.turns[0].models[0]))!
    expect(plain(after(DILO, drawn, {}, { capitals: true })).split(CAPITALS)).toHaveLength(2); expect(plain(after(DILO, drawn))).not.toContain(CAPITALS); expect(plain(after(DILO, spelled, {}, { capitals: true }))).not.toContain(CAPITALS)
  })
  it('has what they say back, where an errand needs it, only once your turn is over', () => {
    const with_ = every.filter(({ now }) => now.reply)
    expect(with_.length).toBeGreaterThan(0)
    for (const { b, x, now, turn } of with_) {
      const html = after(b, x, { turn }); sound(html, x.id); expect(plain(html)).toContain('Then they say'); expect(button(html, `Hear it : ${now.reply!.say}`)).toBeDefined()
      expect(plain(say(b, x, { turn, heard: true, words: true, hint: true }))).not.toContain(now.reply!.say)
    }
    expect(plain(after(DILO, line))).not.toContain('Then they say')
  })
  it('said without a recording, there’s nothing to play, and all the rest', () => {
    const html = after(DILO, line, { take: null })
    sound(html, 'said'); expect(button(html, 'Play')).toBeUndefined(); expect(plain(html)).not.toContain('No sound?'); expect(button(html, 'Got it')).toBeDefined(); expect(plain(html)).toContain('Now compare.')
  })
  it('says why a take stopped by itself, and that nothing reached the microphone', () => {
    expect(plain(after(DILO, line, { take: take({ why: 'hidden' }) }))).toContain('went out of sight'); expect(plain(after(DILO, line, { take: take({ silent: true }) }))).toContain('Almost nothing reached the microphone')
  })
})

describe('the page', () => {
  const page = (there = true, lang: Bank['lang'] = 'es') => draw(<Page lang={lang} there={there} onOpen={nothing} onTalk={nothing} onOut={nothing} />)
  it('says once who’s judging and where a recording goes, and offers three kinds', () => {
    for (const lang of ['es', 'it'] as const) {
      const html = page(true, lang), text = plain(html)
      sound(html, lang); expect(text.split(JUDGE)).toHaveLength(2); expect(text.split(PRIVATE)).toHaveLength(2)
      for (const k of KINDS) expect(button(html, NAMES[k])).not.toContain('aria-disabled')
      expect(button(html, 'I can’t talk now')).toBeDefined(); expect(html).not.toContain('<details')
    }
    // And nowhere else.
    for (const html of [say(DILO, line), after(DILO, line)]) { expect(plain(html)).not.toContain(JUDGE); expect(plain(html)).not.toContain('score') }
  })
  it('with no voice, says so in one line, with how to add one folded under it', () => {
    const html = page(false); sound(html, 'no voice'); expect(plain(html)).toContain('This device has no Spanish voice, so the lines are here to read. Add one'); expect(html).toMatch(/<details class="hr-voice"><summary>/)
  })
  it('left open into the evening, it’s done for today', async () => {
    await store.record({ k: 'ss', phase: 'start', len: 10 }); await store.record({ k: 'ss', phase: 'end', left: 0 })
    offered = false
    expect(plain(page())).toContain('It’s late enough that this is done for today.'); expect([...page().matchAll(/aria-disabled="true"/g)]).toHaveLength(3)
    // The listening page is shut by then too.
    expect(button(page(), 'I can’t talk now')).toBeUndefined()
    expect(button(draw(<End lang="es" missed={0} taped onMore={nothing} onPage={nothing} onHome={nothing} />), 'Another')).toBeUndefined()
  })
  it('ends without a count of what went well', () => {
    const end = (missed: number, taped: boolean) => draw(<End lang="it" missed={missed} taped={taped} onMore={nothing} onPage={nothing} onHome={nothing} />)
    sound(end(0, true), 'end'); expect(plain(end(0, false))).not.toMatch(/missed|recording|\d/); expect(plain(end(1, true))).toContain('The one you missed comes back another day.'); expect(plain(end(3, true))).toContain('The ones you missed come back another day.'); expect(plain(end(3, true))).not.toMatch(/\d|three/)
  })
  it('is a line under Practice on the Spanish and Italian pages, and draws there and by itself', () => {
    for (const [P, name] of [[SpanishPage, 'Say it in Spanish'], [ItalianPage, 'Say it in Italian']] as const) { const html = draw(<P />); expect(button(html, name)).toMatch(/class="linkish"/); expect(html.indexOf('Practice')).toBeLessThan(html.indexOf(name)) }
    for (const [P, name] of [[SaySpanish, 'Say it in Spanish'], [SayItalian, 'Say it in Italian']] as const) expect(draw(<P />)).toMatch(new RegExp(`<h1[^>]*>${name}`))
  })
})

describe('a double tap', () => {
  const props = { lang: 'es', item: goal, now: goal.turns[0], look: LOOK, of: 6, voice: VOICE, onOut: nothing } as const
  const saying = (look: Look) => SayView({ ...props, look, state: IDLE, able: true, ms: 0, homeScreen: false, onHeard: nothing, onShow: nothing, onTalk: nothing, onPress: nothing, onSaid: nothing })
  const looking = (look: Look) => LookView({ ...props, look, last: true, capitals: false, onHush: nothing, onAgain: nothing, onNext: nothing, onRate: nothing })
  const page = () => Page({ lang: 'es', there: true, onOpen: nothing, onTalk: nothing, onOut: nothing }), end = () => End({ lang: 'es', missed: 0, taped: false, onMore: nothing, onPage: nothing, onHome: nothing })
  /** Draws a screen, and hands back what it does once it has come up, and what it watches for changes. */
  function top(screen: () => ReactNode) {
    effects.length = 0
    draw(<Probe />)
    function Probe() { screen(); return null }
    return effects.filter((x) => x.layout && x.deps?.length === 1 && typeof x.deps[0] === 'string').at(-1)!
  }
  afterEach(() => { vi.restoreAllMocks() })
  it.each([['saying', () => saying(LOOK)], ['looking', () => looking({ ...LOOK, stage: 'look' })], ['the page, where Back lands on Back', page], ['the end', end]] as const)('%s: its second half does nothing, the press as well as the click, and the next tap works', (_, screen) => {
    // On the whole window, before anything in it: the half can land beside the column, where the press alone would take the focus.
    const heard = new Map<string, (e: MouseEvent) => void>()
    const listen = (t: string, fn: (e: MouseEvent) => void, early: boolean) => { if (early) heard.set(t, fn) }, leave = (t: string, fn: (e: MouseEvent) => void, early: boolean) => { if (early && heard.get(t) === fn) heard.delete(t) }
    const arrived = top(screen), now = vi.spyOn(performance, 'now'), at = (t: number, on: 'mousedown' | 'click', detail: number) => { now.mockReturnValue(t); let did = 0; heard.get(on)!({ detail, preventDefault: () => { did++ }, stopPropagation: () => { did++ } } as MouseEvent); return did }
    Object.assign(window, { addEventListener: listen, removeEventListener: leave })
    now.mockReturnValue(1000); const left = arrived.fn() as () => void
    for (const on of ['mousedown', 'click'] as const) { expect(at(1120, on, 1)).toBe(2); expect(at(1500, on, 2)).toBe(2); expect(at(1500, on, 1)).toBe(0) }
    // Enter on a button that has the focus.
    expect(at(1010, 'click', 0)).toBe(0)
    left(); expect(heard.size).toBe(0)
  })
  it('counts from whatever a tap changes: the item, the turn, the time through, and what’s been asked for', () => {
    const of = (x: Partial<Look>) => top(() => saying({ ...LOOK, ...x })).deps![0], all = [{}, { at: 1 }, { turn: 1 }, { tries: 1 }, { heard: true }, { words: true }, { hint: true }, { stage: 'look' as const }].map(of)
    expect(new Set(all).size).toBe(all.length); expect(of({ taped: true })).toBe(all[0])
  })
})

describe('a whole sitting, with a made-up microphone', () => {
  afterEach(() => { vi.useRealTimers() })
  const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve() }
  /** A browser with a microphone and a voice, and a list of what each did. */
  function browser() {
    const did: string[] = [], tracks: { on: boolean }[] = []
    const gear: Gear = {
      able: () => true,
      ask: async () => { did.push('ask'); const t = { on: true }; tracks.push(t); return { getTracks: () => [{ stop: () => { t.on = false }, addEventListener: nothing, removeEventListener: nothing }] } as unknown as MediaStream },
      recorder: () => { const r = { state: 'inactive', mimeType: 'audio/mp4', start: () => { r.state = 'recording'; r.onstart?.() }, stop: () => { r.state = 'inactive'; r.ondataavailable?.({ data: new Blob(['some sound']) }); r.onstop?.() } } as { state: string; mimeType: string; start: () => void; stop: () => void; onstart?: () => void; onstop?: () => void; ondataavailable?: (e: { data: Blob }) => void }; return r as unknown as MediaRecorder },
      ears: () => null, awake: async () => nothing, hush: () => { did.push('hush') }, hidden: () => false, onHidden: () => nothing, now: () => Date.now(),
    }
    return { did, tracks, gear }
  }
  it('asks for a microphone of its own each time, only when Record is pressed, once the voice is quiet, and gives it back', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] })
    const { did, tracks, gear } = browser(), items = DILO.of.back.slice(0, 3), rated: string[] = [], sit = new SayItSitting(items, new Recorder(gear), (x, r) => { rated.push(`${x.id} ${r}`) })
    sit.hear(); expect(did).toEqual([])
    for (const x of items) {
      expect(sit.item).toBe(x)
      sit.recorder.press(); await settle(); expect(sit.recorder.state.at).toBe('recording'); expect(tracks.at(-1)!.on).toBe(true)
      vi.advanceTimersByTime(1500); sit.recorder.press()
      vi.useRealTimers(); await vi.waitFor(() => expect(sit.look.stage).toBe('look')); vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] })
      expect(sit.look.take!.bytes.byteLength).toBe(10); expect(tracks.every((t) => !t.on)).toBe(true)
      sit.rate('got'); expect(sit.look.take).toBeNull()
    }
    expect(did).toEqual(['hush', 'ask', 'hush', 'ask', 'hush', 'ask']); expect(tracks).toHaveLength(3); expect(rated).toHaveLength(3); expect(sit.look.over).toBe(true)
  })
  it('left in the middle of a take, the microphone goes off and nothing’s handed over', async () => {
    const { tracks, gear } = browser(), sit = new SayItSitting([line], new Recorder(gear), nothing)
    sit.recorder.press(); await settle(); sit.leave(); await settle()
    expect(tracks[0].on).toBe(false); expect(sit.look).toMatchObject({ stage: 'say', take: null })
  })
})

it('has no way out, and nowhere to keep a recording: nothing here sends anything, turns speech into text, or opens a store', () => {
  const files = import.meta.glob<string>(['./*.{ts,tsx}', '../../subjects/sayit/*.ts', '../../gen/sayit/*.ts', '!../../**/*.test.*'], { query: '?raw', import: 'default', eager: true })
  expect(Object.keys(files).length).toBeGreaterThanOrEqual(10)
  for (const [name, text] of Object.entries(files)) expect(text, name).not.toMatch(/\bfetch\(|XMLHttp|sendBeacon|WebSocket|firebase|firestore|SpeechRecognition|indexedDB|localStorage|storage\(|takes\.ts|console\./i)
  // What's logged is a name and a mark.
  expect(files['../../subjects/sayit/catalog.ts']).toMatch(/\{ k: 'mk', skill: id, mark: /)
})
it('draws a goal that the learner starts', () => { const html = say(DILO, goal); expect(plain(html)).toContain('You speak first.'); expect(button(html, 'Hear it')).toBeUndefined() })
