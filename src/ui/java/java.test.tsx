// The Java page's screens, drawn. No browser: what can be read off the markup,
// which is the words, the names of the controls and what's switched on. Typing
// and moving are in e2e/java.spec.ts.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { answerText, kindsOf, problem, SKILLS, UNITS } from '../../gen/java/index.ts'
import { KINDS, type Kind } from '../../gen/java/kit.ts'
import { keyAnswer } from '../../gen/java/program.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { check, hint, problemNow, showMe, startCheck, startLesson, typing, type Sitting, type Took } from '../../subjects/java/sitting.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import Java from './Java.tsx'
import { Question } from './Question.tsx'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))

let store: EventStore
beforeAll(async () => {
  // A phone, as far as the row of signs asks.
  vi.stubGlobal('window', { ontouchstart: null, matchMedia: () => ({ matches: false }) })
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
})
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'java', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const flat = (s: string) => s.replace(/\s+/g, '')
const ask = (s: Sitting) => draw(<Question s={s} title="Practice" again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />)
const TOOK: Took = { ms: 1, vis: true, inp: 'pad' }

/** A sitting with one question of a kind on screen. */
function on(id: string, kind: Kind, seed: number): Sitting {
  const s = startLesson(id, 'x'), p = problem(id, kind, seed)
  return { ...s, asks: [{ skill: id, kind, seed, how: 'lesson' }], at: 0, now: { ...s.now, answer: { typed: kind === 'says' ? [''] : p.key.map(() => ''), ...(kind === 'order' ? { order: p.start } : {}) } } }
}
/** One h1, no heading level skipped, every control named, every id once. */
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/gs)) expect(/aria-label="[^"]+"/.test(b) || words(b).trim() !== '', `${where}: ${b}`).toBe(true)
  for (const [f] of html.matchAll(/<(?:input|textarea)[^>]*>/g)) {
    expect(f, where).toMatch(/aria-label="[^"]+"/)
    expect(f, where).toMatch(/autoCorrect="off"/i); expect(f, where).toMatch(/autoCapitalize="none"/i); expect(f, where).toMatch(/spellCheck="false"/i); expect(f, where).toMatch(/autoComplete="off"/i)
  }
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, id] of html.matchAll(/aria-labelledby="([^"]+)"/g)) expect(ids, where).toContain(id)
}
const LOUD = /points\b|streak|\blevel (up|\d)|great job|well done|awesome|—/i

describe('the page', () => {
  it('shows what’s next, practice, and all the skills with where they stand', () => {
    const html = draw(<Java />), text = words(html)
    sound(html, 'page')
    expect(text).toContain('Next Making a variable Open the lesson'); expect(text).toContain('This starts once a lesson is done.')
    for (const u of UNITS) { expect(text).toContain(u.title); for (const s of u.skills) expect(text).toContain(s.title) }
    // Only the next lesson's unit is unfolded, and nothing says what hasn't been done.
    expect(html.match(/<details[^>]* open=""/g)).toHaveLength(1); expect(text).not.toContain('not started')
    expect(text).not.toMatch(LOUD)
  })
})

