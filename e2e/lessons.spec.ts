import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, planOf, scan, unfold } from './helpers'
import { EARLIER, give, giveRight, LANGS, PEOPLE, questionOf, SCIENCE, sittingOf, SUBJECTS, WORLD, wrongTo, type Subject } from './lessons-answers'

// The Lessons page, and the plain subjects, Money and the rest, opened
// from it: a lesson started at phone size with a wrong answer and right ones,
// leaving and coming back, with no network, and every kind of question's look in
// light and dark. What counts as right is for the unit tests.

const verdict = (page: Page) => page.locator('.verdict')
const check = (page: Page) => page.getByRole('button', { name: /^Check(\s*Enter)?$/ })
const next = (page: Page) => page.getByRole('button', { name: /^(Next|Finish)/ })
const lessons = (page: Page) => page.getByRole('button', { name: 'Lessons', exact: true })
/** The list, in its order. */
const NAMES = ['Spanish', 'Spanish reading', 'Spanish by ear', 'Italian', 'Italian by ear', 'Java', 'Small programs', 'How computers work', 'Money', 'Business', 'Everyday skills', 'Speaking and people', 'Out loud', 'Handwriting', 'Clear thinking', 'Geography', 'Maps and flags', 'History', 'Biology', 'Chemistry', 'Physics', 'Earth and space', 'Engineering', 'SAT', 'Sources and short answers']
const subject = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function open(page: Page, x: Subject) {
  await lessons(page).click()
  await expect(headingOf(page)).toHaveText('Lessons')
  await subject(page, x.name).click()
  await expect(headingOf(page)).toHaveText(x.name)
}
async function begin(page: Page, x: Subject) {
  await open(page, x)
  await page.getByRole('button', { name: 'Open the lesson' }).click()
  await expect(headingOf(page)).toHaveText(x.bank.skills[0].title)
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  await expect(check(page)).toBeDisabled()
}

test('there from the first day, by address too', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/')
  await expect(page.locator('.plan-line')).toBeVisible()
  await lessons(page).click()
  await expect(headingOf(page)).toHaveText('Lessons')
  for (const x of SUBJECTS) {
    await page.goto(`/${x.screen}`)
    await expect(headingOf(page)).toHaveText(x.name)
    await expect(page).toHaveURL(new RegExp(`/${x.screen}$`))
  }
})

test('not there after bedtime, by address either', async ({ page }) => {
  test.setTimeout(120_000)
  await afterASession(page, MONDAY(22, 30), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  await expect(lessons(page)).toHaveCount(0)
  await expect(page.getByText('Whenever you like')).toHaveCount(0)
  for (const path of ['/lessons', '/aloud', '/hand', '/programs', ...SUBJECTS.map((x) => `/${x.screen}`)]) {
    await page.goto(path)
    await expect(page.locator('.plan-line')).toBeVisible()
    await expect(page).toHaveURL(/\/$/)
  }
})

test.describe('at phone size', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true })

  test('Lessons lists the twenty-two, Small programs, Out loud and Handwriting under six headings, and opens each; Today has one way in', async ({ page }) => {
    test.setTimeout(120_000)
    await afterASession(page, MONDAY(17))
    await expect(subject(page, 'Java')).toHaveCount(0)
    await expect(subject(page, 'Spanish')).toHaveCount(0)
    await lessons(page).click()
    await expect(page.locator('.jv-subject')).toHaveText(NAMES)
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Languages', 'Computers', 'Everyday life', 'The world', 'Science and engineering', 'Tests'])
    for (const [screen, title] of [['java', 'Making a variable'], ['spanish', 'Hablo, comes, vive'], ...SUBJECTS.map((x) => [x.screen, x.bank.skills[0].title])]) { await expect(page.locator(`#ls-${screen}-is`)).toBeVisible(); await expect(page.locator(`#ls-${screen}-up`), title).toHaveCount(0) }
    for (const name of NAMES) {
      await subject(page, name).click()
      await expect(headingOf(page)).toHaveText(name)
      await page.goBack()
      await expect(headingOf(page)).toHaveText('Lessons')
    }
    await page.getByRole('button', { name: /^Today/ }).click()
    await expect(page.locator('.plan-line')).toBeVisible()
  })

  for (const x of SUBJECTS) {
    test(`${x.name}: a lesson with a wrong answer first, left half-way and come back to, to its end`, async ({ page }) => {
      test.setTimeout(120_000)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await afterASession(page, MONDAY(17))
      const plan = await planOf(page).textContent()
      await begin(page, x)
      // Wrong: a pick shows the answer at once, something typed gets one more try.
      const p = await questionOf(page, x), typed = p.kind === 'number' || p.kind === 'word'
      await give(page, p, wrongTo(p))
      await check(page).click()
      await expect(verdict(page)).toHaveText(typed ? 'Not yet.' : 'Not quite.')
      if (typed) { await page.getByRole('button', { name: 'Show me' }).click() }
      await expect(page.getByText(p.why.replaceAll('`', ''))).toBeVisible()
      await expect(page.getByText('Another one like it comes at the end.')).toBeVisible()
      await next(page).click()
      // Right.
      await giveRight(page, x)
      await check(page).click()
      await expect(verdict(page)).toHaveText('Right.')
      await next(page).click()
      // Away and back, after a reload too: the same question.
      await expect(page.locator('.count')).toHaveText(/^3 of /)
      const ask = await headingOf(page).textContent()
      await page.getByRole('button', { name: /^Stop/ }).click()
      await expect(headingOf(page)).toHaveText(x.name)
      await page.goBack()
      await expect(page.locator(`#ls-${x.screen}-up`)).toHaveText(`Started: ${x.bank.skills[0].title}`)
      await subject(page, x.name).click()
      await page.reload()
      await page.getByRole('button', { name: 'Go on with the lesson' }).click()
      await expect(headingOf(page)).toHaveText(ask!)
      for (let i = 0; i < 12 && !(await page.getByText('That’s the lesson done.').count()); i++) {
        await giveRight(page, x)
        await check(page).click()
        await expect(verdict(page)).toHaveText('Right.')
        await next(page).click()
        await expect(verdict(page)).toHaveCount(0)
      }
      await expect(headingOf(page)).toHaveText('That’s the lesson done.')
      const mine = (await logOf(page)).filter((e) => e.skill === x.bank.skills[0].id)
      expect(mine.filter((e) => e.k === 'at' && !e.ok)).toHaveLength(1)
      expect(mine.filter((e) => e.k === 'at' && e.g !== null).map((e) => e.g)).toEqual([3])
      await page.goto('/')
      await expect(planOf(page)).toHaveText(plan!)
      expect(errors).toEqual([])
    })
  }
})

