// The tasks: enough of them, short enough, no two alike, and in the app's voice.

import { describe, expect, it } from 'vitest'
import { TITLES } from '../../ui/lessons/titles.ts'
import { SAY_TASKS, SAY_UNITS, sayTask, unitOf } from './bank.ts'
import { LENGTHS, LESSONS, lengthOf, timesOf, type SayTask } from './kit.ts'

const words = (s: string) => s.split(/\s+/).filter(Boolean).length
/** Everything a task says. */
const all = (t: SayTask): string[] => [t.title, ...t.ask, ...(t.show ? [t.show.title, ...t.show.of] : []), ...(t.deal ?? []), ...t.turns.flatMap((x) => [x.name ?? '', x.ask ?? '']).filter(Boolean), t.tip, ...t.checks]
const every = [...SAY_TASKS.flatMap((t) => all(t).map((text) => ({ id: t.id, text }))), ...SAY_UNITS.flatMap((u) => [u.title, u.well].map((text) => ({ id: u.title, text })))]
const off = (re: RegExp) => every.filter(({ text }) => re.test(text)).map(({ id, text }) => `${id}: ${text}`)

describe('the bank', () => {
  it('has about forty tasks in eight units, each once', () => {
    expect(SAY_UNITS).toHaveLength(8); expect(SAY_TASKS.length).toBeGreaterThanOrEqual(40)
    for (const u of SAY_UNITS) { expect(u.tasks.length, u.title).toBeGreaterThanOrEqual(3); expect(u.tasks.length, u.title).toBeLessThanOrEqual(8) }
    for (const t of SAY_TASKS) { expect(t.id).toMatch(/^say\.[a-z0-9-]+$/); expect(sayTask(t.id)).toBe(t); expect(unitOf(t).tasks).toContain(t) }
    expect(sayTask('say.nothing')).toBeUndefined()
  })
  it('says nothing twice', () => {
    const twice = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i)
    expect(twice(SAY_TASKS.map((t) => t.id))).toEqual([]); expect(twice(SAY_TASKS.map((t) => t.title))).toEqual([])
    expect(twice(SAY_TASKS.flatMap((t) => [...t.ask, t.tip, ...t.checks, ...(t.deal ?? []), ...(t.show?.of ?? [])]))).toEqual([])
    expect(twice(SAY_UNITS.map((u) => u.well))).toEqual([])
  })
  it('keeps a task it has once had: the ids are in people’s logs', () => {
    expect(SAY_TASKS.map((t) => t.id.slice(4))).toMatchInlineSnapshot(`
      [
        "shoelace",
        "kitchen-button",
        "game-rules",
        "loop",
        "way-in",
        "mix-up",
        "start-to-end",
        "small-wrong",
        "shorter",
        "strangest-first",
        "goat",
        "learned",
        "one-scene",
        "both-sides",
        "one-rule",
        "pick-one",
        "cocoa",
        "changed-mind",
        "fair-two",
        "two-days",
        "ten-minutes",
        "no-thanks",
        "surprise",
        "dont-know",
        "the-cat",
        "thank-one",
        "thirty-fifteen",
        "new-here",
        "screen-died",
        "last-half-minute",
        "flat-tire",
        "kid-expert",
        "trip-off",
        "harbor",
        "shapes",
        "last-bus",
        "forecast",
        "is-it-on",
        "bug-fix",
        "judge-what",
        "judge-why",
        "judge-wrong",
        "judge-you",
        "walk-around",
      ]
    `)
  })
  it('runs from fifteen seconds to two minutes, with some of each', () => {
    const secs = SAY_TASKS.flatMap((t) => t.turns.map((x) => x.secs))
    expect(new Set(secs)).toEqual(new Set(LENGTHS.filter((x) => x !== 90)))
    for (const t of SAY_TASKS) { if (t.turns.length > 1) for (const x of t.turns) { expect(x.name, t.id).toBeTruthy(); expect(x.name!.length, t.id).toBeLessThanOrEqual(20) } else expect(t.turns[0].name).toBeUndefined() }
  })
  it('is short to read: a title fits a phone, an ask is a few lines, a tip is one sentence', () => {
    for (const t of SAY_TASKS) {
      expect(t.title.length, t.title).toBeLessThanOrEqual(36)
      expect(words(t.ask.join(' ')), t.id).toBeLessThanOrEqual(56)
      expect(words(t.tip), t.tip).toBeLessThanOrEqual(24)
      expect(t.tip.replace(/“[^”]*”/g, '').match(/[.?!]/g), t.tip).toHaveLength(1); expect(t.tip).toMatch(/\.$/)
      for (const q of t.checks) { expect(q).toMatch(/^(?:Would|Could|Did|Does|Is|Was|Where) .*\?$/); expect(words(q), q).toBeLessThanOrEqual(18) }
    }
    for (const u of SAY_UNITS) expect(u.well).toMatch(/^(?:What|Which) .*\?$/)
  })
  it('asks what a listener would get, at least once in every task', () => {
    for (const t of SAY_TASKS) expect(t.checks.some((q) => /\b(?:they|them|someone|anyone|people|teacher|neighbor|judge|walker|driver|each of them|expert|seven-year-old|teammate|listener|only be|sound|picture)\b/i.test(q)), t.id).toBe(true)
  })
  it('gives each text to read about as long as it takes at a calm pace', () => {
    const texts = SAY_TASKS.filter((t) => t.show?.kind === 'text')
    expect(texts.length).toBeGreaterThanOrEqual(3)
    for (const t of texts) { const at140 = (words(t.show!.of.join(' ')) / 140) * 60; expect(at140 / t.turns[0].secs, t.id).toBeGreaterThan(0.6); expect(at140 / t.turns[0].secs, t.id).toBeLessThan(1.25) }
  })
  it('leans on real lessons of Speaking and people, and on most of them', () => {
    for (const [id, title] of Object.entries(LESSONS)) expect(TITLES.speaking.find((x) => x.id === `life.say.${id}`)?.title, id).toBe(title)
    expect(new Set(SAY_TASKS.map((t) => t.lesson))).toEqual(new Set(Object.keys(LESSONS)))
  })
})

