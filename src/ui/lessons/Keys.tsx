// What a phone's keyboard keeps out of reach, in a row above it that types into
// the box being filled in: Java's signs, Spanish's accents. Not there on a
// computer with no touch screen, unless the page asks for it.

import { useRef, useState, type KeyboardEvent } from 'react'
import { touched } from './field.ts'

/** What it types, and its name for a screen reader. One of more than a sign is as wide as its word. */
export type Key = readonly [string, string]

export function KeyRow({ keys, label, into, always = false }: { keys: readonly Key[]; label: string; into: (text: string) => boolean; /** On a computer too. */ always?: boolean }) {
  const [at, setAt] = useState(0), [shown] = useState(() => always || touched())
  const row = useRef<HTMLDivElement>(null)
  // One tab stop; the arrows go along the row.
  const onKey = (e: KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : -1
    if (to < 0 || to >= keys.length) return
    e.preventDefault()
    row.current?.querySelectorAll('button')[to]?.focus()
  }
  if (!shown) return null
  return (
    <div ref={row} className="jv-keys" role="toolbar" aria-label={label} onKeyDown={onKey}>
      {keys.map(([k, name], i) => (
        // Pressing one leaves the cursor, and the phone's keyboard, where they are.
        <button key={k} type="button" className={k.length > 1 ? 'word' : undefined} tabIndex={i === at ? 0 : -1} aria-label={name} onFocus={() => setAt(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => into(k)}>{k}</button>
      ))}
    </div>
  )
}
