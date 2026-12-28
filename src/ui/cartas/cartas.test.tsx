// The screens of the longer reads and the letters, drawn for every one of them.
// No browser: what can be read off the markup.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { textOf } from '../../gen/cartas/kit.ts'
import { LETTERS } from '../../gen/cartas/letters.ts'
import { READS } from '../../gen/cartas/reads/index.ts'
import { blankCarta } from '../../subjects/cartas/catalog.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { CartaStore, type KeptCarta } from '../../sync/cartas.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import SpanishPage from '../spanish/Spanish.tsx'
import { LetterView, LookView, ModelView, WriteView } from './Answer.tsx'
import { End as LettersEnd, Page as LettersPage, Shop } from './Letters.tsx'
import { One, type Place } from './One.tsx'
import { End as ReadsEnd, Page as ReadsPage } from './Reads.tsx'
import { TextView } from './Text.tsx'
import { JUDGE, KEPT, LATE, NOT_KEPT } from './words.ts'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read(), useEffect: () => undefined, useLayoutEffect: () => undefined }))
let offered = true
vi.mock('../../games/catalog.ts', async (load) => ({ ...await load<typeof import('../../games/catalog.ts')>(), gamesOffered: () => offered }))

let store: EventStore
beforeAll(async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false })); vi.stubGlobal('navigator', { vendor: '' })
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
  await store.record({ k: 'ss', phase: 'end', left: 0 })
})
beforeEach(() => { offered = true })
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'write-back', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,?!…;:)])/g, '$1')
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1); levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/g)) expect(plain(b).trim(), `${where}: ${b}`).not.toBe('')
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, id] of html.matchAll(/aria-labelledby="([^"]+)"/g)) expect(ids, where).toContain(id)
  expect(html, where).not.toContain('`'); expect(html, where).not.toMatch(/\{\w|undefined|NaN/)
}
const CALM = /\bpoints\b|streak|\blevel\b|great job|well done|awesome|\bAI\b|\bshould\b|percent|mistake|incorrect|\berrors?\b/i

describe('a longer read', () => {
  const one = (i: number, from?: Place) => draw(<One read={READS[i]} seed={1} from={from} unkept={false} onAnswer={nothing} onFix={nothing} onPlace={nothing} onOut={nothing} onRead={nothing} />)
  it('opens on the text, marked as Spanish, with two ways on: its questions, or just reading', () => {
    READS.forEach((r, i) => {
      const html = one(i)
      sound(html, r.id); expect(html, r.id).toContain('show-text'); expect(html).toMatch(/<h1[^>]*lang="es"/); expect(html).toContain('<div lang="es" class="passage ct-text">')
      expect(plain(html)).toContain('Four questions on it'); expect(plain(html)).toContain('Just reading, all done'); expect(plain(html)).toContain('Question 1 of 4')
      // Nothing tells the answer before there's one.
      expect(html, r.id).not.toContain('<mark'); expect(html).not.toContain('Right.'); expect(html).not.toMatch(/class="right"/)
      expect(plain(html).replace(/Longer reads.*?Question 1/, ''), r.id).not.toMatch(CALM)
    })
  })
  it('opens again where it was left: on the next question, or on what was said about the last answer', () => {
    READS.forEach((r, i) => {
      const { choices } = r.questions[1], ok = choices.find((c) => c.ok)!.text, no = choices.find((c) => !c.ok)!.text
      const asks = one(i, { q: 2, sent: null, fixed: null, oks: [true, false] }), said = one(i, { q: 1, sent: no, fixed: 'report', oks: [true, false] })
      sound(asks, r.id); expect(plain(asks)).toContain('Question 3 of 4'); expect(plain(asks)).toContain('Back to the question'); expect(plain(asks)).not.toContain('Just reading'); expect(asks).not.toContain('class="right"')
      sound(said, r.id); expect(plain(said)).toContain('Question 2 of 4'); expect(plain(said)).toContain('Not quite.'); expect(plain(said)).toContain('Reported'); expect(said).toContain('<mark'); expect(plain(said)).toContain(ok)
    })
    const page = draw(<ReadsPage unkept={false} begun={READS[4]} onOpen={nothing} onOut={nothing} />)
    sound(page, 'the page'); expect(plain(page)).toContain(`Go on with ${READS[4].title}`)
  })
  it('has each harder word as a button that’s closed, with a place for its meaning beside it', () => {
    for (const r of READS) {
      const html = draw(<TextView parts={r.parts} />), glossed = r.parts.flatMap((p) => p.ink.filter((x) => x.means))
      expect(html.match(/<button[^>]*aria-expanded="false"[^>]*>[^<]+<\/button><span role="status" lang="en" class="ct-means"><\/span>/g), r.id).toHaveLength(glossed.length)
      for (const g of glossed) expect(html, `${r.id}: ${g.text}`).not.toContain(`(${g.means})`)
      expect(plain(html).replace(/A mano: /g, '').replace(/\s/g, '')).toBe(plain(r.parts.map((p) => `${p.who ?? ''} ${textOf(p)}`).join(' ')).replace(/\s/g, ''))
    }
  })
  it('marks the line in one piece, and goes on with the numbers where a note stands between steps', () => {
    for (const r of READS) for (const q of r.questions) {
      const marks = [...draw(<TextView parts={r.parts} line={q.line} />).matchAll(/<mark class="line" tabindex="-1">(.*?)<\/mark>/g)]
      expect(marks, `${r.id}: ${q.line}`).toHaveLength(1); expect(plain(marks[0][1]).replace(/\s/g, '')).toBe(q.line.replace(/\s/g, ''))
    }
    const sheet = draw(<TextView parts={READS.find((r) => r.kind === 'instructions')!.parts} />)
    expect([...sheet.matchAll(/<ol start="(\d)">/g)].map((m) => m[1])).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']); expect(sheet).toContain('A mano: ')
  })
  it('has a page with the next one and all sixteen, and an end that counts only what was asked for', () => {
    const page = draw(<ReadsPage unkept={false} onOpen={nothing} onOut={nothing} />)
    sound(page, 'the page'); for (const r of READS) expect(page).toContain(`<span lang="es">${r.title}</span>`)
    expect(plain(page)).toContain('Read it'); expect(plain(page)).not.toMatch(CALM)
    const end = (right: number | null) => draw(<ReadsEnd read={READS[0]} right={right} unkept={false} onMore={nothing} onPage={nothing} onHome={nothing} />)
    sound(end(3), 'the end'); expect(plain(end(3))).toContain('3 of 4 right.'); expect(plain(end(4))).toContain('All 4 right.'); expect(plain(end(null))).not.toMatch(/right|question/)
  })
})

