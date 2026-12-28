import { expect, test, type Locator, type Page } from '@playwright/test'
import { button, look } from './aloud'
import { afterASession, logOf, MONDAY } from './after-session'
import { headingOf } from './helpers'
import { settle, tap } from './say-it'

// Mixed sets, opened from the SAT page: ten questions answered in any order,
// one marked to come back to, a reload in the middle, how it went, and every
// screen at each size. Which questions come up is up to the day, so nothing
// here knows an answer: the first choice, and 1 where it's typed.

const count = (page: Page) => page.locator('.count')
const half = (page: Page, name: string): Locator => page.locator('section', { has: page.getByRole('heading', { name, exact: true }) })
async function openSets(page: Page) {
  await afterASession(page, MONDAY(17))
  await page.getByRole('button', { name: 'Lessons', exact: true }).click()
  await page.getByRole('button', { name: 'SAT', exact: true }).click()
  await expect(headingOf(page)).toHaveText('SAT')
  await page.getByRole('button', { name: 'Mixed sets', exact: true }).click()
  await expect(headingOf(page)).toHaveText('Mixed sets')
}
async function start(page: Page, name: string) {
  await tap(half(page, name).getByRole('button', { name: 'Start a set' }))
  await expect(headingOf(page)).toHaveText(name)
  await expect(count(page)).toHaveText('1 of 10')
}
/** How many answers of a set are in the log. They go in one after another, some time after the screen has changed. */
const inLog = (page: Page) => expect.poll(async () => (await logOf(page)).filter((e) => e.blk === 'set').length)
const box = (page: Page) => page.getByRole('textbox', { name: /^Your answer/ }), choices = (page: Page) => page.locator('.pn-options button')
/** Something in every one, from where it is to the list. */
async function answerAll(page: Page, from = 1) {
  for (let i = from; i <= 10; i++) {
    await expect(count(page)).toHaveText(`${i} of 10`)
    if (await box(page).count()) await box(page).fill('1'); else await tap(choices(page).first())
    await tap(button(page, i < 10 ? /^Next/ : /^All ten/))
  }
  await expect(headingOf(page)).toHaveText('All ten')
}

test('math, by the keyboard alone: any order, one to come back to, and how it went', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await openSets(page)
  await half(page, 'Math').getByRole('button', { name: 'Start a set' }).focus()
  await page.keyboard.press('Enter')
  for (let i = 1; i <= 10; i++) {
    await expect(count(page)).toHaveText(`${i} of 10`)
    await expect(headingOf(page)).toBeFocused()
    await expect(button(page, 'Scratch pad')).toBeVisible()
    if (i === 3) { await button(page, 'Come back to this').focus(); await page.keyboard.press('Space'); await expect(button(page, 'Come back to this')).toHaveAttribute('aria-pressed', 'true'); await page.keyboard.press('ArrowRight'); continue }
    // The first key typed finds the box, or picks a choice.
    await page.keyboard.press('1')
    if (await box(page).count()) await expect(box(page)).toHaveValue('1'); else await expect(choices(page).first()).toHaveAttribute('aria-pressed', 'true')
    // Nothing says yet whether it's right.
    await expect(page.locator('.pn-right, .pn-wrong, .verdict')).toHaveCount(0)
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText('All ten')
  await expect(page.getByText('One has no answer yet. One is marked to come back to.')).toBeVisible()
  const third = page.locator('.st-all li').nth(2)
  await expect(third).toContainText('come back, no answer yet')
  await tap(third.getByRole('button'))
  await expect(count(page)).toHaveText('3 of 10')
  await tap(button(page, 'See all ten'))
  await expect(headingOf(page)).toHaveText('All ten')
  // An Enter this soon is taken for the second of two.
  await settle(page)
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).toHaveText(/^\d+ of 10$/)
  await expect(page.getByText('The test gives')).toHaveCount(0)
  await inLog(page).toBe(10)
  const mine = (await logOf(page)).filter((e) => e.blk === 'set')
  expect(new Set(mine.map((e) => e.g))).toEqual(new Set([null])); expect(mine.every((e) => e.skill?.startsWith('sat.'))).toBe(true)
  // Folded until it's opened: what's inside has no role till then.
  const one = page.locator('.st-went').nth(2)
  await expect(one).toContainText('left blank')
  await tap(one.locator('summary'))
  await expect(one.getByText('Why', { exact: true })).toBeVisible()
  await tap(one.getByRole('button', { name: 'Report a problem' }))
  await expect(one.getByRole('button', { name: 'Reported' })).toBeDisabled()
  await expect.poll(async () => (await logOf(page)).filter((e) => e.k === 'fx').length).toBe(1)
  expect(errors).toEqual([])
})

