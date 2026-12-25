import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { mathKey, PAD_EXTRAS, padKeys } from '../src/app/mathpad.ts'
import { keysFor } from '../src/gen/math/check/typing.ts'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { algebraAnswer, blockOf, enterRight, headingOf, pressAll, promptOf, scan } from './helpers'

// Algebra on screen: typed on a keyboard, tapped on the pad, the right value in
// the wrong form, the two word answers, and a reload part-way. A made-up backup
// has everything known but one skill, so its lesson is all there is to do.

const SKILLS = (JSON.parse(readFileSync(new URL('../src/gen/math/skills.gen.json', import.meta.url), 'utf8')) as { skills: { id: string; title: string; strand: string }[] }).skills

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'dark' },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'Mac', viewport: { width: 1440, height: 900 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)

/** Every trick and every math skill known but one, and that one missed in the math check. */
function backup(id: string): Buffer {
  const events = [
    { k: 'st', key: 'ftc', val: false },
    { k: 'st', key: 'english', val: false },
    ...['words', 'spelling', 'reading', 'writing', 'trivia'].map((key) => ({ k: 'st', key, val: false })),
    ...TECHNIQUES.map((t) => ({ k: 'mk', skill: t.id, mark: 'placed' })),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    { k: 'at', skill: id, gen: `${id}@1`, seed: 1, tier: 2, prompt: 'x', ans: 'x', resp: '2', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' },
    ...[...new Set(SKILLS.map((s) => `ma.${s.strand}`)), ...SKILLS.map((s) => s.id).filter((x) => x !== id)].map((skill) => ({ k: 'mk', skill, mark: 'placed' })),
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/** From a fresh device to the lesson's explanation. */
async function toLesson(page: Page, id: string) {
  const title = SKILLS.find((s) => s.id === id)!.title
  await page.clock.install({ time: day(1) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'brainsmithing-backup-2027-01-03.json.gz', mimeType: 'application/gzip', buffer: backup(id) })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.locator('.plan-line')).toContainText(`math: ${title.toLowerCase()}`, { ignoreCase: true })
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await pressAll(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText(title)
  await expect(blockOf(page)).toHaveText('Math lesson')
}

/** Nothing scrolls sideways, and axe finds nothing. */
async function look(page: Page, where: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${where} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
  await scan(page, where)
}

const pad = (page: Page) => page.getByRole('group', { name: 'Algebra keypad' })
const answerLine = (page: Page) => page.locator('.answer.algebra')

/** Checks, expects it right, and goes on. */
async function checkRight(page: Page, prompt: string) {
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toHaveCount(0)
}

/** Answers right until the lesson is over, then leaves it. */
async function finish(page: Page) {
  for (let i = 0; !(await page.getByRole('heading', { name: 'Math lesson done.' }).count()); i++) {
    if (i > 14) throw new Error('the lesson never ended')
    const prompt = await promptOf(page)
    expect(await enterRight(page), prompt).toBe(true)
    await checkRight(page, prompt)
  }
}

/** The pad's name for each key, by what the key does. */
const NAMES = new Map([[], ...Object.values(PAD_EXTRAS)].map((extras) => padKeys('x', extras)).flatMap((p) => [...p.keys, ...p.more]).map((k) => [k.key, k.name]))

/** The answer on screen, as the names of the pad keys that type it. */
async function tapsFor(page: Page): Promise<string[]> {
  const keys = keysFor((await algebraAnswer(page))!)!
  return keys.map((k) => { const key = mathKey(k, 'xyabcn') ?? k; return key === 'out' ? 'Move right' : NAMES.get(key) ?? key })
}

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

  test('a factoring lesson typed on a keyboard: drawn math, the right value in the wrong form, a miss, and a reload', async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await toLesson(page, 'ma.s10.08')

    // The explanation and its example are drawn, and a screen reader gets MathML.
    await expect(page.locator('.explain-text .katex').first()).toBeVisible()
    await expect(page.locator('.worked .prompt math').first()).toBeAttached()
    await look(page, 'an algebra explanation')
    await page.keyboard.press('Enter')

    await expect(page.locator('h1.prompt')).toBeFocused()
    await expect(page.locator('h1.prompt .katex').first()).toBeVisible()
    await expect(page.getByRole('button', { name: /^Check/ })).toBeDisabled()
    await look(page, 'an algebra question')

    // The polynomial itself is worth the same, but it isn't factored: said, not scored.
    const prompt = await promptOf(page)
    await pressAll(page, keysFor(/^Factor (.+)\.$/.exec(prompt)![1])!)
    await expect(answerLine(page).locator('.katex').first()).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.getByText('Right value. Now write it as factors multiplied together.')).toBeVisible()
    await expect(page.locator('.verdict')).toHaveCount(0)
    await look(page, 'a right value in the wrong form')
    await page.keyboard.press('Delete')
    await expect(answerLine(page)).toHaveClass(/empty/)
    await expect(page.getByText(/^Right value\./)).toHaveCount(0)
    expect(await enterRight(page)).toBe(true)
    await checkRight(page, prompt)

    // Closed with an answer half typed: a reload carries straight on with the same question, nothing typed.
    const waiting = await promptOf(page)
    await pressAll(page, '(x+')
    await page.reload()
    await expect(blockOf(page)).toHaveText('Math lesson')
    await expect.poll(() => promptOf(page)).toBe(waiting)
    await expect(answerLine(page)).toHaveClass(/empty/)
    expect(await enterRight(page)).toBe(true)
    await checkRight(page, waiting)

    // A miss shows the answer, what was typed, and the working, all drawn.
    await pressAll(page, '(x+97)(x-89)')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toContainText('Not quite. It’s')
    await expect(page.locator('.verdict .katex').first()).toBeVisible()
    await expect(page.locator('.yours')).toContainText('You wrote')
    await expect(page.locator('.feedback .steps .katex').first()).toBeVisible()
    await look(page, 'a missed algebra question')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)

    await finish(page)
    expect(errors).toEqual([])
  })

  test('the word answers: "No solution" and "All real numbers" are buttons', async ({ page }) => {
    test.setTimeout(120_000)
    await toLesson(page, 'ma.s7.03')
    await page.keyboard.press('Enter')
    await expect(page.locator('h1.prompt')).toBeFocused()
    const none = page.getByRole('button', { name: 'No solution' }), all = page.getByRole('button', { name: 'All real numbers' })
    await none.click()
    await expect(none).toHaveAttribute('aria-pressed', 'true')
    await expect(answerLine(page)).toContainText('No solution')
    await expect(page.getByRole('button', { name: /^Check/ })).toBeFocused()
    await all.click()
    await expect(none).toHaveAttribute('aria-pressed', 'false')
    await expect(answerLine(page)).toContainText('All real numbers')
    await look(page, 'a word answer')
    // Typing takes its place.
    await pressAll(page, '7')
    await expect(all).toHaveAttribute('aria-pressed', 'false')
    await expect(answerLine(page)).not.toContainText('All real numbers')
    await page.keyboard.press('Delete')
    await finish(page)
  })
})

