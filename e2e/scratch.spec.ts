import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, MONDAY, targets } from './after-session'
import { blockOf, enterRight, headingOf, pressAll, promptOf, scan, unfold } from './helpers'
import { toLesson } from './one-lesson'

// The scratch pad: opened and closed, drawn on with a mouse, rubbed out, undone,
// and left behind with its question. Who draws and what the eraser touches are
// for the unit tests, and how a real Pencil and palm feel is for a real iPad
// (docs/scratch.md).

// Each one first gets to a lesson, and some then have axe read the page three times.
test.describe.configure({ timeout: 90_000 })

const SKILL = 'ma.s1.05'
const opener = (page: Page) => page.getByRole('button', { name: 'Scratch pad', exact: true })
const pad = (page: Page) => page.getByRole('region', { name: 'Scratch pad' })
const paper = (page: Page) => page.locator('.scratch-paper')
const canvas = (page: Page) => page.locator('.scratch-paper canvas')
const tool = (page: Page, name: string) => pad(page).getByRole('button', { name, exact: true })
const answer = (page: Page) => page.locator('.answer')
/** How many of the canvas's dots have ink on them. */
const inked = (page: Page) => canvas(page).evaluate((c: HTMLCanvasElement) => { const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n })
/** A line from here to there, in px from the paper's top left. */
async function draw(page: Page, from: readonly [number, number], to: readonly [number, number]) {
  await canvas(page).scrollIntoViewIfNeeded()
  const r = (await canvas(page).boundingBox())!
  await page.mouse.move(r.x + from[0], r.y + from[1]); await page.mouse.down()
  await page.mouse.move(r.x + to[0], r.y + to[1], { steps: 8 }); await page.mouse.up()
}
/** One math lesson's first question. */
async function question(page: Page) {
  await toLesson(page, SKILL)
  // The explanation, which has no use for a pad.
  await expect(opener(page)).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(page.locator('.worked')).toHaveCount(0)
  await expect(opener(page)).toBeVisible()
}
async function look(page: Page, where: string) { await fits(page, where); await targets(page, where); await scan(page, where) }
const kept = (page: Page) => page.evaluate(() => localStorage.getItem('brainsmithing.scratch'))
/** What every database on the device is called. */
const stores = (page: Page) => page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name).sort())