describe('its voice', () => {
  it('counts nothing and grades nothing', () => {
    expect(off(/\bscore|\bgrade[sd]?\b|(?<!judge )\bpoints\b|streak|\bum\b|filler|words a minute|\bperfect|\bbad\b|\bfail|mistake|\bwell done\b|great job/i)).toEqual([])
  })
  it('never preaches or pushes', () => { expect(off(/\bshould\b(?! have happened| everyone get)|\bmust\b|remember to|important|appropriate|be confident|nervous/i)).toEqual([]) })
  it('asks for nothing private, and leaves out what isn’t a game', () => { expect(off(/\breligio|politic|\bdiet|weight|\bbody\b|\bill\b|sick|\bdate\b|dating|crush|weapon|\bgun|alcohol|\bbeer|your (?:address|full name|phone number|password)|therap|depress/i)).toEqual([]) })
  it('names no team, company or real person', () => { expect(off(/\bFTC\b|\bFIRST\b|\bteam \d|\b\d{4,5}\b|™|®/)).toEqual([]) })
  it('is set the way the app is: curly quotes, and no dash or exclamation of its own', () => {
    expect(off(/['"]|—| - |!(?!”)/)).toEqual([])
    expect(off(/\s{2,}|^\s|\s$/)).toEqual([])
  })
})

it('says how long in words', () => {
  expect(LENGTHS.map(lengthOf)).toEqual(['15 seconds', '30 seconds', '45 seconds', 'a minute', 'a minute and a half', 'two minutes'])
  expect(['say.goat', 'say.shorter', 'say.both-sides', 'say.flat-tire'].map((id) => timesOf(sayTask(id)!))).toEqual(['About a minute', '60 seconds, then 45, then 30', 'Twice, about 45 seconds each', '15 seconds, then 30'])
})
