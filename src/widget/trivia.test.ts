import { describe, expect, it } from 'vitest'
import { screenOf } from '../app/router.ts'
import { allFacts, findFact } from '../gen/trivia/trivia.ts'
import { FACT_COUNT } from '../subjects/trivia/catalog.ts'
import { triviaJson } from './index.ts'
import { APP_URL } from './shape.ts'
import { makeTrivia, triviaFaults, triviaToJson, type TriviaFile } from './trivia.ts'

const t = JSON.parse(triviaJson()) as TriviaFile

describe('/widget-trivia.json', () => {
  it('has the names its reader knows, and every fact once', () => {
    expect(Object.keys(t)).toEqual(['v', 'subject', 'url', 'questions'])
    for (const q of t.questions) expect(Object.keys(q)).toEqual(['id', 'prompt', 'choices', 'answer', 'why'])
    expect(t.questions).toHaveLength(FACT_COUNT)
    expect(t.questions.map((q) => q.id).sort()).toEqual(allFacts().map((f) => f.id).sort())
  })
  it('has each question with its own answer, in a place that varies', () => {
    for (const q of t.questions) {
      const f = findFact(q.id)!
      expect(q).toMatchObject({ prompt: f.ask, why: f.why })
      expect(q.choices[q.answer]).toBe(f.right)
      expect([...q.choices].sort()).toEqual([f.right, ...f.wrong].sort())
    }
    for (let i = 0; i < 4; i++) expect(t.questions.filter((q) => q.answer === i).length).toBeGreaterThan(60)
  })
  it('is the same in every build, and mixes its topics', () => {
    expect(triviaJson()).toBe(JSON.stringify(t))
    const topics = t.questions.map((q) => findFact(q.id)!.topic)
    expect(topics.slice(1).filter((x, i) => x === topics[i]).length).toBeLessThan(t.questions.length / 4)
  })
  it('opens a real page, and holds nothing about anyone', () => {
    expect(t.url).toBe(`${APP_URL}/games`)
    expect(screenOf('/games')).toBeTruthy()
    expect(new Set([...JSON.stringify(t).matchAll(/https?:\/\/[^/"]+/g)].map((m) => m[0]))).toEqual(new Set([APP_URL]))
  })
  it('is never written empty, or with a part missing or too long', () => {
    const facts = allFacts(), file = (change: object) => () => triviaToJson(makeTrivia([{ ...facts[0], ...change }, ...facts.slice(1)], t.url))
    expect(triviaFaults(t)).toEqual([])
    expect(file({})).not.toThrow()
    expect(file({ why: '' })).toThrow(/the reason is 0/)
    expect(file({ ask: 'x'.repeat(131) })).toThrow(/the question is 131/)
    expect(() => triviaToJson(makeTrivia([], t.url))).toThrow(/no questions/)
    expect(triviaFaults({ ...t, questions: [t.questions[0], t.questions[0]] }).join()).toMatch(/comes twice/)
    expect(triviaFaults({ ...t, questions: [{ ...t.questions[0], answer: 9 }] }).join()).toMatch(/no choice is the answer/)
  })
})
