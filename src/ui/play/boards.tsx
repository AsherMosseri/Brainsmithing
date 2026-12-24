// The puzzle boards. Each is a grid (or a list of people) in which one square
// is picked: arrow keys move, Tab reaches the grid once, and every square's
// name says where it is, what's in it, and which of the puzzle's marks touch it.

import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent as ReactKey, type ReactNode } from 'react'
import { list, valuesIn } from '../../games/logic/grid.ts'
import { sayClaim, type KnightsPuzzle } from '../../games/logic/knights.ts'
import { BLANK, FULL, linesOf, type NonogramPuzzle } from '../../games/logic/nonogram.ts'
import { isGiven, lineDone, type Play } from '../../games/logic/play.ts'
import { cageLabel, spokenClues, type SquarePuzzle } from '../../games/logic/squares.ts'
import { step } from './keys.ts'

export interface BoardProps {
  g: Play
  /** The square that's picked. */
  at: number
  onAt: (i: number) => void
}

/** While focus is in the grid it follows the picked square, whether an arrow key or a hint moved it. It's never pulled in from outside. */
function useGrid(at: number, n: number, onAt: (i: number) => void) {
  const cells = useRef<(HTMLDivElement | null)[]>([])
  useLayoutEffect(() => { if (cells.current.some((c) => c && c === document.activeElement)) cells.current[at]?.focus() }, [at])
  const onKeyDown = (e: ReactKey) => {
    const to = step(e.key, at, n, n * n)
    if (to === null) return
    e.preventDefault()
    onAt(to)
  }
  return { cells, onKeyDown }
}

const rowsOf = (n: number) => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r * n + c))
const where = (n: number, i: number) => `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}`

// ---------- number squares ----------

/** Which way a neighbor lies. */
const way = (n: number, from: number, to: number) => (to === from + 1 ? 'the one to the right' : to === from - 1 ? 'the one to the left' : to === from + n ? 'the one below' : 'the one above')

const Sign = ({ turn }: { turn: number }) => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M8.5 1.5L3 6l5.5 4.5" transform={`rotate(${turn} 6 6)`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>

