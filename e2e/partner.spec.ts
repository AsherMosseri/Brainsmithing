import { expect, test, type Page } from '@playwright/test'
import { TALKS } from '../src/gen/partner/bank.ts'
import { begin, ending, isOver, linesAt, say, type Talk, type Walk } from '../src/gen/partner/kit.ts'
import { KINDS, MATCHES } from '../src/gen/partner/matches.ts'
import { QUESTIONS } from '../src/subjects/ftc/debrief.ts'
import { headingOf, scan, unfold } from './helpers.ts'

// Coach's talks with a made-up partner, and After the match: a whole talk by tap
// and by key, leaving halfway, the four questions kept across a reload and copied
// into the evidence log, and a made-up match. Nobody in it is real.

/** A press this soon after the last is taken for the second half of a double tap. */
const SETTLE = 350
const [WREN] = TALKS

async function openCoach(page: Page) {
  await page.goto('/coach')
  await expect(page.getByRole('heading', { level: 1, name: 'Drive coach' })).toBeVisible()
  // A button inside a closed part has no role until it's open.
  await unfold(page)
}
async function meet(page: Page, t: Talk) {
  await openCoach(page)
  await page.getByRole('region', { name: 'Talk with a partner' }).getByRole('button', { name: new RegExp(`^${t.name}`) }).click()
  await expect(headingOf(page)).toHaveText(t.name)
  await page.waitForTimeout(SETTLE)
  await page.getByRole('button', { name: /^Start talking/ }).click()
  await expect(headingOf(page)).toHaveText(`${t.name}: “${t.start}”`)
}
const lines = (page: Page) => page.getByRole('group', { name: 'What do you say?' }).getByRole('button')
/** Picks the line at `i` in the talk's own order, wherever it's been shuffled to. */
async function pick(page: Page, t: Talk, w: Walk, i: number, by: 'tap' | 'key' = 'tap'): Promise<Walk> {
  const all = linesAt(t, w), x = all[Math.min(i, all.length - 1)]
  await expect(lines(page)).toHaveCount(all.length)
  await page.waitForTimeout(SETTLE)
  const b = lines(page).filter({ hasText: x.say })
  if (by === 'tap') await b.click()
  else {
    const shown = await lines(page).allTextContents()
    await page.keyboard.press(String(shown.findIndex((s) => s.startsWith(x.say)) + 1))
  }
  const next = say(t, w, x), now = next.turns.at(-1)!
  await expect(headingOf(page)).toHaveText(`${t.name}: “${now.they}”`)
  await expect(headingOf(page)).toBeFocused()
  await expect(page.locator('.pt-you')).toHaveText(`You: “${now.you}”`)
  return next
}
type Ev = { k: string; skill?: string; mark?: string; key?: string; val?: unknown }
const kept = (page: Page) => page.evaluate(() => new Promise<Ev[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('events').objectStore('events').getAll()
    q.onsuccess = () => { resolve(q.result as Ev[]); open.result.close() }
    q.onerror = () => reject(q.error)
  }
}))
const marks = async (page: Page) => (await kept(page)).filter((e) => e.k === 'mk' && e.skill?.startsWith('talk.')).map((e) => [e.skill, e.mark])
const fits = async (page: Page, where: string) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${where} scrolls sideways`).toBeLessThanOrEqual(0)
  for (const b of await page.locator('main button:visible, main summary:visible').all()) expect((await b.boundingBox())!.height, `${where}: ${await b.textContent()}`).toBeGreaterThanOrEqual(44)
}

test('a whole talk by tap: one exchange at a time, the plan said back, and how it stands', async ({ page }) => {
  await meet(page, WREN)
  let w = begin()
  while (!isOver(w)) {
    w = await pick(page, WREN, w, 0)
    if (w.turns.length === 3) {
      await page.getByText('The talk so far').click()
      await expect(page.locator('.pt-far li')).toHaveCount(5)
      await expect(page.locator('.pt-far li').first()).toHaveText(`Wren: “${WREN.start}”`)
      await scan(page, 'a talk')
    }
    // What was opened folds up again with the next exchange.
    if (w.turns.length === 4) await expect(page.locator('.pt-far')).not.toHaveAttribute('open')
  }
  await page.waitForTimeout(SETTLE)
  await page.getByRole('button', { name: /^See how it stands/ }).click()
  await expect(headingOf(page)).toHaveText('How it stands with Wren')
  await expect(headingOf(page)).toBeFocused()
  const e = ending(WREN, w)
  await expect(page.getByRole('region', { name: 'Settled' }).getByRole('listitem')).toHaveText(e.settled)
  await expect(page.getByRole('region', { name: 'One to try next time' })).toContainText(e.next)
  await scan(page, 'how it stands')
  expect(await marks(page)).toEqual([['talk.wren', 'placed']])
  await page.waitForTimeout(SETTLE)
  await page.getByRole('button', { name: /^Back to Coach/ }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Talk with a partner' })).toBeFocused()
  await expect(page.getByRole('button', { name: /^Wren.*done$/ })).toBeVisible()
})

test('by key: 1 to 4 pick a line, Enter goes on, Esc leaves; halfway keeps nothing and says nothing', async ({ page }) => {
  const t = TALKS[3]
  await meet(page, t)
  let w = await pick(page, t, begin(), 0, 'key')
  w = await pick(page, t, w, 1, 'key')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { level: 1, name: 'Drive coach' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await marks(page)).toEqual([])
  await expect(page.getByRole('region', { name: 'Talk with a partner' })).not.toContainText('done')
  // Opened again, it starts from the beginning.
  await meet(page, t)
  w = begin()
  while (!isOver(w)) w = await pick(page, t, w, 1, 'key')
  await page.waitForTimeout(SETTLE)
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).toHaveText(`How it stands with ${t.name}`)
})

test('a double tap picks one line, not two', async ({ page }) => {
  await meet(page, WREN)
  await page.waitForTimeout(SETTLE)
  await lines(page).nth(1).dblclick()
  await expect(page.locator('.pt-you')).toBeVisible()
  await page.getByText('The talk so far').click()
  await expect(page.locator('.pt-far li')).toHaveCount(1)
})

test('a double tap on the way out goes back to Coach, and opens nothing there', async ({ page }) => {
  await meet(page, WREN)
  let w = begin()
  while (!isOver(w)) w = await pick(page, WREN, w, 0)
  await page.waitForTimeout(SETTLE)
  await page.getByRole('button', { name: /^See how it stands/ }).click()
  await page.waitForTimeout(SETTLE)
  await page.getByRole('button', { name: /^Back to Coach/ }).dblclick()
  await page.waitForTimeout(SETTLE)
  await expect(page.getByRole('heading', { level: 1, name: 'Drive coach' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Talk with a partner' })).toBeFocused()
})

test('after the match: the day stays with what’s typed, a double tap logs one, and focus follows Delete and Undo', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2030-01-08T16:05:00'))
  await openCoach(page)
  const after = page.getByRole('region', { name: 'After the match' })
  await after.getByLabel('Day of the match').fill('2030-01-05')
  await after.getByLabel(QUESTIONS[0].ask).fill('Three tips and a park')
  await after.getByRole('button', { name: 'Practice on a made-up match' }).click()
  await expect(headingOf(page)).toHaveText(MATCHES[0].title)
  await page.keyboard.press('Escape')
  await expect(after.getByLabel('Day of the match')).toHaveValue('2030-01-05')
  await page.waitForTimeout(SETTLE)
  await after.getByRole('button', { name: 'Log this match' }).dblclick()
  await expect(after.getByRole('status')).toHaveText('Logged.')
  await expect(after.getByText('Answer at least one of these.')).toHaveCount(0)
  await expect(after.locator('.evidence li')).toHaveCount(1)
  await expect(after.locator('.evidence li')).toContainText('Jan 5, 2030')
  await after.getByRole('button', { name: /^Delete the match/ }).click()
  await expect(after.getByRole('button', { name: 'Undo' })).toBeFocused()
  await after.getByRole('button', { name: 'Undo' }).click()
  await expect(after.getByRole('heading', { name: 'After the match' })).toBeFocused()
})

test('after the match: one answer is enough, it’s there after a reload, and copies into the evidence log', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2030-01-08T16:05:00'))
  await openCoach(page)
  const after = page.getByRole('region', { name: 'After the match' }), log = page.getByRole('region', { name: 'Evidence log' })
  await after.getByRole('button', { name: 'Log this match' }).click()
  await expect(after.getByLabel(QUESTIONS[0].ask)).toBeFocused()
  await expect(after.getByText('Answer at least one of these.')).toBeVisible()
  await after.getByLabel(QUESTIONS[0].ask).fill('Three tips and a park')
  await after.getByLabel(QUESTIONS[1].ask).fill('Two tips. We ran out of time to park.')
  await after.getByRole('button', { name: 'Log this match' }).click()
  await expect(after.getByRole('status')).toHaveText('Logged.')
  await expect(after.getByLabel(QUESTIONS[0].ask)).toHaveValue('')
  await scan(page, 'after the match')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Drive coach' })).toBeVisible()
  await expect(after).toContainText('1 match')
  // The evidence log is still folded: copying opens it.
  await after.locator('summary').click()
  await after.getByRole('button', { name: /^Copy to the evidence log: the match from Jan 8, 2030/ }).click()
  await expect(log.getByLabel('What happened')).toBeFocused()
  await expect(log.getByLabel('What happened')).toHaveValue('Plan: Three tips and a park. What happened: Two tips. We ran out of time to park.')
  // Nothing is in the log until Add.
  await expect(log).toContainText('Nothing logged yet.')
  await log.getByRole('button', { name: 'Add' }).click()
  await expect(log.locator('.evidence li')).toHaveCount(1)
  await after.getByRole('button', { name: /^Delete the match/ }).click()
  await expect(after.locator('.evidence li')).toHaveCount(0)
  await after.getByRole('button', { name: 'Undo' }).click()
  await expect(after.locator('.evidence li')).toHaveCount(1)
})

test('a made-up match: a pick says what it gives you and can be changed, and nothing of it is kept', async ({ page }) => {
  await openCoach(page)
  const before = (await kept(page)).length, m = MATCHES[0]
  await page.getByLabel(QUESTIONS[2].ask).fill('Half a thought')
  await page.getByRole('button', { name: 'Practice on a made-up match' }).click()
  await expect(headingOf(page)).toHaveText(m.title)
  await page.waitForTimeout(SETTLE)
  await page.getByRole('button', { name: /^Look back at it/ }).click()
  for (const [i, q] of QUESTIONS.entries()) {
    await expect(headingOf(page)).toHaveText(q.ask)
    for (const k of [...KINDS].reverse()) {
      await page.getByRole('button', { name: m.asks[i][k][0] }).click()
      await expect(page.locator('.pt-back')).toHaveText(m.asks[i][k][1])
    }
    if (i === 0) await scan(page, 'a made-up match')
    await page.waitForTimeout(SETTLE)
    await page.getByRole('button', { name: /^(Next|See it together)/ }).click()
  }
  await expect(headingOf(page)).toHaveText('How it reads')
  await expect(page.locator('.pt-reads dd')).toHaveText(m.asks.map((a) => a.plain[0]))
  await page.waitForTimeout(SETTLE)
  await page.getByRole('button', { name: /^Back to Coach/ }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'After the match' })).toBeFocused()
  // What was typed for a real one is still there.
  await expect(page.getByLabel(QUESTIONS[2].ask)).toHaveValue('Half a thought')
  expect((await kept(page)).length).toBe(before)
})

test.describe('on the smallest phone', () => {
  test.use({ viewport: { width: 320, height: 568 } })
  test('nothing scrolls sideways, and everything to press is 44 px', async ({ page }) => {
    // Two whole talks, with a wait before each pick.
    test.setTimeout(60_000)
    // The longest thing anybody says is in one of these.
    for (const t of [WREN, TALKS[7]]) {
      await meet(page, t)
      let w = begin()
      await fits(page, `${t.name}, the start`)
      while (!isOver(w)) { w = await pick(page, t, w, 0); await fits(page, `${t.name}, ${w.turns.length}`) }
      await page.waitForTimeout(SETTLE)
      await page.getByRole('button', { name: /^See how it stands/ }).click()
      await fits(page, `${t.name}, the end`)
    }
    await openCoach(page)
    await fits(page, 'Coach, opened')
  })
})
