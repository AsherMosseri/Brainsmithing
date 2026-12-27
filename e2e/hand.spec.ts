import { expect, test, type Page } from '@playwright/test'
import { letterById, ways } from '../src/gen/hand/bank.ts'
import { trail, type Pt } from '../src/gen/hand/curve.ts'
import { ABOVE } from '../src/ui/hand/paper.ts'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, scan } from './helpers'

// Handwriting, written with the mouse along a model's own path: one that passes,
// one without its cross, undo and clear, a window that changes in the middle of
// a line, and what's still there after a reload. What the judge can tell is for
// the unit tests, and how a real pen feels is for a real iPad (docs/hand.md).

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const says = (page: Page) => page.locator('.hw-says')
const canvas = (page: Page) => page.locator('.hw-paper canvas')
async function look(page: Page, where: string) { await fits(page, where); await targets(page, where); await scan(page, where) }

/** The Handwriting page, the afternoon after a session, by way of Lessons. */
async function openHand(page: Page) {
  await afterASession(page, MONDAY(17))
  await page.getByRole('button', { name: 'Lessons', exact: true }).click()
  await page.getByRole('button', { name: 'Handwriting', exact: true }).click()
  await expect(headingOf(page)).toHaveText('Handwriting')
}
/** Unfolds its set and opens a letter: "lowercase t, print". */
async function openLetter(page: Page, set: string, name: string) {
  const fold = page.locator('details.jv-unit', { has: page.getByRole('heading', { name: set, exact: true }) })
  if (!(await fold.evaluate((e) => (e as HTMLDetailsElement).open))) await fold.locator('summary').click()
  await fold.getByRole('button', { name, exact: true }).click()
  await expect(headingOf(page)).toContainText('Watch it')
}
/** The letter's strokes as its model has them, a point every so often. */
const strokesOf = (id: string): Pt[][] => ways(letterById(id)!)[0].strokes.map((s) => trail(s.of, 9))
/** How many px a unit is on the paper there now: Big grows to fill the page. */
const unitOf = (page: Page) => page.locator('.hw-paper svg').first().evaluate((v: SVGSVGElement) => v.getBoundingClientRect().width / v.viewBox.baseVal.width)
/** Writes them on the paper, `dx` units from its left edge, up being up. */
async function write(page: Page, strokes: readonly (readonly Pt[])[], dx: number, dy = 0) {
  await canvas(page).scrollIntoViewIfNeeded()
  const r = (await canvas(page).boundingBox())!, unit = await unitOf(page), at = (p: Pt) => [r.x + (p.x + dx) * unit, r.y + (ABOVE - p.y - dy) * unit] as const
  for (const s of strokes) {
    await page.mouse.move(...at(s[0])); await page.mouse.down()
    for (const p of s.slice(1)) await page.mouse.move(...at(p))
    await page.mouse.up()
  }
}
/** How many of the canvas's dots have ink on them. */
const inked = (page: Page) => canvas(page).evaluate((c: HTMLCanvasElement) => { const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n })
/** The ids of what the device keeps. */
const kept = (page: Page) => page.evaluate(() => new Promise<string[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing-hand')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => { const q = open.result.transaction('ink').objectStore('ink').getAllKeys(); q.onsuccess = () => { resolve(q.result as string[]); open.result.close() }; q.onerror = () => reject(q.error) }
}))

test('watch, trace, copy, from memory: a letter written as its model passes, and the log hears only that it was done', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await openHand(page)
  await openLetter(page, 'Lowercase', 'lowercase a, print')
  await expect(headingOf(page)).toBeFocused()
  for (const step of letterById('hand.p.a')!.steps.split(/(?<=\.) /)) await expect(page.getByText(step)).toBeVisible()
  await button(page, /^Trace it/).click()
  await expect(canvas(page)).toBeVisible()
  await write(page, strokesOf('hand.p.a'), 34)
  expect(await inked(page)).toBeGreaterThan(40)
  await button(page, /^Now copy it/).click()
  // A new sheet, with nothing on it.
  expect(await inked(page)).toBe(0)
  await write(page, strokesOf('hand.p.a'), 250)
  await button(page, /^Look at it/).click()
  await expect(says(page)).toHaveText('The oval closes.')
  await button(page, /^Now from memory/).click()
  await expect(headingOf(page)).toContainText('From memory')
  expect((await logOf(page)).filter((e) => e.skill?.startsWith('hand.'))).toEqual([])
  await write(page, strokesOf('hand.p.a'), 60)
  await page.keyboard.press('Enter')
  await expect(says(page)).toHaveText('The oval closes.')
  await expect.poll(async () => (await logOf(page)).filter((e) => e.skill?.startsWith('hand.')).length).toBe(1)
  const [mine] = (await logOf(page)).filter((e) => e.skill?.startsWith('hand.'))
  expect(mine).toMatchObject({ k: 'mk', skill: 'hand.p.a', mark: 'placed' }); expect(Object.keys(mine)).not.toContain('strokes')
  expect(await kept(page)).toEqual(['hand.p.a'])
  await button(page, /^Next: d/).click()
  await expect(headingOf(page)).toContainText('lowercase d, print')
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Handwriting')
  await expect(button(page, 'lowercase a, print, done')).toBeVisible()
  expect(errors).toEqual([])
})

