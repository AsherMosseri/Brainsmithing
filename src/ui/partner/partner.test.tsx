// The talk and the made-up match, drawn for every beat. No browser: what can be
// read off the markup, which is the words, the names, what's announced and what
// there is to press.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { Booted } from '../../app/boot.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { TALKS } from '../../gen/partner/bank.ts'
import { begin, ending, isOver, linesAt, say, YOURS, type Talk, type Walk } from '../../gen/partner/kit.ts'
import { KINDS, MATCHES } from '../../gen/partner/matches.ts'
import { PREFIX, QUESTIONS } from '../../subjects/ftc/debrief.ts'
import { TALK_LIST, talkedEvent } from '../../subjects/ftc/talks.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { openLocal } from '../../sync/local.ts'
import { EventStore } from '../../sync/store.ts'
import { AfterMatch } from '../CoachAfter.tsx'
import { EvidenceLog } from '../CoachJudging.tsx'
import { Talks } from '../CoachPartner.tsx'
import { Ctx } from '../ctx.tsx'
import { End, Meet, QuestionView, Reads, Story, TalkView } from './Partner.tsx'

// Drawn once, as things stand: a store is read, not watched.
vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))

let store: EventStore
beforeAll(async () => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); vi.stubGlobal('matchMedia', () => ({ matches: false }))
  store = await EventStore.open({ local: await openLocal('a', new IDBFactory()), sch: await createSchedulers(), graph: GRAPH, random: rng('ui').next })
})
const nothing = () => undefined
const draw = (what: ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store } as unknown as Booted, router: { current: () => 'coach', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const buttons = (html: string) => [...html.matchAll(/<button[^>]*>.*?<\/button>/g)].map((m) => plain(m[0]).trim())
const heading = (html: string) => plain(/<h1[^>]*>(.*?)<\/h1>/.exec(html)![1]).trim()
const spoken = (html: string) => [...html.matchAll(/<(\w+)[^>]*role="(?:status|alert)"[^>]*>(.*?)<\/\1>/g)].map((m) => plain(m[2]).trim()).filter(Boolean)

/** One h1, headings that don't skip a level, every control with a name, and every id once. */
function sound(html: string, where: string, h1 = 1) {
  const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]))
  expect(levels.filter((x) => x === 1), where).toHaveLength(h1)
  levels.reduce((a, b) => { expect(b, where).toBeLessThanOrEqual(a + 1); return b }, 1)
  for (const b of buttons(html)) expect(b, where).not.toBe('')
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  expect(new Set(ids).size, where).toBe(ids.length)
  for (const [, list] of html.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)) for (const id of list.split(' ')) expect(ids, where).toContain(id)
}
const view = (talk: Talk, walk: Walk) => draw(<TalkView talk={talk} walk={walk} lines={linesAt(talk, walk)} onPick={nothing} onShow={nothing} onOut={nothing} />)
/** One way through, always taking the line at `i` or the last there is. */
function through(talk: Talk, i: number): Walk[] {
  const out = [begin()]
  while (!isOver(out.at(-1)!)) { const w = out.at(-1)!, x = linesAt(talk, w); out.push(say(talk, w, x[Math.min(i, x.length - 1)])) }
  return out
}

describe('a talk on the page', () => {
  it('says who it is and what your robot does before it starts', () => {
    for (const t of TALKS) {
      const html = draw(<Meet talk={t} onStart={nothing} onOut={nothing} />)
      sound(html, t.id); expect(heading(html)).toBe(t.name)
      expect(plain(html)).toContain(t.scene); expect(plain(html)).toContain(YOURS); expect(plain(html)).not.toContain(t.start)
    }
  })
  it('shows one exchange at a time, by name, with the rest folded away in order', () => {
    for (const t of TALKS) for (const i of [0, 1, 2, 3]) for (const w of through(t, i)) {
      const html = view(t, w), where = `${t.id} ${i} ${w.turns.length}`, now = w.turns.at(-1)
      sound(html, where)
      // What they say is the heading, which takes focus, so it's read next.
      expect(heading(html), where).toBe(`${t.name}: “${now ? now.they : t.start}”`)
      const [open, far = ''] = html.split('<ol>')
      if (now) expect(plain(open), where).toContain(`You: “${now.you}”`)
      const before = [...far.split('</ol>')[0].matchAll(/<li>(.*?)<\/li>/g)].map((m) => plain(m[1]).trim())
      expect(before, where).toEqual(now ? [`${t.name}: “${t.start}”`, ...w.turns.slice(0, -1).flatMap((x) => [`You: “${x.you}”`, `${t.name}: “${x.they}”`])] : [])
      expect(html, where).not.toMatch(/<details[^>]* open/)
      expect(buttons(html).length, where).toBe(isOver(w) ? 2 : linesAt(t, w).length + 1)
      if (!isOver(w)) expect(html, where).toMatch(/role="group" aria-labelledby="pt-say"/)
      // Nothing waits, blinks or counts.
      expect(html, where).not.toMatch(/typing|progress|role="timer"|\d+ of \d+/)
    }
  })
  it('ends with what was settled, what wasn’t, and one line to try, and no marks', () => {
    for (const t of TALKS) for (const i of [0, 1, 2, 3]) {
      const w = through(t, i).at(-1)!, e = ending(t, w), html = draw(<End talk={t} walk={w} onAgain={nothing} onOut={nothing} />), text = plain(html)
      sound(html, t.id); expect(heading(html)).toBe(`How it stands with ${t.name}`)
      for (const x of [...e.settled, ...e.left, `“${e.next}”`]) expect(text).toContain(x)
      expect(text.includes('Still open')).toBe(e.left.length > 0)
      expect(text).not.toMatch(/\bscored?\b|\bpoints\b|\d+ (?:out )?of \d+|\d+%|great job|well done|\bcorrect\b/i)
      expect(buttons(html)).toEqual(['Back to Coach Enter', 'Try it another way'])
    }
  })
})