export function SquareBoard({ g, at, onAt }: BoardProps) {
  const p = g.p as SquarePuzzle, { n } = p
  const { cells, onKeyDown } = useGrid(at, n, onAt)
  const cageOf = new Map(p.cages?.flatMap((c) => c.cells.map((i) => [i, c] as const)))
  const signs = new Map(p.signs?.flatMap(([a, b]) => [[`${Math.min(a, b)}:${Math.max(a, b)}`, a < b] as const]))
  const v = g.vals[at], r0 = Math.floor(at / n), c0 = at % n
  const label = (i: number) => {
    const cage = cageOf.get(i), nb = p.signs?.flatMap(([a, b]) => (a === i ? [`smaller than ${way(n, i, b)}`] : b === i ? [`bigger than ${way(n, i, a)}`] : [])) ?? []
    const holds = g.vals[i] ? `${g.vals[i]}${isGiven(p, i) ? ', given' : ''}` : g.notes[i] ? `empty, notes ${valuesIn(g.notes[i]).join(' ')}` : 'empty'
    return [where(n, i), holds, cage ? `${cageLabel(cage)} cage` : '', ...nb].filter(Boolean).join(', ')
  }
  const edge = (i: number) => {
    const r = Math.floor(i / n), c = i % n, out: string[] = []
    const apart = (j: number) => (p.box ? Math.floor(r / p.box[0]) !== Math.floor(Math.floor(j / n) / p.box[0]) || Math.floor(c / p.box[1]) !== Math.floor((j % n) / p.box[1]) : cageOf.has(i) && cageOf.get(i) !== cageOf.get(j))
    if (c < n - 1 && apart(i + 1)) out.push('er')
    if (r < n - 1 && apart(i + n)) out.push('eb')
    return out.join(' ')
  }
  const cell = (i: number) => {
    const given = isGiven(p, i), cage = cageOf.get(i)
    const cls = ['sq', given ? 'given' : '', i === at ? 'at' : Math.floor(i / n) === r0 || i % n === c0 ? 'near' : '', v && g.vals[i] === v && i !== at ? 'same' : '', g.look.includes(i) ? 'look' : '', edge(i)].filter(Boolean).join(' ')
    return (
      <div key={i} ref={(el) => { cells.current[i] = el }} role="gridcell" className={cls} tabIndex={i === at ? 0 : -1} aria-selected={i === at} aria-readonly={given || undefined} aria-label={label(i)}
        onClick={() => onAt(i)} onFocus={() => { if (i !== at) onAt(i) }}>
        {cage?.cells[0] === i && <span className="cage">{cageLabel(cage)}</span>}
        {g.vals[i] ? <span className="v">{g.vals[i]}</span> : g.notes[i] ? <span className="notes">{Array.from({ length: n }, (_, k) => <i key={k}>{g.notes[i] & (1 << k) ? k + 1 : ''}</i>)}</span> : null}
      </div>
    )
  }
  const spoken = spokenClues(p)
  const futo = p.kind === 'futoshiki', { edges } = p
  const seenBy = (x: number) => <span className="edge">{x || ''}</span>
  return (
    <>
      {spoken.length > 0 && <div className="visually-hidden"><p>{edges ? 'Buildings seen:' : 'Cages:'}</p><ul>{spoken.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      <div className={`sq-board ${p.kind} n${n}`} style={{ '--n': n } as CSSProperties}>
        {edges && <div className="sq-row" aria-hidden="true"><span className="edge" />{edges.top.map((x, k) => <span key={k} className="edge wide">{x || ''}</span>)}<span className="edge" /></div>}
        <div role="grid" aria-label={`${n} by ${n} board`} onKeyDown={onKeyDown}>
          {rowsOf(n).map((row, r) => (
            <div key={r} className="sq-lines" role="presentation">
              <div role="row" className="sq-row">
                {edges && <span aria-hidden="true" className="edge">{edges.left[r] || ''}</span>}
                {row.flatMap((i, c): ReactNode[] => [cell(i), ...(futo && c < n - 1 ? [<span key={`s${i}`} className="sign" aria-hidden="true">{signs.has(`${i}:${i + 1}`) && <Sign turn={signs.get(`${i}:${i + 1}`) ? 0 : 180} />}</span>] : [])])}
                {edges && <span aria-hidden="true" className="edge">{edges.right[r] || ''}</span>}
              </div>
              {futo && r < n - 1 && (
                <div className="sq-row signs" aria-hidden="true">
                  {row.flatMap((i, c) => [<span key={i} className="sign wide">{signs.has(`${i}:${i + n}`) && <Sign turn={signs.get(`${i}:${i + n}`) ? 90 : 270} />}</span>, ...(c < n - 1 ? [<span key={`g${i}`} className="sign" />] : [])])}
                </div>
              )}
            </div>
          ))}
        </div>
        {edges && <div className="sq-row" aria-hidden="true">{seenBy(0)}{edges.bottom.map((x, k) => <span key={k} className="edge wide">{x || ''}</span>)}{seenBy(0)}</div>}
      </div>
    </>
  )
}

// ---------- nonograms ----------

const runs = (clue: number[]) => (clue[0] === 0 ? 'none' : list(clue))
export function NonogramBoard({ g, at, onAt, onPaint }: BoardProps & { onPaint: (i: number) => void }) {
  const p = g.p as NonogramPuzzle, { n } = p
  const { cells, onKeyDown } = useGrid(at, n, onAt)
  const lines = linesOf(p), done = lines.map((l) => lineDone(l.clue, l.cells.map((i) => g.vals[i])))
  return (
    <>
      <div className="visually-hidden"><p>Clues:</p><ul>{lines.map((l) => <li key={l.name}>{l.name}: {runs(l.clue)}</li>)}</ul></div>
      <div className={`sq-board nonogram n${n}`} style={{ '--n': n } as CSSProperties}>
        <div className="sq-row" aria-hidden="true"><span className="clue side" />{p.cols.map((c, k) => <span key={k} className={`clue top${done[n + k] ? ' done' : ''}`}>{c.map((x, j) => <i key={j}>{x}</i>)}</span>)}</div>
        <div role="grid" aria-label={`${n} by ${n} board`} onKeyDown={onKeyDown}>
          {rowsOf(n).map((row, r) => (
            <div key={r} role="row" className="sq-row">
              <span aria-hidden="true" className={`clue side${done[r] ? ' done' : ''}`}>{p.rows[r].map((x, j) => <i key={j}>{x}</i>)}</span>
              {row.map((i) => {
                const m = g.vals[i]
                return (
                  <div key={i} ref={(el) => { cells.current[i] = el }} role="gridcell" tabIndex={i === at ? 0 : -1} aria-selected={i === at}
                    aria-label={`${where(n, i)}, ${m === FULL ? 'filled' : m === BLANK ? 'marked empty' : 'open'}`}
                    className={['sq', m === FULL ? 'full' : '', i === at ? 'at' : '', g.look.includes(i) ? 'look' : ''].filter(Boolean).join(' ')}
                    onClick={() => { onAt(i); onPaint(i) }} onFocus={() => { if (i !== at) onAt(i) }}>
                    {m === BLANK && <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// ---------- knights and knaves ----------

export function People({ g, onPut }: { g: Play; onPut: (who: number, v: number) => void }) {
  const p = g.p as KnightsPuzzle
  return (
    <ul className="pl-people">
      {p.claims.map((c, i) => (
        <li key={i} className={g.look.includes(i) ? 'look' : undefined}>
          <p><strong>{p.names[i]}</strong> says: “{sayClaim(c, i, p.names)}”</p>
          <div className="pl-kinds" role="group" aria-label={`${p.names[i]} is`}>
            {(['Knight', 'Knave'] as const).map((k, v) => (
              <button key={k} type="button" aria-pressed={g.vals[i] === v + 1} aria-label={`${p.names[i]}: ${k}`} onClick={() => onPut(i, v + 1)}>{k}</button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}
