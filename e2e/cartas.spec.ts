import { expect, test, type Page } from '@playwright/test'
import { LETTERS } from '../src/gen/cartas/letters.ts'
import { READS } from '../src/gen/cartas/reads/index.ts'
import { button, look } from './aloud'
import { afterASession, logOf, MONDAY } from './after-session'
import { headingOf } from './helpers'
import { settle, tap } from './say-it'

// Longer reads and "Write back": a text read and its questions answered, by the
// keyboard and by tapping, just reading, a letter answered, left and gone on
// with, cleared, and every screen at each size.

async function openFromSpanish(page: Page, name: 'Longer reads' | 'Write back') {
  await afterASession(page, MONDAY(17))
  await tap(page.getByRole('button', { name: 'Lessons', exact: true }))
  await tap(page.getByRole('button', { name: 'Spanish', exact: true }))
  await expect(headingOf(page)).toHaveText('Spanish')
  await tap(page.getByRole('button', { name, exact: true }))
  await expect(headingOf(page)).toHaveText(name)
}
const mine = async (page: Page) => (await logOf(page)).filter((e) => e.skill?.startsWith('cartas.')) as unknown as { k: string; skill: string; mark?: string; ok?: boolean; g?: null; resp?: string }[]
/** What the device's own store of answers has in it. */
const onDevice = (page: Page) => page.evaluate(() => new Promise<{ id: string; text: string }[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing-cartas')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => { const q = open.result.transaction('cartas').objectStore('cartas').getAll(); q.onsuccess = () => { open.result.close(); resolve(q.result as { id: string; text: string }[]) }; q.onerror = () => reject(q.error) }
}))
const right = (r: number, q: number) => READS[r].questions[q].choices.find((c) => c.ok)!.text
const box = (page: Page) => page.getByRole('textbox', { name: 'Your answer, in Spanish' })
const choice = (page: Page, text: string) => page.getByRole('group', { name: 'Your answer' }).getByRole('button').filter({ hasText: text })
/** Unfolds the level it's in, if it's folded, and opens it. A button in a closed fold has no role. Each is a tap by itself: one right after a page opens is dropped. */
async function pick(page: Page, title: string) {
  const fold = page.locator('details.jv-unit').filter({ hasText: title })
  if (!(await fold.evaluate((e) => (e as HTMLDetailsElement).open))) await tap(fold.locator('summary'))
  await tap(fold.getByRole('button', { name: new RegExp(`^${title}`) }))
  await expect(headingOf(page)).toHaveText(title)
}

test('a text by the keyboard alone: a word’s meaning, four questions, the line that answers, and the end', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await openFromSpanish(page, 'Longer reads')
  await button(page, 'Read it').focus()
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).toHaveText(READS[0].title)
  await expect(headingOf(page)).toBeFocused()
  const word = page.locator('.ct-word').first()
  await word.focus()
  await page.keyboard.press('Enter')
  await expect(word).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByText('(swimming pool)')).toBeVisible()
  await page.keyboard.press('Space')
  await expect(page.getByText('(swimming pool)')).toHaveCount(0)
  await headingOf(page).focus()
  for (let q = 0; q < 4; q++) {
    const wide = await page.evaluate(() => matchMedia('(min-width: 900px)').matches)
    if (q === 0 && !wide) await page.keyboard.press('Enter')
    await expect(page.getByText(`Question ${q + 1} of 4`)).toBeVisible()
    const names = await page.getByRole('group', { name: 'Your answer' }).getByRole('button').allTextContents(), at = names.findIndex((n) => n.startsWith(right(0, q)))
    await page.keyboard.press(`${q === 1 ? ((at + 1) % 3) + 1 : at + 1}`)
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toContainText(q === 1 ? 'Not quite.' : 'Right.')
    await expect(page.locator('mark.line')).toHaveCount(1)
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText('That’s a whole text in Spanish.')
  await expect(page.getByText('3 of 4 right.')).toBeVisible()
  await expect.poll(async () => (await mine(page)).length).toBe(5)
  const log = await mine(page)
  expect(log.map((e) => e.k)).toEqual(['at', 'at', 'at', 'at', 'mk']); expect(log.map((e) => e.ok)).toEqual([true, false, true, true, undefined]); expect(log[4].mark).toBe('placed'); expect(log.slice(0, 4).every((e) => e.g === null)).toBe(true)
  expect(errors).toEqual([])
})

