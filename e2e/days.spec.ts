import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { blockOf, enter, enterRight, headingOf, pictureOf, promptOf, scan, solve, toQuestion, writePiece } from './helpers'

// Three days of real use, moving the clock between them. Day 1: the bedtime
// question, the timing check, the baseline and the first lesson. Day 2, which
// also has the first part of the math check: a warm-up item and its twin are missed (so the trick comes back as a retry
// later that session), a block is rated Harder, and the plan runs to Done.
// Day 3, after bedtime: Today offers light review only, in dark, and the
// missed trick is due in it. Each kind of screen gets an axe scan the first
// time it shows, in light on the phone and dark on the Mac.

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

type Kind = 'item' | 'wrong' | 'twin' | 'retry-note' | 'self' | 'explain' | 'rated-end' | 'end' | 'done'

interface Day {
  /**
   * Missing on purpose: 'seek' misses the next mental-math warm-up item; when
   * a twin follows, 'twin' misses that too; then 'done'. A decoy has no twin,
   * and neither has a probe, so after one it keeps seeking.
   */
  miss?: 'seek' | 'twin' | 'done'
  /** What was seen, for the checks after. */
  seen: Partial<Record<Kind, number>>
  labels: Set<string>
  rated?: boolean
}

const scanned = new Set<string>()
async function once(page: Page, key: string) {
  if (scanned.has(key)) return
  scanned.add(key)
  await scan(page, key)
}

const wrongFor = (right: string) => (right === 'yes' ? 'no' : right === 'no' ? 'yes' : right === '1' ? '2' : '1')

/** Plays one screen; false once the session is done. */
async function step(page: Page, day: Day): Promise<boolean> {
  const note = (k: Kind) => { day.seen[k] = (day.seen[k] ?? 0) + 1 }
  if (await page.getByRole('heading', { name: 'Done for today.' }).count()) {
    note('done')
    await once(page, 'done')
    return false
  }
  if (await writePiece(page)) return true
  await toQuestion(page)
  const label = (await blockOf(page).textContent()) ?? ''
  day.labels.add(label)
  const before = (await headingOf(page).textContent()) ?? ''
  if (await page.getByRole('button', { name: /^Show answer/ }).count()) {
    note('self')
    await page.getByRole('button', { name: /^Show answer/ }).click()
    await page.getByRole('button', { name: /^Got it/ }).click()
    await expect(page.locator('.verdict')).toHaveText('Got it.')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
    return true
  }
  if (await page.getByRole('button', { name: /^Check/ }).count()) {
    note('item')
    await once(page, `item ${label}`)
    const right = solve(await promptOf(page), await pictureOf(page))
    const miss = right !== null && ((day.miss === 'seek' && label === 'Warm-up') || day.miss === 'twin')
    if (miss) await enter(page, wrongFor(right))
    else if (!(await enterRight(page))) await enter(page, '1')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toBeVisible()
    if (miss) {
      note('wrong')
      await once(page, 'wrong feedback')
    }
    const twin = (await page.getByText('One more like it comes next.').count()) > 0
    if (twin) note('twin')
    if (miss) day.miss = day.miss === 'twin' ? 'done' : twin ? 'twin' : 'seek'
    if (await page.getByText('It comes back later in this session.').count()) {
      note('retry-note')
      await once(page, 'retry note')
    }
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
    return true
  }
  if (await page.getByRole('radiogroup', { name: 'Next time, make it' }).count()) {
    note('rated-end')
    await once(page, 'rated block end')
    if (!day.rated) {
      await page.getByRole('radio', { name: 'Harder' }).click()
      await expect(page.getByRole('radio', { name: 'Harder' })).toHaveAttribute('aria-checked', 'true')
      day.rated = true
    }
  } else if (await page.getByRole('button', { name: /^Continue/ }).count() && (await headingOf(page).textContent())?.endsWith('done.')) {
    note('end')
  } else {
    note('explain')
    await once(page, `explain ${label}`)
  }
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).not.toHaveText(before)
  return true
}

