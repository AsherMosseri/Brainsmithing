// Handwriting's screens, drawn in each of their states. No browser: what can be
// read off the markup, which is the words, the names, what's announced and
// what's switched on. The rules for the pen are tested in app/ink.test.ts.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { InkPad, type Dab } from '../../app/ink.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { COPIES, LETTERS, PAIRS, SENTENCES, SETS, SHEETS, ways, WORDS, type Letter } from '../../gen/hand/bank.ts'
import { trail } from '../../gen/hand/curve.ts'
import { write } from '../../gen/hand/write.ts'
import { doneEvent, nextLetter } from '../../subjects/hand/catalog.ts'
import { CLUMSY, L, model, written } from '../../subjects/hand/hands.ts'
import type { Good, Try } from '../../subjects/hand/judge.ts'
import type { LineGood, LineTry } from '../../subjects/hand/line.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { InkStore } from '../../sync/ink.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import Handwriting, { Mine, Page } from './Hand.tsx'
import { afterLetter, afterSheet, lookAt, lookOver, rowsFor, type Looked } from './look.ts'
import { Glyph, Large, Picture } from './Model.tsx'
import { baseOf, type Prefs } from './paper.ts'
import { PracticeView, type PenPrefs, type Stage } from './Practice.tsx'
import { CopyingView, FastView, ModelText, type Copy, type FastAt } from './Sheets.tsx'
import { BOTH, goodSays, letterCount, lineSays, NO_POINTER, pace, paceSays, PRIVATE, says, TABLET, trySays } from './words.ts'

// Drawn once, as things stand: a store is read, not watched.
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
let offered = true
vi.mock('../../games/catalog.ts', async (load) => ({ ...await load<typeof import('../../games/catalog.ts')>(), gamesOffered: () => offered }))

let store: EventStore, ink: InkStore
beforeEach(async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const idb = new IDBFactory()
  offered = true
  store = await EventStore.open({ local: await openLocal('a', idb), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
  ink = await InkStore.open('h', idb)
})
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'hand', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,:])/g, '$1')
const button = (html: string, name: string) => [...html.matchAll(/<button[^>]*>.*?<\/button>/g)].map((m) => m[0]).find((b) => plain(b).trim().startsWith(name) || b.includes(`aria-label="${name}`))
const spoken = (html: string) => [...html.matchAll(/<(\w+)[^>]*role="(?:status|alert)"[^>]*>(.*?)<\/\1>/g)].map((m) => plain(m[2]).trim()).filter(Boolean)
/** One h1, headings that don't skip a level, every control and picture with a name, and every id once. */
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/g)) expect(plain(b).trim() || /aria-label="[^"]+"/.exec(b)?.[0], `${where}: ${b.slice(0, 200)}`).toBeTruthy()
  for (const [b] of html.matchAll(/<(?:svg|canvas|div)\b[^>]*role="img"[^>]*>/g)) expect(b, where).toMatch(/aria-label="[^"]+"/)
  for (const [b] of html.matchAll(/<svg\b[^>]*>/g)) expect(b, where).toMatch(/role="img"|aria-hidden="true"/)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, list] of html.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)) for (const id of list.split(' ')) expect(ids, where).toContain(id)
}
/** No grades, no streak, nothing due, and none of the marks of a machine. */
const CALM = /\bscored?\b|\bgrade|points\b|streak|level|great job|well done|awesome|perfect|\bAI\b|—|!|\bbest\b|\bdue\b|\bout of\b|%|\bwrong\b|\bbad\b|messy|sloppy|\bshould\b/i

