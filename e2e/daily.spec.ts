import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { blockOf, enter, enterRight, headingOf, keptFor, pressAll as type, promptOf, scan } from './helpers'

// Spelling and trivia in a session, and trivia, riddles and spelling from the
// games list, on a controlled clock. Speech is a stand-in that remembers what
// it was asked to say, so nothing here depends on the machine having a voice;
// one test has none at all.

const skills = (file: string) => (JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8')) as { skills: { id: string; strand: string; cluster?: string }[] }).skills
const MATH = skills('../src/gen/math/skills.gen.json'), ENGLISH = skills('../src/gen/english/skills.gen.json')
/** The first family's idea and its first two words. */
const FAMILY = 'Doubling before an ending', FIRST = 'beginning', SECOND = 'occurred'

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'iPad', viewport: { width: 820, height: 1180 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)
const placed = (ids: string[]) => ids.map((skill) => ({ k: 'mk', skill, mark: 'placed' }))

/** Another device's backup: every trick, math skill and English skill known, FTC, words and reading off, so the session is a warm-up, spelling and a fact. */
function backup(more: Record<string, unknown>[] = []): Buffer {
  const events = [
    ...['ftc', 'words', 'reading', 'writing'].map((key) => ({ k: 'st', key, val: false })),
    ...placed(TECHNIQUES.map((t) => t.id)),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    ...placed([...new Set(MATH.map((s) => `ma.${s.strand}`)), ...MATH.map((s) => s.id)]),
    ...placed([...new Set(ENGLISH.map((s) => `en.${s.cluster}`)), ...ENGLISH.map((s) => s.id)]),
    ...more,
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/** A voice that says nothing and remembers it: each part starts and ends at once. `null` for a browser with no voice. */
const speech = (page: Page, voice: 'on the device' | null) => page.addInitScript((on) => {
  const w = window as unknown as { said: string[] }
  w.said = []
  class Utterance { text: string; onstart?: () => void; onend?: () => void; constructor(text: string) { this.text = text } }
  const synth = {
    getVoices: () => (on ? [{ name: 'Test', lang: 'en-US', localService: true, default: true }] : []),
    speak: (u: Utterance) => { w.said.push(u.text); void Promise.resolve().then(() => { u.onstart?.(); u.onend?.() }) },
    speaking: false, pending: false, cancel: () => undefined, addEventListener: () => undefined, removeEventListener: () => undefined,
  }
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance, configurable: true })
}, voice !== null)
const said = (page: Page) => page.evaluate(() => (window as unknown as { said: string[] }).said)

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
const next = (page: Page) => page.getByRole('button', { name: /^(Next|Finish)/ })
const check = (page: Page) => page.getByRole('button', { name: /^Check/ })
const hear = (page: Page) => page.getByRole('button', { name: /^Hear/ })
const choices = (page: Page) => page.getByRole('group', { name: 'Your answer' }).getByRole('button')

async function goOn(page: Page) {
  await page.keyboard.press('Enter')
  await expect(next(page)).toHaveCount(0)
}
/** Answers right, and goes on past every other screen, until a block with this name. */
async function goTo(page: Page, name: string) {
  for (let i = 0; ; i++) {
    if (i > 90) throw new Error(`${name} never came`)
    await expect(blockOf(page)).toBeVisible()
    if ((await blockOf(page).textContent()) === name) return
    const before = (await headingOf(page).textContent()) ?? ''
    if (await check(page).count()) {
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
/** Nothing scrolls sideways, every button is big enough, and axe finds nothing. */
async function look(page: Page, where: string) {
  await fits(page, where)
  await targets(page, where)
  await scan(page, where)
}

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

  test('a turn at spelling: the idea, a word heard, one missed, one misheard, and then the fact at the close', async ({ page }) => {
    test.setTimeout(240_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await speech(page, 'on the device')
    await start(page)
    await expect(page.locator('.plan-line')).toContainText('some spelling, then a quick fact.')
    await begin(page)
    await goTo(page, 'Spelling')

    await expect(headingOf(page)).toHaveText(FAMILY)
    await expect(headingOf(page)).toBeFocused()
    await look(page, 'a spelling pattern')
    await page.getByRole('button', { name: /^Try a few/ }).click()

    // The question has focus, so a phone's keyboard stays down; the sentence and the meaning are there to read; nothing speaks by itself.
    await expect(page.locator('h1.prompt')).toBeFocused()
    await expect(page.locator('h1.prompt .blank')).toHaveCount(1)
    await expect(page.locator('h1.prompt .ask')).toHaveText(/^Spell the missing word\. It means “/)
    expect(await said(page)).toEqual([])
    for (const [k, v] of Object.entries({ autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'go' })) await expect(box(page)).toHaveAttribute(k, v)
    await expect(check(page)).toBeDisabled()
    await expect(check(page)).toBeInViewport({ ratio: 1 })
    await look(page, 'a spelling word')

    // Heard with the button, and again with Space: the word, its sentence, the word.
    await hear(page).click()
    await expect.poll(() => said(page)).toHaveLength(3)
    const parts = await said(page)
    expect([parts[0], parts[2]]).toEqual([FIRST, FIRST])
    expect(parts[1]).toContain(FIRST)
    await expect(hear(page)).toHaveAccessibleName('Hear it again')
    await page.locator('h1.prompt').focus()
    await page.keyboard.press('Space')
    await expect.poll(() => said(page)).toHaveLength(6)

    // Typed with nothing tapped: the letters land in the box.
    await type(page, FIRST)
    await expect(box(page)).toHaveValue(FIRST)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveText('Right.')
    await expect(page.locator('h1.prompt .filled')).toHaveText(FIRST)
    await expect(hear(page)).toHaveCount(0)
    await expect(next(page)).toBeFocused()
    await goOn(page)

    // Another word altogether isn't counted; a wrong letter is, and the idea comes with the answer.
    await box(page).fill('elephant')
    await box(page).press('Enter')
    await expect(page.getByText('so it isn’t counted')).toBeVisible()
    await expect(page.locator('.verdict')).toHaveCount(0)
    await expect(box(page)).toBeFocused()
    await box(page).fill('ocurred')
    await box(page).press('Enter')
    await expect(page.locator('.verdict')).toHaveText(`Not quite. It’s “${SECOND}”.`)
    await expect(page.locator('.yours')).toHaveText('You wrote “ocurred”.')
    await expect(page.locator('.feedback .slip')).toHaveCount(1)
    await expect(page.getByText('It comes back later in this session.')).toBeVisible()
    await expect(next(page)).toBeInViewport({ ratio: 1 })
    await look(page, 'a missed spelling')
    await goOn(page)

    // Not able to listen just now: the first letter instead, and the button back when asked for.
    await page.getByRole('button', { name: 'I can’t listen now' }).click()
    await expect(hear(page)).toHaveCount(0)
    await expect(page.getByText(/^It starts with “\w” and has \d+ letters\.$/)).toBeFocused()
    await look(page, 'a spelling word with no sound')
    await page.getByRole('button', { name: 'Listen after all' }).click()
    await expect(hear(page)).toBeFocused()
    expect(await said(page)).toHaveLength(6)

    await goTo(page, 'One quick fact')
    await expect(page.locator('h1.prompt')).toBeFocused()
    await look(page, 'the fact')
    const kept = (await keptFor(page))!, fact = await promptOf(page)
    // Closed on it: a reload comes back to the same one, its choices where they were.
    await page.reload()
    await expect.poll(() => promptOf(page)).toBe(fact)
    expect((await keptFor(page))!.options).toEqual(kept.options)
    await enter(page, kept.options!.find((o) => o !== kept.text)!, kept)
    await expect(check(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveText('Not quite. The answer is:')
    await expect(page.locator('.chosen')).toHaveText(kept.text!)
    await expect(page.locator('.feedback .slip')).toHaveCount(1)
    await expect(page.getByText('It’s asked once more in a few days')).toBeVisible()
    await expect(page.getByRole('button', { name: 'I was right' })).toHaveCount(0)
    await expect(next(page)).toBeInViewport({ ratio: 1 })
    await look(page, 'a missed fact')
    await goOn(page)
    await expect(headingOf(page)).toHaveText('Done for today.')

    // The missed word has a card, and the fact doesn't.
    const log = await logOf(page)
    expect(log.filter((e) => e.k === 'rv' && e.skill === 'tr.facts').map((e) => e.g)).toEqual([null])
    expect(log.filter((e) => e.k === 'rv' && e.skill === 'sp.words' && e.g === 1)).toHaveLength(1)

    await page.getByRole('button', { name: 'Back to today' }).click()
    await page.getByRole('link', { name: 'Stats' }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'Spelling' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Trivia and riddles' })).toBeVisible()
    await look(page, 'Stats with spelling')

    // Each has its own switch.
    await page.getByRole('link', { name: 'Settings' }).click()
    for (const name of [/^Spelling/, /^Trivia/]) {
      const it = page.getByRole('checkbox', { name })
      await expect(it).toBeChecked()
      await it.click()
      await expect(it).not.toBeChecked()
    }
    await look(page, 'Settings')
    await page.clock.setSystemTime(day(5))
    await page.getByRole('link', { name: 'Today' }).click()
    await page.reload()
    await expect(page.locator('.plan-line')).toBeVisible()
    await expect(page.getByText(/spelling|quick fact/)).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('trivia, riddles and spelling from the games list', async ({ page }) => {
    test.setTimeout(180_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await speech(page, 'on the device')
    await afterASession(page, MONDAY(17))
    const plan = await page.locator('.plan-line').textContent()
    await page.getByRole('button', { name: 'Games and puzzles' }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'Words and facts' })).toBeVisible()
    const open = async (name: string) => {
      await page.getByRole('button', { name, exact: true }).click()
      await expect(headingOf(page)).toHaveText(name)
      await look(page, `${name}, before it starts`)
      await page.keyboard.press('Enter')
      await expect(page.getByRole('button', { name: /^Stop/ })).toBeVisible()
    }

    // Six facts, picked by key: whatever comes first, right or not, the reason follows.
    await open('Trivia')
    for (let i = 1; i <= 6; i++) {
      await expect(page.locator('.count')).toHaveText(`${i} of 6`)
      await expect(headingOf(page)).toBeFocused()
      if (i === 1) await look(page, 'a trivia question')
      await page.keyboard.press('1')
      await expect(choices(page).first()).toHaveAttribute('aria-pressed', 'true')
      await expect(check(page)).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict')).toHaveText(/^(Right\.|Not quite\. The answer is:)$/)
      await expect(page.locator('.slip')).toHaveCount(1)
      await expect(choices(page).and(page.locator('.right'))).toHaveCount(1)
      if (i === 1) await look(page, 'a trivia answer')
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict')).toHaveCount(0)
    }
    await expect(headingOf(page)).toHaveText('That’s it for this one.')
    await look(page, 'the end of a set')
    const log = await logOf(page)
    expect(log.filter((e) => e.blk === 'game').map((e) => e.skill)).toEqual(Array(6).fill('bg-trivia.t'))
    await page.getByRole('button', { name: 'All games' }).click()

    // Five riddles: a hint, the answer, and how it went.
    await open('Riddles')
    for (let i = 1; i <= 5; i++) {
      await expect(page.locator('.count')).toHaveText(`${i} of 5`)
      await expect(headingOf(page)).toBeFocused()
      if (i === 1) {
        await look(page, 'a riddle')
        await page.keyboard.press('h')
        await expect(page.getByText(/^Hint: /)).toBeFocused()
      }
      await expect(page.getByRole('group', { name: 'How did it go?' })).toHaveCount(0)
      await page.keyboard.press('Enter')
      await expect(page.locator('.reveal')).toBeFocused()
      if (i === 1) await look(page, 'a riddle’s answer')
      await page.getByRole('button', { name: i === 2 ? /^Missed/ : /^Got it/ }).click()
      await expect(page.locator('.reveal')).toHaveCount(0)
    }
    await expect(page.getByText('You got 4 of 5.')).toBeVisible()
    await page.getByRole('button', { name: 'All games' }).click()

    // Spelling: the first word missed, asked again at the end.
    await open('Spelling')
    await expect(headingOf(page)).toHaveText(FAMILY)
    await page.keyboard.press('Enter')
    await expect(page.locator('h1.prompt')).toBeFocused()
    await look(page, 'a spelling word in a sitting')
    await page.getByRole('button', { name: 'I’m not sure' }).click()
    await expect(page.locator('.verdict')).toHaveText(`The word is “${FIRST}”.`)
    await expect(next(page)).toBeFocused()
    await look(page, 'a spelling word not known')
    await page.keyboard.press('Enter')
    for (let i = 2; i <= 9; i++) {
      await expect(page.locator('.count')).toHaveText(`${i} of 9`)
      await expect(next(page)).toHaveCount(0)
      const from = (await said(page)).length
      await hear(page).click()
      await expect.poll(async () => (await said(page)).length).toBe(from + 3)
      await type(page, (await said(page)).at(-1)!)
      await page.keyboard.press('Enter')
      await expect(page.locator('.verdict')).toHaveText('Right.')
      await page.keyboard.press('Enter')
    }
    await expect(headingOf(page)).toHaveText('That’s it for this one.')
    await expect(page.getByText('7 of 8 right the first time.')).toBeVisible()
    await page.getByRole('button', { name: 'Back to today' }).click()
    await expect(page.locator('.plan-line')).toBeVisible()
    // The plan for the day is the one it was: the missed word waits for tomorrow.
    await expect(page.locator('.plan-line')).toHaveText(plan!)
    expect(errors).toEqual([])
  })
})

test.describe('by touch', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true })

  test('with no voice on the device a spelling word can still be worked out, and the fact can wait for another day', async ({ page }) => {
    test.setTimeout(180_000)
    await speech(page, null)
    await start(page, [
      { k: 'mk', skill: `sp.${SECOND}`, mark: 'started' }, { k: 'mk', skill: 'sp', mark: 'dive' },
      { k: 'rv', card: `sp.${SECOND}`, item: `sp.${SECOND}`, skill: 'sp.words', b: 0, cv: 1, g: 1, ok: false, ms: 3000, resp: 'ocurred', blk: 'dive' },
    ])
    await expect(page.locator('.plan-line')).toContainText('1 spelling word to review')
    await begin(page)
    await goTo(page, 'Review')
    await expect(hear(page)).toHaveCount(0)
    await expect(page.getByText(`It starts with “o” and has ${SECOND.length} letters.`)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Listen after all' })).toHaveCount(0)
    await look(page, 'a spelling word on a device with no voice')
    await box(page).tap()
    await box(page).fill(SECOND)
    await check(page).tap()
    await expect(page.locator('.verdict')).toHaveText('Right.')
    await next(page).tap()
    await expect(next(page)).toHaveCount(0)
    await goTo(page, 'One quick fact')
    const fact = await promptOf(page), later = page.getByRole('button', { name: 'Not today' })
    expect((await later.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await later.tap()
    await expect(headingOf(page)).toHaveText('Done for today.')
    // It costs nothing: the same fact is there the next day.
    await page.clock.setSystemTime(day(2))
    await page.goto('/')
    await page.getByRole('button', { name: 'Begin' }).tap()
    await goTo(page, 'One quick fact')
    expect(await promptOf(page)).toBe(fact)
  })
})

test.describe('without a bank’s file', () => {
  // The page's own requests, with no service worker to answer them from its cache.
  test.use({ viewport: { width: 320, height: 568 }, serviceWorkers: 'block' })

  test('each set says so and can be tried again', async ({ page }) => {
    await afterASession(page, MONDAY(17))
    await page.route(/\/assets\/(facts|riddles|spellings)-[^/]*\.js$/, (r) => r.abort())
    await page.getByRole('button', { name: 'Games and puzzles' }).click()
    for (const name of ['Trivia', 'Riddles', 'Spelling']) {
      await page.getByRole('button', { name, exact: true }).click()
      await expect(headingOf(page)).toHaveText(name)
      await page.keyboard.press('Enter')
      await expect(headingOf(page)).toHaveText(`${name} didn’t load`)
      await page.getByRole('button', { name: 'All games' }).click()
      await expect(headingOf(page)).toHaveText('Games and puzzles')
    }
  })
})