for (const c of CELLS.filter((x) => x.viewport.width < 500)) test.describe(`${c.name}, by touch`, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: true })

  test('fractions, roots and powers go in on the pad alone, and nothing on the page can open the system keyboard', async ({ page }) => {
    test.setTimeout(120_000)
    await toLesson(page, 'ma.s6.07')
    await page.getByRole('button', { name: /^Try one/ }).tap()
    await expect(page.locator('h1.prompt')).toBeFocused()
    await expect(page.locator('input, textarea, [contenteditable]')).toHaveCount(0)

    // Every key is full size and on screen beside Check.
    await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
    for (const key of await pad(page).getByRole('button').all()) {
      const box = (await key.boundingBox())!, name = await key.getAttribute('aria-label')
      expect(Math.min(box.width, box.height), `${name}`).toBeGreaterThanOrEqual(44)
      expect(box.x, `${name}`).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width, `${name}`).toBeLessThanOrEqual(c.viewport.width)
    }
    await look(page, 'the algebra pad')

    const tap = (name: string) => pad(page).getByRole('button', { name, exact: true }).tap()
    // An empty fraction, a step to its bottom, and delete takes the whole thing apart again.
    await tap('Fraction')
    await expect(answerLine(page).locator('.mx-box')).toHaveCount(2)
    await expect(page.getByRole('button', { name: /^Check/ })).toBeDisabled()
    await tap('3')
    await tap('Move right')
    await tap('5')
    await expect(answerLine(page)).toContainText('3/5')
    for (let i = 0; i < 6; i++) await tap('Delete')
    await expect(answerLine(page)).toHaveClass(/empty/)

    for (let i = 0; !(await page.getByRole('heading', { name: 'Math lesson done.' }).count()); i++) {
      if (i > 14) throw new Error('the lesson never ended')
      const prompt = await promptOf(page)
      for (const name of await tapsFor(page)) await tap(name)
      if (i === 0) await look(page, 'a tapped answer')
      await page.getByRole('button', { name: /^Check/ }).tap()
      await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
      await page.getByRole('button', { name: /^Next/ }).tap()
      await expect(page.locator('.verdict')).toHaveCount(0)
    }
  })
})
