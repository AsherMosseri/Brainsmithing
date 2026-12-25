import { expect, test, type Page } from '@playwright/test'
import { algebraAnswer, enterRight, keptFor, pictureOf, promptOf, pressAll } from './helpers'
import { docked, legible, lessonOver, look, tapAnswer, toLesson } from './one-lesson'

// Geometry: a triangle to scale with its marks and an exact answer tapped on
// the pad; shapes moved on a grid, by mark, by coordinates or picked from four
// pictures; an answer typed before it was rounded; and the equation of a circle.

const PHONE = { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light', hasTouch: true } as const
const SMALL = { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true } as const
const DARK = { ...PHONE, name: 'phone, dark', colorScheme: 'dark' } as const
const MAC = { name: 'Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false } as const

const check = (page: Page) => page.getByRole('button', { name: /^Check/ })

/** Checks what's entered, expects it right, and goes on. */
async function checkRight(page: Page, prompt: string) {
  await check(page).click()
  await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.locator('.verdict')).toHaveCount(0)
}

/** A lesson from its explanation to its end, one question at a time. */
async function lesson(page: Page, skill: string, each: (prompt: string, n: number) => Promise<void>) {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await toLesson(page, skill)
  await look(page, 'the explanation')
  await page.getByRole('button', { name: /^Try one/ }).click()
  await expect(page.locator('h1.prompt')).toBeFocused()
  for (let i = 0; !(await lessonOver(page)); i++) {
    if (i > 16) throw new Error('the lesson never ended')
    await each(await promptOf(page), i)
  }
  expect(errors).toEqual([])
}

/** The picture is on screen, its labels are 14 px or more, and its lines take the text's color. */
async function readable(page: Page) {
  const p = await page.locator('svg#picture').evaluate((el) => {
    const box = el.getBoundingClientRect(), scale = box.width / (el as unknown as SVGSVGElement).viewBox.baseVal.width
    return {
      left: box.left, right: box.right, wide: window.innerWidth, stroke: getComputedStyle(el.querySelector('.dg-main')!).stroke, ink: getComputedStyle(document.body).color,
      smallest: Math.min(...[...el.querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')) * scale)),
    }
  })
  expect(p.left).toBeGreaterThanOrEqual(0)
  expect(p.right).toBeLessThanOrEqual(p.wide)
  expect(p.smallest).toBeGreaterThanOrEqual(13.99)
  expect(p.stroke).toBe(p.ink)
}

for (const c of [PHONE, SMALL, DARK, MAC]) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch })

  test('a right triangle with its marks, and an exact answer tapped on the pad', async ({ page }) => {
    let seen = 0
    await lesson(page, 'ma.s20.01', async (prompt) => {
      if (await page.locator('svg#picture').count() && !(await page.locator('.hidden-step').count()) && (await algebraAnswer(page)) !== null && seen++ === 0) {
        expect(await pictureOf(page)).toMatch(/right angle/)
        await expect(page.locator('h1.prompt')).toHaveAccessibleDescription(await pictureOf(page))
        await readable(page)
        await docked(page, c.viewport.width < 900)
        await look(page, 'a triangle and a pad')
      }
      const answer = await algebraAnswer(page)
      if (answer !== null) await tapAnswer(page, answer)
      else expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    expect(seen).toBeGreaterThan(0)
  })
})

for (const c of [SMALL, DARK]) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch })

  test('a shape slid on a grid: marked, given by coordinates, or picked from four pictures', async ({ page }) => {
    const looked = new Set<string>()
    await lesson(page, 'ma.s19.01', async (prompt) => {
      const graphs = (await page.locator('.choices.graphs').count()) > 0, marks = (await page.locator('.arrows').count()) > 0, drawn = (await page.locator('svg#picture').count()) > 0
      const kind = graphs ? 'four grids' : marks ? 'a grid to mark' : drawn ? 'a grid with two triangles' : ''
      if (kind && !looked.has(kind)) {
        looked.add(kind)
        if (graphs) {
          await legible(page)
          const said = await page.locator('.choices.graphs [id^="aloud-"]').allTextContents()
          expect(new Set(said).size, 'four different descriptions').toBe(4)
        } else await readable(page)
        await look(page, kind)
      }
      expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    // Which kinds come up is up to the day; one with a grid always does.
    expect(looked.size).toBeGreaterThan(0)
  })
})

test.describe('small phone', () => {
  test.use({ viewport: SMALL.viewport, hasTouch: true })

  test('an answer typed before it was rounded isn’t scored until it’s rounded', async ({ page }) => {
    let unrounded = 0
    await lesson(page, 'ma.s20.03', async (prompt) => {
      const raw = (await keptFor(page))!.raw!
      expect(await pictureOf(page), 'a triangle with every question').not.toBe('')
      // Now and then one comes out with a single place anyway.
      if (Number(raw).toFixed(1) !== String(Number(raw)) && !/^\d+$/.test(String(Number(raw))) && unrounded++ === 0) {
        await pressAll(page, raw)
        await check(page).click()
        await expect(page.locator('.gate-note')).toHaveText('Right so far. Now round it as the question asks.')
        await expect(page.locator('.verdict')).toHaveCount(0)
        await look(page, 'an answer still to round')
        for (let i = 0; i < raw.length; i++) await page.keyboard.press('Backspace')
      }
      expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    expect(unrounded).toBeGreaterThan(0)
  })

  test('the equation of a circle, tapped on the pad', async ({ page }) => {
    let circles = 0
    await lesson(page, 'ma.s19.08', async (prompt) => {
      const answer = await algebraAnswer(page)
      if (answer?.includes('²') || answer?.includes('^2')) circles++
      if (answer !== null) await tapAnswer(page, answer)
      else expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    })
    expect(circles).toBeGreaterThan(0)
  })
})
