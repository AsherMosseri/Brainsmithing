// The box a whole program is written in: a number beside every line, long lines
// that scroll sideways in the box, and the keys an editor has. What each key does
// is worked out in edit.ts.
//
// Tab steps in, so there's a way out of the box by keyboard: Esc, then Tab. It's
// said under the box, and it's in the box's description.

import { useLayoutEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { typeInto } from '../lessons/field.ts'
import { caretIn, held, IN, OUT, REDO, UNDO, type Editing } from './box.ts'
import { backspace, brace, enter, History, lineAt, pasted, stepIn, stepOut, type Edit, type Held } from './edit.ts'

export function Editor({ text, onText, onRun, bad, label, boxRef }: { text: string; onText: (s: string) => void; onRun: () => void; /** The line something was said about. */ bad: number | null; label: string; boxRef: RefObject<Editing | null> }) {
  const box = useRef<HTMLTextAreaElement>(null), [past] = useState(() => new History(text)), [free, setFree] = useState(false)
  // As tall as what's in it, and a bar for scrolling sideways, where the browser gives that one room.
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px` }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [text])

  /** Types it as the keyboard would, so the browser's own undo knows of it too. */
  const apply = (el: HTMLTextAreaElement, e: Edit) => {
    el.focus({ preventScroll: true })
    el.setSelectionRange(...e.at)
    typeInto(el, e.text)
    el.setSelectionRange(...e.sel)
    past.take(held(el), Date.now())
    caretIn(el)
  }
  const back = (el: HTMLTextAreaElement, to: Held | null) => {
    if (!to) return
    flushSync(() => onText(to.value))
    el.focus({ preventScroll: true })
    el.setSelectionRange(to.from, to.to)
    caretIn(el)
  }
  useLayoutEffect(() => {
    boxRef.current = {
      has: () => document.activeElement === box.current,
      press: (key) => {
        const el = box.current
        if (!el) return false
        const x = held(el)
        if (key === UNDO) back(el, past.undo())
        else if (key === REDO) back(el, past.redo())
        else if (key === IN) apply(el, stepIn(x))
        else if (key === OUT) { const e = stepOut(x); if (e) apply(el, e); else el.focus({ preventScroll: true }) } else apply(el, (key === '}' && brace(x)) || { at: [x.from, x.to], text: key, sel: [x.from + key.length, x.from + key.length] })
        return true
      },
      go: (line) => { const el = box.current; if (!el) return; const [from, to] = lineAt(el.value, line); el.focus({ preventScroll: true }); el.setSelectionRange(from, to); caretIn(el) },
      put: (s) => { const el = box.current; if (!el) return; flushSync(() => onText(s)); past.take({ value: s, from: 0, to: 0 }, Date.now()) },
    }
  })

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget, x = held(el), mod = e.metaKey || e.ctrlKey, low = e.key.toLowerCase()
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setFree(true); return }
    if (e.key === 'Tab' && !mod && !e.altKey) {
      if (free) return
      e.preventDefault()
      const to = e.shiftKey ? stepOut(x) : stepIn(x)
      if (to) apply(el, to)
      return
    }
    if (free && !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) setFree(false)
    if (mod && e.key === 'Enter') { e.preventDefault(); if (!e.repeat) onRun(); return }
    if (mod && !e.altKey && (low === 'z' || (low === 'y' && !e.shiftKey))) { e.preventDefault(); back(el, low === 'y' || e.shiftKey ? past.redo() : past.undo()); return }
    if (mod || e.altKey) return
    const to = e.key === 'Enter' ? enter(x) : e.key === '}' ? brace(x) : e.key === 'Backspace' ? backspace(x) : null
    if (to) { e.preventDefault(); apply(el, to) }
  }
  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const s = e.clipboardData.getData('text/plain')
    if (!s) return
    e.preventDefault()
    const x = held(e.currentTarget), p = pasted(s)
    apply(e.currentTarget, { at: [x.from, x.to], text: p, sel: [x.from + p.length, x.from + p.length] })
  }
  const count = text.split('\n').length
  return (
    <div className="pg-editor">
      <div className="pg-box">
        <div className="pg-nums" aria-hidden="true">{Array.from({ length: count }, (_, i) => <span key={i} className={bad === i + 1 ? 'bad' : undefined}>{i + 1}</span>)}</div>
        <textarea ref={box} className="pg-text" rows={count} wrap="off" aria-label={label} aria-describedby="pg-tab" value={text}
          onChange={(e) => { onText(e.target.value); past.take(held(e.target), Date.now()); caretIn(e.target) }}
          onKeyDown={onKeyDown} onKeyUp={(e) => { if (/^(Arrow|Page|Home|End)/.test(e.key)) caretIn(e.currentTarget) }} onPaste={onPaste} onBlur={() => setFree(false)}
          autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="enter" />
      </div>
      <p id="pg-tab" className="pg-tab">Tab moves a line in, and Shift with Tab moves it out. To leave the box, press Esc and then Tab.</p>
      <p role="status" className="visually-hidden">{free ? 'Tab now leaves the box.' : ''}</p>
    </div>
  )
}
