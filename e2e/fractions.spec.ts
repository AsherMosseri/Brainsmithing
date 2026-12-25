import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { blockOf, headingOf, scan, solve } from './helpers'

// Typing a fraction answer: the fraction bar on the keypad and on a hardware
// keyboard, "right value, now simplify" before anything is scored, and the
// answer as it was typed in the feedback and in the log.

const TRICK = 'mm.c9'

/**
 * A backup from another device where every trick is known but simplifying
 * fractions, which was checked and missed. Restoring it makes that trick's
 * lesson today's session, with no warm-up first.
 */
function backup(): Buffer {
  const at = new Date(2027, 0, 3, 17, 0).getTime()
  const events = [
    { k: 'st', key: 'ftc', val: false },
    { k: 'st', key: 'english', val: false },
    ...['words', 'spelling', 'reading', 'writing', 'trivia'].map((key) => ({ k: 'st', key, val: false })),
    { k: 'st', key: 'math', val: false },
    { k: 'at', skill: TRICK, gen: `${TRICK}@1`, seed: 1, tier: 2, prompt: '42/56 in lowest terms', ans: '3/4', resp: '4/5', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' },
    ...TECHNIQUES.filter((t) => t.id !== TRICK).map((t) => ({ k: 'mk', skill: t.id, mark: 'placed' })),
  ].map((e, i) => ({ ...e, t: at + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/** From a fresh device to the first item of the lesson, past the timing check and the explanation. */
async function toLesson(page: Page) {
  await page.clock.install({ time: new Date(2027, 0, 4, 17, 0) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'brainsmithing-backup-2027-01-03.json.gz', mimeType: 'application/gzip', buffer: backup() })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('simplifying fractions')
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  // The timing check copies whole numbers: its keypad has no fraction bar.
  await expect(page.locator('.keypad')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Fraction bar' })).toHaveCount(0)
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    for (const ch of ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')) await page.keyboard.press(ch)
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText('Simplifying fractions')
  await page.keyboard.press('Enter')
  await expect(blockOf(page)).toHaveText('New: Simplifying fractions')
  await expect(page.getByRole('button', { name: /^Check/ })).toBeVisible()
}

/** The fraction asked about, as printed ("18/24"), and its answer ("3/4"). */
async function asked(page: Page): Promise<{ given: string; right: string }> {
  const prompt = (await page.locator('.prompt').first().textContent()) ?? ''
  expect(prompt).toMatch(/^\d+\/\d+ in lowest terms$/)
  return { given: prompt.split(' ')[0], right: solve(prompt)! }
}

const press = async (page: Page, keys: string) => { for (const ch of keys) await page.keyboard.press(ch) }
/** Clicks (or taps) the on-screen keys. */
const pad = async (page: Page, keys: string) => {
  for (const ch of keys) await page.getByRole('button', { name: ch === '/' ? 'Fraction bar' : ch, exact: true }).click()
}

async function next(page: Page) {
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toHaveCount(0)
}

/** This device's stored attempts on the trick, oldest first. */
const stored = (page: Page) => page.evaluate((skill) => new Promise<{ prompt: string; ans: string; resp: string; ok: boolean; inp?: string }[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('events').objectStore('events').getAll()
    q.onsuccess = () => {
      const evs = q.result as { k: string; id: string; skill: string; t: number; prompt: string; ans: string; resp: string; ok: boolean; inp?: string }[]
      resolve(evs.filter((e) => e.k === 'at' && e.skill === skill && !e.id.startsWith('wseeds')).sort((a, b) => a.t - b.t))
      open.result.close()
    }
    q.onerror = () => reject(q.error)
  }
}), TRICK)

test.use({ viewport: { width: 390, height: 844 } })

test('a fraction typed with keys: simplify first, then right; a wrong one shows as typed', async ({ page }) => {
  test.setTimeout(60_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await toLesson(page)
  const note = page.getByText('Right value. Now simplify it: the top and bottom still share a factor.')

  // The fraction as printed has the right value, so it isn't scored: the note asks for lowest terms.
  const first = await asked(page)
  await press(page, first.given)
  await expect(page.locator('.answer')).toHaveText(first.given)
  await page.keyboard.press('Enter')
  await expect(note).toBeVisible()
  await expect(page.locator('.verdict')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Check/ })).toBeVisible()
  expect(await stored(page)).toEqual([])

  // Typing again takes the note away; the answer in lowest terms is right.
  await page.keyboard.press('Delete')
  await expect(note).toHaveCount(0)
  await press(page, first.right)
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toHaveText('Right.')
  await next(page)

  // A wrong fraction is scored, and the feedback shows both as fractions.
  const second = await asked(page)
  await press(page, '98/99')
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toHaveText(`Not quite. It’s ${second.right}.`)
  await expect(page.locator('.yours')).toHaveText('You wrote 98/99.')
  await expect(page.locator('.feedback .steps')).toContainText(second.right)

  // Stored as typed, and still there after a reload, which carries the session on where it was.
  await page.reload()
  await expect(blockOf(page)).toHaveText('New: Simplifying fractions')
  expect((await stored(page)).map((e) => [e.ans, e.resp, e.ok, e.inp])).toEqual([
    [first.right, first.right, true, 'kbd'], [second.right, '98/99', false, 'kbd'],
  ])
  expect(errors).toEqual([])
})

test('a fraction typed on the on-screen keypad, whose fraction bar is a full-size, labelled key', async ({ page }) => {
  test.setTimeout(60_000)
  await toLesson(page)
  const bar = page.getByRole('button', { name: 'Fraction bar' })
  await expect(bar).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
  const box = await bar.boundingBox()
  expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44)
  // It takes room from the zero key, so the other keys keep their places.
  const zero = await page.getByRole('button', { name: '0', exact: true }).boundingBox(), point = await page.getByRole('button', { name: 'Point' }).boundingBox()
  expect(Math.abs(zero!.y - box!.y)).toBeLessThan(1)
  expect(zero!.x + zero!.width).toBeLessThanOrEqual(box!.x)
  expect(box!.x + box!.width).toBeLessThanOrEqual(point!.x)

  const { right } = await asked(page)
  const [top, bottom] = right.split('/')
  // With nothing below the bar there's no answer to check yet.
  await pad(page, `${top}/`)
  await expect(page.locator('.answer')).toHaveText(`${top}/`)
  await expect(page.getByRole('button', { name: /^Check/ })).toBeDisabled()
  await pad(page, bottom)
  await expect(page.locator('.answer')).toHaveText(right)
  await scan(page, 'an item with the fraction bar')
  await page.getByRole('button', { name: /^Check/ }).click()
  await expect(page.locator('.verdict')).toHaveText('Right.')
  expect((await stored(page)).map((e) => [e.resp, e.inp])).toEqual([[right, 'pad']])
})

test('the keypad with a fraction bar fits a small phone', async ({ page }) => {
  test.setTimeout(60_000)
  await page.setViewportSize({ width: 320, height: 568 })
  await toLesson(page)
  const box = await page.getByRole('button', { name: 'Fraction bar' }).boundingBox()
  expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
})