test('all seventeen open with no network, judge an answer there, and carry on after a reload', async ({ page, context }) => {
  test.setTimeout(600_000)
  await page.goto('/')
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
  await afterASession(page, MONDAY(17))
  await context.setOffline(true)
  for (const x of SUBJECTS) {
    await begin(page, x)
    await giveRight(page, x)
    await check(page).click()
    await expect(verdict(page)).toHaveText('Right.')
    await page.reload()
    await page.getByRole('button', { name: 'Go on with the lesson' }).click()
    await expect(verdict(page)).toHaveText('Right.')
    await page.getByRole('button', { name: /^Stop/ }).click()
    await page.getByRole('button', { name: /^Today/ }).click()
  }
  await context.setOffline(false)
})

test('a subject shows the part you’re on, and the rest unfolds and stays unfolded', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  const x = SUBJECTS[0], [first, second] = x.bank.units, unit = (title: string) => page.locator('details.jv-unit', { has: page.getByRole('heading', { name: title, exact: true }) })
  await open(page, x)
  await expect(page.locator('details.jv-unit[open]')).toHaveCount(1)
  await expect(unit(first.title)).toHaveAttribute('open')
  await expect(page.getByText('not started')).toHaveCount(0)
  await unit(second.title).locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(unit(second.title)).toHaveAttribute('open')
  await scan(page, 'two units unfolded')
  await unit(second.title).getByRole('button').first().click()
  await expect(headingOf(page)).toHaveText(second.skills[0].title)
  await page.getByRole('button', { name: /^Stop/ }).click()
  await expect(headingOf(page)).toHaveText(x.name)
  await expect(unit(second.title)).toHaveAttribute('open')
})

