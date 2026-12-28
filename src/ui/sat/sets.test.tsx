// The mixed sets' screens, drawn for every question there is. No browser: what
// can be read off the markup.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import katex from 'katex'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { SAT } from '../../gen/sat/index.ts'
import { plainText } from '../../gen/math/alg/expr.ts'
import { loadHalf, shelfOf } from '../../gen/sat/sets/index.ts'
import { askItem, HALVES, TEN, type Half, type Question } from '../../gen/sat/sets/kit.ts'
import { valueText } from '../../gen/sat/sets/typed.ts'
import { begin, pickSet, type Sat as Set10 } from '../../subjects/sat/sets.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import { drawn } from '../drawn.ts'
import { End } from './End.tsx'
import { All, One } from './One.tsx'
import Sat from './Sat.tsx'
import Sets, { Instead, Page } from './Sets.tsx'
import { NAMES, NOTE } from './words.ts'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
let offered = true
vi.mock('../../games/catalog.ts', async (load) => ({ ...await load<typeof import('../../games/catalog.ts')>(), gamesOffered: () => offered }))

let store: EventStore
beforeAll(async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false }))
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
  await loadHalf('words'); await loadHalf('math')
})
beforeEach(() => { offered = true })
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'sat-sets', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const buttons = (html: string) => [...html.matchAll(/<button[^>]*>.*?<\/button>/gs)].map((m) => m[0])
const button = (html: string, name: string) => buttons(html).find((b) => plain(b).trim().startsWith(name))
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1); levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const b of buttons(html)) expect(plain(b).trim(), `${where}: ${b}`).not.toBe('')
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, list] of html.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)) for (const id of list.split(' ')) expect(ids, where).toContain(id)
  expect(html, where).not.toContain('`')
}
/** Nothing that sounds like the test's score, a hurry, a cheer or a scolding. */
const CALM = /\bpoints\b|streak|\blevel\b|great job|well done|awesome|\bAI\b|—|percentile|\d\s?%\s*(?:right|correct)|predict|likely score|your score|hurry|time’s up|time left|remaining|\bshould\b/i

const qs = (half: Half, n = 1): Question[] => pickSet(shelfOf(half), half, 1, `ui${n}`, { items: {}, cards: {} })
const right = (q: Question) => (q.typed ? valueText(q.typed.value).split(', or ')[0] : q.options.find((o) => o.right)!.text), wrong = (q: Question) => (q.typed ? '99999' : q.options.find((o) => !o.right)!.text)
const make = (half: Half, questions = qs(half), more: Partial<Set10> = {}): Set10 => ({ ...begin(half, 1, 'ui', questions, false), ...more })
const one = (q: Question, more: Partial<Set10> = {}, half: Half = 'math', clock: ReactNode = null) => draw(<One s={make(half, Array.from({ length: TEN }, () => q), more)} q={q} unkept={false} clock={clock} onDo={nothing} onStop={nothing} />)
const end = (half: Half, given: (q: Question, i: number) => string, more: Partial<Set10> = {}, x: { late?: boolean; old?: boolean } = {}) => { const all = qs(half); return draw(<End s={make(half, all, { given: all.map(given), ...more })} questions={all} late={x.late ?? false} unkept={false} onLesson={nothing} onReport={x.old ? null : nothing} onMore={nothing} onPage={nothing} />) }

describe('the way in', () => {
  it('is under Practice on the SAT page', () => { const html = draw(<Sat />); expect(button(html, 'Mixed sets')).toBeDefined(); expect(plain(html)).toContain(NOTE) })
  it('has a set for each half, the time as a switch that starts off, and whose trademark SAT is', () => {
    const html = draw(<Sets />), text = plain(html)
    sound(html, 'the page'); for (const h of HALVES) expect(text).toContain(NAMES[h]); expect(html.match(/Start a set/g)).toHaveLength(2); expect(text).toContain(NOTE); expect(button(html, 'Show the time')).toContain('aria-pressed="false"'); expect(text).not.toMatch(CALM)
    expect(button(html, 'Go on with it')).toBeUndefined(); expect(button(html, 'See the last one')).toBeUndefined()
  })
  it('asks once before it drops a set with answers in it', () => {
    const html = draw(<Instead done={4} at={null} onStart={nothing} onKeep={nothing} />)
    expect(html).toContain('role="group" aria-label="Start ten new ones?"'); expect(plain(html)).toContain('The set you left goes for good, with the 4 answers in it.'); expect(buttons(html).map((b) => plain(b).trim())).toEqual(['Start new ones', 'Keep it'])
    expect(plain(draw(<Instead done={1} at={null} onStart={nothing} onKeep={nothing} />))).toContain('with the answer in it.')
  })
  it('starts nothing new in the evening', () => {
    const html = draw(<Page late said="" busy={false} unkept={false} onStart={nothing} onBack={nothing} onOut={nothing} />)
    for (const b of buttons(html).filter((b) => b.includes('Start a set'))) expect(b).toContain('disabled=""'); expect(plain(html)).toContain('no new one starts today')
  })
})

