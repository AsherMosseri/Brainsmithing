import { expect, test, type Page } from '@playwright/test'
import { OIDO } from '../src/gen/listening/es/index.ts'
import { ORECCHIO } from '../src/gen/listening/it/index.ts'
import type { Bank, Problem } from '../src/gen/listening/kit.ts'
import type { Sitting } from '../src/subjects/listening/course.ts'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, planOf, scan, unfold } from './helpers'

// Spanish by ear and Italian by ear, with a made-up voice that remembers what it
// was asked to say and how fast: a lesson by the keyboard alone, a wrong answer
// and what's marked in it, what's on the page before and after, a talk, leaving
// with nothing counted, a voice that makes no sound, and a device with none.
// What counts as heard is for the unit tests.

const verdict = (page: Page) => page.locator('.verdict')
const check = (page: Page) => page.getByRole('button', { name: /^Check(\s*Enter)?$/ })
const next = (page: Page) => page.getByRole('button', { name: /^(Next|Finish)(\s*Enter)?$/ })
const hear = (page: Page) => page.getByRole('button', { name: /^Hear it(\s*Enter)?$/ })
const again = (page: Page) => page.getByRole('button', { name: /^Hear it again/ })
const EARS = [{ screen: 'spanish-by-ear', name: 'Spanish by ear', bank: OIDO, lang: 'es' }, { screen: 'italian-by-ear', name: 'Italian by ear', bank: ORECCHIO, lang: 'it' }] as const
type Ear = { screen: string; name: string; bank: Bank; lang: string }

type How = 'speaks' | 'silent' | 'none'
interface Told { text: string; rate: number; lang: string }
/** `silent` has voices, and every one of them fails. */
const speech = (page: Page, how: How) => page.addInitScript((how) => {
  const w = window as unknown as { said: Told[]; how: How }
  w.said = []; w.how = how
  class Utterance { text: string; rate = 1; lang = ''; voice?: unknown; onstart?: () => void; onend?: () => void; onerror?: (e: { error: string }) => void; constructor(text: string) { this.text = text } }
  const voices = [['Test en', 'en-US'], ['Test es', 'es-MX'], ['Test it', 'it-IT']].map(([name, lang]) => ({ name, lang, localService: true, default: lang === 'en-US' }))
  const synth = {
    getVoices: () => (w.how === 'none' ? [voices[0]] : voices),
    speak: (u: Utterance) => { w.said.push({ text: u.text, rate: u.rate, lang: u.lang }); void Promise.resolve().then(() => { if (w.how === 'silent') u.onerror?.({ error: 'synthesis-failed' }); else { u.onstart?.(); u.onend?.() } }) },
    speaking: false, pending: false, cancel: () => undefined, addEventListener: () => undefined, removeEventListener: () => undefined,
  }
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance, configurable: true })
}, how)
const said = (page: Page) => page.evaluate(() => (window as unknown as { said: Told[] }).said)

const sittingOf = (page: Page, x: Ear): Promise<Sitting> => page.evaluate((key) => (Object.values(JSON.parse(localStorage.getItem(key)!) as Record<string, { s: unknown }>)[0].s), `${x.screen}.sittings`) as Promise<Sitting>
/** The question on screen, made again from what's kept. */
async function questionOf(page: Page, x: Ear): Promise<Problem> {
  const s = await sittingOf(page, x), a = s.asks[s.at], p = x.bank.problem(a.skill, a.kind, a.seed)
  await expect(headingOf(page)).toHaveText(p.ask)
  return p
}
const right = (p: Problem) => p.options.findIndex((o) => o.right)
async function answer(page: Page, p: Problem, how: 'right' | 'wrong' = 'right') {
  if (p.options.length) await page.locator('.hr-options button').nth(how === 'right' ? right(p) : p.options.findIndex((o) => !o.right)).click()
  else await page.locator('.jv-blank').fill(how === 'right' ? p.key : 'zzz qqq')
}
async function open(page: Page, x: Ear) {
  await page.goto(`/${x.screen}`)
  await expect(headingOf(page)).toHaveText(x.name)
}
async function begin(page: Page, x: Ear, title = x.bank.skills[0].title) {
  await open(page, x)
  await unfold(page)
  await page.getByRole('button', { name: new RegExp(`^${title.replace(/[?.]/g, '\\$&')}`) }).first().click()
  await expect(headingOf(page)).toHaveText(title)
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  await expect(hear(page)).toBeVisible()
}