test('one thing to try, with a ring where it is: a cross that isn’t there, an oval the other way, a letter off the line', async ({ page }) => {
  await openHand(page)
  await openLetter(page, 'Lowercase', 'lowercase t, print')
  await button(page, /^Trace it/).click()
  await button(page, 'Go right to writing it from memory').click()
  await write(page, strokesOf('hand.p.t').slice(0, 1), 100)
  await button(page, /^Look at it/).click()
  await expect(says(page)).toContainText('It still needs its cross.')
  await expect(page.locator('.hw-here')).toHaveCount(1)
  await button(page, 'Try again').click()
  await expect(says(page)).toBeEmpty()
  // Crossed first, and from the right: fine.
  const [stem, cross] = strokesOf('hand.p.t')
  await write(page, [[...cross].reverse(), stem], 100)
  await button(page, /^Look at it/).click()
  await expect(says(page)).toHaveText('The strokes go the usual way.')
  await page.keyboard.press('Escape')
  await openLetter(page, 'Lowercase', 'lowercase o, print')
  await button(page, /^Trace it/).click()
  await button(page, 'Go right to writing it from memory').click()
  await write(page, strokesOf('hand.p.o').map((s) => [...s].reverse()), 100)
  await button(page, /^Look at it/).click()
  await expect(says(page)).toContainText('Go left first, then around.')
  await button(page, 'Try again').click()
  // Back to watching it, and on again to where they were.
  await button(page, 'Watch it again').click()
  await expect(headingOf(page)).toContainText('Watch it')
  await button(page, /^Write it from memory/).click()
  await expect(headingOf(page)).toContainText('From memory')
  // Two of them, the last above the line: that's the one it looks at.
  await write(page, strokesOf('hand.p.o'), 60)
  await write(page, strokesOf('hand.p.o'), 260, 38)
  await button(page, /^Look at it/).click()
  await expect(says(page)).toContainText('Bring it down to the base line.')
})

test('undo and clear, and a clearing taken back', async ({ page }) => {
  await openHand(page)
  await openLetter(page, 'Lowercase', 'lowercase i, print')
  await button(page, /^Trace it/).click()
  await expect(button(page, 'Undo')).toHaveAttribute('aria-disabled', 'true')
  await write(page, strokesOf('hand.p.i').slice(0, 1), 40)
  const one = await inked(page)
  await write(page, strokesOf('hand.p.i').slice(0, 1), 200)
  const two = await inked(page)
  expect(one).toBeGreaterThan(20); expect(two).toBeGreaterThan(one * 1.6)
  await button(page, 'Undo').click()
  await expect.poll(() => inked(page)).toBe(one)
  await button(page, 'Clear').click()
  await expect.poll(() => inked(page)).toBe(0)
  await button(page, 'Undo').click()
  await expect.poll(() => inked(page)).toBe(one)
})

test('a window made narrow in the middle of a line, and wide again: nothing is lost', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 })
  await openHand(page)
  await openLetter(page, 'Lowercase', 'lowercase l, print')
  await button(page, /^Trace it/).click()
  await button(page, 'Go right to writing it from memory').click()
  await write(page, strokesOf('hand.p.l'), 400)
  const before = await inked(page)
  const r = (await canvas(page).boundingBox())!
  await page.mouse.move(r.x + 100, r.y + 40); await page.mouse.down(); await page.mouse.move(r.x + 100, r.y + 70)
  await page.setViewportSize({ width: 400, height: 900 })
  await expect.poll(async () => (await canvas(page).boundingBox())!.width).toBeLessThan(400)
  await page.mouse.move(r.x + 40, r.y + 80); await page.mouse.up()
  // The first line was near the right edge of the wide paper: it's still on the narrow one.
  expect(await canvas(page).evaluate((c: HTMLCanvasElement) => { const d = c.getContext('2d')!.getImageData(Math.floor(c.width * 0.6), 0, Math.floor(c.width * 0.4), c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) return true; return false })).toBe(true)
  await fits(page, 'narrow')
  await page.setViewportSize({ width: 900, height: 900 })
  await expect.poll(() => inked(page)).toBeGreaterThan(before)
  await button(page, 'Undo').click()
  await expect.poll(async () => Math.abs((await inked(page)) - before) < before * 0.05).toBe(true)
})

