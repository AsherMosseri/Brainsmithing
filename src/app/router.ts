// Screens by path, with the History API only. Never hash routes: in an iOS
// Home Screen app a hash change resets the microphone permission.

export type Screen = 'home' | 'session' | 'stats' | 'settings' | 'about' | 'coach' | 'sprint' | 'game24' | 'games' | 'lessons' | 'over' | 'java' | 'programs' | 'spanish' | 'money' | 'thinking' | 'computers' | 'biology' | 'chemistry' | 'physics' | 'business' | 'skills' | 'speaking' | 'aloud' | 'hand' | 'geography' | 'history' | 'earth' | 'engineering' | 'sat' | 'sat-sets' | 'sources' | 'italian' | 'spanish-reading' | 'spanish-by-ear' | 'italian-by-ear' | 'say-spanish' | 'say-italian' | 'spanish-reads' | 'write-back' | 'maps' | 'guesses' | 'words' | 'read' | 'write' | 'mine'

const PATHS: Record<Screen, string> = { home: '/', session: '/session', stats: '/stats', settings: '/settings', about: '/about', coach: '/coach', sprint: '/sprint', game24: '/24', games: '/games', lessons: '/lessons', over: '/go-over', java: '/java', programs: '/programs', spanish: '/spanish', money: '/money', thinking: '/thinking', computers: '/computers', biology: '/biology', chemistry: '/chemistry', physics: '/physics', business: '/business', skills: '/skills', speaking: '/speaking', aloud: '/aloud', hand: '/hand', geography: '/geography', history: '/history', earth: '/earth', engineering: '/engineering', sat: '/sat', 'sat-sets': '/sat-sets', sources: '/sources', italian: '/italian', 'spanish-reading': '/spanish-reading', 'spanish-by-ear': '/spanish-by-ear', 'italian-by-ear': '/italian-by-ear', 'say-spanish': '/say-spanish', 'say-italian': '/say-italian', 'spanish-reads': '/spanish-reads', 'write-back': '/write-back', maps: '/maps', guesses: '/guesses', words: '/words', read: '/read', write: '/write', mine: '/writing' }
const BY_PATH = new Map(Object.entries(PATHS).map(([s, p]) => [p, s as Screen]))

export const pathOf = (s: Screen) => PATHS[s]

/** The screen for a path; unknown paths go home. A trailing slash is ignored. */
export function screenOf(pathname: string): Screen {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return BY_PATH.get(p) ?? 'home'
}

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
