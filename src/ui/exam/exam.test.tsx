import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { PART_TASKS, TASK_GROUPS, taskOf } from '../../gen/exam/tasks/index.ts'
import type { Task } from '../../gen/exam/tasks/kit.ts'
import { blankAnswer, doneEvent, OFFERED } from '../../subjects/exam/catalog.ts'
import { GRAPH } from '../../subjects/graph.ts'
import type { KeptAnswer } from '../../sync/answers.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import { Mark, WriteParts } from './Answer.tsx'
import { Page } from './Parts.tsx'
import Sources from './Sources.tsx'
import { KEPT, NOT_KEPT } from './words.ts'

// Drawn once, as things stand: a store is read, not watched.
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
let offered = true
vi.mock('../../games/catalog.ts', async (load) => ({ ...await load<typeof import('../../games/catalog.ts')>(), gamesOffered: () => offered }))

let store: EventStore
beforeAll(() => { vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false })) })
beforeEach(async () => { offered = true; store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next }) })
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'sources', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const buttons = (html: string) => [...html.matchAll(/<button[^>]*>.*?<\/button>/gs)].map((m) => m[0])
const button = (html: string, name: string) => buttons(html).find((b) => plain(b).trim().startsWith(name))
/** One h1, headings that don't skip a level, every control with a name, and every id once. */
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const b of buttons(html)) expect(plain(b).trim(), `${where}: ${b}`).toBeTruthy()
  for (const t of html.match(/<textarea[^>]*>/g) ?? []) expect(t, where).toMatch(/aria-labelledby="[^"]+"/)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, list] of html.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)) for (const id of list.split(' ')) expect(ids, where).toContain(id)
}
/** Nothing that sounds like a score, a cheer or a scolding, and none of the marks of a machine. */
const CALM = /\bscored?\b|grade\b|streak|level|great job|well done|awesome|\bAI\b|—|incorrect|%\s*(?:right|correct)/i

const kept = (t: Task, more: Partial<KeptAnswer> = {}): KeptAnswer => ({ ...blankAnswer(t, 1), at: 1, ...more })
const page = (all = new Map<string, KeptAnswer>(), more: { failing?: boolean; msg?: string } = {}) => draw(<Page all={all} failing={more.failing ?? false} msg={more.msg ?? ''} onOpen={nothing} onRead={nothing} onOut={nothing} />)
const write = (t: Task, x = kept(t), unkept = false) => draw(<WriteParts x={x} task={t} unkept={unkept} onChange={nothing} onOut={nothing} onNext={nothing} />)
const mark = (t: Task | undefined, x: KeptAnswer) => draw(<Mark x={x} task={t} unkept={false} onChange={nothing} onOut={nothing} onBack={nothing} onDone={nothing} onDelete={() => Promise.resolve(true)} />)
const ages = taskOf('ages')!

