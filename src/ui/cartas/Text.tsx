// A Spanish text in the shape of the thing it is: a list of rules, a row of
// messages, a sheet with notes by hand. A harder word is a button in its line.
// Pressing it puts the meaning right after it.

import { useState, type ReactNode } from 'react'
import { marked, type Ink, type Part } from '../../gen/cartas/kit.ts'

/** The place for the meaning is there from the start, so a screen reader hears what comes up in it. */
function Word({ text, means }: { text: string; means: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="ct-word" aria-expanded={open} onClick={() => setOpen(!open)}>{text}</button>
      <span role="status" lang="en" className="ct-means">{open ? ` (${means})` : ''}</span>
    </>
  )
}
const Run = ({ ink }: { ink: readonly Ink[] }) => ink.map((x, i) => (x.means ? <Word key={i} text={x.text} means={x.means} /> : x.text))
/** A line's words, with what's marked in it in one piece. */
function Words({ part, line }: { part: Part; line?: string }): ReactNode {
  const all = marked(part.ink, line), from = all.findIndex((x) => x.on)
  if (from < 0) return <Run ink={part.ink} />
  const to = all.findLastIndex((x) => x.on) + 1
  return <><Run ink={all.slice(0, from)} /><mark className="line" tabIndex={-1}><Run ink={all.slice(from, to)} /></mark><Run ink={all.slice(to)} /></>
}

/** `line` is what to mark, once a question about it is answered. */
export function TextView({ parts, line }: { parts: readonly Part[]; line?: string }) {
  const out: ReactNode[] = []
  let step = 0
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i], words = <Words part={p} line={line} />
    if (p.as === 'head') { step = 0; out.push(<h2 key={i}>{words}</h2>); continue }
    if (p.as === 'item' || p.as === 'step') {
      const from = i
      while (parts[i + 1]?.as === p.as) i++
      const rows = parts.slice(from, i + 1).map((x, n) => <li key={n}><Words part={x} line={line} /></li>)
      // A step with a note under it goes on with the next number.
      if (p.as === 'step') { out.push(<ol key={from} start={step + 1}>{rows}</ol>); step += rows.length } else out.push(<ul key={from}>{rows}</ul>)
      continue
    }
    if (p.as === 'say') { out.push(<p key={i} className="ct-say"><b>{p.who}</b> {words}</p>); continue }
    out.push(<p key={i} className={p.as === 'p' ? undefined : `ct-${p.as}`}>{p.as === 'hand' && <span className="visually-hidden">A mano: </span>}{words}</p>)
  }
  return <div lang="es" className="passage ct-text">{out}</div>
}
