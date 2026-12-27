import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, planOf, scan, unfold } from './helpers'
import { answerRight, enterKey, questionOf, sittingOf } from './spanish-answers'
import { judge } from '../src/gen/spanish/judge.ts'
import type { Problem } from '../src/gen/spanish/make.ts'
import { fold } from '../src/gen/spanish/words.ts'

// The Spanish page: found on Today after a first session, a lesson's questions
// right, wrong and with an accent missing, letters from the row and from an
// English keyboard, words put in order by pressing them, leaving and coming
// back, and every screen's look on a small phone and a Mac in light and dark.
// What counts as right is for scripts/spanish-answers.test.ts.

const lessons = (page: Page) => page.getByRole('button', { name: 'Lessons', exact: true })
const openSpanish = async (page: Page) => { await lessons(page).click(); await page.getByRole('button', { name: 'Spanish', exact: true }).click() }
const verdict = (page: Page) => page.locator('.verdict')
const check = (page: Page) => page.getByRole('button', { name: /^Check/ })
const next = (page: Page) => page.getByRole('button', { name: /^(Next|Finish)/ })
const letters = (page: Page) => page.getByRole('toolbar', { name: 'Letters to type' })
const box = (page: Page) => page.locator('.jv-blank')

async function begin(page: Page, lesson?: string) {
  await openSpanish(page)
  await expect(headingOf(page)).toHaveText('Spanish')
  if (lesson) await unfold(page)
  await (lesson ? page.getByRole('button', { name: new RegExp(`^${lesson}`) }) : page.getByRole('button', { name: 'Open the lesson' })).click()
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  await expect(check(page)).toBeDisabled()
}
/** Answers what's on screen and goes on. */
async function through(page: Page) {
  await answerRight(page)
  await expect(verdict(page)).toHaveText('Right.')
  await next(page).click()
  await expect(verdict(page)).toHaveCount(0)
}
/** Goes on, right, until a question passes. */
async function until(page: Page, wanted: (kind: string, p: Problem) => boolean) {
  for (let i = 0; i < 6; i++) { const { p } = await questionOf(page); if (wanted(p.kind, p)) return p; await through(page) }
  throw new Error('no such question in this lesson')
}
const typed = (kind: string) => kind === 'say' || kind === 'change' || kind === 'form'

