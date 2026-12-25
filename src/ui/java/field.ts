// Which box a sign goes into, and how it gets there.

import { useRef, type RefObject } from 'react'
import { flushSync } from 'react-dom'

/** How many spaces a line starts with. */
export const indentOf = (line: string): number => /^ */.exec(line)![0].length

export type Field = HTMLInputElement | HTMLTextAreaElement
const isField = (x: Element | null): x is Field => x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement

/** Types into a box as the keyboard would, so React hears of it. */
export function typeInto(el: Field, text: string): void {
  const from = el.selectionStart ?? el.value.length, to = el.selectionEnd ?? from
  const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el) as object, 'value')!.set!
  const value = el.value.slice(0, from) + text + el.value.slice(to)
  flushSync(() => { set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })) })
  el.setSelectionRange(from + text.length, from + text.length)
}
/** The box in use: the one with focus, or the one that had it last, or the first empty one. */
export function useField(within: RefObject<HTMLElement | null>) {
  const last = useRef<Field | null>(null)
  return {
    onFocus: (e: { target: EventTarget }) => { if (isField(e.target as Element)) last.current = e.target as Field },
    field: (): Field | null => {
      const all = [...within.current?.querySelectorAll<Field>('.jv-blank:not([readonly])') ?? []]
      return all.find((x) => x === document.activeElement) ?? all.find((x) => x === last.current) ?? all.find((x) => !x.value) ?? all[0] ?? null
    },
  }
}
