// One letter: watch it, trace it, copy it beside the model, write it with the
// model gone, and see yours over the model. Every step can be passed over.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { InkPad } from '../../app/ink.ts'
import { ways, type Letter } from '../../gen/hand/bank.ts'
import type { Shape } from '../../gen/hand/write.ts'
import type { InkStore, KeptInk } from '../../sync/ink.ts'
import { sentences } from '../format.ts'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint, SessHead } from '../SessHead.tsx'
import { Glyph, Large } from './Model.tsx'
import { lookAt, type Looked } from './look.ts'
import { LEFT, once, type Size } from './paper.ts'
import { Here, Paper, Tools, Written } from './Paper.tsx'
import { nameOf } from './words.ts'

export type Stage = 'watch' | 'trace' | 'copy' | 'alone'
export interface PenPrefs { size: Size; pen: boolean; finger: boolean; onFinger: (on: boolean) => void; onPen: () => void }

const HEAD: Readonly<Record<Stage, string>> = { watch: 'Watch it', trace: 'Trace it', copy: 'Copy it', alone: 'From memory' }

export function Practice({ letter, pad, prefs, store, after, plenty, onDone, onNext, onOut }: {
  letter: Letter; pad: InkPad; prefs: PenPrefs; store: InkStore | null
  /** The one that's offered after this. */
  after: Letter
  /** Enough for one sitting: it says so, once this one's done. */
  plenty: boolean
  onDone: () => void; onNext: () => void; onOut: () => void
}) {
  const [stage, setStage] = useState<Stage>('watch'), [looked, setLooked] = useState<Looked | null>(null), [wide, setWide] = useState<number | null>(null)
  const units = useRef(0), told = useRef(false), kept = useSyncExternalStore((fn) => store?.subscribe(fn) ?? (() => undefined), () => store?.ids ?? null)
  /** Where they were when they went back to watch it, to go on from there. */
  const [from, setFrom] = useState<Stage | null>(null)
  const [last, setLast] = useState<KeptInk | null>(null), has = kept?.has(letter.id) ?? false
  useEffect(() => { let live = true; if (stage === 'watch' && store && has) void store.get(letter.id).then((x) => { if (live) setLast(x) }, () => undefined); return () => { live = false } }, [store, has, letter.id, stage])
  // The paper is as wide as it was when the first stroke went on, whatever becomes of the window.
  const strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read)
  useEffect(() => { setWide((w) => (strokes.length ? w ?? units.current : null)) }, [strokes])
  const go = (to: Stage) => {
    // Only to have a look, and back: what's half written stays on the paper.
    if (looked || (to !== 'watch' && to !== from)) { pad.fresh(); setWide(null) }
    setLooked(null); setFrom(to === 'watch' ? stage : null); setStage(to)
  }
  const look = () => {
    const found = lookAt(pad, letter)
    if (!found) return
    setLooked(found)
    void store?.put({ id: letter.id, t: Date.now(), strokes: pad.strokes, wide: wide ?? units.current }).catch(() => undefined)
    if (stage === 'alone' && !told.current) { told.current = true; onDone() }
  }
  return (
    <PracticeView letter={letter} stage={stage} from={from} looked={looked} wide={wide} pad={pad} prefs={prefs} last={has ? last : null} after={after} plenty={plenty && stage === 'alone'}
      onWide={(u) => { units.current = u }} onStage={go} onLook={look} onNext={onNext} onOut={onOut}
      onForget={() => { void store?.remove(letter.id).catch(() => undefined) }} />
  )
}

