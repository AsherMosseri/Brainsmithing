import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expect, type Page } from '@playwright/test'
import { TECHNIQUES } from '../src/gen/mental/index.ts'
import { blockOf, headingOf, pressAll, scan } from './helpers'

// A day with one math lesson in it: a made-up backup has everything known but
// one skill, and that one missed in the check, so its lesson opens with the
// explanation and is all there is to do.

const SKILLS = (JSON.parse(readFileSync(new URL('../src/gen/math/skills.gen.json', import.meta.url), 'utf8')) as { skills: { id: string; title: string; strand: string }[] }).skills

const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)

function backup(id: string): Buffer {
  const events = [
    ...['ftc', 'english', 'words', 'spelling', 'reading', 'writing', 'trivia'].map((key) => ({ k: 'st', key, val: false })),
    ...TECHNIQUES.map((t) => ({ k: 'mk', skill: t.id, mark: 'placed' })),
    ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
    { k: 'at', skill: id, gen: `${id}@1`, seed: 1, tier: 2, prompt: 'x', ans: 'x', resp: '2', ok: false, ms: 9000, b: 0, g: null, blk: 'placement' },
    ...[...new Set(SKILLS.map((s) => `ma.${s.strand}`)), ...SKILLS.map((s) => s.id).filter((x) => x !== id)].map((skill) => ({ k: 'mk', skill, mark: 'placed' })),
  ].map((e, i) => ({ ...e, t: day(0).getTime() + i * 1000, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
  return gzipSync(JSON.stringify({ format: 'brainsmithing-backup', version: 1, events }))
}

/** From a fresh device to the lesson's explanation. */
export async function toLesson(page: Page, id: string) {
  await page.clock.install({ time: day(1) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.locator('input[type="file"]').setInputFiles({ name: 'brainsmithing-backup-2027-01-03.json.gz', mimeType: 'application/gzip', buffer: backup(id) })
  await expect(page.getByRole('status').filter({ hasText: /Restored \d+ answers/ })).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    await pressAll(page, ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, ''))
    await page.keyboard.press('Enter')
  }
  await expect(blockOf(page)).toHaveText('Math lesson')
  await expect(headingOf(page)).toHaveText(SKILLS.find((s) => s.id === id)!.title)
}

export const lessonOver = async (page: Page) => (await page.getByRole('heading', { name: 'Math lesson done.' }).count()) > 0

/** Nothing scrolls sideways, and axe finds nothing. */
export async function look(page: Page, where: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over, `${where} scrolls sideways by ${over}px`).toBeLessThanOrEqual(0)
  await scan(page, where)
}
