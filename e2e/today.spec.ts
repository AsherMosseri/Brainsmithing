import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { answerRight } from './java-answers'
import { headingOf, planOf, scan } from './helpers'

// What there is besides the plan, on the smallest phone in light and dark: from
// a device that has never been used to a Java lesson, the row that goes on with
// it, and the lessons while a session is paused, which is still there after.

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const rows = (page: Page) => page.locator('.more .jv-subject')
const verdict = (page: Page) => page.locator('.verdict')

/** Answers the question on screen right, and goes on. */
async function through(page: Page) {
  await answerRight(page)
  await expect(verdict(page)).toHaveText('Right.')
  await page.getByRole('button', { name: /^(Next|Finish)/ }).click()
  await expect(verdict(page)).toHaveCount(0)
}

for (const scheme of ['light', 'dark'] as const) test.describe(`a small phone, ${scheme}`, () => {
  test.use({ viewport: { width: 320, height: 568 }, colorScheme: scheme, hasTouch: true, reducedMotion: 'reduce' })
  const look = async (page: Page, where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }

  test('from a brand-new device to a Java lesson, and straight back to the next one', async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/')
    await expect(headingOf(page)).toHaveText('First, what you already know')
    await expect(rows(page)).toHaveText(['Lessons', 'Games and puzzles'])
    await expect(page.locator('#more-lessons')).toHaveText('Java, Spanish, history and 19 more')
    // One strong button, and it's Begin.
    await expect(page.locator('.primary')).toHaveText(['Begin'])
    await expect(button(page, 'Begin')).toBeInViewport({ ratio: 1 })
    await look(page, 'Today, first day')

    // Anywhere in the row, not only its name.
    await page.locator('#more-lessons').click({ force: true })
    await expect(headingOf(page)).toHaveText('Lessons')
    await button(page, 'Java').click()
    await expect(headingOf(page)).toHaveText('Java')
    await button(page, 'Open the lesson').click()
    await expect(headingOf(page)).toHaveText('Making a variable')
    await page.getByRole('button', { name: /^Start the problems/ }).click()
    await look(page, 'a Java question')
    await through(page)

    // Left part-way: one tap from Today is the same lesson, where it was.
    const ask = await headingOf(page).textContent()
    await page.goto('/')
    await expect(rows(page)).toHaveText(['Go on with Java', 'Lessons', 'Games and puzzles'])
    await expect(page.locator('#more-on')).toHaveText('Making a variable')
    await look(page, 'Today, with Java started')
    await button(page, 'Go on with Java').click()
    await expect(headingOf(page)).toHaveText(ask!)
    await expect(page.locator('.count')).toHaveText(/^2 of /)
    for (let i = 0; i < 12 && !(await page.getByText('That’s the lesson done.').count()); i++) await through(page)
    await button(page, 'Back to today').click()

    // Done: the row has the next one, opened at its first page. Its way back is the Java page.
    await expect(page.locator('#more-on')).toHaveText('Picking a type')
    await button(page, 'Go on with Java').click()
    await expect(headingOf(page)).toHaveText('Picking a type')
    await expect(headingOf(page)).toBeFocused()
    await page.getByRole('button', { name: /^Stop/ }).click()
    await expect(headingOf(page)).toHaveText('Java')
    // Asked for once: opened again, the page is the page.
    await page.getByRole('button', { name: /^Today/ }).click()
    await button(page, 'Lessons').click()
    await button(page, 'Java').click()
    await expect(headingOf(page)).toHaveText('Java')
    // The first day is still the first day.
    await page.goto('/')
    await expect(headingOf(page)).toHaveText('First, what you already know')
    expect(errors).toEqual([])
  })

  test('while a session is paused: a lesson, and then the session where it was', async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto('/')
    await button(page, 'Not now').click()
    await button(page, 'Begin').click()
    await page.getByRole('button', { name: /^Start/ }).click()
    for (let i = 0; i < 5; i++) {
      await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
      const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
      for (const ch of n) await page.keyboard.press(ch)
      await page.keyboard.press('Enter')
    }
    await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')
    const asked = await page.locator('h1.prompt').textContent()
    await page.keyboard.press('Escape')

    await expect(headingOf(page)).toHaveText('Paused before the first answer.')
    await expect(rows(page)).toHaveText(['Lessons', 'Games and puzzles'])
    await expect(page.locator('.more-links')).toHaveCount(0)
    const [says, more] = [await page.locator('.plan-time').boundingBox(), await page.locator('.more').boundingBox()]
    expect(more!.y).toBeGreaterThanOrEqual(says!.y + says!.height)
    await expect(button(page, 'Resume')).toBeInViewport({ ratio: 1 })
    await look(page, 'Today, paused')

    await button(page, 'Lessons').click()
    await button(page, 'Java').click()
    await button(page, 'Open the lesson').click()
    await page.getByRole('button', { name: /^Start the problems/ }).click()
    await through(page)
    await page.getByRole('button', { name: /^Stop/ }).click()
    await page.getByRole('button', { name: /^Today/ }).click()
    await expect(rows(page)).toHaveText(['Go on with Java', 'Lessons', 'Games and puzzles'])
    await button(page, 'Resume').click()
    await expect(page.locator('h1.prompt')).toHaveText(asked!)
    expect((await logOf(page)).filter((e) => e.k === 'at').every((e) => e.skill!.startsWith('cs.java.'))).toBe(true)
  })

  test('a usual day: how long it is, and what’s in it a tap away', async ({ page }) => {
    await afterASession(page, MONDAY(17))
    await expect(headingOf(page)).toHaveText(/^About \d+ minutes today$/)
    await expect(page.locator('.plan-time')).toHaveCount(1)
    await expect(planOf(page).locator('li').first()).toBeHidden()
    await page.getByText('What’s in it').click()
    await expect(planOf(page).locator('li').first()).toBeVisible()
    await expect(planOf(page).locator('li').last()).toHaveText('A new word and a quick fact')
    await look(page, 'Today, the plan unfolded')
    // Enter on the fold's own line shuts it, and begins nothing. From anywhere else, it begins.
    await planOf(page).locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(planOf(page).locator('li').first()).toBeHidden()
    await expect(headingOf(page)).toHaveText(/^About/)
    await page.evaluate(() => (document.activeElement as HTMLElement).blur())
    await page.keyboard.press('Enter')
    await expect(page.locator('.sess-head')).toBeVisible()
  })
})
