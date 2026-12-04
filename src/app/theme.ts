// The theme on screen: the saved choice, except that light review (after
// bedtime) is always dark. The value is cached in localStorage so the inline
// script in index.html can apply it before first paint; Firestore only syncs
// the setting.

import type { Settings } from '../engine/settings.ts'

export const THEME_KEY = 'theme'
export type Shown = 'light' | 'dark' | null // null: follow the system

export const themeFor = (theme: Settings['theme'], light: boolean): Shown =>
  light ? 'dark' : theme === 'auto' ? null : theme

export function applyTheme(shown: Shown, root: HTMLElement = document.documentElement, store: Pick<Storage, 'setItem' | 'removeItem'> | null = safeStorage()) {
  if (shown) root.dataset.theme = shown
  else delete root.dataset.theme
  try {
    if (shown) store?.setItem(THEME_KEY, shown)
    else store?.removeItem(THEME_KEY)
  } catch {
    // private mode or blocked storage: the theme still applies this launch
  }
}

function safeStorage(): Storage | null {
  try { return localStorage } catch { return null }
}
