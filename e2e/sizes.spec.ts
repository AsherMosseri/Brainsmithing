import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { unfold } from './helpers.ts'

// The plan's matrix: phone, iPad and Mac sizes (390 x 844, 820 x 1180,
// 1440 x 900), each in light, dark and reduced motion, in both browsers. One
// short pass per cell: Today, the timing check, an item, its feedback, Stats
// and Settings. Each screen must fit the width, keep its controls on screen
// and not overlap; at 900 px and wider the session is two panes. Light and
// dark get an axe scan at the iPad and Mac sizes (a11y.spec scans the phone
// size, every screen); reduced motion checks the motion rules at every size.

const SIZES = [
  { name: 'phone', viewport: { width: 390, height: 844 } },
  { name: 'iPad', viewport: { width: 820, height: 1180 } },
  { name: 'Mac', viewport: { width: 1440, height: 900 } },
]
const VARIANTS = [
  { name: 'light', colorScheme: 'light', reducedMotion: 'no-preference' },
  { name: 'dark', colorScheme: 'dark', reducedMotion: 'no-preference' },
  { name: 'reduced motion', colorScheme: 'light', reducedMotion: 'reduce' },
] as const

async function scan(page: Page, where: string) {
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity) // not the caret blink
    .map((a) => a.finished.catch(() => undefined))))
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  const found = r.violations.map((v) => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`)
  expect(found, found.join('\n')).toEqual([])
}

/** Nothing wider than the window (no sideways scrolling). */
async function fitsWidth(page: Page, where: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${where} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
}

async function apart(a: Locator, b: Locator, what: string) {
  const [x, y] = [await a.boundingBox(), await b.boundingBox()]
  expect(x && y, what).toBeTruthy()
  const overlap = x!.x < y!.x + y!.width && y!.x < x!.x + x!.width && x!.y < y!.y + y!.height && y!.y < x!.y + x!.height
  expect(overlap, `${what} overlap`).toBe(false)
}

for (const size of SIZES) {
  for (const v of VARIANTS) {
    test.describe(`${size.name} ${size.viewport.width} x ${size.viewport.height}, ${v.name}`, () => {
      test.use({ viewport: size.viewport, colorScheme: v.colorScheme, reducedMotion: v.reducedMotion })
      const axe = v.reducedMotion === 'no-preference' && size.viewport.width > 390
      const wide = size.viewport.width >= 900

      test(`screens fit and keep their controls on screen${axe ? ', and pass axe' : ''}`, async ({ page }) => {
        await page.goto('/')
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await apart(page.locator('.home-head .date'), page.locator('.home-head .tabs'), 'the date and the tabs')
        await fitsWidth(page, 'Today')
        if (axe) await scan(page, 'Today')
        await page.getByRole('button', { name: 'Not now' }).click()
        await expect(page.getByRole('button', { name: 'Begin' })).toBeInViewport()
        await page.getByRole('button', { name: 'Begin' }).click()
        await page.getByRole('button', { name: /^Start/ }).click()
        if (v.reducedMotion === 'reduce') await expect(page.locator('.caret')).toHaveCSS('animation-name', 'none')
        for (let i = 0; i < 5; i++) {
          await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
          const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
          for (const ch of n) await page.keyboard.press(ch)
          await page.keyboard.press('Enter')
        }
        await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')

        // An item: the prompt, the answer and the whole keypad (or the yes/no
        // choices) on screen at once, with Check.
        const yesno = (await page.locator('.choices').count()) > 0
        const input = page.locator(yesno ? '.choices' : '.keypad')
        await expect(page.locator('.prompt')).toBeInViewport({ ratio: 1 })
        await expect(input).toBeInViewport({ ratio: 1 })
        await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
        await apart(page.locator('.sess-head'), page.locator('.prompt'), 'the session head and the prompt')
        // The keypad itself: below 900 px its wrapper is display: contents (the action bar sticks to the screen), so it has no box.
        const [item, pad] = [await page.locator('.session .item').boundingBox(), await input.boundingBox()]
        if (wide) expect(pad!.x, 'two panes: the keypad sits right of the item').toBeGreaterThanOrEqual(item!.x + item!.width)
        else expect(pad!.y, 'one column: the keypad sits below the item').toBeGreaterThanOrEqual(item!.y + item!.height - 1)
        await fitsWidth(page, 'an item')
        if (axe) await scan(page, 'an item')

        // Its feedback (a wrong answer, so the steps show): beside or above the keypad, never under it.
        await page.keyboard.press(yesno ? '1' : '7')
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict')).toBeInViewport()
        await expect(page.getByRole('button', { name: /^Next/ })).toBeInViewport({ ratio: 1 })
        await apart(page.locator('.feedback'), input, 'the feedback and the answer controls')
        await fitsWidth(page, 'feedback')
        if (v.reducedMotion === 'reduce' && !yesno) await expect(page.locator('.keypad')).toHaveCSS('transition-duration', '0.12s')
        if (axe) await scan(page, 'feedback')

        await page.keyboard.press('Escape')
        await expect(page.getByRole('button', { name: 'Resume' })).toBeInViewport()
        for (const tab of ['Stats', 'Coach', 'Settings']) {
          await page.getByRole('link', { name: tab }).click()
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
          await unfold(page)
          await fitsWidth(page, tab)
          if (axe && wide) await scan(page, tab)
        }
      })
    })
  }
}
