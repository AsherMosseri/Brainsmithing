import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import type { Passage } from '../src/gen/reading/kit.ts'
import { allPassages, loadLonger } from '../src/gen/reading/reading.ts'
import { fits, logOf, targets } from './after-session'
import { blockOf, enterRight, headingOf, pressAll as type, promptOf, scan, toQuestion } from './helpers'

// Reading: a passage in a session, on a phone (the passage and its question are
// two pages) and on a wide screen (side by side), closed part-way and come back
// to; and "A longer read", from Today. On a controlled clock.

const skills = (file: string) => (JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8')) as { skills: { id: string; strand: string; cluster?: string }[] }).skills
const MATH = skills('../src/gen/math/skills.gen.json'), ENGLISH = skills('../src/gen/english/skills.gen.json')

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'iPad', viewport: { width: 820, height: 1180 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)
const placed = (ids: string[]) => ids.map((skill) => ({ k: 'mk', skill, mark: 'placed' }))

/** Another device's backup: every trick, math skill and English skill known, and everything else off, so a session is a warm-up and reading. A session ended there, so Today offers more. */
function backup(more: Record<string, unknown>[] = []): Buffer {
  const events = [
    ...['ftc', 'words', 'spelling', 'writing', 'trivia'].map((key) => ({ k: 'st', key, val: false })),
    { k: 'st', key: 'len', val: 20 },
    { k: 'ss', phase: 'start', len: 10 },
    ...placed(TECHNIQUES.map((t) => t.id)),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    ...placed([...new Set(MATH.map((s) => `ma.${s.strand}`)), ...MATH.map((s) => s.id)]),
    ...placed([...new Set(ENGLISH.map((s) => `en.${s.cluster}`)), ...ENGLISH.map((s) => s.id)]),
    { k: 'ss', phase: 'end', left: 0 },
    ...more,
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/** A fresh device on day 1 with the backup restored, on Today. */
async function start(page: Page, more?: Record<string, unknown>[]) {
  await page.clock.install({ time: day(1) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'brainsmithing-backup-2027-01-03.json.gz', mimeType: 'application/gzip', buffer: backup(more) })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
}

/** Begin, copy the five timing numbers, and answer right until the passage. */
async function toReading(page: Page) {
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await type(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  for (let i = 0; ; i++) {
    if (i > 60) throw new Error('reading never came')
    await expect(blockOf(page)).toBeVisible()
    if ((await blockOf(page).textContent()) === 'Reading') return
    const before = (await headingOf(page).textContent()) ?? ''
    if (await check(page).count()) {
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

const check = (page: Page) => page.getByRole('button', { name: /^Check/ })
const next = (page: Page) => page.getByRole('button', { name: /^Next/ })
const passage = (page: Page) => page.getByRole('region', { name: 'The passage' })
const question = (page: Page) => page.getByRole('region', { name: 'The question' })
const plain = (s: string) => s.replace(/\*/g, '')
/** The passage on screen, and the question asked about it, from the bank. */
async function onScreen(page: Page): Promise<{ p: Passage; x: Passage['questions'][number] }> {
  const title = await headingOf(page).first().textContent(), prompt = await promptOf(page)
  const p = allPassages().find((y) => y.title === title)!
  return { p, x: p.questions.find((y) => y.ask === prompt)! }
}
/** Taps a choice, by its words. */
const pick = (page: Page, text: string) => page.getByRole('group', { name: 'Your answer' }).getByRole('button', { name: plain(text), exact: true }).click()
async function look(page: Page, where: string) {
  await fits(page, where)
  await targets(page, where)
  await scan(page, where)
}

test.beforeAll(async () => { await loadLonger() })

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })
  const wide = c.viewport.width >= 900

  test('a passage in a session: read, answered, the line shown, closed part-way and finished', async ({ page }) => {
    test.setTimeout(240_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page)
    await expect(page.locator('.plan-line')).toContainText('reading')
    await toReading(page)

    // It opens on the passage, at its title. On a phone the questions are a tap away; on a wide screen, beside it.
    await expect(headingOf(page).first()).toBeFocused()
    const { p, x } = await onScreen(page)
    await expect(passage(page)).toBeVisible()
    await expect(page.locator('.sess-head .count')).toHaveText('')
    await look(page, 'a passage')
    if (wide) {
      await expect(question(page)).toBeVisible()
      const [a, b] = [(await passage(page).boundingBox())!, (await question(page).boundingBox())!]
      expect(b.x).toBeGreaterThanOrEqual(a.x + a.width)
    } else {
      await expect(question(page)).toBeHidden()
      await page.getByRole('button', { name: /^On to the questions/ }).click()
      await expect(page.locator('.read-ask h2')).toBeFocused()
      await expect(passage(page)).toBeHidden()
    }
    await expect(page.getByText(`Question 1 of ${p.questions.length}`)).toBeVisible()
    await expect(check(page)).toBeDisabled()
    await expect(check(page)).toBeInViewport({ ratio: 1 })
    await look(page, 'a question about it')

    // Back to the passage and to the question again: a choice made is still there.
    await pick(page, x.wrong[0].text)
    await expect(check(page)).toBeFocused()
    if (!wide) {
      await page.getByRole('button', { name: 'Passage', exact: true }).click()
      await expect(passage(page)).toBeFocused()
      await page.getByRole('button', { name: /^On to the questions/ }).click()
      await expect(check(page)).toBeEnabled()
    }

    // Missed: the right answer, why, and what was wrong with the choice made.
    await check(page).click()
    await expect(page.locator('.verdict')).toHaveText('Not quite. The answer is:')
    await expect(page.locator('.feedback .chosen')).toHaveText(plain(x.right))
    await expect(page.locator('.feedback')).toContainText(plain(x.why))
    await expect(page.locator('.feedback')).toContainText(plain(x.wrong[0].why))
    await expect(next(page)).toBeInViewport({ ratio: 1 })
    await look(page, 'an answer about it')

    // The line itself, marked in the passage.
    await page.getByRole('button', { name: 'See the line' }).click()
    const line = page.locator('mark.line')
    await expect(line).toBeFocused()
    await expect(line).toHaveText(plain(x.evidence))
    await expect(line).toBeInViewport()
    await scan(page, 'the line in the passage')
    if (!wide) await page.getByRole('button', { name: /^Back to the question/ }).click()

    // The next question takes the last one's place, and the passage stays.
    await next(page).click()
    await expect(page.getByText(`Question 2 of ${p.questions.length}`)).toBeVisible()
    await expect(page.locator('.read-ask h2')).toBeFocused()
    await expect(page.locator('.verdict')).toHaveCount(0)
    await expect(line).toHaveCount(0)

    // Closed part-way: the same passage and question on the way back.
    const second = await promptOf(page)
    await page.reload()
    await expect(headingOf(page).first()).toHaveText(p.title)
    expect(await promptOf(page)).toBe(second)

    // The rest, right, with the keys alone.
    for (let q = 2; q <= p.questions.length; q++) {
      await expect(page.getByText(`Question ${q} of ${p.questions.length}`)).toBeVisible()
      expect(await enterRight(page)).toBe(true)
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict')).toHaveText('Right.')
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict')).toHaveCount(0)
    }
    await expect(headingOf(page)).toHaveText('Reading done.')
    const log = await logOf(page)
    expect(log.filter((e) => e.k === 'rv' && e.skill?.startsWith('rg.')).map((e) => e.g)).toEqual(p.questions.map(() => null))

    // Stats says what was read, and too little yet to say what goes well.
    await page.keyboard.press('Escape')
    await page.getByRole('link', { name: 'Stats' }).click()
    await expect(page.getByRole('heading', { name: 'Reading', exact: true })).toBeVisible()
    await expect(page.getByText('Too few to say').first()).toBeVisible()
    await look(page, 'Stats with reading')
    expect(errors).toEqual([])
  })

  test('a longer read, from Today: picked, left part-way, found again, and finished', async ({ page }) => {
    test.setTimeout(180_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page)
    await page.getByRole('button', { name: 'A longer read' }).click()
    await expect(headingOf(page)).toHaveText('A longer read')
    await expect(page.getByRole('heading', { name: 'Extra long' })).toBeVisible()
    await look(page, 'the list of longer reads')

    const p = allPassages().find((x) => x.size === 'x' && x.form === 'story')!
    await page.getByRole('button', { name: p.title }).click()
    await expect(headingOf(page).first()).toBeFocused()
    await expect(headingOf(page).first()).toHaveText(p.title)
    await look(page, 'a long passage')

    // Read some way in, then closed: it's on top of the list, and opens at the same paragraph.
    const far = page.locator('.passage p[data-n="20"]')
    await far.evaluate((el) => el.scrollIntoView({ block: 'start' }))
    await expect.poll(() => page.evaluate(() => localStorage.getItem('reading-place'))).toContain(p.id)
    // The bookmark is written a moment after the scroll, on the page's own clock.
    await page.clock.runFor(1000)
    await expect.poll(() => page.evaluate(() => (JSON.parse(localStorage.getItem('reading-place') ?? '[]') as [string, number][])[0]?.[1])).toBeGreaterThanOrEqual(19)
    await page.getByRole('button', { name: /^Close/ }).click()
    await expect(page.getByRole('heading', { name: 'Go on with' })).toBeVisible()
    await page.getByRole('button', { name: p.title }).click()
    await expect(far).toBeInViewport()

    // One answered, closed again: the questions go on from the second.
    await toQuestion(page)
    await pick(page, p.questions[0].right)
    await check(page).click()
    await expect(page.locator('.verdict')).toHaveText('Right.')
    await page.getByRole('button', { name: /^Close/ }).click()
    await expect(page.getByRole('button', { name: p.title })).toContainText(`${p.questions.length - 1} questions left.`)
    await page.reload()
    await page.getByRole('button', { name: p.title }).click()
    // The passage opens once its start is saved.
    await expect(headingOf(page).first()).toHaveText(p.title)
    await toQuestion(page)
    for (let q = 1; q < p.questions.length; q++) {
      await expect(page.getByText(`Question ${q + 1} of ${p.questions.length}`)).toBeVisible()
      await pick(page, p.questions[q].right)
      await check(page).click()
      await expect(page.locator('.verdict')).toHaveText('Right.')
      await next(page).click()
    }
    await expect(headingOf(page)).toHaveText(`That’s the end of “${p.title}”.`)
    await expect(headingOf(page)).toBeFocused()
    await look(page, 'the end of a longer read')
    await page.getByRole('button', { name: 'Another one' }).click()
    await expect(page.getByRole('heading', { name: 'Read already' })).toBeVisible()
    await expect(page.getByRole('button', { name: p.title })).toHaveCount(0)
    expect(errors).toEqual([])
  })
})

test('a passage can be passed over, and its switch in Settings takes reading out of the day and off Today', async ({ page }) => {
  test.setTimeout(180_000)
  await start(page)
  await toReading(page)
  const first = await headingOf(page).first().textContent()
  await page.getByRole('button', { name: 'Not this one' }).click()
  await expect(headingOf(page).first()).not.toHaveText(first!)
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Settings' }).click()
  // A switch turns once the change is saved, a moment after the click, so not `uncheck`, which looks at once.
  const reading = page.getByRole('checkbox', { name: /^Reading/ })
  await reading.click()
  await expect(reading).not.toBeChecked()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.locator('.plan-line, .home h1').first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'A longer read' })).toHaveCount(0)
})