test('true or false needs how sure as well, and keys do what buttons do', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  const x = SUBJECTS[1]
  await open(page, x)
  await unfold(page)
  await page.getByRole('button', { name: /^As sure as you should be/ }).click()
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  for (let i = 0; i < 6; i++) {
    const s = await sittingOf(page, x), p = await questionOf(page, x)
    if (s.asks[s.at].kind === 'sure') {
      await page.keyboard.press('1')
      await expect(page.locator('.pn-options button').first()).toHaveAttribute('aria-pressed', 'true')
      await expect(check(page)).toBeDisabled()
      await page.getByRole('button', { name: '70%' }).click()
      await page.keyboard.press('Enter')
      await expect(page.getByText(/^It’s (true|false)\.$/)).toBeVisible()
      return
    }
    await give(page, p, wrongTo(p))
    await check(page).click()
    if (!(await next(page).count())) await page.getByRole('button', { name: 'Show me' }).click()
    await next(page).click()
  }
  throw new Error('no true or false in the lesson')
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const) {
  test.describe(c.name, () => {
    test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })
    test('every screen fits, passes axe, and has buttons big enough to press', async ({ page }) => {
      test.setTimeout(240_000)
      const look = async (where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }
      await afterASession(page, MONDAY(17))
      await lessons(page).click()
      await look('Lessons')
      await page.goto('/')
      const seen = new Set<string>()
      for (const x of EARLIER) {
        await open(page, x)
        await look(x.name)
        await page.getByRole('button', { name: 'Open the lesson' }).click()
        await look(`${x.name}: a lesson`)
        await page.getByRole('button', { name: /^Start the problems/ }).click()
        const many = (await sittingOf(page, x)).asks.length
        for (let i = 0; i < many; i++) {
          const p = await questionOf(page, x), first = !seen.has(p.kind)
          seen.add(p.kind)
          await expect(check(page)).toBeInViewport({ ratio: 1 })
          if (first) await look(`a ${p.kind} question`)
          await give(page, p, wrongTo(p))
          await check(page).click()
          if (!(await next(page).count())) await page.getByRole('button', { name: 'Show me' }).click()
          if (first) await look(`a ${p.kind} question, answered`)
          await next(page).click()
        }
        await page.goto('/')
      }
      expect(seen.size).toBeGreaterThanOrEqual(6)
    })
    if (c.hasTouch) test('Clear thinking: a lesson from its second half fits and passes axe, and so does each of its questions', async ({ page }) => {
      test.setTimeout(180_000)
      const look = async (where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }
      const x = EARLIER[1], title = 'What a clue is worth'
      await afterASession(page, MONDAY(17))
      await open(page, x)
      await unfold(page)
      await look('twelve units unfolded')
      await page.getByRole('button', { name: new RegExp(`^${title}`) }).click()
      await expect(headingOf(page)).toHaveText(title)
      await look(title)
      await page.getByRole('button', { name: /^Start the problems/ }).click()
      const many = (await sittingOf(page, x)).asks.length
      for (let i = 0; i < many; i++) {
        await expect(page.locator('.count')).toHaveText(`${i + 1} of ${many}`)
        const p = await giveRight(page, x)
        await expect(check(page)).toBeInViewport({ ratio: 1 })
        await look(`${title}: a ${p.kind} question`)
        await check(page).click()
        await expect(verdict(page)).toHaveText('Right.')
        await look(`${title}: a ${p.kind} question, answered`)
        await next(page).click()
        await expect(verdict(page)).toHaveCount(0)
      }
      await expect(headingOf(page)).toHaveText('That’s the lesson done.')
    })
    for (const x of [...SCIENCE, ...PEOPLE, ...WORLD, ...LANGS]) test(`${x.name}: a lesson starts, and what it draws fits and passes axe`, async ({ page }) => {
      test.setTimeout(180_000)
      const look = async (where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }
      await afterASession(page, MONDAY(17))
      await open(page, x)
      if (x.screen === 'sat') await expect(page.getByText('SAT is a trademark of the College Board, which isn’t connected with this page.')).toBeVisible()
      await look(x.name)
      for (const title of x.drawn) {
        await unfold(page)
        await page.getByRole('button', { name: new RegExp(`^${title}`) }).click()
        await expect(headingOf(page)).toHaveText(title)
        await look(`${x.name}: ${title}`)
        // Nothing in its box needs scrolling at this size.
        for (const box of await page.locator('.pn-pre').all()) expect(await box.evaluate((e) => e.scrollWidth - e.clientWidth), title).toBeLessThanOrEqual(0)
        for (const table of await page.locator('.pn-rows').all()) expect(await table.evaluate((e) => e.getBoundingClientRect().width - e.parentElement!.getBoundingClientRect().width), title).toBeLessThanOrEqual(0.5)
        for (const text of await page.locator('.pn-read').all()) { await expect(text.locator('p').first()).toHaveAttribute('lang', 'es'); expect(await text.evaluate((e) => e.scrollWidth - e.clientWidth), title).toBeLessThanOrEqual(0) }
        await page.goto(`/${x.screen}`)
        await expect(headingOf(page)).toHaveText(x.name)
      }
      await page.getByRole('button', { name: 'Open the lesson' }).click()
      await look(`${x.name}: the first lesson`)
      await page.getByRole('button', { name: /^Start the problems/ }).click()
      await expect(check(page)).toBeInViewport({ ratio: 1 })
      await look(`${x.name}: a question`)
      const p = await giveRight(page, x)
      await check(page).click()
      await expect(verdict(page)).toHaveText('Right.')
      await expect(page.getByText(p.why.replaceAll('`', ''))).toBeVisible()
      await look(`${x.name}: a question, answered`)
    })
  })
}
