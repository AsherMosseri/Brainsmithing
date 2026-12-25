import { expect, test, type Page } from '@playwright/test'
import { algebraAnswer, blockOf, enterRight, keptFor, pictureOf, promptOf } from './helpers'
import { docked, legible, lessonOver, look, tapAnswer, toLesson } from './one-lesson'

// Lines, their graphs and systems: four graphs to pick from, by click and by
// number key; a point read off a graph and typed; and a domain tapped on the
// pad with the graph above it.

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light', hasTouch: true },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'phone, dark', viewport: { width: 390, height: 844 }, colorScheme: 'dark', hasTouch: true },
  { name: 'Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const

const choices = (page: Page) => page.locator('.choices.graphs button')
const check = (page: Page) => page.getByRole('button', { name: /^Check/ })

/** Checks what's entered, expects it right, and goes on. */
async function checkRight(page: Page, prompt: string) {
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toHaveCount(0)
}

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch })

  test('four graphs to pick from: words for each, by click and by number key, a miss, and a reload', async ({ page }) => {
    test.setTimeout(150_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    // Its hardest problems are always four graphs.
    await toLesson(page, 'ma.s9.06')
    await look(page, 'the explanation')
    await page.keyboard.press('Enter')
    await expect(page.locator('.worked')).toHaveCount(0)
    let picked = 0
    for (let i = 0; !(await lessonOver(page)); i++) {
      if (i > 14) throw new Error('the lesson never ended')
      const prompt = await promptOf(page)
      if (!(await choices(page).count())) {
        if ((await pictureOf(page)) !== '') await look(page, 'a shaded graph')
        expect(await enterRight(page), prompt).toBe(true)
        await checkRight(page, prompt)
        continue
      }
      const right = (await keptFor(page))!.text!, names = ['Graph A', 'Graph B', 'Graph C', 'Graph D'], at = names.indexOf(right)
      expect(at).toBeGreaterThanOrEqual(0)
      const card = (n: number) => choices(page).nth(n)
      if (picked === 0) {
        await expect(page.locator('h1.prompt')).toBeFocused()
        await expect(check(page)).toBeDisabled()
        await legible(page)
        const said = new Set<string>()
        for (const [n, name] of names.entries()) {
          await expect(card(n)).toHaveAccessibleName(new RegExp(`^${name}`))
          await expect(card(n)).toHaveAccessibleDescription(/^A coordinate grid\..+ is shaded\.$/)
          said.add((await page.locator(`#aloud-${n}`).textContent())!)
        }
        expect(said.size, 'four different descriptions').toBe(4)
        await look(page, 'four graphs')
        // A wrong one: its card and the right one are marked, and a line says what it got wrong.
        const wrong = (at + 1) % 4
        await card(wrong).click()
        await expect(card(wrong)).toHaveAttribute('aria-pressed', 'true')
        await expect(check(page)).toBeFocused()
        await check(page).click()
        await expect(page.locator('.verdict')).toHaveText(`Not quite. It’s ${right}.`)
        await expect(card(wrong)).toHaveClass(/wrong/)
        await expect(card(at)).toHaveClass(/right/)
        await expect(page.locator('.slip').first()).toBeVisible()
        await expect(page.locator('.feedback .steps')).toBeVisible()
        await look(page, 'a missed graph')
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict')).toHaveCount(0)
      } else if (picked === 1) {
        // Closed with one chosen but not checked: the same four come back, none chosen.
        await page.keyboard.press(String(at + 1))
        await expect(card(at)).toHaveAttribute('aria-pressed', 'true')
        const said = await page.locator('#aloud-0').textContent()
        await page.reload()
        await expect(blockOf(page)).toHaveText('Math lesson')
        await expect.poll(() => promptOf(page)).toBe(prompt)
        await expect(page.locator('#aloud-0')).toHaveText(said!)
        await expect(page.locator('.choices.graphs [aria-pressed="true"]')).toHaveCount(0)
        await card(at).click()
        await expect(check(page)).toBeFocused()
        await checkRight(page, prompt)
      } else {
        await page.keyboard.press(String(at + 1))
        await expect(check(page)).toBeFocused()
        await checkRight(page, prompt)
      }
      picked++
    }
    expect(picked).toBeGreaterThanOrEqual(3)
    expect(errors).toEqual([])
  })

  test('a solution read off two lines: marked or typed as a point, with "No solution" and "Every point on the line" as buttons', async ({ page }) => {
    test.setTimeout(150_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await toLesson(page, 'ma.s9.01')
    await page.keyboard.press('Enter')
    await expect(page.locator('.worked')).toHaveCount(0)
    let typed = 0
    for (let i = 0; !(await lessonOver(page)); i++) {
      if (i > 14) throw new Error('the lesson never ended')
      const prompt = await promptOf(page)
      if ((await algebraAnswer(page)) !== null && typed++ === 0) {
        await expect(page.locator('svg#picture')).toBeVisible()
        expect(await pictureOf(page)).toMatch(/^A coordinate grid\..*Line A goes through these grid points: .+ Line B goes through these grid points: /)
        const none = page.getByRole('button', { name: 'No solution' }), every = page.getByRole('button', { name: 'Every point on the line' })
        await every.click()
        await expect(every).toHaveAttribute('aria-pressed', 'true')
        await expect(check(page)).toBeFocused()
        await none.click()
        await expect(every).toHaveAttribute('aria-pressed', 'false')
        await look(page, 'two lines and a pad')
      }
      expect(await enterRight(page), prompt).toBe(true)
      await checkRight(page, prompt)
    }
    expect(typed).toBeGreaterThan(0)
    expect(errors).toEqual([])
  })

  test('the domain of a graph, tapped on the pad', async ({ page }) => {
    test.setTimeout(150_000)
    await toLesson(page, 'ma.s8.03')
    await page.getByRole('button', { name: /^Try one/ }).click()
    await expect(page.locator('h1.prompt')).toBeFocused()
    const pad = page.getByRole('group', { name: 'Algebra keypad' })
    let asked = false
    for (let i = 0; !(await lessonOver(page)); i++) {
      if (i > 14) throw new Error('the lesson never ended')
      const prompt = await promptOf(page), answer = (await algebraAnswer(page))!
      if (i === 0) {
        for (const key of await pad.getByRole('button').all()) {
          const box = (await key.boundingBox())!, name = await key.getAttribute('aria-label')
          expect(Math.min(box.width, box.height), `${name}`).toBeGreaterThanOrEqual(44)
          expect(box.x + box.width, `${name}`).toBeLessThanOrEqual(c.viewport.width)
        }
        // The first is an example, its last line left to finish.
        await expect(page.getByText('A new kind of problem.')).toBeVisible()
        await expect(page.locator('.hidden-step')).toHaveCount(1)
        await look(page, 'a graph, its steps and a pad')
      }
      if (!asked && !(await page.locator('.hidden-step').count())) {
        asked = true
        await docked(page, c.viewport.width < 900)
        await look(page, 'a graph and a pad')
      }
      await tapAnswer(page, answer)
      await check(page).click()
      await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
      await page.getByRole('button', { name: /^Next/ }).click()
      await expect(page.locator('.verdict')).toHaveCount(0)
    }
  })
})
