import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { giving, pieceFor, rightAnswer, type Kept } from './solve.ts'

export { pieceFor, solve } from './solve.ts'

/** Lets motion finish (axe reads colours mid-fade otherwise), then fails on any WCAG 2.1 A/AA or best-practice violation. */
export async function scan(page: Page, where: string) {
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity) // not the caret blink
    .map((a) => a.finished.catch(() => undefined))))
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  const found = r.violations.map((v) => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}${v.id === 'color-contrast' ? ` [${v.nodes[0]?.any[0]?.message ?? ''}] text: ${JSON.stringify(v.nodes.map((n) => n.html).join(' | ').slice(0, 300))}` : ''}`)
  expect(found, found.join('\n')).toEqual([])
}

/** What a screen reader says for the picture on screen, or nothing when the question has none. */
export async function pictureOf(page: Page): Promise<string> {
  const svg = page.locator('svg#picture')
  return (await svg.count()) ? (await svg.getAttribute('aria-label')) ?? '' : ''
}

/** The block label in the session header, and the screen's main heading. */
export const blockOf = (page: Page) => page.locator('.sess-head .block')
/** Unfolds every unit on a lesson page, or every part of Stats, Coach or About, so that anything in them can be pressed. */
export async function unfold(page: Page) {
  for (const shut of await page.locator('details:is(.jv-unit, .fold):not([open]) > summary').all().then((all) => all.reverse())) await shut.click()
}
export const headingOf = (page: Page) => page.locator('main h1')
/** On Today, "What's in it": the plan's parts, folded or not. Its text is the parts one after another, with nothing between them. */
export const planOf = (page: Page) => page.locator('.plan-in')

/** The problem's words. Algebra is drawn, so what's on the page isn't its text; the prompt carries that in data-prompt. */
export const promptOf = async (page: Page): Promise<string> => {
  const el = page.locator('.prompt').first()
  return (await el.getAttribute('data-prompt')) ?? (await el.textContent()) ?? ''
}

/** What the app keeps for a reload about the question on screen, or null when what's kept is another screen's. */
export const keptFor = async (page: Page): Promise<Kept | null> => {
  const prompt = await promptOf(page)
  return page.evaluate((prompt) => new Promise<Kept | null>((resolve, reject) => {
    const open = indexedDB.open('brainsmithing')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const q = open.result.transaction('meta').objectStore('meta').get('session')
      q.onerror = () => reject(q.error)
      q.onsuccess = () => {
        const p = (q.result as { view?: { served?: { problem: { prompt: string; answer: { kind: string; text?: string; options?: { text: string }[]; raw?: { n: bigint; s: number }; value?: { n: bigint; s: number } | number }; diagram?: Kept['board'] } } } } | null)?.view?.served?.problem
        open.result.close()
        if (p?.prompt !== prompt) { resolve(null); return }
        const { kind, text, options, raw, value } = p.answer
        // A weekday is its number, a length of time is 4:35, and any number close enough to the true one will do.
        const late = kind === 'day' ? String(value) : kind === 'span' ? `${Math.floor(Number(value) / 60)}:${String(Number(value) % 60).padStart(2, '0')}` : kind === 'near' && typeof value === 'object' ? (Number(value.n) / 10 ** value.s).toFixed(value.s) : null
        resolve({ kind, ...(kind === 'math' || kind === 'word' || kind === 'spell' ? { text } : late !== null ? { text: late } : {}), ...(kind === 'choice' ? { text, options: options!.map((o) => o.text) } : {}), ...(kind === 'spot' ? { board: p.diagram } : {}), ...(raw ? { raw: (Number(raw.n) / 10 ** raw.s).toFixed(raw.s) } : {}) })
      }
    }
  }), prompt)
}
/** The algebra answer to the question on screen, or null when it isn't algebra. */
export const algebraAnswer = async (page: Page): Promise<string | null> => { const k = await keptFor(page); return k?.kind === 'math' ? k.text! : null }

/** Keys pressed one by one; a space is the Space key. */
export const pressAll = async (page: Page, keys: Iterable<string>) => { for (const k of keys) await page.keyboard.press(k === ' ' ? 'Space' : k) }

/** Gives an answer, without checking it: a button, keys on a pad, or a mark on the picture. */
export async function enter(page: Page, answer: string, kept: Kept | null = null) {
  const how = giving(answer, kept)
  if ('button' in how) await page.getByRole('button', { name: how.button }).click()
  else await pressAll(page, how.keys)
}

/** On a passage's own page (a phone, and too long to share one with its question), goes on to the question; false anywhere else. */
export async function toQuestion(page: Page): Promise<boolean> {
  const on = page.getByRole('button', { name: /^(On to the questions|Back to the question)/ })
  if (!(await on.count())) return false
  await on.click()
  await expect(page.locator('.read-ask')).toBeVisible()
  return true
}

/** Enters the right answer to a word, spelling, trivia, reading, English, math or mental-math question, whatever its kind; false when it's none of them (FTC). */
export async function enterRight(page: Page): Promise<boolean> {
  await toQuestion(page)
  const kept = await keptFor(page), a = rightAnswer(await promptOf(page), await pictureOf(page), kept)
  if (a === null) return false
  await enter(page, a, kept)
  return true
}

/**
 * On a writing task, writes it, looks it over, sees the examples and finishes; false anywhere else.
 * Each screen is waited for by its heading: a draft and a piece save a moment after the click.
 */
export async function writePiece(page: Page): Promise<boolean> {
  const start = page.getByRole('button', { name: /^Start writing/ })
  if (!(await start.count())) return false
  const text = await pieceFor((await headingOf(page).textContent()) ?? '')
  await start.click()
  await page.getByRole('textbox', { name: 'Your writing' }).fill(text)
  await page.getByRole('button', { name: 'Look it over' }).click()
  await expect(headingOf(page)).toHaveText('Look it over')
  await page.getByRole('button', { name: /^See two examples/ }).click()
  await expect(headingOf(page)).toHaveText('Two ways to do it')
  await page.getByRole('button', { name: 'I’m done' }).click()
  await expect(headingOf(page)).not.toHaveText('Two ways to do it')
  return true
}

/** Everything kept in writing's own database. */
export const keptWriting = (page: Page, store: 'pieces' | 'drafts') => page.evaluate((store) => new Promise<{ text: string }[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing-writing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction(store).objectStore(store).getAll()
    q.onsuccess = () => { resolve(q.result as { text: string }[]); open.result.close() }
    q.onerror = () => reject(q.error)
  }
}), store)
