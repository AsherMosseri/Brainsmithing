// The scratch pad: whether it's open, whose page it shows, how big the paper is,
// and where it's offered. No browser: what can be read off the markup. Who draws,
// undo and the eraser are tested in app/ink.test.ts.

import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import type { PenEvent } from '../../app/ink.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { DATA } from '../../gen/sat/units/f.ts'
import { LINES } from '../../gen/sat/units/e.ts'
import { isSatMath, SAT } from '../../gen/sat/index.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import { questionFor } from '../plain/screen.tsx'
import { SessHead } from '../SessHead.tsx'
import { Desk, loadChoices } from './desk.ts'
import Pad from './Pad.tsx'
import { heightFor, MOST, Page, placeOn, ROOM, startFor, UNIT, unitFor } from './paper.ts'
import { desk, useScratch } from './Scratch.tsx'

// Drawn once, as things stand: a store is read, not watched.
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))

const shelf = (had: Record<string, string> = {}) => ({ had, getItem: (k: string) => had[k] ?? null, setItem: (k: string, v: string) => { had[k] = v } })
const nobody = { pen: false, finger: false }
const place = (x: number, y: number) => placeOn(x, y, 1)
function draw(page: Page, x = 10) {
  const e = (i: number): PenEvent => ({ pointerId: 1, pointerType: 'mouse', clientX: x + i, clientY: 20, pressure: 0.5, button: 0, timeStamp: i })
  page.pad.down(e(0), place); page.pad.move(e(9), place); page.pad.up(e(20), place)
}

describe('open or closed', () => {
  it('closed to begin with, and with nothing or nonsense kept', () => {
    for (const had of [undefined, '{', 'null', '[]', '"open"', '{"open":"yes"}']) expect(loadChoices(shelf(had === undefined ? {} : { 'brainsmithing.scratch': had }))).toEqual({ open: false, plain: false, pen: false, finger: false })
    expect(loadChoices(null).open).toBe(false)
  })
  it('stays as it was left, on this device, and one choice leaves the others alone', () => {
    const s = shelf(), d = new Desk(() => s); let told = 0
    const stop = d.subscribe(() => { told++ })
    d.set({ open: true }); d.set({ plain: true }); expect(told).toBe(2); stop(); d.set({ pen: true }); expect(told).toBe(2)
    expect(new Desk(() => s).read()).toEqual({ open: true, plain: true, pen: true, finger: false })
    d.set({ open: false }); expect(new Desk(() => s).read().open).toBe(false)
  })
  it('works where nothing can be kept', () => {
    const full = { getItem: () => null, setItem: () => { throw new Error('full') } }
    for (const where of [() => null, () => full]) { const d = new Desk(where); d.set({ open: true }); expect(d.read().open).toBe(true) }
  })
  it('what’s kept is the four choices, and never the ink', () => {
    const s = shelf(), d = new Desk(() => s), p = d.page('q1', () => new Page(nobody))
    draw(p); d.set({ open: true })
    expect(Object.keys(s.had)).toEqual(['brainsmithing.scratch']); expect(Object.keys(JSON.parse(s.had['brainsmithing.scratch']) as object).sort()).toEqual(['finger', 'open', 'pen', 'plain'])
  })
})

describe('whose page', () => {
  const make = () => new Page(nobody)
  it('a question’s own, still there when its screen comes back, as from a lesson or a pause', () => {
    const d = new Desk(() => null), p = d.page('q1', make)
    draw(p); d.turnTo('q1'); expect(d.page('q1', make)).toBe(p); expect(p.pad.strokes).toHaveLength(1)
    // Closed and opened again.
    d.set({ open: false }); d.set({ open: true }); expect(d.page('q1', make)).toBe(p)
  })
  it('a clean one for the next, and the last one’s is gone even if the pad is closed or it comes round again', () => {
    const d = new Desk(() => null), p = d.page('q1', make)
    draw(p); p.longer(); d.turnTo('q2'); expect(d.empty).toBe(true)
    const q = d.page('q2', make); expect(q.pad.strokes).toEqual([]); expect(q.pad.canUndo).toBe(false); expect(q.rooms).toBe(0)
    expect(d.page('q1', make)).not.toBe(p)
  })
  it('in a set that can be gone back through, each question’s own, until another set or another question', () => {
    const d = new Desk(() => null), one = d.page('s:1', make), two = d.page('s:2', make); draw(one)
    d.turnTo('s:2', 's'); expect(d.page('s:2', make)).toBe(two); d.turnTo('s:1', 's'); expect(d.page('s:1', make)).toBe(one)
    // A pen that was seen on another page is known here too.
    expect(one.met({ pen: true, finger: false }).pad.draws({ pointerType: 'touch', button: 0 })).toBe(false)
    d.turnTo('s2:1', 's2'); expect(d.empty).toBe(true); draw(d.page('s2:1', make)); d.turnTo('q9'); expect(d.empty).toBe(true)
  })
  it('gone as soon as it’s gone on from, with nothing after it', () => { const d = new Desk(() => null); draw(d.page('q1', make)); d.clear(); expect(d.empty).toBe(true) })
})

