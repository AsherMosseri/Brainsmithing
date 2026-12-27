import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import type { Result } from '../../app/java-runner.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { check, start } from '../../gen/java/whole.ts'
import { GROUPS, PROGRAMS, programOf } from '../../gen/programs/bank.ts'
import { programAt, stepCode } from '../../gen/programs/kit.ts'
import { doneEvent, keptAs, OFFERED } from '../../subjects/programs/catalog.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { openLocal } from '../../sync/local.ts'
import type { KeptProgram } from '../../sync/programs.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import { KEYS } from './box.ts'
import { BLANK } from './own.ts'
import { OwnView } from './Own.tsx'
import { About, Page } from './Programs.tsx'
import { Found } from './Said.tsx'
import { announce, KEPT, NO_TYPING, NOT_KEPT } from './words.ts'
import { TRIES, WriteView, type WriteProps } from './Write.tsx'

// Drawn once, as things stand: a store is read, not watched.
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
let offered = true
vi.mock('../../games/catalog.ts', async (load) => ({ ...await load<typeof import('../../games/catalog.ts')>(), gamesOffered: () => offered }))

let store: EventStore
beforeAll(() => { vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false })) })
beforeEach(async () => {
  offered = true
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
})
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'programs', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const buttons = (html: string) => [...html.matchAll(/<button[^>]*>.*?<\/button>/gs)].map((m) => m[0])
const button = (html: string, name: string) => buttons(html).find((b) => plain(b).trim().startsWith(name))
/** What's in the page's live regions. */
const spoken = (html: string) => [...html.matchAll(/<(\w+)[^>]*role="(?:status|alert)"[^>]*>(.*?)<\/\1>/gs)].map((m) => plain(m[2]).trim()).filter(Boolean)
const tag = (html: string, name: string) => new RegExp(`<${name}[^>]*>`).exec(html)![0]

/** One h1, headings that don't skip a level, every control with a name, and every id once. */
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const b of buttons(html)) expect(plain(b).trim() || /aria-label="[^"]+"/.exec(b)?.[0], `${where}: ${b}`).toBeTruthy()
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, list] of html.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)) for (const id of list.split(' ')) expect(ids, where).toContain(id)
}
/** Nothing about points or grades, and none of the marks of a machine. */
const CALM = /\bscored?\b|grade|points\b|streak|level|great job|well done|awesome|\bAI\b|—|\bwrong\b|\bshould\b|incorrect/i

const none = new Map<string, KeptProgram>()
const page = (all = none, failing = false) => draw(<Page all={all} failing={failing} onOpen={nothing} onGo={nothing} onOwn={nothing} onBlank={nothing} />)
const tip = programOf('tip')!
const kept = (x: Partial<KeptProgram> = {}): KeptProgram => ({ id: keptAs(tip), text: programAt(tip, x.step ?? 0), step: 0, far: x.step ?? 0, at: 1, ...x })
const STILL = { came: null, busy: null, slow: false, out: '', stop: nothing } as const
type View = Parameters<typeof WriteView>[0]
const write = (x: KeptProgram = kept(), bench: Partial<View['bench']> = {}, more: Partial<WriteProps> = {}) => draw(<WriteView p={tip} kept={x} unkept={false} onKeep={nothing} onOut={nothing} bench={{ ...STILL, ...bench }} onRun={nothing} onCheck={nothing} onStep={nothing} {...more} />)
const own = (x: Partial<KeptProgram> = {}, bench: Partial<View['bench']> = {}, unkept = false) => draw(<OwnView kept={{ id: 'own.1', name: 'Dice', text: BLANK, step: 0, far: 0, at: 1, ...x }} unkept={unkept} onKeep={nothing} onDelete={() => Promise.resolve(true)} onOut={nothing} bench={{ ...STILL, ...bench }} onRun={nothing} />)
const now = () => performance.now()
/** What the worker would bring back for this text. */
const ran = (src: string) => ({ came: { src, r: { k: 'ran', outcome: start(src, { now }) } as Result } })
const checked = (src: string, step: number) => ({ came: { src, r: { k: 'checked', checks: check(src, tip.steps[step].checks, { now }) } as Result } })