const PEN: PenPrefs = { size: 'big', pen: false, finger: false, onFinger: nothing, onPen: nothing }
const PREFS: Prefs = { hand: 'print', size: 'big', pen: false, finger: false, told: false }
const dabs = (lines: { x: number; y: number }[][], dx = 0): Dab[][] => lines.map((l) => l.map((p) => [p.x + dx, p.y, 0.5]))
const padOf = (lines: Dab[][] = []) => new InkPad({ strokes: lines })
const page = (x: Partial<Prefs> = {}, s: InkStore | null = ink) => draw(<Page prefs={{ ...PREFS, ...x }} ink={s} up={nextLetter(store.derived, x.hand ?? 'print')} onSet={nothing} onLetter={nothing} onSheet={nothing} onFast={nothing} />)
const practice = (letter: Letter, stage: Stage, x: { looked?: Looked | null; pad?: InkPad; pen?: Partial<PenPrefs>; plenty?: boolean; last?: Parameters<typeof PracticeView>[0]['last']; from?: Stage | null } = {}) =>
  draw(<PracticeView letter={letter} stage={stage} from={x.from} looked={x.looked ?? null} wide={null} pad={x.pad ?? padOf()} prefs={{ ...PEN, ...x.pen }} last={x.last ?? null} after={afterLetter(letter)} plenty={x.plenty ?? false} onWide={nothing} onStage={nothing} onLook={nothing} onNext={nothing} onOut={nothing} onForget={nothing} />)

