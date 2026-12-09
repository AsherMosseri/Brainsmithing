// The theme on screen: the saved choice, except that light review (after
// bedtime) is always dark. The inline script in index.html applies it before
// first paint from two cached values: the saved choice, and the light-review
// windows for the next two weeks. So a launch after bedtime paints dark from
// the start, and a morning launch doesn't replay last night's dark. Firestore
// only syncs the setting.

import { schoolNight, type Settings, type Theme } from '../engine/settings.ts'

/** The saved choice, 'light' or 'dark'; absent for Auto. */
export const THEME_KEY = 'theme'
/** Light-review windows as [start, end) epoch ms, JSON. */
export const NIGHTS_KEY = 'theme.nights'
export type Shown = 'light' | 'dark' | null // null: follow the system

/** Field Notes' --paper, for the browser's bar (index.html's theme-color metas and head script use the same). */
export const PAPER = { light: '#eef0ea', dark: '#151915' } as const

export const themeFor = (theme: Settings['theme'], light: boolean): Shown =>
  light ? 'dark' : theme === 'auto' ? null : theme

interface DocLike {
  documentElement: { dataset: Record<string, string | undefined> }
  querySelectorAll(sel: string): Iterable<{ media: string; content: string }>
}

/** Shows a theme, and paints the browser's bar to match (a forced theme overrides the system's). */
export function applyTheme(shown: Shown, doc: DocLike = document as unknown as DocLike) {
  const root = doc.documentElement
  if (shown) root.dataset.theme = shown
  else delete root.dataset.theme
  for (const m of doc.querySelectorAll('meta[name="theme-color"]')) {
    m.content = PAPER[shown ?? (m.media.includes('dark') ? 'dark' : 'light')]
  }
}

const hm = (hhmm: string) => hhmm.split(':').map(Number)

/**
 * When light review runs, as [start, end) epoch ms: each night from the one
 * before `from` through `nights` more, by the same rule as isLight(). A
 * bedtime after midnight starts the next morning.
 */
export function lightWindows(from: Date, s: Pick<Settings, 'bedtime' | 'wake'>, nights = 14, isSchoolNight: (eveningOf: Date) => boolean = schoolNight): [number, number][] {
  if (!s.bedtime || !s.wake) return []
  const out: [number, number][] = []
  for (let i = -1; i < nights; i++) {
    const eve = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i)
    const school = isSchoolNight(eve)
    const [bh, bm] = hm(school ? s.bedtime.school : s.bedtime.weekend)
    const [wh, wm] = hm(school ? s.wake.school : s.wake.weekend)
    const late = bh < 12
    const start = new Date(eve.getFullYear(), eve.getMonth(), eve.getDate() + (late ? 1 : 0), bh, bm).getTime()
    const end = new Date(eve.getFullYear(), eve.getMonth(), eve.getDate() + 1, wh, wm).getTime()
    if (end > start) out.push([start, end])
  }
  return out
}

/** Keeps what the head script needs for the next launch. */
export function cacheTheme(theme: Theme, nights: [number, number][], store: Pick<Storage, 'setItem' | 'removeItem'> | null = safeStorage()) {
  try {
    if (theme === 'auto') store?.removeItem(THEME_KEY)
    else store?.setItem(THEME_KEY, theme)
    if (nights.length) store?.setItem(NIGHTS_KEY, JSON.stringify(nights))
    else store?.removeItem(NIGHTS_KEY)
  } catch {
    // private mode or blocked storage: the theme still applies once the app has started
  }
}

function safeStorage(): Storage | null {
  try { return localStorage } catch { return null }
}
