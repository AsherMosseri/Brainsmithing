import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { solveMath } from '../src/gen/math/check/solve.ts'
import { keysFor } from '../src/gen/math/check/typing.ts'

/** Lets motion finish (axe reads colours mid-fade otherwise), then fails on any WCAG 2.1 A/AA or best-practice violation. */
export async function scan(page: Page, where: string) {
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity) // not the caret blink
    .map((a) => a.finished.catch(() => undefined))))
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  const found = r.violations.map((v) => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}${v.id === 'color-contrast' ? ` [${v.nodes[0]?.any[0]?.message ?? ''}] text: ${JSON.stringify(v.nodes.map((n) => n.html).join(' | ').slice(0, 300))}` : ''}`)
  expect(found, found.join('\n')).toEqual([])
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const lowest = (a: number, b: number) => `${a / gcd(a, b)}/${b / gcd(a, b)}`

/** Strand C's prompts, from the words on screen. */
function solveDividing(p: string): string | number | null {
  const at = (re: RegExp) => re.exec(p)?.slice(1)
  const [a, b, c, d] = [...p.matchAll(/\d+(?=\/)|(?<=\/)\d+/g)].map((m) => Number(m[0]))
  let m: string[] | undefined
  if ((m = at(/^Is (\d+) divisible by (\d+)\?$/))) return Number(m[0]) % Number(m[1]) === 0 ? 'yes' : 'no'
  if (/^Which is bigger/.test(p)) return a * d > c * b ? `${a}/${b}` : `${c}/${d}`
  if ((m = at(/^\S+ ([+\-×÷]) \S+ as a fraction$/))) {
    if (m[0] === '×') return lowest(a * c, b * d)
    if (m[0] === '÷') return lowest(a * d, b * c)
    return lowest(m[0] === '+' ? a * d + c * b : a * d - c * b, b * d)
  }
  if ((m = at(/^([\d.]+)% as a fraction$/))) return lowest(Number(m[0]) * 10, 1000)
  if (/in lowest terms$/.test(p)) return lowest(a, b)
  if ((m = at(/cut off after (\d) places$/))) return Math.floor((a * 10 ** Number(m[0])) / b) / 10 ** Number(m[0])
  if (/as a percent$/.test(p)) return (100 * a) / b
  if ((m = at(/^(\d+)\/(\d+) (?:of (\d+) )?as a decimal$/)) || (m = at(/^(\d+)\/(\d+) of (\d+)$/))) return (Number(m[0]) * Number(m[2] ?? 1)) / Number(m[1])
  if ((m = at(/^(\d+) ÷ (\d+)(?: as a decimal)?$/))) return Number(m[0]) / Number(m[1])
  if ((m = at(/^(\d+)% (?:of|tip on) ([\d.]+)(?: as a decimal)?$/))) return (Number(m[0]) * Number(m[1])) / 100
  if ((m = at(/^(\d+) after (\d+)% and (\d+)% off both off the full price$/))) return (Number(m[0]) * (100 - Number(m[1]) - Number(m[2]))) / 100
  if ((m = at(/^(\d+) after (\d+)% off(?: then (\d+)% (off|tax))?$/))) return (Number(m[0]) * (100 - Number(m[1])) * (100 + (m[3] === 'tax' ? 1 : -1) * Number(m[2] ?? 0))) / 10_000
  if ((m = at(/^(\d+) plus (\d+)%$/))) return (Number(m[0]) * (100 + Number(m[1]))) / 100
  if ((m = at(/^(Up|Down) (\d+)% then (?:up|down) (\d+)%\./))) { const s = m[0] === 'Up' ? 1 : -1; return ((100 + s * Number(m[1])) * (100 - s * Number(m[2]))) / 100 }
  return null
}

/** What a screen reader says for the picture on screen, or nothing when the question has none. */
export async function pictureOf(page: Page): Promise<string> {
  const svg = page.locator('svg#picture')
  return (await svg.count()) ? (await svg.getAttribute('aria-label')) ?? '' : ''
}

/** A math or mental-math question's answer as keys, from its prompt and its picture's words; null for anything else (FTC items). */
export function solve(prompt: string, picture = ''): string | null {
  const math = solveMath(prompt, picture)
  if (math !== null) return math
  const p = prompt.replace(/−/g, '-').replace(/,/g, '').replace(/\$/g, '')
  const digitRoot = (n: number) => (n === 0 ? 0 : 1 + ((Math.abs(n) - 1) % 9))
  const check = /^Does (.+) = (\d+) pass the digit-sum check\?$/.exec(p)
  if (check) {
    const sum = check[1].split('+').reduce((a, x) => a + Number(x), 0)
    return digitRoot(sum) === digitRoot(Number(check[2])) ? 'yes' : 'no'
  }
  const change = /^Change from (\d+) for ([\d.]+)$/.exec(p)
  const dividing = solveDividing(p)
  let v: number
  if (typeof dividing === 'string') return dividing
  if (dividing !== null) v = dividing
  else if (change) v = Number(change[1]) - Number(change[2])
  else if (/^Double \d/.test(p)) v = 2 * Number(p.slice(7))
  else if (/^Half of \d/.test(p)) v = Number(p.slice(8)) / 2
  else if (/^[\d\s+\-×*/().]+$/.test(p)) v = Function(`return (${p.replace(/×/g, '*')})`)() as number
  else return null
  return String(Math.round(v * 10_000) / 10_000)
}

/** The block label in the session header, and the screen's main heading. */
export const blockOf = (page: Page) => page.locator('.sess-head .block')
export const headingOf = (page: Page) => page.locator('main h1')

/** The problem's words. Algebra is drawn, so what's on the page isn't its text; the prompt carries that in data-prompt. */
export const promptOf = async (page: Page): Promise<string> => {
  const el = page.locator('.prompt').first()
  return (await el.getAttribute('data-prompt')) ?? (await el.textContent()) ?? ''
}

/** The algebra answer to the question on screen, or null when it isn't algebra. Its words can test an answer but not give one, so this reads the session the app keeps for a reload. */
export const algebraAnswer = async (page: Page): Promise<string | null> => {
  const prompt = await promptOf(page)
  return page.evaluate((prompt) => new Promise<string | null>((resolve, reject) => {
    const open = indexedDB.open('brainsmithing')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const q = open.result.transaction('meta').objectStore('meta').get('session')
      q.onerror = () => reject(q.error)
      q.onsuccess = () => {
        const p = (q.result as { view?: { served?: { problem: { prompt: string; answer: { kind: string; text?: string } } } } } | null)?.view?.served?.problem
        open.result.close()
        resolve(p?.prompt === prompt && p.answer.kind === 'math' ? p.answer.text! : null)
      }
    }
  }), prompt)
}

/** Keys pressed one by one; a space is the Space key. */
export const pressAll = async (page: Page, keys: Iterable<string>) => { for (const k of keys) await page.keyboard.press(k === ' ' ? 'Space' : k) }

/** Enters an answer, without checking it: Yes or No, a word button ("no solution"), or typed. */
export async function enter(page: Page, answer: string, algebra = false) {
  if (answer === 'yes' || answer === 'no') { await page.getByRole('button', { name: answer === 'yes' ? /^Yes/ : /^No/ }).click(); return }
  const keys = algebra ? keysFor(answer) : [...answer]
  if (keys) await pressAll(page, keys)
  else await page.getByRole('button', { name: new RegExp(`^${answer}$`, 'i') }).click()
}

/** Enters the right answer to a math or mental-math question; false when it's neither (FTC). */
export async function enterRight(page: Page): Promise<boolean> {
  const algebra = await algebraAnswer(page), a = algebra ?? solve(await promptOf(page))
  if (a === null) return false
  await enter(page, a, algebra !== null)
  return true
}
