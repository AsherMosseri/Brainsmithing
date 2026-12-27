import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, scan } from './helpers'
import { programOf } from '../src/gen/programs/bank.ts'
import { programAt } from '../src/gen/programs/kit.ts'
import { BLANK } from '../src/ui/programs/own.ts'

// Small programs: writing one from its first step to its last, what's said of an
// error, a loop that never ends, and what's still there after a reload.

const tip = programOf('tip')!, LAST = tip.steps.length
const button = (page: Page, name: string | RegExp) => page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name })
const box = (page: Page) => page.getByRole('textbox', { name: 'Your program' })
const printed = (page: Page) => page.getByRole('group', { name: 'What it printed' })
/** What a screen reader is told of a run, whole. */
const said = (page: Page) => page.getByRole('status').filter({ hasText: /\S/ })
async function look(page: Page, where: string) { await fits(page, where); await targets(page, where); await scan(page, where) }

/** Small programs, the afternoon after a session, by way of Lessons. */
async function open(page: Page) {
  await afterASession(page, MONDAY(17))
  await button(page, 'Lessons').click()
  await button(page, 'Small programs').click()
  await expect(headingOf(page)).toHaveText('Small programs')
}
async function startTip(page: Page) {
  await open(page)
  await button(page, 'Write it').click()
  await expect(headingOf(page)).toHaveText(tip.title)
  await button(page, /^Start/).click()
  await expect(headingOf(page)).toHaveText(tip.steps[0].title)
  await expect(headingOf(page)).toBeFocused()
}
async function blank(page: Page) {
  await open(page)
  await button(page, 'Start a blank page').click()
  await expect(headingOf(page)).toHaveText('A program of your own')
  await expect(box(page)).toHaveValue(BLANK)
}
/** A blank page with these lines in its main. */
const M = (body: string) => BLANK.replace('    \n', `${body}\n`)
/** Puts the cursor inside main on a blank page. */
const inMain = (page: Page) => box(page).evaluate((el: HTMLTextAreaElement, at) => { el.focus(); el.setSelectionRange(at, at) }, BLANK.indexOf('    \n') + 4)
/** The text the device really has for a program. */
const kept = (page: Page) => page.evaluate(() => new Promise<string[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing-programs')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('programs').objectStore('programs').getAll()
    q.onerror = () => reject(q.error)
    q.onsuccess = () => { open.result.close(); resolve((q.result as { text: string }[]).map((x) => x.text)) }
  }
}))

test('a program from its first step to its last, and the log hears only that it was finished', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await startTip(page)
  for (let n = 0; n < LAST; n++) {
    await expect(headingOf(page)).toHaveText(tip.steps[n].title)
    await expect(page.locator('.sess-head .count')).toHaveText(`Step ${n + 1} of ${LAST}`)
    // As it stands, the step before's program doesn't pass, and what was expected is said.
    await expect(box(page)).toHaveValue(programAt(tip, n))
    await button(page, 'Check').click()
    await expect(page.locator('.pg-failed')).toHaveCount(1)
    await expect(button(page, /^(Next step|Finish)$/)).toHaveCount(0)
    await box(page).fill(programAt(tip, n + 1))
    await button(page, 'Check').click()
    await expect(page.getByRole('heading', { name: 'Every check passes' })).toBeVisible()
    await button(page, n === LAST - 1 ? 'Finish' : 'Next step').click()
  }
  await expect(headingOf(page)).toHaveText('Make it yours')
  await expect(page.locator('.sess-head .count')).toHaveText('Done')
  await button(page, /^Run/).click()
  await expect(printed(page)).toHaveText(tip.prints)
  // Told once, all of it together.
  await expect(said(page)).toHaveCount(1)
  await expect(said(page)).toHaveText(/^It printed 3 lines: /)

  await button(page, /^Programs/).click()
  await expect(headingOf(page)).toHaveText('Small programs')
  const mine = (await logOf(page)).filter((e) => e.skill?.startsWith('prog.'))
  expect(mine).toHaveLength(1); expect(mine[0]).toMatchObject({ k: 'mk', skill: 'prog.tip', mark: 'placed' })
  expect(errors).toEqual([])
})

