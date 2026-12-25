import { useLayoutEffect, useRef } from 'react'
import { actionFor, isHeld, isPhysicalKey, type Action, type Context } from '../app/shortcuts.ts'

/** Global key handling for a session screen, by the shortcut rules. */
export function useKeys(ctx: Context, on: (a: Action) => void) {
  const ref = useRef({ ctx, on })
  // Layout effects run before paint, so a key pressed the moment a screen appears is never lost or sent to the old one.
  useLayoutEffect(() => { ref.current = { ctx, on } })
  useLayoutEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (isPhysicalKey(e)) document.body.classList.add('kb')
      // A held Enter or Space does nothing, not even press a focused button: feedback stays until it's been seen.
      // Except in a page of writing, where they're only blank lines and spaces.
      if (isHeld(e)) { if (!(e.target instanceof HTMLTextAreaElement)) e.preventDefault(); return }
      const a = actionFor(e, ref.current.ctx)
      if (!a) return
      e.preventDefault()
      ref.current.on(a)
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])
}
