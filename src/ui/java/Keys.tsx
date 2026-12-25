// The signs Java needs, which a phone's keyboard keeps two taps away: a row
// above it that types into the box being filled in. Hidden where there's a
// mouse, and so a keyboard with all of them.

import { useRef, useState, type KeyboardEvent } from 'react'
import { typeInto, type Field } from './field.ts'

const KEYS: readonly [string, string][] = [
  [';', 'semicolon'], ['(', 'open parenthesis'], [')', 'close parenthesis'], ['{', 'open brace'], ['}', 'close brace'], ['"', 'quotation mark'], ['.', 'period'], ['=', 'equals'],
  ['<', 'less than'], ['>', 'greater than'], ['[', 'open bracket'], [']', 'close bracket'], ['!', 'exclamation mark'], ['&', 'and sign'], ['|', 'or sign'], ['+', 'plus'], ['-', 'minus'],
  ['*', 'times'], ['/', 'slash'], ['%', 'percent'], ['_', 'underscore'],
]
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