describe('the page', () => {
  it('has one to begin with, every other under its heading, and a blank page', () => {
    const html = page(), text = plain(html)
    sound(html, 'the page'); expect(text).not.toMatch(CALM)
    expect(text).toContain(`Start with this program ${OFFERED[0].title}`); expect(button(html, 'Write it')).toMatch(/class="primary"/); expect(button(html, 'Start a blank page')).toBeDefined()
    for (const g of GROUPS) expect(html).toContain(`<h3>${g.title}</h3>`)
    for (const p of PROGRAMS) expect(button(html, p.title), p.id).toBeDefined()
    // Said once, and where the code is kept.
    expect(text.split(NO_TYPING)).toHaveLength(2); expect(text).toContain(KEPT)
  })
  it('goes on with the one that was begun, at its step, and marks the ones that are done', async () => {
    await store.record(doneEvent(store.derived, PROGRAMS[1]))
    const html = page(new Map([[keptAs(tip), kept({ step: 1 })]])), text = plain(html)
    expect(text).toContain(`Go on with ${tip.title} You’re at step 2 of ${tip.steps.length}.`); expect(button(html, 'Go on')).toBeDefined()
    expect(plain(button(html, PROGRAMS[1].title)!)).toMatch(/done\s*$/); expect(plain(button(html, tip.title)!)).toContain(`step 2 of ${tip.steps.length}`)
  })
  it('lists someone’s own, the latest first', () => {
    const x = (id: string, name: string, at: number): [string, KeptProgram] => [id, { id, name, text: '', step: 0, far: 0, at }]
    const text = plain(page(new Map([x('own.1', 'First', 1), x('own.2', 'Second', 2)])))
    expect(text.indexOf('Second')).toBeGreaterThan(0); expect(text.indexOf('Second')).toBeLessThan(text.indexOf('First'))
  })
  it('offers none to go on with once all are done, and all of them still', async () => {
    for (const p of PROGRAMS) await store.record(doneEvent(store.derived, p))
    const html = page()
    sound(html, 'all done'); expect(plain(html)).toContain('All of them'); expect(plain(html)).not.toMatch(/Start with this|Or pick/)
  })
  it('says when the device isn’t saving', () => { const text = plain(page(none, true)); expect(text).toContain(NOT_KEPT); expect(text).not.toContain(KEPT) })
  it('is over for the night when lessons are: it says so, and nothing opens', () => {
    store.derived.lastEnd = { day: 1, left: 0 }; offered = false
    const html = page(new Map([['own.1', { id: 'own.1', name: 'Dice', text: '', step: 0, far: 0, at: 1 }]]))
    expect(spoken(html).join()).toContain('It’s late enough that this is done for today. Your code keeps until tomorrow.')
    for (const b of buttons(html).slice(1)) expect(b).toMatch(/aria-disabled="true"/)
  })
})

describe('before a program', () => {
  it('says what it will do and shows what it prints', () => {
    for (const p of PROGRAMS) {
      const html = draw(<About p={p} kept={undefined} onStart={nothing} onOut={nothing} />)
      sound(html, p.id); expect(plain(html)).toContain(p.does.replace(/\s+/g, ' ')); expect(button(html, 'Start')).toMatch(/class="primary"/)
    }
  })
  it('goes on where it was left', () => {
    const html = (x: KeptProgram) => draw(<About p={tip} kept={x} onStart={nothing} onOut={nothing} />)
    expect(button(html(kept({ step: 1 })), 'Go on with step 2')).toBeDefined(); expect(button(html(kept({ step: tip.steps.length })), 'Open it')).toBeDefined()
  })
})

