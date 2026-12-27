// More than one letter: pairs, words and sentences to copy under a model, and a
// longer text copied twice, neatly and then fast. For these it looks only at the
// line, the size and the lean. A fast copy isn't judged: it's how many letters a
// minute, as a plain fact, and both beside each other to look at.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { InkPad, InkStroke } from '../../app/ink.ts'
import type { Sheet } from '../../gen/hand/bank.ts'
import { write, type Hand } from '../../gen/hand/write.ts'
import type { InkStore, KeptInk } from '../../sync/ink.ts'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint, SessHead } from '../SessHead.tsx'
import { Glyph, Lines } from './Model.tsx'
import { lookOver, rowsFor, usedRows, type Over } from './look.ts'
import { ABOVE, heightOf, LEFT, once, SIZES, wrap, type Size } from './paper.ts'
import { Here, Paper, Tools, Written } from './Paper.tsx'
import type { PenPrefs } from './Practice.tsx'
import { letterCount, paceSays } from './words.ts'

/** The text in the model hand, in rows that fit. */
export function ModelText({ text, hand, size }: { text: string; hand: Hand; size: Size }) {
  const box = useRef<HTMLDivElement>(null), [px, setPx] = useState(0)
  useEffect(() => { const el = box.current!, o = new ResizeObserver(() => setPx(el.clientWidth)); o.observe(el); return () => o.disconnect() }, [])
  const unit = SIZES[size] / 100, units = (px || 288) / unit
  const rows = useMemo(() => wrap(text, (s) => write(s, hand).width, units - 2 * LEFT).map((s) => write(s, hand)), [text, hand, units])
  // One long word on a narrow phone is made to fit.
  const wide = Math.max(units, ...rows.map((r) => r.width + 2 * LEFT))
  return (
    <div className="hw-text" ref={box}>
      <svg viewBox={`0 ${-ABOVE} ${wide} ${heightOf(rows.length)}`} role="img" aria-label={`The model: ${text}`} style={{ aspectRatio: `${wide} / ${heightOf(rows.length)}` }}>
        <Lines rows={rows.length} wide={wide} />
        {rows.map((r, i) => <Glyph key={i} shape={r} x={LEFT} row={i} />)}
      </svg>
    </div>
  )
}

