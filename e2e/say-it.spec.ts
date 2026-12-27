import { expect, test, type Page } from '@playwright/test'
import { DILO } from '../src/gen/sayit/es.ts'
import { DICO } from '../src/gen/sayit/it.ts'
import { button, look, RECORD } from './aloud'
import { afterASession, logOf, MONDAY } from './after-session'
import { headingOf } from './helpers'
import { openSayIt, said, settle, speech, tap } from './say-it'

// "Say it" with a made-up voice and no microphone: a sitting by the keyboard
// alone, an errand, a missed line, a device with no voice, one whose voice makes
// no sound, and every screen at each size. Real takes are in say-it-mic.spec.ts.

/** Takes recording away, or says no when it's asked for. */
const mic = (page: Page, how: 'none' | 'no') => page.addInitScript((how) => {
  if (how === 'none') { Object.defineProperty(window, 'MediaRecorder', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true }); return }
  if (!('MediaRecorder' in window)) Object.defineProperty(window, 'MediaRecorder', { value: class { /* there, and never reached */ }, configurable: true })
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new DOMException('no', 'NotAllowedError')) }, configurable: true })
}, how)
const kind = (page: Page, name: string) => page.locator('.jv-list').getByRole('button', { name: new RegExp(`^${name}`) })
const SAID = 'I’ve said it, no recording'

