import { expect, type Locator, type Page } from '@playwright/test'
import { afterASession, MONDAY } from './after-session'
import { headingOf } from './helpers'

export interface Told { text: string; rate: number; lang: string; mic: number }
/** `silent` has voices, and every one of them fails. */
export type How = 'speaks' | 'silent' | 'none'
/** A made-up voice that remembers what it was asked to say, how fast, and how many microphones were on at the time. */
export const speech = (page: Page, how: How) => page.addInitScript((how) => {
  const w = window as unknown as { said: Told[]; mics?: MediaStreamTrack[] }
  w.said = []
  class Utterance { text: string; rate = 1; lang = ''; voice?: unknown; onstart?: () => void; onend?: () => void; onerror?: (e: { error: string }) => void; constructor(text: string) { this.text = text } }
  const voices = [['Test en', 'en-US'], ['Test es', 'es-MX'], ['Test it', 'it-IT']].map(([name, lang]) => ({ name, lang, localService: true, default: lang === 'en-US' }))
  const synth = {
    getVoices: () => (how === 'none' ? [voices[0]] : voices),
    speak: (u: Utterance) => { w.said.push({ text: u.text, rate: u.rate, lang: u.lang, mic: (w.mics ?? []).filter((t) => t.readyState === 'live').length }); void Promise.resolve().then(() => { if (how === 'silent') u.onerror?.({ error: 'synthesis-failed' }); else { u.onstart?.(); u.onend?.() } }) },
    speaking: false, pending: false, cancel: () => undefined, addEventListener: () => undefined, removeEventListener: () => undefined,
  }
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance, configurable: true })
}, how)
/** A press this soon after the screen changed is taken for the second half of a double tap (src/ui/tap.ts). Timed by the page's own clock, which is the test's. */
export const settle = (page: Page) => page.evaluate(() => new Promise<void>((r) => { setTimeout(r, 350) }))
/** A tap by itself, well after whatever came before it. */
export const tap = async (what: Locator) => { await settle(what.page()); await what.click() }
export const said = (page: Page) => page.evaluate(() => (window as unknown as { said: Told[] }).said)

/** "Say it", the afternoon after a session, by way of its language's page. */
export async function openSayIt(page: Page, language: 'Spanish' | 'Italian') {
  await afterASession(page, MONDAY(17))
  await page.getByRole('button', { name: 'Lessons', exact: true }).click()
  await page.getByRole('button', { name: language, exact: true }).click()
  await expect(headingOf(page)).toHaveText(language)
  await page.getByRole('button', { name: `Say it in ${language}`, exact: true }).click()
  await expect(headingOf(page)).toHaveText(`Say it in ${language}`)
}
