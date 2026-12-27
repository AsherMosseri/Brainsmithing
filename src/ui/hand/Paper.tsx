// The paper: lines and a model underneath, the ink on a canvas over them, and
// what's pointed out on top. The rules for who draws are in app/ink.ts; this
// file is where they meet a page. Only the paper takes touches for itself, so
// the page still scrolls everywhere else.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from 'react'
import type { InkPad, InkStroke, PenEvent } from '../../app/ink.ts'
import type { Pt } from '../../gen/hand/curve.ts'
import { begin, clean, InkLayer, lay } from './layer.ts'
import { Lines } from './Model.tsx'
import { ABOVE, heightOf, placeOn, unitFor, type Size } from './paper.ts'
import { NO_POINTER } from './words.ts'

/** How wide a box is, how sharp its screen, and a number that changes when the colors do. */
function useScreen(box: RefObject<HTMLDivElement | null>) {
  const [px, setPx] = useState(0), [ratio, setRatio] = useState(1), [theme, setTheme] = useState(0)
  // Both can change: with a turn, a window or a second screen.
  useLayoutEffect(() => {
    const el = box.current!, look = () => { setPx(el.clientWidth); setRatio(Math.min(3, window.devicePixelRatio || 1)) }
    look()
    const o = new ResizeObserver(look)
    o.observe(el); window.addEventListener('resize', look)
    return () => { o.disconnect(); window.removeEventListener('resize', look) }
  }, [box])
  useEffect(() => {
    const dark = matchMedia('(prefers-color-scheme: dark)'), on = () => setTheme((x) => x + 1)
    dark.addEventListener('change', on)
    return () => dark.removeEventListener('change', on)
  }, [])
  return { px, ratio, theme }
}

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
  const strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read)
  // Looked up when the paper's width changes, not as a phone's address bar comes and goes.
  // oxlint-disable-next-line react/exhaustive-deps
  const tall = useMemo(() => (px ? window.innerHeight / 2 : 0), [px])
  const unit = px ? unitFor(size, px, wide, across ? { across, tall } : undefined) : 0, units = unit ? px / unit : 0, height = Math.ceil(heightOf(rows) * unit)

  useEffect(() => { if (units) onWide?.(units) }, [units, onWide])

  const [layer] = useState(() => new InkLayer())
  useLayoutEffect(() => () => layer.free(), [layer])
  const draw = useCallback(() => { if (canvas.current && unit) layer.show(canvas.current, pad, { px, height, ratio, unit, theme }) }, [layer, pad, unit, px, height, ratio, theme])
  useLayoutEffect(draw, [draw, strokes])

  // While it's being drawn, only what's new goes on. Not passive: a touch here must not scroll, zoom or select.
  useEffect(() => {
    const c = canvas.current
    if (!c || !unit || still) return
    const place = (x: number, y: number) => { const r = c.getBoundingClientRect(); return placeOn(x - r.left, y - r.top, unit) }
    // Turned in the middle of a line, it goes on from there.
    let ctx = pad.live ? begin(c, unit, ratio) : null, drawn = pad.live?.dabs.length ?? 0
    const more = () => { const d = pad.live?.dabs; if (!d || !ctx) return; lay(ctx, d, unit, drawn, false); drawn = d.length }
    const down = (e: PointerEvent) => {
      const had = pad.pen
      if (!pad.down(e as PenEvent, place)) return
      if (e.pointerType === 'pen' && !had) onPen?.()
      e.preventDefault()
      // Held to the paper, so a line that runs off the edge ends there and not under a button. A pointer that has gone already can't be held.
      try { c.setPointerCapture(e.pointerId) } catch { /* it draws all the same */ }
      ctx = begin(c, unit, ratio); drawn = 0; more()
    }
    const move = (e: PointerEvent) => { if (pad.move(e as PenEvent, place)) more() }
    const up = (e: PointerEvent) => { pad.up(e as PenEvent, place) }
    const gone = (e: PointerEvent) => { pad.cancel(e) }
    const stop = (e: Event) => { if (e.cancelable) e.preventDefault() }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up)
    // After "up" the capture is let go as well, and by then there's no line to end.
    c.addEventListener('pointercancel', gone); c.addEventListener('lostpointercapture', gone)
    // Safari's magnifier, its double-tap zoom and Scribble all start from the touch and not from the pointer.
    for (const t of ['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dragstart']) c.addEventListener(t, stop, { passive: false })
    return () => {
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up)
      c.removeEventListener('pointercancel', gone); c.removeEventListener('lostpointercapture', gone)
      for (const t of ['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dragstart']) c.removeEventListener(t, stop)
    }
  }, [pad, unit, ratio, still, onPen])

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
    const ctx = begin(c, unit, ratio)
    if (ctx) for (const s of strokes) lay(ctx, s, unit)
  }, [strokes, unit, across, height, ratio, theme])
  return (
    <div className="hw-paper still" ref={box} role="img" aria-label={name} style={{ height: height || undefined }}>
      {unit > 0 && <svg aria-hidden="true" width={across} height={height} viewBox={`0 ${-ABOVE} ${wide} ${heightOf(rows)}`}><Lines rows={rows} wide={wide} /></svg>}
      <canvas ref={canvas} aria-hidden="true" style={{ width: across, height }} />
    </div>
  )
}
