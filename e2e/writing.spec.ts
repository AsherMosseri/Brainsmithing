import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { allTasks, loadAllWriting } from '../src/gen/writing/writing.ts'
import { fits, logOf, targets } from './after-session'
import { blockOf, enterRight, headingOf, keptWriting as kept, pieceFor, pressAll as type, scan, writePiece } from './helpers'
import { day, writingSeed } from './writing-seed'

// Writing: a piece from "Write something", left part-way and come back to, looked
// over, revised, kept, reread and deleted; a piece in a session, left for later;
// and the page to write on with a phone's keyboard up. On a controlled clock.

const skills = (file: string) => (JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8')) as { skills: { id: string; strand: string; cluster?: string }[] }).skills

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'iPad', viewport: { width: 820, height: 1180 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

/** A fresh device on day 1 with the seed restored, on Today. */
async function start(page: Page, settings?: Record<string, unknown>) {
  await page.clock.install({ time: day(1) })
  await page.goto('/settings')
  await expect(headingOf(page)).toHaveText('Settings')
  const buffer = gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events: writingSeed(skills('../src/gen/math/skills.gen.json'), skills('../src/gen/english/skills.gen.json'), settings) }))
  await page.locator('input[type="file"]').setInputFiles({ name: 'backup.json.gz', mimeType: 'application/gzip', buffer })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
}

