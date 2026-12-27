// A logic grid on screen: the clues, then a block of squares for each two
// lists. A phone shows one block at a time, picked above it, so that the clues
// and a full-size block fit together; a wide screen shows them all. One square
// is picked, as on the other boards: arrow keys move inside its block.

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKey } from 'react'
import { check, hint, isTicked, mark, tap, tick, together, type GridPlay } from '../../games/logic/clued.ts'
import { blocksOf, listsIn, peopleIn, type Ref } from '../../games/logic/grids/clue.ts'
import { NO, YES } from '../../games/logic/grids/reason.ts'
import { labelOf, sayClue, sayIntro, spokenOf, titleOf } from '../../games/logic/grids/say.ts'
import { undo, withHint } from '../../games/logic/play.ts'
import { useSettings } from '../ctx.tsx'
import { step, storage, useKeys } from './keys.ts'
import { Head } from './kit.tsx'

const FILL = 'puzzle.fill'
/** Whether a yes fills in its noes: off until the player asks, and then it stays as they left it. */
const fills = () => { try { return storage()?.getItem(FILL) === '1' } catch { return false } }
const keepFills = (on: boolean) => { try { if (on) storage()?.setItem(FILL, '1'); else storage()?.removeItem(FILL) } catch { /* It isn't remembered, and that's all. */ } }

const STATE = ['empty', 'no', 'yes']
const Mark = ({ v }: { v: number }) => (v === 0 ? null : (
  <svg viewBox="0 0 20 20" aria-hidden="true">{v === NO ? <path d="M6.5 6.5l7 7M13.5 6.5l-7 7" /> : <path className="yes" d="M4 10.5l4 4 8-9" />}</svg>
))

export interface GridProps { g: GridPlay; at: number; onAt: (i: number) => void }