test('there from the first day, and not after bedtime, by its address either', async ({ page }) => {
  await page.goto('/spanish')
  await expect(headingOf(page)).toHaveText('Spanish')
  await afterASession(page, MONDAY(22, 30), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  await expect(lessons(page)).toHaveCount(0)
  await page.goto('/spanish')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

test('a whole lesson: every question, then what the page and the log say, and the day’s plan as it was', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await afterASession(page, MONDAY(17))
  const plan = await planOf(page).textContent()
  await begin(page)
  const many = (await sittingOf(page)).asks.length
  for (let i = 0; i < many; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of ${many}`)
    await answerRight(page)
    await expect(verdict(page)).toHaveText('Right.')
    // Enter goes on, as it checks.
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText('That’s the lesson done.')
  await expect(page.getByText(`All ${many} right the first time.`)).toBeVisible()
  await page.getByRole('button', { name: 'Back to Spanish' }).click()
  const mine = (await logOf(page)).filter((e) => e.skill?.startsWith('es.g.'))
  expect(mine.filter((e) => e.k === 'at').map((e) => e.g)).toEqual([...Array.from({ length: many - 1 }, () => null), 3])
  expect(mine.filter((e) => e.k === 'mk')).toHaveLength(2)
  await page.keyboard.press('Escape')
  await expect(planOf(page)).toHaveText(plan!)
  expect(errors).toEqual([])
})

test('one it doesn’t know may be right: it shows both sentences and asks, every time, and only a no counts', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page)
  await until(page, (k) => k === 'say')
  const yes = page.getByRole('button', { name: 'Yes, mine works' }), no = page.getByRole('button', { name: 'No, I missed it' })
  const asked = async () => {
    await expect(page.getByText('Did you say the same thing?')).toBeFocused()
    await expect(page.locator('.es-diff')).toBeVisible()
    await expect(page.locator('.es-diff del').first()).toBeVisible()
    await expect(page.locator('.es-diff ins').first()).toBeVisible()
    expect((await sittingOf(page)).now.misses).toBe(0)
    // Nothing to check or type until it's answered: a double tap, or Enter twice, does nothing.
    await expect(check(page)).toHaveCount(0)
    await expect(box(page)).toHaveAttribute('readonly', '')
    await page.keyboard.press('Enter')
    await expect(yes).toBeVisible()
  }
  await box(page).fill('nada de nada aquí')
  await page.keyboard.press('Enter')
  await asked()
  await yes.click()
  await expect(verdict(page)).toHaveText('Right.')
  await expect(page.getByText('Another one like it comes at the end.')).toHaveCount(0)
  await expect(next(page)).toBeFocused()
  await next(page).click()
  await expect(verdict(page)).toHaveCount(0)
  await until(page, (k) => k === 'say')
  await box(page).fill('nada de nada otra vez')
  await check(page).click()
  await asked()
  // Left and picked up again, it still asks.
  await page.reload()
  await page.getByRole('button', { name: 'Go on with the lesson' }).click()
  await no.click()
  await expect(verdict(page)).toHaveText('Not quite.')
  await expect(page.locator('.es-diff del').first()).toBeVisible()
  await expect(page.getByText('Another one like it comes at the end.')).toBeVisible()
  await expect(next(page)).toBeFocused()
})

test('a miss it’s sure of says why, and can still be marked right', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page)
  // The sentence to fix, fixed the wrong way: a tense that isn't there.
  await until(page, (k) => k === 'form')
  await box(page).fill('constructor')
  await page.keyboard.press('Enter')
  await expect(verdict(page)).toHaveText('Not quite.')
  await expect(page.locator('.jv-told').first()).toContainText('constructor')
  await page.getByRole('button', { name: 'I was right' }).click()
  await expect(page.getByRole('button', { name: 'Counted as right' })).toBeDisabled()
})

test('a sentence with its accents left off is right, and shows them', async ({ page }) => {
  test.setTimeout(90_000)
  await afterASession(page, MONDAY(17))
  // Every lesson here ends in a sentence whose accents are only a spelling: dímelo, dáselo.
  await begin(page, 'Dímelo, no me lo digas')
  const bare = (p: Problem) => fold(p.whole.toLowerCase()).replace(/[¿¡]/g, '')
  const p = await until(page, (k, x) => k === 'say' && bare(x) !== x.whole.toLowerCase().replace(/[¿¡]/g, '') && judge(x, { typed: bare(x) }).v === 'right')
  await box(page).fill(bare(p))
  await page.keyboard.press('Enter')
  await expect(verdict(page)).toHaveText('Right.')
  await expect(page.locator('.slip').first()).toBeVisible()
})

test('accents come from an English keyboard, and undo takes them back', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page)
  await until(page, typed)
  await box(page).focus()
  await page.keyboard.type("a'n~u:b'")
  await expect(box(page)).toHaveValue("áñüb'")
  await page.evaluate(() => { document.execCommand('undo'); document.execCommand('undo') })
  await expect(box(page)).not.toHaveValue("áñüb'")
  await box(page).fill('kept')
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Spanish')
})

test('words go into order by the keyboard alone, and come back', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page, 'Quiero, puedo, pido')
  const p = await until(page, (k) => k === 'order'), bank = page.locator('.es-bank button'), built = page.locator('.es-built button')
  await expect(check(page)).toBeDisabled()
  await bank.first().focus()
  // Focus goes on to the next word each time, so Space alone places them all.
  for (let i = 1; i <= p.words.length; i++) { await page.keyboard.press('Space'); await expect(built).toHaveCount(i) }
  await expect(check(page)).toBeFocused()
  await built.first().click()
  await expect(built).toHaveCount(p.words.length - 1)
  await expect(page.locator('.es-bank button:not(:disabled)')).toBeFocused()
  const last = await built.last().locator('[lang="es"]').textContent()
  await page.keyboard.press('Backspace')
  await expect(built).toHaveCount(p.words.length - 2)
  await expect(page.getByRole('status').filter({ hasText: `${last} is back` })).toHaveCount(1)
  while (await built.count()) await built.first().click()
  await answerRight(page)
  await expect(verdict(page)).toHaveText('Right.')
})

test('what’s in Spanish is marked as Spanish, and the rest isn’t', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await openSpanish(page)
  await page.getByRole('button', { name: 'Open the lesson' }).click()
  await expect(page.locator('.es-example [lang="es"]').first()).toBeVisible()
  const words = page.getByRole('button', { name: 'Word by word' }).first()
  await words.click()
  await expect(words).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.es-gloss dt').first()).toHaveAttribute('lang', 'es')
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  await until(page, typed)
  await expect(box(page)).toHaveAttribute('lang', 'es')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('left half-way, it comes back with what was typed, after a reload too', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page)
  await through(page)
  await until(page, typed)
  await box(page).fill('a medias')
  const ask = await headingOf(page).textContent(), at = await page.locator('.count').textContent()
  await page.getByRole('button', { name: /^Stop/ }).click()
  await expect(headingOf(page)).toHaveText('Spanish')
  await page.reload()
  await page.getByRole('button', { name: 'Go on with the lesson' }).click()
  await expect(headingOf(page)).toHaveText(ask!)
  await expect(page.locator('.count')).toHaveText(at!)
  await expect(box(page)).toHaveValue('a medias')
})

test('“I know this” asks three, and marks it known', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await openSpanish(page)
  await unfold(page)
  const row = page.getByRole('button', { name: /^Quiero, puedo, pido/ })
  await row.click()
  await page.getByRole('button', { name: 'I know this' }).click()
  await expect(page.locator('.count')).toHaveText('1 of 3')
  await through(page); await through(page)
  await answerRight(page)
  await next(page).click()
  await expect(headingOf(page)).toHaveText('Marked as known.')
  await page.getByRole('button', { name: 'Back to Spanish' }).click()
  await expect(row).toHaveText(/known$/)
})

test('“I know this” shows no model for one it can’t tell about, and asks another in its place', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await openSpanish(page)
  await unfold(page)
  const row = page.getByRole('button', { name: /^Quiero, puedo, pido/ })
  await row.click()
  await page.getByRole('button', { name: 'I know this' }).click()
  const { p } = await questionOf(page)
  await box(page).fill('nada de nada aquí')
  await page.keyboard.press('Enter')
  await expect(verdict(page)).toContainText('may be right')
  await expect(page.getByText(p.whole)).toHaveCount(0)
  await expect(page.locator('.es-diff')).toHaveCount(0)
  await next(page).click()
  await expect(page.locator('.count')).toHaveText('1 of 3')
  await through(page); await through(page)
  await answerRight(page)
  await next(page).click()
  await expect(headingOf(page)).toHaveText('Marked as known.')
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true })
  test('the letters go in at the cursor, and leave it there', async ({ page }) => {
    await afterASession(page, MONDAY(17))
    await begin(page)
    await until(page, typed)
    await box(page).focus()
    await page.keyboard.type('ao')
    await page.keyboard.press('ArrowLeft')
    await letters(page).getByRole('button', { name: 'eñe' }).click()
    await expect(box(page)).toHaveValue('año')
    await expect(box(page)).toBeFocused()
    await page.keyboard.type('x')
    await expect(box(page)).toHaveValue('añxo')
  })
  test('the box stays in view as the keyboard takes the bottom of the screen', async ({ page }) => {
    await afterASession(page, MONDAY(17))
    await begin(page)
    await until(page, typed)
    await box(page).focus()
    for (const height of [440, 360]) {
      await page.setViewportSize({ width: 375, height })
      await expect(box(page)).toBeInViewport({ ratio: 1 })
      await expect(check(page)).toBeInViewport({ ratio: 1 })
    }
  })
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const) {
  test.describe(c.name, () => {
    test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })
    test('every screen fits, passes axe, and has buttons big enough to press', async ({ page }) => {
      test.setTimeout(150_000)
      const look = async (where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }
      await afterASession(page, MONDAY(17))
      await openSpanish(page)
      await look('the Spanish page')
      await page.getByRole('button', { name: 'Open the lesson' }).click()
      await page.getByRole('button', { name: 'Word by word' }).first().click()
      await look('a lesson, a sentence opened')
      await page.getByRole('button', { name: /^Start the problems/ }).click()
      const seen = new Set<string>()
      // Two lessons, for the kinds the first one hasn't.
      for (const lesson of [1, 2]) {
        const many = (await sittingOf(page)).asks.length
        for (let i = 0; i < many; i++) {
          const { p } = await questionOf(page)
          if (!seen.has(p.kind)) await look(`a ${p.kind} question`)
          await expect(check(page)).toBeInViewport({ ratio: 1 })
          // The ñ is there without a scroll, however narrow the phone.
          if (c.hasTouch && typed(p.kind)) await expect(letters(page).getByRole('button', { name: 'eñe' })).toBeInViewport({ ratio: 1 })
          await enterKey(page)
          if (!seen.has(p.kind)) await look(`a ${p.kind} question, filled in`)
          await check(page).click()
          await expect(verdict(page)).toHaveText('Right.')
          if (!seen.has(p.kind)) await look(`a ${p.kind} question, right`)
          seen.add(p.kind)
          await next(page).click()
        }
        await expect(headingOf(page)).toHaveText('That’s the lesson done.')
        if (lesson === 1) await look('the end of a lesson')
        await page.getByRole('button', { name: 'Next lesson' }).click()
        await page.getByRole('button', { name: /^Start the problems/ }).click()
      }
      await until(page, (k) => k === 'say')
      await page.getByRole('button', { name: 'Show a hint' }).click()
      await box(page).fill('nada de nada aquí')
      await check(page).click()
      const no = page.getByRole('button', { name: 'No, I missed it' })
      await look('a hint and one it doesn’t know')
      await expect(no).toBeInViewport({ ratio: 1 })
      await no.click()
      await look('a miss, compared')
    })
  })
}
