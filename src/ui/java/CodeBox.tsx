// A box for several lines of code. Enter goes to a new line that starts where
// the one above did, or two further in after a {, and a } typed at a line's
// start steps back out. Tab goes on to the next control, as it does everywhere,
// so nobody is shut in. The button checks, and so does Enter with ⌘ or Ctrl.

import { useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { closing, LONG, typeInto } from '../lessons/field.ts'

const apple = (): boolean => { try { return /Mac|iP(hone|ad|od)/.test(navigator.platform) } catch { return false } }
/** What the Check button says its key is. */
export const CHECK_KEY = apple() ? '⌘ Enter' : 'Ctrl Enter'

/** What Enter types with the cursor at `at`: a line break, and the spaces the next line starts with. */
export function lineBreak(value: string, at: number): string {
  const line = value.slice(value.lastIndexOf('\n', at - 1) + 1, at), into = /^ */.exec(line)![0]
  return `\n${into}${/\{\s*$/.test(line) ? '  ' : ''}`
}

interface Box { label: string; value: string; rows: number; readOnly: boolean; onChange: (v: string) => void; onCheck: () => void }
export function CodeBox({ label, value, rows, readOnly, onChange, onCheck }: Box) {
  const box = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px` }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [value])
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget, at = el.selectionStart
    if (readOnly || e.nativeEvent.isComposing) return
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (!e.repeat) onCheck(); return }
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Enter') { e.preventDefault(); typeInto(el, lineBreak(el.value, at)) } else if (e.key === '}' && at === el.selectionEnd) {
      const back = closing(el.value, at)
      if (back) { e.preventDefault(); el.setSelectionRange(...back); typeInto(el, '}') }
    }
  }
  return <textarea ref={box} rows={rows} className={`jv-blank jv-whole ${LONG}`} aria-label={label} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value.replace(/\t/g, '  '))} onKeyDown={onKeyDown}
    autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="enter" />
}
