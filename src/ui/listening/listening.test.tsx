// The screens by ear, drawn. No browser: what can be read off the markup. Above
// all, that the words are nowhere in it before the question is over, and that
// with no voice there's no question at all. Hearing, typing and moving are in
// e2e/listening.spec.ts.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { OIDO } from '../../gen/listening/es/index.ts'
import { ORECCHIO } from '../../gen/listening/it/index.ts'
import { kindsOf, shapes, type Kind, type Problem } from '../../gen/listening/kit.ts'
import { GRAPH } from '../../subjects/graph.ts'
import type { Took } from '../../subjects/lessons/sitting.ts'
import { earPage, type Answer, type EarPage, type Sitting } from '../../subjects/listening/course.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import { NoVoice } from './Ear.tsx'
import ItalianEar from './ItalianEar.tsx'
import { Question } from './Question.tsx'
import SpanishEar from './SpanishEar.tsx'
import { sideBySide } from './text.tsx'

const voice = vi.hoisted(() => ({ on: true }))
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
vi.mock('../../app/speech.ts', async (load) => ({ ...await load<typeof import('../../app/speech.ts')>(), currentVoice: () => (voice.on ? { name: 'Paulina' } : null) }))

let store: EventStore
beforeAll(async () => {
  vi.stubGlobal('window', { ontouchstart: null, matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false }))
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
})
beforeEach(() => { voice.on = true })
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'spanish-by-ear', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const flat = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
const PAGES = [earPage('spanish-by-ear', OIDO, 'es'), earPage('italian-by-ear', ORECCHIO, 'it')] as const, [ES] = PAGES
const TOOK: Took = { ms: 1, vis: true, inp: 'pad' }
const ask = (x: EarPage, s: Sitting) => draw(<Question page={x} s={s} title="Practice" again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />)
/** A sitting with these questions, the first on screen. */
const on = (x: EarPage, id: string, kinds: readonly Kind[], seed: number): Sitting => { const s = x.sit.startLesson(id, 'x'); return { ...s, asks: kinds.map((kind) => ({ skill: id, kind, seed, how: 'lesson' })), at: 0, now: { ...s.now, answer: { typed: '' } } } }
const put = (x: EarPage, s: Sitting, a: Partial<Answer>) => x.sit.check(x.sit.typing(s, { typed: '', ...a, heard: true }), TOOK)
const right = (p: Problem): Partial<Answer> => (p.options.length ? { pick: p.options.findIndex((o) => o.right) } : { typed: p.key })
const every = PAGES.flatMap((x) => x.bank.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: shapes(s, k) }, (_, i) => ({ x, id: s.id, k, i })))))
function sound(html: string, where: string) {
  expect([...html.matchAll(/<h1/g)], where).toHaveLength(1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/gs)) expect(/aria-label="[^"]+"/.test(b) || words(b).trim() !== '', b).toBe(true)
  for (const [f] of html.matchAll(/<(?:input|textarea)[^>]*>/g)) for (const has of [/aria-labelledby="[^"]+"/, /maxLength="200"/i, /lang="(es|it)"/, /autoCorrect="off"/i, /spellCheck="false"/i, /autoComplete="off"/i]) expect(f, where).toMatch(has)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); expect(new Set(ids).size).toBe(ids.length)
  for (const [, id] of html.matchAll(/aria-labelledby="([^"]+)"/g)) expect(ids, where).toContain(id)
  expect(html, where).not.toContain('`')
}

describe('before it’s answered', () => {
  it('no question has its words in the markup, on screen or for a screen reader', () => {
    for (const { x, id, k, i } of every) {
      const s = on(x, id, [k], i), p = x.sit.problemNow(s), where = `${id} ${k} ${i}`
      for (const html of [ask(x, s), ask(x, x.sit.typing(s, { typed: '', heard: true })), ask(x, x.sit.hint(x.sit.typing(s, { typed: 'zz', heard: true })))]) {
        const all = flat(html)
        // What's shown to choose from holds the sentence among others, and doesn't say which.
        if (k !== 'which') for (const line of p.say) expect(all, where).not.toContain(flat(line))
        if (k === 'gap') expect(flat(words(html)), where).not.toContain(flat(p.cut.join('')))
        if (k !== 'means' && p.en) expect(all, where).not.toContain(flat(p.en))
        // A reason may be a single word said slowly, which a choice has too.
        if (flat(p.why).length > 14) expect(all, where).not.toContain(flat(p.why))
        expect(html, where).not.toMatch(/data-|This one was right/)
      }
    }
  }, 60_000)
  it('has nothing to check, no hint and no answer to show until it’s been heard, and then has', () => {
    for (const kinds of [['type'], ['gap'], ['which'], ['means']] as const) {
      const s = on(ES, 'hear.es.lo-le', kinds, 0), html = ask(ES, s), text = words(html)
      expect(text).toContain('Hear it'); expect(text).toContain('I can’t listen now'); expect(text).not.toMatch(/Show me|Show a hint|Hear it again|Slower/); expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Check/)
      const after = words(ask(ES, ES.sit.typing(s, { typed: '', heard: true })))
      expect(after).toMatch(/Hear it again/); expect(after).toContain('Slower'); expect(after).toContain('Show me'); expect(after).toContain('Show a hint')
      sound(html, kinds[0])
    }
  })
  it('says what a talk is, and to listen for all of it first', () => {
    const text = words(ask(ES, on(ES, 'hear.es.voicemail', ['point'], 0)))
    expect(text).toContain('A voicemail. Listen for the whole of it first.'); expect(text).toContain('Why did they call?')
  })
})

