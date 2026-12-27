import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, planOf, scan, unfold } from './helpers'
import { isLong, keyAnswer } from '../src/gen/java/program.ts'
import { answerRight, enterKey, questionOf, sittingOf } from './java-answers'

// The Java page: found through Lessons on Today after a first session, a lesson's problems done
// with a wrong try and right ones, taps that come twice, the row of signs, lines put in order by their
// buttons, leaving and coming back, and every screen's look on a small phone and
// a Mac in light and dark. That the judging agrees with real Java is for
// scripts/java-truth.ts.

const lessons = (page: Page) => page.getByRole('button', { name: 'Lessons', exact: true })
const verdict = (page: Page) => page.locator('.verdict')
const check = (page: Page) => page.getByRole('button', { name: /^Check(\s*Enter)?$/ })
const next = (page: Page) => page.getByRole('button', { name: /^(Next|Finish)/ })
const signs = (page: Page) => page.getByRole('toolbar', { name: 'Signs to type' })

async function openJava(page: Page) {
  await lessons(page).click()
  await page.getByRole('button', { name: 'Java', exact: true }).click()
  await expect(headingOf(page)).toHaveText('Java')
}
async function begin(page: Page) {
  await openJava(page)
  await page.getByRole('button', { name: 'Open the lesson' }).click()
  await expect(headingOf(page)).toHaveText('Making a variable')
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  await expect(check(page)).toBeDisabled()
}
/** Answers what's on screen and goes on. */
async function through(page: Page) {
  await answerRight(page)
  await expect(verdict(page)).toHaveText('Right.')
  await next(page).click()
  await expect(verdict(page)).toHaveCount(0)
}

