import { expect, test, type Page } from '@playwright/test'

// A first launch, end to end, signed out (guest, local only): the bedtime
// question, the timing check, the mental-math baseline, the first lesson,
// Pause and resume across a reload, then Stats and Settings. Answers are
// worked out from the prompt so both right and wrong feedback get shown.

const SHOTS = process.env.SHOTS // a folder: save screenshots there when set

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true, animations: 'disabled' })
}

/** The right answer for a mental-math prompt, as typed keys. */
function solve(prompt: string): string {
  const p = prompt.replace(/−/g, '-').replace(/,/g, '').replace(/\$/g, '')
  const digitRoot = (n: number) => (n === 0 ? 0 : 1 + ((Math.abs(n) - 1) % 9))
  const check = /^Does (.+) = (\d+) pass the digit-sum check\?$/.exec(p)
  if (check) {
    const sum = check[1].split('+').reduce((a, x) => a + Number(x), 0)
    return digitRoot(sum) === digitRoot(Number(check[2])) ? 'yes' : 'no'
  }
  const change = /^Change from (\d+) for ([\d.]+)$/.exec(p)
  let v: number
  if (change) v = Number(change[1]) - Number(change[2])
  else if (/^Double /.test(p)) v = 2 * Number(p.slice(7))
  else if (/^Half of /.test(p)) v = Number(p.slice(8)) / 2
  else v = Function(`return (${p.replace(/×/g, '*')})`)() as number
  return String(Math.round(v * 1000) / 1000).replace('-', '−')
}

async function answer(page: Page, right: boolean) {
  const prompt = (await page.locator('.prompt').first().textContent()) ?? ''
  let a = solve(prompt)
  if (!right) a = a === 'yes' ? 'no' : a === 'no' ? 'yes' : a === '1' ? '2' : '1'
  if (a === 'yes' || a === 'no') await page.getByRole('button', { name: a === 'yes' ? /^Yes/ : /^No/ }).click()
  else for (const ch of a) await page.keyboard.press(ch === '−' ? '-' : ch)
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict')).toBeVisible()
}

/** From a fresh Today to the first baseline item, copying the five numbers with the keyboard or the on-screen keypad. */
async function toBaseline(page: Page, by: 'keys' | 'pad' = 'keys') {
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
    for (const ch of n) {
      if (by === 'keys') await page.keyboard.press(ch)
      else await page.getByRole('button', { name: ch, exact: true }).click()
    }
    if (by === 'keys') await page.keyboard.press('Enter')
    else await page.getByRole('button', { name: /^Next/ }).click()
  }
  await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')
}

/** Answers right until a typed (not yes/no) item is on screen. */
async function toTypedItem(page: Page) {
  for (let i = 0; await page.getByRole('button', { name: /^Yes/ }).count(); i++) {
    if (i > 20) throw new Error('no typed item')
    await answer(page, true)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
  }
}

test.use({ viewport: { width: 390, height: 844 } })

test('first launch: baseline, first lesson, pause and resume, stats', async ({ page }) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('First, what you already know')
  await expect(page.getByText(/^About \d+ minutes: a quick mental-math check, then your first trick\.$/)).toBeVisible()
  await shot(page, '01-home-first')
  await expect(page.getByText('When’s bedtime on school nights?')).toBeVisible()
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await expect(page.getByText('When’s bedtime on school nights?')).toHaveCount(0)

  await page.getByRole('button', { name: 'Begin' }).click()
  await expect(page.getByRole('heading', { name: /timing check/ })).toBeVisible()
  await shot(page, '02-copy-intro')
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
    for (const ch of n) await page.keyboard.press(ch)
    if (i === 0) await shot(page, '03-copy-item')
    await page.keyboard.press('Enter')
  }

  // The baseline: answer most right, a few wrong, until its block ends.
  await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')
  let n = 0
  while (await page.locator('.prompt').count()) {
    await answer(page, n % 5 !== 3)
    if (n === 0) await shot(page, '04-item-right')
    if (n === 0 && await page.locator('.keypad').count()) await expect(page.locator('.keypad')).toHaveCSS('opacity', '0.45')
    if (n === 3) {
      await shot(page, '05-item-wrong')
      await page.getByRole('button', { name: 'I was right' }).click()
      await expect(page.getByRole('button', { name: 'Counted as right' })).toBeDisabled()
    }
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
    n++
    if (n > 60) throw new Error('the baseline never ended')
    if (await page.getByRole('heading', { name: /baseline done/ }).count()) break
  }
  await expect(page.getByRole('heading', { name: /baseline done/ })).toBeVisible()
  await shot(page, '06-baseline-done')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: /baseline done/ })).toHaveCount(0)

  // The first lesson (if the baseline left any trick to teach): explanation, then items.
  if (await page.locator('.worked').count()) {
    await shot(page, '07-explain')
    await page.keyboard.press('Enter')
    await expect(page.locator('.worked')).toHaveCount(0)
    await answer(page, true)
    await shot(page, '08-lesson-item')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
  }

  // Pause, reload (iOS closing the app), and carry on where it was.
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
  await shot(page, '09-home-paused')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
  await page.getByRole('button', { name: 'Resume' }).click()
  await expect(page.locator('.sess-head')).toBeVisible()
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'End this session' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Done for today')
  await shot(page, '10-home-done')

  await page.getByRole('link', { name: 'Stats' }).click()
  await expect(page.getByRole('heading', { name: 'Mental math' })).toBeVisible()
  await shot(page, '11-stats')
  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Questions to check' })).toBeVisible()
  await expect(page.getByText('Marked right.')).toBeVisible()
  // The confirmation shows where the button is, not scrolled off at the top.
  await page.getByRole('button', { name: 'Save a backup' }).click()
  await expect(page.getByText('Backup downloaded.')).toBeInViewport()
  // Announced: the status region was in the page, empty, before the message arrived.
  await expect(page.getByRole('status').filter({ hasText: 'Backup downloaded.' })).toHaveCount(1)
  await shot(page, '12-settings')
  expect(errors).toEqual([])
})

