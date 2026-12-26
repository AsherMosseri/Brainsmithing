import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { blockOf, enter, enterRight, headingOf, keptFor, pressAll as type, promptOf, scan } from './helpers'

// English, on a controlled clock: its check (first screen, "I haven't learned
// this", a reload part-way, its end), then a lesson, with choices picked by tap
// and by number key, on the smallest phone too, and what shows when the
// sentences' own file doesn't load. A made-up backup has everything else known,
// so apart from a warm-up and a few reviews, English is all there is to do.

const skills = (file: string) => (JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8')) as { skills: { id: string; title: string; strand: string; cluster?: string }[] }).skills
const MATH = skills('../src/gen/math/skills.gen.json'), ENGLISH = skills('../src/gen/english/skills.gen.json')
/** Comma splices: some of the wrong choices belong to other skills. */
const LESSON = ENGLISH.find((s) => s.id === 'en.g.b06')!
/** One each from the parts of a sentence, building sentences (its choices are the longest) and tone, none of them in the app at first. */
const LATER = ['en.g.a05', 'en.g.j09', 'en.g.k09'].map((id) => ENGLISH.find((s) => s.id === id)!)

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'iPad', viewport: { width: 820, height: 1180 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)
const placed = (ids: string[]) => ids.map((skill) => ({ k: 'mk', skill, mark: 'placed' }))

/** Another device's backup: every trick and math skill known and FTC off, plus `more`. */
function backup(more: Record<string, unknown>[] = []): Buffer {
  const events = [
    ...['ftc', 'reading', 'writing'].map((key) => ({ k: 'st', key, val: false })),
    ...placed(TECHNIQUES.map((t) => t.id)),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    ...placed([...new Set(MATH.map((s) => `ma.${s.strand}`)), ...MATH.map((s) => s.id)]),
    ...more,
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}
/** The check done, every English skill known but one, and that one missed in it. */
const onlyLesson = (id = LESSON.id) => [
  { k: 'at', skill: id, gen: `${id}@1`, seed: 1, tier: 2, prompt: 'x', ans: 'a', resp: 'b', ok: false, ms: 9000, b: -0.5, c: 0.25, g: null, blk: 'placement' },
  ...placed([...new Set(ENGLISH.map((s) => `en.${s.cluster}`)), ...ENGLISH.map((s) => s.id).filter((x) => x !== id)]),
]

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

/** Begin, copy the five timing numbers, and answer whatever comes before English right. */
async function toEnglish(page: Page, block: string) {
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await type(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  for (let i = 0; ; i++) {
    if (i > 60) throw new Error(`${block} never came`)
    await expect(blockOf(page)).toBeVisible()
    if ((await blockOf(page).textContent()) === block) return
    const before = (await headingOf(page).textContent()) ?? ''
    if (await page.getByRole('button', { name: /^Check/ }).count()) {
      expect(await enterRight(page), before).toBe(true)
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict')).toBeVisible()
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict')).toHaveCount(0)
    } else {
      await page.keyboard.press('Enter')
      await expect(headingOf(page)).not.toHaveText(before)
    }
  }
}

const choices = (page: Page) => page.getByRole('group', { name: 'Your answer' }).getByRole('button')
const check = (page: Page) => page.getByRole('button', { name: /^Check(\s*Enter)?$/ })
const next = (page: Page) => page.getByRole('button', { name: /^Next/ })
const notLearned = (page: Page) => page.getByRole('button', { name: 'I haven’t learned this' })

/** Nothing scrolls sideways, and axe finds nothing. */
async function look(page: Page, where: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${where} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
  await scan(page, where)
}
/** On to the next question, or the block's end. */
async function goOn(page: Page) {
  await page.keyboard.press('Enter')
  await expect(next(page)).toHaveCount(0)
}
async function answerRight(page: Page) {
  const prompt = await promptOf(page)
  expect(await enterRight(page), prompt).toBe(true)
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
}
/** Four choices, none cut off, each big enough to tap, and none under another. */
async function roomy(page: Page) {
  await expect(choices(page)).toHaveCount(4)
  let bottom = -Infinity
  for (const b of await choices(page).all()) {
    const box = (await b.boundingBox())!
    expect(box.height).toBeGreaterThanOrEqual(44)
    expect(box.width).toBeGreaterThanOrEqual(200)
    expect(box.y).toBeGreaterThanOrEqual(bottom)
    bottom = box.y + box.height
    expect(await b.evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1)).toBe(true)
  }
}

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

  test('the English check: what it is, choices by tap and by key, a reload part-way, its end, and the switch', async ({ page }) => {
    test.setTimeout(180_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page)
    await expect(page.locator('.plan-line')).toContainText('an English check to see what you already know', { ignoreCase: true })
    await toEnglish(page, 'English check')

    await expect(headingOf(page)).toHaveText('A short English check')
    await expect(headingOf(page)).toBeFocused()
    await expect(page.getByRole('radiogroup', { name: 'Math class now' })).toHaveCount(0)
    await look(page, 'the check’s first screen')
    await page.keyboard.press('Enter')

    // One heading holds the sentence and its question; the blank is a line, said as "blank".
    await expect(page.locator('h1.prompt')).toBeFocused()
    await expect(page.locator('h1.prompt .ask')).toHaveText(/\?$/)
    await roomy(page)
    expect((await notLearned(page).boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await expect(check(page)).toBeDisabled()
    await look(page, 'a check question')
    await notLearned(page).click()
    await expect(page.getByText('That’s fine. It goes on the list to learn.')).toBeVisible()
    await expect(page.locator('.verdict')).toHaveCount(0)
    await expect(next(page)).toBeFocused()
    await goOn(page)

    // Tapped: focus goes to Check, and another tap changes the choice.
    await choices(page).nth(0).click()
    await expect(choices(page).nth(0)).toHaveAttribute('aria-pressed', 'true')
    await expect(check(page)).toBeFocused()
    await choices(page).nth(2).click()
    await expect(choices(page).nth(0)).toHaveAttribute('aria-pressed', 'false')
    await expect(choices(page).nth(2)).toHaveAttribute('aria-pressed', 'true')
    await answerRight(page)
    await goOn(page)

    const waiting = await promptOf(page), order = await choices(page).allTextContents()
    await page.reload()
    await expect(blockOf(page)).toHaveText('English check')
    await expect.poll(() => promptOf(page)).toBe(waiting)
    // After a reload the key hints are gone until a key is pressed, but the choices are where they were.
    expect(await choices(page).allTextContents()).toEqual(order)

    let asked = 2
    for (; !(await page.getByRole('heading', { name: /English check done\.$/ }).count()); asked++) {
      if (asked > 10) throw new Error('the part never ended')
      await answerRight(page)
      await goOn(page)
    }
    await look(page, 'the check’s end')
    await expect(page.getByRole('radiogroup', { name: 'Next time, make it' })).toHaveCount(0)

    await page.goto('/stats')
    await expect(page.getByRole('heading', { level: 2, name: 'English', exact: true })).toBeVisible()
    await expect(page.getByText('The English check is part-way through.')).toBeVisible()
    await look(page, 'Stats with English')
    await page.getByRole('link', { name: 'Settings' }).click()
    const english = page.getByRole('checkbox', { name: /^English/ })
    await expect(english).toBeChecked()
    await english.click()
    await expect(english).not.toBeChecked()
    await look(page, 'Settings')
    expect(errors).toEqual([])
  })

  test('an English lesson: two sentences to compare, then four right in a row, with a miss on the way', async ({ page }) => {
    test.setTimeout(180_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page, onlyLesson())
    await expect(page.locator('.plan-line')).toContainText(`English: ${LESSON.title.toLowerCase()}`, { ignoreCase: true })
    await toEnglish(page, 'English lesson')

    await expect(headingOf(page)).toHaveText(LESSON.title)
    await expect(headingOf(page)).toBeFocused()
    await expect(page.locator('.compare li')).toHaveCount(2)
    await look(page, 'an English explanation')
    await page.keyboard.press('Enter')
    await expect(page.locator('.compare')).toHaveCount(0)

    const seen = new Set<string>()
    for (let i = 0; !(await page.getByRole('heading', { name: 'English lesson done.' }).count()); i++) {
      if (i > 12) throw new Error('the lesson never ended')
      await expect(page.locator('h1.prompt')).toBeFocused()
      const prompt = await promptOf(page), kept = (await keptFor(page))!
      expect(seen.has(prompt), `asked twice: ${prompt}`).toBe(false)
      seen.add(prompt)
      await expect(page.locator('.skill').first()).toHaveText(LESSON.title)
      if (i === 0) {
        await roomy(page)
        // Chosen and checked with Enter on the choice itself, for anyone moving by Tab.
        const right = choices(page).nth(kept.options!.indexOf(kept.text!))
        await right.focus()
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict')).toHaveText('Right.')
        // The sentence now reads with the right words in it, and says why they work.
        await expect(page.locator('h1.prompt .blank')).toHaveCount(0)
        await expect(page.locator('h1.prompt .filled')).toHaveText(kept.text!)
        await expect(page.locator('.feedback .slip')).toHaveCount(1)
        await look(page, 'a right answer')
      } else if (i === 1) {
        await enter(page, kept.options!.find((o) => o !== kept.text)!, kept)
        await expect(check(page)).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict')).toHaveText('Not quite. The answer is:')
        await expect(page.locator('.choices button.right')).toHaveCount(1)
        await expect(page.locator('.choices button.wrong')).toHaveCount(1)
        await expect(page.locator('.feedback .slip')).toHaveCount(2)
        await expect(next(page)).toBeInViewport({ ratio: 1 })
        await look(page, 'a missed question')
      } else await answerRight(page)
      await goOn(page)
    }
    expect(seen.size).toBe(6)
    await page.getByRole('radio', { name: 'Same' }).click()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: 'English lesson done.' })).toHaveCount(0)
    expect(errors).toEqual([])
  })
})

