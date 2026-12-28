// Which box a sign goes into, and how it gets there.

import { useRef, type RefObject } from 'react'
import { flushSync } from 'react-dom'

/** How many spaces a line starts with. */
export const indentOf = (line: string): number => /^ */.exec(line)![0].length

export type Field = HTMLInputElement | HTMLTextAreaElement
const isField = (x: Element | null): x is Field => x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement

/** A screen that's touched, or no mouse. */
export const touched = (): boolean => 'ontouchstart' in window || !matchMedia('(hover: hover) and (pointer: fine)').matches
/** The class of a box for several lines of code (ui/java/CodeBox.tsx). */
export const LONG = 'jv-long'
/** Two steps in, taken back when a } is typed at the start of a line: from where to where it goes. Null where there's nothing to take back. */
export function closing(value: string, at: number): [number, number] | null {
  const from = value.lastIndexOf('\n', at - 1) + 1, before = value.slice(from, at)
  return /^ {2,}$/.test(before) ? [at - 2, at] : null
}
/** Brings the box into view, or where the cursor is in one that's taller than the room there is. */
export function bringIn(el: Element): void {
  const room = el.closest('.jv-scroll')
  if (!room || !(el instanceof HTMLTextAreaElement) || el.offsetHeight <= room.clientHeight - 24) { el.scrollIntoView({ block: 'nearest' }); return }
  const upTo = el.value.slice(0, el.selectionEnd).split('\n').length / el.value.split('\n').length
  const line = el.getBoundingClientRect().top + upTo * el.offsetHeight, { top, bottom } = room.getBoundingClientRect()
  if (line > bottom - 12) room.scrollTop += line - bottom + 12
  else if (line - 48 < top) room.scrollTop -= top - line + 48
}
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
      const back = text === '}' && el.classList.contains(LONG) && el.selectionStart === el.selectionEnd ? closing(el.value, el.selectionStart ?? 0) : null
      if (back) el.setSelectionRange(...back)
      typeInto(el, text)
      bringIn(el)
      return true
    },
  }
}