const TIMES = 3
export function PracticeView({ letter, stage, from = null, looked, wide, pad, prefs, last, after, plenty, onWide, onStage, onLook, onNext, onOut, onForget }: {
  letter: Letter; stage: Stage; /** Watching it again, the step they came from. */ from?: Stage | null; looked: Looked | null; wide: number | null; pad: InkPad; prefs: PenPrefs; last: KeptInk | null; after: Letter; plenty: boolean
  onWide: (units: number) => void; onStage: (s: Stage) => void; onLook: () => void; onNext: () => void; onOut: () => void; onForget: () => void
}) {
  const shape: Shape = useMemo(() => ways(letter)[0], [letter]), [again, setAgain] = useState(0)
  const strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read), any = strokes.length > 0
  const main = stage === 'watch' ? () => onStage(from ?? 'trace') : stage === 'trace' ? () => onStage('copy') : !looked ? () => { if (any) onLook() } : stage === 'copy' ? () => onStage('alone') : onNext
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } if (k === 'Enter') { main(); return true } })
  const said = useRef<HTMLDivElement>(null)
  // On a phone what's said can be under the edge.
  useEffect(() => { if (looked) said.current?.scrollIntoView({ block: 'nearest' }) }, [looked])
  const name = nameOf(letter), step = shape.width + 105
  /** Side by side, as many as there's room for. */
  const row = (units: number, most: number) => Array.from({ length: Math.max(1, Math.min(most, Math.floor((units - LEFT + 60) / step))) }, (_, i) => LEFT + i * step)
  return (
    <div className="screen session jv-lesson hw">
      <SessHead label="Handwriting" out="Back" onPause={onOut} />
      <div className="item">
        <Ask on={`${letter.id} ${stage}`}>{HEAD[stage]}<span className="visually-hidden">: {name}</span></Ask>
        {stage === 'watch' && (
          <>
            <Large shape={shape} name={`The ${/[0-9]/.test(letter.ch) ? 'numeral' : 'letter'} ${name}, with its strokes numbered`} again={again} />
            <div className="explain-text lines">{sentences(letter.steps).map((x) => <p key={x}>{x}</p>)}</div>
            <button type="button" className="linkish hw-again" onClick={() => setAgain((x) => x + 1)}>Draw it again</button>
            {last && (
              <section className="section" aria-labelledby="hw-last">
                <h2 id="hw-last">Your last one</h2>
                <Written strokes={last.strokes} wide={last.wide} rows={1} name={`What you last wrote for ${name}`} most={0.29} />
                <button type="button" className="quiet" onClick={onForget}>Delete it</button>
              </section>
            )}
          </>
        )}
        {stage !== 'watch' && (
          <>
            <p className="lead">{stage === 'trace' ? 'Go over the gray letters, a little faster each time.' : stage === 'copy' ? 'Write it beside the model, two or three times.' : 'The model is put away. Write it two or three times.'}</p>
            <Paper key={stage} pad={pad} rows={1} size={prefs.size} across={LEFT + TIMES * step - 60} wide={wide} onWide={onWide} onPen={prefs.onPen} still={looked !== null}
              name={stage === 'trace' ? `Paper with ${name} to trace` : `Paper to write ${name} on`}
              under={(units) => (stage === 'trace' ? row(units, TIMES).map((x) => <Glyph key={x} shape={shape} x={x} className="faint" />) : stage === 'copy' ? <Glyph shape={shape} x={LEFT} className="beside" /> : null)}
              over={looked && <><Glyph shape={shape} x={looked.x} row={looked.group.row} className="lay" />{looked.at && <Here at={looked.at} />}</>} />
            {!looked && <Tools pad={pad} pen={prefs.pen} finger={prefs.finger} onFinger={prefs.onFinger} />}
            <div ref={said} role="status" className="hw-says">
              {looked?.says.map((x, i) => <p key={x} className={i === looked.says.length - 1 && looked.at ? 'try' : undefined}>{x}{i === looked.says.length - 1 && looked.at && <span className="visually-hidden"> The place is ringed on the drawing.</span>}</p>)}
            </div>
            {looked && <p className="lead">The thin line is the model, over your last one.{plenty && ' That’s plenty for one sitting, if you’d like to stop.'}</p>}
            <div className="hw-ways">
              <button type="button" className="linkish" onClick={() => onStage('watch')}>Watch it again</button>
              {stage !== 'alone' && !looked && <button type="button" className="linkish" onClick={() => onStage('alone')}>Go right to writing it from memory</button>}
            </div>
          </>
        )}
      </div>
      <div className={`actionbar${looked ? ' two' : ''}`} onClickCapture={once}>
        {looked && <button type="button" className="secondary" onClick={() => onStage(stage)}>Try again</button>}
        {stage === 'watch' ? <button type="button" className="primary" onClick={main}>{from === 'copy' ? 'Copy it' : from === 'alone' ? 'Write it from memory' : 'Trace it'}<Hint k="Enter" /></button>
          : stage === 'trace' ? <button type="button" className="primary" onClick={main}>Now copy it<Hint k="Enter" /></button>
          : !looked ? <button type="button" className="primary" aria-disabled={!any || undefined} onClick={main}>{any ? 'Look at it' : 'Write it first'}<Hint k="Enter" /></button>
          : stage === 'copy' ? <button type="button" className="primary" onClick={main}>Now from memory<Hint k="Enter" /></button>
          : <button type="button" className="primary" onClick={main}>Next: {after.ch}<span className="visually-hidden">, {nameOf(after)}</span><Hint k="Enter" /></button>}
      </div>
    </div>
  )
}