export function Copying({ sheet, hand, pad, prefs, after, onDone, onNext, onOut }: { sheet: Sheet; hand: Hand; pad: InkPad; prefs: PenPrefs; after: Sheet; onDone: () => void; onNext: () => void; onOut: () => void }) {
  const [looked, setLooked] = useState<Over | null>(null), told = useRef(false)
  const look = () => { setLooked(lookOver(pad.strokes, hand, sheet.text)); if (!told.current) { told.current = true; onDone() } }
  return <CopyingView sheet={sheet} hand={hand} pad={pad} prefs={prefs} looked={looked} after={after} onLook={look} onAgain={() => { pad.fresh(); setLooked(null) }} onNext={onNext} onOut={onOut} />
}
export function CopyingView({ sheet, hand, pad, prefs, looked, after, onLook, onAgain, onNext, onOut }: {
  sheet: Sheet; hand: Hand; pad: InkPad; prefs: PenPrefs; looked: Over | null; after: Sheet; onLook: () => void; onAgain: () => void; onNext: () => void; onOut: () => void
}) {
  const strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read), any = strokes.length > 0, main = looked ? onNext : () => { if (any) onLook() }
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } if (k === 'Enter') { main(); return true } })
  const said = useRef<HTMLDivElement>(null), pair = sheet.text.length === 2
  useEffect(() => { if (looked) said.current?.scrollIntoView({ block: 'nearest' }) }, [looked])
  return (
    <div className="screen session jv-lesson hw">
      <SessHead label="Handwriting" out="Back" onPause={onOut} />
      <div className="item">
        <Ask on={sheet.id}>{pair ? `Join ${sheet.text[0]} and ${sheet.text[1]}` : 'Copy it'}</Ask>
        {sheet.tip && <p className="lead">{sheet.tip}{pair && ' Write the pair twice, as the model does.'}</p>}
        <ModelText text={pair ? `${sheet.text} ${sheet.text}` : sheet.text} hand={hand} size={prefs.size} />
        <Sheets pad={pad} prefs={prefs} start={pair ? 1 : 2} name={`Paper to write “${sheet.text}” on`} still={looked !== null} at={looked?.at ?? null} />
        {!looked && <Tools pad={pad} pen={prefs.pen} finger={prefs.finger} onFinger={prefs.onFinger} />}
        <div ref={said} role="status" className="hw-says">
          {looked?.says.map((x, i) => <p key={x} className={i === looked.says.length - 1 && looked.at ? 'try' : undefined}>{x}{i === looked.says.length - 1 && looked.at && <span className="visually-hidden"> The place is ringed on the drawing.</span>}</p>)}
        </div>
      </div>
      <div className={`actionbar${looked ? ' two' : ''}`} onClickCapture={once}>
        {looked && <button type="button" className="secondary" onClick={onAgain}>Try again</button>}
        <button type="button" className="primary" aria-disabled={(!looked && !any) || undefined} onClick={main}>{looked ? `Next: ${after.text.length > 14 ? 'another' : after.text}` : any ? 'Look at it' : 'Write it first'}<Hint k="Enter" /></button>
      </div>
    </div>
  )
}
/** Paper that keeps its width once it's written on, and grows a row when it's nearly full. */
function Sheets({ pad, prefs, start, name, still, at = null, onUnits }: { pad: InkPad; prefs: PenPrefs; start: number; name: string; still: boolean; at?: { x: number; y: number } | null; onUnits?: (n: number) => void }) {
  const strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read), units = useRef(0), [wide, setWide] = useState<number | null>(null)
  useEffect(() => { setWide((w) => (strokes.length ? w ?? units.current : null)) }, [strokes])
  return <Paper pad={pad} rows={still ? Math.max(1, usedRows(strokes)) : rowsFor(strokes, start)} size={prefs.size} wide={wide} onWide={(u) => { units.current = u; onUnits?.(wide ?? u) }} onPen={prefs.onPen} name={name} still={still} over={at && <Here at={at} />} />
}

// ---- copied twice

export interface Copy { strokes: readonly InkStroke[]; wide: number; ms: number; letters: number }
export type FastAt = { k: 'neat' } | { k: 'quick' } | { k: 'far'; of: 'neat' | 'quick' } | { k: 'both' }
/** After about this long a line says that's a minute. Nothing stops there. */
const MINUTE = 60_000