it('the lessons have a way to the longer questions, under Practice', () => {
  const html = draw(<Sources />); sound(html, 'lessons'); expect(button(html, 'Questions in parts')).toBeDefined(); expect(plain(html)).toContain('Sources and short answers'); expect(plain(html)).not.toMatch(/trademark/)
})
it('the page has one to begin with, and every other under its heading', () => {
  const html = page(), text = plain(html)
  sound(html, 'the page'); expect(text).not.toMatch(CALM); expect(text).toContain(`Here’s one ${OFFERED[0].title}`); expect(text).toContain(KEPT); expect(text).not.toContain('Your answers </h2>')
  for (const g of TASK_GROUPS) expect(html).toContain(`<h3>${g.title}</h3>`)
  for (const t of PART_TASKS) expect(plain(button(html, t.title)!)).toContain(`${t.parts.length} parts`)
})
it('goes on with one that was begun, says which are done, and lists the finished answers', async () => {
  await store.record(doneEvent(store.derived, taskOf('gold')!))
  const x = kept(ages, { text: ['Niger', '', '', '', ''] }), y = kept(taskOf('gold')!, { stage: 'done', at: 5 }), html = page(new Map([[x.id, x], [y.id, y]]))
  sound(html, 'begun'); expect(plain(html)).toContain(`Go on with ${ages.title}`); expect(plain(button(html, ages.title)!)).toContain('started'); expect(plain(button(html, 'A king with a ton of gold')!)).toContain('done'); expect(html).toContain('<h2 id="ex-mine">Your answers</h2>')
})
it('says when the device isn’t saving, and when it’s over for the night', () => {
  expect(plain(page(undefined, { failing: true }))).toContain(NOT_KEPT)
  store.derived.lastEnd = { day: 1, left: 0 }; offered = false
  const html = page(); expect(plain(html)).toContain('It’s late enough that this is done for today.'); expect(button(html, 'Open it')).toMatch(/aria-disabled="true"/)
})
it('every question has its source, a box for each part, and none of its answers', () => {
  for (const t of PART_TASKS) {
    const html = write(t), text = plain(html)
    sound(html, t.id); expect(text, t.id).not.toMatch(CALM); expect(html.match(/<textarea/g), t.id).toHaveLength(t.parts.length)
    for (const p of t.parts) { expect(text).toContain(p.ask); expect(text, t.id).not.toContain(p.earns); expect(text).not.toContain(p.near[0].lacks) }
    for (const x of t.after) expect(text).toContain(x)
    if (t.scene.rows) expect(html).toContain('<table class="pn-rows'); if (t.from) expect(text).toContain(`From: ${t.from}`)
    if (t.scene.atlas) expect(html).toContain(`aria-label="${t.scene.atlas.said.slice(0, 30)}`)
    expect(html.includes('Look at the source again'), t.id).toBe(!!(t.scene.rows ?? t.scene.atlas))
    expect(button(html, 'See what earns each point')).toMatch(/disabled=""/)
  }
  expect(button(write(ages, kept(ages, { text: ['', 'x', '', '', ''] })), 'See what earns')).not.toMatch(/disabled=""/); expect(plain(write(ages, kept(ages), true))).toContain(NOT_KEPT)
})
it('marking shows what was written beside what earns the point, and counts once every part has a mark', () => {
  for (const t of PART_TASKS) {
    const html = mark(t, kept(t, { stage: 'mark', text: t.parts.map((_, i) => (i ? '' : 'Mine <b>')) })), text = plain(html)
    sound(html, t.id); expect(text, t.id).not.toMatch(CALM); expect(html).toContain('Mine &lt;b&gt;'); expect(text).toContain('Nothing here.')
    for (const p of t.parts) { expect(text).toContain(p.earns); expect(text).toContain(p.one); for (const n of p.near) { expect(text).toContain(n.said); expect(text).toContain(n.lacks) } }
    expect(button(html, 'Finish')).toMatch(/disabled=""/); expect(text).not.toMatch(/\d of \d parts/)
  }
  const all = mark(ages, kept(ages, { stage: 'mark', marks: [true, false, true, true, false] }))
  expect(plain(all)).toContain('3 of 5 parts.'); expect(button(all, 'Finish')).not.toMatch(/disabled=""/); expect(all.match(/<textarea/g)).toHaveLength(2); expect(button(all, 'It’s there')).toMatch(/aria-pressed="true"/)
})
it('a finished one can be read, copied and deleted, and nothing in it changes; even when its question is gone', () => {
  const x = kept(ages, { stage: 'done', marks: [true, false, true, true, false], again: ['', 'Better', '', '', ''] })
  for (const t of [ages, undefined]) {
    const html = mark(t, x), text = plain(html)
    sound(html, 'done'); expect(html).not.toMatch(/<textarea/); expect(button(html, 'It’s there')).toBeUndefined(); expect(text).toContain('Written again Better'); expect(text).toContain('Not yet , by your own mark'); expect(button(html, 'Copy your answers')).toBeDefined(); expect(button(html, 'Delete them')).toBeDefined()
    expect(text.includes('What earns the point')).toBe(t !== undefined)
  }
})
