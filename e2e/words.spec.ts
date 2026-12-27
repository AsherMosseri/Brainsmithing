import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { WORDS } from '../src/gen/words/bank/index.ts'
import { fits, targets } from './after-session'
import { ENGLISH } from './grammar'
import { blockOf, enterRight, headingOf, keptFor, planOf, pressAll as type, promptOf, scan, unfold } from './helpers'
import { MATH } from './math-map.ts'

// Words, on a controlled clock: a review typed with the device's keyboard (a
// near synonym, a typo, a word not remembered), the word of the day at the
// close with "I know this one" and "Not today", word parts, the list of words
// met, and what shows when the bank's own file doesn't load. A made-up backup
// has everything else known and one word met yesterday.

/** The bank's first four words, in the order they're met. */
const MET = 'mitigate', SECOND = 'corroborate', THIRD = 'tenuous', FOURTH = 'ambivalent'

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'iPad', viewport: { width: 820, height: 1180 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)
const placed = (ids: string[]) => ids.map((skill) => ({ k: 'mk', skill, mark: 'placed' }))

/** Another device's backup: every trick, math skill and English skill known, FTC off, one word met, plus `more`. */
function backup(more: Record<string, unknown>[] = []): Buffer {
  const events = [
    ...['ftc', 'spelling', 'reading', 'writing', 'trivia'].map((key) => ({ k: 'st', key, val: false })),
    ...placed(TECHNIQUES.map((t) => t.id)),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    ...placed([...new Set(MATH.map((s) => `ma.${s.strand}`)), ...MATH.map((s) => s.id)]),
    ...placed([...new Set(ENGLISH.map((s) => `en.${s.cluster}`)), ...ENGLISH.map((s) => s.id)]),
    { k: 'mk', skill: `vo.${MET}`, mark: 'started' },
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

/** Begin, and copy the five timing numbers. */
async function begin(page: Page) {
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await type(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
}

const box = (page: Page) => page.getByRole('textbox', { name: 'Your answer' })
const next = (page: Page) => page.getByRole('button', { name: /^Next/ })

/** Answers right, and goes on past every other screen, until `there`. Nothing on the way has a box to type in. */
async function goTo(page: Page, there: () => Promise<boolean>) {
  for (let i = 0; ; i++) {
    if (i > 90) throw new Error('it never came')
    await expect(blockOf(page)).toBeVisible()
    if (await there()) return
    const before = (await headingOf(page).textContent()) ?? ''
    if (await page.getByRole('button', { name: /^Check/ }).count()) {
      if (!(await box(page).count())) await expect(page.locator('input, textarea, [contenteditable]')).toHaveCount(0)
      expect(await enterRight(page), before).toBe(true)
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict'), before).toHaveText('Right.')
      await goOn(page)
    } else {
      await page.keyboard.press('Enter')
      await expect(headingOf(page)).not.toHaveText(before)
    }
  }
}
const isBlock = (page: Page, name: string) => async () => (await blockOf(page).textContent()) === name
/** On to the next screen, whatever it is. */
async function goOn(page: Page) {
  await page.keyboard.press('Enter')
  await expect(next(page)).toHaveCount(0)
}
/** Nothing scrolls sideways, every button is big enough, and axe finds nothing. */
async function look(page: Page, where: string) {
  await fits(page, where)
  await targets(page, where)
  await scan(page, where)
}

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

  test('a word’s review: a box that waits to be asked, a near synonym, a typo, then the word of the day', async ({ page }) => {
    test.setTimeout(240_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page)
    await expect(planOf(page)).toContainText('1 word to review')
    await expect(planOf(page).locator('li').last()).toHaveText('A new word')
    await begin(page)
    await goTo(page, async () => (await box(page).count()) > 0)

    // The question has focus, so a phone's keyboard stays down until the box is tapped.
    await expect(blockOf(page)).toHaveText('Review')
    await expect(page.locator('h1.prompt')).toBeFocused()
    await expect(page.locator('h1.prompt .ask')).toContainText('It starts with “m” and means “to make something')
    await expect(page.locator('.keypad')).toHaveCount(0)
    for (const [k, v] of Object.entries({ autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'go' })) await expect(box(page)).toHaveAttribute(k, v)
    expect((await box(page).boundingBox())!.height).toBeGreaterThanOrEqual(44)
    expect(await box(page).evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16)
    await expect(page.getByRole('button', { name: /^Check/ })).toBeDisabled()
    await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
    await look(page, 'a word to type')

    // Typed on a hardware keyboard with nothing tapped: the first letter lands in the box, and so do the rest.
    await type(page, 'reduce')
    await expect(box(page)).toHaveValue('reduce')
    await expect(box(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByText('That means nearly the same.')).toBeVisible()
    await expect(page.locator('.verdict')).toHaveCount(0)

    const right = (await keptFor(page))!.text!, slip = right.replace('mit', 'mitt')
    await box(page).fill(slip)
    await box(page).press('Enter')
    await expect(page.locator('.verdict')).toHaveText('Right.')
    await expect(page.getByText(`It’s spelled “${right}”.`)).toBeVisible()
    await expect(page.locator('h1.prompt .filled')).toHaveText(right)
    await expect(next(page)).toBeFocused()
    await expect(next(page)).toBeInViewport({ ratio: 1 })
    await look(page, 'a typo let through')
    await goOn(page)

    // The close: the word, whole, then one question.
    await goTo(page, isBlock(page, 'Word of the day'))
    await expect(headingOf(page)).toHaveText(SECOND)
    await expect(headingOf(page)).toBeFocused()
    await expect(page.getByText('Verb, said kuh-ROB-uh-rayt')).toBeVisible()
    await expect(page.getByText('Built from')).toBeVisible()
    await look(page, 'the word of the day')
    // Known already, twice at most in a day.
    await page.getByRole('button', { name: 'I know this one' }).click()
    await expect(headingOf(page)).toHaveText(THIRD)
    await page.getByRole('button', { name: 'I know this one' }).click()
    await expect(headingOf(page)).toHaveText(FOURTH)
    await expect(page.getByRole('button', { name: 'I know this one' })).toHaveCount(0)

    // Closed on it: a reload comes back to the same word.
    await page.reload()
    await expect(headingOf(page)).toHaveText(FOURTH)
    await page.getByRole('button', { name: /^One quick question/ }).click()
    await expect(page.locator('h1.prompt')).toBeVisible()
    await expect(page.getByRole('group', { name: 'Your answer' }).getByRole('button')).toHaveCount(4)
    await look(page, 'the quick question')
    const prompt = await promptOf(page)
    expect(await enterRight(page), prompt).toBe(true)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveText('Right.')
    await goOn(page)
    await expect(headingOf(page)).toHaveText('Done for today.')

    // Stats, and the list.
    await page.getByRole('button', { name: 'Back to today' }).click()
    await page.getByRole('link', { name: 'Stats' }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'Words' })).toBeVisible()
    await unfold(page)
    await look(page, 'Stats with words')
    await page.getByRole('button', { name: 'See your words' }).click()
    await expect(headingOf(page)).toHaveText('Your words')
    await expect(headingOf(page)).toBeFocused()
    await expect(page.locator('.words li')).toHaveCount(4)
    await look(page, 'the word list')
    await page.getByRole('searchbox', { name: 'Find a word' }).fill('ambi')
    await expect(page.locator('.words li')).toHaveCount(1)
    await expect(page.getByRole('status')).toHaveText('1 of 4 words')
    await page.getByRole('button', { name: new RegExp(`^${FOURTH}`) }).click()
    await expect(page.getByRole('button', { name: new RegExp(`^${FOURTH}`) })).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('Its next review is tomorrow.')).toBeVisible()
    await look(page, 'a word opened')
    // One passed over can be asked for after all.
    await page.getByRole('searchbox', { name: 'Find a word' }).fill(SECOND)
    await page.getByRole('button', { name: new RegExp(`^${SECOND}`) }).click()
    await page.getByRole('button', { name: 'Review it anyway' }).click()
    await expect(page.getByText('Its next review is tomorrow.')).toBeVisible()
    await page.getByRole('searchbox', { name: 'Find a word' }).fill('zzz')
    await expect(page.getByText('None of your words match that.')).toBeVisible()

    // Its own switch.
    await page.getByRole('link', { name: 'Settings' }).click()
    const words = page.getByRole('checkbox', { name: /^Word of the day/ })
    await expect(words).toBeChecked()
    await words.click()
    await expect(words).not.toBeChecked()
    await page.getByRole('link', { name: 'Today' }).click()
    await expect(page.locator('.plan-line')).toBeVisible()
    await expect(page.getByText(/new word/)).toHaveCount(0)
    expect(errors).toEqual([])
  })
})

