import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/** Lets motion finish (axe reads colours mid-fade otherwise), then fails on any WCAG 2.1 A/AA or best-practice violation. */
export async function scan(page: Page, where: string) {
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity) // not the caret blink
    .map((a) => a.finished.catch(() => undefined))))
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  const found = r.violations.map((v) => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}${v.id === 'color-contrast' ? ` [${v.nodes[0]?.any[0]?.message ?? ''}] text: ${JSON.stringify(v.nodes.map((n) => n.html).join(' | ').slice(0, 300))}` : ''}`)
  expect(found, found.join('\n')).toEqual([])
}

/** A mental-math prompt's answer as keys, or null for anything else (FTC items). */
export function solve(prompt: string): string | null {
  const p = prompt.replace(/−/g, '-').replace(/,/g, '').replace(/\$/g, '')
  const digitRoot = (n: number) => (n === 0 ? 0 : 1 + ((Math.abs(n) - 1) % 9))
  const check = /^Does (.+) = (\d+) pass the digit-sum check\?$/.exec(p)
  if (check) {
    const sum = check[1].split('+').reduce((a, x) => a + Number(x), 0)
    return digitRoot(sum) === digitRoot(Number(check[2])) ? 'yes' : 'no'
  }
  const change = /^Change from (\d+) for ([\d.]+)$/.exec(p)
  let v: number
  if (change) v = Number(change[1]) - Number(change[2])
  else if (/^Double \d/.test(p)) v = 2 * Number(p.slice(7))
  else if (/^Half of \d/.test(p)) v = Number(p.slice(8)) / 2
  else if (/^[\d\s+\-×*/().]+$/.test(p)) v = Function(`return (${p.replace(/×/g, '*')})`)() as number
  else return null
  return String(Math.round(v * 1000) / 1000)
}

/** The block label in the session header, and the screen's main heading. */
export const blockOf = (page: Page) => page.locator('.sess-head .block')
export const headingOf = (page: Page) => page.locator('main h1')