describe('writing one', () => {
  it('every step of every program: what to add, an example, the box, and none of the answer', () => {
    for (const p of PROGRAMS) p.steps.forEach((s, n) => {
      const x = { ...kept(), id: keptAs(p), text: programAt(p, n), step: n, far: n }, html = write(x, {}, { p }), text = plain(html), where = `${p.id} ${n + 1}`
      sound(html, where)
      for (const w of [s.title, s.add.replaceAll('`', ''), `Step ${n + 1} of ${p.steps.length}`]) expect(text.replace(/ (?=[.,:;’)])/g, ''), where).toContain(w.replace(/\s+/g, ' ').replace(/ (?=[.,:;’)])/g, ''))
      expect(spoken(html), where).toEqual([]); expect(button(html, 'Check'), where).toMatch(/class="primary"/); expect(button(html, 'Run'), where).toMatch(/class="secondary"/)
      expect(button(html, 'Show a hint'), where).toBeDefined(); expect(text, where).not.toContain('One way to write it'); expect(button(html, 'See one way')).toBeUndefined()
    })
  })
  it('the box: a number for every line, and nothing a phone would do to words', () => {
    const html = write(), box = tag(html, 'textarea'), n = programAt(tip, 0).split('\n').length
    for (const x of ['wrap="off"', 'autoCapitalize="none"', 'autoCorrect="off"', 'spellCheck="false"', 'autoComplete="off"', 'aria-label="Your program"', 'aria-describedby="pg-tab"', `rows="${n}"`]) expect(box.toLowerCase()).toContain(x.toLowerCase())
    expect(/<div class="pg-nums" aria-hidden="true">(.*?)<\/div>/.exec(html)![1].match(/<span/g)).toHaveLength(n)
    expect(plain(html)).toContain('To leave the box, press Esc and then Tab.')
    expect(new Set(KEYS.map(([k]) => k)).size).toBe(KEYS.length)
  })
  it('shows what it printed, and says it once', () => {
    const src = programAt(tip, tip.steps.length), html = write(kept({ text: src }), ran(src))
    sound(html, 'ran'); expect(plain(html)).toContain('What it printed'); expect(plain(html)).toContain('It ran to the end.')
    expect(spoken(html)).toHaveLength(1); expect(spoken(html)[0]).toMatch(/^It printed \d+ lines?: /)
    expect(html).toMatch(/<pre class="pg-out" tabindex="0" role="group" aria-label="What it printed">/i)
  })
  it('names the line of an error, marks it, and offers the way to it', () => {
    const src = programAt(tip, 0).replace(/;(?=\n)/, ''), html = write(kept({ text: src }), ran(src)), line = Number(/Line (\d+)/.exec(plain(html))![1])
    sound(html, 'an error'); expect(plain(html)).toContain('It doesn’t run yet'); expect(button(html, `Go to line ${line}`)).toBeDefined(); expect(html).toContain(`<span class="bad">${line}</span>`)
    // Once it's been changed, that was before.
    const after = write(kept({ text: `${src} ` }), ran(src))
    expect(plain(after)).toContain('This was before your last change.'); expect(after).not.toContain('class="bad"')
  })
  it('shows every check, and for the first that doesn’t pass what went in, came out and was expected', () => {
    const src = programAt(tip, 0), html = write(kept({ text: src }), checked(src, 0)), text = plain(html)
    sound(html, 'checks'); expect(text).not.toMatch(CALM); expect(text).toContain('What was expected'); expect(button(html, 'Check')).toBeDefined(); expect(html.match(/pg-failed/g)).toHaveLength(1)
  })
  it('says what a check gave the program to start with, and shows a line that has no place there', () => {
    const guess = programOf('guess')!, src = programAt(guess, 4).replace('System.out.println("Not this time.");', 'System.out.println("Not this time.");\n      System.out.println("It took -1 guesses.");')
    const html = draw(<Found checks={check(src, guess.steps[3].checks, { now })} stale={false} onLine={nothing} />), text = plain(html)
    expect(text).toContain('The whole program, when the guesses are 50 and 25'); expect(text).toMatch(/A line with no place there It took -1 guesses\./); expect(text).not.toContain('A line that isn’t there yet')
    // What it's given then isn't one of the lines to print.
    expect(plain(write(kept({ id: 'the.guess', text: src, step: 3 }), {}, { p: guess }))).not.toContain('25: higher')
  })
  it('sets the code words of a message apart, and reads them out without their marks', () => {
    const r: Result = { k: 'checked', checks: check(programAt(tip, 1).replace('static double tip', 'double tip'), tip.steps[0].checks, { now }) }, html = write(kept(), { came: { src: '', r } })
    expect(html).toContain('Write <code class="jv-in">static</code> in front of <code class="jv-in">tip</code>.'); expect(announce(r)).toContain('Line 2: Write static in front of tip.')
    // A stray mark of the learner's own is left as it is.
    expect(plain(write(kept(), ran('class A { ` }')))).toContain('the character ` here')
  })
  it('passes to the next step only for the text that was checked', () => {
    const src = programAt(tip, 1), html = write(kept({ text: src }), checked(src, 0))
    sound(html, 'passes'); expect(plain(html)).toContain('Every check passes'); expect(button(html, 'Next step')).toMatch(/class="primary"/); expect(button(html, 'Check')).toBeUndefined()
    // And now there's something to compare with.
    expect(button(html, 'See one way to write it')).toBeDefined()
    expect(button(write(kept({ text: `${src} ` }), checked(src, 0)), 'Next step')).toBeUndefined()
    const last = tip.steps.length - 1, all = programAt(tip, last + 1)
    expect(button(write(kept({ text: all, step: last }), checked(all, last)), 'Finish')).toBeDefined()
  })
  it('opens hints one at a time, in their order', () => {
    const seen = ['The idea', 'One run, looked at closely', 'Another problem like it']
    for (const n of [0, 1, 2, 3]) {
      const html = write(kept({ hints: { 0: n } }))
      sound(html, `${n} hints`); seen.forEach((h, i) => expect(html.includes(`<h2 class="skill">${h}</h2>`), `${n}: ${h}`).toBe(i < n))
      expect(button(html, n ? 'Another hint' : 'Show a hint') !== undefined).toBe(n < 3)
    }
  })
  it('offers one way to write it after real tries and every hint, and not before', () => {
    const way = (hints: number, tries: number) => button(write(kept({ hints: { 0: hints }, tries: { 0: tries } })), 'See one way') !== undefined
    expect([way(3, TRIES), way(3, TRIES - 1), way(2, 9), way(0, 0)]).toEqual([true, false, false, false])
    expect(plain(write(kept({ hints: { 0: 3 } })))).toContain('After a few different tries, one way to write it is offered here too.')
    // Another step's tries are its own.
    expect(button(write(kept({ step: 1, hints: { 0: 3 }, tries: { 0: 9 } })), 'See one way')).toBeUndefined()
    expect(stepCode(tip.steps[0]).length).toBeGreaterThan(0)
  })
  it('ends with changes to try and nothing to check', () => {
    const n = tip.steps.length, html = write(kept({ step: n })), text = plain(html)
    sound(html, 'make it yours'); expect(text).toContain('Make it yours'); for (const y of tip.yours) expect(text).toContain(y)
    expect(button(html, 'Check')).toBeUndefined(); expect(button(html, 'Run')).toMatch(/class="primary"/); expect(button(html, 'Show a hint')).toBeUndefined()
  })
  it('goes back a step, and on only to where it’s been', () => {
    expect(button(write(), 'The step before')).toBeUndefined(); expect(button(write(), 'The step after')).toBeUndefined()
    const html = write(kept({ step: 1, far: 2 }))
    expect(button(html, 'The step before')).toBeDefined(); expect(button(html, 'The step after')).toBeDefined(); expect(button(html, 'Start this program over')).toBeDefined()
  })
  it('while it runs: nothing changes at first, and then there’s a Stop, with what’s printed so far', () => {
    expect(button(write(kept(), { busy: 'run' }), 'Run')).toMatch(/aria-disabled="true"/)
    const html = write(kept(), { busy: 'run', slow: true, out: 'x\n' })
    expect(button(html, 'Stop')).not.toMatch(/aria-disabled/); expect(button(html, 'Check')).toMatch(/aria-disabled="true"/); expect(plain(html)).toContain('What it prints'); expect(spoken(html)).toEqual([])
    const after = write(kept(), { came: { src: kept().text, r: { k: 'halted', out: 'x\n' } } })
    expect(plain(after)).toContain('Stopped'); expect(spoken(after)).toEqual(['Stopped.'])
    expect(plain(write(kept(), { came: { src: '', r: { k: 'lost' } } }))).toContain('It didn’t run')
  })
  it('says when the device isn’t saving', () => { expect(spoken(write(kept(), {}, { unkept: true }))).toEqual([NOT_KEPT]) })
})

describe('the blank page', () => {
  it('has a name to change, the box, Run, and nothing to check', () => {
    const html = own(), text = plain(html)
    sound(html, 'blank'); expect(text).not.toMatch(CALM); expect(text).toContain('A program of your own'); expect(html).toContain('value="Dice"')
    expect(button(html, 'Run')).toMatch(/class="primary"/); expect(button(html, 'Check')).toBeUndefined(); expect(button(html, 'Copy the code')).toBeDefined(); expect(button(html, 'Delete this program')).toBeDefined()
    expect(spoken(own({}, {}, true))).toEqual([NOT_KEPT])
  })
  it('runs as it stands, with nothing in it', () => { const html = own({}, ran(BLANK)); sound(html, 'blank ran'); expect(plain(html)).toContain('It ran to the end, and printed nothing.') })
  it('says what this app doesn’t know as its own lack', () => {
    const src = BLANK.replace('    \n', '    Scanner in = new Scanner(System.in);\n'), html = own({ text: src }, ran(src))
    sound(html, 'scanner'); expect(plain(html)).toContain('This app can’t run that'); expect(plain(html)).toContain('This app’s Java doesn’t know Scanner.')
  })
})