test('reading and writing goes on after a reload, and changes are kept till the end', async ({ page }) => {
  await openSets(page)
  await start(page, 'Reading and writing')
  await expect(button(page, 'Scratch pad')).toHaveCount(0)
  await tap(choices(page).nth(1))
  await tap(button(page, /^Next/))
  await tap(choices(page).nth(2))
  await tap(button(page, 'Come back to this'))
  const asked = await page.locator('#st-ask').textContent()
  await page.reload()
  await expect(headingOf(page)).toHaveText('Mixed sets')
  await expect(page.getByText('You left one part-way, with 2 of ten answered.')).toBeVisible()
  // Ten new ones would drop those two answers, so it asks, and nothing is dropped yet.
  await tap(button(page, 'Ten new ones instead'))
  const sure = page.getByRole('group', { name: 'Start ten new ones?' })
  await expect(sure).toContainText('with the 2 answers in it')
  await tap(sure.getByRole('button', { name: 'Keep it' }))
  await expect(sure).toHaveCount(0)
  await expect(button(page, 'Ten new ones instead')).toBeFocused()
  await tap(button(page, 'Go on with it'))
  await expect(count(page)).toHaveText('2 of 10')
  await expect(page.locator('#st-ask')).toHaveText(asked!)
  await expect(choices(page).nth(2)).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, 'Come back to this')).toHaveAttribute('aria-pressed', 'true')
  await tap(choices(page).nth(0))
  await expect(choices(page).nth(2)).toHaveAttribute('aria-pressed', 'false')
  await answerAll(page, 2)
  await tap(button(page, /^See how it went/))
  await expect(headingOf(page)).toHaveText(/^\d+ of 10$/)
  await inLog(page).toBe(10)
  // Only once in the log, whatever's reloaded.
  await page.reload()
  await expect(headingOf(page)).toHaveText('Mixed sets')
  await expect(page.getByText('You left one part-way')).toHaveCount(0)
  await tap(button(page, 'See the last one'))
  await expect(headingOf(page)).toHaveText(/^\d+ of 10$/)
  await expect(page.locator('.st-went')).toHaveCount(10)
  await inLog(page).toBe(10)
})

test('a lesson to go over opens from the end', async ({ page }) => {
  await openSets(page)
  await start(page, 'Math')
  await tap(button(page, 'See all ten'))
  await expect(button(page, /^See how it went/)).toBeDisabled()
  await tap(page.locator('.st-all button').first())
  if (await box(page).count()) await box(page).fill('123456'); else await tap(choices(page).first())
  await tap(button(page, 'See all ten'))
  await tap(button(page, /^See how it went/))
  const lesson = page.locator('section', { has: page.getByRole('heading', { name: 'To go over' }) }).getByRole('button').first(), name = (await lesson.textContent())!
  await tap(lesson)
  await expect(headingOf(page)).toHaveText(name)
  await expect(page).toHaveURL(/\/sat$/)
})