test('just reading is a whole way through, and the next text is waiting', async ({ page }) => {
  await openFromSpanish(page, 'Longer reads')
  await tap(button(page, 'Read it'))
  await tap(button(page, 'Just reading, all done'))
  await expect(headingOf(page)).toHaveText('That’s a whole text in Spanish.')
  await expect(page.getByText(/right\./)).toHaveCount(0)
  await expect.poll(async () => (await mine(page)).map((e) => [e.k, e.skill, e.mark])).toEqual([['mk', READS[0].id, 'placed']])
  await tap(button(page, `Next: ${READS[1].title}`))
  await expect(headingOf(page)).toHaveText(READS[1].title)
  await tap(button(page, /^Back/))
  await expect(headingOf(page)).toHaveText('Longer reads')
  await expect(page.locator('details[open] .v')).toHaveText(['read'])
})

test('left part-way, a text goes on from where it was', async ({ page }) => {
  await openFromSpanish(page, 'Longer reads')
  await pick(page, READS[1].title)
  const wide = await page.evaluate(() => matchMedia('(min-width: 900px)').matches)
  if (!wide) await tap(button(page, 'Four questions on it'))
  await tap(choice(page, right(1, 0)))
  await tap(button(page, /^Check/))
  await tap(button(page, /^Next/))
  await expect(page.getByText('Question 2 of 4')).toBeVisible()
  await tap(button(page, /^Back(?! to)/))
  await expect(page.getByRole('heading', { name: 'Go on with' })).toBeVisible()
  await expect(page.locator('.jv-up')).toHaveText(READS[1].title)
  await tap(button(page, 'Read it'))
  await expect(headingOf(page)).toHaveText(READS[1].title)
  if (!wide) await tap(button(page, 'Back to the question'))
  for (let q = 1; q < 4; q++) {
    await expect(page.getByText(`Question ${q + 1} of 4`)).toBeVisible()
    await tap(choice(page, right(1, q)))
    await tap(button(page, /^Check/))
    await tap(button(page, q === 3 ? /^Finish/ : /^Next/))
  }
  await expect(page.getByText('All 4 right.')).toBeVisible()
  await tap(button(page, 'All the texts'))
  await expect(page.getByRole('heading', { name: 'Go on with' })).toHaveCount(0)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test('the text and the question are a tap apart, and “See the line” goes to it', async ({ page }) => {
    await openFromSpanish(page, 'Longer reads')
    await pick(page, 'El piano de medianoche')
    const at = READS.findIndex((r) => r.title === 'El piano de medianoche')
    await expect(page.locator('.read-ask')).toBeHidden()
    await tap(button(page, 'Four questions on it'))
    await expect(page.locator('.read-text')).toBeHidden()
    await expect(page.locator('.read-ask h2')).toHaveAttribute('lang', 'es')
    await tap(button(page, 'The text'))
    await expect(page.locator('.read-text')).toBeVisible()
    await tap(button(page, 'Back to the question').or(button(page, 'Four questions on it')))
    await tap(choice(page, right(at, 0)))
    await tap(button(page, /^Check/))
    await expect(page.locator('.verdict')).toContainText('Right.')
    await tap(button(page, 'See the line'))
    await expect(page.locator('mark.line')).toBeInViewport()
    await expect(page.locator('mark.line')).toBeFocused()
    await tap(button(page, /^Back to the question/))
    await tap(button(page, 'Report a problem'))
    await expect(button(page, 'Reported')).toBeDisabled()
    await tap(button(page, /^Next/))
    await expect(page.getByText('Question 2 of 4')).toBeVisible()
  })
  test('the row of letters types into the answer', async ({ page }) => {
    await openFromSpanish(page, 'Write back')
    await tap(button(page, 'Open it'))
    await tap(button(page, /^Write back/))
    await expect(box(page)).toBeFocused()
    await box(page).pressSequentially('Ma')
    await tap(button(page, 'eñe'))
    await box(page).pressSequentially('ana')
    await expect(box(page)).toHaveValue('Mañana')
  })
})