test('closed at first; then paper to draw on, and the digits still go to the answer', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await question(page)
  await expect(opener(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(opener(page)).toHaveAccessibleDescription(/^Optional\./)
  await expect(pad(page)).toHaveCount(0)
  await opener(page).click()
  await expect(opener(page)).toHaveAttribute('aria-expanded', 'true')
  await expect(pad(page)).toHaveAccessibleDescription(/isn’t graded or read/)
  await expect(canvas(page)).toBeVisible()
  expect(await inked(page)).toBe(0)
  await draw(page, [30, 30], [150, 30])
  const one = await inked(page)
  expect(one).toBeGreaterThan(40)
  await expect(paper(page)).toHaveAccessibleName(/with your work on it/)
  await draw(page, [30, 90], [150, 90])
  expect(await inked(page)).toBeGreaterThan(one)

  // With focus on one of the pad's own buttons, a digit is still the answer's.
  await tool(page, 'Undo').focus()
  await pressAll(page, '42')
  await expect(answer(page)).toHaveText('42')
  await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace')
  await page.keyboard.press('Enter')
  expect(await inked(page)).toBe(one)
  // Pressed with the mouse, it leaves the focus alone, so Enter checks and doesn't clear.
  await headingOf(page).focus()
  await tool(page, 'Clear').click()
  await expect(headingOf(page)).toBeFocused()
  expect(await inked(page)).toBe(0)
  await expect(pad(page).getByRole('status')).toHaveText('Cleared. Undo brings it back.')
  await tool(page, 'Undo').click()
  expect(await inked(page)).toBe(one)
  expect(errors).toEqual([])
})

test('the eraser takes a line that’s tapped, and all that a rub goes over', async ({ page }) => {
  await question(page)
  await opener(page).click()
  await expect(canvas(page)).toBeVisible()
  for (const y of [30, 80, 130]) await draw(page, [20, y], [160, y])
  const three = await inked(page)
  await tool(page, 'Erase').click()
  await expect(tool(page, 'Erase')).toHaveAttribute('aria-pressed', 'true')
  await draw(page, [60, 82], [60, 82])
  const two = await inked(page)
  expect(two).toBeLessThan(three); expect(two).toBeGreaterThan(three / 2)
  await draw(page, [90, 10], [90, 150])
  expect(await inked(page)).toBe(0)
  await tool(page, 'Undo').click()
  expect(await inked(page)).toBe(two)
  await tool(page, 'Erase').click()
  await draw(page, [20, 100], [160, 100])
  expect(await inked(page)).toBeGreaterThan(two)
})

test('after a miss the working is still beside the steps; then it’s gone, the pad stays open, and none of it was kept', async ({ page }) => {
  await question(page)
  const before = await stores(page)
  await opener(page).click()
  await expect(canvas(page)).toBeVisible()
  await draw(page, [30, 30], [150, 60])
  const mine = await inked(page), first = await promptOf(page)
  await pressAll(page, '7')
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toContainText('Not quite.')
  await expect(page.locator('.feedback .steps')).toBeVisible()
  expect(await inked(page)).toBe(mine)
  // More can be worked out beside them.
  await draw(page, [30, 90], [150, 90])
  expect(await inked(page)).toBeGreaterThan(mine)
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toHaveCount(0)
  expect(await promptOf(page)).not.toBe(first)
  await expect(canvas(page)).toBeVisible()
  expect(await inked(page)).toBe(0)
  await expect(tool(page, 'Undo')).toHaveAttribute('aria-disabled', 'true')
  expect(await stores(page)).toEqual(before)
  expect(JSON.parse((await kept(page))!)).toEqual({ open: true, plain: false, pen: false, finger: false })
  // Open or closed is remembered on the device.
  await page.reload()
  await page.getByRole('button', { name: /^Resume/ }).or(canvas(page)).first().waitFor()
  if (await page.getByRole('button', { name: /^Resume/ }).count()) await page.getByRole('button', { name: /^Resume/ }).click()
  await expect(canvas(page)).toBeVisible()
  await opener(page).click()
  await expect(pad(page)).toHaveCount(0)
  expect(JSON.parse((await kept(page))!)).toMatchObject({ open: false })
})

test('paused and gone back to, the question still has its working', async ({ page }) => {
  await question(page)
  await opener(page).click()
  await expect(canvas(page)).toBeVisible()
  await draw(page, [30, 30], [150, 60])
  const mine = await inked(page)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /^Resume/ }).click()
  await expect(canvas(page)).toBeVisible()
  await expect.poll(() => inked(page)).toBe(mine)
})

test('from the keyboard: opened, cleared, made longer and closed, and focus is never lost', async ({ page }) => {
  await question(page)
  await opener(page).focus()
  await page.keyboard.press('Enter')
  await expect(canvas(page)).toBeVisible()
  await expect(opener(page)).toBeFocused()
  await draw(page, [30, 30], [150, 60])
  await tool(page, 'Clear').focus()
  await page.keyboard.press('Space')
  expect(await inked(page)).toBe(0)
  const tall = (await paper(page).boundingBox())!.height
  await tool(page, 'More room').focus()
  await page.keyboard.press('Enter')
  await expect.poll(async () => (await paper(page).boundingBox())!.height).toBeGreaterThan(tall + 100)
  await tool(page, 'Close the pad').focus()
  await page.keyboard.press('Enter')
  await expect(pad(page)).toHaveCount(0)
  await expect(opener(page)).toBeFocused()
})

test('a double tap opens it once, and closes it once, and presses nothing that comes up under it', async ({ page }) => {
  await question(page)
  await opener(page).dblclick()
  await expect(canvas(page)).toBeVisible()
  await expect(opener(page)).toHaveAttribute('aria-expanded', 'true')
  await tool(page, 'Close the pad').dblclick()
  await expect(pad(page)).toHaveCount(0)
  await expect(answer(page)).toHaveText('')
  await expect(page.locator('.verdict')).toHaveCount(0)
})