describe('a made-up match on the page', () => {
  it('tells the story, asks one question at a time, and says what a pick gives you without marking it', () => {
    for (const m of MATCHES) {
      const story = draw(<Story m={m} onStart={nothing} onOut={nothing} />)
      sound(story, m.id); for (const x of m.story) expect(plain(story)).toContain(x)
      QUESTIONS.forEach((q, at) => {
        const ask = (picked: (typeof KINDS)[number] | null) => draw(<QuestionView m={m} at={at} order={KINDS} picked={picked} onPick={nothing} onNext={nothing} onOut={nothing} />)
        let html = ask(null)
        sound(html, m.id); expect(heading(html)).toBe(q.ask); expect(spoken(html)).toEqual([])
        expect(html).toMatch(/class="primary" aria-disabled="true"/)
        for (const k of KINDS) {
          html = ask(k)
          expect(spoken(html)).toEqual([m.asks[at][k][1]]); expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
          expect(html).not.toMatch(/class="(?:right|wrong)|verdict|aria-disabled="true"/)
          for (const o of KINDS) expect(buttons(html).some((b) => b.startsWith(m.asks[at][o][0]))).toBe(true)
        }
      })
      const end = draw(<Reads m={m} picks={['plain', 'blame', 'vague', 'plain']} onNext={nothing} onOut={nothing} />)
      sound(end, m.id); for (const [i, k] of (['plain', 'blame', 'vague', 'plain'] as const).entries()) expect(plain(end)).toContain(m.asks[i][k][0])
    }
  })
})

describe('on the Coach page', () => {
  const summary = (html: string) => plain(/<summary>(.*?)<\/summary>/.exec(html)![1]).trim()
  it('each is one line until it’s opened', () => {
    expect(summary(draw(<Talks head={{ current: null }} onOpen={nothing} />))).toBe('Talk with a partner Plan a match with somebody made up')
    expect(summary(draw(<AfterMatch onPractice={nothing} onCopy={nothing} />))).toBe('After the match Four short questions, while it’s fresh')
  })
  it('lists the eight, and says which have been talked through', async () => {
    let html = draw(<Talks head={{ current: null }} onOpen={nothing} />)
    sound(html, 'talks', 0)
    expect(buttons(html)).toEqual(TALK_LIST.map((t) => `${t.name} ${t.who}`))
    await store.record(talkedEvent(store.derived, 'talk.sol'))
    html = draw(<Talks head={{ current: null }} onOpen={nothing} />)
    expect(buttons(html).filter((b) => b.endsWith('done'))).toEqual(['Sol Hardly says a word done'])
  })
  it('asks the four questions, each with its label, and shows what was saved with a way to copy it', async () => {
    let html = draw(<AfterMatch onPractice={nothing} onCopy={nothing} />)
    sound(html, 'after', 0)
    for (const q of QUESTIONS) expect(html).toContain(`<label for="af-${q.key}">${q.ask}</label>`)
    expect(buttons(html)).toEqual(['Log this match', 'Practice on a made-up match'])
    await store.record({ k: 'st', key: `${PREFIX}x`, val: { day: '2030-01-05', meant: 'Three tips', happened: 'Two tips', why: '', change: 'Start sooner' } })
    html = draw(<AfterMatch onPractice={nothing} onCopy={nothing} />)
    sound(html, 'after, one', 0)
    expect(summary(html)).toBe('After the match 1 match')
    expect(plain(html)).toContain('Plan: Three tips'); expect(plain(html)).not.toContain('Why: ')
    expect(html).toContain('aria-label="Copy to the evidence log: the match from Jan 5, 2030"')
  })
  it('the evidence log starts empty when nothing’s been handed to it', () => {
    const html = draw(<EvidenceLog />)
    expect(html).toMatch(/<textarea id="ev-text"[^>]*><\/textarea>/); expect(spoken(html)).toEqual([])
  })
})
