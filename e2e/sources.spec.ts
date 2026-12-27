import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, scan } from './helpers'
import { PART_TASKS, taskOf } from '../src/gen/exam/tasks/index.ts'
import { OFFERED } from '../src/subjects/exam/catalog.ts'

// The longer questions in parts, on the Sources and short answers page: writing
// one, marking it, and what's still there after a reload. The lessons are in
// lessons.spec.ts with the other pages'.

const first = OFFERED[0], N = first.parts.length
const button = (page: Page, name: string | RegExp) => page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name })
const box = (page: Page, i: number) => page.locator('.ex-parts .ex-part').nth(i).getByRole('textbox').first()
async function look(page: Page, where: string) { await fits(page, where); await targets(page, where); await scan(page, where) }
/** The questions in parts, the afternoon after a session, by way of Lessons. */
async function open(page: Page, settings: Record<string, unknown> = {}) {
  await afterASession(page, MONDAY(17), settings)
  await button(page, 'Lessons').click()
  await button(page, 'Sources and short answers').click()
  await expect(headingOf(page)).toHaveText('Sources and short answers')
  await button(page, 'Questions in parts').click()
  await expect(headingOf(page)).toHaveText('Questions in parts')
}
const again = async (page: Page) => { await page.reload(); await expect(headingOf(page)).toHaveText('Sources and short answers'); await button(page, 'Questions in parts').click() }

test('one from its source to its marks, kept through a reload, and the log hears only that it was finished', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page)
  await button(page, 'Open it').click()
  await expect(headingOf(page)).toHaveText(first.title)
  await expect(headingOf(page)).toBeFocused()
  await expect(button(page, 'See what earns each point')).toBeDisabled()
  await box(page, 0).fill('Niger')
  await box(page, 2).fill('More people die than are born.')
  // Nothing closes it first: a phone just ends the app.
  await again(page)
  await expect(page.getByRole('heading', { name: 'Go on with' })).toBeVisible()
  await button(page, 'Go on').click()
  await expect(box(page, 2)).toHaveValue('More people die than are born.')
  await expect(page.getByText(first.parts[0].earns)).toHaveCount(0)
  await button(page, 'See what earns each point').click()

  await expect(page.getByText(first.parts[0].earns, { exact: true })).toBeVisible()
  await expect(button(page, 'Finish')).toBeDisabled()
  for (let i = 0; i < N; i++) await page.getByRole('group', { name: `Your mark for part ${'ABCDEFG'[i]}` }).getByRole('button', { name: i % 2 ? 'Not yet' : 'It’s there', exact: true }).click()
  await expect(page.locator('.ex-count')).toHaveText(`${Math.ceil(N / 2)} of ${N} parts.`)
  await box(page, 1).fill('Again, in other words.')
  await button(page, 'Finish').click()
  await expect(headingOf(page)).toHaveText('Questions in parts')
  await expect(page.getByRole('status').filter({ hasText: 'by your own count' })).toBeVisible()

  await again(page)
  await page.locator('section', { has: page.getByRole('heading', { name: 'Your answers' }) }).getByRole('button', { name: first.title }).click()
  await expect(page.getByText('Again, in other words.')).toBeVisible()
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await button(page, 'Delete them').click()
  await page.getByRole('group', { name: 'Delete these answers?' }).getByRole('button', { name: 'Delete them' }).click()
  await expect(page.getByRole('heading', { name: 'Your answers' })).toHaveCount(0)
  const mine = (await logOf(page)).filter((e) => e.skill?.startsWith('part.'))
  expect(mine).toMatchObject([{ k: 'mk', skill: `part.${first.id}` }]); expect(JSON.stringify(mine)).not.toContain('Niger')
  expect(errors).toEqual([])
})

test('one that’s opened and closed leaves nothing behind', async ({ page }) => {
  await open(page)
  await button(page, 'Open it').click()
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Questions in parts')
  await again(page)
  await expect(page.getByRole('heading', { name: 'Here’s one' })).toBeVisible()
})

for (const width of [320, 1100]) {
  test(`every question fits at ${width}, its map is drawn, and it passes axe`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 700 })
    await open(page)
    await look(page, 'the page')
    for (const t of PART_TASKS) {
      // Its button is hidden while its part of the list is folded.
      const named = { name: new RegExp(t.title.replace(/[?.]/g, '\\$&')) }
      const unit = page.locator('details.jv-unit', { has: page.getByRole('button', { ...named, includeHidden: true }) })
      if (!(await unit.evaluate((el: HTMLDetailsElement) => el.open))) await unit.locator('summary').click()
      await unit.getByRole('button', named).click()
      await expect(headingOf(page)).toHaveText(t.title)
      if (t.scene.atlas?.t === 'map') await expect(page.locator('.mp-map svg .mp-label')).toHaveCount(t.scene.atlas.tags!.length)
      await fits(page, t.id)
      if (['votes', 'crowded'].includes(t.id)) {
        await look(page, t.id)
        await box(page, 0).fill('a'); await button(page, 'See what earns each point').click(); await look(page, `${t.id}, marking`)
      }
      await button(page, /^Close/).click()
      await expect(headingOf(page)).toHaveText('Questions in parts')
    }
  })
}

test('in the evening it can be read, and nothing new opens', async ({ page }) => {
  expect(taskOf(first.id)).toBe(first)
  await open(page, { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  await page.clock.setSystemTime(MONDAY(23, 30))
  await page.clock.runFor(61_000)
  await expect(page.getByText('It’s late enough that this is done for today.')).toBeVisible()
  await expect(button(page, 'Open it')).toHaveAttribute('aria-disabled', 'true')
})
