// Every writing screen, drawn for every task. No browser: what can be read off
// the markup, which is the words, the names and what's switched on.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../app/boot.ts'
import { day, writingSeed } from '../../e2e/writing-seed.ts'
import { fold } from '../engine/fold.ts'
import { createSchedulers } from '../engine/fsrs.ts'
import { rng } from '../engine/rng.ts'
import { ENGLISH_SKILLS } from '../gen/english/map.ts'
import { MATH_SKILLS } from '../gen/math/map.ts'
import { startingText, wordsAsked, type Task } from '../gen/writing/kit.ts'
import '../gen/writing/load-now.ts'
import { allTasks } from '../gen/writing/writing.ts'
import { GRAPH } from '../subjects/graph.ts'
import { finishedEvent } from '../subjects/writing/finish.ts'
import { writingStats } from '../subjects/writing/stats.ts'
import type { Stored } from '../sync/events.ts'
import { openLocal } from '../sync/local.ts'
import { MAX_CHARS, PieceStore, type Draft } from '../sync/pieces.ts'
import { EventStore } from '../sync/store.ts'
import { Ctx } from './ctx.tsx'
import { previewPlan } from './session.ts'
import { MyWritingScreen } from './MyWriting.tsx'
import { REAL_NOTE, WritePiece } from './Write.tsx'
import { WriteScreen } from './WriteSomething.tsx'
import { WritingSection } from './WritingStats.tsx'

// Drawn once, as things stand: a store is read, not watched.
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))

const NOW = Date.now()
let store: EventStore
/** A device where a session has ended, so "Write something" is offered at any hour (no bedtime is set). */
const fresh = async () => {
  const idb = new IDBFactory(), s = await EventStore.open({ local: await openLocal('a', idb), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next, pieces: await PieceStore.open('b', idb), now: () => NOW })
  await s.record({ k: 'ss', phase: 'start', len: 10 })
  await s.record({ k: 'ss', phase: 'end', left: 0 })
  return s
}
beforeAll(async () => { store = await fresh() })
const draw = (what: ReactNode, s = store) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store: s } as unknown as Booted, router: { current: () => 'write', go: () => undefined, subscribe: () => () => undefined, stop: () => undefined }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const nothing = () => undefined
const piece = (task: Task, x: { later?: boolean; aside?: boolean } = {}) => draw(<WritePiece task={task} store={store.pieces!} writer={store.writer} out="Pause" onOut={nothing} onBegan={nothing} onDone={async () => undefined} onLater={x.later ? nothing : undefined} onAside={x.aside ? nothing : undefined} />)
/** The screen a draft opens on. */
const at = async (task: Task, d: Partial<Draft>, x?: { later?: boolean; aside?: boolean }) => { await store.pieces!.keepDraft({ task: task.id, text: task.examples[0].paras.join('\n\n'), stage: 'write', ticks: [], at: 1, ...d }); const html = piece(task, x); await store.pieces!.dropDraft(task.id); return html }
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const flat = (s: string) => s.replace(/\s+/g, ' ')
const button = (html: string, name: string) => [...html.matchAll(/<button[^>]*>.*?<\/button>/g)].map((m) => m[0]).find((b) => words(b).trim().startsWith(name))

/** One h1, headings that don't skip a level, and every control with a name. */
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/g)) expect(words(b).trim(), `${where}: ${b}`).not.toBe('')
  // Every id once, and what points at one finds it.
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, list] of html.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)) for (const id of list.split(' ')) expect(ids, where).toContain(id)
}
/** Nothing about points, clocks or grades, and none of the marks of a machine. */
const CALM = /score|grade[sd]?\b(?! and)|points\b|streak|level|great job|well done|awesome|\bAI\b|—|!/i