test('a letter: written, left, gone on with after a reload, looked over, compared, and rated', async ({ page }) => {
  const errors: string[] = [], asked: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await openFromSpanish(page, 'Write back')
  await expect(page.getByText('You’re the judge.')).toHaveCount(1)
  await tap(button(page, 'Open it'))
  await expect(headingOf(page)).toHaveText(LETTERS[0].title)
  await tap(button(page, /^Write back/))
  await expect(button(page, 'Look it over')).toBeDisabled()
  page.on('request', (r) => asked.push(`${r.url()} ${r.postData() ?? ''}`))
  const text = 'Hola, Lucía:\nMi autobus llega el sabado. Usted tiene un perro? Te mando un abrazo.'
  await box(page).fill(text)
  await expect.poll(async () => (await onDevice(page)).map((x) => x.text)).toEqual([text])
  await tap(button(page, 'See the letter'))
  await expect(page.getByText('¿A qué hora llega tu autobús?')).toBeVisible()
  await page.goto('/write-back')
  await expect(headingOf(page)).toHaveText('Write back')
  await expect(page.getByRole('heading', { name: 'Go on with' })).toBeVisible()
  await tap(button(page, 'Open it'))
  await tap(button(page, /^Go on with your answer/))
  await expect(box(page)).toHaveValue(text)
  await tap(button(page, 'Look it over'))
  await expect(headingOf(page)).toHaveText('Look it over')
  await expect(headingOf(page)).toBeFocused()
  const found = page.getByRole('region', { name: 'Worth a second look' })
  await expect(found.getByRole('listitem')).toHaveCount(3)
  await expect(found).toContainText('Usted tiene un perro?'); await expect(found).toContainText('autobús and sábado')
  await settle(page)
  await page.getByRole('checkbox').first().check()
  await tap(button(page, /^See one answer/))
  await expect(headingOf(page)).toHaveText('One way to answer')
  await expect(page.getByText('¿cómo se llama el perro?')).toBeVisible()
  await tap(button(page, 'Change something in it'))
  await expect(box(page)).toHaveValue(text)
  await tap(button(page, 'Look it over'))
  await expect(page.getByRole('checkbox').first()).toBeChecked()
  await tap(button(page, /^See one answer/))
  await tap(button(page, /^Close/))
  await expect(headingOf(page)).toHaveText('That one’s answered.')
  // The log has a mark, and neither it nor anything that left the page has a word of the answer.
  await expect.poll(async () => (await mine(page)).map((e) => [e.k, e.mark])).toEqual([['mk', 'placed']])
  expect(JSON.stringify(await logOf(page))).not.toContain('autobus llega'); expect(asked.filter((x) => /autobus|abrazo/.test(decodeURIComponent(x)))).toEqual([])
  expect(errors).toEqual([])
})

test('an answer is cleared for good, once it’s been asked, and an empty one is never kept', async ({ page }) => {
  await openFromSpanish(page, 'Write back')
  await pick(page, LETTERS[1].title)
  await tap(button(page, /^Write back/))
  await box(page).fill('Hola, Dani')
  await box(page).fill('')
  await tap(button(page, /^Back/))
  await expect.poll(() => onDevice(page)).toEqual([])
  await tap(button(page, /^Write back/))
  await box(page).fill('Hola, Dani')
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText(LETTERS[1].title)
  await tap(button(page, 'Clear what I wrote'))
  await tap(button(page, 'Keep it'))
  await expect(button(page, 'Clear what I wrote')).toBeFocused()
  expect(await onDevice(page)).toHaveLength(1)
  await tap(button(page, 'Clear what I wrote'))
  await tap(button(page, 'Clear it'))
  await expect(page.getByText('Cleared.')).toBeVisible()
  await expect.poll(() => onDevice(page)).toEqual([])
  await expect(button(page, /^Write back/)).toBeVisible()
})