test('the time counts up only where it’s asked for, and the pace is said at the end', async ({ page }) => {
  await openSets(page)
  await expect(button(page, 'Show the time')).toHaveAttribute('aria-pressed', 'false')
  await tap(button(page, 'Show the time'))
  await expect(button(page, 'Show the time')).toHaveAttribute('aria-pressed', 'true')
  await start(page, 'Math')
  await expect(page.locator('.st-clock')).toHaveText(/0:0\d$/)
  await page.clock.runFor(130_000)
  await expect(page.locator('.st-clock')).toHaveText(/2:1\d$/)
  await answerAll(page)
  await tap(button(page, /^See how it went/))
  await expect(page.getByText(/^It took about \d+ minutes\. The test gives about 16 for ten like these\.$/)).toHaveCount(1)
})

test('what was worked out on the pad is still there when a question is gone back to', async ({ page }) => {
  await openSets(page)
  await start(page, 'Math')
  await tap(button(page, 'Scratch pad'))
  const paper = page.locator('.scratch-paper'), canvas = paper.locator('canvas')
  await expect(canvas).toBeVisible()
  await expect(paper).toHaveAccessibleName(/^Scratch paper, clean/)
  await canvas.scrollIntoViewIfNeeded()
  const r = (await canvas.boundingBox())!
  await page.mouse.move(r.x + 30, r.y + 30); await page.mouse.down(); await page.mouse.move(r.x + 120, r.y + 40, { steps: 8 }); await page.mouse.up()
  await expect(paper).toHaveAccessibleName(/with your work on it/)
  await tap(button(page, /^Next/))
  await expect(count(page)).toHaveText('2 of 10')
  await expect(paper).toHaveAccessibleName(/^Scratch paper, clean/)
  await tap(button(page, /^Back/))
  await expect(count(page)).toHaveText('1 of 10')
  await expect(paper).toHaveAccessibleName(/with your work on it/)
})

test('a double tap on Next goes on by one', async ({ page }) => {
  await openSets(page)
  await start(page, 'Reading and writing')
  await settle(page)
  await button(page, /^Next/).dblclick()
  // Long enough for a second one to have gone on.
  await settle(page)
  await expect(count(page)).toHaveText('2 of 10')
})

test('not after bedtime, by address either', async ({ page }) => {
  await afterASession(page, MONDAY(22, 30), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  await page.goto('/sat-sets')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })

  test('every screen fits, passes axe, and has buttons big enough to press', async ({ page }) => {
    test.setTimeout(240_000)
    await openSets(page)
    await look(page, 'Mixed sets')
    for (const name of ['Reading and writing', 'Math']) {
      await start(page, name)
      for (let i = 1; i <= 10; i++) {
        await expect(button(page, i < 10 ? /^Next/ : /^All ten/)).toBeInViewport({ ratio: 1 })
        await look(page, `${name}, ${i}`)
        if (await box(page).count()) await box(page).fill('1 1/2'); else await tap(choices(page).nth(i % 4))
        if (i === 5) await look(page, `${name}, answered`)
        await tap(button(page, i < 10 ? /^Next/ : /^All ten/))
      }
      await look(page, `${name}, all ten`)
      await tap(button(page, /^See how it went/))
      await expect(headingOf(page)).toHaveText(/^\d+ of 10$/)
      await expect(page.locator('.st-went')).toHaveCount(10)
      await settle(page)
      for (const x of await page.locator('.st-went summary').all()) await x.click()
      await expect(page.locator('.st-went[open]')).toHaveCount(10)
      await look(page, `${name}, how it went`)
      await tap(button(page, /^Done/))
    }
  })

  test('with the text twice the size, nothing runs off the side', async ({ page }) => {
    test.setTimeout(180_000)
    await openSets(page)
    await page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 36px !important }' })
    await look(page, 'Mixed sets, large')
    for (const name of ['Reading and writing', 'Math']) {
      await start(page, name)
      for (let i = 1; i <= 10; i++) { await look(page, `${name}, ${i}, large`); await tap(button(page, i < 10 ? /^Next/ : /^All ten/)) }
      await look(page, `${name}, all ten, large`)
      await tap(button(page, /^Stop/))
    }
  })
})
