import { expect, test } from '@playwright/test'

// Screenshots for a look-over (not assertions about pixels): phone, iPad and
// Mac sizes in light and dark. Runs only when SHOTS names a folder.

const SHOTS = process.env.SHOTS
const SIZES = [
  { name: 'phone-dark', viewport: { width: 390, height: 844 }, colorScheme: 'dark' as const },
  { name: 'ipad-light', viewport: { width: 820, height: 1180 }, colorScheme: 'light' as const },
  { name: 'mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' as const },
  { name: 'zoom200', viewport: { width: 320, height: 568 }, colorScheme: 'light' as const },
]

for (const size of SIZES) {
  test(`looks: ${size.name}`, async ({ browser }) => {
    test.skip(!SHOTS, 'set SHOTS to a folder to take screenshots')
    const ctx = await browser.newContext({ viewport: size.viewport, colorScheme: size.colorScheme })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.screenshot({ path: `${SHOTS}/${size.name}-1-home.png`, animations: 'disabled' })
    await page.getByRole('button', { name: 'Not now' }).click()
    await page.getByRole('button', { name: 'Begin' }).click()
    await page.getByRole('button', { name: /^Start/ }).click()
    for (let i = 0; i < 5; i++) {
      await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
      const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
      for (const ch of n) await page.getByRole('button', { name: ch, exact: true }).click()
      await page.getByRole('button', { name: /^Next/ }).click()
    }
    await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')
    const yesno = await page.getByRole('button', { name: /^Yes/ }).count()
    if (yesno) await page.getByRole('button', { name: /^No/ }).click()
    else { await page.getByRole('button', { name: '1', exact: true }).click(); await page.getByRole('button', { name: '7', exact: true }).click() }
    await page.screenshot({ path: `${SHOTS}/${size.name}-2-typed.png`, animations: 'disabled' })
    await page.getByRole('button', { name: /^Check/ }).click()
    await expect(page.locator('.verdict')).toBeVisible()
    await page.screenshot({ path: `${SHOTS}/${size.name}-3-feedback.png`, animations: 'disabled' })
    await page.getByRole('button', { name: /^Pause/ }).click()
    await page.screenshot({ path: `${SHOTS}/${size.name}-4-paused.png`, animations: 'disabled' })
    await ctx.close()
  })
}
