import { expect, test } from '@playwright/test'
import { enterRight, pictureOf } from './helpers'
import { checkRight, legible, lesson, look, readable, sameDraws } from './one-lesson'

// Statistics and probability: a tree diagram with a probability on each
// branch, a two-way table, and a scatter plot with a choice of words. Each is a
// whole lesson, looked over once for every picture that comes with it.

const PHONE = { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' } as const
const SMALL = { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' } as const
const DARK = { name: 'small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark' } as const

for (const [skill, what, says, on] of [
  ['ma.s23.03', 'a tree diagram', /^A tree diagram/, [SMALL, DARK]],
  ['ma.s22.08', 'a two-way table', /^A table\. Its columns are/, [SMALL, DARK]],
  ['ma.s22.09', 'a scatter plot', /^A scatter plot/, [PHONE, SMALL]],
] as const) for (const c of on) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: true })

  test(`${what}: a lesson from its explanation to its end`, async ({ page }) => {
    const looked = new Set<string>()
    await lesson(page, skill, async (prompt) => {
      const choices = (await page.locator('.choices button').count()) > 0, drawn = (await page.locator('svg#picture').count()) > 0
      const kind = `${drawn ? what : 'words alone'}, ${choices ? 'with choices' : 'and a pad'}`
      if (!looked.has(kind)) {
        looked.add(kind)
        if (drawn) {
          expect(await pictureOf(page), 'what a screen reader says').toMatch(says)
          // The first of a new kind has a line about that after it.
          await expect(page.locator('h1.prompt')).toHaveAccessibleDescription(says)
          await readable(page)
        }
        if (await page.locator('.choices.graphs').count()) await legible(page)
        await look(page, kind)
      }
      expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    expect([...looked].some((x) => x.startsWith(what))).toBe(true)
  })
})

// The questions are the same on every run. A retry has others, for the day a change to
// the problems takes a kind out of these (one-lesson.ts).
test.describe.configure({ retries: 3 })
test.beforeEach(({ page }) => sameDraws(page))

test.describe('small phone', () => {
  test.use({ viewport: SMALL.viewport, hasTouch: true })

  test('questions with a sentence or two before them fit the screen', async ({ page }) => {
    let told = 0
    await lesson(page, 'ma.s23.07', async (prompt) => {
      if (told++ === 0) await look(page, 'a story and a pad')
      expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    expect(told).toBeGreaterThan(0)
  })
})