/** Begin, copy the five timing numbers, and answer right until the writing. */
async function toWriting(page: Page) {
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await type(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  for (let i = 0; ; i++) {
    if (i > 60) throw new Error('writing never came')
    await expect(blockOf(page)).toBeVisible()
    if ((await blockOf(page).textContent()) === 'Writing') return
    const before = (await headingOf(page).textContent()) ?? ''
    if (await page.getByRole('button', { name: /^Check/ }).count()) {
      expect(await enterRight(page), before).toBe(true)
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict'), before).toHaveText('Right.')
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict')).toHaveCount(0)
    } else {
      await page.keyboard.press('Enter')
      await expect(headingOf(page)).not.toHaveText(before)
    }
  }
}

const box = (page: Page) => page.getByRole('textbox', { name: 'Your writing' })
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
/** A list's button for this title: its name goes on with the title's details. */
const titled = (title: string) => new RegExp(`^${title.replace(/[?.]/g, '\\$&')}`)
async function look(page: Page, where: string) {
  await fits(page, where)
  await targets(page, where)
  await scan(page, where)
}
test.beforeAll(async () => { await loadAllWriting() })

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

  test('a piece of choice: begun, closed part-way, found again, looked over, revised, reread and deleted', async ({ page }) => {
    test.setTimeout(180_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page)
    await button(page, 'Write something').click()
    await expect(headingOf(page)).toHaveText('Write something')
    await expect(page.getByRole('heading', { name: 'About a page' })).toBeVisible()
    await look(page, 'the list of things to write')

    // The task, at its title.
    const task = allTasks().find((t) => t.size === 3 && t.real)!, text = await pieceFor(task.title), half = text.slice(0, 40)
    await button(page, titled(task.title)).click()
    await expect(headingOf(page)).toHaveText(task.title)
    await expect(headingOf(page)).toBeFocused()
    await expect(page.getByText('made-up names and details are fine')).toBeVisible()
    await look(page, 'a writing task')

    // The page to write on takes the focus with the tap, so a phone's keyboard opens.
    await button(page, /^Start writing/).click()
    await expect(box(page)).toBeFocused()
    await expect(button(page, 'Look it over')).toBeDisabled()
    await page.keyboard.type(half)
    await expect(button(page, 'Look it over')).toBeEnabled()
    await look(page, 'the page to write on')
    await button(page, 'See the task').click()
    await expect(page.getByRole('group', { name: 'The task' })).toBeVisible()
    await expect(button(page, 'Look it over')).toBeInViewport({ ratio: 1 })
    await scan(page, 'the task beside the page')
    await button(page, 'Hide the task').click()

    // Closed without a word: it's all still there, on top of the list.
    await expect.poll(async () => (await kept(page, 'drafts')).map((x) => x.text)).toEqual([half])
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Go on with' })).toBeVisible()
    await button(page, titled(task.title)).click()
    await expect(box(page)).toHaveValue(half)
    await box(page).fill(text)
    await expect(button(page, 'Look it over')).toBeInViewport({ ratio: 1 })
    await button(page, 'Look it over').click()

    // Its own words beside the questions; a tick stays put.
    await expect(headingOf(page)).toHaveText('Look it over')
    await expect(headingOf(page)).toBeFocused()
    await expect(page.locator('.own-text')).toHaveText(text)
    const first = page.getByRole('checkbox', { name: task.checks[0] })
    await first.click()
    await expect(first).toBeChecked()
    await look(page, 'looking it over')
    await page.reload()
    await button(page, titled(task.title)).click()
    await expect(headingOf(page)).toHaveText('Look it over')
    await expect(first).toBeChecked()

    await button(page, /^See two examples/).click()
    await expect(headingOf(page)).toHaveText('Two ways to do it')
    for (const e of task.examples) await expect(page.getByRole('region', { name: e.way })).toBeVisible()
    await look(page, 'the two examples')

    // A second version starts from the first, and both are kept.
    await button(page, 'Revise mine').click()
    await expect(box(page)).toHaveValue(text)
    await expect(box(page)).toBeFocused()
    await page.keyboard.type(' One more line.')
    await look(page, 'revising')
    await button(page, 'Done').click()
    await expect(headingOf(page)).toHaveText('That’s written, and it’s kept.')
    await look(page, 'the end of a piece')
    expect((await kept(page, 'pieces')).map((x) => x.text)).toEqual([text.trim(), `${text} One more line.`.trim()])
    expect(await kept(page, 'drafts')).toEqual([])
    // The log says that it was done, and none of what it said.
    const log = await logOf(page)
    expect(log.filter((e) => e.k === 'mk' && e.skill === task.id)).toHaveLength(2)
    expect(JSON.stringify(log)).not.toContain(half)

    await button(page, 'My writing').click()
    await expect(headingOf(page)).toHaveText('My writing')
    const row = button(page, titled(task.title))
    await expect(row).toContainText('two versions')
    await row.click()
    await expect(page.getByRole('region', { name: 'Second version' })).toContainText('One more line.')
    await look(page, 'My writing')
    await button(page, 'Delete this piece').click()
    await expect(page.getByRole('group', { name: 'Delete this piece?' }).locator('p')).toBeFocused()
    await scan(page, 'asked before deleting')
    await button(page, 'Keep it').click()
    await expect(button(page, 'Delete this piece')).toBeFocused()
    await button(page, 'Delete this piece').click()
    await button(page, 'Delete it').click()
    await expect(page.getByRole('status').filter({ hasText: 'is deleted.' })).toBeVisible()
    await expect(headingOf(page)).toBeFocused()
    await expect(row).toHaveCount(0)
    await page.reload()
    await expect(page.getByText('Nothing here yet.')).toBeVisible()
    expect(await kept(page, 'pieces')).toEqual([])

    // One a day: the list says so, and Stats keeps the kind tried.
    await page.getByRole('link', { name: 'Stats' }).click()
    await expect(page.getByRole('heading', { name: 'Writing', exact: true })).toBeVisible()
    await scan(page, 'Stats with writing')
    await page.getByRole('link', { name: 'Today' }).click()
    await button(page, 'Write something').click()
    await expect(page.getByText('You’ve finished a piece today')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('a piece in a session: paused and gone on with, then finished', async ({ page }) => {
    test.setTimeout(180_000)
    await start(page)
    await expect(page.locator('.plan-line')).toContainText('a short piece of writing')
    await toWriting(page)
    const title = (await headingOf(page).textContent())!
    await expect(headingOf(page)).toBeFocused()
    await look(page, 'a task in a session')
    await button(page, /^Start writing/).click()
    await page.keyboard.type('Half a thought')
    // Escape pauses, even from the page itself, and Resume comes back to it.
    await page.keyboard.press('Escape')
    await button(page, 'Resume').click()
    await expect(box(page)).toHaveValue('Half a thought')
    await box(page).fill(await pieceFor(title))
    await button(page, 'Look it over').click()
    await expect(headingOf(page)).toHaveText('Look it over')
    await button(page, /^See two examples/).click()
    await expect(headingOf(page)).toHaveText('Two ways to do it')
    await button(page, 'I’m done').click()
    await expect(headingOf(page)).toHaveText('Writing done.')
    await look(page, 'the end of the writing')
    expect(await kept(page, 'pieces')).toHaveLength(1)
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 320, height: 568 } })

  test('with the keyboard up, the line being written and the buttons stay in sight', async ({ page }) => {
    await start(page)
    await button(page, 'Write something').click()
    await button(page, titled(allTasks()[0].title)).click()
    await button(page, /^Start writing/).click()
    await expect(box(page)).toBeFocused()
    // A keyboard takes about half of it.
    await page.setViewportSize({ width: 320, height: 290 })
    await expect(page.locator('.editing.tight')).toBeVisible()
    for (let i = 1; i <= 14; i++) { await page.keyboard.type(`Line ${i}.`); await page.keyboard.press('Enter') }
    await page.keyboard.type('The last line.')
    await expect(box(page)).toBeInViewport({ ratio: 1 })
    await expect(button(page, 'Look it over')).toBeInViewport({ ratio: 1 })
    // The text scrolled with the cursor, inside its own box, and the page didn't move.
    const at = await box(page).evaluate((el) => ({ left: el.scrollHeight - el.clientHeight - el.scrollTop, page: window.scrollY }))
    expect(at.left).toBeLessThanOrEqual(24)
    expect(at.page).toBe(0)
    await fits(page, 'the page to write on, with a keyboard')
    await targets(page, 'the page to write on, with a keyboard')
  })
})

test('in a session, a task can be passed over, or left for later and gone on with', async ({ page }) => {
  test.setTimeout(180_000)
  await start(page)
  await toWriting(page)
  const first = (await headingOf(page).textContent())!
  await button(page, 'Not this one').click()
  await expect(headingOf(page)).not.toHaveText(first)
  const second = (await headingOf(page).textContent())!
  await button(page, /^Start writing/).click()
  await page.keyboard.type('Begun, and no more today')
  await button(page, 'Finish it later').click()
  await expect(headingOf(page)).toHaveText('Your draft is kept.')
  await scan(page, 'left for later')
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).not.toHaveText('Your draft is kept.')
  // Today keeps its extras to itself while a session waits, so straight to the list.
  await page.goto('/write')
  await expect(page.getByRole('heading', { name: 'Go on with' })).toBeVisible()
  await button(page, titled(second)).click()
  // Some tasks start with the text to work on, so what's typed comes after it.
  await expect(box(page)).toHaveValue(/Begun, and no more today$/)
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Write something')
})

test('its switch in Settings takes writing out of the day and off Today', async ({ page }) => {
  await start(page)
  await expect(page.locator('.plan-line')).toContainText('writing')
  await expect(button(page, 'Write something')).toBeVisible()
  await page.getByRole('link', { name: 'Settings' }).click()
  // A switch turns once the change is saved, a moment after the click.
  const writing = page.getByRole('checkbox', { name: /^Writing/ })
  await writing.click()
  await expect(writing).not.toBeChecked()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page.locator('.plan-line')).not.toContainText('writing')
  await expect(button(page, 'Write something')).toHaveCount(0)
  // What's been written stays within reach.
  await page.goto('/writing')
  await expect(headingOf(page)).toHaveText('My writing')
})

test('the way through a writing task that other specs use', async ({ page }) => {
  await start(page)
  await button(page, 'Write something').click()
  await button(page, titled(allTasks()[0].title)).click()
  await expect(headingOf(page)).toHaveText(allTasks()[0].title)
  expect(await writePiece(page)).toBe(true)
  await expect(headingOf(page)).toHaveText('That’s written, and it’s kept.')
  expect(await writePiece(page)).toBe(false)
})
