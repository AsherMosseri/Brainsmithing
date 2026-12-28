import { describe, expect, it } from 'vitest'
import { createRouter, screenOf, type WinLike } from './router.ts'

function fakeWin(path: string) {
  const stack = [path]
  let i = 0
  let pop: (() => void) | null = null
  const win: WinLike = {
    location: { get pathname() { return stack[i] } },
    history: {
      pushState: (_d, _u, url) => { stack.splice(i + 1); stack.push(url); i++ },
      replaceState: (_d, _u, url) => { stack[i] = url },
    },
    addEventListener: (_t, fn) => { pop = fn },
    removeEventListener: () => { pop = null },
  }
  return { win, stack: () => stack.slice(0, i + 1), back: () => { i--; pop?.() } }
}

describe('router', () => {
  it('maps paths to screens, sending unknown ones home', () => {
    expect(screenOf('/stats')).toBe('stats')
    expect(screenOf('/settings/')).toBe('settings')
    expect(screenOf('/coach')).toBe('coach')
    expect(screenOf('/sprint')).toBe('sprint')
    expect(screenOf('/24')).toBe('game24')
    expect(screenOf('/games')).toBe('games')
    expect(screenOf('/java')).toBe('java')
    expect(screenOf('/spanish')).toBe('spanish')
    for (const s of ['lessons', 'money', 'thinking', 'computers', 'biology', 'chemistry', 'physics', 'business', 'skills', 'speaking', 'aloud', 'hand', 'programs', 'geography', 'history', 'engineering', 'earth', 'sat', 'sat-sets', 'sources', 'italian', 'spanish-reading', 'spanish-by-ear', 'italian-by-ear', 'say-spanish', 'say-italian', 'spanish-reads', 'write-back', 'maps', 'guesses'] as const) expect(screenOf(`/${s}`)).toBe(s)
    expect(screenOf('/words')).toBe('words')
    expect(screenOf('/read')).toBe('read')
    expect(screenOf('/write')).toBe('write')
    expect(screenOf('/writing')).toBe('mine')
    expect(screenOf('/nope')).toBe('home')
    expect(screenOf('/')).toBe('home')
  })
  it('pushes history entries, never a hash, and follows Back', () => {
    const f = fakeWin('/')
    const r = createRouter(f.win)
    const seen: string[] = []
    r.subscribe((s) => seen.push(s))
    r.go('session')
    r.go('session') // no duplicate entry
    expect(f.stack()).toEqual(['/', '/session'])
    f.back()
    expect(r.current()).toBe('home')
    expect(seen).toEqual(['session', 'home'])
    r.go('stats', { replace: true })
    expect(f.stack()).toEqual(['/stats'])
    expect(f.stack().some((p) => p.includes('#'))).toBe(false)
  })
  it('tidies an unknown start path without adding an entry', () => {
    const f = fakeWin('/old-link')
    const r = createRouter(f.win)
    expect(r.current()).toBe('home')
    expect(f.stack()).toEqual(['/'])
  })
})