test('a missed one comes back another day', async ({ page }) => {
  await openFromSpanish(page, 'Write back')
  await tap(button(page, 'Open it'))
  await tap(button(page, /^Write back/))
  await box(page).fill('No sé')
  await tap(button(page, 'Look it over'))
  await tap(button(page, /^See one answer/))
  await tap(button(page, /^Missed/))
  await expect(page.getByText('It comes back another day.')).toBeVisible()
  await expect.poll(async () => (await mine(page)).map((e) => e.mark)).toEqual(['setback'])
  await page.clock.setSystemTime(MONDAY(17).getTime() + 86_400_000)
  await page.goto('/write-back')
  await expect(headingOf(page)).toHaveText('Write back')
  await expect(page.getByRole('heading', { name: 'Once more' })).toBeVisible()
  await expect(page.locator('.jv-up')).toHaveText(LETTERS[0].title)
  // It opens on the page to write on, with what was there, and not beside the model.
  await tap(button(page, 'Open it'))
  await tap(button(page, /^Go on with your answer/))
  await expect(box(page)).toHaveValue('No sé')
})

test('a double tap is one: the second half does nothing on the screen that comes up', async ({ page }) => {
  await openFromSpanish(page, 'Write back')
  await settle(page)
  await button(page, 'Open it').dblclick()
  await settle(page)
  await expect(headingOf(page)).toHaveText(LETTERS[0].title)
  await expect(headingOf(page)).toBeFocused()
})

test('not after bedtime, by address either', async ({ page }) => {
  await afterASession(page, MONDAY(22, 30), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  for (const path of ['/spanish-reads', '/write-back']) { await page.goto(path); await expect(page.locator('.plan-line')).toBeVisible(); await expect(page).toHaveURL(/\/$/) }
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })
  const phone = c.viewport.width < 900
  async function reads(page: Page, how: string) {
    await look(page, `Longer reads${how}`)
    for (const title of ['Estoy en la entrada', 'Cómo armar su librero', 'Entrevista: la buzo del club']) {
      await pick(page, title)
      await tap(page.locator('.ct-word').first())
      await expect(page.locator('.ct-word').first()).toHaveAttribute('aria-expanded', 'true')
      await look(page, `${title}${how}`)
      if (phone) await tap(button(page, 'Four questions on it'))
      await tap(page.getByRole('group', { name: 'Your answer' }).getByRole('button').first())
      await tap(button(page, /^Check/))
      await look(page, `${title}, answered${how}`)
      await tap(button(page, /^Back(?! to)/))
    }
  }
  async function letters(page: Page, how: string) {
    await look(page, `Write back${how}`)
    await pick(page, LETTERS[2].title)
    await look(page, `a letter${how}`)
    await tap(button(page, /^Write back/))
    await box(page).fill('Hola profesora, prefiero el jueves. Usted tiene mis fotos? Te mando dos manana.')
    await look(page, `writing${how}`)
    await tap(button(page, 'See the letter'))
    await look(page, `writing, with the letter${how}`)
    await tap(button(page, 'Look it over'))
    await look(page, `looking it over${how}`)
    await tap(button(page, /^See one answer/))
    await look(page, `one answer${how}`)
    expect(await page.locator('.ct-rate button').evaluateAll((bs) => bs.filter((b) => b.scrollWidth > b.clientWidth).map((b) => b.textContent))).toEqual([])
    await tap(button(page, /^Got it/))
    await look(page, `the end${how}`)
  }
  const LARGE = 'html { font-size: 200% } body { font-size: 36px !important }'
  test('every screen of the texts fits, passes axe, and has buttons big enough to press', async ({ page }) => { test.setTimeout(180_000); await openFromSpanish(page, 'Longer reads'); await reads(page, '') })
  test('and of the letters', async ({ page }) => { test.setTimeout(180_000); await openFromSpanish(page, 'Write back'); await letters(page, '') })
  test('with the text twice the size, nothing runs off the side', async ({ page }) => {
    test.setTimeout(180_000)
    await openFromSpanish(page, 'Longer reads'); await page.addStyleTag({ content: LARGE }); await reads(page, ', large')
    await tap(button(page, /^Spanish/)); await tap(button(page, 'Write back')); await expect(headingOf(page)).toHaveText('Write back'); await letters(page, ', large')
  })
})
