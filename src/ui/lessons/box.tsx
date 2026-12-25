// The boxes to type an answer in.

import { useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import type { Field } from './field.ts'

/** None of the help a phone gives with prose. */
const PLAIN = { autoComplete: 'off', autoCorrect: 'off', autoCapitalize: 'none', spellCheck: false, enterKeyHint: 'go' } as const
/** Enter checks, and never types a line break. Any other key is `more`'s, if there's a use for it. */
const keys = (onEnter: () => void, more?: (e: KeyboardEvent<Field>) => void) => (e: KeyboardEvent<Field>) => { if (e.key !== 'Enter') more?.(e); else if (!e.nativeEvent.isComposing) { e.preventDefault(); if (!e.repeat) onEnter() } }
interface Box { label: string; value: string; onChange: (v: string) => void; onEnter: () => void; readOnly?: boolean; lang?: string; onKey?: (e: KeyboardEvent<Field>) => void }

/** A blank in a line. It grows with what's in it, and gives nothing away at first. */
export function Blank({ label, value, onChange, onEnter, readOnly, lang, onKey }: Box) {
  return <input type="text" className="jv-blank" aria-label={label} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} lang={lang} onKeyDown={keys(onEnter, onKey)} style={{ width: `calc(${Math.max(7, value.length + 1)}ch + 14px)` }} {...PLAIN} />
}
/** A whole line to write. It wraps, and Enter checks it. */
export function LineBox({ label, value, onChange, onEnter, readOnly, lang, onKey }: Box) {
  const box = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px` }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [value])
  return <textarea ref={box} rows={1} className="jv-blank jv-whole" aria-label={label} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))} lang={lang} onKeyDown={keys(onEnter, onKey)} {...PLAIN} />
}
