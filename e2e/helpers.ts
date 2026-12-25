import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { giving, rightAnswer, type Kept } from './solve.ts'

export { solve } from './solve.ts'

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
export const headingOf = (page: Page) => page.locator('main h1')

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
        const p = (q.result as { view?: { served?: { problem: { prompt: string; answer: { kind: string; text?: string; options?: { text: string }[] }; diagram?: Kept['board'] } } } } | null)?.view?.served?.problem
        open.result.close()
        if (p?.prompt !== prompt) { resolve(null); return }
        const { kind, text, options } = p.answer
        resolve({ kind, ...(kind === 'math' || kind === 'word' || kind === 'spell' ? { text } : {}), ...(kind === 'choice' ? { text, options: options!.map((o) => o.text) } : {}), ...(kind === 'spot' ? { board: p.diagram } : {}) })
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