for (const [language, bank] of [['Spanish', DILO], ['Italian', DICO]] as const) test(`${language}: a sitting of six by the keyboard alone, in a browser that doesn’t record`, async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await speech(page, 'speaks'); await mic(page, 'none')
  await openSayIt(page, language)
  await expect(page.getByText('You’re the judge.')).toHaveCount(1)
  await kind(page, 'Say it back').focus()
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).toHaveText('Hear it, then say it.')
  await expect(headingOf(page)).toBeFocused()
  // Nothing plays by itself.
  expect(await said(page)).toEqual([])
  for (let i = 0; i < 6; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 6`)
    await expect(page.locator('.hr-line')).toHaveCount(0)
    await page.keyboard.press('Enter')
    await expect(button(page, /^Hear it again/)).toBeVisible()
    await page.keyboard.press('s')
    await expect.poll(async () => (await said(page)).length).toBe(2 * i + 2)
    const [a, b] = (await said(page)).slice(-2)
    expect(bank.of.back.map((x) => x.turns[0].models[0].say.replaceAll('’', "'"))).toContain(a.text)
    expect(b).toMatchObject({ text: a.text, rate: 0.7, lang: a.lang }); expect(a.rate).toBe(1)
    await page.keyboard.press('Enter')
    await expect(headingOf(page)).toHaveText('Now compare.')
    await expect(headingOf(page)).toBeFocused()
    await expect(page.getByText('One thing to listen for')).toBeVisible()
    await page.keyboard.press(i === 2 ? '3' : '1')
  }
  await expect(headingOf(page)).toHaveText('That’s the sitting done.')
  await expect(page.getByText('The one you missed comes back another day.')).toBeVisible()
  const mine = (await logOf(page)).filter((e) => e.skill?.startsWith('sayit.')) as unknown as { k: string; mark: string }[]
  expect(mine).toHaveLength(6); expect(mine.map((e) => e.mark).sort()).toEqual(['placed', 'placed', 'placed', 'placed', 'placed', 'setback']); expect(new Set(mine.map((e) => e.k))).toEqual(new Set(['mk']))
  expect(errors).toEqual([])
})

test('an errand: what they say, words to use when asked, and a way to say it after each turn', async ({ page }) => {
  await speech(page, 'speaks'); await mic(page, 'no')
  await openSayIt(page, 'Spanish')
  await tap(kind(page, 'Get what you need'))
  for (const goal of DILO.of.goal.slice(0, 2)) {
    await expect(page.getByText(goal.scene)).toBeVisible()
    for (const [i, turn] of goal.turns.entries()) {
      await expect(headingOf(page)).toHaveText(turn.ask)
      await tap(button(page, /^Hear it/))
      expect((await said(page)).at(-1)!.text).toBe(turn.them!.say)
      await expect(page.getByText(turn.them!.say)).toHaveCount(0)
      await tap(button(page, 'Show the words'))
      await expect(page.getByText(turn.them!.say)).toBeVisible()
      await tap(button(page, 'Words to use'))
      await expect(page.getByText(turn.hint[0], { exact: true })).toBeVisible()
      if (!i) { await tap(button(page, RECORD)); await expect(page.getByRole('alert')).toContainText('The microphone is off for this page.') }
      await tap(button(page, SAID))
      await expect(page.locator('.hr-examples .hr-line')).toHaveText([turn.models[0].say])
      if (turn.reply) await expect(page.getByText(turn.reply.say)).toBeVisible()
      await tap(button(page, i === goal.turns.length - 1 ? /^Close/ : /^Go on/))
    }
  }
  await expect(headingOf(page)).toHaveText('That’s the sitting done.')
  await expect(page.getByText('missed')).toHaveCount(0)
})

test('can’t talk now: the listening page, from the page and from the middle of a sitting', async ({ page }) => {
  await speech(page, 'speaks'); await mic(page, 'no')
  await openSayIt(page, 'Italian')
  await tap(button(page, 'I can’t talk now'))
  await expect(headingOf(page)).toHaveText('Italian by ear')
  await page.goBack()
  await tap(kind(page, 'Answer it'))
  await tap(button(page, 'I can’t talk now'))
  await expect(headingOf(page)).toHaveText('Italian by ear')
  expect((await logOf(page)).filter((e) => e.skill?.startsWith('sayit.'))).toEqual([])
})

test('with no voice it’s all there to read, and says so in one line', async ({ page }) => {
  await speech(page, 'none'); await mic(page, 'no')
  await openSayIt(page, 'Spanish')
  // Some browsers list their voices late, so it waits a moment before it says there's none.
  await page.clock.runFor(2000)
  const fold = page.locator('details.hr-voice')
  await expect(fold.locator('summary').first()).toContainText('This device has no Spanish voice, so the lines are here to read.')
  await fold.locator('summary').first().click()
  await expect(page.getByText('On an iPhone or iPad')).toBeVisible()
  await tap(kind(page, 'Say it back'))
  await page.clock.runFor(2000)
  await expect(headingOf(page)).toHaveText('Read it, then say it.')
  await expect(page.locator('.hr-line')).toBeVisible()
  await expect(button(page, /^Hear it/)).toHaveCount(0)
  await tap(button(page, SAID))
  await expect(button(page, /^Hear it/)).toHaveCount(0)
})

test('a voice that makes no sound shows the words, and can be asked again', async ({ page }) => {
  await speech(page, 'silent'); await mic(page, 'no')
  await openSayIt(page, 'Spanish')
  await tap(kind(page, 'Say it back'))
  await tap(button(page, /^Hear it/))
  await expect(page.getByText('didn’t make a sound')).toBeVisible()
  await expect(page.locator('.hr-line')).toBeVisible()
  await expect(button(page, /^Hear it again/)).toBeVisible()
  // The next line gets a try of its own, with its words hidden.
  await tap(button(page, SAID))
  await tap(button(page, /^Close/))
  await expect(page.locator('.count')).toHaveText('2 of 6')
  await expect(page.getByText('didn’t make a sound')).toHaveCount(0)
  await expect(page.locator('.hr-line')).toHaveCount(0)
})

test('a double tap is one: on Back it stops at the page, and on a button that goes it leaves the next one alone', async ({ page }) => {
  await speech(page, 'speaks'); await mic(page, 'no')
  await openSayIt(page, 'Spanish')
  await tap(kind(page, 'Get what you need'))
  await settle(page)
  await button(page, 'Show the words').dblclick()
  await settle(page)
  await expect(page.locator('.hr-line')).toBeVisible()
  await expect(button(page, 'Words to use')).toBeVisible()
  await button(page, /^Back/).dblclick()
  await settle(page)
  await expect(headingOf(page)).toHaveText('Say it in Spanish')
  await expect(headingOf(page)).toBeFocused()
})

test('not after bedtime, by address either', async ({ page }) => {
  await speech(page, 'speaks')
  await afterASession(page, MONDAY(22, 30), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  for (const path of ['/say-spanish', '/say-italian']) { await page.goto(path); await expect(page.locator('.plan-line')).toBeVisible(); await expect(page).toHaveURL(/\/$/) }
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })

  test('every screen fits, passes axe, and has buttons big enough to press', async ({ page }) => {
    test.setTimeout(180_000)
    await speech(page, 'speaks'); await mic(page, 'no')
    await openSayIt(page, 'Spanish')
    await look(page, 'Say it')
    for (const name of ['Say it back', 'Answer it', 'Get what you need']) {
      await tap(kind(page, name))
      await expect(button(page, RECORD)).toBeInViewport({ ratio: 1 })
      await look(page, name)
      await tap(button(page, /^Hear it/))
      await tap(button(page, 'Show the words'))
      const hint = button(page, 'Words to use')
      if (await hint.count()) await tap(hint)
      await tap(button(page, RECORD))
      await expect(page.getByRole('alert')).toBeVisible()
      await look(page, `${name}, with everything shown, told no`)
      await tap(button(page, SAID))
      await look(page, `${name}, after`)
      await tap(button(page, /^Back/))
    }
    await tap(kind(page, 'Say it back'))
    for (let i = 0; i < 6; i++) { await tap(button(page, SAID)); await expect(button(page, /^Missed/)).toBeInViewport({ ratio: 1 }); await tap(button(page, /^Missed/)) }
    await expect(headingOf(page)).toHaveText('That’s the sitting done.')
    await look(page, 'the end')
  })

  test('with the text twice the size, nothing runs off the side', async ({ page }) => {
    test.setTimeout(120_000)
    await speech(page, 'speaks'); await mic(page, 'no')
    await openSayIt(page, 'Italian')
    await page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 36px !important }' })
    await look(page, 'Say it, large')
    await tap(kind(page, 'Get what you need'))
    await look(page, 'an errand, large')
    await tap(button(page, SAID))
    await look(page, 'after a turn, large')
    await tap(button(page, /^Go on/))
    await tap(button(page, /^Back/))
    await tap(kind(page, 'Say it back'))
    await tap(button(page, SAID))
    await look(page, 'how it went, large')
    // Each word is inside its own button.
    expect(await page.locator('.sy-rate button').evaluateAll((bs) => bs.filter((b) => b.scrollWidth > b.clientWidth).map((b) => b.textContent))).toEqual([])
  })
})