describe('writing a piece', () => {
  it('shows the whole task: what, for whom, from what, what to include, how long, and the one idea', () => {
    for (const t of allTasks()) {
      const html = piece(t, { aside: true }), text = words(html)
      sound(html, t.id)
      for (const x of [t.title, t.to, wordsAsked(t.words), t.teach.idea, t.teach.before, t.teach.after, ...t.ask, ...t.include, ...t.sources.flatMap((s) => [s.title, ...s.paras])]) expect(text, `${t.id}: ${x}`).toContain(flat(x))
      expect(text.includes(REAL_NOTE), t.id).toBe(t.real === true)
      expect(text).toContain('Not this one')
      expect(text).toContain('you can stop part-way and come back')
      expect(button(html, 'Start writing')).toBeDefined()
      // The models wait until something is written.
      expect(text, t.id).not.toContain(flat(t.examples[0].paras[0]).slice(0, 60))
    }
  })
  it('opens a draft where it was left', async () => {
    const [t] = allTasks()
    expect(words(await at(t, { stage: 'look' }))).toContain('What you wrote')
    expect(words(await at(t, { stage: 'examples' }))).toContain('Two ways to do it')
    expect(words(await at(t, { stage: 'again', first: 'One.' }))).toContain('Second version')
    expect(await at(t, { text: 'Half a sentence' })).toMatch(/<textarea[^>]*>Half a sentence<\/textarea>/)
  })
  it('has a plain page to write on: the browser’s spelling check left alone, a count, and no way on until there’s something to look at', async () => {
    for (const t of allTasks()) {
      const html = await at(t, {}, { later: true })
      sound(html, t.id)
      expect(html).toMatch(/<textarea[^>]*aria-label="Your writing"/)
      expect(html).not.toMatch(/spellcheck|autocorrect|autocapitalize/i)
      expect(button(html, 'Look it over')).not.toContain('disabled')
      expect(button(html, 'Finish it later')).toBeDefined()
      // A draft to fix is there to start with, and as it stands isn't the writer's yet.
      expect(button(await at(t, { text: startingText(t) }), 'Look it over'), t.id).toContain('disabled')
      expect(button(await at(t, { text: '  \n ' }), 'Look it over')).toContain('disabled')
    }
    const [t] = allTasks(), long = await at(t, { text: 'word '.repeat(MAX_CHARS / 5 + 20) })
    expect(button(long, 'Look it over')).toContain('disabled')
    expect(words(long)).toContain('That’s 100 characters more than a piece here can hold. Nothing is lost')
  })
  it('looks it over beside the questions, with what a check found said as hints', async () => {
    for (const t of allTasks()) {
      const html = await at(t, { stage: 'look', ticks: [1] }), text = words(html)
      sound(html, t.id)
      for (const q of t.checks) expect(text, t.id).toContain(flat(q))
      expect([...html.matchAll(/<input type="checkbox"( checked="")?/g)].map((m) => m[1] !== undefined), t.id).toEqual(t.checks.map((_, i) => i === 1))
      // A model has nothing to point out.
      expect(text, t.id).toContain('Nothing else stood out.')
    }
    const html = words(await at(allTasks()[0], { stage: 'look', text: 'The the bike lane, it is very very good and it is basically a thing that is good' }))
    expect(html).toContain('These are hints from simple rules, not marks. Keep whatever you meant.')
  })
  it('then shows both examples with their notes, and offers a second version without asking for one', async () => {
    for (const t of allTasks()) {
      const html = await at(t, { stage: 'examples' }, { later: true }), text = words(html)
      sound(html, t.id)
      for (const e of t.examples) for (const x of [e.way, ...e.paras, ...e.notes.flatMap((n) => [n.line, n.why])]) expect(text, `${t.id}: ${x}`).toContain(flat(x))
      expect(button(html, 'I’m done')).not.toContain('disabled')
      expect(button(html, 'Revise mine')).toBeDefined()
      expect(button(html, 'Finish it later')).toBeDefined()
    }
    const again = await at(allTasks()[0], { stage: 'again', first: 'The first.', text: 'The first.', ticks: [0] })
    // A second version starts from the first, and can be left as it is.
    expect(button(again, 'Done')).not.toContain('disabled')
    expect(again).toMatch(/>The first\.<\/textarea>/)
  })
  it('says nothing of scores, clocks or grades, and nothing with an exclamation mark', async () => {
    const t = allTasks()[0], own = [t.title, t.to, t.teach.idea, t.teach.before, t.teach.after, ...t.ask, ...t.include, ...t.checks, ...t.sources.flatMap((s) => [s.title, ...s.paras]), ...t.examples.flatMap((e) => [e.way, ...e.paras, ...e.notes.flatMap((n) => [n.line, n.why])])].map(flat)
    for (const html of [piece(t, { aside: true }), await at(t, {}, { later: true }), await at(t, { stage: 'look' }), await at(t, { stage: 'examples' })]) {
      let text = words(html)
      for (const x of own) text = text.replaceAll(x, '')
      expect(text).not.toMatch(CALM)
    }
  })
})

