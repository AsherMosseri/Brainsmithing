// The Lessons page: its names are the subjects' own, and what it says is next
// is what each page would offer.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { BIOLOGY } from '../../gen/biology/index.ts'
import { BUSINESS } from '../../gen/business/index.ts'
import { CHEMISTRY } from '../../gen/chemistry/index.ts'
import { COMPUTERS } from '../../gen/computers/index.ts'
import { EARTH_SPACE } from '../../gen/earth/index.ts'
import { ENGINEERING } from '../../gen/engineering/index.ts'
import { EXAM } from '../../gen/exam/index.ts'
import { GEOGRAPHY } from '../../gen/geography/index.ts'
import { HISTORY } from '../../gen/history/index.ts'
import { ITALIAN } from '../../gen/italian/index.ts'
import { SKILLS as JAVA } from '../../gen/java/index.ts'
import { LECTURA } from '../../gen/lectura/index.ts'
import { OIDO } from '../../gen/listening/es/index.ts'
import { ORECCHIO } from '../../gen/listening/it/index.ts'
import { EARS } from '../../gen/listening/listening.ts'
import { MAPS } from '../../gen/maps/index.ts'
import { MONEY } from '../../gen/money/index.ts'
import { PHYSICS } from '../../gen/physics/index.ts'
import { PLAIN } from '../../gen/plain/subjects.ts'
import { SAT } from '../../gen/sat/index.ts'
import { SKILLS as SPANISH } from '../../gen/spanish/index.ts'
import { SKILLS as EVERYDAY } from '../../gen/skills/index.ts'
import { SPEAKING } from '../../gen/speaking/index.ts'
import { THINKING } from '../../gen/thinking/index.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { Ctx } from '../ctx.tsx'
import LessonsList from './List.tsx'
import { GROUPS, saysNext, SUBJECTS } from './subjects.ts'
import { TITLES } from './titles.ts'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))

let store: EventStore
beforeAll(async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false }))
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
})
const nothing = () => undefined
/** The evening of a day with a session behind it. */
let offered = true
vi.mock('../../games/catalog.ts', async (load) => ({ ...await load<typeof import('../../games/catalog.ts')>(), gamesOffered: () => offered }))
const draw = () => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'lessons', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}><LessonsList /></Ctx.Provider>)

