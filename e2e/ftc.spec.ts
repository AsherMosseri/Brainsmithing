import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// FTC in a real session: day 1 is mental math's baseline, then the clock moves
// a day and the session teaches new FTC cards, runs a dive, and recalls the
// cards at the end. Mental-math items are answered right (worked out from the
// prompt); FTC items get a guess, so their worked steps show.

const SHOTS = process.env.SHOTS

// Phone, 200% text (a 640-wide window at 2x is 320 CSS pixels), iPad and Mac, light and dark.
const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'zoom200', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'iPad-dark', viewport: { width: 820, height: 1180 }, colorScheme: 'dark' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const
let cell: string = CELLS[0].name

/** A screenshot (when SHOTS is set), a check that nothing scrolls sideways, and an axe scan. */
async function look(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${cell}-${name}.png`, fullPage: true, animations: 'disabled' })
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${name} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
  // Scrolled to the end, nothing is left under the sticky action bar (one column only).
  const hidden = await page.evaluate(() => {
    if (window.innerWidth >= 900) return 0
    window.scrollTo(0, document.documentElement.scrollHeight)
    const bar = document.querySelector('.actionbar')
    const leaves = [...document.querySelectorAll('.item *')].filter((e) => e.children.length === 0 && e.getBoundingClientRect().height > 0)
    const bottom = Math.max(...leaves.map((e) => e.getBoundingClientRect().bottom))
    const gap = bar && leaves.length ? bottom - bar.getBoundingClientRect().top : 0
    window.scrollTo(0, 0)
    return gap
  })
  expect(hidden, `${name}: ${hidden}px of the content is under the action bar`).toBeLessThanOrEqual(0)
  await scan(page, name)
}

async function scan(page: Page, where: string) {
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
    .map((a) => a.finished.catch(() => undefined))))
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  const found = r.violations.map((v) => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`)
  expect(found, found.join('\n')).toEqual([])
}

/** A mental-math prompt's answer as keys, or null for anything else (FTC items). */
function solve(prompt: string): string | null {
  const p = prompt.replace(/−/g, '-').replace(/,/g, '').replace(/\$/g, '')
  const change = /^Change from (\d+) for ([\d.]+)$/.exec(p)
  let v: number
  if (change) v = Number(change[1]) - Number(change[2])
  else if (/^Double \d/.test(p)) v = 2 * Number(p.slice(7))
  else if (/^Half of \d/.test(p)) v = Number(p.slice(8)) / 2
  else if (/^[\d\s+\-×*/().]+$/.test(p)) v = Function(`return (${p})`)() as number
  else return null
  return String(Math.round(v * 1000) / 1000)
}

const block = (page: Page) => page.locator('.sess-head .block')
const h1 = (page: Page) => page.locator('main h1')

/** Seen on day 2, for the checks at the end. */
interface Seen { teach: number; self: number; dive: number; diveExplain: number; recall: number }

/** One screen of a session; false once it's done. */
async function step(page: Page, seen?: Seen): Promise<boolean> {
  if (await page.getByRole('heading', { name: 'Done for today.' }).count()) return false
  const label = (await block(page).textContent()) ?? ''
  const before = (await h1(page).textContent()) ?? ''
  if (await page.getByRole('button', { name: /^Show answer/ }).count()) {
    if (seen && seen.self === 0) await look(page, 'ftc-03-self-card')
    await page.getByRole('button', { name: /^Show answer/ }).click()
    await expect(page.getByRole('group', { name: 'How did it go?' })).toBeVisible()
    if (seen && seen.self === 0) await look(page, 'ftc-04-self-revealed')
    await page.getByRole('button', { name: /^Got it/ }).click()
    await expect(page.locator('.verdict')).toHaveText('Got it.')
    if (seen) { seen.self++; if (label === 'Quick check') seen.recall++ }
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
    return true
  }
  if (await page.getByRole('button', { name: /^Check/ }).count()) {
    const prompt = (await page.locator('.prompt').first().textContent()) ?? ''
    if (await page.getByRole('button', { name: /^Yes/ }).count()) await page.getByRole('button', { name: /^Yes/ }).click()
    else for (const ch of solve(prompt) ?? '1') await page.keyboard.press(ch === '-' ? '-' : ch)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toBeVisible()
    if (seen && label === 'FTC practice') {
      if (seen.dive === 0) await look(page, 'ftc-06-dive-feedback')
      seen.dive++
    }
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
    return true
  }
  // A teaching screen or a block's end.
  if (seen && label === 'New FTC card') {
    if (seen.teach === 0) await look(page, 'ftc-02-teach')
    seen.teach++
  }
  if (seen && label === 'FTC practice' && await page.getByText('Worked example').count()) {
    if (seen.diveExplain === 0) await look(page, 'ftc-05-dive-example')
    seen.diveExplain++
  }
  await page.keyboard.press('Enter')
  await expect(h1(page)).not.toHaveText(before)
  return true
}

for (const c of CELLS) test.describe(c.name, () => {
test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

test('day 2: new FTC cards taught, a dive, and the cards recalled at the end', async ({ page }) => {
  cell = c.name
  test.setTimeout(240_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.clock.install({ time: new Date(2027, 0, 4, 17, 0) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
    for (const ch of n) await page.keyboard.press(ch)
    await page.keyboard.press('Enter')
  }
  await expect(block(page)).toHaveText('Getting a baseline')
  for (let i = 0; await step(page); i++) if (i > 200) throw new Error('day 1 never ended')
  await page.getByRole('button', { name: 'Back to today' }).click()

  await page.clock.setSystemTime(new Date(2027, 0, 5, 17, 0))
  await page.reload()
  await expect(page.getByText(/new FTC card/)).toBeVisible()
  // At 10 minutes the lesson still in progress fills the deep part; 20 leaves room for the dive.
  await page.getByRole('radio', { name: '20 min' }).click()
  await expect(page.getByText(/then FTC practice/)).toBeVisible()
  await look(page, 'ftc-01-today')
  await page.getByRole('button', { name: 'Begin' }).click()
  const seen: Seen = { teach: 0, self: 0, dive: 0, diveExplain: 0, recall: 0 }
  for (let i = 0; await step(page, seen); i++) if (i > 200) throw new Error('day 2 never ended')
  expect(seen.teach).toBeGreaterThan(0)
  expect(seen.recall).toBe(seen.teach)
  expect(seen.diveExplain).toBeGreaterThan(0)
  expect(seen.dive).toBeGreaterThan(2)
  // Stats: an FTC part next to mental math, counting today's cards and practice.
  await page.getByRole('button', { name: 'Back to today' }).click()
  await page.getByRole('link', { name: 'Stats' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'FTC drive coaching' })).toBeVisible()
  await expect(page.locator('.rows li').filter({ hasText: 'Started' })).toContainText(new RegExp(`^Started${seen.teach} of \\d+$`))
  await expect(page.getByRole('heading', { level: 3, name: 'Practice' })).toBeVisible()
  await look(page, 'ftc-07-stats')
  expect(errors).toEqual([])
})
})