test('once a pen has drawn, a hand draws nothing, until a finger is let in', async ({ page }) => {
  await question(page)
  await opener(page).click()
  await expect(canvas(page)).toBeVisible()
  /** A line down the paper from a pointer of this kind. No real one is held, so the paper has to do without. */
  const line = (type: string, id: number, x: number) => canvas(page).evaluate((c, [type, id, x]) => {
    const r = c.getBoundingClientRect(), send = (name: string, y: number) => c.dispatchEvent(new PointerEvent(name, { pointerId: id as number, pointerType: type as string, clientX: r.left + (x as number), clientY: r.top + y, pressure: name === 'pointerup' ? 0 : 0.5, bubbles: true, cancelable: true }))
    send('pointerdown', 20); for (let y = 25; y <= 90; y += 5) send('pointermove', y); send('pointerup', 90)
  }, [type, id, x] as const)
  await expect(tool(page, 'Draw with a finger')).toHaveCount(0)
  await line('pen', 22, 60)
  const pen = await inked(page)
  expect(pen).toBeGreaterThan(20)
  await expect(tool(page, 'Draw with a finger')).toHaveAttribute('aria-pressed', 'false')
  const says = await page.evaluate(() => CSS.supports('touch-action', 'pan-y pinch-zoom'))
  if (says) await expect(canvas(page)).toHaveCSS('touch-action', /pan-y/)
  await line('touch', 23, 110)
  expect(await inked(page)).toBe(pen)
  await tool(page, 'Draw with a finger').click()
  if (says) await expect(canvas(page)).toHaveCSS('touch-action', 'none')
  await line('touch', 24, 110)
  expect(await inked(page)).toBeGreaterThan(pen)
})

test('not on the first check, whose times are kept', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await expect(opener(page)).toHaveCount(0)
    await pressAll(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  await expect(blockOf(page)).toHaveText('Getting a baseline')
  await expect(opener(page)).toHaveCount(0)
})

test.describe('its file', () => {
  test.use({ serviceWorkers: 'block' })
  test('is fetched when the pad is first opened, and not before', async ({ page }) => {
    const asked: string[] = []
    page.on('request', (r) => { if (/\/assets\/Pad-/.test(r.url())) asked.push(r.url()) })
    await question(page)
    expect(asked).toEqual([])
    await opener(page).click()
    await expect(canvas(page)).toBeVisible()
    expect(asked.some((u) => u.endsWith('.js'))).toBe(true)
  })
  test('that doesn’t come says so, and the question goes on without it', async ({ page }) => {
    await page.route(/\/assets\/Pad-.*\.js/, (r) => r.abort())
    await question(page)
    await opener(page).click()
    await expect(pad(page).getByRole('alert')).toContainText('The scratch pad didn’t load.')
    await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
    expect(await enterRight(page)).toBe(true)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveText('Right.')
  })
})

test('it opens offline, though it was never asked for', async ({ page, context }) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
  await question(page)
  await context.setOffline(true)
  await opener(page).click()
  await expect(canvas(page)).toBeVisible()
  await context.setOffline(false)
})