test('the newest try is there after a reload, and goes at once when it’s deleted', async ({ page }) => {
  await openHand(page)
  await openLetter(page, 'Lowercase', 'lowercase c, print')
  await button(page, /^Trace it/).click()
  await button(page, 'Go right to writing it from memory').click()
  await write(page, strokesOf('hand.p.c'), 80)
  await button(page, /^Look at it/).click()
  await expect.poll(() => kept(page)).toEqual(['hand.p.c'])
  await page.reload()
  await expect(headingOf(page)).toHaveText('Handwriting')
  await openLetter(page, 'Lowercase', 'lowercase c, print, done')
  await expect(page.getByRole('heading', { name: 'Your last one' })).toBeVisible()
  await expect.poll(() => inked(page)).toBeGreaterThan(20)
  await button(page, 'Delete it').click()
  await expect(page.getByRole('heading', { name: 'Your last one' })).toHaveCount(0)
  expect(await kept(page)).toEqual([])
})

test('once a pen has been seen, only it draws, until a finger is let in', async ({ page }) => {
  await openHand(page)
  await openLetter(page, 'Lowercase', 'lowercase l, print')
  await button(page, /^Trace it/).click()
  /** A line down the paper from a pointer of this kind. No real one is held, so the paper has to do without. */
  const line = (type: string, id: number, x: number) => canvas(page).evaluate((c, [type, id, x]) => {
    const r = c.getBoundingClientRect(), send = (name: string, y: number) => c.dispatchEvent(new PointerEvent(name, { pointerId: id as number, pointerType: type as string, clientX: r.left + (x as number), clientY: r.top + y, pressure: name === 'pointerup' ? 0 : 0.5, button: name === 'pointermove' ? -1 : 0, buttons: name === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, isPrimary: true }))
    send('pointerdown', 20); for (let y = 25; y <= 90; y += 5) send('pointermove', y); send('pointerup', 90)
  }, [type, id, x] as const)
  await expect(page.getByLabel('Draw with a finger')).toHaveCount(0)
  await line('touch', 21, 40)
  const finger = await inked(page)
  expect(finger).toBeGreaterThan(20)
  await page.clock.runFor(2000); await page.waitForTimeout(800)
  await line('pen', 22, 100)
  await expect(page.getByLabel('Draw with a finger')).not.toBeChecked()
  const both = await inked(page)
  expect(both).toBeGreaterThan(finger)
  await line('touch', 23, 160)
  expect(await inked(page)).toBe(both)
  await page.getByLabel('Draw with a finger').check()
  await line('touch', 24, 160)
  expect(await inked(page)).toBeGreaterThan(both)
  // It's remembered on this device.
  await page.reload()
  await openLetter(page, 'Lowercase', 'lowercase l, print')
  await button(page, /^Trace it/).click()
  await expect(page.getByLabel('Draw with a finger')).toBeChecked()
})

test('neat, then fast: two copies, how far each got, and both side by side after a reload too', async ({ page }) => {
  test.setTimeout(90_000)
  await openHand(page)
  await button(page, 'Copy some lines').click()
  for (const head of ['First, neatly', 'Now, faster']) {
    await expect(headingOf(page)).toHaveText(head)
    await expect(button(page, /^Write to begin/)).toHaveAttribute('aria-disabled', 'true')
    await write(page, strokesOf('hand.p.n'), 50)
    await button(page, /^Stop here/).click()
    await expect(headingOf(page)).toHaveText('How far did you get?')
    await page.locator('.hw-far button').nth(2).click()
  }
  await expect(headingOf(page)).toHaveText('Both of them')
  await expect(page.locator('.hw-both figure')).toHaveCount(2)
  await expect(page.getByText(/^About \d+ letters? a minute\.$/)).toHaveCount(2)
  await button(page, /^Done/).click()
  await page.reload()
  await page.getByRole('heading', { name: 'Your newest fast copy' }).click()
  await expect(page.locator('.hw-both figure')).toHaveCount(2)
  await button(page, /^Delete all your writing/).click()
  await button(page, 'Delete it all').click()
  await expect(page.getByText('All of it is deleted.')).toBeVisible()
  await expect(page.locator('.hw-both')).toHaveCount(0)
  expect(await kept(page)).toEqual([])
})

