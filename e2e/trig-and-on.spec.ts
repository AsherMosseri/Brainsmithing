import { expect, test, type Page } from '@playwright/test'
import { algebraAnswer, enterRight, pictureOf } from './helpers'
import { checkRight, docked, legible, lesson, look, readable, tapAnswer } from './one-lesson'

// Strands 21, 24 and 25, a lesson from each of their files: an expression with
// sines in it, a vector, a derivative and an antiderivative, each given with the
// pad's own keys; a network to find a way through; and numbered lines to judge.
// On the smallest phone every key, Check and the answer have to be on screen
// together.

const PHONE = { name: 'phone, dark', viewport: { width: 390, height: 844 }, colorScheme: 'dark' } as const
const SMALL = { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' } as const

// A lesson draws its own questions, so now and then one never asks the kind a test
// has to see, and says so. A fresh lesson draws others.
test.describe.configure({ retries: 3 })

/** The answer to give, tapped on the pad when it's algebra and entered however it's asked for when it isn't. */
async function give(page: Page, prompt: string): Promise<void> {
  const answer = await algebraAnswer(page)
  if (answer !== null) await tapAnswer(page, answer)
  else expect(await enterRight(page), prompt).toBe(true)
}

for (const c of [SMALL, PHONE]) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: true })

  // The answers each lesson has to have asked for at least once.
  for (const [skill, what, asks] of [
    ['ma.s21.07', 'an expression with sines and secants', /sin|cos|tan|csc|sec|cot/],
    ['ma.s21.15', 'a vector, in its boxes', /^⟨.*, .*⟩$/],
    ['ma.s25.06', 'a derivative', /x/],
    ['ma.s25.13', 'an antiderivative, with its + C', /C/],
  ] as const) test(`${what}: tapped on the pad and marked right`, async ({ page }) => {
    let seen = 0
    await lesson(page, skill, async (prompt) => {
      const wanted = await algebraAnswer(page)
      if (wanted !== null && asks.test(wanted) && seen++ === 0) {
        await docked(page, true)
        await look(page, what)
      }
      await give(page, prompt)
      await checkRight(page, prompt)
    })
    expect(seen, `questions answered with ${what}`).toBeGreaterThan(0)
  })

  test('a network: drawn, said place by place, and the way through it typed', async ({ page }) => {
    let drawn = 0
    await lesson(page, 'ma.s24.14', async (prompt) => {
      if ((await page.locator('svg#picture').count()) && drawn++ === 0) {
        expect(await pictureOf(page)).toMatch(/\bA\b.*\bB\b/)
        await readable(page)
        await docked(page, true, c !== SMALL)
        await look(page, 'a network and a pad')
      }
      await give(page, prompt)
      await checkRight(page, prompt)
    })
    expect(drawn).toBeGreaterThan(0)
  })

  test('numbered lines: each on a line of its own, with the keys in reach under them', async ({ page }) => {
    let told = 0
    await lesson(page, 'ma.s24.05', async (prompt) => {
      const lines = page.locator('h1.prompt .numbered')
      if ((await lines.count()) > 1 && told++ === 0) {
        const tops = await lines.evaluateAll((all) => all.map((x) => Math.round(x.getBoundingClientRect().top)))
        expect([...tops].sort((a, b) => a - b), 'one under another').toEqual(tops)
        expect(new Set(tops).size).toBe(tops.length)
        await expect(page.locator('.keypad')).toBeInViewport({ ratio: 1 })
        await expect(page.getByRole('button', { name: /^Check(\s*Enter)?$/ })).toBeInViewport({ ratio: 1 })
        await look(page, 'numbered lines and a pad')
      }
      await give(page, prompt)
      await checkRight(page, prompt)
    })
    expect(told).toBeGreaterThan(0)
  })
})

test.describe(SMALL.name, () => {
  test.use({ viewport: SMALL.viewport, colorScheme: SMALL.colorScheme, hasTouch: true })

  test('a limit from a graph: the graph and the keys together, and four graphs to pick from', async ({ page }) => {
    let drawn = 0
    await lesson(page, 'ma.s25.01', async (prompt) => {
      if (await page.locator('.choices.graphs').count()) await legible(page)
      else if ((await page.locator('svg#picture').count()) && drawn++ === 0) {
        await readable(page)
        await docked(page, true, false)
        await look(page, 'a graph and a pad')
      }
      await give(page, prompt)
      await checkRight(page, prompt)
    })
    expect(drawn).toBeGreaterThan(0)
  })
})