/** A SAT lesson's first question. */
async function sat(page: Page, title: string) {
  await afterASession(page, MONDAY(17))
  await page.goto('/sat')
  await expect(headingOf(page)).toHaveText('SAT')
  await unfold(page)
  await page.getByRole('button', { name: new RegExp(`^${title}`) }).click()
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  await expect(page.locator('.jv-ask')).toBeVisible()
}
test('SAT: the math half has it and the reading half doesn’t', async ({ page }) => {
  await sat(page, 'A start and a step')
  await expect(page.locator('.count')).toHaveText(/^1 of /)
  await opener(page).click()
  await draw(page, [30, 30], [150, 60])
  const mine = await inked(page)
  await page.getByRole('button', { name: 'Show me' }).click()
  await expect(page.getByRole('button', { name: /^Next/ })).toBeVisible()
  expect(await inked(page)).toBe(mine)
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.locator('.count')).toHaveText(/^2 of /)
  await expect(canvas(page)).toBeVisible()
  expect(await inked(page)).toBe(0)
  await page.goto('/sat')
  await expect(headingOf(page)).toHaveText('SAT')
  await unfold(page)
  await page.getByRole('button', { name: /^The word that fits/ }).click()
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  await expect(page.locator('.jv-ask')).toBeVisible()
  await expect(opener(page)).toHaveCount(0)
  await expect(pad(page)).toHaveCount(0)
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a phone, light', viewport: { width: 390, height: 844 }, colorScheme: 'light', hasTouch: true },
  { name: 'an iPad on its side, dark', viewport: { width: 1180, height: 750 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })
  const wide = c.viewport.width >= 900

  test('a math question with its pad: all of it fits, and the keys and Check are in reach', async ({ page }) => {
    await question(page)
    const [head, out] = [(await page.locator('.sess-head').boundingBox())!, (await page.getByRole('button', { name: /^Pause/ }).boundingBox())!]
    // The head is as tall as its way out, and 8 px over and under that.
    expect(head.height, 'the button makes the head no taller').toBeLessThanOrEqual(out.height + 16.5)
    await look(page, 'closed')
    await opener(page).click()
    await expect(canvas(page)).toBeVisible()
    await look(page, 'open')
    for (let i = 0; i < 2; i++) {
      await expect(page.locator('.keypad')).toBeInViewport({ ratio: 1 })
      await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
      await tool(page, 'More room').click()
    }
    if (wide) {
      const [q, p] = [(await page.locator('.item').boundingBox())!, (await paper(page).boundingBox())!]
      expect(p.x, 'the paper is beside the question').toBeGreaterThanOrEqual(q.x + q.width)
      expect((await page.locator('.keypad').boundingBox())!.width, 'the keys are as wide as their column').toBeGreaterThanOrEqual(p.width - 1)
      await expect(page.locator('h1.prompt')).toBeInViewport({ ratio: 1 })
    } else {
      const [q, p] = [(await answer(page).boundingBox())!, (await paper(page).boundingBox())!]
      expect(p.y, 'the paper is under the question').toBeGreaterThanOrEqual(q.y + q.height)
      // A strip beside the paper to scroll by with a thumb.
      if (await page.evaluate(() => matchMedia('(pointer: coarse)').matches)) expect(c.viewport.width - p.x - p.width).toBeGreaterThanOrEqual(43)
    }
    // Typing brings the answer back into view.
    await pressAll(page, '7')
    await expect(answer(page)).toBeInViewport({ ratio: 1 })
    // Checked from down at the paper, what came of it is brought into view too.
    await tool(page, 'Close the pad').scrollIntoViewIfNeeded()
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toBeInViewport({ ratio: 1 })
    await look(page, 'answered')
  })

  test('a SAT question with its pad fits, and Check is in reach', async ({ page }) => {
    await sat(page, 'A start and a step')
    await look(page, 'closed')
    await opener(page).click()
    await expect(canvas(page)).toBeVisible()
    await look(page, 'open')
    await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
    if (wide) { const [q, p] = [(await page.locator('.jv-ask').boundingBox())!, (await paper(page).boundingBox())!]; expect(p.x).toBeGreaterThanOrEqual(q.x + q.width) }
  })
})

test.describe('a small phone with the text twice the size', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true })
  for (const [what, open] of [['a math question', question], ['a SAT question', (page: Page) => sat(page, 'A start and a step')]] as const) test(`${what}: nothing runs off the side`, async ({ page }) => {
    await open(page)
    await page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 36px !important }' })
    await fits(page, `${what}, closed`); await targets(page, `${what}, closed`)
    await opener(page).click()
    await expect(canvas(page)).toBeVisible()
    await fits(page, `${what}, open`); await targets(page, `${what}, open`)
  })
})
