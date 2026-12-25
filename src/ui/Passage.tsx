// A passage as it's read: its paragraphs, headings and tables. What's
// marked in it is the word a question asks about, and, once that's answered, the
// line that shows the answer. Paragraphs have numbers only when a question or
// a reason names one.

import { Fragment, type ReactNode } from 'react'
import type { Passage, Part } from '../gen/reading/kit.ts'
import { inkOf, type Ink } from './ink.ts'

/** *Stars* as italics. */
export const Italics = ({ children }: { children: string }) => children.split('*').map((x, i) => (i % 2 ? <em key={i}>{x}</em> : <Fragment key={i}>{x}</Fragment>))

const piece = (x: Ink, i: number): ReactNode => x.as === 'line' ? <mark key={i} className="line" tabIndex={-1}><Italics>{x.text}</Italics></mark>
  : x.as === 'word' ? <mark key={i} className="word-asked"><Italics>{x.text}</Italics></mark> : <Italics key={i}>{x.text}</Italics>

function Table({ rows: [head, ...rows] }: { rows: string[][] }) {
  return (
    <div className="passage-table" tabIndex={0} role="group" aria-label="Table">
      <table>
        <thead><tr>{head.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.join()}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
      </table>
    </div>
  )
}

export function PassageText({ passage, word, near, line, numbers }: { passage: Passage; word?: string; /** Where the word asked about stands, when it's in more than one place. */ near?: string; line?: string; numbers: boolean }) {
  const ink = inkOf(passage, { word, near, line })
  return (
    <div className="passage">
      {passage.parts.map((x: Part, i) => x.kind === 'head' ? <h2 key={i}>{x.text}</h2> : x.kind === 'table' ? <Table key={i} rows={x.rows} />
        : <p key={i} data-n={x.n}>{numbers && <span className="para-n"><span className="visually-hidden">Paragraph </span>{x.n}<span className="visually-hidden">. </span></span>}{ink[i].map(piece)}</p>)}
    </div>
  )
}
