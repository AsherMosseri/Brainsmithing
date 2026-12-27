import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, scan, unfold } from './helpers'
import { TITLES } from '../src/ui/lessons/titles.ts'

// "Go over a few", from its row on Today: not there with nothing ready, a sitting
// with a miss and the lesson behind it, stopping part-way, one with no network,
// and how it fits a phone at twice the text size. Which questions come up is
// for the unit tests; nothing is kept on the device to read them from.

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, ...(typeof name === 'string' ? { exact: true } : {}) })
const row = (page: Page) => button(page, 'Go over a few')
const next = (page: Page) => button(page, /^(Next|Finish)/)
const from = (page: Page) => page.locator('#jv-from')
const reviews = async (page: Page) => (await logOf(page)).filter((e) => e.k === 'at' && (e.blk === 'review' || e.blk === 'retry') && !e.skill!.startsWith('mm.'))

type Screen = keyof typeof TITLES
/** The first lessons of these subjects, finished 40 days before. */
const finished = (now: Date, of: Partial<Record<Screen, number>>) => Object.entries(of).flatMap(([screen, n]) => TITLES[screen as Screen].slice(0, n)).flatMap(({ id }, i) => {
  const t = now.getTime() - 40 * 86_400_000 + i * 1000
  return [{ k: 'mk', t, skill: id, mark: 'started' }, { k: 'at', t: t + 1, skill: id, gen: `${id}@1`, seed: 1, tier: 8, prompt: 'q', ans: '1', resp: '1', ok: true, ms: 1000, b: 0, g: 3, vis: true, blk: 'lesson', inp: 'kbd' }, { k: 'mk', t: t + 2, skill: id, mark: 'passed' }]
})
const seeded = (page: Page, of: Partial<Record<Screen, number>>, settings = {}, now = MONDAY(17)) => afterASession(page, now, settings, finished(now, of))
const giveUp = async (page: Page) => { await button(page, 'Show me').click(); await expect(next(page)).toBeFocused() }

test('no row with nothing ready, and by its address it’s Today', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await expect(row(page)).toHaveCount(0)
  await page.goto('/go-over')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

test('not there after bedtime, by address either', async ({ page }) => {
  await seeded(page, { money: 3 }, { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } }, MONDAY(22, 30))
  await expect(row(page)).toHaveCount(0)
  await page.goto('/go-over')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

for (const scheme of ['light', 'dark'] as const) test.describe(`a phone, ${scheme}`, () => {
  test.use({ viewport: { width: 390, height: 844 }, colorScheme: scheme, hasTouch: true, reducedMotion: 'reduce' })
  const look = async (page: Page, where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }

  test('a sitting to its end: each question from another subject, a miss with its lesson, and the row gone after', async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await seeded(page, { money: 1, thinking: 1, java: 1 })
    await expect(page.locator('#more-over')).toHaveText('A short mix from lessons you’ve finished')
    await look(page, 'Today, with the row')
    await row(page).click()
    await expect(page.locator('.count')).toHaveText('1 of 3')
    await expect(headingOf(page)).toBeFocused()

    const subjects: string[] = [], asks: string[] = []
    // Three to begin with, and each one missed comes back once.
    for (let i = 0; i < 6; i++) {
      await expect(page.locator('.count')).toHaveText(new RegExp(`^${i + 1} of `))
      subjects.push((await from(page).textContent())!)
      asks.push(`${await headingOf(page).textContent()} ${await page.locator('.jv-scroll').textContent()}`)
      if (i < 3) await look(page, `a question from ${subjects[i]}`)
      await giveUp(page)
      if (i === 0) {
        await look(page, 'a missed question')
        const ask = await headingOf(page).textContent()
        await button(page, 'See the lesson').click()
        await expect(headingOf(page)).toHaveText(TITLES[({ Money: 'money', 'Clear thinking': 'thinking', Java: 'java' } as const)[subjects[0] as 'Money']][0].title)
        await look(page, 'the lesson behind it')
        await button(page, /^Back to the question/).click()
        await expect(headingOf(page)).toHaveText(ask!)
        await expect(next(page)).toBeFocused()
      }
      await next(page).click()
    }
    expect([...subjects.slice(0, 3)].sort()).toEqual(['Clear thinking', 'Java', 'Money'])
    expect(new Set(asks).size).toBe(6)
    await expect(headingOf(page)).toHaveText('That’s a few gone over.')
    await look(page, 'the end')
    const log = await reviews(page)
    expect(log).toHaveLength(6)
    expect(log.map((e) => e.skill!.split('.')[0]).slice(0, 3).sort()).toEqual(['cs', 'logic', 'mo'])

    // A missed lesson opens on its own page, and there's nothing left to go over.
    await button(page, TITLES.money[0].title).click()
    await expect(headingOf(page)).toHaveText(TITLES.money[0].title)
    await page.goto('/')
    await expect(button(page, 'Lessons')).toBeVisible()
    await expect(row(page)).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('stopped part-way, what’s answered is kept and the rest is still there', async ({ page }) => {
    await seeded(page, { money: 2, sat: 2 })
    await row(page).click()
    await giveUp(page)
    await next(page).click()
    await expect(page.locator('.count')).toHaveText(/^2 of /)
    // Answered, and left without Next.
    await giveUp(page)
    await button(page, /^Stop/).click()
    await expect(page.locator('.plan-line')).toBeVisible()
    await expect.poll(async () => (await reviews(page)).length).toBe(2)
    await row(page).click()
    await expect(page.locator('.count')).toHaveText('1 of 2')
    // Left by Back before an answer: nothing more is kept.
    await page.goBack()
    await expect(row(page)).toBeVisible()
    expect(await reviews(page)).toHaveLength(2)
  })

  test('at twice the text size, nothing is wider than the screen', async ({ page }) => {
    await seeded(page, { money: 1, sources: 1 })
    const big = () => page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 36px !important }' })
    await big()
    await fits(page, 'Today'); await targets(page, 'Today')
    await row(page).click()
    await expect(page.locator('.count')).toHaveText('1 of 2')
    for (let i = 0; i < 4; i++) { await fits(page, `question ${i + 1}`); await giveUp(page); await fits(page, `question ${i + 1}, missed`); await targets(page, `question ${i + 1}, missed`); await next(page).click() }
    await expect(headingOf(page)).toHaveText('That’s a few gone over.')
    await fits(page, 'the end'); await targets(page, 'the end')
  })
})

test('Stats has the subjects that were started, folded, and About whose trademark FTC is', async ({ page }) => {
  await seeded(page, { money: 2, java: 1 })
  await page.getByRole('link', { name: 'Stats' }).click()
  await expect(page.locator('#st-lessons')).toBeVisible()
  await unfold(page)
  await expect(page.getByText(`2 of ${TITLES.money.length} lessons finished`)).toBeVisible()
  await expect(page.getByText(`1 of ${TITLES.java.length} lessons finished`)).toBeVisible()
  await scan(page, 'Stats with lessons')
  await page.goto('/about')
  await expect(page.getByText('This app isn’t connected with FIRST. FIRST Tech Challenge is FIRST’s trademark.')).toBeVisible()
})

test('works with no network, though none of its subjects was ever opened', async ({ page, context }) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
  await seeded(page, { history: 1, italian: 1 })
  await context.setOffline(true)
  await row(page).click()
  await giveUp(page)
  await next(page).click()
  await expect(page.locator('.count')).toHaveText(/^2 of /)
  await context.setOffline(false)
})