test('hints come one at a time, and one way to write it only after real tries', async ({ page }) => {
  await startTip(page)
  const way = button(page, 'See one way to write it')
  await button(page, 'Show a hint').click()
  await expect(page.getByRole('heading', { name: 'The idea', exact: true })).toBeVisible()
  await button(page, 'Another hint').click()
  await button(page, 'Another hint').click()
  await expect(page.locator('.jv-hint')).toHaveCount(3)
  await expect(button(page, 'Another hint')).toHaveCount(0)
  for (let n = 1; n <= 3; n++) {
    await expect(way).toHaveCount(0)
    await box(page).fill(programAt(tip, 1).replace('percent / 100', `percent / ${100 + n}`))
    await button(page, 'Check').click()
    await expect(page.locator('.pg-failed')).toHaveCount(1)
    // The same text again is no new try.
    if (n === 1) { await button(page, 'Check').click(); await expect(page.locator('.pg-failed')).toHaveCount(1) }
  }
  await way.click()
  await expect(page.getByRole('heading', { name: 'One way to write it' })).toBeVisible()
})

test('an error is said on its line, and the way there puts the cursor on it', async ({ page }) => {
  await blank(page)
  await box(page).fill(M('    int x = 3\n    System.out.println(x);'))
  await button(page, /^Run/).click()
  await expect(page.getByRole('heading', { name: 'It doesn’t run yet' })).toBeVisible()
  await expect(page.locator('.pg-told')).toHaveText('Line 3: There’s no semicolon at the end.')
  await expect(page.locator('.pg-nums .bad')).toHaveText('3')
  await expect(said(page)).toHaveText('Line 3: There’s no semicolon at the end.')
  await button(page, 'Go to line 3').click()
  await expect(box(page)).toBeFocused()
  expect(await box(page).evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe('int x = 3')
  await page.keyboard.press('End')
  await page.keyboard.type(';')
  await expect(page.getByText('This was before your last change.')).toBeVisible()
  await expect(page.locator('.pg-nums .bad')).toHaveCount(0)
  await page.keyboard.press('Control+Enter')
  await expect(printed(page)).toHaveText('3')

  // One that starts and then falls over keeps what it printed.
  await box(page).fill(M('    int x = 0;\n    System.out.println("so far");\n    System.out.println(3 / x);'))
  await button(page, /^Run/).click()
  await expect(printed(page)).toHaveText('so far')
  await expect(page.locator('.pg-told')).toContainText('Line 5: It stopped here with ArithmeticException')

  // What this app doesn't know is its own lack.
  await box(page).fill(M('    Scanner in = new Scanner(System.in);'))
  await button(page, /^Run/).click()
  await expect(page.getByRole('heading', { name: 'This app can’t run that' })).toBeVisible()
  await expect(page.locator('.pg-told')).toContainText('This app’s Java doesn’t know Scanner.')
})

test('a loop that never ends is stopped by itself, or by Stop, and the page goes on working', async ({ page }) => {
  await blank(page)
  await box(page).fill(M('    int n = 0;\n    while (true) {\n      n++;\n    }'))
  await button(page, /^Run/).click()
  // Typing goes on while it runs.
  await box(page).focus()
  await expect(button(page, 'Stop')).toBeVisible()
  // Nothing was printed, which is said first, and then what ended it, with its line.
  await expect(page.locator('.pg-told')).toHaveText(['Nothing yet.', /^Line [45]: Stopped after 2 seconds\. Is there a loop that never ends\?$/], { timeout: 15_000 })
  await button(page, /^Run/).click()
  await button(page, 'Stop').click()
  await expect(page.getByRole('heading', { name: 'Stopped' })).toBeVisible()
  await expect(said(page)).toHaveText('Stopped.')
  // And one that prints without end stops at its last line.
  await box(page).fill(M('    while (true) {\n      System.out.println("again");\n    }'))
  await button(page, /^Run/).click()
  await expect(page.locator('.pg-told')).toContainText('400 lines is the most here', { timeout: 15_000 })
  await box(page).fill(M('    System.out.println("fine");'))
  await button(page, /^Run/).click()
  await expect(printed(page)).toHaveText('fine')
})

test('what was typed is there after a reload, at the same step', async ({ page }) => {
  await startTip(page)
  await box(page).fill(programAt(tip, 1))
  await button(page, 'Check').click()
  await button(page, 'Next step').click()
  await expect(headingOf(page)).toHaveText(tip.steps[1].title)
  await box(page).evaluate((el: HTMLTextAreaElement) => { el.focus(); el.setSelectionRange(el.value.length, el.value.length) })
  await page.keyboard.type('// half a thought')
  const text = `${programAt(tip, 1)}// half a thought`
  await expect(box(page)).toHaveValue(text)
  await expect.poll(() => kept(page)).toEqual([text])
  await page.reload()
  await expect(headingOf(page)).toHaveText('Small programs')
  await expect(page.getByText(`You’re at step 2 of ${LAST}.`)).toBeVisible()
  await button(page, 'Go on').click()
  await expect(headingOf(page)).toHaveText(tip.steps[1].title)
  await expect(box(page)).toHaveValue(text)
})

test('a blank page: named, run, one of several, and deleted only when asked twice', async ({ page }) => {
  await blank(page)
  await page.getByRole('textbox', { name: 'Its name' }).fill('Lucky')
  await box(page).fill(M('    System.out.println("six");'))
  await button(page, /^Run/).click()
  await expect(printed(page)).toHaveText('six')
  await expect(button(page, 'Check')).toHaveCount(0)
  await button(page, /^Programs/).click()
  await button(page, 'Start a blank page').click()
  await expect(page.getByRole('textbox', { name: 'Its name' })).toHaveValue('My program')
  await button(page, /^Programs/).click()
  await expect(button(page, /^Lucky /)).toBeVisible()
  await expect(button(page, /^My program /)).toBeVisible()
  await button(page, /^Lucky /).click()
  await expect(box(page)).toHaveValue(M('    System.out.println("six");'))
  await button(page, 'Delete this program').click()
  await button(page, 'Keep it').click()
  await button(page, 'Delete this program').click()
  await button(page, 'Delete it').click()
  await expect(headingOf(page)).toHaveText('Small programs')
  await expect(button(page, /^Lucky /)).toHaveCount(0)
  await expect(button(page, /^My program /)).toBeVisible()
  await expect.poll(() => kept(page)).toEqual([BLANK])
})

test('it runs with no network at all, though its files were never asked for', async ({ page, context }) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
  await afterASession(page, MONDAY(17))
  await context.setOffline(true)
  await button(page, 'Lessons').click()
  await button(page, 'Small programs').click()
  await button(page, 'Start a blank page').click()
  await box(page).fill(M('    System.out.println("offline");'))
  await button(page, /^Run/).click()
  await expect(printed(page)).toHaveText('offline')
  await context.setOffline(false)
})