test('there from the first day, and not after bedtime, by address either', async ({ page }) => {
  await speech(page, 'speaks')
  for (const x of EARS) {
    await page.goto(`/${x.screen}`)
    await expect(headingOf(page)).toHaveText(x.name)
  }
  await afterASession(page, MONDAY(22, 30), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  for (const x of EARS) {
    await page.goto(`/${x.screen}`)
    await expect(page.locator('.plan-line')).toBeVisible()
    await expect(page).toHaveURL(/\/$/)
  }
})

for (const x of EARS) test(`${x.name}: a whole lesson by the keyboard alone`, async ({ page }) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await speech(page, 'speaks')
  await afterASession(page, MONDAY(17))
  const plan = await planOf(page).textContent()
  await begin(page, x)
  // Nothing plays by itself.
  expect(await said(page)).toEqual([])
  const many = (await sittingOf(page, x)).asks.length
  for (let i = 0; i < many; i++) {
    const p = await questionOf(page, x), before = (await said(page)).length
    await expect(page.locator('.count')).toHaveText(`${i + 1} of ${many}`)
    await expect(check(page)).toBeDisabled()
    await page.keyboard.press('Enter')
    await expect(again(page)).toBeVisible()
    const told = (await said(page)).slice(before)
    expect(told.map((t) => t.text)).toEqual(p.say.map((s) => s.replaceAll('’', "'")))
    expect(new Set(told.map((t) => `${t.lang} ${t.rate}`))).toEqual(new Set([`${x.lang === 'es' ? 'es-MX' : 'it-IT'} 1`]))
    // A letter goes to the box and a number picks, wherever focus is.
    await page.keyboard.type(p.options.length ? String(right(p) + 1) : p.key.replace(/^[¿¡]/, ''))
    await page.keyboard.press('Enter')
    await expect(verdict(page)).toHaveText('Right.')
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText('That’s the lesson done.')
  const mine = (await logOf(page)).filter((e) => e.skill?.startsWith('hear.'))
  expect(mine.filter((e) => e.k === 'at')).toHaveLength(many); expect(mine.filter((e) => e.k === 'at' && e.g !== null)).toHaveLength(1)
  await page.goto('/')
  await expect(planOf(page)).toHaveText(plan!)
  expect(errors).toEqual([])
})

test('the words are nowhere on the page until it’s answered, and then they’re there with what differed', async ({ page }) => {
  test.setTimeout(120_000)
  await speech(page, 'speaks')
  await afterASession(page, MONDAY(17))
  const x = EARS[0]
  await begin(page, x, 'Lo vi, le di')
  const many = (await sittingOf(page, x)).asks.length
  for (let i = 0; i < many; i++) {
    const p = await questionOf(page, x), line = page.getByText(p.say[0], { exact: true })
    await hear(page).click()
    if (p.kind !== 'which') { await expect(line).toHaveCount(0); expect(await page.locator('main').evaluate((e, say) => e.outerHTML.includes(say), p.say[0])).toBe(false) }
    await page.getByRole('button', { name: /^Slower/ }).click()
    expect((await said(page)).at(-1)).toMatchObject({ text: p.say[0], rate: 0.7 })
    await answer(page, p, 'wrong')
    await check(page).click()
    if (!p.options.length) {
      await expect(verdict(page)).toHaveText('Not yet.')
      await expect(page.locator('del.hr-off').first()).toBeVisible()
      await expect(page.locator('ins')).toHaveCount(0)
      await page.getByRole('button', { name: 'Show me' }).click()
    } else await expect(verdict(page)).toHaveText('Not quite.')
    if (p.kind === 'means' || p.kind === 'gap') await expect(page.locator('.feedback .hr-line').last()).toHaveText(p.say[0])
    else await expect(page.locator('.feedback')).toContainText(p.why.replaceAll('`', ''))
    const before = (await said(page)).length
    await page.locator('.feedback').getByRole('button', { name: 'Hear it again' }).click()
    expect((await said(page)).length).toBe(before + 1)
    await next(page).click()
  }
})

test('a talk is asked about from its point to its details, and its words show after the last', async ({ page }) => {
  await speech(page, 'speaks')
  await afterASession(page, MONDAY(17))
  const x = EARS[0]
  await begin(page, x, 'A story')
  for (let i = 0; i < 4; i++) {
    const p = await questionOf(page, x)
    await hear(page).click()
    await answer(page, p)
    await check(page).click()
    await expect(verdict(page)).toHaveText('Right.')
    if (i > 0) await expect(page.locator('.hr-talk')).toHaveCount(i === 3 ? 1 : 0)
    await next(page).click()
  }
})

test('“I can’t listen now” leaves with nothing counted, and the lesson is still there', async ({ page }) => {
  await speech(page, 'speaks')
  await afterASession(page, MONDAY(17))
  const x = EARS[1]
  await begin(page, x)
  await page.getByRole('button', { name: 'I can’t listen now' }).click()
  await expect(headingOf(page)).toHaveText(x.name)
  expect((await logOf(page)).filter((e) => e.k === 'at' && e.skill?.startsWith('hear.'))).toEqual([])
  await page.getByRole('button', { name: 'Go on with the lesson' }).click()
  await expect(hear(page)).toBeVisible()
})

test('a voice that makes no sound: it says so, asks nothing, and works once it does', async ({ page }) => {
  await speech(page, 'silent')
  await afterASession(page, MONDAY(17))
  const x = EARS[0]
  await begin(page, x)
  await hear(page).click()
  await expect(page.getByText('The voice on this device didn’t make a sound. Nothing is counted.')).toBeVisible()
  await expect(page.locator('.hr-options, .jv-blank')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Show me' })).toHaveCount(0)
  await expect(check(page)).toBeDisabled()
  await scan(page, 'no sound')
  await page.evaluate(() => { (window as unknown as { how: How }).how = 'speaks' })
  await page.getByRole('button', { name: 'Try it again' }).click()
  await expect(again(page)).toBeVisible()
  await expect(page.locator('.hr-options, .jv-blank')).toHaveCount(1)
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a phone, dark', viewport: { width: 375, height: 667 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })
  const look = async (page: Page, where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }

  test('with no voice there’s no lesson to open: how to add one, and what to read instead', async ({ page }) => {
    await speech(page, 'none')
    await afterASession(page, MONDAY(17))
    for (const x of EARS) {
      await open(page, x)
      await expect(page.getByText(/^This device has no (Spanish|Italian) voice/)).toBeVisible()
      await expect(page.getByRole('button', { name: /Open the lesson|Start the problems/ })).toHaveCount(0)
      await page.getByText('On an iPhone or iPad').click()
      await expect(page.getByText(/^Tap Voices/)).toBeVisible()
      await look(page, `${x.name}: no voice`)
      await page.getByRole('button', { name: 'Look again' }).click()
      await expect(page.getByText(/^Still no/)).toBeVisible()
    }
    await page.getByRole('button', { name: 'Italian', exact: true }).click()
    await expect(headingOf(page)).toHaveText('Italian')
    await open(page, EARS[0])
    await page.evaluate(() => { (window as unknown as { how: How }).how = 'speaks' })
    await page.getByRole('button', { name: 'Look again' }).click()
    await expect(page.getByRole('button', { name: 'Open the lesson' })).toBeVisible()
  })

  for (const x of EARS) test(`${x.name}: every kind of question fits and passes axe, before and after`, async ({ page }) => {
    test.setTimeout(240_000)
    await speech(page, 'speaks')
    await afterASession(page, MONDAY(17))
    await open(page, x)
    await look(page, x.name)
    const seen = new Set<string>(), talk = x.bank.skills.find((s) => s.talks.length)!
    for (const title of [x.bank.skills[0].title, talk.title]) {
      await begin(page, x, title)
      const many = (await sittingOf(page, x)).asks.length
      for (let i = 0; i < many; i++) {
        const p = await questionOf(page, x), first = !seen.has(p.kind)
        seen.add(p.kind)
        if (first) await look(page, `a ${p.kind} question`)
        await hear(page).click()
        await expect(check(page)).toBeInViewport({ ratio: 1 })
        if (first) await look(page, `a ${p.kind} question, heard`)
        await answer(page, p, first ? 'wrong' : 'right')
        await check(page).click()
        if (first && !p.options.length) { await look(page, `a ${p.kind} question, missed once`); await check(page).click(); await page.getByRole('button', { name: 'Show me' }).click() }
        if (first) await look(page, `a ${p.kind} question, answered`)
        await next(page).click()
        if (seen.size >= (title === talk.title ? 7 : 4) && i >= 4) break
      }
      await page.evaluate((key) => localStorage.removeItem(key), `${x.screen}.sittings`)
    }
    expect(seen.size).toBe(7)
  })
})