describe('a letter to answer', () => {
  const kept = (x: Partial<KeptCarta> = {}): KeptCarta => ({ ...blankCarta(LETTERS[0].id), at: 1, ...x })
  const letter = (i: number, k?: KeptCarta, unkept = false) => draw(<LetterView letter={LETTERS[i]} kept={k} unkept={unkept} onOut={nothing} onWrite={nothing} onClear={() => Promise.resolve(true)} />)
  it('shows the letter, what’s so on your side, and what the answer has to do', () => {
    LETTERS.forEach((l, i) => {
      const html = letter(i), text = plain(html)
      sound(html, l.id); expect(text).toContain(l.scene.replace(/`/g, '').slice(0, 20)); expect(text).toContain('Your answer has to'); expect(text).toContain('Write back')
      // Which "you" it is isn't told until it's been written.
      expect(text).toContain('Pick the “you” that fits: tú, usted or ustedes.'); expect(html, l.id).not.toContain('Clear what I wrote'); expect(text.replace(/^Back.*?Write back/, '')).not.toMatch(CALM)
    })
  })
  it('goes on with an answer that’s there, and can clear it', () => {
    expect(plain(letter(0, kept({ text: 'Hola' })))).toMatch(/Clear what I wrote.*Go on with your answer/); expect(plain(letter(0, kept({ text: 'Hola', done: true })))).toContain('Open your answer')
    // One missed on another day is to be written again.
    expect(plain(draw(<LetterView letter={LETTERS[0]} kept={kept({ text: 'Hola', done: true })} again unkept={false} onOut={nothing} onWrite={nothing} onClear={() => Promise.resolve(true)} />))).toContain('Go on with your answer')
    expect(plain(letter(0, kept({ text: '  ' })))).not.toContain('Clear'); expect(plain(letter(0, undefined, true))).toContain(NOT_KEPT)
  })
  it('has a page to write on in Spanish, with nothing put right as it’s typed', () => {
    const at = (text: string) => draw(<WriteView letter={LETTERS[0]} text={text} unkept={false} onOut={nothing} onType={nothing} onNext={nothing} />), html = at('')
    sound(html, 'writing'); expect(html).toMatch(/<textarea[^>]*lang="es"/); expect(html).toMatch(/<textarea[^>]*autoCorrect="off"/i); expect(html).toMatch(/<textarea[^>]*spellCheck="false"/i)
    // Its letters are there on a computer too, where nothing else types a ¿, and it says how to make an accent.
    vi.stubGlobal('matchMedia', () => ({ matches: true })); const mac = at(''); vi.stubGlobal('matchMedia', () => ({ matches: false }))
    expect(mac).toContain('aria-label="opening question mark"'); expect(plain(mac)).toContain('a’ makes á'); expect(plain(html)).not.toContain('a’ makes á')
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Look it over/); expect(at('Hola')).not.toMatch(/disabled=""/); expect(plain(html)).toContain('See the letter')
  })
  it('looks back with things to look for, the right “you”, and flags only where there’s something to see', () => {
    const look = (i: number, text: string) => draw(<LookView letter={LETTERS[i]} text={text} ticks={[1]} unkept={false} onOut={nothing} onTick={nothing} onBack={nothing} onNext={nothing} />)
    LETTERS.forEach((l, i) => {
      const html = look(i, l.model.map(textOf).join('\n'))
      sound(html, l.id); expect(html.match(/type="checkbox"/g), l.id).toHaveLength(l.checks.length + 1); expect(html.match(/checked=""/g)).toHaveLength(1); expect(plain(html)).toContain(`Is it ${l.you} all the way through?`)
      expect(plain(html), l.id).not.toContain('Worth a second look'); expect(plain(html)).not.toMatch(/mistake|incorrect|\bwrong\b.*\bwrong\b/i)
    })
    const found = plain(look(2, 'Hola profesora. Usted tiene fotos? Te mando la mia manana.'))
    expect(found).toContain('Worth a second look'); expect(found).toContain('Usted tiene fotos?'); expect(found).toContain('It’s written mañana.')
  })
  it('has one answer to compare with, three phrases of it, one’s own beside it, and how it went in one’s own judgment', () => {
    for (const l of LETTERS) {
      const html = draw(<ModelView letter={l} text="Lo mío" unkept={false} onOut={nothing} onBack={nothing} onRate={nothing} />)
      sound(html, l.id); expect(plain(html)).toMatch(/How did it go\? Got it 1 Close 2 Missed 3/); for (const p of l.phrases) expect(html).toContain(`<q lang="es">${p.es}</q>`); expect(html).toContain('<div lang="es" class="own-text">Lo mío</div>')
    }
  })
  it('says once, on its page, who’s judging and where the words are', () => {
    const page = (all = new Map<string, KeptCarta>(), failing = false) => draw(<LettersPage all={all} failing={failing} onOpen={nothing} onOut={nothing} />), html = page()
    sound(html, 'the page'); expect(plain(html).split(JUDGE)).toHaveLength(2); expect(plain(html).split(KEPT)).toHaveLength(2); expect(plain(page(undefined, true))).toContain(NOT_KEPT)
    expect(plain(html)).toMatch(/Next The family you’ll stay with/)
    const going = plain(page(new Map([[LETTERS[4].id, kept({ id: LETTERS[4].id, text: 'Hola' })]]))); expect(going).toMatch(/Go on with The photo club wants to know/); expect(going).toContain('begun')
    for (const l of LETTERS) for (const say of [letter(LETTERS.indexOf(l)), draw(<ModelView letter={l} text="x" unkept={false} onOut={nothing} onBack={nothing} onRate={nothing} />)]) expect(plain(say)).not.toContain('judge')
    sound(draw(<LettersEnd missed={false} onPage={nothing} onHome={nothing} />), 'the end'); expect(plain(draw(<LettersEnd missed onPage={nothing} onHome={nothing} />))).toContain('It comes back another day.')
    sound(draw(<Shop store={CartaStore.memory()} />), 'the shop')
  })
})

it('left open into the evening, both say so and open nothing', () => {
  offered = false
  for (const html of [draw(<ReadsPage unkept={false} onOpen={nothing} onOut={nothing} />), draw(<LettersPage all={new Map()} failing={false} onOpen={nothing} onOut={nothing} />)]) { expect(plain(html)).toContain(LATE); expect(html).toMatch(/aria-disabled="true"[^>]*>(?:Read|Open) it/) }
  expect(plain(draw(<ReadsEnd read={READS[0]} right={null} unkept={false} onMore={nothing} onPage={nothing} onHome={nothing} />))).not.toContain('Next:')
})
it('the Spanish page opens all three from under Practice', () => {
  const html = draw(<SpanishPage />)
  for (const name of ['Say it in Spanish', 'Longer reads', 'Write back']) expect(html).toContain(`>${name}</button>`)
})
