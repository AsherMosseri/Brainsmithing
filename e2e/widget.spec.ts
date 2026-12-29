import { expect, test } from '@playwright/test'

// What a phone's widget does: asks for the file with no sign-in and no app open.

test('/widget.json is served as JSON, with today in it', async ({ request }) => {
  const res = await request.get('/widget.json')
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('application/json')
  const w = await res.json() as { v: number; subjects: unknown[]; news: unknown[]; days: { date: string; word: { word: string }; question: { prompt: string } }[] }
  expect(w.v).toBe(1)
  expect(w.subjects.length).toBeGreaterThan(0)
  expect(w.news.length).toBeGreaterThan(0)
  const today = w.days.find((d) => d.date === new Date().toISOString().slice(0, 10))
  expect(today?.word.word).toBeTruthy()
  expect(today?.question.prompt).toBeTruthy()
})

test('/widget-trivia.json is served as JSON, with every question', async ({ request }) => {
  const res = await request.get('/widget-trivia.json')
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('application/json')
  const t = await res.json() as { v: number; questions: { prompt: string }[] }
  expect(t.v).toBe(1)
  expect(t.questions.length).toBeGreaterThanOrEqual(400)
})