async function play(page: Page, day: Day) {
  for (let i = 0; await step(page, day); i++) if (i > 250) throw new Error('the session never ended')
}

/** Every event on this device, from Settings' backup. */
async function events(page: Page): Promise<{ k: string; blk?: string; skill?: string; g?: number | null; mark?: string }[]> {
  await page.getByRole('link', { name: 'Settings' }).click()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a backup' }).click()])
  const json = JSON.parse(gunzipSync(await readFile((await dl.path())!)).toString('utf8'))
  await page.getByRole('link', { name: 'Today' }).click()
  return json.events
}

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

  test('three days: a missed trick comes back as a retry, then in light review the next night', async ({ page }) => {
    test.setTimeout(240_000)
    scanned.clear()
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    // Monday 5:00 pm. The default school-night bedtime is 10:00 pm.
    await page.clock.install({ time: new Date(2027, 0, 4, 17, 0) })
    await page.goto('/')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.getByRole('button', { name: 'Begin' }).click()
    await page.getByRole('button', { name: /^Start/ }).click()
    for (let i = 0; i < 5; i++) {
      await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
      for (const ch of ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')) await page.keyboard.press(ch)
      await page.keyboard.press('Enter')
    }
    const day1: Day = { seen: {}, labels: new Set() }
    await play(page, day1)
    expect(day1.labels).toContain('Getting a baseline')
    await page.getByRole('button', { name: 'Back to today' }).click()

    // Day 2: miss mental-math warm-up items until one has a twin, and miss the twin too.
    await page.clock.setSystemTime(new Date(2027, 0, 5, 17, 0))
    await page.reload()
    await page.getByRole('radio', { name: '20 min' }).click()
    await once(page, 'today')
    const day2: Day = { seen: {}, labels: new Set(), miss: 'seek' }
    await page.getByRole('button', { name: 'Begin' }).click()
    await play(page, day2)
    expect(day2.miss).toBe('done')
    expect(day2.labels).toContain('Math check')
    expect(day2.seen.wrong).toBeGreaterThanOrEqual(2)
    expect(day2.seen.twin).toBeGreaterThanOrEqual(1)
    expect(day2.seen['retry-note']).toBeGreaterThanOrEqual(1)
    expect(day2.seen['rated-end']).toBeGreaterThanOrEqual(1)
    expect(day2.seen.done).toBe(1)
    await page.getByRole('button', { name: 'Back to today' }).click()
    const ev2 = await events(page)
    const retries = ev2.filter((e) => e.blk === 'retry')
    expect(retries.length).toBeGreaterThanOrEqual(1)
    const missedTrick = retries[0].skill!
    // The twin's miss gave the trick a card (Again), due tomorrow.
    expect(ev2.some((e) => e.k === 'at' && e.skill === missedTrick && e.g === 1)).toBe(true)

    // Day 3, after bedtime: light review only, in dark, and the missed trick is due in it.
    await page.clock.setSystemTime(new Date(2027, 0, 6, 22, 30))
    await page.reload()
    await expect(page.locator('.plan-line')).toHaveText('Light review')
    await expect(page.locator('.plan-time').first()).toHaveText(/^About .*, then done for today\.$/)
    // In the line, or in the fold when there's a lot due.
    await expect(page.locator('.plan')).toContainText(/\d tricks?/)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await once(page, 'today after bedtime')
    const day3: Day = { seen: {}, labels: new Set() }
    const from = ev2.length
    await page.getByRole('button', { name: 'Begin' }).click()
    await play(page, day3)
    expect(day3.labels).toEqual(new Set(['Review']))
    await page.getByRole('button', { name: 'Back to today' }).click()
    const ev3 = (await events(page)).slice(from)
    const graded = ev3.filter((e) => e.k === 'at' && e.skill === missedTrick && e.g !== null && e.g !== undefined)
    expect(graded.length, `${missedTrick} was reviewed and graded on day 3`).toBe(1)
    expect(errors).toEqual([])
  })
})