test('there from the first day, and not after bedtime, by its address either', async ({ page }) => {
  await page.goto('/java')
  await expect(headingOf(page)).toHaveText('Java')
  await afterASession(page, MONDAY(22, 30), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  await expect(lessons(page)).toHaveCount(0)
  await page.goto('/java')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

test('a whole lesson: every problem, then what the page and the log say, and the day’s plan as it was', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await afterASession(page, MONDAY(17))
  const plan = await planOf(page).textContent()
  await begin(page)
  const many = (await sittingOf(page)).asks.length
  for (let i = 0; i < many; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of ${many}`)
    await answerRight(page)
    await expect(verdict(page)).toHaveText('Right.')
    // Enter goes on, as it checks.
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText('That’s the lesson done.')
  await expect(page.getByText(`All ${many} right the first time.`)).toBeVisible()
  await page.getByRole('button', { name: 'Back to Java' }).click()
  await expect(page.getByRole('button', { name: /^Making a variable/ })).toHaveText(/learning$/)
  await expect(page.locator('.jv-up')).toHaveText('Picking a type')
  const mine = (await logOf(page)).filter((e) => e.skill?.startsWith('cs.java.'))
  expect(mine.filter((e) => e.k === 'at').map((e) => e.g)).toEqual([...Array.from({ length: many - 1 }, () => null), 3])
  expect(mine.filter((e) => e.k === 'mk')).toHaveLength(2)
  await page.keyboard.press('Escape')
  await expect(planOf(page)).toHaveText(plan!)
  expect(errors).toEqual([])
})

test('a slip is said and not counted, a miss gets another try, and the second one shows an answer', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page)
  const box = page.locator('.jv-blank').first()
  await box.fill('nonsense nonsense')
  await page.keyboard.press('Enter')
  await expect(verdict(page)).toHaveText('Almost.')
  await expect(page.getByText('That one isn’t counted. Try it again.')).toBeVisible()
  // The cursor stays where it was.
  await expect(box).toBeFocused()
  // The same again changes nothing: a double tap, or Enter twice, is one try.
  await page.keyboard.press('Enter')
  await check(page).dblclick()
  await expect(verdict(page)).toHaveText('Almost.')
  expect((await sittingOf(page)).now.misses).toBe(0)
  await box.fill('nonsense words')
  await page.keyboard.press('Enter')
  await expect(verdict(page)).toHaveText('Not yet.')
  await page.getByRole('button', { name: 'Show a hint' }).click()
  await expect(page.locator('.jv-hint')).toHaveCount(1)
  await page.getByRole('button', { name: 'Another hint' }).click()
  await expect(page.locator('.jv-hint')).toHaveCount(2)
  await box.fill('nonsense nonsense nonsense')
  await check(page).click()
  await expect(page.getByText('One that works')).toBeVisible()
  await expect(page.getByText('Another one like it comes at the end.')).toBeVisible()
  await expect(next(page)).toBeFocused()
  await page.getByRole('button', { name: 'I was right' }).click()
  await expect(page.getByRole('button', { name: 'Counted as right' })).toBeDisabled()
  await expect(page.getByText('Another one like it comes at the end.')).toHaveCount(0)
})

test('a double tap on Finish finishes once, and the end stays up to be read', async ({ page }) => {
  test.setTimeout(90_000)
  await afterASession(page, MONDAY(17))
  await begin(page)
  const many = (await sittingOf(page)).asks.length
  for (let i = 1; i < many; i++) await through(page)
  await answerRight(page)
  await expect(next(page)).toHaveText(/^Finish/)
  // Two clicks before the page can answer the first, then the real thing.
  await next(page).evaluate((b: HTMLButtonElement) => { b.click(); b.click() })
  await expect(headingOf(page)).toHaveText('That’s the lesson done.')
  const mine = async () => (await logOf(page)).filter((e) => e.skill?.startsWith('cs.java.'))
  expect((await mine()).filter((e) => e.k === 'at')).toHaveLength(many)
  expect((await mine()).filter((e) => e.k === 'mk')).toHaveLength(2)
  await page.getByRole('button', { name: 'Next lesson' }).click()
  await page.getByRole('button', { name: 'I know this' }).click()
  await page.getByRole('button', { name: 'Show me' }).click()
  await expect(next(page)).toHaveText(/^Finish/)
  await next(page).dblclick()
  await expect(headingOf(page)).toHaveText('This one’s worth the lesson.')
  expect((await mine()).filter((e) => e.k === 'at')).toHaveLength(many + 1)
})

test('a lesson that went badly, then “I know this” the same day: known', async ({ page }) => {
  test.setTimeout(90_000)
  await afterASession(page, MONDAY(17))
  await begin(page)
  const many = (await sittingOf(page)).asks.length
  // Every one shown, and shown again when it comes back at the end.
  for (let i = 0; i < many * 2; i++) {
    await expect(page.locator('.count')).toHaveText(new RegExp(`^${i + 1} of `))
    await page.getByRole('button', { name: 'Show me' }).click()
    await next(page).click()
  }
  await expect(headingOf(page)).toHaveText('That’s the lesson done.')
  await page.getByRole('button', { name: 'Back to Java' }).click()
  const row = page.getByRole('button', { name: /^Making a variable/ })
  await expect(row).toHaveText(/learning$/)
  await expect(page.getByText('1 was shaky last time.')).toBeVisible()
  await row.click()
  await page.getByRole('button', { name: 'I know this' }).click()
  await expect(page.getByRole('button', { name: 'Show a hint' })).toHaveCount(0)
  await through(page); await through(page)
  await answerRight(page)
  await next(page).click()
  await expect(headingOf(page)).toHaveText('Marked as known.')
  await page.getByRole('button', { name: 'Back to Java' }).click()
  await expect(row).toHaveText(/known$/)
  await expect(page.getByText('shaky last time')).toHaveCount(0)
})

test('the first key typed lands in the box, a sign too, and Esc in the box stops', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page)
  const box = page.locator('.jv-blank').first()
  await expect(box).not.toBeFocused()
  await page.keyboard.type('(ab')
  await expect(box).toHaveValue('(ab')
  await expect(box).toBeFocused()
  // What the page typed for you, undo takes back too.
  await page.evaluate(() => document.execCommand('undo'))
  await expect(box).not.toHaveValue('(ab')
  await box.fill('kept')
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Java')
  await page.getByRole('button', { name: 'Go on with the lesson' }).click()
  await expect(box).toHaveValue('kept')
})

test('says so when the device won’t keep what’s typed, and stops saying it when it does', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page)
  const note = page.getByText('This device isn’t saving right now.')
  await page.evaluate(() => { const w = window as unknown as { was: Storage['setItem'] }; w.was = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') } })
  await page.locator('.jv-blank').first().fill('a')
  await expect(note).toBeVisible()
  await page.evaluate(() => { Storage.prototype.setItem = (window as unknown as { was: Storage['setItem'] }).was })
  await page.locator('.jv-blank').first().fill('ab')
  await expect(note).toHaveCount(0)
})

test('left half-way, it comes back with what was typed, after a reload too', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await begin(page)
  await through(page)
  const box = page.locator('.jv-blank').first()
  await box.fill('half an ans')
  const ask = await headingOf(page).textContent()
  await page.getByRole('button', { name: /^Stop/ }).click()
  await expect(headingOf(page)).toHaveText('Java')
  await expect(page.getByRole('button', { name: /^Making a variable/ })).toHaveText(/half done$/)
  await page.reload()
  await page.getByRole('button', { name: 'Go on with the lesson' }).click()
  await expect(headingOf(page)).toHaveText(ask!)
  await expect(page.locator('.count')).toHaveText(/^2 of /)
  await expect(box).toHaveValue('half an ans')
})

test('“I know this” asks three, and marks it known', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await openJava(page)
  await page.getByRole('button', { name: /^Picking a type/ }).click()
  await page.getByRole('button', { name: 'I know this' }).click()
  await expect(page.locator('.count')).toHaveText('1 of 3')
  await through(page); await through(page)
  await answerRight(page)
  await next(page).click()
  await expect(headingOf(page)).toHaveText('Marked as known.')
  await page.getByRole('button', { name: 'Back to Java' }).click()
  await expect(page.getByRole('button', { name: /^Picking a type/ })).toHaveText(/known$/)
  // With one learned, there's something to practice.
  await page.getByRole('button', { name: 'Practice', exact: true }).click()
  await expect(page.locator('.count')).toHaveText('1 of 2')
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true })
  test('the signs go in at the cursor, and leave it there', async ({ page }) => {
    await afterASession(page, MONDAY(17))
    await begin(page)
    const box = page.locator('.jv-blank').first()
    await box.focus()
    await page.keyboard.type('ab')
    await page.keyboard.press('ArrowLeft')
    await signs(page).getByRole('button', { name: 'open parenthesis' }).click()
    await signs(page).getByRole('button', { name: 'semicolon' }).click()
    await expect(box).toHaveValue('a(;b')
    await expect(box).toBeFocused()
    await page.keyboard.type('x')
    await expect(box).toHaveValue('a(;xb')
    // Undo knows of the signs.
    for (let i = 0; i < 3 && (await box.inputValue()).includes('('); i++) await page.evaluate(() => document.execCommand('undo'))
    expect(await box.inputValue()).not.toContain('(')
  })
  test('the box stays in view as the keyboard takes the bottom of the screen', async ({ page }) => {
    await afterASession(page, MONDAY(17))
    await begin(page)
    const box = page.locator('.jv-blank').first()
    await box.focus()
    for (const height of [440, 360]) {
      await page.setViewportSize({ width: 375, height })
      await expect(box).toBeInViewport({ ratio: 1 })
      await expect(check(page)).toBeInViewport({ ratio: 1 })
    }
  })
})

/** A lesson by its title in the list, and on to its problems. */
async function beginAt(page: Page, title: string) {
  await openJava(page)
  await unfold(page)
  await page.getByRole('button', { name: new RegExp(`^${title}`) }).click()
  await expect(headingOf(page)).toHaveText(title)
  await page.getByRole('button', { name: /^Start the problems/ }).click()
  await expect(check(page)).toBeVisible()
}
const long = (page: Page) => page.getByRole('textbox', { name: /^Your lines, from line \d+ on$/ })
/** On to the first question that wants a whole method's lines. */
async function toLines(page: Page) {
  await beginAt(page, 'Counting and adding up')
  for (let i = 0; !isLong((await questionOf(page)).p); i++) { expect(i, 'no question with several lines').toBeLessThan(6); await through(page) }
  await expect(long(page)).toBeVisible()
}
/** How far the line with the cursor is from being under the top or the bottom of the room the code has: neither is below zero when it's in view. */
const cursorRoom = (page: Page) => long(page).evaluate((el: HTMLTextAreaElement) => {
  const css = getComputedStyle(el), line = parseFloat(css.lineHeight), n = el.value.slice(0, el.selectionEnd).split('\n').length
  const bottom = el.getBoundingClientRect().top + parseFloat(css.borderTopWidth) + parseFloat(css.paddingTop) + n * line, room = el.closest('.jv-scroll')!.getBoundingClientRect()
  return { above: bottom - line - room.top, below: room.bottom - bottom, inside: window.innerHeight - bottom }
})

test.describe('several lines on a Mac', () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: false })
  test('Enter keeps the indent, a } steps back, Tab leaves the box, and ⌘ or Ctrl with Enter checks', async ({ page }) => {
    test.setTimeout(90_000)
    await afterASession(page, MONDAY(17))
    await toLines(page)
    const box = long(page)
    await box.focus()
    await page.keyboard.type('for (int i = 0; i < 3; i++) {')
    await page.keyboard.press('Enter')
    await page.keyboard.type('if (i > 1) {')
    await page.keyboard.press('Enter')
    await page.keyboard.type('i++;')
    await page.keyboard.press('Enter')
    await page.keyboard.type('}')
    await page.keyboard.press('Enter')
    await page.keyboard.type('}')
    await expect(box).toHaveValue('for (int i = 0; i < 3; i++) {\n  if (i > 1) {\n    i++;\n  }\n}')
    // Nothing's been checked by any of that.
    await expect(verdict(page)).toHaveCount(0)
    await page.keyboard.press('Tab')
    await expect(box).not.toBeFocused()
    await expect(box).toHaveValue(/\}$/)
    await page.keyboard.press('Shift+Tab')
    await expect(box).toBeFocused()
    await page.keyboard.press('Meta+Enter')
    // Those lines give nothing back, so they're a miss, and what's right after one is said as that.
    await expect(verdict(page)).toHaveText('Not yet.')
    await expect(box).toBeFocused()
    await box.fill(keyAnswer((await questionOf(page)).p).typed[0])
    await page.keyboard.press('Control+Enter')
    await expect(verdict(page)).toHaveText('That works.')
    await scan(page, 'several lines, right')
  })
})

for (const colorScheme of ['light', 'dark'] as const) test.describe(`several lines on a small phone, ${colorScheme}`, () => {
  test.use({ viewport: { width: 320, height: 568 }, colorScheme, hasTouch: true })
  test('they fit, the signs go in as typed ones do, and the keyboard never hides the line being typed', async ({ page }) => {
    test.setTimeout(90_000)
    const look = async (where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }
    await afterASession(page, MONDAY(17))
    await toLines(page)
    await look('a question for several lines')
    const box = long(page), sign = (name: string) => signs(page).getByRole('button', { name, exact: true })
    await box.focus()
    await page.keyboard.type('while (true) ')
    await sign('open brace').click()
    await page.keyboard.press('Enter')
    await page.keyboard.type('n++')
    await sign('semicolon').click()
    await page.keyboard.press('Enter')
    await sign('close brace').click()
    await expect(box).toHaveValue('while (true) {\n  n++;\n}')
    await expect(box).toBeFocused()

    // The keyboard comes up: the screen that's left is about this tall.
    await page.setViewportSize({ width: 320, height: 330 })
    for (let i = 0; i < 9; i++) {
      await page.keyboard.press('Enter')
      await page.keyboard.type(`n += ${i};`)
      const at = await cursorRoom(page)
      expect(Math.min(at.above, at.below, at.inside), `line ${i + 4}: ${JSON.stringify(at)}`).toBeGreaterThanOrEqual(0)
      await expect(check(page)).toBeInViewport({ ratio: 1 })
    }
    await fits(page, 'nine more lines')
    await page.setViewportSize({ width: 320, height: 568 })

    // Stuck: the way through, one run, then a line at a time.
    await page.getByRole('button', { name: 'Show a hint' }).click()
    await expect(page.locator('.jv-hint .skill')).toHaveText('One way to go about it')
    await enterKey(page)
    await look('several lines, filled in')
    await check(page).click()
    await expect(verdict(page)).toHaveText('Right.')
    await look('several lines, right')
  })

  test('grids: the lesson and each of its questions fit, and a grid breaks between its rows, never inside one', async ({ page }) => {
    test.setTimeout(180_000)
    const look = async (where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }
    /** Rows of a grid, in code or printed, that are on more than one line. */
    const broken = () => page.locator('.jv-row').evaluateAll((all) => all.filter((el) => new Set([...el.getClientRects()].map((r) => Math.round(r.top))).size > 1).map((el) => el.textContent))
    await afterASession(page, MONDAY(17))
    await openJava(page)
    await unfold(page)
    await page.getByRole('button', { name: /^Rows and columns/ }).click()
    await expect(headingOf(page)).toHaveText('Rows and columns')
    await look('a lesson on grids')
    await expect(page.locator('.jv-row').first()).toBeVisible()
    expect(await broken()).toEqual([])
    await page.getByRole('button', { name: /^Start the problems/ }).click()
    const many = (await sittingOf(page)).asks.length
    for (let i = 0; i < many; i++) {
      await expect(page.locator('.count')).toHaveText(`${i + 1} of ${many}`)
      const { p } = await questionOf(page)
      await look(`grids: a ${p.kind} question`)
      await answerRight(page)
      await expect(verdict(page)).toHaveText('Right.')
      expect(await broken()).toEqual([])
      await look(`grids: a ${p.kind} question, right`)
      await next(page).click()
      await expect(verdict(page)).toHaveCount(0)
    }
    await expect(headingOf(page)).toHaveText('That’s the lesson done.')
  })

  test('a bigger program is shown in parts, each under its name', async ({ page }) => {
    await afterASession(page, MONDAY(17))
    await beginAt(page, 'What calls what')
    const { p } = await questionOf(page), parts = p.draft.parts!
    expect(parts.length).toBeGreaterThan(1)
    for (const x of parts) {
      await expect(page.locator('.jv-beside > .skill').filter({ hasText: x.title }).first()).toBeAttached()
      await expect(page.getByRole('list', { name: x.title, exact: true }).getByRole('listitem')).toHaveCount(x.code.split('\n').length)
    }
    await fits(page, 'a program in parts')
    await targets(page, 'a program in parts')
    await scan(page, 'a program in parts')
    await answerRight(page)
    await expect(verdict(page)).toHaveText('Right.')
  })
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
      test.setTimeout(120_000)
      const look = async (where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }
      await afterASession(page, MONDAY(17))
      await openJava(page)
      await look('the Java page')
      await page.getByRole('button', { name: 'Open the lesson' }).click()
      await look('a lesson')
      await page.getByRole('button', { name: /^Start the problems/ }).click()
      const seen = new Set<string>()
      const many = (await sittingOf(page)).asks.length
      for (let i = 0; i < many; i++) {
        const { p } = await questionOf(page)
        if (!seen.has(p.kind)) await look(`a ${p.kind} question`)
        // Check is in reach without scrolling, and so are the signs on a phone.
        await expect(check(page)).toBeInViewport({ ratio: 1 })
        if (c.hasTouch) await expect(signs(page)).toBeInViewport()
        await enterKey(page)
        if (!seen.has(p.kind)) await look(`a ${p.kind} question, filled in`)
        await check(page).click()
        await expect(verdict(page)).toHaveText('Right.')
        if (!seen.has(p.kind)) await look(`a ${p.kind} question, right`)
        seen.add(p.kind)
        await next(page).click()
      }
      await expect(headingOf(page)).toHaveText('That’s the lesson done.')
      await look('the end of a lesson')
      await page.getByRole('button', { name: 'Next lesson' }).click()
      await page.getByRole('button', { name: /^Start the problems/ }).click()
      await page.getByRole('button', { name: 'Show a hint' }).click()
      await page.locator('.jv-blank').first().fill('?')
      await check(page).click()
      await look('a hint and a wrong answer')
      await page.getByRole('button', { name: 'Show me' }).click()
      await look('the answer shown')
    })
  })
}
