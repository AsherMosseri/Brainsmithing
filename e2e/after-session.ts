import { gzipSync } from 'node:zlib'
import { expect, type Page } from '@playwright/test'
import { masteredLog } from '../src/subjects/mental/sprint-fixture.ts'

export const MONDAY = (h: number, m = 0) => new Date(2027, 0, 4, h, m)

/** Opens the app at `now`, on a clock the test controls, with a backup in which a session ended yesterday; ends on Today. `also` is anything else that's in the backup. */
export async function afterASession(page: Page, now: Date, settings: Record<string, unknown> = {}, also: readonly Record<string, unknown>[] = []) {
  await page.clock.install({ time: now })
  await page.goto('/settings')
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
  const t = now.getTime() - 86_400_000
  const more: Record<string, unknown>[] = [
    { k: 'ss', t, phase: 'start', len: 10 },
    { k: 'ss', t: t + 60_000, phase: 'end', left: 0 },
    ...Object.entries({ 'asked.bedtime': true, ...settings }).map(([key, val], i) => ({ k: 'st', t: t + 120_000 + i, key, val })),
    ...also,
  ]
  // One trick known, so Stats has something to show.
  const backup = { format: 'brainsmithing-backup', version: 1, events: masteredLog(['mm.a1'], now.getTime(), more) }
  await page.locator('input[type=file]').setInputFiles({ name: 'backup.json.gz', mimeType: 'application/gzip', buffer: gzipSync(JSON.stringify(backup)) })
  await expect(page.getByText(/^Restored \d+ answers and settings/)).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
}

export interface Logged { k: string; skill?: string; ok?: boolean; blk?: string; g?: number | null }
/** Everything in the device's log. */
export const logOf = (page: Page) => page.evaluate(() => new Promise<Logged[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('events').objectStore('events').getAll()
    q.onsuccess = () => { resolve(q.result as Logged[]); open.result.close() }
    q.onerror = () => reject(q.error)
  }
}))

/** Nothing wider than the window, or than the box a question or a program scrolls in: what's too wide there scrolls sideways inside it, and the page never knows. */
export const fits = async (page: Page, where: string) =>
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth - window.innerWidth, ...[...document.querySelectorAll('.jv-scroll')].map((e) => e.scrollWidth - e.clientWidth))), where).toBeLessThanOrEqual(0)
/** This device's name in the log, which its sittings' names start with. */
export const writerOf = (page: Page) => page.evaluate(() => new Promise<string>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('meta').objectStore('meta').get('writer')
    q.onsuccess = () => { resolve(q.result as string); open.result.close() }
    q.onerror = () => reject(q.error)
  }
}))

/** Every button on screen is at least 44 px each way, once motion is over: one still unfolding measures small. */
export async function targets(page: Page, where: string) {
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity) // not the caret blink
    .map((a) => a.finished.catch(() => undefined))))
  const small = await page.locator('main button').evaluateAll((bs) => bs.flatMap((b) => {
    const r = b.getBoundingClientRect()
    return r.width && (r.width < 43.9 || r.height < 43.9) ? [`${b.getAttribute('aria-label') ?? b.textContent}: ${r.width.toFixed(1)} x ${r.height.toFixed(1)}`] : []
  }))
  expect(small, where).toEqual([])
}