export function FastCopy({ sheet, pad, prefs, store, onDone, onOut }: { sheet: Sheet; pad: InkPad; prefs: PenPrefs; store: InkStore | null; onDone: () => void; onOut: () => void }) {
  const [at, setAt] = useState<FastAt>({ k: 'neat' }), [neat, setNeat] = useState<Copy | null>(null), [quick, setQuick] = useState<Copy | null>(null), [long, setLong] = useState(false)
  const units = useRef(0), strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read), writing = at.k === 'neat' || at.k === 'quick', begun = writing && (strokes.length > 0 || pad.live !== null)
  useEffect(() => { if (!begun) return; const id = setTimeout(() => setLong(true), MINUTE); return () => clearTimeout(id) }, [begun, at.k])
  const copy = (letters: number): Copy => ({ strokes: pad.strokes, wide: units.current, ms: Math.max(1000, (pad.ended ?? 0) - (pad.began ?? 0)), letters })
  const far = (letters: number) => {
    if (at.k !== 'far') return
    const mine = copy(letters), kept: KeptInk = { id: `fast.${at.of}`, t: Date.now(), of: sheet.id, ...mine }
    void store?.put(kept).catch(() => undefined)
    if (at.of === 'neat') { setNeat(mine); pad.fresh(); setLong(false); setAt({ k: 'quick' }) } else { setQuick(mine); setAt({ k: 'both' }); onDone() }
  }
  return <FastView sheet={sheet} at={at} pad={pad} prefs={prefs} neat={neat} quick={quick} long={long} onUnits={(u) => { units.current = u }} onStop={() => { if (at.k === 'neat' || at.k === 'quick') setAt({ k: 'far', of: at.k }) }} onFar={far} onBack={() => { if (at.k === 'far') setAt({ k: at.of }) }} onOut={onOut} />
}
export function FastView({ sheet, at, pad, prefs, neat, quick, long, onUnits, onStop, onFar, onBack, onOut }: {
  sheet: Sheet; at: FastAt; pad: InkPad; prefs: PenPrefs; neat: Copy | null; quick: Copy | null; long: boolean
  onUnits: (n: number) => void; onStop: () => void; onFar: (letters: number) => void; onBack: () => void; onOut: () => void
}) {
  const strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read), any = strokes.length > 0
  useKeys((k) => { if (k === 'Escape') { if (at.k === 'far') onBack(); else onOut(); return true } if (k === 'Enter') { if (at.k === 'both') onOut(); else if (at.k !== 'far' && any) onStop(); return true } })
  const words = sheet.text.split(' ')
  return (
    <div className="screen session jv-lesson hw">
      <SessHead label="Handwriting" out="Back" onPause={at.k === 'far' ? onBack : onOut} />
      <div className="item">
        <Ask on={`${at.k} ${at.k === 'far' ? at.of : ''}`}>{at.k === 'neat' ? 'First, neatly' : at.k === 'quick' ? 'Now, faster' : at.k === 'far' ? 'How far did you get?' : 'Both of them'}</Ask>
        {(at.k === 'neat' || at.k === 'quick') && (
          <>
            <p className="lead">{at.k === 'neat' ? 'Copy this for about a minute, in any hand you like. It starts when you do.' : 'The same words, as fast as you can still read them. About a minute again.'}</p>
            <p className="explain-text hw-copy">{sheet.text}</p>
            <Sheets key={at.k} pad={pad} prefs={prefs} start={3} name="Paper to copy it on" still={false} onUnits={onUnits} />
            <Tools pad={pad} pen={prefs.pen} finger={prefs.finger} onFinger={prefs.onFinger} />
            <p role="status" className="lead">{long ? 'That’s about a minute. Finish your word, and stop when you like.' : ''}</p>
          </>
        )}
        {at.k === 'far' && (
          <>
            <p className="lead">Press the last word you wrote.</p>
            <ul className="hw-far" onClickCapture={once}>{words.map((w, i) => <li key={i}><button type="button" onClick={() => onFar(letterCount(words.slice(0, i + 1).join(' ')))}>{w}</button></li>)}</ul>
          </>
        )}
        {at.k === 'both' && neat && quick && (
          <>
            <p className="lead">Look at them side by side. Which do you like better?</p>
            <div className="hw-both">{([['Neat', neat], ['Fast', quick]] as const).map(([name, c]) => <Copied key={name} name={name} c={c} />)}</div>
          </>
        )}
      </div>
      {at.k !== 'far' && (
        <div className="actionbar" onClickCapture={once}>
          {at.k === 'both' ? <button type="button" className="primary" onClick={onOut}>Done<Hint k="Enter" /></button>
            : <button type="button" className="primary" aria-disabled={!any || undefined} onClick={() => { if (any) onStop() }}>{any ? 'Stop here' : 'Write to begin'}<Hint k="Enter" /></button>}
        </div>
      )}
    </div>
  )
}
export function Copied({ name, c, level = 2 }: { name: string; c: Copy; level?: 2 | 4 }) {
  const H = `h${level}` as const
  return (
    <figure>
      <figcaption><H>{name}</H><p>{paceSays(c.letters, c.ms)}.</p></figcaption>
      <Written strokes={c.strokes} wide={c.wide} rows={Math.max(1, usedRows(c.strokes))} name={`Your ${name.toLowerCase()} copy`} />
    </figure>
  )
}
