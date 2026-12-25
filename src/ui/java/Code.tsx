// Java on the page: numbered lines that wrap under themselves, a little color
// for words of the language and for text in quotes, and boxes to type in.

import type { CSSProperties, ReactNode } from 'react'
import { indentOf } from '../lessons/field.ts'

export { Blank, LineBox } from '../lessons/box.tsx'


const WORDS = new Set(('abstract boolean break case char class continue default do double else enum extends false final float for if implements import int interface long new null package private protected public '
  + 'return static super switch this throw throws true void while').split(' '))
const PARTS = /("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|\/\/.*|@?[A-Za-z_]\w*)/
/** Code with its keywords and its text in quotes set apart. */
export function Colored({ children }: { children: string }) {
  return children.split(PARTS).map((x, i) => (i % 2 === 0 ? x : WORDS.has(x) || x[0] === '@' ? <span key={i} className="jv-word">{x}</span> : x[0] === '"' || x[0] === "'" ? <span key={i} className="jv-text">{x}</span> : x.startsWith('//') ? <span key={i} className="jv-note">{x}</span> : x))
}

/** Words with code in them: what's between backticks is in the code font. */
export function Marked({ children }: { children: string }) {
  return children.split('`').map((x, i) => (i % 2 ? <code key={i} className="jv-in">{x}</code> : x))
}

/** `indent` is how far in it starts: its own box, so a long one wraps under itself. */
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
