// The signs Java needs, which a phone's keyboard keeps two taps away: a row
// above it that types into the box being filled in. Not there on a computer with
// no touch screen, whose keyboard has all of them.

import { useRef, useState, type KeyboardEvent } from 'react'

const KEYS: readonly [string, string][] = [
  [';', 'semicolon'], ['(', 'open parenthesis'], [')', 'close parenthesis'], ['{', 'open brace'], ['}', 'close brace'], ['"', 'quotation mark'], ['.', 'period'], ['=', 'equals'],
  ['<', 'less than'], ['>', 'greater than'], ['[', 'open bracket'], [']', 'close bracket'], ['!', 'exclamation mark'], ['&', 'and sign'], ['|', 'or sign'], ['+', 'plus'], ['-', 'minus'],
  ['*', 'times'], ['/', 'slash'], ['%', 'percent'], ['_', 'underscore'],
]
/** A screen that's touched, or no mouse. */
const touched = (): boolean => 'ontouchstart' in window || !matchMedia('(hover: hover) and (pointer: fine)').matches

export function KeyRow({ into }: { into: (text: string) => boolean }) {
  const [at, setAt] = useState(0), [shown] = useState(touched)
  const row = useRef<HTMLDivElement>(null)
  // One tab stop; the arrows go along the row.
  const onKey = (e: KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : -1
    if (to < 0 || to >= KEYS.length) return
    e.preventDefault()
    row.current?.querySelectorAll('button')[to]?.focus()
  }
  if (!shown) return null
  return (
    <div ref={row} className="jv-keys" role="toolbar" aria-label="Signs to type" onKeyDown={onKey}>
      {KEYS.map(([k, name], i) => (
        // Pressing one leaves the cursor, and the phone's keyboard, where they are.
        <button key={k} type="button" tabIndex={i === at ? 0 : -1} aria-label={name} onFocus={() => setAt(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => into(k)}>{k}</button>
      ))}
    </div>
  )
}
