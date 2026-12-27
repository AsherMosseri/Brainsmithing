// "Go over a few" as it's drawn, and what's fetched for it. No browser: the row on
// Today, the words around a question, the lesson behind a miss, and the end.
// Pressing and typing are in e2e/go-over.spec.ts.

import type { ComponentProps, ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { studyDay } from '../../engine/day.ts'
import { empty, fold, type Derived } from '../../engine/fold.ts'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { DEFAULTS } from '../../engine/settings.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { begin, pickFew, sitNow } from '../../subjects/lessons/over.ts'
import type { Stored } from '../../sync/events.ts'
import { eventId } from '../../sync/ids.ts'
import { Ctx } from '../ctx.tsx'
import { LessonSection } from '../LessonStats.tsx'
import { More } from '../More.tsx'
import { Stats } from '../Stats.tsx'
import { fetchPages, LOAD, type Pages } from './load.ts'
import { askOn, fewReady, going, hasLesson, loadTitles, PAGES, takeOn, wayTo } from './next.ts'
import { End, Few, Look } from './Over.tsx'
import type { Among } from './Question.tsx'
import { TITLES } from './titles.ts'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
const voice = vi.hoisted(() => ({ on: [] as string[] }))
vi.mock('../../app/speech.ts', async (load) => ({ ...await load<typeof import('../../app/speech.ts')>(), currentVoice: (tongue: string) => (voice.on.includes(tongue) ? { name: 'Paulina' } : null) }))

let sch: Schedulers
beforeAll(async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false }))
  sch = await createSchedulers()
})
const nothing = () => undefined, DAY = 86_400_000, NOW = new Date(2027, 0, 4, 17), TODAY = studyDay(NOW)
/** These lessons finished, this many days ago. */
const learned = (ids: readonly string[], days = 40, also: readonly Stored[] = []): Derived => fold(sch, [...ids.map((skill, i) => ({ k: 'at', t: NOW.getTime() - days * DAY + i, id: eventId('waaaaa', i), skill, gen: `${skill}@1`, seed: 1, tier: 8, prompt: 'q', ans: '1', resp: '1', ok: true, ms: 1000, b: 0, g: 3, vis: true, blk: 'lesson', inp: 'kbd' }) as unknown as Stored), ...also], empty(), GRAPH)
/** A lesson opened today, so its subject is the one to go on with, and with a lesson, not practice. */
const opened = (skill: string): Stored[] => [{ k: 'mk', t: NOW.getTime(), id: eventId('waaaaa', 99), skill, mark: 'started' } as unknown as Stored]
const draw = (what: ReactNode, d: Derived = empty()) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { sch, store: { derived: d, writer: 'waaaaa', pieces: null, subscribe: () => nothing } } as unknown as Booted, router: { current: () => 'over', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')
const LOUD = /overdue|\bdue\b|streak|points?\b|\blevel|great job|well done|—/i
const id = (screen: keyof typeof TITLES, i = 0) => TITLES[screen][i].id

describe('the row on Today', () => {
  const more = (d: Derived, now = NOW, s = DEFAULTS) => draw(<More d={d} now={now} s={s} go={nothing} onGoOn={nothing} />, d)
  const names = (html: string) => [...html.matchAll(/class="jv-subject"[^>]*>(.*?)<\/button>/g)].map((m) => m[1])
  it('isn’t there when nothing is ready', () => {
    for (const d of [empty(), learned([id('money')], 0), learned(['mm.a1', 'bg-recall.f'])]) expect(names(more(d))).not.toContain('Go over a few')
  })
  it('comes after “Go on with”, and says no number and nothing about being behind', () => {
    const html = more(learned([id('money'), id('java'), id('java', 1)]))
    expect(names(html)).toEqual(['Go on with Java', 'Go over a few', 'Lessons', 'Games and puzzles'])
    const line = /<p id="more-over">(.*?)<\/p>/.exec(html)![1]
    expect(line).toBe('A short mix from lessons you’ve finished'); expect(line).not.toMatch(/\d/); expect(line).not.toMatch(LOUD)
    expect(html).toContain('aria-describedby="more-over"')
  })
  it('goes with the lessons in the evening', () => {
    const s = { ...DEFAULTS, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' }, windDown: 30 }
    for (const at of [new Date(2027, 0, 4, 21, 40), new Date(2027, 0, 4, 22, 30)]) expect(more(learned([id('money')]), at, s)).toBe('')
  })
  it('isn’t there for what “Go on with” already offers as practice, and is once there’s something else', () => {
    expect(names(more(learned([id('java'), id('java', 1)])))).toEqual(['Go on with Java', 'Lessons', 'Games and puzzles'])
    expect(more(learned([id('java')]))).toContain('Practice')
    expect(names(more(learned([id('money'), id('java')])))).toContain('Go over a few')
    // Java is there to go on with, but with a lesson: what's due in it is still to go over.
    const d = learned([id('java')], 40, opened(id('java', 1)))
    expect(names(more(d))).toEqual(['Go on with Java', 'Go over a few', 'Lessons', 'Games and puzzles'])
  })
  it('isn’t there for lessons only a newer version of the app has, once the names are here', async () => {
    await loadTitles()
    const later = PAGES.find((p) => p.screen === 'money')!.prefix + 'from-later'
    expect(fewReady(learned([later]), TODAY, PAGES)).toBe(false); expect(fewReady(learned([later, id('money')]), TODAY, PAGES)).toBe(true)
    expect(pickFew(learned([later, id('money')]), TODAY, PAGES, 'x', 8, hasLesson)).toEqual([{ page: 'money', ids: [id('money')] }])
  })
  it('isn’t there for a subject by ear alone, on a device with no voice for it', () => {
    const d = learned([id('spanish-by-ear')], 40, opened(id('money')))
    voice.on = []; expect(names(more(d))).not.toContain('Go over a few')
    voice.on = ['it']; expect(names(more(d))).not.toContain('Go over a few')
    voice.on = ['es']; expect(names(more(d))).toContain('Go over a few')
    voice.on = []; expect(names(more(learned([id('spanish-by-ear'), id('money')], 40, opened(id('java')))))).toContain('Go over a few')
  })
  it('agrees with what’s picked', () => {
    for (const d of [empty(), learned([id('money')]), learned([id('money')], 0), learned(['mm.a1'])]) expect(fewReady(d, TODAY, PAGES)).toBe(pickFew(d, TODAY, PAGES, 'x').length > 0)
  })
})

describe('the subjects', () => {
  it('are fetched only when they’re in the sitting, and one that doesn’t come is left out', async () => {
    const asked: string[] = [], from = Object.fromEntries(PAGES.map((p) => [p.screen, () => { asked.push(p.screen); return p.screen === 'java' ? Promise.reject(new Error('offline')) : LOAD[p.screen]() }])) as unknown as typeof LOAD
    const few = pickFew(learned([id('money'), id('java'), id('sat')]), TODAY, PAGES, 'x')
    const got = await fetchPages(few.map((x) => x.page), from)
    expect(asked.sort()).toEqual(['java', 'money', 'sat']); expect(Object.keys(got).sort()).toEqual(['money', 'sat'])
  })
  it('all ask on their own screen, with their subject over it, and none keeps anything on the device', async () => {
    voice.on = ['es', 'it']
    const all = await fetchPages(PAGES.map((p) => p.screen))
    for (const { screen, name } of PAGES) {
      const x = all[screen]!, few = [{ page: screen, ids: [id(screen), id(screen, 1)] }]
      expect(x.name).toBe(name)
      for (const s of ['a', 'b', 'c']) {
        const html = draw(<Few few={few} pages={all} name={s} />), m = begin(few, { [screen]: x.sit }, s)
        expect(html, name).toContain(`<p id="jv-from" class="skill">${name}</p>`); expect(html, name).toMatch(/<h1[^>]*aria-describedby="jv-from"/)
        expect([...html.matchAll(/<h1/g)], name).toHaveLength(1); expect(html, name).toContain('1 of 2'); expect(html, name).toContain('Go over a few')
        expect(words(html), name).not.toMatch(/See the lesson/)
        expect(x.skillOf(sitNow(m).asks[0].skill), name).toBeTruthy()
      }
      const look = draw(<Look x={x} skill={x.skillOf(id(screen))!} onBack={nothing} />)
      expect(words(look), name).toContain('Back to the question'); expect([...look.matchAll(/<h1/g)], name).toHaveLength(1)
    }
  }, 60_000)
  it('go straight back to Today when there’s nothing left that this version of the app can ask', async () => {
    expect(draw(<Few few={[]} pages={await fetchPages(['money'])} name="a" />)).toBe('')
  })
  it('mark their words as Italian or Spanish here too', async () => {
    const { italian } = await fetchPages(['italian'])
    expect(draw(<Look x={italian!} skill={italian!.skillOf(id('italian'))!} onBack={nothing} />)).toContain('lang="it"')
  })
})

describe('a missed question', () => {
  it('has what its own page says, and a way to the lesson; a right one has no such button', async () => {
    const pages: Pages = await fetchPages(['money', 'java']), took = { ms: 1, vis: true, inp: 'pad' } as const
    for (const screen of ['money', 'java'] as const) {
      const x = pages[screen]!, s = x.sit.showMe(x.sit.startReview([id(screen)], 'a'), took), { Question } = x
      const among: Among = { from: x.name, place: [3, 8], last: false, back: true, onLesson: nothing, onSkip: nothing }, on = { s, title: 'Practice', again: false, unkept: false, onChange: nothing, onStop: nothing, onNext: nothing }
      const here = draw(<Question {...on} among={among} />), own = draw(<Question {...on} />)
      expect(here).toContain('See the lesson'); expect(own).not.toContain('See the lesson')
      const end = (html: string) => /<div aria-live="polite">.*?<div class="fb-actions">/s.exec(html)![0]
      expect(end(here)).toBe(end(own)); expect(here).toContain('Another one like it comes at the end.')
      // With no room for one, none is promised.
      const full = draw(<Question {...on} among={{ ...among, back: false }} />)
      expect(full).toContain('See the lesson'); expect(full).not.toContain('Another one like it')
      expect(draw(<Question {...on} s={x.sit.startReview([id(screen)], 'a')} among={among} />)).not.toContain('See the lesson')
    }
  })
})

describe('the end', () => {
  const end = (missed: ComponentProps<typeof End>['missed']) => draw(<End missed={missed} unkept={false} onLesson={nothing} onHome={nothing} />)
  it('names the lessons that were missed, each a way in, and gives no score', () => {
    const [a, b] = TITLES.money, html = end([{ screen: 'money', from: 'Money', id: a.id, title: a.title }, { screen: 'money', from: 'Money', id: b.id, title: b.title }])
    expect(words(html)).toContain(a.title); expect(words(html)).toContain(b.title)
    for (const x of [html, end([])]) { expect(words(x)).not.toMatch(LOUD); expect(words(x)).not.toMatch(/\d/); expect(words(x)).toContain('Back to today') }
    expect(end([])).not.toContain('<ul')
  })
  it('names none in the evening, and a press as the lessons close leaves nothing for another day', () => {
    const [a] = TITLES.money, x = { screen: 'money', from: 'Money', id: a.id, title: a.title } as const
    const set = Object.entries({ bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' }, windDown: 30 }).map(([key, val], i) => ({ k: 'st', t: NOW.getTime() - DAY, id: eventId('waaaaa', 200 + i), key, val }) as unknown as Stored)
    const d = learned([a.id], 40, set), at = (h: number, m: number) => new Date(2027, 0, 4, h, m)
    vi.useFakeTimers()
    try {
      const end = (when: Date) => { vi.setSystemTime(when); return draw(<End missed={[x]} unkept={false} onLesson={nothing} onHome={nothing} />, d) }
      expect(end(at(21, 20))).toContain(a.title); expect(words(end(at(21, 20)))).toContain('Open one if you like.')
      for (const when of [at(21, 40), at(22, 30)]) {
        const html = end(when)
        expect(html).not.toContain('<ul'); expect(words(html)).not.toContain('Open one'); expect(words(html)).toContain('They come back another day.'); expect(words(html)).toContain('Back to today')
      }
    } finally { vi.useRealTimers() }
    expect(wayTo(x, d, at(21, 20))).toBe('money'); expect(takeOn('money')).toEqual({ skill: a.id })
    askOn({ screen: 'money', to: 'practice' })
    expect(wayTo(x, d, at(21, 40))).toBe('home'); expect(takeOn('money')).toBeNull()
  })
  it('a lesson opened from it is taken once, by its own page', () => {
    askOn({ screen: 'money', to: { skill: id('money', 1) } })
    expect(takeOn('java')).toBeNull(); expect(takeOn('money')).toEqual({ skill: id('money', 1) }); expect(takeOn('money')).toBeNull()
  })
})

describe('Stats', () => {
  const says = (d: Derived) => words(renderToStaticMarkup(<LessonSection x={going(d)} />))
  it('has the subjects that were started, and how many lessons are finished', async () => {
    expect(going(empty())).toEqual([]); expect(going(learned(['mm.a1']))).toEqual([])
    const d = learned([id('money'), id('money', 1), ...TITLES.sat.map((x) => x.id)])
    expect(going(d).map((x) => [x.name, x.done])).toEqual([['Money', 2], ['SAT', TITLES.sat.length]])
    await loadTitles()
    expect(says(d)).toContain(`Money 2 of ${TITLES.money.length} lessons finished`); expect(says(d)).toContain(`All ${TITLES.sat.length} lessons finished`)
    // Finished on a newer version somewhere else, with a lesson this one hasn't got: never 25 of 24.
    const over = learned([...TITLES.sat.map((x) => x.id), PAGES.find((p) => p.screen === 'sat')!.prefix + 'from-later'])
    expect(going(over).map((x) => [x.done, x.of])).toEqual([[TITLES.sat.length, TITLES.sat.length]]); expect(says(over)).toContain(`All ${TITLES.sat.length} lessons finished`)
    // Lessons are open before a first session, so they show before one too.
    const page = words(draw(<Stats />, d))
    expect(page).toContain(`Money 2 of ${TITLES.money.length} lessons finished`); expect(page).toContain('The rest starts after your first session.'); expect(page).not.toContain('Nothing to show yet')
    expect(words(draw(<Stats />))).toContain('Nothing to show yet')
    const only = fold(sch, [{ k: 'mk', t: NOW.getTime(), id: eventId('waaaaa', 0), skill: id('java'), mark: 'started' } as unknown as Stored], empty(), GRAPH)
    expect(says(only)).toContain('Java First lesson started'); expect(says(only)).not.toMatch(LOUD)
  })
})
