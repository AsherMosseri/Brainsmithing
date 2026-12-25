import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { picture, TALLEST } from '../src/diagram/draw.ts'
import { spotWords } from '../src/diagram/mark.ts'
import type { Grid } from '../src/diagram/types.ts'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { blockOf, headingOf, pictureOf, scan, solve } from './helpers'

// Pictures in a math lesson: points marked on a grid by touch, by mouse, with
// the arrow keys and with the arrow buttons, and a figure answered on the
// keypad. A made-up backup leaves one skill to learn, so its lesson is all
// there is to do.

const SKILLS = (JSON.parse(readFileSync(new URL('../src/gen/math/skills.gen.json', import.meta.url), 'utf8')) as { skills: { id: string; title: string; strand: string }[] }).skills

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light', hasTouch: true },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'phone, dark', viewport: { width: 390, height: 844 }, colorScheme: 'dark', hasTouch: true },
  { name: 'Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)

/** Every trick and every math skill known but one, which was missed in the check, so its lesson opens with the explanation. */
function backup(skill: string): Buffer {
  const events = [
    { k: 'st', key: 'ftc', val: false },
    { k: 'st', key: 'english', val: false },
    ...['words', 'spelling', 'reading', 'writing', 'trivia'].map((key) => ({ k: 'st', key, val: false })),
    ...TECHNIQUES.map((t) => ({ k: 'mk', skill: t.id, mark: 'placed' })),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    { k: 'at', skill, gen: `${skill}@1`, seed: 1, tier: 2, prompt: 'x', ans: '1', resp: '2', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' },
    ...[...new Set(SKILLS.map((s) => `ma.${s.strand}`)), ...SKILLS.map((s) => s.id).filter((id) => id !== skill)].map((id) => ({ k: 'mk', skill: id, mark: 'placed' })),
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/** On the lesson's first screen. */
async function toLesson(page: Page, skill: string) {
  await page.clock.install({ time: day(1) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'brainsmithing-backup-2027-01-03.json.gz', mimeType: 'application/gzip', buffer: backup(skill) })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await type(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  await expect(blockOf(page)).toHaveText('Math lesson')
  await expect(headingOf(page)).toHaveText(SKILLS.find((s) => s.id === skill)!.title)
}

const type = async (page: Page, keys: string) => { for (const ch of keys) await page.keyboard.press(ch) }
const promptOf = async (page: Page) => (await page.locator('.prompt').first().textContent()) ?? ''
const svg = (page: Page) => page.locator('svg#picture')
const arrow = (page: Page, name: 'Left' | 'Right' | 'Up' | 'Down') => page.getByRole('group', { name: 'Move the mark' }).getByRole('button', { name, exact: true })

/** Nothing scrolls sideways, and axe finds nothing. */
async function look(page: Page, where: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${where} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
  await scan(page, where)
}

/** The picture fits the width, its labels are at least 14 pixels on screen, and its lines take the text's color. */
async function readable(page: Page) {
  const p = await svg(page).evaluate((el) => {
    const box = el.getBoundingClientRect(), view = (el as unknown as SVGSVGElement).viewBox.baseVal, scale = box.width / view.width
    const line = el.querySelector('.dg-main')!
    return {
      left: box.left, right: box.right, wide: window.innerWidth,
      smallest: Math.min(...[...el.querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')) * scale)),
      stroke: getComputedStyle(line).stroke, ink: getComputedStyle(document.body).color,
    }
  })
  expect(p.left).toBeGreaterThanOrEqual(0)
  expect(p.right).toBeLessThanOrEqual(p.wide)
  expect(p.smallest).toBeGreaterThanOrEqual(13.99)
  expect(p.stroke).toBe(p.ink)
}

/** On to the next question, or the block's end. */
async function goOn(page: Page) {
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: /^Next/ })).toHaveCount(0)
}
const over = async (page: Page) => (await page.getByRole('heading', { name: 'Math lesson done.' }).count()) > 0

/** This device's answers on a skill, oldest first. */
const stored = (page: Page, skill: string) => page.evaluate((id) => new Promise<{ ans: string; resp: string; ok: boolean; inp?: string }[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('events').objectStore('events').getAll()
    q.onsuccess = () => {
      const evs = q.result as { k: string; id: string; skill: string; t: number; ans: string; resp: string; ok: boolean; inp?: string }[]
      resolve(evs.filter((e) => e.k === 'at' && e.skill === id && !e.id.startsWith('wseeds')).sort((a, b) => a.t - b.t))
      open.result.close()
    }
    q.onerror = () => reject(q.error)
  }
}), skill)

const PLANE: Grid = { kind: 'grid', x: [-5, 5], y: [-5, 5] }

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch })

  test('a point marked on a grid: by touch or mouse, by keys, by buttons, and a miss that shows the right place', async ({ page }) => {
    test.setTimeout(150_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await toLesson(page, 'ma.s4.06')
    // The worked example shows its answer already marked.
    await expect(page.locator('.worked').getByRole('img', { name: /^A coordinate grid\./ })).toBeVisible()
    await expect(page.locator('.worked .dg-yours')).toHaveCount(1)
    await look(page, 'the explanation with a grid')
    await page.keyboard.press('Enter')
    await expect(page.locator('.worked')).toHaveCount(0)

    let marked = 0
    const kept: string[] = []
    for (let i = 0; !(await over(page)); i++) {
      if (i > 14) throw new Error('the lesson never ended')
      const prompt = await promptOf(page), words = await pictureOf(page), a = solve(prompt, words)!
      expect(a, `${prompt} ${words}`).not.toBeNull()
      if (!(await page.locator('.arrows').count())) {
        await type(page, a)
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
        await goOn(page)
        continue
      }
      const [x, y] = /^\((-?\d+), (-?\d+)\)$/.exec(a)!.slice(1).map(Number)
      const note = page.locator('.mark-note'), check = page.getByRole('button', { name: /^Check/ })
      let wrong = false
      if (marked === 0) {
        // The prompt has focus, with the picture's words behind it.
        await expect(page.locator('h1.prompt')).toBeFocused()
        await expect(page.locator('h1.prompt')).toHaveAccessibleDescription(words)
        await expect(page.locator('.keypad')).toHaveCount(0)
        await expect(check).toBeDisabled()
        await expect(check).toBeInViewport({ ratio: 1 })
        await expect(note).toHaveText('Tap the picture, or use the arrows.')
        for (const name of ['Left', 'Right', 'Up', 'Down'] as const) {
          const box = (await arrow(page, name).boundingBox())!
          expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(44)
        }
        await readable(page)
        await look(page, 'a grid to mark')
        // A few pixels off the crossing: the mark goes to the crossing.
        const p = picture(PLANE, TALLEST).place!, k = (await svg(page).boundingBox())!.width / picture(PLANE, TALLEST).w
        const position = { x: (p.origin[0] + x * p.step[0] + 4) * k, y: (p.origin[1] + y * p.step[1] - 4) * k }
        if (c.hasTouch) await svg(page).tap({ position })
        else await svg(page).click({ position })
        await expect(note).toHaveText(spotWords(PLANE, { x, y }))
        await expect(page.locator('.dg-yours')).toHaveCount(1)
        await check.click()
      } else if (marked === 1) {
        // Closed with a mark that wasn't checked: the same question comes back, unmarked.
        await page.keyboard.press('ArrowRight')
        await expect(note).toHaveText('1 right from the origin.')
        await page.reload()
        await expect(page.locator('h1.prompt')).toHaveText(prompt)
        await expect(svg(page)).toHaveAttribute('aria-label', words)
        await expect(page.locator('.dg-yours')).toHaveCount(0)
        for (let n = 0; n < Math.abs(x); n++) await page.keyboard.press(x > 0 ? 'ArrowRight' : 'ArrowLeft')
        for (let n = 0; n < Math.abs(y); n++) await page.keyboard.press(y > 0 ? 'ArrowUp' : 'ArrowDown')
        await expect(note).toHaveText(spotWords(PLANE, { x, y }))
        await look(page, 'a marked grid')
        await page.keyboard.press('Enter')
      } else {
        // Buttons from here on. The third time it's left one step short.
        wrong = marked === 2
        for (let n = 0; n < Math.abs(x); n++) await arrow(page, x > 0 ? 'Right' : 'Left').click()
        for (let n = wrong ? 1 : 0; n < Math.abs(y); n++) await arrow(page, y > 0 ? 'Up' : 'Down').click()
        await check.click()
      }
      if (wrong) {
        await expect(page.locator('.verdict')).toHaveText(`Not quite. It’s ${a.replace(/-/g, '−')}.`)
        await expect(page.locator('.yours')).toContainText('You marked (')
        await expect(page.locator('.dg-yours')).toHaveCount(1)
        await look(page, 'a missed mark')
      } else await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
      await expect(page.locator('.dg-right')).toHaveCount(1)
      kept.push(a)
      marked++
      await goOn(page)
    }
    expect(marked).toBeGreaterThanOrEqual(3)
    // The log has each mark as plain text.
    const log = (await stored(page, 'ma.s4.06')).filter((e) => e.ans.startsWith('('))
    expect(log.map((e) => e.ans)).toEqual(kept)
    expect(log.map((e) => e.ok)).toEqual(kept.map((_, i) => i !== 2))
    expect(log[0].resp).toBe(kept[0])
    expect(log[1].inp).toBe('kbd')
    expect(errors).toEqual([])
  })

  test('a figure answered on the keypad: labels readable, words that are enough, and the picture kept beside a miss', async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await toLesson(page, 'ma.s17.05')
    await expect(page.locator('.worked').getByRole('img', { name: /^A triangle\./ })).toBeVisible()
    await look(page, 'the explanation with a triangle')
    await page.keyboard.press('Enter')
    await expect(page.locator('.worked')).toHaveCount(0)
    for (let i = 0; !(await over(page)); i++) {
      if (i > 14) throw new Error('the lesson never ended')
      const prompt = await promptOf(page), a = solve(prompt, await pictureOf(page))!
      expect(a, prompt).not.toBeNull()
      if (i === 0) {
        await expect(svg(page)).toBeVisible()
        await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
        await readable(page)
        await look(page, 'a triangle')
        // On the on-screen keys, wherever the picture leaves them.
        for (const ch of a) await page.getByRole('button', { name: ch, exact: true }).click()
        await page.getByRole('button', { name: /^Check/ }).click()
        await expect(page.locator('.verdict')).toHaveText('Right.')
      } else if (i === 2) {
        await type(page, '181')
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict')).toHaveText(`Not quite. It’s ${a}.`)
        await expect(svg(page)).toBeVisible()
        await look(page, 'a missed triangle')
      } else {
        await type(page, a)
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
      }
      await goOn(page)
    }
    expect(errors).toEqual([])
  })
})
