// The seventeen pages' screens, drawn. No browser: what can be read off the markup,
// which is the words, the names of the controls and what's switched on. Typing
// and pressing are in e2e/lessons.spec.ts.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ComponentProps, ComponentType, ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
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
import { LECTURA } from '../../gen/lectura/index.ts'
import { MAPS } from '../../gen/maps/index.ts'
import type { Kind } from '../../gen/plain/kit.ts'
import { MONEY } from '../../gen/money/index.ts'
import { PHYSICS } from '../../gen/physics/index.ts'
import { keyAnswer, keyText, SURE } from '../../gen/plain/problem.ts'
import { SAT } from '../../gen/sat/index.ts'
import { SKILLS } from '../../gen/skills/index.ts'
import { SPEAKING } from '../../gen/speaking/index.ts'
import { THINKING } from '../../gen/thinking/index.ts'
import { GRAPH } from '../../subjects/graph.ts'
import type { Took } from '../../subjects/lessons/sitting.ts'
import { plainPage, SURE_TIER, type PlainPage, type Sitting } from '../../subjects/plain/course.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import Biology from '../biology/Biology.tsx'
import Business from '../business/Business.tsx'
import Chemistry from '../chemistry/Chemistry.tsx'
import Computers from '../computers/Computers.tsx'
import { Ctx } from '../ctx.tsx'
import Earth from '../earth/Earth.tsx'
import Engineering from '../engineering/Engineering.tsx'
import Geography from '../geography/Geography.tsx'
import History from '../history/History.tsx'
import Italian from '../italian/Italian.tsx'
import { ITALIAN_TONGUE } from '../italian/tongue.ts'
import Lectura from '../lectura/Lectura.tsx'
import { LECTURA_TONGUE } from '../lectura/tongue.ts'
import Maps from '../maps/Maps.tsx'
import Money from '../money/Money.tsx'
import Physics from '../physics/Physics.tsx'
import Sat from '../sat/Sat.tsx'
import Sources from '../exam/Sources.tsx'
import Skills from '../skills/Skills.tsx'
import Speaking from '../speaking/Speaking.tsx'
import Thinking from '../thinking/Thinking.tsx'
import { ENTER_CHECKS } from '../play/keys.ts'
import { questionFor } from './screen.tsx'
import { toldOf } from './told.ts'
import { Tongues, type Tongue } from './tongue.ts'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))

