// The paper: lines and a model underneath, the ink on a canvas over them, and
// what's pointed out on top. The rules for who draws are in app/ink.ts; this
// file is where they meet a page. Only the paper takes touches for itself, so
// the page still scrolls everywhere else.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from 'react'
import { ribbon, type InkPad, type InkStroke, type PenEvent } from '../../app/ink.ts'
import type { Pt } from '../../gen/hand/curve.ts'
import { Lines } from './Model.tsx'
import { ABOVE, heightOf, placeOn, unitFor, type Size } from './paper.ts'
import { NO_POINTER } from './words.ts'

/** A pen line's width, in units, at the everyday size; thinner on big paper and thicker on small, as a real pen would be. */
const nib = (unit: number) => Math.min(13, Math.max(5.5, 2.5 / unit))

function lay(ctx: CanvasRenderingContext2D, s: InkStroke, unit: number, from = 0, over = true) {
  ctx.beginPath()
  for (const { corners: c, end: e } of ribbon(s, nib(unit), from, over)) {
    if (c.length) { ctx.moveTo(c[0][0], -c[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(c[i][0], -c[i][1]); ctx.closePath() }
    ctx.moveTo(e.x + e.r, -e.y); ctx.arc(e.x, -e.y, e.r, 0, Math.PI * 2)
  }
  // Every piece is filled by itself in effect: they lie over each other, and none cuts a hole in another.
  ctx.fill('nonzero')
}
function begin(c: HTMLCanvasElement, unit: number, ratio: number): CanvasRenderingContext2D | null {
  const ctx = c.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(unit * ratio, 0, 0, unit * ratio, 0, ABOVE * unit * ratio)
  ctx.fillStyle = getComputedStyle(c).color
  return ctx
}

/** Empty, and as many dots as the screen has there. */
function sheet(c: HTMLCanvasElement, px: number, height: number, ratio: number) {
  const w = Math.round(px * ratio), h = Math.round(height * ratio)
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return }
  const ctx = c.getContext('2d')
  if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h) }
}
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

export function Paper({ pad, rows, size, wide, onWide, onPen, name, under, over, still = false }: {
  pad: InkPad; rows: number; size: Size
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
  const unit = px ? unitFor(size, px, wide) : 0, units = unit ? px / unit : 0, height = Math.ceil(heightOf(rows) * unit)

  useEffect(() => { if (units) onWide?.(units) }, [units, onWide])

  const shown = useRef<{ of: readonly InkStroke[]; at: string }>({ of: [], at: '' })
  const draw = useCallback(() => {
    const c = canvas.current
    if (!c || !unit) return
    const was = shown.current, now = pad.strokes, at = `${px} ${height} ${ratio} ${unit} ${theme}`
    shown.current = { of: now, at }
    // One stroke more, and nothing else has changed: only that one goes on, however full the page is.
    if (at === was.at && now.length === was.of.length + 1 && now.at(-2) === was.of.at(-1) && !pad.live) { const ctx = begin(c, unit, ratio); if (ctx) lay(ctx, now.at(-1)!, unit); return }
    sheet(c, px, height, ratio)
    const ctx = begin(c, unit, ratio)
    if (!ctx) return
    for (const s of now) lay(ctx, s, unit)
    if (pad.live) lay(ctx, pad.live.dabs, unit)
  }, [pad, unit, px, height, ratio, theme])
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
    sheet(c, across, height, ratio)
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
