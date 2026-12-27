// The paper: lines and a model underneath, the ink on a canvas over them, and
// what's pointed out on top. The rules for who draws are in app/ink.ts, and
// ui/pen is where they meet a page. Only the paper takes touches for itself, so
// the page still scrolls everywhere else.

import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react'
import type { InkPad, InkStroke } from '../../app/ink.ts'
import type { Pt } from '../../gen/hand/curve.ts'
import { begin, clean, lay } from '../pen/layer.ts'
import { useInk, useScreen } from '../pen/useInk.ts'
import { Lines } from './Model.tsx'
import { ABOVE, heightOf, placeOn, unitFor, type Size } from './paper.ts'
import { NO_POINTER } from './words.ts'

export function Paper({ pad, rows, size, across, wide, onWide, onPen, name, under, over, still = false }: {
  pad: InkPad; rows: number; size: Size
  /** For a letter or three by themselves: how many units should fit across, so that Big can be as big as there's room for. */
  across?: number
  /** How wide the paper was when it was first written on, in units; null while it's clean. */
  wide: number | null
  /** How wide it is now, in units, whenever that changes. */
  onWide?: (units: number) => void
  onPen?: () => void
  /** What it's for: "Paper to copy it on". */
  name: string
  under?: (units: number) => ReactNode; over?: ReactNode
  /** Nothing more is drawn: it's being looked at. */
  still?: boolean
}) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const { px, ratio, theme } = useScreen(box)
  // Looked up when the paper's width changes, not as a phone's address bar comes and goes.
  // oxlint-disable-next-line react/exhaustive-deps
  const tall = useMemo(() => (px ? window.innerHeight / 2 : 0), [px])
  const unit = px ? unitFor(size, px, wide, across ? { across, tall } : undefined) : 0, units = unit ? px / unit : 0, height = Math.ceil(heightOf(rows) * unit)

  useEffect(() => { if (units) onWide?.(units) }, [units, onWide])

  useInk(canvas, pad, { px, height, ratio, unit, theme, above: ABOVE }, { place: placeOn, still, onPen })

  return (
    <div className={`hw-paper${still ? ' still' : ''}`} ref={box} role="img" aria-label={`${name}. ${NO_POINTER}`} style={{ height: height || undefined }}>
      {unit > 0 && (
        <svg aria-hidden="true" width={px} height={height} viewBox={`0 ${-ABOVE} ${units} ${heightOf(rows)}`}>
          <Lines rows={rows} wide={units} />
          {under?.(units)}
        </svg>
      )}
      <canvas ref={canvas} aria-hidden="true" style={{ width: px, height }} />
      {unit > 0 && over && <svg aria-hidden="true" className="over" width={px} height={height} viewBox={`0 ${-ABOVE} ${units} ${heightOf(rows)}`}>{over}</svg>}
    </div>
  )
}
/** The place that a sentence speaks of. */
export const Here = ({ at }: { at: Pt }) => <circle className="hw-here" cx={at.x} cy={-at.y} r={24} />

/** Undo, clear, and once a pen has been seen, whether a finger may draw too. */
export function Tools({ pad, finger, pen, onFinger }: { pad: InkPad; finger: boolean; pen: boolean; onFinger: (on: boolean) => void }) {
  const strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read)
  return (
    <div className="hw-tools">
      <button type="button" className="secondary" aria-disabled={!pad.canUndo || undefined} onClick={() => pad.undo()}>Undo</button>
      <button type="button" className="secondary" aria-disabled={!strokes.length || undefined} onClick={() => pad.clear()}>Clear</button>
      {pen && <label className="hw-finger"><input type="checkbox" checked={finger} onChange={(e) => onFinger(e.currentTarget.checked)} /><span>Draw with a finger</span></label>}
    </div>
  )
}

/** Something that was written, as a picture, as wide as there's room for and no bigger than it was. */
export function Written({ strokes, wide, rows, name, most = 0.46 }: { strokes: readonly InkStroke[]; wide: number; rows: number; name: string; /** px to a unit, at most. */ most?: number }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), { px, ratio, theme } = useScreen(box)
  const unit = Math.min(most, px / wide), across = wide * unit, height = heightOf(rows) * unit
  useLayoutEffect(() => {
    const c = canvas.current
    if (!c || !unit) return
    clean(c, { px: across, height, ratio })
    const ctx = begin(c, unit, ratio, ABOVE)
    if (ctx) for (const s of strokes) lay(ctx, s, unit)
  }, [strokes, unit, across, height, ratio, theme])
  return (
    <div className="hw-paper still" ref={box} role="img" aria-label={name} style={{ height: height || undefined }}>
      {unit > 0 && <svg aria-hidden="true" width={across} height={height} viewBox={`0 ${-ABOVE} ${wide} ${heightOf(rows)}`}><Lines rows={rows} wide={wide} /></svg>}
      <canvas ref={canvas} aria-hidden="true" style={{ width: across, height }} />
    </div>
  )
}
