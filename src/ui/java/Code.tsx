// Java on the page: numbered lines that wrap under themselves, a little color
// for words of the language and for text in quotes, and boxes to type in.

import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { indentOf } from '../lessons/field.ts'

export { Blank, LineBox } from '../lessons/box.tsx'

const WORDS = new Set(('abstract boolean break case catch char class continue default do double else enum extends false final finally float for if implements import instanceof int interface long new null package private protected public '
  + 'return static super switch this throw throws true try void while').split(' '))
const PARTS = /("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|\/\/.*|@?[A-Za-z_]\w*)/
/** A grid's rows, in code and as Java prints them. On a phone a grid goes on after a row, and never inside one. */
const CODE_ROW = /(\{[^{}]{1,20}\}(?=[,}]))/, OUT_ROW = /(\[[^[\]\n]{1,20}\](?=[,\]]))/
const inRows = (text: string, row: RegExp, draw: (x: string) => ReactNode) => text.split(row).map((x, i) => (i % 2 ? <span key={i} className="jv-row">{draw(x)}</span> : <Fragment key={i}>{draw(x)}</Fragment>))

const colored = (code: string): ReactNode =>
  code.split(PARTS).map((x, i) => (i % 2 === 0 ? x : WORDS.has(x) || x[0] === '@' ? <span key={i} className="jv-word">{x}</span> : x[0] === '"' || x[0] === "'" ? <span key={i} className="jv-text">{x}</span> : x.startsWith('//') ? <span key={i} className="jv-note">{x}</span> : x))
/** Code with its keywords and its text in quotes set apart. */
export function Colored({ children }: { children: string }) {
  return children.includes('{{') ? inRows(children, CODE_ROW, colored) : colored(children)
}
/** Words and values with no colors. */
export function Plain({ children: x }: { children: string }) {
  return x.includes('[[') ? inRows(x, OUT_ROW, (y) => y) : x.includes('{{') ? inRows(x, CODE_ROW, (y) => y) : x
}
/** What a program printed. */
export function Printed({ children }: { children: string }) {
  return <p className="jv-out"><Plain>{children}</Plain></p>
}

/** Words with code in them: what's between backticks is in the code font. */
export function Marked({ children }: { children: string }) {
  return children.split('`').map((x, i) => (i % 2 ? <code key={i} className="jv-in">{x}</code> : <Plain key={i}>{x}</Plain>))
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