describe('a question', () => {
  it('says nothing of the answer, its reasons, or the lesson it’s from', () => {
    for (const half of HALVES) for (const x of shelfOf(half).items) {
      const q = askItem(x, 77), html = one(q, {}, half), text = plain(html)
      sound(html, x.from); expect(button(html, 'Come back to this'), x.from).toContain('aria-pressed="false"'); expect(button(html, 'See all ten')).toBeDefined(); expect(button(html, 'Next')).toBeDefined(); expect(button(html, 'Back')).toBeUndefined()
      for (const o of q.options) if (o.why && !q.ask.includes(o.why)) expect(text, x.from).not.toContain(o.why)
      if (!q.drawn) for (const w of q.why) expect(text, x.from).not.toContain(w)
      expect(html.includes('pn-right') || html.includes('pn-wrong'), x.from).toBe(false); expect(Boolean(button(html, 'Scratch pad')), x.from).toBe(half === 'math')
      if (q.typed) { expect(html).toContain('class="jv-blank"'); expect(text).toContain('Type a whole number, a decimal or a fraction.') } else expect(html.match(/<button[^>]*class="secondary"[^>]*aria-pressed="false"/g), x.from).toHaveLength(4)
      expect(html, x.from).not.toMatch(/>% |\*/)
    }
  })
  it('shows what’s been picked or typed, and says when that can’t be read', () => {
    const q = askItem(shelfOf('math').byFrom.get('new.moved')!, 3), t = askItem(shelfOf('math').byFrom.get('new.crossing')!, 3), at = (x: string) => Array.from({ length: TEN }, () => x)
    expect(one(q, { given: at(q.options[2].text) }).match(/class="secondary" aria-pressed="true"/g)).toHaveLength(1)
    expect(one(t, { given: at('−14/3') })).toContain('value="−14/3"')
    for (const part of ['', '-', '3/', '.', '1,']) expect(plain(one(t, { given: at(part) })), part).not.toContain('can’t be read'); for (const bad of ['1 1/2', 'x', '3/x', '4 + 5']) expect(plain(one(t, { given: at(bad) })), bad).toContain('can’t be read yet')
    expect(one(q, { back: Array.from({ length: TEN }, () => true) })).toMatch(/st-later" aria-pressed="true"/)
  })
  it('has a way back from the second on, and the tenth leads to the list', () => { const q = qs('math')[0]; expect(button(one(q, { at: 4 }), 'Back')).toBeDefined(); expect(button(one(q, { at: 9 }), 'All ten')).toBeDefined(); expect(plain(one(q, { at: 9 }))).toContain('10 of 10') })
  it('is named with its number, so that going on to the next one sounds like it', () => { expect(one(qs('math')[0], { at: 4 })).toMatch(/<h1[^>]*aria-label="Math, question 5 of 10"/) })
  it('has a name in words for every choice that’s drawn, which algebra alone doesn’t give a button', () => {
    const seen = shelfOf('math').items.map((x) => askItem(x, 7)).filter((q) => q.drawn && q.options.length)
    expect(seen.length).toBeGreaterThan(3)
    for (const q of seen) { const html = one(q); for (const o of q.options) expect(html, q.from).toContain(`<span class="visually-hidden">${renderToStaticMarkup(<>{plainText(o.text)}</>)}</span></span></button>`) }
  })
  it('has algebra that can be drawn', () => {
    const off: string[] = []
    for (const x of shelfOf('math').items) for (const seed of [1, 2, 3, 4, 5]) { const q = askItem(x, seed); if (q.drawn) for (const s of [...q.text, q.ask, ...q.why, ...(q.steps ?? []), ...q.options.flatMap((o) => [o.text, o.why ?? '']), ...(q.typed?.slips ?? []).map(([, w]) => w)]) try { for (const r of drawn(s)) if (r.tex) katex.renderToString(r.tex, { throwOnError: true, strict: false, trust: true }) } catch (e) { off.push(`${x.from}: ${s}: ${(e as Error).message}`) } }
    expect(off).toEqual([])
  })
})

describe('all ten', () => {
  const all = (more: Partial<Set10> = {}) => { const q = qs('math'); return draw(<All s={make('math', q, { at: TEN, ...more })} questions={q} unkept={false} clock={null} onDo={nothing} onStop={nothing} onSee={nothing} />) }
  it('says which have an answer, and never whether it’s right', () => {
    const q = qs('math'), html = all({ given: q.map((x, i) => (i < 4 ? right(x) : i < 7 ? wrong(x) : '')), back: q.map((_, i) => i === 8) }), text = plain(html)
    sound(html, 'the list'); expect(text).toContain('3 have no answer yet. One is marked to come back to.'); expect(html.match(/<li>/g)).toHaveLength(TEN); expect(html.match(/>answered</g)).toHaveLength(7); expect(text).toContain('come back, no answer yet'); expect(text).not.toMatch(/\bright\b|missed/)
    expect(button(html, 'See how it went')).not.toContain('disabled')
  })
  it('has nothing to look at before there’s an answer', () => { const html = all(); expect(button(html, 'See how it went')).toContain('disabled=""'); expect(plain(html)).toContain('10 have no answer yet.') })
})

describe('the end', () => {
  it('says how many of ten, what to go over, and why, for each', () => {
    for (const half of HALVES) {
      const all = qs(half), html = end(half, (q, i) => (i < 7 ? right(q) : i < 9 ? wrong(q) : '')), text = plain(html)
      sound(html, half); expect(text).toContain('7 of 10'); expect(plain(html.replace(/<summary>.*?<\/summary>|<div class="pn st-about">.*?<div class="fb-actions">/gs, ''))).not.toMatch(CALM); expect(text).not.toContain('The test gives'); expect(html.match(/<details/g)).toHaveLength(TEN); expect(html).not.toMatch(/<details[^>]* open/); expect(text).toContain('left blank')
      for (const id of new Set(all.slice(7).map((q) => q.lesson))) expect(button(html, SAT.skillOf(id)!.title), id).toBeDefined()
      for (const q of all) { if (!q.drawn) for (const w of q.why) expect(text).toContain(w); expect(text).toContain(SAT.skillOf(q.lesson)!.title) }
      expect(button(html, 'Report a problem')).toBeDefined(); expect(button(html, 'Another set')).toBeDefined()
    }
  })
  it('goes a step at a time, numbered, where the way there is long', () => {
    const q = askItem(shelfOf('math').byFrom.get('new.after-that')!, 5), all = Array.from({ length: TEN }, () => q), html = draw(<End s={make('math', all, { given: all.map(() => '') })} questions={all} late={false} unkept={false} onLesson={nothing} onReport={null} onMore={nothing} onPage={nothing} />)
    expect(q.steps!.length).toBeGreaterThan(3); expect(html.match(/<ol class="st-steps">/g)).toHaveLength(TEN); expect(html.match(/<ol class="st-steps">(?:<li>.*?<\/li>)+<\/ol>/)![0].match(/<li>/g)).toHaveLength(q.steps!.length)
  })
  it('says the test’s own pace only where the time was shown, once', () => { const html = end('math', right, { clock: true, ms: Array.from({ length: TEN }, () => 60_000) }); expect(html.match(/The test gives/g)).toHaveLength(1); expect(plain(html)).toContain('It took about 10 minutes. The test gives about 16 for ten like these.'); expect(plain(html)).toContain('Nothing from this one.') })
  it('names the lessons and links to none in the evening, and an old one can’t be reported', () => {
    const html = end('words', wrong, {}, { late: true, old: true }); expect(plain(html)).toContain('The lessons are open again tomorrow.'); expect(button(html, 'Another set')).toBeUndefined(); expect(button(html, 'Report a problem')).toBeUndefined(); expect(html).not.toContain('class="linkish"')
  })
})
