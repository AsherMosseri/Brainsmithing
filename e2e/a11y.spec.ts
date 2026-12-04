import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Accessibility: an axe scan (WCAG 2.1 A and AA) of every screen in light and
// dark, and a run that uses only the keyboard.

async function scan(page: Page, where: string) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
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
    await scan(page, 'home, first run')
    await page.getByRole('button', { name: 'Not now' }).click()
    await page.getByRole('button', { name: 'Begin' }).click()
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
    await page.keyboard.press('?')
    await scan(page, 'shortcut list')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
    await scan(page, 'home, paused')
    for (const tab of ['Stats', 'Settings']) {
      await page.getByRole('link', { name: tab }).click()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await scan(page, tab)
    }
    await page.getByRole('button', { name: /About/ }).click()
    await scan(page, 'about')
    await ctx.close()
  })
}

test('a session with the keyboard only', async ({ page }) => {
  await page.goto('/')
  // Tab to Begin (past the bedtime form) and press Enter.
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab')
    if (await page.evaluate(() => document.activeElement?.textContent === 'Begin')) break
  }
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: /timing check/ })).toBeVisible()
  await page.keyboard.press('Enter')
  await copyCheck(page)
  for (let i = 0; i < 3; i++) {
    const yesno = await page.getByRole('button', { name: /^Yes/ }).count()
    await page.keyboard.press(yesno ? '1' : '7')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
  }
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
})
