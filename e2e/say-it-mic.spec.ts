import { expect, test, type Page } from '@playwright/test'
import { button, look, onDevice, RECORD, STOP } from './aloud'
import { headingOf } from './helpers'
import { openSayIt, said, settle, speech, tap } from './say-it'

// "Say it" with Chromium's made-up microphone (playwright.config.ts,
// "chromium-mic"): a take beside the voice, a microphone of its own each time and
// never while the voice speaks, and nothing of it left on the device.

const watchMics = (page: Page) => page.addInitScript(() => {
  const w = window as unknown as { mics: MediaStreamTrack[] }, real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
  w.mics = []
  navigator.mediaDevices.getUserMedia = async (c) => { const s = await real(c); w.mics.push(...s.getTracks()); return s }
})
const mics = (page: Page) => page.evaluate(() => (window as unknown as { mics: MediaStreamTrack[] }).mics.map((t) => t.readyState))
const time = (page: Page) => page.getByRole('timer')
async function record(page: Page) {
  await tap(button(page, RECORD))
  await expect(time(page)).toBeVisible()
  // A press in its first 0.6 seconds isn't counted.
  await expect(time(page)).not.toHaveText('0:00')
  await tap(button(page, STOP))
  await expect(headingOf(page)).toHaveText('Now hear them both.')
}
const back = (page: Page) => tap(page.locator('.jv-list').getByRole('button', { name: /^Say it back/ }))

test.beforeEach(async ({ page }) => { await watchMics(page); await speech(page, 'speaks') })

test('a take beside the voice, a fresh microphone each time, and nothing left', async ({ page }) => {
  test.setTimeout(120_000)
  const errors: string[] = [], sent: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await openSayIt(page, 'Spanish')
  page.on('request', (r) => { if (r.method() === 'POST' || r.method() === 'PUT') sent.push(r.url()) })
  await back(page)
  await tap(button(page, /^Hear it/))
  // Not until Record is pressed.
  expect(await mics(page)).toEqual([])
  await tap(button(page, RECORD))
  await expect(time(page)).not.toHaveText('0:00')
  await expect(button(page, /^Hear it/)).toHaveCount(0)
  await page.keyboard.press('h')
  await tap(button(page, STOP))
  await expect(headingOf(page)).toBeFocused()
  await expect.poll(() => mics(page)).toEqual(['ended'])
  await tap(button(page, 'Play your recording'))
  await expect(button(page, 'Pause your recording')).toBeVisible()
  // The voice stops it.
  await tap(button(page, /^Hear it/))
  await expect(button(page, 'Pause your recording')).toHaveCount(0)
  await tap(button(page, 'Say it again'))
  await record(page)
  await expect.poll(() => mics(page)).toEqual(['ended', 'ended'])
  await tap(button(page, /^Got it/))
  await expect(button(page, /your recording/)).toHaveCount(0)
  // Never while a microphone was on.
  expect((await said(page)).map((x) => x.mic)).toEqual([0, 0])
  await tap(button(page, /^Back/))
  expect(sent).toEqual([])
  expect(errors).toEqual([])
})

test('nothing of it is among Out loud’s recordings, and left in the middle, the microphone goes off', async ({ page }) => {
  await openSayIt(page, 'Italian')
  await back(page)
  await record(page)
  await tap(button(page, /^Close/))
  await tap(button(page, RECORD))
  await expect(time(page)).not.toHaveText('0:00')
  await tap(button(page, /^Back/))
  await expect(headingOf(page)).toHaveText('Say it in Italian')
  await expect.poll(() => mics(page)).toEqual(['ended', 'ended'])
  await page.goto('/aloud')
  await expect(headingOf(page)).toHaveText('Out loud')
  expect(await onDevice(page)).toEqual([0, 0])
})

test('a double tap on Stop stops, and presses nothing on what comes up', async ({ page }) => {
  await openSayIt(page, 'Spanish')
  await back(page)
  await tap(button(page, RECORD))
  await expect(time(page)).not.toHaveText('0:00')
  await button(page, STOP).dblclick()
  await expect(headingOf(page)).toHaveText('Now hear them both.')
  await settle(page)
  await expect(headingOf(page)).toBeFocused()
  await expect(page.locator('.count')).toHaveText('1 of 6')
  await expect(button(page, 'Play your recording')).toBeVisible()
})

test('recording, and what comes after, fit a small phone and pass axe', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 320, height: 568 })
  await openSayIt(page, 'Spanish')
  await back(page)
  await tap(button(page, RECORD))
  await expect(button(page, STOP)).toBeInViewport({ ratio: 1 })
  await look(page, 'recording')
  // The test's clock can stand still while axe is at work, and a press in the first 0.6 seconds isn't counted.
  await expect(time(page)).not.toHaveText('0:00')
  await tap(button(page, STOP))
  await expect(headingOf(page)).toHaveText('Now hear them both.')
  await look(page, 'after a take')
})