/** A block for each two lists. Tab reaches each once: at the picked square, or at its first. */
export function GridBoard({ g, at, onAt, onTap }: GridProps & { onTap: (i: number) => void }) {
  const { p } = g, n = peopleIn(p.n), size = n * n, shown = Math.floor(at / size)
  const cells = useRef<(HTMLDivElement | null)[]>([])
  // While focus is on the board it follows the picked square, whether an arrow key or a hint moved it.
  useLayoutEffect(() => { if (cells.current.some((c) => c && c === document.activeElement)) cells.current[at]?.focus() }, [at])
  const onKey = (e: ReactKey, block: number) => {
    const from = shown === block ? at - block * size : 0, to = step(e.key, from, n, size)
    if (to === null) return
    e.preventDefault()
    onAt(block * size + to)
  }
  return (
    <div className="lg-blocks">
      {blocksOf(listsIn(p.n)).map(([a, b], k) => {
        const first = k * size, name = blockName(g, k), stop = shown === k ? at : first
        return (
          <div key={k} className={`lg-block${shown === k ? ' on' : ''}`}>
            <p className="lg-name" aria-hidden="true">{name}</p>
            <div role="grid" aria-label={name} onKeyDown={(e) => onKey(e, k)}>
              <div role="row" className="lg-row">
                <span className="lg-side" aria-hidden="true" />
                {p.people.map((_, c) => <span key={c} role="columnheader" className="lg-top" aria-label={spokenOf(p, [b, c])}><span>{labelOf(p, [b, c])}</span></span>)}
              </div>
              {p.people.map((_, r) => (
                <div key={r} role="row" className="lg-row">
                  <span role="rowheader" className="lg-side" aria-label={spokenOf(p, [a, r])}>{labelOf(p, [a, r])}</span>
                  {p.people.map((__, c) => {
                    const i = first + r * n + c, v = g.vals[i]
                    return (
                      <div key={c} ref={(el) => { cells.current[i] = el }} role="gridcell" tabIndex={i === stop ? 0 : -1} aria-selected={i === at}
                        aria-label={`${spokenOf(p, [a, r])}, ${spokenOf(p, [b, c])}, ${STATE[v]}`}
                        className={['lg-cell', v === YES ? 'yes' : '', i === at ? 'at' : '', g.look.includes(i) ? 'look' : ''].filter(Boolean).join(' ')}
                        onClick={() => { onAt(i); onTap(i) }} onFocus={() => { if (i !== at) onAt(i) }}>
                        <Mark v={v} />
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
const blockName = ({ p }: GridPlay, k: number) => { const [a, b] = blocksOf(listsIn(p.n))[k]; return `${titleOf(p, a)} and ${titleOf(p, b).toLowerCase()}` }

/** Which block a phone shows. A wide screen has them all, and doesn't need it. */
export function Blocks({ g, at, onAt }: GridProps) {
  const n = peopleIn(g.p.n), size = n * n, blocks = blocksOf(listsIn(g.p.n))
  return (
    <div className="lg-pick" role="group" aria-label="Which two lists">
      {blocks.map((_, k) => {
        const yes = g.vals.slice(k * size, (k + 1) * size).filter((v) => v === YES).length, on = Math.floor(at / size) === k
        return <button key={k} type="button" aria-pressed={on} onClick={() => { if (!on) onAt(k * size) }}>{blockName(g, k)}<small>{yes} of {n}</small></button>
      })}
    </div>
  )
}

/** The clues, each a button that ticks it off. */
export function Clues({ g, onTick }: { g: GridPlay; onTick: (clue: number) => void }) {
  return (
    <ol className="lg-clues" aria-label="Clues. Press one to tick it off.">
      {g.p.clues.map((c, i) => (
        <li key={i} className={g.look.includes(g.vals.length + i) ? 'look' : undefined}>
          <button type="button" aria-pressed={isTicked(g, i)} onClick={() => onTick(i)}><b>{i + 1}</b><span>{sayClue(g.p, c)}</span></button>
        </li>
      ))}
    </ol>
  )
}

/** What the yeses have put together so far, a line for each. */
export function Found({ g }: { g: GridPlay }) {
  const all = together(g), name = (r: Ref) => spokenOf(g.p, r)
  return all.length === 0 ? null : <ul className="lg-found" aria-label="Together so far">{all.map(([a, ...rest]) => <li key={String(a)}><strong>{name(a)}</strong>: {rest.map(name).join(', ')}</li>)}</ul>
}

export function GridPlaying({ g, title, onChange, onStop }: { g: GridPlay; title: string; onChange: (g: GridPlay) => void; onStop: () => void }) {
  const { shortcuts } = useSettings()
  const [at, setAt] = useState(0), [fill, setFill] = useState(fills)
  const say = useRef<HTMLDivElement>(null)
  const now = () => Date.now()
  const flip = () => { keepFills(!fill); setFill(!fill) }
  const tell = () => { const h = hint(g); if (h) { onChange(withHint(g, h, now())); setAt(h.at) } }
  // The tools are under the board, and what they say is over it.
  useEffect(() => { if (g.say.length) say.current?.scrollIntoView({ block: 'nearest' }) }, [g.say])
  const set = (v: number) => onChange(mark(g, at, g.vals[at] === v ? 0 : v, fill, now()))
  useKeys((k, { single }) => {
    if (k === 'Escape') { onStop(); return true }
    if (k === ' ' || k === 'Enter') { onChange(tap(g, at, fill, now())); return true }
    if (k === 'Backspace' || k === 'Delete') { set(0); return true }
    if (!single) return false
    switch (k.toLowerCase()) {
      case 'x': case 'n': set(NO); return true
      case 'y': set(YES); return true
      case 'f': flip(); return true
      case 'u': onChange(undo(g)); return true
      case 'c': onChange(check(g, now())); return true
      case 'h': tell(); return true
    }
  })
  return (
    <div className="screen session game pl-play lg-play">
      <Head title={title} onStop={onStop} heading />
      <div className="item">
        <div className="lg-read">
          <p className="lead">{sayIntro(g.p)}</p>
          <Clues g={g} onTick={(i) => onChange(tick(g, i, now()))} />
        </div>
        <div className="lg-work">
          <div ref={say} className="pl-say" role="status">{g.say.length > 1 ? <ol>{g.say.map((x, i) => <li key={i}>{x}</li>)}</ol> : <p>{g.say[0] ?? ''}</p>}</div>
          <Blocks g={g} at={at} onAt={setAt} />
          <GridBoard g={g} at={at} onAt={setAt} onTap={(i) => onChange(tap(g, i, fill, now()))} />
          <Found g={g} />
        </div>
      </div>
      <div className="pad">
        <div className="tools">
          <button type="button" className="linkish" onClick={() => onChange(undo(g))}>Undo</button>
          <button type="button" className="linkish" onClick={() => onChange(check(g, now()))}>Check</button>
          <button type="button" className="linkish" onClick={tell}>Hint</button>
          <button type="button" className="linkish pl-notes" aria-pressed={fill} onClick={flip}>Fill in noes{fill ? ' on' : ''}</button>
        </div>
        {shortcuts && <p className="lead game-keys">Keys: arrows move, Space does what a tap does, X is no and Y is yes. F fills in noes, U undoes, C checks, H hints.</p>}
      </div>
    </div>
  )
}
