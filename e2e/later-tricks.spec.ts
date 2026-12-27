import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { afterASession, fits, MONDAY, targets } from './after-session'
import { blockOf, enterRight, headingOf, keptFor, scan, unfold } from './helpers'
import { giveRight, questionOf, WORLD } from './lessons-answers'
import type { Kept } from './solve'

// The kinds of answer strand E brings (any number close enough, a day of the
// week, a length of time), the rough guesses, and a map and a flag in a
// question of Maps and flags: each at the narrowest phone, light and dark.
// What counts as right is for the unit tests.

const verdict = (page: Page) => page.locator('.verdict')
const check = (page: Page) => page.getByRole('button', { name: /^Check(\s*Enter)?$/ })
const MAPS = WORLD.find((x) => x.screen === 'maps')!

/** A backup where every trick is known but one, which was checked and missed: that trick's lesson is then today's session. */
function allBut(trick: string): Buffer {
  const at = new Date(2027, 0, 3, 17, 0).getTime()
  const events = [
    ...['ftc', 'english', 'words', 'spelling', 'reading', 'writing', 'trivia', 'math'].map((key) => ({ k: 'st', key, val: false })),
    { k: 'at', skill: trick, gen: `${trick}@1`, seed: 1, tier: 2, prompt: 'one like it', ans: '1', resp: '2', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' },
    ...TECHNIQUES.filter((t) => t.id !== trick).map((t) => ({ k: 'mk', skill: t.id, mark: 'placed' })),
  ].map((e, i) => ({ ...e, t: at + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/** From a fresh device to the trick's lesson page, past the timing check. */
async function toLesson(page: Page, trick: string, title: string) {
  await page.clock.install({ time: MONDAY(17) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'backup.json.gz', mimeType: 'application/gzip', buffer: allBut(trick) })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    for (const ch of ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')) await page.keyboard.press(ch)
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText(title)
}

/** What the app keeps about the question on screen, once it's kept, with a check that it's of this kind. */
async function keptAs(page: Page, kind: string): Promise<Kept> {
  await expect.poll(async () => (await keptFor(page))?.kind).toBe(kind)
  return (await keptFor(page))!
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`a small phone, ${colorScheme}`, () => {
    test.use({ viewport: { width: 320, height: 568 }, colorScheme, hasTouch: true, reducedMotion: 'reduce' })
    const look = async (page: Page, where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }

    for (const x of [
      { kind: 'near', trick: 'mm.e1', title: 'Round, then multiply' },
      { kind: 'day', trick: 'mm.e12', title: 'The weekday of a date this year' },
      { kind: 'span', trick: 'mm.e11', title: 'From one time to another' },
    ] as const) test(`${x.title}: its page, a right answer and a wrong one`, async ({ page }) => {
      test.setTimeout(120_000)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await toLesson(page, x.trick, x.title)
      await look(page, `${x.trick}: its page`)
      // The parts kept for later, opened in place so that Enter still goes on.
      const later = page.locator('.later')
      await expect(later).toHaveCount(x.kind === 'day' ? 2 : 0)
      await later.evaluateAll((all) => { for (const d of all) (d as HTMLDetailsElement).open = true })
      await look(page, `${x.trick}: its page, all of it`)
      await page.keyboard.press('Enter')
      await expect(blockOf(page)).toHaveText(`New: ${x.title}`)
      await expect(check(page)).toBeDisabled()
      const kept = await keptAs(page, x.kind)
      if (x.kind === 'near') await expect(page.locator('#close')).toContainText('counts')
      if (x.kind === 'day') {
        // Seven buttons, each by its whole name; a tap picks one, and so does a key.
        const days = page.locator('.choices.days button')
        await expect(days).toHaveText(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])
        await days.nth((Number(kept.text) + 1) % 7).click()
        await expect(check(page)).toBeEnabled()
      }
      if (x.kind === 'span') await expect(page.getByRole('button', { name: 'Colon, between hours and minutes' })).toBeInViewport({ ratio: 1 })
      await look(page, `${x.trick}: a question`)
      expect(await enterRight(page)).toBe(true)
      await expect(check(page)).toBeInViewport({ ratio: 1 })
      await check(page).click()
      await expect(verdict(page)).toHaveText('Right.')
      await look(page, `${x.trick}: right`)
      await page.keyboard.press('Enter')
      await expect(verdict(page)).toHaveCount(0)
      // Wrong: one key that can't be the answer, by touch.
      const next = await keptAs(page, x.kind)
      if (x.kind === 'day') await page.locator('.choices.days button').nth((Number(next.text) + 3) % 7).click()
      else for (const key of x.kind === 'span' ? ['9', '9', 'Colon, between hours and minutes', '5', '9'] : ['1']) await page.getByRole('button', { name: key, exact: true }).click()
      await check(page).click()
      await expect(verdict(page)).toHaveText(/^Not quite\. /)
      await look(page, `${x.trick}: wrong`)
      expect(errors).toEqual([])
    })

    test('a rough guess, from Games and puzzles', async ({ page }) => {
      await afterASession(page, MONDAY(17))
      await page.getByRole('button', { name: 'Games and puzzles' }).click()
      await page.getByRole('button', { name: 'Rough guesses', exact: true }).click()
      await expect(page).toHaveURL(/\/guesses$/)
      await expect(blockOf(page)).toHaveText('Rough guesses')
      await expect(check(page)).toBeDisabled()
      const ask = await headingOf(page).textContent()
      for (const key of ['5', '0', '0']) await page.getByRole('button', { name: key, exact: true }).click()
      await expect(check(page)).toBeInViewport({ ratio: 1 })
      await look(page, 'a rough guess')
      await check(page).click()
      await expect(verdict(page)).toHaveText(/^(A good guess|The right size|Not near this time)\.$/)
      await expect(page.locator('.origin a')).toHaveAttribute('href', /^https:/)
      await look(page, 'a rough guess, answered')
      await page.keyboard.press('Enter')
      await expect(headingOf(page)).not.toHaveText(ask!)
      await page.getByRole('button', { name: /^Stop/ }).click()
      await expect(headingOf(page)).toHaveText('Games and puzzles')
    })

    // Its other lessons' drawings are in lessons.spec.ts.
    for (const x of [{ title: 'South America', of: '.mp-map svg path.mp-land' }, { title: 'Crosses', of: '.mp-flags img' }]) test(`Maps and flags: ${x.title}, its lesson and a question with a picture`, async ({ page }) => {
      test.setTimeout(120_000)
      await afterASession(page, MONDAY(17))
      await page.goto('/maps')
      await expect(page.locator('details.jv-unit').first()).toBeVisible()
      await unfold(page)
      await page.getByRole('button', { name: new RegExp(`^${x.title}`) }).click()
      await expect(headingOf(page)).toHaveText(x.title)
      await expect(page.locator(x.of).first()).toBeVisible()
      await look(page, `${x.title}: its lesson`)
      await page.getByRole('button', { name: /^Start the problems/ }).click()
      await expect(check(page)).toBeDisabled()
      for (let i = 0; i < 12; i++) {
        const p = await questionOf(page, MAPS), drawn = p.scene?.atlas !== undefined
        if (drawn) {
          await expect(page.locator(x.of).first()).toBeVisible()
          await expect(page.getByRole('img', { name: p.scene!.atlas!.said, exact: true })).toBeVisible()
          await look(page, `${x.title}: a question with a picture`)
        }
        await giveRight(page, MAPS)
        await check(page).click()
        await expect(verdict(page)).toHaveText('Right.')
        if (drawn) { await look(page, `${x.title}: that question, answered`); return }
        await page.getByRole('button', { name: /^(Next|Finish)/ }).click()
        await expect(verdict(page)).toHaveCount(0)
      }
      throw new Error('no question with a picture')
    })
  })
}
