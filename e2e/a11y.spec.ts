import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { unfold } from './helpers.ts'

// Accessibility: an axe scan (WCAG 2.1 A and AA, plus axe's best practices such
// as one main landmark and a level-one heading) of every screen in light and
// dark, a run that uses only the keyboard, and where focus goes on each change.

async function scan(page: Page, where: string) {
  // Let motion (the feedback unfold) finish: axe reads colours mid-fade otherwise.
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity) // not the caret blink
    .map((a) => a.finished.catch(() => undefined))))
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  const found = r.violations.map((v) => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`)
  expect(found, found.join('\n')).toEqual([])
}

async function copyCheck(page: Page) {
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
    for (const ch of n) await page.keyboard.press(ch)
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')
}

for (const scheme of ['light', 'dark'] as const) {
  test(`every screen passes axe (${scheme})`, async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width: 390, height: 844 } })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await scan(page, 'home, first run')
    // The page's h1 (the plan) comes before the bedtime question's h2.
    expect(await page.locator('h1, h2').first().evaluate((h) => h.tagName)).toBe('H1')
    await page.getByRole('button', { name: 'Not now' }).click()
    await page.getByRole('button', { name: 'Begin' }).click()
    await expect(page.getByRole('heading', { name: /timing check/ })).toBeVisible()
    await scan(page, 'timing check intro')
    await page.getByRole('button', { name: /^Start/ }).click()
    await scan(page, 'timing check item')
    await copyCheck(page)
    await scan(page, 'item')
    const yesno = await page.getByRole('button', { name: /^Yes/ }).count()
    if (yesno) await page.getByRole('button', { name: /^Yes/ }).click()
    else await page.keyboard.press('1')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toBeVisible()
    await page.waitForTimeout(300) // let the keypad finish dimming
    await scan(page, 'feedback')
    // The live region reads the verdict, not the buttons under it.
    await expect(page.locator('.feedback [aria-live]')).toContainText(/Right\.|Not quite\./)
    await expect(page.locator('.feedback [aria-live] button')).toHaveCount(0)
    await page.keyboard.press('?')
    await scan(page, 'shortcut list')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
    await scan(page, 'home, paused')
    for (const tab of ['Stats', 'Coach', 'Settings']) {
      await page.getByRole('link', { name: tab }).click()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await scan(page, tab)
      // And with every part open.
      await unfold(page)
      await scan(page, `${tab}, unfolded`)
    }
    await page.getByRole('button', { name: /About/ }).click()
    await scan(page, 'about')
    await unfold(page)
    await scan(page, 'about, unfolded')
    // Licence texts open beside the app, never in place of it (a Home Screen app has no back button).
    await expect(page.getByRole('link', { name: 'licenses.txt' })).toHaveAttribute('target', '_blank')
    await ctx.close()
  })
}

test('the open section is marked by more than colour, and every tab is a 44 px target', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/stats')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const tabs = page.getByRole('navigation', { name: 'Sections' }).getByRole('link')
  await expect(tabs).toHaveCount(4)
  for (const tab of await tabs.all()) {
    const box = (await tab.boundingBox())!
    expect(box.height).toBeGreaterThanOrEqual(44)
    expect(box.width).toBeGreaterThanOrEqual(44)
  }
  await expect(page.getByRole('link', { name: 'Stats' })).toHaveCSS('text-decoration-line', 'underline')
  await expect(page.getByRole('link', { name: 'Today' })).toHaveCSS('text-decoration-line', 'none')
  // The header still fits on one row at 320 px.
  const head = (await page.locator('.home-head').boundingBox())!
  expect(head.width).toBeLessThanOrEqual(320)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('focus moves to each new screen’s heading or problem, and into and out of the key list', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).click()
  await page.getByRole('link', { name: 'Stats' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.getByRole('button', { name: 'Begin' }).click()
  await expect(page.getByRole('heading', { name: /timing check/ })).toBeFocused()
  await page.getByRole('button', { name: /^Start/ }).click()
  // Each number to copy takes focus, even from the Next button just pressed.
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('h1.prompt')).toBeFocused()
    const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
    for (const ch of n) await page.getByRole('button', { name: ch, exact: true }).click()
    await page.getByRole('button', { name: /^Next/ }).click()
  }
  await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')
  await expect(page.locator('h1.prompt')).toBeFocused()
  if (await page.getByRole('button', { name: /^Yes/ }).count()) await page.getByRole('button', { name: /^Yes/ }).click()
  else { await page.getByRole('button', { name: '1', exact: true }).click() }
  await page.getByRole('button', { name: /^Check/ }).click()
  await expect(page.locator('.verdict')).toBeVisible()
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.locator('.verdict')).toHaveCount(0)
  await expect(page.locator('h1.prompt')).toBeFocused()
  // The key list takes focus, and gives it back when it closes.
  await page.keyboard.press('?')
  await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('h1.prompt')).toBeFocused()
})

test('a session with the keyboard only', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible()
  await page.keyboard.press('Enter') // Enter on Today begins (Safari doesn't Tab to buttons by default)
  await expect(page.getByRole('heading', { name: /timing check/ })).toBeVisible()
  await page.keyboard.press('Enter')
  await copyCheck(page)
  // Key hints show now, but stay out of the buttons' names.
  await expect(page.getByRole('button', { name: 'Check', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('h1.prompt')).toBeFocused()
    const yesno = await page.getByRole('button', { name: /^Yes/ }).count()
    await page.keyboard.press(yesno ? '1' : '7')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
  }
  // Holding Enter checks once and stays on the feedback; it takes a fresh press to go on.
  const yesno = await page.getByRole('button', { name: /^Yes/ }).count()
  await page.keyboard.press(yesno ? '1' : '7')
  await page.keyboard.down('Enter')
  await expect(page.locator('.verdict')).toBeVisible()
  for (let i = 0; i < 3; i++) await page.keyboard.down('Enter') // auto-repeats
  await page.waitForTimeout(200)
  await expect(page.locator('.verdict')).toBeVisible()
  await page.keyboard.up('Enter')
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('no blinking caret, and transitions are 120 ms or less', async ({ page }) => {
    await page.goto('/')
    await page.locator('form').getByRole('button', { name: 'Not now' }).click()
    await page.getByRole('button', { name: 'Begin' }).click()
    await page.getByRole('button', { name: /^Start/ }).click()
    await expect(page.locator('.caret')).toHaveCSS('animation-name', 'none')
    await copyCheck(page)
    await page.keyboard.press('1')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toBeVisible()
    if (await page.locator('.keypad').count()) await expect(page.locator('.keypad')).toHaveCSS('transition-duration', '0.12s')
  })
})
