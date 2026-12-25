// What a question or an example is about: a situation in words, a slip or a card
// in rows, lines of code, a chart.

import { DiagramView } from '../../diagram/Diagram.tsx'
import type { Scene } from '../../gen/plain/kit.ts'

/** Words with code in them, marked by backticks. */
export const coded = (s: string) => s.split('`').map((x, i) => (i % 2 ? <code key={i} className="pn-code">{x}</code> : x))

/** `label` names the table for a screen reader. */
export function SceneView({ scene, label }: { scene: Scene; label: string }) {
  const { text, rows, code, chart } = scene
  return (
    <>
      {text?.map((x) => <p key={x} className="pn-text">{coded(x)}</p>)}
      {rows && <Rows rows={rows} label={label} />}
      {code && <pre className="pn-pre">{code.join('\n')}</pre>}
      {chart && <div className="figure"><DiagramView diagram={chart} /></div>}
    </>
  )
}
/** Rows of two are a name and what goes with it. With more, or with nothing in its first cell, the first row is the heads of the columns. */
function Rows({ rows, label }: { rows: readonly (readonly string[])[]; label: string }) {
  const headed = rows[0].length > 2 || rows[0][0] === '', body = headed ? rows.slice(1) : rows
  return (
    <table className={headed ? 'pn-rows pn-headed' : 'pn-rows'} aria-label={label}>
      {headed && <thead><tr>{rows[0].map((c, i) => (c ? <th key={i} scope="col">{c}</th> : <td key={i} />))}</tr></thead>}
      <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, n) => (n ? <td key={n}>{coded(c)}</td> : <th key={n} scope="row">{c}</th>))}</tr>)}</tbody>
    </table>
  )
}
