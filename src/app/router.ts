// Screens by path, with the History API only. Never hash routes: in an iOS
// Home Screen app a hash change resets the microphone permission.

export type Screen = 'home' | 'session' | 'stats' | 'settings' | 'about'

const PATHS: Record<Screen, string> = { home: '/', session: '/session', stats: '/stats', settings: '/settings', about: '/about' }
const BY_PATH = new Map(Object.entries(PATHS).map(([s, p]) => [p, s as Screen]))

/** Paths the server answers itself (sign-in proxy, functions, test pages, static files); links there load normally. */
const SERVER = [/^\/__\//, /^\/api\//, /^\/bank\//, /^\/diag(\/|$)/, /^\/samples(\/|$)/, /\.[a-z0-9]+$/i]

export const pathOf = (s: Screen) => PATHS[s]

/** The screen for a path; unknown paths go home. A trailing slash is ignored. */
export function screenOf(pathname: string): Screen {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return BY_PATH.get(p) ?? 'home'
}

/** Whether a same-origin link should switch screens in the app rather than load a page. */
export const isAppPath = (pathname: string) => !SERVER.some((re) => re.test(pathname))

export interface WinLike {
  location: { pathname: string }
  history: { pushState(data: unknown, unused: string, url: string): void; replaceState(data: unknown, unused: string, url: string): void }
  addEventListener(type: 'popstate', fn: () => void): void
  removeEventListener(type: 'popstate', fn: () => void): void
}

export interface Router {
  current(): Screen
  go(s: Screen, opts?: { replace?: boolean }): void
  subscribe(fn: (s: Screen) => void): () => void
  stop(): void
}

export function createRouter(win: WinLike = window): Router {
  let screen = screenOf(win.location.pathname)
  // Normalise an unknown or slashed path without adding a history entry.
  if (pathOf(screen) !== win.location.pathname) win.history.replaceState(null, '', pathOf(screen))
  const subs = new Set<(s: Screen) => void>()
  const emit = () => { for (const fn of subs) fn(screen) }
  const onPop = () => { screen = screenOf(win.location.pathname); emit() }
  win.addEventListener('popstate', onPop)
  return {
    current: () => screen,
    go(s, opts) {
      if (s === screen && !opts?.replace) return
      if (opts?.replace) win.history.replaceState(null, '', pathOf(s))
      else win.history.pushState(null, '', pathOf(s))
      screen = s
      emit()
    },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn) },
    stop() { win.removeEventListener('popstate', onPop); subs.clear() },
  }
}
