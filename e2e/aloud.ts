import { expect, type Page } from '@playwright/test'
import { afterASession, fits, MONDAY, targets } from './after-session'
import { headingOf, scan } from './helpers'

export const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
/** The one button, by its whole name: "no recording" has the word in it too. */
export const RECORD = /^Record$/, STOP = /^Stop$/
export async function look(page: Page, where: string) { await fits(page, where); await targets(page, where); await scan(page, where) }
/** Out loud, the afternoon after a session, by way of Lessons. */
export async function openAloud(page: Page) {
  await afterASession(page, MONDAY(17))
  await page.getByRole('button', { name: 'Lessons', exact: true }).click()
  await page.getByRole('button', { name: 'Out loud', exact: true }).click()
  await expect(headingOf(page)).toHaveText('Out loud')
}
/** Unfolds its unit and opens it. */
export async function openTask(page: Page, unit: string, title: string) {
  const fold = page.locator('details.jv-unit', { has: page.getByRole('heading', { name: unit, exact: true }) })
  if (!(await fold.evaluate((e) => (e as HTMLDetailsElement).open))) await fold.locator('summary').click()
  await fold.getByRole('button', { name: new RegExp(`^${title.replace(/[?.]/g, '\\$&')}`) }).click()
  await expect(headingOf(page)).toHaveText(title)
  await expect(headingOf(page)).toBeFocused()
}
/** How many recordings the device really holds: what a list needs, and the sound itself. */
export const onDevice = (page: Page) => page.evaluate(() => new Promise<number[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing-aloud')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const tx = open.result.transaction(['about', 'sound']), a = tx.objectStore('about').count(), b = tx.objectStore('sound').count()
    tx.oncomplete = () => { open.result.close(); resolve([a.result, b.result]) }
  }
}))
