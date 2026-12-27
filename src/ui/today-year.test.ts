// The line of subjects on Today, over every plan a made-up year brings, at each
// length: short enough to be read at a glance, and true to the plan.

import { beforeAll, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import { knowing, knowingEnglish, simulateMath } from '../subjects/math/sim-learner.ts'
import { DAY_OFF, LATE, PAUSED } from '../subjects/math/sim-days.ts'
import { subjectsLine, todayWords } from './today.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const EVERY = ['mental math', 'math', 'English', 'FTC', 'reviews', 'words', 'word parts', 'spelling', 'reading', 'writing', 'a word', 'a fact', 'a word and a fact']

for (const len of [10, 20, 30] as const) it(`${len} minutes a day, for a year`, { timeout: 240_000 }, async () => {
  const { days } = await simulateMath({ sch, days: 365, seed: `today${len}`, len, ftc: true, english: true, knowsEnglish: knowingEnglish('today', 0.4), words: true, spelling: true, trivia: true, reading: true, writing: true, course: 'geo', knows: knowing('today', 0.3), skip: DAY_OFF, light: (d) => d > 0 && LATE(d), paused: PAUSED })
  const seen = new Set<string>(), titles = new Set<string>()
  for (const { day, plan } of days) {
    const at = `day ${day}: ${plan.line}`, line = subjectsLine(plan.blocks), names = line.split(/, then |, /).filter(Boolean)
    if (!plan.blocks.length) { expect(line, at).toBe(''); continue }
    names.forEach((n) => { expect(EVERY, at).toContain(n); seen.add(n) })
    expect(new Set(names).size, at).toBe(names.length)
    // Two lines on most phones and three on the smallest. Each part once, the word and the fact last.
    expect(line.length, `${at}\n${line}`).toBeLessThanOrEqual(90)
    expect((line.match(/then/g) ?? []).length, at).toBe(names.length > 1 ? 1 : 0)
    const ends = plan.blocks.filter((b) => b.kind === 'close').length
    expect(/a word|a fact/.test(names.at(-1)!), at).toBe(ends > 0); expect(names.slice(0, -1).join(), at).not.toMatch(/a word|a fact/)
    // Everything the whole sentence names has its subject in the line.
    for (const [said, name] of [['mental-math warm-up', 'mental math'], ['math check', 'math'], ['math: ', 'math'], ['math practice', 'math'], ['English: ', 'English'], ['English check', 'English'], ['English practice', 'English'], ['new FTC card', 'FTC'], ['FTC practice', 'FTC'], ['some spelling', 'spelling'], ['piece of writing', 'writing'], ['word parts', 'word parts'], [', reading', 'reading']]) {
      if (plan.mode !== 'first' && plan.line.includes(said)) expect(names, `${at}\n${line}`).toContain(name)
    }
    const w = todayWords({ plan, done: false, paused: PAUSED(day) })
    titles.add(w.title.replace(/\d+/, 'n'))
    // The fold has all of the sentence, a part to a line, and nothing else.
    if (plan.mode !== 'first' && plan.mode !== 'light') {
      expect(w.parts.length, at).toBeGreaterThan(0)
      for (const p of w.parts) expect(plan.line.toLowerCase(), at).toContain(p.toLowerCase())
      expect(w.parts.join(', ').length, at).toBeGreaterThanOrEqual(plan.line.replace(/^Catching up[^.]*\. /, '').replace(/ Everything else is solid.*$/, '').length - 'then .'.length)
    }
    expect(w.title.length, at).toBeLessThanOrEqual(30); expect(w.says.length, at).toBeLessThanOrEqual(3)
    for (const x of w.says) expect(x.length, x).toBeLessThanOrEqual(120)
  }
  expect([...titles].sort()).toEqual(['About n minutes', 'Catching up', 'First, what you already know', 'Light review'].sort())
  for (const n of ['mental math', 'math', 'English', 'spelling']) expect(seen, n).toContain(n)
})