test('by the keyboard: every letter can be read, and it says what drawing needs', async ({ page }) => {
  await openHand(page)
  await page.keyboard.press('Tab')
  await expect(page.locator('.hw-keys')).toBeVisible()
  await page.getByRole('button', { name: 'Write it', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).toContainText('Watch it')
  await expect(page.getByRole('img', { name: /with its strokes numbered/ })).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('img', { name: /Drawing here needs a pen/ })).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).toContainText('Copy it')
  // With nothing written there's nothing to look at, and Enter knows.
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).toContainText('Copy it')
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Handwriting')
})

test('the paper keeps a touch to itself, and the page around it still scrolls', async ({ page }) => {
  await openHand(page)
  await openLetter(page, 'Lowercase', 'lowercase a, print')
  await button(page, /^Trace it/).click()
  expect(await canvas(page).evaluate((c) => getComputedStyle(c).touchAction)).toBe('none')
  expect(await page.locator('main').evaluate((m) => getComputedStyle(m).touchAction)).toBe('auto')
})

test('with motion reduced the letter is there from the start, and otherwise it’s drawn', async ({ page }) => {
  await openHand(page)
  await openLetter(page, 'Lowercase', 'lowercase k, print')
  const names = () => page.locator('.hw-picture .moving path').evaluateAll((ps) => ps.map((p) => getComputedStyle(p).animationName))
  expect(await names()).toEqual(['hw-draw', 'hw-draw'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await names()).toEqual(['none', 'none'])
  await expect(page.locator('.hw-marks text')).toHaveText(['1', '2'])
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'an iPad on its side, light', viewport: { width: 1180, height: 820 }, colorScheme: 'light', hasTouch: true },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })

  test('every screen fits, passes axe, and has buttons big enough to press', async ({ page }) => {
    test.setTimeout(180_000)
    await openHand(page)
    await look(page, 'Handwriting')
    await page.getByRole('radio', { name: 'Cursive' }).click()
    // The widest letters on the narrowest paper.
    await page.getByRole('radio', { name: 'Big' }).click()
    for (const fold of await page.locator('details.jv-unit > summary').all()) await fold.click()
    await look(page, 'Handwriting, unfolded')
    for (const [set, name, id] of [['Lowercase', 'lowercase m, cursive', 'hand.c.m'], ['Capitals', 'capital M, cursive', 'hand.c.M']] as const) {
      await openLetter(page, set, name)
      await look(page, `${name}, watch`)
      await button(page, /^Trace it/).click()
      await look(page, `${name}, trace`)
      await button(page, 'Go right to writing it from memory').click()
      await write(page, strokesOf(id), 40)
      await button(page, /^Look at it/).click()
      await expect(says(page)).not.toBeEmpty()
      await look(page, `${name}, looked at`)
      await button(page, 'Back').click()
    }
    for (const [fold, text] of [['Joins', 'br'], ['Words', 'yellow kite'], ['Sentences', 'Five quiet zebras drank by the river.']] as const) {
      const unit = page.locator('details.jv-unit', { has: page.getByRole('heading', { name: fold, exact: true }) })
      if (!(await unit.evaluate((e) => (e as HTMLDetailsElement).open))) await unit.locator('summary').click()
      await unit.getByRole('button', { name: text, exact: true }).click()
      await expect(page.getByRole('img', { name: /^The model: / })).toBeVisible()
      await look(page, text)
      await button(page, 'Back').click()
    }
    await button(page, 'Copy some lines').click()
    await look(page, 'a fast copy')
    await write(page, strokesOf('hand.c.m'), 40)
    await button(page, /^Stop here/).click()
    await look(page, 'how far')
  })

  test('with the text twice the size, nothing runs off the side', async ({ page }) => {
    await openHand(page)
    await page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 36px !important }' })
    await look(page, 'Handwriting, large')
    await openLetter(page, 'Lowercase', 'lowercase a, print')
    await look(page, 'a letter, large')
    await button(page, /^Trace it/).click()
    await look(page, 'trace, large')
  })
})