describe('after it', () => {
  it('shows every sentence with its English and why, and marks it as what it is', () => {
    for (const { x, id, k, i } of every) {
      const s = put(x, on(x, id, [k], i), right(x.bank.problem(id, k, i))), p = x.sit.problemNow(s), html = ask(x, s), text = words(html)
      expect(s.now.done, `${id} ${k} ${i}`).toBe('right'); expect(text).toContain('Right.'); expect(html).toContain(`lang="${x.lang}"`)
      for (const line of p.say) expect(flat(text), `${id} ${k} ${i}`).toContain(flat(line))
      expect(flat(text)).toContain(flat(p.why)); if (p.en) expect(flat(text)).toContain(flat(p.en))
      expect(text).toContain('Hear it again'); expect(text).toContain('Slower'); sound(html, id)
    }
  }, 60_000)
  it('a first miss marks what was typed, says what kind of slip, and gives no word away', () => {
    const i = OIDO.skillOf('hear.es.lo-le')!.lines.findIndex((l) => l.say.startsWith('Le mandé')), s = put(ES, on(ES, 'hear.es.lo-le', ['type'], i), { typed: 'Lo mandé las flores a Lucía' }), html = ask(ES, s)
    expect(s.now.done).toBeNull(); expect(html).toContain('<del class="hr-off">Lo</del>'); expect(html).toContain('<del class="hr-off">flores</del>'); expect(words(html)).toContain('A small word is off or missing.'); expect(words(html)).toContain('One more try, then the answer shows.')
    expect(html).not.toContain('fotos'); expect(html).not.toContain('<ins')
    const over = ask(ES, put(ES, s, { typed: 'Lo mandé las flores a Lucía.  x' })), text = words(over)
    expect(over).toContain('<ins class="hr-fix">Le</ins>'); expect(over).toContain('<ins class="hr-fix">fotos</ins>'); expect(text).toMatch(/A small word: Le/); expect(text).toMatch(/A word you didn’t catch, or don’t know: fotos/); expect(text).toContain('I sent Lucía the photos.')
    sound(over, 'over')
  })
  it('a wrong pick stands beside what it said, with what differs marked', () => {
    const p = ES.bank.problem('hear.es.lo-le', 'which', 0), html = ask(ES, put(ES, on(ES, 'hear.es.lo-le', ['which'], 0), { pick: p.options.findIndex((o) => o.text.startsWith('La llamé')) }))
    expect(html).toContain('<del class="hr-off">La</del>'); expect(html).toContain('<ins class="hr-fix">Lo</ins>'); expect(words(html)).toContain('This one was right'); expect(words(html)).toContain('You chose this')
  })
  it('keeps the words of a talk back while there’s more to ask about it, and shows them after the last', () => {
    const s = put(ES, on(ES, 'hear.es.story', ['point', 'first'], 0), right(ES.bank.problem('hear.es.story', 'point', 0))), one = words(ask(ES, s))
    expect(one).toContain('The words show after the last question about it.'); expect(one).not.toContain('letreros')
    expect(words(ask(ES, { ...s, asks: s.asks.slice(0, 1) }))).toContain('letreros')
  })
  it('shows how it’s written when it was heard right', () => {
    const i = OIDO.skillOf('hear.es.chunks')!.lines.findIndex((l) => l.say.startsWith('Hay que')), html = ask(ES, put(ES, on(ES, 'hear.es.chunks', ['type'], i), { typed: 'ay que pedir permiso primero' }))
    expect(words(html)).toContain('Heard right. It’s written Hay .')
  })
})

describe('the pages', () => {
  it('list every lesson, what’s next, and how to change the voice', () => {
    for (const [Page, name, bank] of [[SpanishEar, 'Spanish by ear', OIDO], [ItalianEar, 'Italian by ear', ORECCHIO]] as const) {
      const html = draw(<Page />), text = words(html)
      expect(text).toContain(name); for (const s of bank.skills) expect(flat(text)).toContain(flat(s.title))
      expect(text).toContain('It speaks with “Paulina,” a voice on this device.'); expect(text).not.toMatch(/streak|points|\blevel\b/); sound(html, name)
    }
  })
  it('with no voice there’s no lesson to open: how to add one, and what to read instead', () => {
    voice.on = false
    // Some browsers list their voices late, so it waits a moment before it says so.
    expect(draw(<SpanishEar />)).toBe('<div class="screen session" aria-busy="true"></div>')
    const html = draw(<NoVoice name="Italian by ear" page={PAGES[1]} others={[{ screen: 'italian', name: 'Italian' }]} onLook={() => false} />), text = words(html)
    for (const x of ['This device has no Italian voice', 'On an iPhone or iPad', 'On a Mac', 'On Windows', 'Read &amp; Speak', 'Add voices', 'Look again', 'To read instead']) expect(html + text).toContain(x)
    expect(text).not.toMatch(/Start the problems|Open the lesson|Hear it/); sound(html, 'no voice')
  })
})

it('sets two sentences side by side, word by word', () => {
  const { typed, right: said } = sideBySide('¿Cuándo vas a pagar?', '¿Cuánto vas a pagar?')
  expect(typed.filter((x) => x[1])).toEqual([['¿Cuándo', true]]); expect(said.filter((x) => x[1])).toEqual([['¿Cuánto', true]])
  expect(sideBySide('a b c', 'a c')).toEqual({ typed: [['a', false], ['b', true], ['c', false]], right: [['a', false], ['c', false]] })
})