test.describe('on a Mac', () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: false })
  test('Enter keeps the indent and closes a brace, Tab steps in, undo works, and Esc then Tab leaves', async ({ page }) => {
    await blank(page)
    await inMain(page)
    await page.keyboard.type('int[] xs = {1, 2};')
    await page.keyboard.press('Enter')
    await page.keyboard.type('for (int x : xs) {')
    await page.keyboard.press('Enter')
    await page.keyboard.type('System.out.println(x);')
    const done = M('    int[] xs = {1, 2};\n    for (int x : xs) {\n      System.out.println(x);\n    }')
    await expect(box(page)).toHaveValue(done)
    // Out of habit: the } that's there already is gone past.
    await page.keyboard.press('Enter')
    await page.keyboard.type('}')
    await expect(box(page)).toHaveValue(done)
    await page.keyboard.press('Control+Enter')
    await expect(printed(page)).toHaveText('1\n2')
    await expect(box(page)).toBeFocused()

    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    await page.keyboard.type('abc')
    await expect(box(page)).toHaveValue(done.replace('    }\n  }', '    }\n      abc\n  }'))
    await page.keyboard.press('Shift+Tab')
    await expect(box(page)).toHaveValue(done.replace('    }\n  }', '    }\n    abc\n  }'))
    for (let i = 0; i < 4; i++) await page.keyboard.press('Control+z')
    await expect(box(page)).toHaveValue(done)
    await page.keyboard.press('Control+Shift+z')
    await expect(box(page)).not.toHaveValue(done)
    await page.keyboard.press('Control+z')
    await expect(box(page)).toHaveValue(done)

    await expect(page.getByText('To leave the box, press Esc and then Tab.')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(box(page)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(box(page)).not.toBeFocused()
    await expect(box(page)).toHaveValue(done)
  })
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })

  test('every screen fits, passes axe, and has buttons big enough to press', async ({ page }) => {
    test.setTimeout(180_000)
    await open(page)
    await look(page, 'the page')
    for (const fold of await page.locator('details.jv-unit > summary').all()) await fold.click()
    await look(page, 'the page, unfolded')
    await button(page, 'Write it').click()
    await look(page, 'before a program')
    await button(page, /^Start/).click()
    await look(page, 'a step')
    for (const name of ['Show a hint', 'Another hint', 'Another hint']) await button(page, name).click()
    await look(page, 'a step, with every hint')
    await button(page, 'Check').click()
    await expect(page.locator('.pg-failed')).toHaveCount(1)
    await look(page, 'a check that doesn’t pass')
    await box(page).fill(programAt(tip, 1))
    await button(page, 'Check').click()
    await expect(button(page, 'Next step')).toBeInViewport({ ratio: 1 })
    await look(page, 'every check passes')
    await button(page, 'Start this program over').click()
    await look(page, 'starting over')
    await button(page, 'Keep it').click()
    await button(page, /^Programs/).click()
    await button(page, 'Start a blank page').click()
    await look(page, 'a blank page')
    // A line far wider than the screen scrolls in the box, and the page stays put.
    await box(page).fill(M(`    System.out.println("${'wide '.repeat(40)}");`))
    expect(await box(page).evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    await button(page, /^Run/).click()
    await expect(printed(page)).toContainText('wide wide')
    await look(page, 'a long line')
    await box(page).fill(M('    int x = 3'))
    await button(page, /^Run/).click()
    await expect(button(page, 'Go to line 3')).toBeVisible()
    await look(page, 'an error')
    await button(page, 'Delete this program').click()
    await look(page, 'before deleting')
  })

  test('with the text twice the size, nothing runs off the side', async ({ page }) => {
    await open(page)
    await page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 36px !important }' })
    await look(page, 'the page, large')
    await button(page, 'Write it').click()
    await look(page, 'before a program, large')
    await button(page, /^Start/).click()
    await button(page, 'Check').click()
    await expect(page.locator('.pg-failed')).toHaveCount(1)
    await look(page, 'a step, large')
  })
})