describe('the paper', () => {
  it('starts smaller on a small screen, leaves room for the keys, and grows by a press, so often and no more', () => {
    for (const tall of [480, 568, 667, 844, 1180]) { const h = startFor(tall, { wide: false, keys: true }); expect(h).toBeGreaterThanOrEqual(190); expect(h, String(tall)).toBeLessThanOrEqual(tall * 0.4) }
    for (const tall of [768, 900, 1100]) { const h = startFor(tall, { wide: true, keys: true }); expect(h).toBeGreaterThanOrEqual(220); expect(startFor(tall, { wide: true, keys: false })).toBeGreaterThanOrEqual(h) }
    expect(startFor(820, { wide: true, keys: false })).toBeGreaterThan(startFor(820, { wide: true, keys: true }))
    const p = new Page(nobody)
    for (let i = 1; i <= MOST; i++) { expect(p.longer()).toBe(true); expect(heightFor(200, p.rooms, UNIT, 0)).toBe(200 + i * ROOM) }
    expect(p.longer()).toBe(false); expect(p.rooms).toBe(MOST)
  })
  it('paper that’s taller than this window starts with still grows at the first press, and drawing on it doesn’t', () => {
    const p = new Page(nobody), tall = () => heightFor(226, p.rooms, UNIT, p.tall, p.had)
    draw(p); p.drawn(600, 560, UNIT); expect(tall()).toBe(560)
    p.longer(); expect(tall()).toBe(560 + ROOM)
    p.drawn(600, tall(), UNIT); expect(tall()).toBe(560 + ROOM); p.longer(); expect(tall()).toBe(560 + 2 * ROOM)
    for (let h = 190; h < 1740; h++) expect(heightFor(100, 0, UNIT, h / UNIT)).toBe(h)
  })
  it('a narrower window makes the ink smaller and cuts nothing off; it comes back when there’s room, and clean paper forgets', () => {
    const p = new Page(nobody)
    p.drawn(600, 400, UNIT); expect([p.wide, p.tall]).toEqual([0, 0])
    draw(p); p.drawn(600, 400, UNIT)
    // As it was drawn, nothing moves.
    expect(unitFor(600, p.wide)).toBeCloseTo(UNIT, 9); expect(heightFor(100, 0, UNIT, p.tall)).toBeLessThanOrEqual(401)
    const small = unitFor(300, p.wide); expect(small).toBeCloseTo(UNIT / 2, 9); expect(heightFor(100, 0, small, p.tall)).toBe(200)
    // More drawn while it's small doesn't make it forget how wide it was.
    p.drawn(300, 200, small); expect(unitFor(600, p.wide)).toBeCloseTo(UNIT, 9); expect(unitFor(900, p.wide)).toBe(UNIT)
    p.pad.clear(); p.drawn(300, 200, small); expect([p.wide, p.tall]).toEqual([0, 0])
  })
})

let store: EventStore
beforeAll(async () => { store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next }) })
beforeEach(() => { vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false })); desk.set({ open: false, plain: false, pen: false, finger: false }); desk.clear() })
const nothing = () => undefined
const html = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'sat', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const words = (x: string) => x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
const buttons = (x: string) => [...x.matchAll(/<button[^>]*>.*?<\/button>/g)].map((m) => m[0])