it('names every lesson as its subject does, in the same order', () => {
  const real = { java: JAVA, spanish: SPANISH, money: MONEY.skills, thinking: THINKING.skills, computers: COMPUTERS.skills, biology: BIOLOGY.skills, chemistry: CHEMISTRY.skills, physics: PHYSICS.skills, business: BUSINESS.skills, skills: EVERYDAY.skills, speaking: SPEAKING.skills, geography: GEOGRAPHY.skills, history: HISTORY.skills, engineering: ENGINEERING.skills, sat: SAT.skills, sources: EXAM.skills, italian: ITALIAN.skills, 'spanish-reading': LECTURA.skills, 'spanish-by-ear': OIDO.skills, 'italian-by-ear': ORECCHIO.skills, maps: MAPS.skills, earth: EARTH_SPACE.skills }
  expect(Object.keys(TITLES).sort()).toEqual(Object.keys(real).sort())
  for (const k of Object.keys(real) as (keyof typeof real)[]) expect(TITLES[k], k).toEqual(real[k].map(({ id, title }) => ({ id, title })))
  for (const p of [...PLAIN, ...EARS]) expect(SUBJECTS.find((s) => s.screen === p.screen)?.name).toBe(p.name)
})
/** Every row there is: the subjects, Small programs, Out loud and Handwriting. */
const ROWS = GROUPS.flatMap((g) => g.of)
it('lists the twenty-two subjects, Small programs, Out loud and Handwriting, a line each, and nothing that counts or cheers', () => {
  const html = draw(), text = html.replace(/<[^>]+>/g, ' ')
  expect([...html.matchAll(/<li>/g)]).toHaveLength(25); expect(SUBJECTS).toHaveLength(22)
  for (const s of ROWS) { expect(text).toContain(s.name); expect(text).toContain(s.line) }
  expect(text).not.toMatch(/Next:|Started:/)
  expect(text).not.toMatch(/\d|points|streak|level|locked|great/i)
  expect([...html.matchAll(/<h1/g)]).toHaveLength(1)
})
it('puts each under one of six headings, which name their lists', () => {
  const html = draw(), parts = html.split('<section').slice(1)
  expect(parts).toHaveLength(6)
  expect(new Set(SUBJECTS.map((s) => s.screen)).size).toBe(SUBJECTS.length); expect(SUBJECTS.map((s) => s.screen).sort()).toEqual(Object.keys(TITLES).sort())
  parts.forEach((part, i) => {
    const [, by] = /^[^>]*aria-labelledby="([^"]+)"/.exec(part)!, [, id, title] = /<h2 id="([^"]+)">(.*?)<\/h2>/.exec(part)!
    expect(by).toBe(id); expect(title).toBe(GROUPS[i].title)
    expect([...part.matchAll(/class="jv-subject"[^>]*>(.*?)<\/button>/g)].map((m) => m[1])).toEqual(GROUPS[i].of.map((s) => s.name))
  })
})
it('Out loud and Handwriting stand right after Speaking and people, and never say that something’s next', () => {
  const { of } = GROUPS.find((g) => g.of.some((s) => s.screen === 'aloud'))!, names = of.map((s) => s.name)
  const at = names.indexOf('Speaking and people'); expect(names.slice(at + 1, at + 3)).toEqual(['Out loud', 'Handwriting']); expect(ROWS.filter((s) => !SUBJECTS.some((x) => x.screen === s.screen)).map((s) => s.screen)).toEqual(['programs', 'aloud', 'hand'])
  expect(new Set(ROWS.map((s) => s.screen)).size).toBe(ROWS.length); expect(saysNext(store.derived, 'aloud')).toBeNull(); expect(saysNext(store.derived, 'hand')).toBeNull()
})
it('Small programs stands right after Java, and never says that something’s next', () => {
  const names = GROUPS.find((g) => g.of.some((s) => s.screen === 'programs'))!.of.map((s) => s.name)
  expect(names[names.indexOf('Java') + 1]).toBe('Small programs'); expect(saysNext(store.derived, 'programs')).toBeNull()
})
it('each button is the subject’s name, with the rest beside it, and what’s described is there', () => {
  const html = draw(), buttons = [...html.matchAll(/<button[^>]*class="jv-subject"[^>]*>(.*?)<\/button>/g)]
  expect(buttons.map((b) => b[1])).toEqual(ROWS.map((s) => s.name))
  for (const [b] of buttons) { expect(b).not.toMatch(/aria-label/); for (const id of /aria-describedby="([^"]+)"/.exec(b)![1].split(' ')) expect(html).toContain(`id="${id}"`) }
})
it('left open into the evening, it says lessons are done for today', () => {
  const d = store.derived, was = d.lastEnd
  d.lastEnd = { day: 1, left: 0 }; offered = false
  try { const html = draw(); expect(html).toContain('lessons are done for today'); expect(html.match(/aria-disabled="true"/g)).toHaveLength(25) } finally { d.lastEnd = was; offered = true }
  expect(draw()).not.toContain('aria-disabled')
})
it('says a lesson was started, and moves on once it’s done', async () => {
  const [one, two] = TITLES.money
  await store.record({ k: 'mk', skill: one.id, mark: 'started' })
  expect(saysNext(store.derived, 'money')).toBe(`Started: ${one.title}`)
  await store.record({ k: 'at', skill: one.id, gen: `${one.id}@1`, seed: 1, tier: 8, prompt: 'q', ans: '1', resp: '1', ok: true, ms: 1000, b: 0, g: 3, vis: true, blk: 'lesson', inp: 'kbd' })
  expect(saysNext(store.derived, 'money')).toBe(`Next: ${two.title}`)
  expect(draw()).toContain(`Next: ${two.title}`)
  // One that hasn't been started says nothing about it.
  expect(saysNext(store.derived, 'java')).toBeNull()
})
