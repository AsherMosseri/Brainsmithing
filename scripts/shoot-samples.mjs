// Dev helper: screenshots of the /samples pages. Usage: node scripts/shoot-samples.mjs <outDir> [baseUrl]
import { webkit } from '@playwright/test'
const out = process.argv[2]
const base = process.argv[3] || 'http://localhost:4173'
const browser = await webkit.launch()
const errors = []
async function shot(slug, { w, h, dark, screen, answer }, name) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: dark ? 'dark' : 'light', hasTouch: w < 900 })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(`${slug} ${name}: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${slug} ${name}: ${m.text()}`) })
  await page.goto(`${base}/samples/${slug}/`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  if (screen === 'session') {
    await page.click('#begin')
    if (answer) {
      for (const d of answer) await page.click(`[data-key="${d}"]`)
      await page.click('#check')
      await page.waitForTimeout(500)
    }
  }
  await page.screenshot({ path: `${out}/${slug}-${name}.png` })
  await ctx.close()
}
for (const slug of ['a', 'b', 'c']) {
  await shot(slug, { w: 390, h: 844 }, 'phone-home-light')
  await shot(slug, { w: 390, h: 844, dark: true, screen: 'session', answer: '1200' }, 'phone-right-dark')
  await shot(slug, { w: 1180, h: 820, screen: 'session', answer: '1250' }, 'ipad-wrong-light')
}
await browser.close()
console.log(errors.length ? errors.join('\n') : 'no page errors')