describe('a question', () => {
  it('of every kind in every skill: the ask, the code, named places to type, signs, hints, and Check off until there’s something', () => {
    for (const s of SKILLS) for (const k of kindsOf(s)) for (const seed of [0, 1, 2]) {
      const st = on(s.id, k, seed), p = problemNow(st), html = ask(st), text = words(html), where = `${s.id} ${k} ${seed}`
      sound(html, where)
      expect(flat(text), where).toContain(flat(p.draft.ask))
      for (const row of p.lines) for (const x of row) if (typeof x === 'string') expect(flat(text), where).toContain(flat(x))
      const boxes = [...html.matchAll(/<(?:input|textarea)[^>]*aria-label="([^"]+)"/g)].map((m) => m[1])
      expect(boxes, where).toHaveLength(k === 'fix' ? 0 : k === 'says' ? 1 : p.key.length)
      expect(new Set(boxes).size, where).toBe(boxes.length)
      if (k === 'fix') expect([...html.matchAll(/Change line \d+/g)], where).toHaveLength(p.lines.filter((r) => r.join('').trim()).length)
      if (k === 'order') expect([...html.matchAll(/aria-label="Move line \d+ (up|down)"/g)], where).toHaveLength(p.lines.length * 2)
      expect(html, where).toContain('role="toolbar"')
      expect(html, where).toMatch(/<button[^>]*class="primary"[^>]*disabled=""[^>]*>Check/)
      expect(text, where).toContain('Show a hint'); expect(text, where).toContain('Show me')
      // The answer isn't on the page, but for an override, whose first line is the one above it by its nature.
      if (k === 'write' && s.id !== 'cs.java.override') expect(flat(text), where).not.toContain(flat(p.key[0]))
    }
  }, 60_000)
  it('with several lines to write has one box for them, says what Enter does, and hands them over one hint at a time', () => {
    let st = on('cs.java.whole-count', 'write', 0)
    const p = problemNow(st), lines = p.key[0].split('\n'), html = ask(st)
    expect(html).toMatch(/<textarea[^>]*rows="5"[^>]*class="jv-blank jv-whole jv-long"[^>]*aria-label="Your lines, from line 2 on"/); expect(words(html)).toContain('Enter starts a new line.')
    for (let i = 0; i < 3; i++) st = hint(st)
    const text = words(ask(st))
    expect(text).toContain('One way to go about it'); expect(text).toContain('One run, a step at a time'); expect(text).toContain('The first line'); expect(flat(text)).toContain(flat(lines[0])); expect(flat(text)).not.toContain(flat(lines.at(-1)!))
    // What works is shown as lines like any others, each with its number.
    const shown = ask(showMe(st, TOOK))
    for (const l of lines) expect(flat(words(shown))).toContain(flat(l))
    expect([...shown.matchAll(/jv-marked/g)]).toHaveLength(lines.length)
    sound(shown, 'shown')
  })
  it('that quotes Java, or is about a bigger program, shows all of it', () => {
    const quoted = on('cs.java.trace', 'fix', 0), text = words(ask(quoted))
    expect(text).toContain('What Java said'); expect(text).toContain('Index 3 out of bounds for length 3')
    expect(words(ask(on('cs.java.print-check', 'fix', 0)))).toContain('What it printed for 5 and 4')
    const big = on('cs.java.who-calls', 'write', 1), html = ask(big)
    sound(html, 'big')
    for (const x of problemNow(big).draft.parts!) { expect(words(html)).toContain(x.title); for (const l of x.code.split('\n')) expect(flat(words(html))).toContain(flat(l)) }
    expect(problemNow(big).draft.parts).toHaveLength(3)
  })
  it('keeps each row of a grid in one piece, in code and printed, and short enough for the smallest phone', () => {
    // At 320 px a line of code has 25 characters of 16 px, two fewer from its second line on, and a printed line has 27.
    const seen = { code: 0, out: 0 }
    for (const s of UNITS[16].skills) for (const k of kindsOf(s)) for (let seed = 0; seed < 6; seed++) {
      const st = on(s.id, k, seed), p = problemNow(st)
      const html = ask(check(typing(st, k === 'says' ? { typed: [answerText(p)] } : keyAnswer(p)), TOOK))
      const bare = html.replace(/<span class="jv-row">(.*?(?:<span[^>]*>[^<]*<\/span>[^<]*)*)<\/span>/g, (_, row: string) => { const text = words(row); expect(text.length, `${s.id}: ${text}`).toBeLessThanOrEqual(22); seen[text[0] === '{' ? 'code' : 'out']++; return text.replace(/ /g, '') })
      // With its rows closed up, no grid has a space left inside one.
      expect(words(bare), s.id).not.toMatch(/\[\[[^\]]* |\{\{[^}]* /)
    }
    expect(seen.code).toBeGreaterThan(20); expect(seen.out).toBeGreaterThan(20)
  })
  it('says what came of a try, and shows an answer that works after the second miss', () => {
    for (const k of KINDS) {
      const s = SKILLS.find((x) => kindsOf(x).includes(k))!, st = on(s.id, k, 1), p = problemNow(st)
      const right = check(typing(st, k === 'says' ? { typed: [answerText(p)] } : keyAnswer(p)), TOOK), html = ask(right)
      sound(html, k)
      expect(words(html), k).toContain('Right.'); expect(words(html), k).toMatch(/Finish/); expect(html, k).not.toContain('role="toolbar"'); expect(words(html), k).not.toContain('Show me')
      const shown = words(ask(showMe(st, TOOK)))
      expect(flat(shown), k).toContain(flat(k === 'fix' ? p.bug!.right : answerText(p).split(' … ')[0]))
      expect(shown, k).toContain('Another one like it comes at the end.')
    }
    const st = on('cs.java.variable', 'write', 0), wrong = check(typing(st, { typed: ['int zzz = true;'] }), TOOK)
    expect(words(ask(wrong))).toContain('Not yet.'); expect(words(ask(wrong))).toContain('One more try, then the answer shows.'); expect(words(ask(wrong))).not.toContain('One that works')
    // The same again changes nothing.
    expect(words(ask(check(wrong, TOOK)))).toBe(words(ask(wrong)))
    expect(words(ask(check(typing(wrong, { typed: ['int zz = true;'] }), TOOK)))).toContain('One that works')
    expect(words(ask(hint(st)))).toContain('The idea')
  })
  it('sets code words in the question in the code font, and shows no backtick', () => {
    const html = ask(on('cs.java.variable', 'write', 0))
    expect(html).toMatch(/<h1[^>]*>Write one line that makes an <code class="jv-in">int<\/code> named <code class="jv-in">\w+<\/code>/); expect(html).not.toContain('`')
  })
  it('says what form is wanted when a line works another way, and that it isn’t counted', () => {
    const seed = Array.from({ length: 40 }, (_, i) => i).find((i) => /^\w+ \+= \w+;$/.test(problem('cs.java.shorthand', 'write', i).key[0]))!
    const st = on('cs.java.shorthand', 'write', seed), [, x, y] = /^(\w+) \+= (\w+);$/.exec(problemNow(st).key[0])!
    const text = words(ask(check(typing(st, { typed: [`${x} = ${x} + ${y};`] }), TOOK)))
    expect(text).toContain('Almost.'); expect(text).toContain('That works.'); expect(text).toContain('That one isn’t counted. Try it again.'); expect(text).not.toContain('Not yet.')
  })
  it('of “I know this” has no hints, and ends at a miss', () => {
    const st = startCheck('cs.java.variable', 'x'), text = words(ask(st))
    expect(text).not.toContain('Show a hint'); expect(text).toContain('Show me')
    expect(words(ask(showMe(st, TOOK)))).toMatch(/Finish/); expect(words(ask(showMe(st, TOOK)))).not.toContain('comes at the end')
  })
  it('says when the device isn’t saving, and only then', () => {
    const st = on('cs.java.variable', 'write', 0), of = (unkept: boolean) => draw(<Question s={st} title="Practice" again={false} unkept={unkept} onChange={nothing} onStop={nothing} onNext={nothing} />)
    expect(words(of(true))).toContain('This device isn’t saving right now.'); expect(words(of(false))).not.toContain('saving')
    // There from the start, so a screen reader hears it change.
    expect(of(false)).toMatch(/<p role="status"/)
  })
})
