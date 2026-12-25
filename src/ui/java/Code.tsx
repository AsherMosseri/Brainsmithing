// Java on the page: numbered lines that wrap under themselves, a little color
// for words of the language and for text in quotes, and boxes to type in.

import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'

const WORDS = new Set(('abstract boolean break case char class continue default do double else enum extends false final float for if implements import int interface long new null package private protected public '
  + 'return static super switch this throw throws true void while').split(' '))
const PARTS = /("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|\/\/.*|@?[A-Za-z_]\w*)/
/** Code with its keywords and its text in quotes set apart. */
export function Colored({ children }: { children: string }) {
  return children.split(PARTS).map((x, i) => (i % 2 === 0 ? x : WORDS.has(x) || x[0] === '@' ? <span key={i} className="jv-word">{x}</span> : x[0] === '"' || x[0] === "'" ? <span key={i} className="jv-text">{x}</span> : x.startsWith('//') ? <span key={i} className="jv-note">{x}</span> : x))
}

/** How far in a line starts: its own box, so a long one wraps under itself. */
export const indentOf = (line: string): number => /^ */.exec(line)![0].length
export function Line({ n, indent, children, className, after }: { n: number; indent: number; children: ReactNode; className?: string; after?: ReactNode }) {
  return (
    <li className={className}>
      <span className="jv-n">{n}</span>
      <div className="jv-line" style={{ '--in': indent } as CSSProperties}>{children}</div>
      {after}
    </li>
  )
}
/** Lines with nothing to type. `marked` are the ones that hold the answer. */
export function Lines({ code, label, notes, marked }: { code: readonly string[]; label: string; notes?: readonly string[]; marked?: ReadonlySet<number> }) {
  return (
    <ol className="jv-code" aria-label={label}>
      {code.map((line, i) => (
        <Line key={i} n={i + 1} indent={indentOf(line)} className={marked?.has(i) ? 'jv-marked' : undefined}
          after={notes?.[i] ? <p className="jv-says">{notes[i]}</p> : undefined}>
          <code><Colored>{line.trimStart()}</Colored></code>
        </Line>
      ))}
    </ol>
  )
}

/** What every box for code has: none of the help a phone gives with prose. */
const PLAIN = { autoComplete: 'off', autoCorrect: 'off', autoCapitalize: 'none', spellCheck: false, enterKeyHint: 'go' } as const
interface Box { label: string; value: string; onChange: (v: string) => void; onEnter: () => void; readOnly?: boolean }
const onKey = (onEnter: () => void) => (e: KeyboardEvent) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); if (!e.repeat) onEnter() } }

/** A blank in a line. It grows with what's in it, and gives nothing away at first. */
export function Blank({ label, value, onChange, onEnter, readOnly }: Box) {
  return <input type="text" className="jv-blank" aria-label={label} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} onKeyDown={onKey(onEnter)} style={{ width: `calc(${Math.max(7, value.length + 1)}ch + 14px)` }} {...PLAIN} />
}
/** A whole line to write. It wraps, and Enter checks it. */
export function LineBox({ label, value, onChange, onEnter, readOnly }: Box) {
  const box = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px` }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [value])
  return <textarea ref={box} rows={1} className="jv-blank jv-whole" aria-label={label} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))} onKeyDown={onKey(onEnter)} {...PLAIN} />
}