let store: EventStore
beforeAll(async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false }))
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
})
const nothing = () => undefined, TOOK: Took = { ms: 1, vis: true, inp: 'pad' }
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'money', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const flat = (s: string) => s.replace(/[\s`]+/g, '')
const PAGES: { Page: ComponentType; x: PlainPage; tongue?: Tongue }[] = [
  { Page: Money, x: plainPage('money', MONEY) }, { Page: Thinking, x: plainPage('thinking', THINKING) }, { Page: Computers, x: plainPage('computers', COMPUTERS) },
  { Page: Biology, x: plainPage('biology', BIOLOGY) }, { Page: Chemistry, x: plainPage('chemistry', CHEMISTRY) }, { Page: Physics, x: plainPage('physics', PHYSICS) },
  { Page: Business, x: plainPage('business', BUSINESS) }, { Page: Skills, x: plainPage('skills', SKILLS) }, { Page: Speaking, x: plainPage('speaking', SPEAKING) },
  { Page: Geography, x: plainPage('geography', GEOGRAPHY) }, { Page: History, x: plainPage('history', HISTORY) }, { Page: Engineering, x: plainPage('engineering', ENGINEERING) },
  { Page: Sat, x: plainPage('sat', SAT) }, { Page: Sources, x: plainPage('sources', EXAM) }, { Page: Italian, x: plainPage('italian', ITALIAN), tongue: ITALIAN_TONGUE }, { Page: Lectura, x: plainPage('spanish-reading', LECTURA), tongue: LECTURA_TONGUE },
  { Page: Maps, x: plainPage('maps', MAPS) }, { Page: Earth, x: plainPage('earth', EARTH_SPACE) },
]
/** A page's question, as its page draws it. */
function asked(x: PlainPage, tongue: Tongue | null = null) { const Q = questionFor(x); return (props: ComponentProps<typeof Q>) => <Tongues.Provider value={tongue}><Q {...props} /></Tongues.Provider> }
const LOUD = /streak|\blevel (up|\d)|great job|well done|awesome|—/i

function on(x: PlainPage, id: string, kind: Kind, seed: number): Sitting {
  const s = x.sit.startLesson(id, 'x')
  return { ...s, asks: [{ skill: id, kind, seed, how: 'lesson' }], at: 0, now: { ...s.now, answer: x.course.blank(x.bank.problem(id, kind, seed)) } }
}
/** One h1, no heading level skipped, every control named, every id once, and every name that's pointed at is there. */
function sound(html: string, where: string) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((n) => n === 1), where).toHaveLength(1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const [b] of html.matchAll(/<button[^>]*>.*?<\/button>/gs)) expect(/aria-label="[^"]+"/.test(b) || words(b).trim() !== '', `${where}: ${b}`).toBe(true)
  for (const [f] of html.matchAll(/<(?:input|textarea)[^>]*>/g)) expect(f, where).toMatch(/aria-label(ledby)?="[^"]+"/)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, id] of html.matchAll(/aria-labelledby="([^" ]+)"/g)) expect(ids, where).toContain(id)
  expect(html, where).not.toContain('`'); expect(words(html), where).not.toMatch(LOUD)
}

describe('the pages', () => {
  it('show what’s next, practice, and every skill with where it stands', () => {
    for (const { Page, x } of PAGES) {
      const html = draw(<Page />), text = words(html)
      sound(html, x.course.name)
      for (const u of x.bank.units) { expect(text).toContain(u.title); for (const s of u.skills) expect(text).toContain(s.title) }
      expect(html.match(/<details/g)).toHaveLength(x.bank.units.length); expect(html.match(/<details[^>]* open=""/g)).toHaveLength(1)
    }
  })
  it('Money says which year its numbers are for', () => { expect(words(draw(<Money />))).toContain('for 2026') })
  it('Everyday skills says that its first aid is practice', () => { expect(words(draw(<Skills />))).toContain('The first aid is practice, not certification.') })
  it('SAT says whose trademark it is, in small print', () => { expect(draw(<Sat />)).toContain('<p class="jv-under jv-note">SAT is a trademark of the College Board, which isn’t connected with this page.</p>'); expect(draw(<Money />)).not.toContain('jv-note') })
  it('Maps and flags says who the borders go by, in small print', () => { expect(draw(<Maps />)).toContain('<p class="jv-under jv-note">The maps show who runs a place, which isn’t always who claims it.') })
})

describe('a question', () => {
  it('of every kind in every skill: the ask, what it’s about, somewhere to answer, and Check off until there’s something', () => {
    for (const { x, tongue } of PAGES) for (const s of x.bank.skills) for (const k of x.course.kindsOf(s)) for (let seed = 0; seed < Math.min(4, s.bank[k]!.length); seed++) {
      const Q = asked(x, tongue), st = on(x, s.id, k, seed), p = x.sit.problemNow(st), where = `${s.id} ${k} ${seed}`
      const html = draw(<Q s={st} title="Practice" again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />), text = flat(words(html))
      sound(html, where)
      expect(text, where).toContain(flat(p.ask))
      for (const t of [...(p.scene.text ?? []), ...(p.scene.rows ?? []).flat(), ...(p.scene.code ?? []), ...p.options.map((o) => o.text)]) expect(text, `${where}: ${t}`).toContain(flat(t))
      if (p.scene.chart) expect(html, where).toMatch(/<svg/)
      if (k === 'sure') for (const n of SURE) expect(text, where).toContain(`${n}%`)
      if (k === 'number' || k === 'word') expect(html, where).toMatch(/<input|<textarea/)
      expect(html, where).toMatch(/<button[^>]*(aria-disabled="true"|disabled)[^>]*>Check/)
    }
  }, 60_000)
  it('hands Enter to Check on what’s picked, once there’s nothing left to pick, and on nothing else', () => {
    for (const { x, tongue } of PAGES) for (const s of x.bank.skills) for (const k of x.course.kindsOf(s)) {
      const Q = asked(x, tongue), st = on(x, s.id, k, 0), p = x.sit.problemNow(st), key = keyAnswer(p), where = `${s.id} ${k}`
      const buttons = (y: Sitting) => [...draw(<Q s={y} title="Practice" again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />).matchAll(/<button[^>]*>/g)].map(([b]) => b)
      const takes = (y: Sitting) => buttons(y).filter((b) => b.includes(ENTER_CHECKS))
      const full = x.sit.typing(st, key), picked = key.picks.length + (key.sure === undefined ? 0 : 1)
      expect(takes(st), where).toHaveLength(0); expect(takes(full), where).toHaveLength(picked); for (const b of takes(full)) expect(b, where).toContain('aria-pressed="true"')
      if (k === 'sure' || k === 'order') expect(takes(x.sit.typing(st, { typed: '', picks: key.picks.slice(0, 1) })), where).toHaveLength(0)
      expect(takes(x.sit.showMe(full, TOOK)), where).toHaveLength(0)
    }
  }, 60_000)
  it('says which step went where, and what’s left when one is taken back', () => {
    const steps = ['Open `it`.', 'Read it', 'Close it']
    expect(toldOf(steps, [], [2])).toBe('Close it: first.'); expect(toldOf(steps, [2], [2, 0])).toBe('Open it: second.')
    expect(toldOf(steps, [2, 0, 1], [2, 1])).toBe('Taken back. The order now: first, Close it; second, Read it.'); expect(toldOf(steps, [1], [])).toBe('Taken back. No step is in order yet.'); expect(toldOf(steps, [1], [1])).toBe('')
  })
  it('once it’s over: the answer and why, whether it went right or was shown', () => {
    for (const { x, tongue } of PAGES) for (const s of x.bank.skills) for (const k of x.course.kindsOf(s)) {
      const Q = asked(x, tongue), st = on(x, s.id, k, 1), p = x.sit.problemNow(st), where = `${s.id} ${k}`
      const right = x.sit.check(x.sit.typing(st, keyAnswer(p)), TOOK), shown = x.sit.showMe(st, TOOK)
      expect(right.now.done, where).toBe('right')
      for (const y of [right, shown]) {
        const html = draw(<Q s={y} title="Practice" again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />), text = flat(words(html))
        sound(html, where); expect(text, where).toContain(flat(p.why)); if (p.then) expect(text, where).toContain(flat(p.then))
      }
      if (k === 'number' || k === 'word') expect(flat(words(draw(<Q s={shown} title="Practice" again={false} unkept={false} onChange={nothing} onStop={nothing} onNext={nothing} />))), where).toContain(flat(keyText(p)))
    }
  }, 60_000)
})

it('Clear thinking says how often they were right once there are twenty answers, and not before', async () => {
  const say = (n: number, ok: boolean) => store.record({ k: 'at', skill: 'logic.sure', gen: 'logic.sure@1', seed: n, tier: SURE_TIER + SURE.indexOf(80), prompt: 'q', ans: 'True', resp: 'True, 80%', ok, ms: 1000, b: 0, g: null, vis: true, blk: 'practice', inp: 'pad' })
  for (let i = 0; i < 19; i++) await say(i, i % 4 !== 0)
  expect(words(draw(<Thinking />))).not.toContain('When you said')
  await say(19, true)
  expect(words(draw(<Thinking />))).toContain('When you said 70% or 80%, you were right 15 times out of 20.')
  expect(words(draw(<Money />))).not.toContain('When you said')
})