describe('the page', () => {
  it('has one letter to open, every other under its fold, and one line on where writing goes', () => {
    for (const hand of ['print', 'cursive'] as const) {
      const html = page({ hand }), text = plain(html), mine = SETS.filter((s) => s.hand === hand)
      sound(html, hand)
      expect([...html.matchAll(/<details class="jv-unit">/g)]).toHaveLength(mine.length + (hand === 'cursive' ? 3 : 0))
      for (const s of mine) { expect(text).toContain(s.title); for (const g of s.groups) { expect(text).toContain(g.title); for (const l of g.of) expect(button(html, `${/[0-9]/.test(l.ch) ? l.ch : l.ch === l.ch.toLowerCase() ? `lowercase ${l.ch}, ${hand}` : `capital ${l.ch}, ${hand}`}`), l.id).toBeDefined() } }
      expect(text).toContain(PRIVATE); expect(button(html, 'Write it')).toMatch(/class="primary"/); expect(button(html, 'Copy some lines')).toBeDefined()
      expect(text.replace('Nothing is scored', '')).not.toMatch(CALM)
    }
    const text = plain(page({ hand: 'cursive' }))
    for (const s of [...PAIRS, ...WORDS, ...SENTENCES]) expect(text).toContain(s.text)
    expect(plain(page())).not.toContain('Joins'); expect(plain(page())).toContain('Start with this letter')
  })
  it('says once that a tablet is nicer, and what can be done without a pointer', () => {
    expect(plain(page())).toContain(TABLET); expect(plain(page({ told: true }))).not.toContain(TABLET)
    expect(page()).toMatch(/class="hw-keys[^"]*">Drawing here needs a pen, a finger or a mouse/); expect(plain(page())).toContain(NO_POINTER)
  })
  it('marks what’s been done, in words too, and offers another', async () => {
    const was = nextLetter(store.derived, 'print')
    await store.record(doneEvent(store.derived, was.id))
    const html = page()
    expect(html).toContain(`aria-label="lowercase ${was.ch}, print, done"`); expect([...html.matchAll(/, done"/g)]).toHaveLength(1); expect(nextLetter(store.derived, 'print')).not.toBe(was)
  })
  it('the choices are radios, one of each picked', () => {
    const html = page({ hand: 'cursive', size: 'small' })
    expect([...html.matchAll(/role="radio" aria-checked="true">([^<]+)</g)].map((m) => m[1])).toEqual(['Cursive', 'Small'])
    expect([...html.matchAll(/role="radiogroup" aria-label="[^"]+"/g)]).toHaveLength(2)
  })
  it('left open into the evening, it’s done for today, and what’s kept can still be deleted', async () => {
    await store.record({ k: 'ss', phase: 'start', len: 10 }); await store.record({ k: 'ss', phase: 'end', left: 0 })
    await ink.put({ id: 'hand.p.a', t: 1, wide: 500, strokes: [] })
    offered = false
    const html = page()
    expect(plain(html)).toContain('It’s late enough that this is done for today.')
    expect(html.match(/aria-disabled="true"/g)).toHaveLength(62 + 2); expect(button(html, 'Delete all your writing')).not.toContain('disabled')
  })
  it('what’s kept: how much, and all of it gone with one press and a yes; nothing kept, no button', async () => {
    expect(button(draw(<Mine store={ink} />), 'Delete')).toBeUndefined(); expect(plain(draw(<Mine store={null} />))).toContain(PRIVATE)
    for (const id of ['hand.p.a', 'hand.c.a']) await ink.put({ id, t: 1, wide: 500, strokes: [] })
    expect(plain(button(draw(<Mine store={ink} />), 'Delete')!)).toContain('(2 letters)')
    for (const id of ['fast.neat', 'fast.quick']) await ink.put({ id, t: 1, wide: 500, strokes: [], of: 'x' })
    expect(plain(button(draw(<Mine store={ink} />), 'Delete')!)).toContain('(2 letters and a fast copy)')
  })
  it('opens as it is, with nothing asked for', () => { vi.stubGlobal('indexedDB', new IDBFactory()); const html = draw(<Handwriting />); sound(html, 'first'); expect(plain(html)).toContain('Handwriting') })
})

describe('a letter', () => {
  it('watch: the picture with its numbers, its steps in words, and on to tracing it', () => {
    for (const l of LETTERS) {
      const html = practice(l, 'watch'), text = plain(html)
      sound(html, l.id); expect(text, l.id).toContain(l.steps); expect(html).toMatch(/role="img" aria-label="The (letter|numeral) [^"]+, with its strokes numbered"/)
      expect([...html.matchAll(/<text /g)], l.id).toHaveLength(ways(l)[0].strokes.length)
      expect(button(html, 'Trace it')).toMatch(/class="primary"/); expect(html).not.toContain('<canvas'); expect(text).not.toMatch(CALM)
    }
  })
  it('its strokes are drawn one after another, and with motion reduced they’re all there', () => {
    const html = practice(L('p.k'), 'watch'), delays = [...html.matchAll(/animation-delay:([\d.]+)s;animation-duration:([\d.]+)s/g)].map((m) => [Number(m[1]), Number(m[2])])
    expect(delays).toHaveLength(2); expect(delays[1][0]).toBeGreaterThan(delays[0][0] + delays[0][1])
    // Nothing in the markup hides a stroke: only the animation does, and that's off (base.css).
    expect(html).not.toMatch(/dashoffset|opacity|visibility/)
  })
  it('trace, copy, and from memory: paper with a name, undo and clear, and a way past', () => {
    for (const [stage, head, main] of [['trace', 'Trace it', 'Now copy it'], ['copy', 'Copy it', 'Write it first'], ['alone', 'From memory', 'Write it first']] as const) {
      const html = practice(L('c.a'), stage)
      sound(html, stage); expect(html).toMatch(new RegExp(`<h1[^>]*>${head}<span class="visually-hidden">: lowercase a, cursive`))
      expect(html).toMatch(/class="hw-paper"[^>]*aria-label="Paper [^"]*Drawing here needs a pen/); expect(html).toMatch(/<canvas aria-hidden="true"/)
      expect(button(html, main)).toMatch(/class="primary"/); for (const x of ['Undo', 'Clear']) expect(button(html, x)).toContain('aria-disabled="true"')
      expect(spoken(html)).toEqual([]); expect(html).not.toContain('Draw with a finger'); expect(plain(html)).not.toMatch(CALM)
      expect(button(html, 'Go right to writing it from memory') !== undefined).toBe(stage !== 'alone')
    }
  })
  it('from every step there’s a way back to watching it, and on again to where they were', () => {
    const pad = padOf(dabs(model('p.a'))), looked = lookAt(pad, L('p.a'))
    for (const stage of ['trace', 'copy', 'alone'] as const) { expect(button(practice(L('p.a'), stage), 'Watch it again'), stage).toBeDefined(); expect(button(practice(L('p.a'), stage, { looked, pad }), 'Watch it again'), stage).toBeDefined() }
    for (const [from, to] of [[null, 'Trace it'], ['trace', 'Trace it'], ['copy', 'Copy it'], ['alone', 'Write it from memory']] as const) { const html = practice(L('p.a'), 'watch', { from }); expect(button(html, to), String(from)).toMatch(/class="primary"/); expect(button(html, 'Watch it again')).toBeUndefined() }
  })
  it('there’s nothing to look at until something is written', () => {
    expect(button(practice(L('p.a'), 'copy'), 'Write it first')).toContain('aria-disabled="true"')
    const html = practice(L('p.a'), 'copy', { pad: padOf(dabs(model('p.a'))) })
    expect(button(html, 'Look at it')).not.toContain('aria-disabled'); expect(button(html, 'Clear')).not.toContain('aria-disabled')
  })
  it('once a pen has been seen, there’s a switch for a finger', () => {
    expect(practice(L('p.a'), 'copy', { pen: { pen: true } })).toMatch(/<input type="checkbox"\/><span>Draw with a finger/); expect(practice(L('p.a'), 'copy', { pen: { pen: true, finger: true } })).toMatch(/<input type="checkbox" checked=""\/>/)
  })
  it('looked at: what’s right, then the one thing to try, read out, and on or again', () => {
    const l = L('c.t'), pad = padOf(dabs(model('c.t').slice(0, 1), 200)), looked = lookAt(pad, l)!, html = practice(l, 'alone', { looked, pad })
    sound(html, 'looked')
    expect(spoken(html)).toEqual(['The strokes go the usual way. It still needs its cross. The place is ringed on the drawing.'])
    expect(button(html, 'Try again')).toMatch(/class="secondary"/); expect(plain(button(html, 'Next')!)).toContain(`Next: ${afterLetter(l).ch}`)
    expect(html).toContain('hw-paper still'); expect(button(html, 'Undo')).toBeUndefined(); expect(plain(html)).not.toMatch(CALM)
    expect(button(practice(l, 'copy', { looked, pad }), 'Now from memory')).toMatch(/class="primary"/)
  })
  it('when it can’t tell, it shows both and says so', () => {
    const pad = padOf(dabs(model('p.m'))), looked = lookAt(pad, L('p.o'))!
    expect(looked).toMatchObject({ says: [BOTH], at: null }); expect(spoken(practice(L('p.o'), 'alone', { looked, pad }))).toEqual([BOTH])
  })
  it('after a few it says that’s plenty, and only from memory’s end', () => {
    const pad = padOf(dabs(model('p.o'))), looked = lookAt(pad, L('p.o'))
    expect(plain(practice(L('p.o'), 'alone', { looked, pad, plenty: true }))).toContain('That’s plenty for one sitting'); expect(plain(practice(L('p.o'), 'alone', { looked, pad }))).not.toContain('plenty')
  })
  it('the last one kept is shown, with a way to delete it', () => {
    const html = practice(L('p.a'), 'watch', { last: { id: 'hand.p.a', t: 1, wide: 500, strokes: dabs(model('p.a')) } })
    sound(html, 'last'); expect(plain(html)).toContain('Your last one'); expect(html).toContain('aria-label="What you last wrote for lowercase a, print"'); expect(button(html, 'Delete it')).toBeDefined()
  })
})

describe('looking at the paper', () => {
  it('takes the last of several, wherever it stands, and marks the place on the paper', () => {
    const good = dabs(model('p.a')), high = dabs(written(model('p.a'), { dy: 34 }), 260)
    const v = lookAt({ strokes: [...good, ...high] }, L('p.a'))!
    expect(v.group.l).toBeCloseTo(260, -1); expect(v.says).toEqual([goodSays('closed'), trySays('floats', L('p.a'))]); expect(v.at!.x).toBeGreaterThan(255); expect(v.at!.y).toBeCloseTo(34, -1)
    expect(lookAt({ strokes: [...high, ...good.map((s) => s.map(([x, y, p]): Dab => [x + 500, y, p]))] }, L('p.a'))!.says).toEqual([goodSays('closed')])
    expect(lookAt({ strokes: [] }, L('p.a'))).toBeNull()
  })
  it('lays the model over yours along the line, whether or not you led in, and never lifts it', () => {
    for (const dx of [0, 140]) expect(lookAt({ strokes: dabs(model('c.a'), dx) }, L('c.a'))!.x).toBeCloseTo(dx, -1)
    const [s] = ways(L('c.n'))[0].strokes, bare = trail(s.of.slice(1, -1), 4)
    expect(Math.abs(lookAt({ strokes: dabs([bare], 200) }, L('c.n'))!.x - 200)).toBeLessThan(6)
  })
  it('a letter in pieces is one letter: an H, an i, an E', () => { for (const id of ['p.H', 'p.i', 'p.E', 'p.k', 'c.K']) expect(lookAt({ strokes: dabs([...model(id), ...model(id).map((s) => s.map((p) => ({ x: p.x + 300, y: p.y })))]) }, L(id))!.group.strokes, id).toHaveLength(model(id).length) })
  it('a sheet: the first row with something to try, marked on that row', () => {
    const row = (r: number, dy = 0) => dabs(write('nine little summer', 'cursive').strokes.map((s) => trail(s.of, 5).map((p) => ({ x: p.x, y: p.y + baseOf(r) + dy }))))
    expect(lookOver([...row(0), ...row(1)], 'cursive')).toEqual({ says: ['It stays on the line.'], at: null })
    const v = lookOver([...row(0), ...row(1, 34)], 'cursive')
    expect(v.says.at(-1)).toBe('Bring it down to the base line. Yours sits a little above.'); expect(v.at!.y).toBeGreaterThan(baseOf(1)); expect(v.at!.y).toBeLessThan(baseOf(1) + 60)
    expect(lookOver([], 'cursive')).toEqual({ says: [BOTH], at: null })
    expect(rowsFor([], 2)).toBe(2); expect(rowsFor(row(1), 2)).toBe(3); expect(rowsFor(row(40), 2)).toBe(16)
  })
  it('goes on in the same set, and around', () => {
    const [set] = SETS, all = set.groups.flatMap((g) => g.of)
    expect(afterLetter(all[0])).toBe(all[1]); expect(afterLetter(all.at(-1)!)).toBe(all[0]); expect(afterSheet(PAIRS.at(-1)!)).toBe(PAIRS[0]); expect(afterSheet(WORDS[0])).toBe(WORDS[1])
  })
})

describe('joins, words and sentences', () => {
  const copying = (sheet = PAIRS[0], x: { pad?: InkPad; looked?: ReturnType<typeof lookOver> | null } = {}) => draw(<CopyingView sheet={sheet} hand="cursive" pad={x.pad ?? padOf()} prefs={PEN} looked={x.looked ?? null} after={afterSheet(sheet)} onLook={nothing} onAgain={nothing} onNext={nothing} onOut={nothing} />)
  it('the model, its tip, and paper under it', () => {
    for (const s of SHEETS.filter((x) => !COPIES.includes(x))) {
      const html = copying(s)
      sound(html, s.id); if (s.tip) expect(plain(html)).toContain(s.tip)
      expect(html).toMatch(/aria-label="The model: /); expect(button(html, 'Write it first')).toContain('aria-disabled="true"'); expect(plain(html), s.id).not.toMatch(CALM)
    }
    expect(copying(PAIRS[0])).toMatch(/<h1[^>]*>Join b and r</); expect(plain(copying(PAIRS[0]))).toContain('Write the pair twice, as the model does.'); expect(plain(copying(WORDS[0]))).not.toContain('twice')
  })
  it('every pair written twice gets an answer, on one row or on two, and written small a tt hears nothing of the middle line', () => {
    const ink = (text: string) => write(text, 'cursive').strokes.map((s) => trail(s.of, 5)), row = (text: string, r: number) => dabs(ink(text).map((s) => s.map((p) => ({ x: p.x, y: p.y + baseOf(r) }))))
    for (const p of PAIRS) {
      expect(lookOver(row(`${p.text} ${p.text}`, 0), 'cursive', p.text), p.text).toEqual({ says: ['It stays on the line.'], at: null })
      expect(lookOver([...row(p.text, 0), ...row(p.text, 1)], 'cursive', p.text).says, `${p.text} on two rows`).toEqual(['It stays on the line.'])
      for (const h of CLUMSY) expect(lookOver(dabs(written(ink(`${p.text} ${p.text}`), { ...h, seed: `${h.seed} ${p.text}` })), 'cursive', p.text), `${p.text} ${h.seed}`).toMatchObject({ at: null })
    }
    for (const size of [0.8, 0.88, 0.95]) expect(lookOver(dabs(written(ink('tt tt'), { size })), 'cursive', 'tt').says.join(' ')).not.toContain('small letters')
    // The ring is on the row, and where on it, that the sentence speaks of.
    const high = lookOver([...row('br', 0), ...row('br', 1)].map((s) => s.map(([x, y, p]): Dab => [x, y + 34, p])), 'cursive', 'br')
    expect(high.says.at(-1)).toBe('Bring it down to the base line. Yours sits a little above.'); expect(high.at!.y).toBeGreaterThan(0); expect(high.at!.y).toBeLessThan(60); expect(high.at!.x).toBeLessThan(write('br', 'cursive').width)
  })
  it('looked at: what it says, again, and the next', () => {
    const html = copying(WORDS[0], { looked: { says: ['It stays on the line.'], at: null }, pad: padOf(dabs(model('p.a'))) })
    sound(html, 'looked'); expect(spoken(html)).toEqual(['It stays on the line.']); expect(plain(button(html, 'Next')!)).toContain(`Next: ${WORDS[1].text}`); expect(button(html, 'Try again')).toBeDefined()
    expect(plain(button(copying(SENTENCES[0], { looked: { says: [BOTH], at: null } }), 'Next')!)).toContain('Next: another')
  })
  it('a long text wraps into rows on narrow paper, and nothing of it is lost', () => {
    const html = draw(<ModelText text={SENTENCES[0].text} hand="cursive" size="big" />)
    expect([...html.matchAll(/class="hw-glyph"/g)].length).toBeGreaterThan(2)
    const [, , wide] = /viewBox="0 (-?[\d.]+) ([\d.]+)/.exec(html)!
    expect(Number(wide)).toBeGreaterThanOrEqual(288 / 0.46 - 1)
  })
})

describe('neat, then fast', () => {
  const copy = (letters: number, ms: number): Copy => ({ strokes: dabs(model('p.a')), wide: 600, ms, letters })
  const fast = (at: FastAt, x: { pad?: InkPad; long?: boolean } = {}) => draw(<FastView sheet={COPIES[0]} at={at} pad={x.pad ?? padOf()} prefs={PEN} neat={copy(60, 62_000)} quick={copy(80, 55_000)} long={x.long ?? false} onUnits={nothing} onStop={nothing} onFar={nothing} onBack={nothing} onOut={nothing} />)
  it('the text to copy, no clock on the screen, and a line when a minute has gone', () => {
    for (const k of ['neat', 'quick'] as const) {
      const html = fast({ k })
      sound(html, k); expect(plain(html)).toContain(COPIES[0].text); expect(html).not.toMatch(/role="timer"|\d:\d\d/); expect(spoken(html)).toEqual([]); expect(button(html, 'Write to begin')).toContain('aria-disabled="true"')
      expect(plain(html)).not.toMatch(CALM); expect(spoken(fast({ k }, { long: true }))).toEqual(['That’s about a minute. Finish your word, and stop when you like.'])
    }
    expect(button(fast({ k: 'neat' }, { pad: padOf(dabs(model('p.a'))) }), 'Stop here')).not.toContain('aria-disabled')
  })
  it('asks how far it got: every word is a button', () => { const html = fast({ k: 'far', of: 'neat' }), n = COPIES[0].text.split(' ').length; sound(html, 'far'); expect([...html.matchAll(/<li><button/g)]).toHaveLength(n); expect(html).not.toContain('class="primary"') })
  it('both beside each other, each with its plain fact, and nothing that compares them', () => {
    const html = fast({ k: 'both' }), text = plain(html)
    sound(html, 'both'); expect(text).toMatch(/Neat About 58 letters a minute\./); expect(text).toMatch(/Fast About 87 letters a minute\./)
    expect(text).toContain('Which do you like better?'); expect(text).not.toMatch(/faster than|slower|more than|improve|target|goal|slipped|\+\d/i); expect(text).not.toMatch(CALM); expect(button(html, 'Done')).toMatch(/class="primary"/)
  })
  it('counts letters, and how many a minute', () => {
    expect(letterCount('My bike, 2 of them.')).toBe(13); expect(pace(60, 60_000)).toBe(60); expect(pace(30, 30_000)).toBe(60); expect(paceSays(1, 60_000)).toBe('About 1 letter a minute'); expect(Number.isFinite(pace(5, 0))).toBe(true)
  })
})

describe('what it says', () => {
  const TRIES: Try[] = ['cross', 'dot', 'flipped', 'way', 'stem', 'order', 'open', 'eye', 'floats', 'sinks', 'small', 'tall', 'lean', 'over'], GOODS: Good[] = ['closed', 'way', 'line', 'height', 'lean', 'dot']
  it('is a short sentence or two for every letter, kind, and never a number', () => {
    for (const l of LETTERS) for (const what of TRIES) { const s = trySays(what, l); expect(s, `${l.id} ${what}`).toMatch(/^[A-Z].*\.$/); expect(s.length, s).toBeLessThan(75); expect(s).not.toMatch(/\d/); expect(s).not.toMatch(/arrow|where the 1/); expect(s).not.toMatch(CALM) }
    for (const g of GOODS) for (const l of [undefined, L('p.a'), L('p.B')]) { expect(goodSays(g, l)).toMatch(/^[A-Z].*\.$/); expect(goodSays(g, l)).not.toMatch(CALM) }
    const at = { x: 0, y: 0 }
    for (const what of ['climbs', 'drops', 'floats', 'sinks', 'small', 'tall', 'shrinks', 'grows', 'lean'] as LineTry[]) for (const good of ['line', 'height', 'lean', null] as (LineGood | null)[]) { const s = lineSays({ good, look: { what, at } }); expect(s).toHaveLength(good ? 2 : 1); for (const x of s) { expect(x.length).toBeLessThan(75); expect(x).not.toMatch(CALM) } }
  })
  it('names the line that letter reaches, and which part is missing', () => {
    expect(trySays('small', L('p.a'))).toContain('middle line'); expect(trySays('small', L('p.b'))).toContain('top line'); expect(trySays('small', L('c.g'))).toContain('middle line'); expect(trySays('tall', L('p.K'))).toContain('top line')
    expect(trySays('cross', L('p.t'))).toBe('It still needs its cross.'); expect(trySays('cross', L('p.E'))).toBe('One bar isn’t there yet.'); expect(trySays('cross', L('p.x'))).toContain('slant')
    expect(says(null, L('p.a'))).toEqual([BOTH]); expect(says({ good: null, look: null }, L('p.a'))).toEqual([BOTH]); expect(lineSays(null)).toEqual([BOTH])
  })
})

it('a model’s picture holds all of it, right way up, with four lines', () => {
  for (const l of LETTERS) {
    const [shape] = ways(l), html = renderToStaticMarkup(<Picture shape={shape} name="x" />), [, y, w, h] = /viewBox="0 (-?[\d.]+) ([\d.]+) ([\d.]+)"/.exec(html)!.map(Number)
    expect([...html.matchAll(/<line /g)]).toHaveLength(4)
    for (const [, d] of html.matchAll(/<path d="([^"]+)"/g)) { const ns = d.match(/-?[\d.]+/g)!.map(Number); for (let i = 0; i < ns.length; i += 2) { expect(ns[i] + 46, l.id).toBeGreaterThan(-1); expect(ns[i] + 46, l.id).toBeLessThan(w + 1); expect(ns[i + 1], l.id).toBeGreaterThan(y); expect(ns[i + 1], l.id).toBeLessThan(y + h) } }
  }
  // The i's dot is over its stem on the screen, where down is more.
  expect(renderToStaticMarkup(<svg><Glyph shape={ways(L('p.i'))[0]} /></svg>)).toMatch(/cy="-1[34]\d/)
})

it('to watch, each letter is large: all of it shows, with its numbers, and it’s 200 to 300 px tall on a tablet', () => {
  for (const l of LETTERS) {
    const [shape] = ways(l), html = renderToStaticMarkup(<Large shape={shape} name="x" />), [, y, w, h] = /viewBox="0 (-?[\d.]+) ([\d.]+) ([\d.]+)"/.exec(html)!.map(Number)
    const ys = shape.strokes.flatMap((s) => trail(s.of)).map((p) => -p.y), top = Math.min(...ys), bottom = Math.max(...ys)
    expect(top, l.id).toBeGreaterThan(y); expect(bottom, l.id).toBeLessThan(y + h)
    for (const [, x1, y1] of html.matchAll(/<text x="(-?[\d.]+)" y="(-?[\d.]+)"/g)) { expect(Number(x1) + 46, l.id).toBeGreaterThan(0); expect(Number(x1) + 46, l.id).toBeLessThan(w); expect(Number(y1), l.id).toBeGreaterThan(y); expect(Number(y1), l.id).toBeLessThan(y + h) }
    // The page is 648 px across there, and the picture 360 at its tallest (hand.css).
    const px = Math.min(648 / w, 360 / h), tall = (bottom - top) * px
    expect(tall, l.id).toBeLessThanOrEqual(305); expect(tall, l.id).toBeGreaterThan(170)
  }
})
