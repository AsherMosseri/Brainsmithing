// Which box a sign goes into, and how it gets there.

import { useRef, type RefObject } from 'react'
import { flushSync } from 'react-dom'

/** How many spaces a line starts with. */
export const indentOf = (line: string): number => /^ */.exec(line)![0].length

export type Field = HTMLInputElement | HTMLTextAreaElement
const isField = (x: Element | null): x is Field => x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement

/** Types into the box with focus as the keyboard would, so React hears of it, and undo takes it back. */
export function typeInto(el: Field, text: string): void {
  const was = el.value
  // An old call that every browser still has, and the only one that undo knows of.
  flushSync(() => { try { document.execCommand('insertText', false, text) } catch { /* Below, then. */ } })
  if (el.value !== was) return
  const from = el.selectionStart ?? el.value.length, to = el.selectionEnd ?? from
  const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el) as object, 'value')!.set!
  const value = el.value.slice(0, from) + text + el.value.slice(to)
  flushSync(() => { set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })) })
  el.setSelectionRange(from + text.length, from + text.length)
}
/** The box in use: the one with focus, or the one that had it last, or the first empty one. */
export function useField(within: RefObject<HTMLElement | null>) {
  const last = useRef<Field | null>(null)
  const field = (): Field | null => {
    const all = [...within.current?.querySelectorAll<Field>('.jv-blank:not([readonly])') ?? []]
    return all.find((x) => x === document.activeElement) ?? all.find((x) => x === last.current) ?? all.find((x) => !x.value) ?? all[0] ?? null
  }
  return {
    onFocus: (e: { target: EventTarget }) => { if (isField(e.target as Element)) last.current = e.target as Field },
    /** Types it where the cursor is or was, or at the end of a box not been in yet. False where there's no box. */
    into: (text: string): boolean => {
      const el = field()
      if (!el) return false
      if (document.activeElement !== el) {
        const used = el === last.current
        el.focus({ preventScroll: true })
        if (!used) el.setSelectionRange(el.value.length, el.value.length)
      }
      typeInto(el, text)
      el.scrollIntoView({ block: 'nearest' })
      return true
    },
  }
}
