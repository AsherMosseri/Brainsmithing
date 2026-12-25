// The signs Java needs, which a phone's keyboard keeps two taps away: a row
// above it that types into the box being filled in. Hidden where there's a
// mouse, and so a keyboard with all of them.

import { useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { flushSync } from 'react-dom'

const KEYS: readonly [string, string][] = [
  [';', 'semicolon'], ['(', 'open parenthesis'], [')', 'close parenthesis'], ['{', 'open brace'], ['}', 'close brace'], ['"', 'quotation mark'], ['.', 'period'], ['=', 'equals'],
  ['<', 'less than'], ['>', 'greater than'], ['[', 'open bracket'], [']', 'close bracket'], ['!', 'exclamation mark'], ['&', 'and sign'], ['|', 'or sign'], ['+', 'plus'], ['-', 'minus'],
  ['*', 'times'], ['/', 'slash'], ['%', 'percent'], ['_', 'underscore'],
]
type Field = HTMLInputElement | HTMLTextAreaElement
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

export function KeyRow({ field }: { field: () => Field | null }) {
  const [at, setAt] = useState(0)
  const row = useRef<HTMLDivElement>(null)
  const press = (text: string) => { const el = field(); if (!el) return; if (document.activeElement !== el) el.focus({ preventScroll: true }); typeInto(el, text) }
  // One tab stop; the arrows go along the row.
  const onKey = (e: KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : -1
    if (to < 0 || to >= KEYS.length) return
    e.preventDefault()
    row.current?.querySelectorAll('button')[to]?.focus()
  }
  return (
    <div ref={row} className="jv-keys" role="toolbar" aria-label="Signs to type" onKeyDown={onKey}>
      {KEYS.map(([k, name], i) => (
        // Pressing one leaves the cursor, and the phone's keyboard, where they are.
        <button key={k} type="button" tabIndex={i === at ? 0 : -1} aria-label={name} onFocus={() => setAt(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => press(k)}>{k}</button>
      ))}
    </div>
  )
}