test('keys pressed while an answer is saved don’t change it', async ({ page }) => {
  await toBaseline(page)
  await toTypedItem(page)
  const right = solve((await page.locator('.prompt').first().textContent()) ?? '')
  const wrong = right === '1' ? '2' : '1'
  await page.keyboard.press(wrong)
  // Enter, then a digit in the same moment, before the answer has been saved.
  await page.evaluate(() => { for (const key of ['Enter', '6']) document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })) })
  await expect(page.locator('.verdict')).toBeVisible()
  await expect(page.locator('.yours')).toHaveText(`You wrote ${wrong}.`)
  await expect(page.locator('.answer')).toHaveText(wrong)
})

test('the timing check runs once on a device, whichever input it was typed with', async ({ page }) => {
  // A desktop browser expects the keyboard; the numbers are clicked on the keypad instead.
  await toBaseline(page, 'pad')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'End this session' }).click()
  await page.getByRole('button', { name: 'Start another' }).click()
  await expect(page.locator('.sess-head .block')).toBeVisible()
  await expect(page.locator('.sess-head .block')).not.toHaveText('Timing check')
})

test('Next stays on screen under long feedback on a short phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 })
  await toBaseline(page)
  await toTypedItem(page)
  await answer(page, false)
  await expect(page.locator('.feedback .steps')).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.getByRole('button', { name: /^Next/ })).toBeInViewport({ ratio: 1 })
})

test('“Hide for now” keeps the install tip away until the app is next opened', async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  })
  const page = await ctx.newPage()
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).click()
  const tip = page.getByText('Add Brainsmithing to your Home Screen.')
  await expect(tip).toBeVisible()
  await page.getByRole('button', { name: 'Hide for now' }).click()
  await expect(tip).toHaveCount(0)
  await page.getByRole('link', { name: 'Stats' }).click()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible()
  await expect(tip).toHaveCount(0)
  await page.reload()
  await expect(tip).toBeVisible()
  await ctx.close()
})

test('Enter after clicking a block-end choice goes on with that choice', async ({ page }) => {
  test.setTimeout(120_000)
  await toBaseline(page)
  // A few misses leave tricks to teach, so a lesson follows the baseline.
  for (let n = 0; !(await page.getByRole('heading', { name: /baseline done/ }).count()); n++) {
    if (n > 60) throw new Error('the baseline never ended')
    await answer(page, n % 4 !== 1)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
  }
  await page.keyboard.press('Enter')
  // A trick's page: short steps, then examples.
  await expect(page.locator('.how-to').first()).toBeVisible()
  await expect(page.locator('.worked').first()).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.locator('.worked')).toHaveCount(0)
  for (let n = 0; !(await page.getByRole('heading', { name: /done\.$/ }).count()); n++) {
    if (n > 30) throw new Error('the lesson never ended')
    await answer(page, true)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
  }
  const ended = (await page.getByRole('heading', { level: 1 }).textContent()) ?? ''
  await page.getByRole('radio', { name: 'Harder' }).click()
  await expect(page.getByRole('radio', { name: 'Harder' })).toBeChecked()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: ended })).toHaveCount(0)
})
