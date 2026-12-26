import { expect, test } from '@playwright/test'
import { enterRight, pictureOf } from './helpers'
import { checkButton, checkRight, docked, legible, lesson, look, readable, sameDraws } from './one-lesson'

// Geometry written by hand: a proof with its figure and its lines, a pattern to
// fold with four pictures to pick from, and the marks of a compass. Each at the
// two phone sizes, light and dark. On the smallest phone a proof's lines have to
// be readable, its figure as big as its labels need, and the keys in reach.

const SIZES = [{ name: 'small phone', viewport: { width: 320, height: 568 } }, { name: 'phone', viewport: { width: 390, height: 844 } }] as const

// The questions are the same on every run. A retry has others (one-lesson.ts).
test.describe.configure({ retries: 3 })
test.beforeEach(({ page }) => sameDraws(page))

for (const { name, viewport } of SIZES) for (const colorScheme of ['light', 'dark'] as const) test.describe(`${name}, ${colorScheme}`, () => {
  test.use({ viewport, colorScheme, hasTouch: true })

  test('a proof: its lines one under another beside its figure, and an answer picked or typed', async ({ page }) => {
    const looked = new Set<string>()
    await lesson(page, 'ma.s18.08', async (prompt) => {
      const lines = page.locator('h1.prompt .numbered'), keys = (await page.locator('.keypad').count()) > 0, kind = keys ? 'a proof and a pad' : 'a proof and four choices'
      if (prompt.includes('Prove: ') && (await lines.count()) > 0 && (await page.locator('svg#picture').count()) > 0 && !looked.has(kind)) {
        looked.add(kind)
        const at = await lines.evaluateAll((all) => all.map((x) => ({ top: Math.round(x.getBoundingClientRect().top), size: parseFloat(getComputedStyle(x).fontSize) })))
        expect(at.map((x) => x.top), 'one under another').toEqual([...new Set(at.map((x) => x.top))].sort((a, b) => a - b))
        for (const x of at) expect(x.size).toBeGreaterThanOrEqual(16)
        expect(await pictureOf(page)).toMatch(/\b[A-Z]{2}\b/)
        await readable(page)
        if (keys) await docked(page, true, false)
        await look(page, kind)
      }
      expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    expect(looked.size, 'questions with a proof and its figure').toBeGreaterThan(0)
  })

  test('a pattern to fold: drawn and said square by square, and four pictures by their names', async ({ page }) => {
    let drawn = 0, picked = 0
    await lesson(page, 'ma.s17.11', async (prompt) => {
      const cards = page.locator('.choices.graphs button')
      if ((await cards.count()) > 0) {
        if (picked++ === 0) {
          await legible(page)
          for (const [n, letter] of ['A', 'B', 'C', 'D'].entries()) {
            await expect(cards.nth(n)).toHaveAccessibleName(new RegExp(`^Picture ${letter}`))
            await expect(cards.nth(n)).toHaveAccessibleDescription(/^Six equal squares joined edge to edge\./)
          }
          await look(page, 'four patterns to pick from')
        }
      } else if ((await page.locator('svg#picture').count()) > 0 && drawn++ === 0) {
        await readable(page)
        await expect(checkButton(page)).toBeInViewport({ ratio: 1 })
        await look(page, 'a pattern to fold')
      }
      expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    // Four to pick from come in under half of these lessons, so they're looked at when they do. Their names are held by checks.test.ts.
    expect(drawn).toBeGreaterThan(0)
  })

  test('compass marks: drawn, said without what they make, and answered', async ({ page }) => {
    let drawn = 0
    await lesson(page, 'ma.s18.16', async (prompt) => {
      if ((await page.locator('svg#picture').count()) > 0 && drawn++ === 0) {
        expect(await pictureOf(page)).toMatch(/\b(?:arcs?|circles?)\b/i)
        await readable(page)
        if ((await page.locator('.keypad').count()) > 0) await docked(page, true, false)
        await look(page, 'compass marks')
      }
      expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    expect(drawn).toBeGreaterThan(0)
  })
})