describe('on the screen', () => {
  const Host = ({ offered }: { offered: boolean }) => { const s = useScratch('q', { offered, keys: true }); return <><SessHead label="Math practice" onPause={nothing} tool={s?.tool} />{s?.paper}</> }
  it('a button that says what it is, that it’s optional and that it’s shut, and nothing else until it’s pressed', () => {
    const x = html(<Host offered />), [, b] = buttons(x)
    expect(words(b).trim()).toBe('Scratch pad'); expect(b).toContain('aria-expanded="false"'); expect(b).not.toContain('aria-controls'); expect(b).toContain('aria-describedby="scratch-what"')
    expect(x).toMatch(/<span id="scratch-what" hidden="">Optional\./); expect(x).not.toContain('<section')
  })
  it('open, it says so; until its file is here, nothing is laid out and no name points at nothing', () => { desk.set({ open: true }); const x = html(<Host offered />); expect(buttons(x)[1]).toContain('aria-expanded="true"'); expect(x).not.toContain('aria-controls'); expect(x).not.toContain('<section') })
  it('where it isn’t offered there’s none, though it was left open, and the head is as it was', () => { desk.set({ open: true }); expect(html(<Host offered={false} />)).toBe(html(<SessHead label="Math practice" onPause={nothing} />)) })
  it('the paper: every button named, what’s switched on said, nothing that takes typing, and who it’s for', () => {
    const x = html(<Pad of="q" keys byHand={false} onClose={nothing} />), names = buttons(x).map((b) => words(b).trim())
    expect(names).toEqual(['Undo', 'Erase', 'Clear', 'Grid', 'More room', 'Close the pad'])
    // A digit typed while one has focus still goes to the answer: a box or a switch made of an input would keep it.
    expect(x).not.toMatch(/<(input|textarea|select)/)
    expect(buttons(x)[0]).toContain('aria-disabled="true"'); expect(buttons(x)[1]).toContain('aria-pressed="false"'); expect(buttons(x)[3]).toContain('aria-pressed="true"')
    expect(x).toMatch(/role="img" aria-label="Scratch paper, clean\./); expect(x).toMatch(/<section[^>]*aria-label="Scratch pad" aria-describedby="scratch-note"/); expect(words(x)).toContain('It isn’t graded or read')
  })
  it('with working on it, it says so, and with a pen in use a finger can be let in', () => {
    draw(desk.page('q', () => new Page(nobody))); desk.set({ pen: true, plain: true })
    const x = html(<Pad of="q" keys byHand={false} onClose={nothing} />)
    expect(x).toContain('with your work on it'); expect(buttons(x)[0]).not.toContain('aria-disabled'); expect(words(x)).toContain('Draw with a finger'); expect(x).toContain('scratch-paper pen')
  })
})

describe('SAT', () => {
  it('the math half has it, and the reading half doesn’t', () => {
    const page = plainPage('sat', SAT), Q = questionFor(page, isSatMath), math = [...LINES.skills, ...DATA.skills].map((s) => s.id)
    expect(math).toHaveLength(9)
    for (const s of SAT.skills) {
      const x = html(<Q s={page.sit.startLesson(s.id, 'x')} title={s.title} again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />)
      expect(x.includes('Scratch pad'), s.id).toBe(math.includes(s.id)); expect(x).toMatch(/<p class="count">1 of \d/)
    }
  })
  it('no other subject has it', () => { const page = plainPage('sat', SAT), Q = questionFor(page); expect(html(<Q s={page.sit.startLesson('sat.linear', 'x')} title="x" again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />)).not.toContain('Scratch pad') })
})

it('has no way out, and nowhere to keep ink', () => {
  const files = import.meta.glob<string>(['./*.{ts,tsx}', '../pen/*.ts', '../../app/ink.ts', '!../**/*.test.*'], { query: '?raw', import: 'default', eager: true })
  expect(Object.keys(files).length).toBeGreaterThanOrEqual(7)
  for (const [f, text] of Object.entries(files)) {
    expect(text, f).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|firebase|firestore|toDataURL|toBlob|navigator\.share|clipboard|indexedDB|localStorage|sync\/|\.record\(/i)
    if (!f.endsWith('desk.ts')) expect(text, f).not.toContain('setItem')
  }
})
