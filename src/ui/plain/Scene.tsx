// What a question or an example is about: a situation in words, a slip or a card
// in rows, lines of code, a chart.

import { DiagramView } from '../../diagram/Diagram.tsx'
import type { Scene } from '../../gen/plain/kit.ts'
import { coded } from './coded.tsx'
import { held, linedUp, lineSaid, mapSaid, treeSaid } from './lines.ts'

/** `label` names the table for a screen reader. A science lesson (`of` is its skill) has drawings and formulas among its lines, and long words in its tables. The subjects about people, and Geography, History and Engineering, keep the words of a wide table whole, and Geography's lines are maps of districts. */
export function SceneView({ scene, label, of }: { scene: Scene; label: string; of: string }) {
  const { text, rows, code, chart } = scene, science = of.startsWith('sci.'), whole = /^(biz|life|geo|hist|eng)\./.test(of)
  return (
    <>
      {text?.map((x) => <p key={x} className="pn-text">{coded(x)}</p>)}
      {rows && <Rows rows={rows} label={label} as={science ? ' pn-snug' : whole ? ' pn-whole' : ''} />}
      {code && (science ? <Lines code={code} /> : of.startsWith('geo.') ? <Lines code={code} says={mapSaid(code)} /> : <pre className="pn-pre">{code.join('\n')}</pre>)}
      {chart && <div className="figure"><DiagramView diagram={chart} /></div>}
    </>
  )
}
/** A tree is one picture. Letters and equations are read out in words, and an equation too long for a line goes on under itself. */
function Lines({ code, says = code.map(lineSaid) }: { code: readonly string[]; says?: readonly string[] }) {
  if (code.some((l) => l.includes('┤'))) return <pre className="pn-pre pn-set pn-tree" role="img" aria-label={treeSaid(code)}>{code.join('\n')}</pre>
  return (
    <pre className={linedUp(code) ? 'pn-pre pn-set' : 'pn-pre'}>
      {code.map((l, i) => { const said = says[i]; return <span key={i} className="pn-line">{said === l ? l : <><span aria-hidden="true">{held(l)}</span><span className="visually-hidden">{said}</span></>}</span> })}
    </pre>
  )
}
/** Rows of two are a name and what goes with it. With more, or with nothing in its first cell, the first row is the heads of the columns. A row of one cell is a line of its own, right across. */
function Rows({ rows, label, as }: { rows: readonly (readonly string[])[]; label: string; as: string }) {
  const headed = rows[0].length > 2 || rows[0][0] === '', body = headed ? rows.slice(1) : rows, across = Math.max(...rows.map((r) => r.length))
  return (
    <table className={headed ? `pn-rows pn-headed${as}` : 'pn-rows'} aria-label={label}>
      {headed && <thead><tr>{rows[0].map((c, i) => (c ? <th key={i} scope="col">{held(c)}</th> : <td key={i} />))}</tr></thead>}
      <tbody>{body.map((r, i) => <tr key={i}>{r.length === 1 ? <td colSpan={across > 1 ? across : undefined}>{coded(r[0])}</td> : r.map((c, n) => (n ? <td key={n}>{coded(c)}</td> : <th key={n} scope="row">{held(c)}</th>))}</tr>)}</tbody>
    </table>
  )
}
