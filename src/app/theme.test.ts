import { describe, expect, it } from 'vitest'
import html from '../../index.html?raw'
import { DEFAULTS, isLight, type Settings } from '../engine/settings.ts'
import { applyTheme, cacheTheme, lightWindows, NIGHTS_KEY, PAPER, THEME_KEY, themeFor } from './theme.ts'

const metas = () => [{ media: '(prefers-color-scheme: light)', content: PAPER.light }, { media: '(prefers-color-scheme: dark)', content: PAPER.dark }]
const fakeDoc = () => {
  const m = metas()
  return { documentElement: { dataset: {} as Record<string, string | undefined> }, querySelectorAll: () => m, metas: m }
}

/** Runs index.html's head script against a stored theme and windows at a given time. */
function headScript(saved: Record<string, string>, now: number) {
  const code = /<script>([\s\S]*?)<\/script>/.exec(html)![1]
  const doc = fakeDoc()
  const storage = { getItem: (k: string) => saved[k] ?? null }
  new Function('localStorage', 'document', 'Date', code)(storage, doc, { now: () => now })
  return doc
}

const at = (y: number, mo: number, d: number, h: number, mi = 0) => new Date(y, mo - 1, d, h, mi)
const settings = (bedtime: Settings['bedtime'], wake: Settings['wake']): Settings => ({ ...DEFAULTS, bedtime, wake })

describe('theme', () => {
  it('follows the setting, and light review is always dark', () => {
    expect(themeFor('auto', false)).toBeNull()
    expect(themeFor('light', false)).toBe('light')
    expect(themeFor('light', true)).toBe('dark')
    expect(themeFor('auto', true)).toBe('dark')
  })

  it('sets or clears the override, and paints the browser bar to match', () => {
    const doc = fakeDoc()
    applyTheme('dark', doc)
    expect(doc.documentElement.dataset.theme).toBe('dark')
    expect(doc.metas.map((m) => m.content)).toEqual([PAPER.dark, PAPER.dark])
    applyTheme(null, doc)
    expect(doc.documentElement.dataset.theme).toBeUndefined()
    expect(doc.metas.map((m) => m.content)).toEqual([PAPER.light, PAPER.dark])
    applyTheme('light', doc)
    expect(doc.metas.map((m) => m.content)).toEqual([PAPER.light, PAPER.light])
  })

  it('caches the choice apart from light review, and survives blocked storage', () => {
    const saved = new Map<string, string>()
    const store = { setItem: (k: string, v: string) => { saved.set(k, v) }, removeItem: (k: string) => { saved.delete(k) } }
    cacheTheme('light', [[1, 2]], store)
    expect(saved.get(THEME_KEY)).toBe('light')
    expect(JSON.parse(saved.get(NIGHTS_KEY)!)).toEqual([[1, 2]])
    cacheTheme('auto', [], store)
    expect(saved.size).toBe(0)
    const blocked = { setItem: () => { throw new Error('blocked') }, removeItem: () => { throw new Error('blocked') } }
    expect(() => cacheTheme('dark', [], blocked)).not.toThrow()
  })

  it('finds the same light-review windows as isLight, every 10 minutes for two weeks', () => {
    const configs: Settings[] = [
      settings({ school: '22:00', weekend: '23:00' }, { school: '06:30', weekend: '08:30' }),
      settings({ school: '00:30', weekend: '01:15' }, { school: '07:00', weekend: '09:00' }),
      settings({ school: '23:30', weekend: '00:45' }, { school: '06:00', weekend: '10:00' }),
    ]
    const from = at(2026, 12, 8, 15) // a Tuesday afternoon
    for (const s of configs) {
      const w = lightWindows(from, s)
      const inWindow = (t: number) => w.some(([a, b]) => t >= a && t < b)
      for (let t = at(2026, 12, 8, 0).getTime(); t < at(2026, 12, 22, 0).getTime(); t += 10 * 60_000) {
        expect(inWindow(t), `${JSON.stringify(s.bedtime)} at ${new Date(t).toString()}`).toBe(isLight(new Date(t), s))
      }
    }
    expect(lightWindows(from, DEFAULTS)).toEqual([])
  })

  it('paints dark before first paint after bedtime, and not the next morning', () => {
    const s = settings({ school: '22:00', weekend: '23:00' }, { school: '06:30', weekend: '08:30' })
    const nights = JSON.stringify(lightWindows(at(2026, 12, 8, 15), s))
    const night = headScript({ [NIGHTS_KEY]: nights }, at(2026, 12, 8, 22, 30).getTime())
    expect(night.documentElement.dataset.theme).toBe('dark')
    expect(night.metas.map((m) => m.content)).toEqual([PAPER.dark, PAPER.dark])
    const morning = headScript({ [NIGHTS_KEY]: nights }, at(2026, 12, 9, 10).getTime())
    expect(morning.documentElement.dataset.theme).toBeUndefined()
    expect(morning.metas.map((m) => m.content)).toEqual([PAPER.light, PAPER.dark])
    // A saved choice still applies outside light review, and light review wins over it.
    expect(headScript({ [THEME_KEY]: 'light', [NIGHTS_KEY]: nights }, at(2026, 12, 9, 10).getTime()).documentElement.dataset.theme).toBe('light')
    expect(headScript({ [THEME_KEY]: 'light', [NIGHTS_KEY]: nights }, at(2026, 12, 8, 23).getTime()).documentElement.dataset.theme).toBe('dark')
    expect(headScript({ [NIGHTS_KEY]: 'not json' }, 0).documentElement.dataset.theme).toBeUndefined()
  })

  it('paints the browser bar the same colours in index.html as here', () => {
    expect(html).toContain(`content="${PAPER.light}" media="(prefers-color-scheme: light)"`)
    expect(html).toContain(`content="${PAPER.dark}" media="(prefers-color-scheme: dark)"`)
    expect(html).toContain(`t === 'dark' ? '${PAPER.dark}' : '${PAPER.light}'`)
  })
})
