import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { blockOf, headingOf, scan, solve } from './helpers'

// A lesson on a story skill, on a controlled clock: how a few sentences sit on
// a small phone, what a screen reader is given, answers typed from the
// keyboard, a reload part-way, and what shows when the stories' own file
// doesn't load. A made-up backup leaves that lesson as all there is to do.

const SKILLS = (JSON.parse(readFileSync(new URL('../src/gen/math/skills.gen.json', import.meta.url), 'utf8')) as { skills: { id: string; title: string; strand: string }[] }).skills
/** What a remainder means: every answer is a whole number. */
const LESSON = SKILLS.find((s) => s.id === 'ma.s1.07')!

const CELLS = [
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)

/** Another device's backup: every trick known, FTC off, the math check done, and every math skill known but the lesson's, missed in the check. */
function backup(): Buffer {
  const events = [
    { k: 'st', key: 'ftc', val: false },
    { k: 'st', key: 'english', val: false },
    ...['words', 'spelling', 'reading', 'writing', 'trivia'].map((key) => ({ k: 'st', key, val: false })),
    ...TECHNIQUES.map((t) => ({ k: 'mk', skill: t.id, mark: 'placed' })),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    { k: 'at', skill: LESSON.id, gen: `${LESSON.id}@1`, seed: 1, tier: 2, prompt: 'x', ans: '8', resp: '7', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' },
    ...[...new Set(SKILLS.map((s) => `ma.${s.strand}`)), ...SKILLS.map((s) => s.id).filter((id) => id !== LESSON.id)].map((skill) => ({ k: 'mk', skill, mark: 'placed' })),
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/** A fresh device on day 1 with the backup restored, on Today. */
async function start(page: Page) {
  await page.clock.install({ time: day(1) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'brainsmithing-backup-2027-01-03.json.gz', mimeType: 'application/gzip', buffer: backup() })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.locator('.plan-line')).toContainText(`math: ${LESSON.title.toLowerCase()}`, { ignoreCase: true })
}

/** Begin, and copy the five timing numbers. */
async function begin(page: Page) {
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await type(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText(LESSON.title)
}

const type = async (page: Page, keys: string) => { for (const ch of keys) await page.keyboard.press(ch) }
const promptOf = async (page: Page) => (await page.locator('h1.prompt').textContent()) ?? ''

/** Nothing scrolls sideways, and axe finds nothing. */
async function look(page: Page, where: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${where} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
  await scan(page, where)
}

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

  test('a story lesson: read, answered from the keyboard, closed part-way, and no story told twice', async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page)
    await begin(page)

    // The explanation's worked example is a story too.
    await expect(blockOf(page)).toHaveText('Math lesson')
    await expect(page.locator('.worked .prompt .ask')).toHaveText(/\?$/)
    await look(page, 'a story skill’s explanation')
    await page.keyboard.press('Enter')
    await expect(page.locator('.worked .prompt')).toHaveCount(0)

    const seen = new Set<string>()
    for (let i = 0; !(await page.getByRole('heading', { name: 'Math lesson done.' }).count()); i++) {
      if (i > 14) throw new Error('the lesson never ended')
      await expect(page.locator('h1.prompt')).toBeFocused()
      const prompt = await promptOf(page), a = solve(prompt)
      expect(a, prompt).not.toBeNull()
      expect(seen.has(prompt), `asked twice: ${prompt}`).toBe(false)
      seen.add(prompt)
      if (i === 0) {
        // One heading holds the story and its question, so focus reads out all of it; the question has a line of its own.
        await expect(page.getByRole('heading', { level: 1, name: prompt })).toBeFocused()
        const ask = page.locator('h1.prompt .ask')
        await expect(ask).toHaveText(/\?$/)
        const [whole, question] = [(await page.locator('h1.prompt').boundingBox())!, (await ask.boundingBox())!]
        expect(question.y).toBeGreaterThan(whole.y + 16)
        expect(question.y + question.height).toBeLessThanOrEqual(whole.y + whole.height + 1)
        // Big enough to read, and all of it on screen with Check before anything is typed.
        expect(await page.locator('h1.prompt').evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(17)
        await expect(page.locator('h1.prompt')).toBeInViewport({ ratio: 1 })
        await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
        await look(page, 'a story')
        // The keypad can be tapped too, wherever the story's length puts it.
        for (const ch of a!) await page.getByRole('button', { name: ch, exact: true }).click()
        await expect(page.locator('.answer')).toHaveText(a!)
        for (let k = 0; k < a!.length; k++) await page.keyboard.press('Backspace')
      }
      if (i === 1) {
        // Closed here: a reload carries straight on with the same story.
        await page.reload()
        await expect(page.locator('h1.prompt')).toHaveText(prompt)
      }
      if (i === 3) {
        await type(page, '98765')
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict')).toContainText('Not quite.')
        await expect(page.locator('.feedback .steps')).toBeVisible()
        await expect(page.getByRole('button', { name: /^Next/ })).toBeInViewport({ ratio: 1 })
        await look(page, 'a missed story')
      } else {
        await type(page, a!)
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
      }
      await page.keyboard.press('Enter')
      await expect(page.getByRole('button', { name: /^Next/ })).toHaveCount(0)
    }
    expect(seen.size).toBeGreaterThanOrEqual(6)
    expect(errors).toEqual([])
  })
})

test.describe('without the stories’ file', () => {
  // The page's own requests, with no service worker to answer them from its cache.
  test.use({ viewport: { width: 320, height: 568 }, serviceWorkers: 'block' })

  test('a session says so and can be tried again', async ({ page }) => {
    await start(page)
    const file = /\/assets\/stories-[^/]*\.js$/
    await page.route(file, (r) => r.abort())
    await page.getByRole('button', { name: 'Begin' }).click()
    await expect(headingOf(page)).toHaveText('Part of the app didn’t load')
    await expect(headingOf(page)).toBeFocused()
    await look(page, 'a session that didn’t load')
    await page.unroute(file)
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible()
    await begin(page)
  })
})
