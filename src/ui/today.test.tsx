// What Today says in each of its states, word for word, and what's under the plan.

import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../app/boot.ts'
import { empty, fold, type Derived } from '../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import type { Block, Plan } from '../engine/session.ts'
import { DEFAULTS, settingsOf } from '../engine/settings.ts'
import { GRAPH } from '../subjects/graph.ts'
import { masteredLog } from '../subjects/mental/sprint-fixture.ts'
import { ORDER } from '../subjects/mental/catalog.ts'
import type { Stored } from '../sync/events.ts'
import { eventId } from '../sync/ids.ts'
import '../gen/mental/load-now.ts'
import { Ctx } from './ctx.tsx'
import { Home } from './Home.tsx'
import { loadTitles } from './lessons/next.ts'
import { TITLES } from './lessons/titles.ts'
import { More } from './More.tsx'
import { subjectsLine, todayWords } from './today.ts'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))

let sch: Schedulers
beforeAll(async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false })); vi.stubGlobal('location', { host: 'preview.test' })
  sch = await createSchedulers()
  await loadTitles()
})
afterEach(() => { vi.useRealTimers() })

const nothing = () => undefined, DAY = 86_400_000
/** A Monday. */
const at = (h: number, m = 0) => new Date(2027, 0, 4, h, m)
const NIGHT = { 'asked.bedtime': true, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' }, windDown: 30 }
const set = (x: Record<string, unknown>, t: number) => Object.entries(x).map(([key, val], i) => ({ k: 'st', t: t + i, key, val }))
const ended = (t: number) => ({ k: 'ss', t, phase: 'end', left: 0 })
/** `techs` learned over a month, and whatever else is said. */
const learned = (now: Date, techs: readonly string[], more: Record<string, unknown>[] = []): Derived => fold(sch, masteredLog(techs, now.getTime(), more), empty(), GRAPH)
const only = (x: Record<string, unknown>[]): Derived => fold(sch, x.map((e, i) => ({ ...e, id: eventId('waaaaa', i) }) as unknown as Stored), empty(), GRAPH)

function page(d: Derived, now: Date): string {
  vi.useFakeTimers(); vi.setSystemTime(now)
  const store = { derived: d, writer: 'waaaaa', pieces: null, subscribe: () => nothing, sync: { unsyncedSince: null, pending: 0 } }
  const booted = { store, sch, clockSkew: () => null, onUser: () => nothing, signedIn: () => null, authKnown: () => true, refused: () => null, signInError: () => null } as unknown as Booted
  return renderToStaticMarkup(<Ctx.Provider value={{ booted, router: { current: () => 'home', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}><Home /></Ctx.Provider>)
}
const plain = (x: string) => x.replace(/<[^>]+>/g, '').replace(/&#x27;/g, '’').replaceAll('\u00a0', ' ')
const texts = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => plain(m[1]))
/** The heading as it's read out, the lines under it, the plan's parts, and the rows. */
const read = (html: string) => ({
  title: texts(html, /<h1[^>]*>(.*?)<\/h1>/g).join(),
  says: texts(html, /<p class="plan-time">(.*?)<\/p>/g),
  parts: html.includes('class="plan-in"') ? texts(/<details class="plan-in">(.*?)<\/details>/.exec(html)![1], /<li>(.*?)<\/li>/g) : [],
  rows: texts(html, /class="jv-subject"[^>]*>(.*?)<\/button>/g),
  lines: texts(html, /<p id="more-(?:on|lessons|games)">(.*?)<\/p>/g),
  links: /class="more-links">(.*?)<\/div>/.exec(html) ? texts(/class="more-links">(.*?)<\/div>/.exec(html)![1], /<button[^>]*>(.*?)<\/button>/g) : [],
  begin: texts(/<div class="actionbar">(.*?)<\/div>/.exec(html)![1], /<button[^>]*>(.*?)<\/button>/g),
})
const LESSONS = ['Java, Spanish, history and 18 more', 'Sudoku, memory games, trivia and riddles']

describe('Today, as it’s drawn', () => {
  it('on a new device: what comes first, and the lessons and games already there', () => {
    const html = page(empty(), at(17)), x = read(html)
    expect(x).toMatchObject({ title: 'First, what you already know', parts: [], rows: ['Lessons', 'Games and puzzles'], lines: LESSONS, links: [], begin: ['Begin'] })
    expect(x.says).toHaveLength(1)
    expect(x.says[0]).toMatch(/^About \d+ minutes: a quick mental-math check, then your first trick\.$/)
    // Both the rows and the bedtime question, the rows first.
    expect(html.indexOf('id="more-label"')).toBeLessThan(html.indexOf('When’s bedtime on school nights?'))
    expect(html.indexOf('<h1')).toBeLessThan(html.indexOf('<h2'))
    expect([...html.matchAll(/class="primary"/g)]).toHaveLength(1)
  })
  it('on a usual day: how long, the subjects, and the whole plan folded under them', () => {
    const now = at(17), html = page(learned(now, ORDER.slice(0, 6), [ended(now.getTime() - DAY), ...set({ 'asked.bedtime': true, len: 20 }, now.getTime() - DAY + 1)]), now), x = read(html)
    expect(x.title).toMatch(/^About \d+ minutes today$/)
    expect(x.says).toHaveLength(1)
    expect(x.says[0]).toMatch(/^Mental math, .*, then a word and a fact$/)
    expect(x.parts[0]).toBe('A mental-math warm-up'); expect(x.parts.at(-1)).toBe('A new word and a quick fact')
    expect(x.parts.length).toBeGreaterThan(3)
    expect(html).toContain('<summary>What’s in it</summary>'); expect(html).not.toMatch(/<details[^>]* open/)
    expect(x).toMatchObject({ rows: ['Lessons', 'Games and puzzles'], links: ['A longer read'], begin: ['Begin'] })
    expect(html).toContain('aria-label="Session length"')
  })
  it('with a session done: that it is, and one more only if wanted', () => {
    const now = at(17), x = read(page(learned(now, ORDER.slice(0, 6), [ended(now.getTime() - 3_600_000), ...set({ 'asked.bedtime': true }, now.getTime() - DAY)]), now))
    expect(x.title).toBe('Done for today.')
    expect(x.says[0]).toBe('Anything more is extra.')
    expect(x.says[1]).toMatch(/^Another is about \d+ minutes: .+, then a word and a fact\.$/)
    expect(x).toMatchObject({ rows: ['Lessons', 'Games and puzzles'], begin: ['Start another'] })
  })
  it('in wind-down: nothing new, and no lessons or games', () => {
    const now = at(21, 40), x = read(page(learned(now, ORDER.slice(0, 6), [ended(now.getTime() - DAY), ...set(NIGHT, now.getTime() - DAY + 1)]), now))
    expect(x.title).toBe('Winding down')
    expect(x.says[0]).toMatch(/^About \d+ minutes: mental math.*\.$/); expect(x.says.at(-1)).toBe('Nothing new tonight.')
    expect(x).toMatchObject({ rows: [], lines: [], links: [], begin: ['Begin'] })
  })
  it('after bedtime: a light review, and no lessons or games', () => {
    // Learned three weeks ago and never seen since, so it's due.
    const now = at(22, 30), t = now.getTime() - 21 * DAY
    const due = [{ k: 'mk', t, skill: 'mm.a1', mark: 'started' }, { k: 'at', t: t + 1, skill: 'mm.a1', gen: 'mm.a1@1', seed: 1, tier: 2, prompt: '8 + 5', ans: '13', resp: '13', ok: true, ms: 3000, b: 0, g: 3, vis: true, blk: 'lesson', inp: 'kbd' }, ended(t + 2), ...set(NIGHT, t + 3)]
    const html = page(only(due), now), x = read(html)
    expect(x).toEqual({ title: 'Light review', says: ['About a minute: 1 trick, then done for today.', 'It’s past your bedtime, so everything else keeps until tomorrow.'], parts: [], rows: [], lines: [], links: [], begin: ['Begin'] })
    expect(html).not.toContain('Whenever you like')
    const late = read(page(only([...due, ended(now.getTime() - 60_000)]), now))
    expect(late).toMatchObject({ title: 'Done for today.', says: ['It’s past your bedtime, so this keeps until tomorrow.', 'There’s a light review if you want it. About a minute: 1 trick, then done for today.'], rows: [], begin: ['Start another'] })
  })
  it('after bedtime with nothing due, there’s no Begin', () => {
    const now = at(22, 30), x = read(page(only(set(NIGHT, now.getTime() - DAY)), now))
    expect(x).toEqual({ title: 'Done for today.', says: ['Nothing is due, and it’s past your bedtime. This keeps until tomorrow.'], parts: [], rows: [], lines: [], links: [], begin: [] })
  })
  it('with a subject started: the way back to it first, with what’s next, and practice when that’s due', () => {
    const now = at(17), id = TITLES.java[0].id, t = now.getTime() - DAY
    const java = (when: number) => [{ k: 'mk', t: when, skill: id, mark: 'started' }, { k: 'at', t: when + 1, skill: id, gen: `${id}@1`, seed: 1, tier: 8, prompt: 'q', ans: '1', resp: '1', ok: true, ms: 1000, b: 0, g: 3, vis: true, blk: 'lesson', inp: 'kbd' }]
    // Java before any session, and with one behind it.
    for (const more of [[], [ended(t)]]) {
      const x = read(page(only([...java(now.getTime() - 60_000), ...more].sort((a, b) => a.t - b.t)), now))
      expect(x.rows).toEqual(['Go on with Java', 'Lessons', 'Games and puzzles'])
      expect(x.lines).toEqual([TITLES.java[1].title, ...LESSONS])
    }
    const due = read(page(only([...java(now.getTime() - 20 * DAY), ended(t)]), now))
    expect(due.rows[0]).toBe('Go on with Java'); expect(due.lines[0]).toBe('Practice')
  })
  it('with new material paused, says so in a line', () => {
    const now = at(17), x = read(page(learned(now, ORDER.slice(0, 6), [ended(now.getTime() - DAY), ...set({ 'asked.bedtime': true, paused: true }, now.getTime() - DAY + 1)]), now))
    expect(x.says.at(-1)).toBe('New material is paused in Settings. Reviews still come due.')
  })
})

describe('while a session is paused', () => {
  const plan: Plan = { mode: 'normal', blocks: [], minutes: 9, line: '', due: 0, planned: 0 }
  it('says how far it got, and that it keeps', () => {
    const at = (answered: number) => todayWords({ plan, answered, done: false, paused: true })
    expect(at(0)).toEqual({ title: 'Paused before the first answer.', says: ['It picks up exactly where you stopped, any time today.'], parts: [] })
    expect(todayWords({ plan: { ...plan, mode: 'light' }, answered: 3, done: false, paused: false }).says).toEqual(['It picks up exactly where you stopped, any time today.', 'It’s past your bedtime, so everything else keeps until tomorrow.'])
    expect(at(1).title).toBe('Paused, 1 answer in.'); expect(at(12).title).toBe('Paused, 12 answers in.')
  })
  it('keeps the rows and not the links, and closes with everything else at night', () => {
    const more = (now: Date, paused: boolean) => renderToStaticMarkup(<More d={{ ...empty(), lastEnd: { day: 1, left: 0 } }} now={now} s={{ ...DEFAULTS, ...NIGHT }} paused={paused} go={nothing} onGoOn={nothing} />)
    expect(texts(more(at(17), true), /<button[^>]*>(.*?)<\/button>/g)).toEqual(['Lessons', 'Games and puzzles'])
    expect(texts(more(at(17), false), /<button[^>]*>(.*?)<\/button>/g)).toEqual(['Lessons', 'Games and puzzles', 'A longer read', 'Write something'])
    for (const late of [at(21, 40), at(22, 30)]) for (const paused of [true, false]) expect(more(late, paused)).toBe('')
  })
})

describe('the words for days that don’t come up often', () => {
  const block = (kind: Block['kind'], techs: string[], subject?: string): Block => ({ kind, slots: techs.map((tech) => ({ tech, role: 'review' })), budgetS: null, ...(subject ? { subject } : {}) })
  const plan = (x: Partial<Plan>): Plan => ({ mode: 'normal', blocks: [block('warmup', ['mm.a1']), block('review', ['ma.1.01'])], parts: ['a mental-math warm-up', '1 math skill to review'], minutes: 9, line: '', due: 0, planned: 0, ...x })
  const say = (x: Partial<Plan>, more: { done?: boolean; paused?: boolean } = {}) => todayWords({ plan: plan(x), done: false, paused: false, ...more })
  it('catching up says how long it takes', () => {
    expect(say({ mode: 'catchup', left: 3 })).toEqual({ title: 'Catching up', says: ['About 9 minutes: mental math, then math.', 'Catching up takes about 3 sessions, this one included.'], parts: ['A mental-math warm-up', '1 math skill to review'] })
    // One that does it all is a day like any other.
    expect(say({ mode: 'catchup' }).title).toBe('About 9 minutes')
  })
  it('a light review of many kinds is only reviews, with the list in the fold', () => {
    const light = (part: string, more = {}) => say({ mode: 'light', blocks: [block('review', ['vo.a'])], parts: [part] }, more)
    expect(light('10 words, 2 spelling words and 1 trick')).toEqual({ title: 'Light review', says: ['About 9 minutes: reviews, then done for today.', 'It’s past your bedtime, so everything else keeps until tomorrow.'], parts: ['10 words', '2 spelling words', '1 trick'] })
    expect(light('10 words, 2 spelling words and 1 trick', { done: true }).says[1]).toBe('There’s a light review if you want it. About 9 minutes: reviews, then done for today.')
    expect(light('10 words and 1 trick')).toMatchObject({ says: ['About 9 minutes: 10 words and 1 trick, then done for today.', 'It’s past your bedtime, so everything else keeps until tomorrow.'], parts: [] })
  })
  it('nothing to do, and a short day because the rest is solid', () => {
    expect(say({ blocks: [], parts: [], minutes: 0 })).toEqual({ title: 'Nothing to do today.', says: ['This keeps until tomorrow.'], parts: [] })
    expect(say({ blocks: [], parts: [], minutes: 0 }, { done: true }).title).toBe('Done for today.')
    expect(say({ solid: true }).says).toEqual(['Mental math, then math', 'Everything else is solid, so that’s all for today.'])
  })
  it('a first day on Pause has no trick to promise', () => {
    expect(say({ mode: 'first', blocks: [block('baseline', ['mm.a1'])], parts: undefined, minutes: 2 }, { paused: true }).says).toEqual(['About 2 minutes: a quick mental-math check.', 'New material is paused in Settings. Reviews still come due.'])
  })
  it('a review of one subject is that subject, and of more, reviews', () => {
    expect(subjectsLine([block('review', ['vo.a', 'vo.b'])])).toBe('words')
    expect(subjectsLine([block('warmup', ['mm.a1']), block('review', ['vo.a', 'mm.a1']), block('lesson', [], 'ma'), block('practice', ['mm.a1']), block('close', [], 'vo'), block('close', [], 'tr')])).toBe('mental math, reviews, math, then a word and a fact')
    expect(subjectsLine([block('new', ['ftc.x']), block('dive', [], 'sp'), block('recall', ['ftc.x'])])).toBe('FTC, then spelling')
  })
  it('settings start as they’re read here', () => { expect(settingsOf(empty()).paused).toBe(false) })
})
