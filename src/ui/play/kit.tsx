// What the game and puzzle screens share: the head, tiles that arrow keys
// move between, a result, and an ending that offers a way on or out.

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKey, type ReactNode } from 'react'
import { arrive } from '../focus.ts'
import { Miss, Right } from '../icons.tsx'
import { Hint } from '../Session.tsx'
import { step, useKeys } from './keys.ts'

/** The top of a game: a way out, and its name. The name is the page's heading unless the screen has its own. */
export function Head({ title, onStop, heading, says, right, tool }: { title: string; onStop: () => void; heading?: boolean; /** The heading as a screen reader says it, where the title alone would sound the same from one question to the next. */ says?: string; right?: string; /** A button after what's on the right. */ tool?: ReactNode }) {
  const h = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(h.current, document.activeElement) }, [])
  return (
    <header className="sess-head">
      <button type="button" className="quiet" onClick={onStop}>Stop<Hint k="Esc" /></button>
      {heading ? <h1 ref={h} tabIndex={-1} className="block pl-title" aria-label={says}>{title}</h1> : <p className="block">{title}</p>}
      {tool ? <div className="sess-right"><p className="count">{right ?? ''}</p>{tool}</div> : <p className="count">{right ?? ''}</p>}
    </header>
  )
}

/** A heading that takes focus when `on` changes, so a screen reader reads what's new. */
export function Ask({ children, on, className = 'page-title' }: { children: ReactNode; on: unknown; className?: string }) {
  const h = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(h.current, document.activeElement) }, [on])
  return <h1 ref={h} tabIndex={-1} className={className}>{children}</h1>
}

/**
 * Right or not, in a word and a sign as well as a color, with what there is to
 * say about it. Empty until there's an answer: it's in the page from the
 * start, so a screen reader reads what appears in it.
 */
export function Result({ ok, children, yes = 'Right.', no = 'Not quite.' }: { ok: boolean | null; children?: ReactNode; yes?: string; no?: string }) {
  return (
    <div className={ok === null ? undefined : 'feedback shown'}>
      <div aria-live="polite">
        {ok !== null && <p className={`verdict ${ok ? 'right' : 'wrong'}`}>{ok ? <Right /> : <Miss />}{ok ? yes : no}</p>}
        {ok !== null && children}
      </div>
    </div>
  )
}

/** Check, then Next in the same place. `pick` is what's chosen on tiles: once it's a whole answer, focus moves here from the tile, so Enter checks. */
export function Bar({ ready, done, last, onCheck, onNext, pick }: { ready: boolean; done: boolean; last?: boolean; onCheck: () => void; onNext: () => void; pick?: unknown }) {
  const btn = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => { if (ready && !done && document.activeElement?.closest('.pl-tiles')) btn.current?.focus({ preventScroll: true }) }, [ready, done, pick])
  return (
    <div className="actionbar">
      <button ref={btn} type="button" className="primary" disabled={!done && !ready} onClick={done ? onNext : onCheck}>{done ? (last ? 'Finish' : 'Next') : 'Check'}<Hint k="Enter" /></button>
    </div>
  )
}

export interface Tile { label: string; face: ReactNode; pressed?: boolean; mark?: 'right' | 'wrong' }
/** Buttons in rows. Tab reaches the group once; arrow keys move inside it. */
export function Tiles({ tiles, cols, label, onPick, disabled, className = '' }: {
  tiles: readonly Tile[]; cols: number; label: string; onPick: (i: number) => void; disabled?: boolean; className?: string
}) {
  const [at, setAt] = useState(0)
  const all = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: ReactKey) => {
    const to = step(e.key, at, cols, tiles.length)
    if (to === null) return
    e.preventDefault()
    // Focus moves the tab stop with it.
    all.current[to]?.focus()
  }
  return (
    <div className={`pl-tiles ${className}`} role="group" aria-label={label} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} onKeyDown={onKey}>
      {tiles.map((t, i) => (
        <button key={i} ref={(el) => { all.current[i] = el }} type="button" tabIndex={i === at ? 0 : -1} className={t.mark} aria-label={t.label} aria-pressed={t.pressed ?? false}
          aria-disabled={disabled || undefined} onFocus={() => setAt(i)} onClick={() => { if (!disabled) onPick(i) }}>
          {t.face}
        </button>
      ))}
    </div>
  )
}

/** The end of a sitting or a puzzle. In the evening it offers no more. */
export function Ending({ title, calm, again, onAgain, onList, onHome, children }: {
  title: string; calm: boolean; again: string; onAgain: () => void; onList: () => void; onHome: () => void; children?: ReactNode
}) {
  useKeys((k) => { if (k === 'Escape' || (k === 'Enter' && calm)) { onHome(); return true } if (k === 'Enter') { onAgain(); return true } })
  return (
    <div className="screen session game">
      <div className="item">
        <Ask on={title}>{title}</Ask>
        {children}
        {calm && <p className="lead">It’s late enough that games are done for today. This keeps until tomorrow.</p>}
      </div>
      <div className="actionbar">
        {!calm && <button type="button" className="primary" onClick={onAgain}>{again}<Hint k="Enter" /></button>}
        {!calm && <button type="button" className="secondary" onClick={onList}>All games</button>}
        <button type="button" className={calm ? 'primary' : 'quiet'} onClick={onHome}>Back to today</button>
      </div>
    </div>
  )
}