for (const c of [CELLS[1], { ...CELLS[0], name: 'phone, dark', colorScheme: 'dark' }] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: true })

  for (const skill of LATER) test(`${skill.title}: the explanation, a question, a right answer and a miss all fit`, async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page, onlyLesson(skill.id))
    await toEnglish(page, 'English lesson')
    await expect(headingOf(page)).toHaveText(skill.title)
    await expect(page.locator('.compare li')).toHaveCount(2)
    await look(page, 'the explanation')
    await page.getByRole('button', { name: /^Try one/ }).click()

    await expect(page.locator('h1.prompt')).toBeFocused()
    await roomy(page)
    await look(page, 'a question')
    const first = await promptOf(page), kept = (await keptFor(page))!
    await choices(page).nth(kept.options!.indexOf(kept.text!)).click()
    await check(page).click()
    await expect(page.locator('.verdict'), first).toHaveText('Right.')
    await expect(page.locator('.feedback .slip')).toHaveCount(1)
    await look(page, 'a right answer')
    await next(page).click()
    await expect(page.locator('.verdict')).toHaveCount(0)

    await expect.poll(() => promptOf(page)).not.toBe(first)
    await roomy(page)
    const again = (await keptFor(page))!
    await choices(page).nth(again.options!.findIndex((o) => o !== again.text)).click()
    await check(page).click()
    await expect(page.locator('.verdict')).toHaveText('Not quite. The answer is:')
    await expect(page.locator('.feedback .slip')).toHaveCount(2)
    await expect(next(page)).toBeInViewport({ ratio: 1 })
    await look(page, 'a missed question')
    expect(errors).toEqual([])
  })
})

test.describe('without the sentences’ file', () => {
  // The page's own requests, with no service worker to answer them from its cache.
  test.use({ viewport: { width: 320, height: 568 }, serviceWorkers: 'block' })

  test('a session says so and can be tried again', async ({ page }) => {
    await start(page)
    const file = /\/assets\/frames-[^/]*\.js$/
    await page.route(file, (r) => r.abort())
    await page.getByRole('button', { name: 'Begin' }).click()
    await expect(headingOf(page)).toHaveText('Part of the app didn’t load')
    await look(page, 'a session that didn’t load')
    await page.unroute(file)
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible()
    await toEnglish(page, 'English check')
    await expect(headingOf(page)).toHaveText('A short English check')
  })
})
