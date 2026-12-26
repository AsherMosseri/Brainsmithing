import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { blockOf, headingOf, pressAll, promptOf, scan } from './helpers'
import { MATH } from './math-map.ts'
import { padTaps } from './solve.ts'

// A day with one math lesson in it: a made-up backup has everything known but
// one skill, and that one missed in the check, so its lesson opens with the
// explanation and is all there is to do.


const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)

function backup(id: string): Buffer {
  const events = [
    ...['ftc', 'english', 'words', 'spelling', 'reading', 'writing', 'trivia'].map((key) => ({ k: 'st', key, val: false })),
    ...TECHNIQUES.map((t) => ({ k: 'mk', skill: t.id, mark: 'placed' })),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    { k: 'at', skill: id, gen: `${id}@1`, seed: 1, tier: 2, prompt: 'x', ans: 'x', resp: '2', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' },
    ...[...new Set(MATH.map((s) => `ma.${s.strand}`)), ...MATH.map((s) => s.id).filter((x) => x !== id)].map((skill) => ({ k: 'mk', skill, mark: 'placed' })),
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/**
 * The same questions on every run. What a lesson draws goes by the device's own name, picked
 * at random the first time it opens, so by luck a lesson may never ask the kind of question a
 * test is there to see: one circle lesson in five asks for no equation. Here the name is
 * w22222, one whose lessons ask for all of them. When a change to the problems takes one
 * away, a retry is another device, and shows as flaky every time: put a name that has it first.
 */
export async function sameDraws(page: Page) {
  const names = [2, 3, 8, 10], digit = names[test.info().retry % names.length]
  await page.addInitScript((n) => {
    const real = Crypto.prototype.getRandomValues
    // Only the name is asked for one number at a time (app/boot.ts).
    Crypto.prototype.getRandomValues = function <T extends ArrayBufferView | null>(this: Crypto, a: T): T {
      if (a instanceof Uint32Array && a.length === 1) { a[0] = n; return a }
      return real.call(this, a as never) as T
    } as Crypto['getRandomValues']
  }, Math.floor(((digit + 0.5) / 36) * 2 ** 32))
}

/** From a fresh device to the lesson's explanation. */
export async function toLesson(page: Page, id: string) {
  await page.clock.install({ time: day(1) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'brainsmithing-backup-2027-01-03.json.gz', mimeType: 'application/gzip', buffer: backup(id) })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await pressAll(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  await expect(blockOf(page)).toHaveText('Math lesson')
  await expect(headingOf(page)).toHaveText(MATH.find((s) => s.id === id)!.title)
}

export const lessonOver = async (page: Page) => (await page.getByRole('heading', { name: 'Math lesson done.' }).count()) > 0

/** Nothing scrolls sideways, and axe finds nothing. */
export async function look(page: Page, where: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${where} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
  await scan(page, where)
}

export const checkButton = (page: Page) => page.getByRole('button', { name: /^Check(\s*Enter)?$/ })

/** Gives an algebra answer with the pad's own keys, or with its button when it's in words. */
export async function tapAnswer(page: Page, answer: string) {
  const taps = padTaps(answer)
  if (!taps) await page.getByRole('button', { name: answer }).click()
  else for (const name of taps) await page.getByRole('group', { name: 'Algebra keypad' }).getByRole('button', { name, exact: true }).click()
}

/** On a phone the whole pad and Check are on screen, one above the other, and once a key is pressed the answer, and the whole picture if there is one, are above them, wherever the page was scrolled to. `fits` is false for the few that can't on the smallest phone, where a tall picture meets the tallest pads: there, most of the picture shows. With worked steps on the page the answer comes under them, and the picture isn't asked to show too. */
export async function docked(page: Page, phone: boolean, fits = true) {
  const pad = page.locator('.keypad')
  await expect(pad).toBeInViewport({ ratio: 1 })
  await expect(checkButton(page)).toBeInViewport({ ratio: 1 })
  const keys = (await pad.boundingBox())!, bar = (await page.locator('.actionbar').boundingBox())!
  expect(keys.y + keys.height, 'the pad ends where the action bar starts').toBeLessThanOrEqual(bar.y + 1)
  if (phone) await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await pad.getByRole('button', { name: '1', exact: true }).click()
  const answer = page.locator('.answer')
  await expect(answer).toBeInViewport({ ratio: 1 })
  const stepped = (await page.locator('.item ol.steps').count()) > 0
  const picture = page.locator('svg#picture'), line = (await answer.boundingBox())!, drawn = !stepped && (await picture.count()) ? (await picture.boundingBox())! : null, top = (await pad.boundingBox())!.y
  if (phone) expect(line.y + line.height, 'the answer is above the pad').toBeLessThanOrEqual(top)
  if (drawn && fits) expect(drawn.y, 'the whole picture shows with it').toBeGreaterThanOrEqual(0)
  else if (drawn) expect(drawn.y + drawn.height / 2, 'most of the picture shows with it').toBeGreaterThanOrEqual(0)
  await pad.getByRole('button', { name: 'Delete', exact: true }).click()
}

/** The text on every small graph is big enough to read, and each graph is inside its own card. */
export async function legible(page: Page) {
  const cards = await page.locator('.choices.graphs button').evaluateAll((all) => all.map((b) => {
    const box = b.getBoundingClientRect(), svg = b.querySelector('svg.diagram')!, at = svg.getBoundingClientRect(), scale = at.width / (svg as SVGSVGElement).viewBox.baseVal.width
    return { w: box.width, h: box.height, inside: at.left >= box.left && at.right <= box.right && at.bottom <= box.bottom, smallest: Math.min(...[...svg.querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')) * scale)), left: box.left, right: box.right, wide: window.innerWidth }
  }))
  expect(cards).toHaveLength(4)
  for (const c of cards) {
    expect(Math.min(c.w, c.h)).toBeGreaterThanOrEqual(44)
    expect(c.inside).toBe(true)
    expect(c.smallest).toBeGreaterThanOrEqual(12)
    expect(c.left).toBeGreaterThanOrEqual(0)
    expect(c.right).toBeLessThanOrEqual(c.wide)
  }
}

/** Checks what's entered, expects it right, and goes on. */
export async function checkRight(page: Page, prompt: string) {
  await checkButton(page).click()
  await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.locator('.verdict')).toHaveCount(0)
}

/** A lesson from its explanation to its end, one question at a time. */
export async function lesson(page: Page, skill: string, each: (prompt: string, n: number) => Promise<void>) {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await toLesson(page, skill)
  await look(page, 'the explanation')
  await page.getByRole('button', { name: /^Try one/ }).click()
  await expect(page.locator('h1.prompt')).toBeFocused()
  for (let i = 0; !(await lessonOver(page)); i++) {
    if (i > 16) throw new Error('the lesson never ended')
    await each(await promptOf(page), i)
  }
  expect(errors).toEqual([])
}

/** The picture is on screen, its labels are 14 px or more, and its lines take the text's color. */
export async function readable(page: Page) {
  const p = await page.locator('svg#picture').evaluate((el) => {
    const box = el.getBoundingClientRect(), scale = box.width / (el as unknown as SVGSVGElement).viewBox.baseVal.width
    return {
      left: box.left, right: box.right, wide: window.innerWidth, stroke: getComputedStyle(el.querySelector('.dg-main, .dg-thin')!).stroke, ink: getComputedStyle(document.body).color,
      smallest: Math.min(...[...el.querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')) * scale)),
    }
  })
  expect(p.left).toBeGreaterThanOrEqual(0)
  expect(p.right).toBeLessThanOrEqual(p.wide)
  expect(p.smallest).toBeGreaterThanOrEqual(13.99)
  expect(p.stroke).toBe(p.ink)
}