for (const colorScheme of ['light', 'dark'] as const) test.describe(`the words added later, ${colorScheme}`, () => {
  test.use({ viewport: { width: 320, height: 568 }, colorScheme, hasTouch: true })

  test('come next for someone who has met all of the first 393', async ({ page }) => {
    test.setTimeout(180_000)
    // One met yesterday, and the other 392 known.
    await start(page, placed(WORDS.slice(1, 393).map((w) => w.id)))
    await begin(page)
    await goTo(page, isBlock(page, 'Word of the day'))
    await expect(headingOf(page)).toHaveText(WORDS[393].word)
    await expect(page.getByText(WORDS[393].means).first()).toBeVisible()
    await look(page, 'a word added later')
    await page.getByRole('button', { name: /^One quick question/ }).click()
    await expect(page.getByRole('group', { name: 'Your answer' }).getByRole('button')).toHaveCount(4)
    await look(page, 'its quick question')
    expect(await enterRight(page), await promptOf(page)).toBe(true)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveText('Right.')
    await goOn(page)
    await expect(headingOf(page)).toHaveText('Done for today.')
  })
})

test.describe('by touch', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true })

  test('a word not remembered comes back before the word of the day, which can wait for tomorrow', async ({ page }) => {
    test.setTimeout(180_000)
    await start(page)
    await begin(page)
    await goTo(page, async () => (await box(page).count()) > 0)
    const first = await promptOf(page)
    const forgot = page.getByRole('button', { name: 'I don’t remember it' })
    expect((await forgot.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await forgot.tap()
    await expect(page.locator('.verdict')).toContainText('The word is “')
    await expect(page.getByText('It comes back later in this session.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'I was right' })).toHaveCount(0)
    await look(page, 'a word not remembered')
    await next(page).tap()
    await expect(next(page)).toHaveCount(0)

    // It comes back in another sentence.
    await goTo(page, async () => (await box(page).count()) > 0)
    expect(await promptOf(page)).not.toBe(first)
    await box(page).tap()
    await box(page).fill((await keptFor(page))!.text!)
    await page.getByRole('button', { name: /^Check/ }).tap()
    await expect(page.locator('.verdict')).toHaveText('Right.')
    await next(page).tap()
    await expect(next(page)).toHaveCount(0)

    await goTo(page, isBlock(page, 'Word of the day'))
    await expect(headingOf(page)).toHaveText(SECOND)
    await page.getByRole('button', { name: 'Not today' }).tap()
    await expect(headingOf(page)).toHaveText('Done for today.')
    await page.getByRole('button', { name: 'Back to today' }).tap()
    // It costs nothing: the word is still there the next day.
    await page.clock.setSystemTime(day(2))
    await page.reload()
    await expect(planOf(page).locator('li').last()).toHaveText('A new word')
  })

  test('word parts: one explained at a time, then asked about', async ({ page }) => {
    test.setTimeout(180_000)
    await start(page, [{ k: 'mk', skill: 'en.g.b06', mark: 'started' }])
    await expect(planOf(page)).toContainText('Word parts')
    await begin(page)
    await goTo(page, isBlock(page, 'Word parts'))
    await expect(headingOf(page)).toHaveText('re-')
    await expect(headingOf(page)).toBeFocused()
    await expect(page.locator('.worked li').first()).toBeVisible()
    await look(page, 'a word part')
    await page.getByRole('button', { name: /^Try one/ }).tap()
    await expect(page.locator('h1.prompt')).toBeVisible()
    await expect(page.locator('h1.prompt .ask')).toHaveText(/\?$/)
    await look(page, 'a word-part question')
  })
})

test.describe('without the word bank’s file', () => {
  // The page's own requests, with no service worker to answer them from its cache.
  test.use({ viewport: { width: 320, height: 568 }, serviceWorkers: 'block' })

  test('a session says so and can be tried again, and so does the word list', async ({ page }) => {
    await start(page)
    const file = /\/assets\/bank-[^/]*\.js$/
    await page.route(file, (r) => r.abort())
    await page.getByRole('button', { name: 'Begin' }).click()
    await expect(headingOf(page)).toHaveText('Part of the app didn’t load')
    await page.goto('/words')
    await expect(page.getByText('The word list didn’t load.')).toBeVisible()
    await look(page, 'a word list that didn’t load')
    await page.unroute(file)
    await page.reload()
    await expect(page.locator('.words li')).toHaveCount(1)
    await expect(page.getByRole('button', { name: new RegExp(`^${MET}`) })).toBeVisible()
  })
})
