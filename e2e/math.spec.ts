import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { blockOf, headingOf, pictureOf, scan, solve } from './helpers'

// Math, on a controlled clock: the check (its first screen, "I haven't learned
// this", a reload part-way, its end, and the next part on another day), then a
// first lesson, with mixed numbers typed on the on-screen keypad. A made-up
// backup stands in for the mental-math baseline, so math is all there is to do.

const SKILLS = (JSON.parse(readFileSync(new URL('../src/gen/math/skills.gen.json', import.meta.url), 'utf8')) as { skills: { id: string; title: string; strand: string }[] }).skills
/** Adding and subtracting mixed numbers: every answer is a mixed number. */
const LESSON = SKILLS.find((s) => s.id === 'ma.s2.08')!

const CELLS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'small phone', viewport: { width: 320, height: 568 }, colorScheme: 'light' },
  { name: 'Mac-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)

/** Another device's backup: every trick known and FTC off, plus `more`. */
function backup(more: Record<string, unknown>[] = []): Buffer {
  const events = [
    { k: 'st', key: 'ftc', val: false },
    ...TECHNIQUES.map((t) => ({ k: 'mk', skill: t.id, mark: 'placed' })),
    // A few hard ones right, so neither the baseline nor mental-math practice has anything to do.
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    ...more,
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}
/** The check done, every math skill known but one, and that one missed in it. */
const onlyLesson = [
  { k: 'at', skill: LESSON.id, gen: `${LESSON.id}@1`, seed: 1, tier: 2, prompt: '1 1/2 + 1 1/4, as a mixed number in lowest terms', ans: '2 3/4', resp: '2 1/3', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' },
  ...[...new Set(SKILLS.map((s) => `ma.${s.strand}`)), ...SKILLS.map((s) => s.id).filter((id) => id !== LESSON.id)].map((skill) => ({ k: 'mk', skill, mark: 'placed' })),
]

/** A fresh device on day 1 with the backup restored, on Today. */
async function start(page: Page, more?: Record<string, unknown>[]) {
  await page.clock.install({ time: day(1) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'brainsmithing-backup-2027-01-03.json.gz', mimeType: 'application/gzip', buffer: backup(more) })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
}

/** Begin, and copy the five timing numbers. */
async function begin(page: Page) {
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await type(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
}

const type = async (page: Page, keys: string) => { for (const ch of keys) await page.keyboard.press(ch === ' ' ? 'Space' : ch) }
const promptOf = async (page: Page) => (await page.locator('.prompt').first().textContent()) ?? ''
const notLearned = (page: Page) => page.getByRole('button', { name: 'I haven’t learned this' })
const next = (page: Page) => page.getByRole('button', { name: /^Next/ })

/** Answers the question on screen right and waits for its feedback. */
async function answerRight(page: Page) {
  const prompt = await promptOf(page), a = solve(prompt, await pictureOf(page))
  expect(a, prompt).not.toBeNull()
  if (a === 'yes' || a === 'no') await page.getByRole('button', { name: a === 'yes' ? /^Yes/ : /^No/ }).click()
  else await type(page, a!)
  await page.keyboard.press('Enter')
  await expect(page.locator('.verdict'), prompt).toHaveText('Right.')
}

/** On to the next question, or the block's end. */
async function goOn(page: Page) {
  await page.keyboard.press('Enter')
  await expect(next(page)).toHaveCount(0)
}

/** Nothing scrolls sideways, and axe finds nothing. */
async function look(page: Page, where: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${where} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
  await scan(page, where)
}

/** Answers right to the end of the part; the questions answered. */
async function finishPart(page: Page): Promise<number> {
  let n = 0
  for (; !(await page.getByRole('heading', { name: /math check done\.$/ }).count()); n++) {
    if (n > 10) throw new Error('the part never ended')
    await answerRight(page)
    await goOn(page)
  }
  return n
}

for (const c of CELLS) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme })

  test('the math check: what it is, "I haven’t learned this", a reload part-way, and lessons once it’s done', async ({ page }) => {
    test.setTimeout(180_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page)
    await expect(page.locator('.plan-line')).toContainText('a math check to see what you already know', { ignoreCase: true })
    await begin(page)

    // What it is, and which class to start from.
    await expect(headingOf(page)).toHaveText('A short math check')
    await expect(headingOf(page)).toBeFocused()
    await expect(blockOf(page)).toHaveText('Math check')
    await look(page, 'the check’s first screen')
    await page.getByRole('radio', { name: 'Algebra 1' }).click()
    await expect(page.getByRole('radio', { name: 'Algebra 1' })).toBeChecked()
    await expect(page.getByRole('button', { name: /^Start/ })).toBeFocused()
    await page.keyboard.press('Enter')

    // The button answers for the learner, with no mark for it and nothing to dispute.
    await expect(page.locator('h1.prompt')).toBeFocused()
    await expect(page.getByRole('button', { name: /^Check/ })).toBeInViewport({ ratio: 1 })
    expect((await notLearned(page).boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await look(page, 'a check question')
    await notLearned(page).click()
    await expect(page.getByText('That’s fine. It goes on the list to learn.')).toBeVisible()
    await expect(page.locator('.verdict')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'I was right' })).toHaveCount(0)
    await expect(notLearned(page)).toHaveCount(0)
    await expect(next(page)).toBeFocused()
    await look(page, 'after "I haven’t learned this"')
    await goOn(page)

    // A right answer, then closed on the next question: a reload carries straight on with the same one.
    await answerRight(page)
    await goOn(page)
    const waiting = await promptOf(page)
    await page.reload()
    await expect(blockOf(page)).toHaveText('Math check')
    await expect(page.locator('h1.prompt')).toHaveText(waiting)

    let asked = 2 + await finishPart(page)
    expect(asked).toBeLessThanOrEqual(10)
    await look(page, 'the check’s end')
    // No rating, and no score: only how many were answered.
    await expect(page.getByRole('radiogroup', { name: 'Next time, make it' })).toHaveCount(0)
    await page.keyboard.press('Enter')
    await expect(headingOf(page)).toHaveText('Done for today.')
    await expect(page.locator('.prose')).toContainText(`${asked} math check questions answered.`)
    await expect(page.locator('.prose')).not.toContainText('right')
    await page.getByRole('button', { name: 'Back to today' }).click()

    // Another part a day until it has what it needs, three parts at most; then lessons.
    let n = 2
    for (; ; n++) {
      if (n > 4) throw new Error('the check never finished')
      await page.clock.setSystemTime(day(n))
      await page.reload()
      await expect(page.locator('.plan-line')).toContainText(/math/i)
      if (!/math check/i.test((await page.locator('.plan-line').textContent()) ?? '')) break
      await page.getByRole('button', { name: 'Begin' }).click()
      await expect(headingOf(page)).toHaveText('More of the math check')
      // The class was given, so it isn't asked again.
      await expect(page.getByRole('radiogroup', { name: 'Math class now' })).toHaveCount(0)
      await page.keyboard.press('Enter')
      await expect(page.locator('h1.prompt')).toBeVisible()
      asked += await finishPart(page)
      await page.keyboard.press('Enter')
      await expect(headingOf(page)).toHaveText('Done for today.')
      await page.getByRole('button', { name: 'Back to today' }).click()
    }
    expect(asked).toBeLessThanOrEqual(30)

    await page.getByRole('link', { name: 'Stats' }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'Math', exact: true })).toBeVisible()
    await expect(page.locator('.rows li').filter({ hasText: 'Whole numbers' })).toContainText(/\d+ known/)
    await look(page, 'Stats with math')

    // The switch takes math out of the plan.
    await page.getByRole('link', { name: 'Settings' }).click()
    const math = page.getByRole('checkbox', { name: /^Math/ })
    await expect(page.getByRole('radio', { name: 'Algebra 1' })).toBeChecked()
    await math.click()
    await expect(math).not.toBeChecked()
    await expect(page.getByRole('radiogroup', { name: 'Math class now' })).toHaveCount(0)
    await look(page, 'Settings')
    await page.getByRole('link', { name: 'Today' }).click()
    await expect(page.locator('.plan-line')).toBeVisible()
    await expect(page.locator('.plan-line')).not.toContainText(/math check|math:/i)
    expect(errors).toEqual([])
  })

  test('a first math lesson: explanation, worked examples, and the climb to a pass, with mixed numbers on the keypad', async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await start(page, onlyLesson)
    await expect(page.locator('.plan-line')).toContainText(`math: ${LESSON.title.toLowerCase()}`, { ignoreCase: true })
    await begin(page)

    await expect(headingOf(page)).toHaveText(LESSON.title)
    await expect(headingOf(page)).toBeFocused()
    await expect(blockOf(page)).toHaveText('Math lesson')
    await expect(page.getByText('Worked example')).toBeVisible()
    await look(page, 'a math explanation')
    await page.keyboard.press('Enter')
    await expect(page.locator('.worked')).toHaveCount(0)

    const seen = new Set<string>()
    for (let i = 0; !(await page.getByRole('heading', { name: 'Math lesson done.' }).count()); i++) {
      if (i > 14) throw new Error('the lesson never ended')
      const prompt = await promptOf(page), a = solve(prompt)!
      expect(seen.has(prompt), `asked twice: ${prompt}`).toBe(false)
      seen.add(prompt)
      await expect(page.locator('.skill').first()).toHaveText(LESSON.title)
      const gap = page.getByRole('button', { name: /^Space, between/ })
      if (i === 0) {
        // The space key takes the point's place, full size, and nothing is off the edge.
        const box = (await gap.boundingBox())!
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
        await expect(page.getByRole('button', { name: 'Point' })).toHaveCount(0)
        await look(page, 'the mixed-number keypad')
        // The same value as one fraction is right but not the form asked for: said, not scored.
        const [w, f] = a.split(' '), [top, bottom] = f.split('/').map(Number)
        await type(page, `${Number(w) * bottom + top}/${bottom}`)
        await page.keyboard.press('Enter')
        await expect(page.getByText('Right value. Now write it as a mixed number, like 2 3/4')).toBeVisible()
        await expect(page.locator('.verdict')).toHaveCount(0)
        await page.keyboard.press('Delete')
        for (const ch of a) await (ch === ' ' ? gap : page.getByRole('button', { name: ch === '/' ? 'Fraction bar' : ch, exact: true })).click()
        await expect(page.locator('.answer')).toHaveText(a)
        await page.getByRole('button', { name: /^Check/ }).click()
        await expect(page.locator('.verdict')).toHaveText('Right.')
      } else if (i === 3) {
        await type(page, '1 98/99')
        await page.keyboard.press('Enter')
        await expect(page.locator('.verdict')).toContainText('Not quite.')
        await expect(page.locator('.feedback .steps')).toBeVisible()
        await look(page, 'a missed math problem')
      } else await answerRight(page)
      if (await page.getByText(/^Lesson passed\./).count()) await look(page, 'a passed lesson')
      await goOn(page)
    }
    await page.getByRole('radio', { name: 'Same' }).click()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: 'Math lesson done.' })).toHaveCount(0)
    await page.goto('/stats')
    await expect(page.getByRole('heading', { level: 2, name: 'Math', exact: true })).toBeVisible()
    expect(errors).toEqual([])
  })
})
