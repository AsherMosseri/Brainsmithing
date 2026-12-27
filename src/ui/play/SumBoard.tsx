// A cryptarithm on screen: the sum with a square for each letter. Picking a
// letter picks it everywhere it stands; the number keys give it a digit.

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKey } from 'react'
import { check, hint, noteDigit, putDigit, type SumPlay } from '../../games/logic/clued.ts'
import { valuesIn } from '../../games/logic/grid.ts'
import { isGiven, undo, withHint } from '../../games/logic/play.ts'
import { useSettings } from '../ctx.tsx'
import { Backspace } from '../icons.tsx'
import { useKeys } from './keys.ts'
import { Head } from './kit.tsx'
import { layOut, stepSum } from './places.ts'

const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands']

export function SumBoard({ g, at, onAt }: { g: SumPlay; at: number; onAt: (place: number) => void }) {
  const { p } = g, places = layOut(g), w = p.words[2].length, picked = places[at]
  // The plus sign goes in the second row's empty place, when it has one: six letters need the whole width of a small phone.
  const beside = p.words[1].length === w
  const cells = useRef<(HTMLDivElement | null)[]>([])
  useLayoutEffect(() => { if (cells.current.some((c) => c && c === document.activeElement)) cells.current[at]?.focus() }, [at])
  const onKey = (e: ReactKey) => {
    const to = stepSum(e.key, at, places)
    if (to === null) return
    e.preventDefault()
    onAt(to)
  }
  // What's in the square comes right after its letter, as it's read on the board.
  const label = (i: number, l: number) => {
    const v = g.vals[l], notes = valuesIn(g.notes[l]).map((x) => x - 1).join(' ')
    const [held, how] = v ? [` ${v - 1}`, isGiven(p, l) ? ', given' : ''] : notes ? [` ${notes}`, ', only notes'] : ['', ', empty']
    return `${p.letters[l]}${held}, ${PLACES[w - 1 - (i % w)]} of ${p.words[Math.floor(i / w)]}${how}`
  }
  return (
    <div className="sm-board" role="grid" aria-label={`${p.words[0]} + ${p.words[1]} = ${p.words[2]}`} style={{ '--w': w } as CSSProperties} onKeyDown={onKey}>
      {[0, 1, 2].map((r) => (
        <div key={r} role="row" className={`sm-row${r === 2 ? ' sum' : ''}`}>
          {beside && <span className="sm-sign" aria-hidden="true">{r === 1 ? '+' : ''}</span>}
          {places.slice(r * w, (r + 1) * w).map((l, c) => {
            const i = r * w + c
            if (l === null) return <span key={c} className="sm-gap" aria-hidden="true">{r === 1 && c === 0 ? '+' : ''}</span>
            const v = g.vals[l]
            return (
              <div key={c} ref={(el) => { cells.current[i] = el }} role="gridcell" tabIndex={i === at ? 0 : -1} aria-selected={i === at} aria-readonly={isGiven(p, l) || undefined} aria-label={label(i, l)}
                className={['sq', isGiven(p, l) ? 'given' : '', v ? 'has' : g.notes[l] ? 'noted' : '', i === at ? 'at' : l === picked ? 'same' : '', g.look.includes(l) ? 'look' : ''].filter(Boolean).join(' ')}
                onClick={() => onAt(i)} onFocus={() => { if (i !== at) onAt(i) }}>
                <span className="sm-letter">{p.letters[l]}</span>{' '}
                {v ? <span className="v">{v - 1}</span> : g.notes[l] ? <span className="sm-notes">{valuesIn(g.notes[l]).map((x) => x - 1).join(' ')}</span> : null}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export function SumPlaying({ g, title, onChange, onStop }: { g: SumPlay; title: string; onChange: (g: SumPlay) => void; onStop: () => void }) {
  const { shortcuts } = useSettings(), places = layOut(g)
  /** Its first place in the sum. */
  const placeOf = (l: number) => places.indexOf(l)
  const [at, setAt] = useState(() => placeOf(Math.max(0, g.vals.indexOf(0)))), [notes, setNotes] = useState(false)
  const say = useRef<HTMLDivElement>(null), l = places[at]!
  const now = () => Date.now()
  const digit = (d: number, asNote = notes) => onChange(asNote ? noteDigit(g, l, d, now()) : putDigit(g, l, d, now()))
  const clear = () => { if (g.vals[l] || g.notes[l]) onChange(putDigit(g, l, null, now())) }
  const tell = () => { const h = hint(g); if (h) { onChange(withHint(g, h, now())); if (h.at !== l) setAt(placeOf(h.at)) } }
  useEffect(() => { if (g.say.length) say.current?.scrollIntoView({ block: 'nearest' }) }, [g.say])
  useKeys((k, { single, e }) => {
    if (k === 'Escape') { onStop(); return true }
    if (k === 'Backspace' || k === 'Delete') { clear(); return true }
    // The key itself, so Shift and a number still says which.
    const d = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1] ?? (/^\d$/.test(k) ? k : null)
    if (d !== null) { digit(Number(d), notes !== e.shiftKey); return true }
    if (!single) return false
    switch (k.toLowerCase()) {
      case 'n': setNotes((x) => !x); return true
      case 'u': onChange(undo(g)); return true
      case 'c': onChange(check(g, now())); return true
      case 'h': tell(); return true
    }
  })
  return (
    <div className="screen session game pl-play">
      <Head title={title} onStop={onStop} heading />
      <div className="item">
        <div ref={say} className="pl-say" role="status">{g.say.length > 1 ? <ol>{g.say.map((x, i) => <li key={i}>{x}</li>)}</ol> : <p>{g.say[0] ?? ''}</p>}</div>
        <SumBoard g={g} at={at} onAt={setAt} />
      </div>
      <div className="pad">
        <div className="pl-pad sm-pad" role="group" aria-label={`Digits for ${g.p.letters[l]}`}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => { const used = g.vals.includes(d + 1); return <button key={d} type="button" className={used ? 'dim' : undefined} aria-label={used ? `${d}, used` : undefined} onClick={() => digit(d)}>{d}</button> })}
          <button type="button" className="word wide" aria-label="Clear" onClick={clear}><Backspace /></button>
        </div>
        <div className="tools">
          <button type="button" className="linkish pl-notes" aria-pressed={notes} onClick={() => setNotes(!notes)}>Notes{notes ? ' on' : ''}</button>
          <button type="button" className="linkish" onClick={() => onChange(undo(g))}>Undo</button>
          <button type="button" className="linkish" onClick={() => onChange(check(g, now()))}>Check</button>
          <button type="button" className="linkish" onClick={tell}>Hint</button>
        </div>
        {shortcuts && <p className="lead game-keys">Keys: arrows move, a number fills the letter, Shift and a number makes a note. U undoes, C checks, H hints.</p>}
      </div>
    </div>
  )
}
