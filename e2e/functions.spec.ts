import { expect, test, type Page } from '@playwright/test'
import { algebraAnswer, enterRight, pictureOf } from './helpers'
import { checkRight, docked, legible, lesson, look, readable, sameDraws, tapAnswer } from './one-lesson'

// Strands 10 to 16, a lesson from each of their three files and more: a
// parabola's vertex marked and its graph picked, a layout for synthetic
// division, logs, an interval, a complex number and a matrix, each given with
// the pad's own keys. On the smallest phone every key, Check and the answer
// have to be on screen together.

const PHONE = { name: 'phone, dark', viewport: { width: 390, height: 844 }, colorScheme: 'dark' } as const
const SMALL = { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' } as const

// The questions are the same on every run. A retry has others, for the day a change to
// the problems takes a kind out of these (one-lesson.ts).
test.describe.configure({ retries: 3 })
test.beforeEach(({ page }) => sameDraws(page))

/** The answer to give, tapped on the pad when it's algebra and entered however it's asked for when it isn't. */
async function give(page: Page, prompt: string): Promise<string | null> {
  const answer = await algebraAnswer(page)
  if (answer !== null) await tapAnswer(page, answer)
  else expect(await enterRight(page), prompt).toBe(true)
  return answer
}

for (const c of [SMALL, PHONE]) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: true })

  // The answers each lesson has to have asked for at least once.
  for (const [skill, what, asks] of [
    ['ma.s13.05', 'a log, with a box for its base', /log_|ln/],
    ['ma.s12.08', 'an interval, with ∞ and square brackets', /infinity|\[|\]/],
    ['ma.s16.02', 'a complex number', /i/],
    ['ma.s16.06', 'a matrix, box by box', /^\[.*;.*\]$/],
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

  test('a parabola: its vertex marked on the grid, or its graph picked from four', async ({ page }) => {
    const looked = new Set<string>()
    await lesson(page, 'ma.s11.07', async (prompt) => {
      const graphs = (await page.locator('.choices.graphs').count()) > 0, marks = (await page.locator('.arrows').count()) > 0, drawn = (await page.locator('svg#picture').count()) > 0
      const kind = graphs ? 'four graphs' : marks ? 'a grid to mark' : drawn ? 'a graph and a pad' : ''
      if (kind && !looked.has(kind)) {
        looked.add(kind)
        if (graphs) {
          await legible(page)
          const said = await page.locator('.choices.graphs [id^="aloud-"]').allTextContents()
          expect(new Set(said).size, 'four different descriptions').toBe(4)
        } else {
          expect(await pictureOf(page)).toMatch(/^A coordinate grid/)
          await readable(page)
        }
        await look(page, kind)
      }
      await give(page, prompt)
      await checkRight(page, prompt)
    })
    expect(looked.has('four graphs') || looked.has('a grid to mark'), 'a graph marked or picked').toBe(true)
  })
})

test.describe(SMALL.name, () => {
  test.use({ viewport: SMALL.viewport, colorScheme: SMALL.colorScheme, hasTouch: true })

  test('synthetic division: the rows are drawn, and said', async ({ page }) => {
    let drawn = 0
    await lesson(page, 'ma.s10.14', async (prompt) => {
      if ((await page.locator('svg#picture').count()) && drawn++ === 0) {
        // The first of its kind says so after the picture's words.
        await expect(page.locator('h1.prompt')).toHaveAccessibleDescription(new RegExp(`^${(await pictureOf(page)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))
        await look(page, 'the rows and a pad')
      }
      await give(page, prompt)
      await checkRight(page, prompt)
    })
    expect(drawn).toBeGreaterThan(0)
  })

  test('a story about interest: the keys stay in reach under it', async ({ page }) => {
    let told = 0
    await lesson(page, 'ma.s13.02', async (prompt) => {
      if (told++ === 0) {
        const pad = page.locator('.keypad')
        await expect(pad).toBeInViewport({ ratio: 1 })
        await expect(page.getByRole('button', { name: /^Check(\s*Enter)?$/ })).toBeInViewport({ ratio: 1 })
        await look(page, 'a story and a pad')
      }
      await give(page, prompt)
      await checkRight(page, prompt)
    })
    expect(told).toBeGreaterThan(0)
  })
})
