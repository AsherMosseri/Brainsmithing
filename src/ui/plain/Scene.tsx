// What a question or an example is about: a situation in words, a map or flags, a slip
// or a card in rows, lines of code, a chart.

import { lazy, Suspense } from 'react'
import { DiagramView } from '../../diagram/Diagram.tsx'
import { earthSaid } from '../../gen/earth/said.ts'
import type { Scene } from '../../gen/plain/kit.ts'
import { paragraphs } from '../format.ts'
import { coded } from './coded.tsx'
import { held, linedUp, lineSaid, mapSaid, treeSaid } from './lines.ts'
import { useTongue } from './tongue.ts'

/** Only Maps and flags draws these, so what draws them is fetched with the first one. */
const AtlasView = lazy(() => import('../maps/Atlas.tsx'))

/** A situation is set in short paragraphs. On three pages it's a text to read, which stands as it was written. */
const TEXTS = /^(?:sat|src|es\.r)\./
/** `label` names the table for a screen reader. A science lesson (`of` is its skill) has drawings and formulas among its lines, and long words in its tables. The subjects about people, Geography, History, Engineering, and Earth and space, and SAT, Sources and short answers, Italian and Spanish reading keep the words of a wide table whole. Geography's lines are maps of districts, Earth's a cliff in layers or a map of air pressure, whose places matter, and a column of its own in Spanish reading is a text to read. */
export function SceneView({ scene, label, of }: { scene: Scene; label: string; of: string }) {
  const { text, rows, code, chart, atlas } = scene, science = of.startsWith('sci.'), whole = /^(biz|life|geo|hist|eng|earth|sat|src|it|es\.r|map)\./.test(of), tongue = useTongue()
  return (
    <>
      {(TEXTS.test(of) ? text : text?.flatMap(paragraphs))?.map((x, i) => <p key={i} className="pn-text">{coded(x, tongue)}</p>)}
      {atlas && <Suspense fallback={<div className="figure" role="img" aria-label={atlas.said} />}><AtlasView atlas={atlas} /></Suspense>}
      {rows && (of.startsWith('es.r.') && rows.every((r) => r.length === 1) ? <Read rows={rows} label={label} /> : <Rows rows={rows} label={label} as={science ? ' pn-snug' : whole ? ' pn-whole' : ''} />)}
      {code && (science ? <Lines code={code} /> : of.startsWith('geo.') ? <Lines code={code} says={mapSaid(code)} /> : of.startsWith('earth.') ? <Lines code={code} says={earthSaid(code)} set /> : <pre className="pn-pre">{code.join('\n')}</pre>)}
      {chart && <div className="figure"><DiagramView diagram={chart} /></div>}
    </>
  )
}
/** A tree is one picture. Letters and equations are read out in words, and an equation too long for a line goes on under itself. */
function Lines({ code, says = code.map(lineSaid), set = linedUp(code) }: { code: readonly string[]; says?: readonly string[]; set?: boolean }) {
  if (code.some((l) => l.includes('┤'))) return <pre className="pn-pre pn-set pn-tree" role="img" aria-label={treeSaid(code)}>{code.join('\n')}</pre>
  return (
    <pre className={set ? 'pn-pre pn-set' : 'pn-pre'}>
      {code.map((l, i) => { const said = says[i]; return <span key={i} className="pn-line">{said === l ? l : <><span aria-hidden="true">{held(l)}</span><span className="visually-hidden">{said}</span></>}</span> })}
    </pre>
  )
}
/** A sign, a message or a story, a short paragraph to a row. */
function Read({ rows, label }: { rows: readonly (readonly string[])[]; label: string }) {
  const tongue = useTongue()
  return <div className="pn-read" role="group" aria-label={label}>{rows.map(([x], i) => <p key={i} lang={tongue?.cell(rows, i, 0)}>{coded(x, tongue)}</p>)}</div>
}
/** Rows of two are a name and what goes with it. With more, or with nothing in its first cell, the first row is the heads of the columns. A row of one cell is a line of its own, right across. */
function Rows({ rows, label, as }: { rows: readonly (readonly string[])[]; label: string; as: string }) {
  const headed = rows[0].length > 2 || rows[0][0] === '', body = headed ? rows.slice(1) : rows, across = Math.max(...rows.map((r) => r.length)), tongue = useTongue()
  const lang = (r: number, c: number) => tongue?.cell(rows, r, c), from = headed ? 1 : 0
  return (
    <table className={headed ? `pn-rows pn-headed${as}` : 'pn-rows'} aria-label={label}>
      {headed && <thead><tr>{rows[0].map((c, i) => (c ? <th key={i} scope="col" lang={lang(0, i)}>{held(c)}</th> : <td key={i} />))}</tr></thead>}
      <tbody>{body.map((r, i) => <tr key={i}>{r.length === 1 ? <td colSpan={across > 1 ? across : undefined} lang={lang(i + from, 0)}>{coded(r[0], tongue, lang(i + from, 0))}</td> : r.map((c, n) => (n ? <td key={n} lang={lang(i + from, n)}>{coded(c, tongue, lang(i + from, n))}</td> : <th key={n} scope="row" lang={lang(i + from, 0)}>{held(c)}</th>))}</tr>)}</tbody>
    </table>
  )
}