test.describe('with a phone’s keyboard up', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true })
  test('the line being typed stays in view, Run stays above the keyboard, and the row of keys types', async ({ page }) => {
    await blank(page)
    // Under 16 px, an iPhone zooms in on a box that's tapped.
    expect(await box(page).evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16)
    await inMain(page)
    await page.setViewportSize({ width: 320, height: 330 })
    const sign = (name: string) => page.getByRole('toolbar', { name: 'Keys for code' }).getByRole('button', { name, exact: true })
    await page.keyboard.type('int n = 0')
    await sign('semicolon').click()
    await expect(box(page)).toBeFocused()
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Enter')
      await page.keyboard.type(`n += ${i};`)
      const at = await box(page).evaluate((el: HTMLTextAreaElement) => {
        const css = getComputedStyle(el), line = parseFloat(css.lineHeight), n = el.value.slice(0, el.selectionEnd).split('\n').length
        const bottom = el.getBoundingClientRect().top + parseFloat(css.paddingTop) + n * line, room = el.closest('.jv-scroll')!.getBoundingClientRect()
        return { above: bottom - line - room.top, below: room.bottom - bottom }
      })
      expect(Math.min(at.above, at.below), `line ${i + 4}: ${JSON.stringify(at)}`).toBeGreaterThanOrEqual(0)
      await expect(button(page, /^Run/)).toBeInViewport({ ratio: 1 })
    }
    await fits(page, 'typing with the keyboard up')
    await sign('Undo').click()
    await expect(box(page)).not.toHaveValue(/n \+= 11;/)
    await sign('Redo').click()
    await expect(box(page)).toHaveValue(/n \+= 11;/)
    await button(page, /^Run/).click()
    await expect(page.locator('.pg-told')).toContainText('It ran to the end, and printed nothing.')
  })
})
