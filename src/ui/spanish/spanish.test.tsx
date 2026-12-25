// The Spanish page's screens, drawn. No browser: what can be read off the
// markup, which is the words, the language they're marked as, the names of the
// controls and what's switched on. Typing and moving are in e2e/spanish.spec.ts.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { problem, SKILLS, UNITS } from '../../gen/spanish/index.ts'
import type { Kind } from '../../gen/spanish/kit.ts'
import { blankAnswer, keyAnswer, kindsOf } from '../../gen/spanish/make.ts'
import { GRAPH } from '../../subjects/graph.ts'
import type { Took } from '../../subjects/lessons/sitting.ts'
import { spanishSittings as sit, type Sitting } from '../../subjects/spanish/course.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import { accented } from './accents.ts'
import { Question } from './Question.tsx'
import Spanish from './Spanish.tsx'
import { Hear, Sentence } from './Text.tsx'

const voice = vi.hoisted(() => ({ on: false }))
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
vi.mock('../../app/speech.ts', async (load) => ({ ...await load<typeof import('../../app/speech.ts')>(), currentVoice: (tongue?: string) => (voice.on && tongue === 'es' ? { lang: 'es-MX' } : null) }))

let store: EventStore
beforeAll(async () => {
  // A phone, as far as the row of letters asks.
  vi.stubGlobal('window', { ontouchstart: null, matchMedia: () => ({ matches: false }) })
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
})
beforeEach(() => { voice.on = false })
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'spanish', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const flat = (s: string) => s.replace(/[\s`]+/g, '')
const ask = (s: Sitting) => draw(<Question s={s} title="Practice" again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />)
const TOOK: Took = { ms: 1, vis: true, inp: 'pad' }

/** A sitting with one question of a kind on screen. */
function on(id: string, kind: Kind, seed: number): Sitting {
  const s = sit.startLesson(id, 'x')
  return { ...s, asks: [{ skill: id, kind, seed, how: 'lesson' }], at: 0, now: { ...s.now, answer: blankAnswer(problem(id, kind, seed)) } }
}
const type = (s: Sitting, typed: string) => sit.check(sit.typing(s, { typed }), TOOK)
/** One h1, no heading level skipped, every control named, every id once, and no autocorrect over Spanish. */
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/gs)) expect(/aria-label="[^"]+"/.test(b) || words(b).trim() !== '', `${where}: ${b}`).toBe(true)
  for (const [f] of html.matchAll(/<(?:input|textarea)[^>]*>/g)) for (const has of [/aria-label="[^"]+"/, /lang="es"/, /autoCorrect="off"/i, /autoCapitalize="none"/i, /spellCheck="false"/i, /autoComplete="off"/i]) expect(f, where).toMatch(has)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, id] of html.matchAll(/aria-labelledby="([^"]+)"/g)) expect(ids, where).toContain(id)
  expect(html, where).not.toContain('`')
}
/** What's marked as Spanish, run together. */
const spanish = (html: string) => {
  let out = ''; const open: boolean[] = []
  for (const [, tag, close, name, text] of html.matchAll(/(<(\/?)([a-z0-9]+)[^>]*>)|([^<]+)/gi)) {
    if (text !== undefined) { if (open.at(-1)) out += text } else if (close) open.pop()
    else if (!/^(input|br|img|path|circle|line|polyline|rect|textarea)$/.test(name) && !tag.endsWith('/>')) open.push(/ lang="es"/.test(tag) ? true : / lang="en"/.test(tag) ? false : open.at(-1) ?? false)
  }
  return words(out)
}
const LOUD = /points\b|streak|\blevel (up|\d)|great job|well done|awesome|—/i

describe('the page', () => {
  it('shows what’s next, practice, and all the skills with where they stand', () => {
    const html = draw(<Spanish />), text = words(html)
    sound(html, 'page')
    expect(text).toContain(`Next ${SKILLS[0].title} Open the lesson`); expect(text).toContain('This starts once a lesson is done.')
    for (const u of UNITS) { expect(text).toContain(u.title); for (const s of u.skills) expect(text).toContain(`${s.title} not started`) }
    expect(text).not.toMatch(LOUD)
  })
})

describe('a question', () => {
  it('of every kind in every skill: the ask, the English, Spanish marked as Spanish, a place to answer, and Check off until there’s something', () => {
    for (const s of SKILLS) for (const k of kindsOf(s)) for (const seed of [0, 1, 2]) {
      const st = on(s.id, k, seed), p = sit.problemNow(st), html = ask(st), text = words(html), es = spanish(html), where = `${s.id} ${k} ${seed}`
      sound(html, where)
      expect(flat(text), where).toContain(flat(p.ask)); expect(flat(text), where).toContain(flat(p.en))
      for (const x of p.ask.split('`').filter((_, i) => i % 2)) expect(flat(es), where).toContain(flat(x))
      const boxes = [...html.matchAll(/<(?:input|textarea)[^>]*aria-label="([^"]+)"/g)]
      expect(boxes, where).toHaveLength(k === 'means' || k === 'order' ? 0 : 1)
      if (k === 'means') for (const c of p.choices) expect(html, where).toMatch(new RegExp(`aria-pressed="false">${c.replace(/[.?()|]/g, '\\$&').replace(/'/g, '(?:&#x27;|\')').replace(/"/g, '&quot;')}<`))
      if (k === 'order') for (const w of p.words) expect(es, where).toContain(w)
      if (k === 'means' || k === 'change') expect(flat(es), where).toContain(flat(p.shown))
      if (k === 'form') for (const part of p.shown.split('___')) expect(flat(es), where).toContain(flat(part))
      if (boxes.length) { expect(html, where).toContain('aria-label="Letters to type"'); for (const l of ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡']) expect(html, where).toContain(`>${l}</button>`) } else expect(html, where).not.toContain('role="toolbar"')
      expect(html, where).toMatch(/<button[^>]*class="primary"[^>]*disabled=""[^>]*>Check/)
      expect(text, where).toContain('Show a hint'); expect(text, where).toContain('Show me')
      // The answer isn't on the page.
      if (k === 'say' || k === 'change') expect(flat(text), where).not.toContain(flat(p.whole))
      if (k === 'fix') expect(html, where).toContain(p.shown.replace(/"/g, '&quot;'))
    }
  }, 120_000)
  it('right, or shown: what works, marked as Spanish, and why', () => {
    for (const s of SKILLS) for (const k of kindsOf(s)) {
      const st = on(s.id, k, 1), p = sit.problemNow(st), right = sit.check(sit.typing(st, keyAnswer(p)), TOOK), html = ask(right), where = `${s.id} ${k}`
      sound(html, where)
      expect(words(html), where).toContain('Right.'); expect(words(html), where).toMatch(/Finish/); expect(html, where).not.toContain('role="toolbar"'); expect(words(html), where).not.toContain('Show me')
      const shown = ask(sit.showMe(st, TOOK))
      sound(shown, where)
      expect(flat(k === 'means' ? words(shown) : spanish(shown)), where).toContain(flat(k === 'means' ? p.key : p.whole))
      expect(words(shown), where).toContain('Another one like it comes at the end.')
    }
  }, 120_000)
  it('missed: both sentences, with what differs marked by more than its color, and Next', () => {
    const seed = Array.from({ length: 200 }, (_, i) => i).find((i) => problem('es.g.preterite', 'say', i).en.startsWith('I talked with'))!
    const html = ask(type(on('es.g.preterite', 'say', seed), 'Ayer hablo con mi maestro'))
    expect(html).toContain('<del class="es-off">hablo</del>'); expect(html).toContain('<ins class="es-fix">hablé</ins>')
    expect(words(html)).toContain('You wrote'); expect(words(html)).toContain('What works'); expect(words(html)).toMatch(/Next/)
  })
  it('one the page doesn’t know: a model, no miss, and a way to say it was right', () => {
    const seed = Array.from({ length: 200 }, (_, i) => i).find((i) => problem('es.g.yo', 'say', i).en.startsWith('I put my phone'))!
    const html = ask(type(on('es.g.yo', 'say', seed), 'guardo mi celular en mi bolsa')), text = words(html)
    expect(text).toContain('That’s not one this app knows.'); expect(spanish(html)).toContain('Pongo mi celular'); expect(text).toContain('I was right'); expect(text).toContain('Check'); expect(text).not.toContain('Finish')
  })
  it('says which “you” is meant, and what a rarer word means', () => {
    let you = 0, rare = 0
    for (const s of SKILLS) for (let i = 0; i < 6; i++) { const st = on(s.id, 'say', i), p = sit.problemNow(st), text = words(ask(st)); if (/\byou\b/i.test(p.en) && !p.en.includes('(')) { you++; expect(text).toContain('is one friend: tú') } for (const r of p.rare) { rare++; expect(flat(text)).toContain(flat(r)) } }
    expect(you).toBeGreaterThan(5); expect(rare).toBeGreaterThan(5)
  }, 60_000)
  it('offers to read the answer aloud only with a Spanish voice, and never before it’s over', () => {
    const st = on('es.g.preterite', 'say', 0), over = sit.showMe(st, TOOK)
    expect(words(ask(over))).not.toContain('Hear it')
    voice.on = true
    expect(words(ask(over))).toContain('Hear it'); expect(words(ask(st))).not.toContain('Hear it'); expect(draw(<Hear text="Hola" />)).toContain('<span lang="es">Hola</span>')
  })
})

describe('a lesson’s example', () => {
  it('has its words one by one, closed at first', () => {
    const html = draw(<ul><Sentence es="Tengo dos hermanos." en="I have two brothers." /></ul>)
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>Word by word/); expect(spanish(html)).toContain('Tengo dos hermanos.'); expect(words(html)).not.toContain('Hear it')
  })
})

describe('accents from any keyboard', () => {
  it('come from the letter before and a sign after it, and from nothing else', () => {
    for (const [a, sign, b] of [['a', "'", 'á'], ['e', '’', 'é'], ['O', '´', 'Ó'], ['n', '~', 'ñ'], ['N', '~', 'Ñ'], ['u', ':', 'ü'], ['u', "'", 'ú']]) expect(accented(a, sign)).toBe(b)
    for (const [a, k] of [['b', "'"], ['á', "'"], ['a', ':'], ['a', 'n'], [' ', '~'], ['a', '~']]) expect(accented(a, k)).toBeUndefined()
  })
})
