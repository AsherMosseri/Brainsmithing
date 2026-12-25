// Keys and small helpers for the game and puzzle screens.

import { useLayoutEffect, useRef } from 'react'
import { isControl, isHeld, isPhysicalKey, isTextEntry, type KeyLike } from '../../app/shortcuts.ts'
import { useSettings } from '../ctx.tsx'

export const storage = (): Storage | null => { try { return localStorage } catch { return null } }

/** On a choice that's picked, once there's nothing left but to check: Enter is the screen's there, as the button that says so shows. Space still takes the choice back. */
export const ENTER_CHECKS = 'data-enter-checks'
/** Enter and Space are a focused control's own. A slider has no use for them. */
export const staysThere = (e: Pick<KeyLike, 'key' | 'target'>): boolean => {
  if ((e.key !== 'Enter' && e.key !== ' ') || !isControl(e.target)) return false
  const el = e.target as Element
  return el.getAttribute('role') !== 'slider' && !(e.key === 'Enter' && el.hasAttribute(ENTER_CHECKS))
}
/**
 * Keys for a whole screen. The handler says whether it used the key. Enter and
 * Space stay with a focused button (`staysThere`); `single` is off when Settings turns
 * one-letter shortcuts off. Layout effects, so a key pressed as a screen
 * appears isn't lost.
 */
export function useKeys(on: (key: string, o: { single: boolean; e: KeyboardEvent }) => boolean | void) {
  const { shortcuts } = useSettings()
  const ref = useRef({ shortcuts, on })
  useLayoutEffect(() => { ref.current = { shortcuts, on } })
  useLayoutEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (isPhysicalKey(e)) document.body.classList.add('kb')
      if (isHeld(e)) { e.preventDefault(); return }
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || isTextEntry(e.target)) return
      if (staysThere(e)) return
      if (ref.current.on(e.key, { single: ref.current.shortcuts, e })) e.preventDefault()
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])
}

const MOVES: Record<string, [number, number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }
/** Where an arrow key goes from a tile in rows of `cols`, staying inside. Null for other keys. */
export function step(key: string, at: number, cols: number, count: number): number | null {
  const m = MOVES[key]
  if (!m) return null
  const c = (at % cols) + m[1], to = at + m[0] * cols + m[1]
  return c < 0 || c >= cols || to < 0 || to >= count ? at : to
}
