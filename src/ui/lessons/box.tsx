// The boxes to type an answer in.

import { useId, useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import type { Field } from './field.ts'

/** None of the help a phone gives with prose. */
const PLAIN = { autoComplete: 'off', autoCorrect: 'off', autoCapitalize: 'none', spellCheck: false, enterKeyHint: 'go' } as const
/** Enter checks, and never types a line break. Any other key is `more`'s, if there's a use for it. */
const keys = (onEnter: () => void, more?: (e: KeyboardEvent<Field>) => void) => (e: KeyboardEvent<Field>) => { if (e.key !== 'Enter') more?.(e); else if (!e.nativeEvent.isComposing) { e.preventDefault(); if (!e.repeat) onEnter() } }
interface Box { label: string; value: string; onChange: (v: string) => void; onEnter: () => void; readOnly?: boolean; /** The language of what's typed. Its name stays in English, so it's a text of its own; `about` is what's in it that's in that language too. */ lang?: string; about?: string; most?: number; onKey?: (e: KeyboardEvent<Field>) => void }

/** A box's name, apart from the box when what's typed in it is another language: its `lang` would be its name's too. */
function useName({ label, lang, about }: Pick<Box, 'label' | 'lang' | 'about'>) {
  const id = useId()
  return lang === undefined ? { name: null, named: { 'aria-label': label } } : { name: <span id={id} lang="en" hidden>{label}{about && <> (<span lang={lang}>{about}</span>)</>}</span>, named: { 'aria-labelledby': id } }
}

/** A blank in a line. It grows with what's in it, and gives nothing away at first. */
export function Blank({ label, value, onChange, onEnter, readOnly, lang, about, most, onKey }: Box) {
  const { name, named } = useName({ label, lang, about })
  return <>{name}<input type="text" className="jv-blank" {...named} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} lang={lang} onKeyDown={keys(onEnter, onKey)} style={{ width: `calc(${Math.max(7, value.length + 1)}ch + 14px)` }} maxLength={most} {...PLAIN} /></>
}
/** A whole line to write. It wraps, and Enter checks it. */
export function LineBox({ label, value, onChange, onEnter, readOnly, lang, about, most, onKey }: Box) {
  const { name, named } = useName({ label, lang, about })
  const box = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px` }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [value])
  return <>{name}<textarea ref={box} rows={1} className="jv-blank jv-whole" {...named} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))} lang={lang} onKeyDown={keys(onEnter, onKey)} maxLength={most} {...PLAIN} /></>
}