describe('the lists', () => {
  it('where writing can’t be kept, nothing says it’s gone, the day doesn’t plan any, and a day with somewhere to keep it does', async () => {
    const seed = writingSeed(MATH_SKILLS, ENGLISH_SKILLS, { len: 20 }) as unknown as Stored[], sch = await createSchedulers()
    const bare = await EventStore.open({ local: await openLocal('bare', new IDBFactory()), sch, graph: GRAPH, random: rng('bare').next, now: () => NOW })
    const html = draw(<MyWritingScreen />, bare)
    sound(html, 'mine, not opened')
    expect(words(html)).toContain('Nothing has been deleted.')
    expect(words(html)).not.toContain('Nothing here yet')
    const d = fold(sch, seed, undefined, GRAPH), line = (keeps?: boolean) => previewPlan(d, sch, 'waaaaa', day(1), keeps).line
    expect([line(), line(true)].every((x) => x.includes('a short piece of writing'))).toBe(true)
    expect(line(false)).not.toContain('writing')
  })
  it('"Write something" suggests one, lists the rest by length, and puts a draft on top', async () => {
    const s = await fresh(), t = allTasks().find((x) => x.size === 3)!
    let html = draw(<WriteScreen />, s)
    sound(html, 'write')
    for (const x of ['A good next one', 'A sentence or two', 'A short paragraph', 'About half a page', 'About a page', 'My writing', ...allTasks().map((y) => y.title)]) expect(words(html), x).toContain(flat(x))
    expect(words(html)).not.toContain('Go on with')
    await s.pieces!.keepDraft({ task: t.id, text: 'Four words so far', stage: 'write', ticks: [], at: 1 })
    html = draw(<WriteScreen />, s)
    expect(words(html)).toMatch(new RegExp(`Go on with ${t.title.replace(/[?.]/g, '\\$&')} 4 words so far, on this device\\.`))
    expect(words(html).split(flat(t.title))).toHaveLength(2)
  })
  it('one new piece a day: after it, only a draft can be gone on with', async () => {
    const s = await fresh(), [a, b] = allTasks()
    await s.pieces!.keepDraft({ task: b.id, text: 'Going', stage: 'write', ticks: [], at: 1 })
    await s.record(finishedEvent(s.derived, a.id, await s.pieces!.save(s.writer, { task: a.id, cv: 1, title: a.title, prompt: 'P' }, [{ text: 'Done now.', words: 2 }])))
    const text = words(draw(<WriteScreen />, s))
    expect(text).toContain('You’ve finished a piece today, and one a day is plenty.')
    expect(text).toContain('1 word so far')
    expect(text).not.toContain('A good next one')
  })
  it('"My writing" lists what’s kept, and says so when there’s nothing', async () => {
    const s = await fresh()
    expect(words(draw(<MyWritingScreen />, s))).toContain('Nothing here yet.')
    for (const [title, n] of [['First one', 1], ['Second one', 2]] as const) await s.pieces!.save(s.writer, { task: 'wr.1.say.x', cv: 1, title, prompt: 'P' }, Array.from({ length: n }, (_, i) => ({ text: `Version ${i}`, words: 30 + i })), NOW + n)
    const html = draw(<MyWritingScreen />, s)
    sound(html, 'mine')
    expect(words(html)).toContain('2 pieces, newest first. Only you can see them.')
    expect(words(html)).toMatch(/Second one [A-Z][a-z]+ \d+, \d{4}\. 31 words, two versions\. .*First one/)
    // Stats counts the same pieces, and leads here.
    const stats = words(draw(<WritingSection x={writingStats(s.derived, s.pieces!.pieces)} />, s))
    expect(stats).toMatch(/Pieces kept 2 Words in them 61 Kinds of writing tried 0 of 13 My writing/)
  })
})
