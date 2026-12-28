// Where the rules for the pen (app/ink.ts) meet a canvas on a page. Handwriting's
// paper and the scratch pad's both draw through here.

import { useCallback, useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react'
import type { InkPad, InkStroke, PenEvent } from '../../app/ink.ts'
import { begin, InkLayer, lay, type Stand } from './layer.ts'

/** How wide a box is, how sharp its screen, and a number that changes when the colors do. */
export function useScreen(box: RefObject<HTMLDivElement | null>) {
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
    // The app turns dark by itself at bedtime, in the middle of a page.
    const turned = new MutationObserver(on)
    turned.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    return () => { dark.removeEventListener('change', on); turned.disconnect() }
  }, [])
  return { px, ratio, theme }
}

const TOUCHES = ['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dragstart']
/** What's known of the fingers in a touch. Safari says which one is its Pencil. */
const fingers = (e: Event) => ('changedTouches' in e ? [...(e as TouchEvent).changedTouches].map((t) => ({ stylus: (t as Touch & { touchType?: string }).touchType === 'stylus', radius: Math.max(t.radiusX || 0, t.radiusY || 0) })) : [])

/** Draws what's on the pad onto the canvas, and takes what's drawn there. What's on the pad comes back, and with it a new drawing of the page whenever that changes. */
export function useInk(canvas: RefObject<HTMLCanvasElement | null>, pad: InkPad, { px, height, ratio, unit, theme, above = 0 }: Stand, { place: placeOn, still = false, scrolls = false, onPen, onDown }: {
  /** Where a press is, in units, `x` and `y` being px from the canvas's top left. */
  place: (x: number, y: number, unit: number) => { x: number; y: number }
  /** Nothing more is drawn: it's being looked at. */
  still?: boolean
  /** Once a pen draws, a finger on the paper scrolls the page. */
  scrolls?: boolean
  onPen?: () => void
  /** Something is about to be drawn. */
  onDown?: () => void
}): readonly InkStroke[] {
  const strokes = useSyncExternalStore(pad.subscribe, pad.read, pad.read)
  const [layer] = useState(() => new InkLayer())
  // Both canvases give their memory back at once, since each question has its own, and a long one is some 20 MB on an iPad.
  useLayoutEffect(() => { const c = canvas.current; return () => { layer.free(); if (c) { c.width = 0; c.height = 0 } } }, [canvas, layer])
  const draw = useCallback(() => { if (canvas.current && unit) layer.show(canvas.current, pad, { px, height, ratio, unit, theme, above }) }, [canvas, layer, pad, unit, px, height, ratio, theme, above])
  useLayoutEffect(draw, [draw, strokes])

  // While it's being drawn, only what's new goes on. Not passive: a touch here must not scroll, zoom or select.
  useEffect(() => {
    const c = canvas.current
    if (!c || !unit || still) return
    const place = (x: number, y: number) => { const r = c.getBoundingClientRect(); return placeOn(x - r.left, y - r.top, unit) }
    // Turned in the middle of a line, it goes on from there.
    let ctx = pad.live ? begin(c, unit, ratio, above) : null, drawn = pad.live?.dabs.length ?? 0
    const more = () => { const d = pad.live?.dabs; if (!d || !ctx) return; lay(ctx, d, unit, drawn, false); drawn = d.length }
    const down = (e: PointerEvent) => {
      const had = pad.pen, cut = pad.live
      if (!pad.down(e as PenEvent, place)) return
      if (e.pointerType === 'pen' && !had) onPen?.()
      onDown?.()
      // A pen that takes over from a hand: what the hand had begun goes.
      if (cut) draw()
      e.preventDefault()
      // Held to the paper, so a line that runs off the edge ends there and not under a button. A pointer that has gone already can't be held.
      try { c.setPointerCapture(e.pointerId) } catch { /* it draws all the same */ }
      ctx = begin(c, unit, ratio, above); drawn = 0; more()
    }
    const move = (e: PointerEvent) => { if (pad.move(e as PenEvent, place)) more() }
    const up = (e: PointerEvent) => { pad.up(e as PenEvent, place) }
    const gone = (e: PointerEvent) => { if (pad.cancel(e)) draw() } // A finger's line that's dropped isn't one of the strokes, so nothing else would wipe it off.
    const stop = (e: Event) => { if (e.cancelable && !(scrolls && pad.scrolls(fingers(e), e.timeStamp))) e.preventDefault() }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up)
    // After "up" the capture is let go as well, and by then there's no line to end.
    c.addEventListener('pointercancel', gone); c.addEventListener('lostpointercapture', gone)
    // Safari's magnifier, its double-tap zoom and Scribble all start from the touch and not from the pointer.
    for (const t of TOUCHES) c.addEventListener(t, stop, { passive: false })
    return () => {
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up)
      c.removeEventListener('pointercancel', gone); c.removeEventListener('lostpointercapture', gone)
      for (const t of TOUCHES) c.removeEventListener(t, stop)
    }
  }, [canvas, pad, draw, placeOn, unit, ratio, above, still, scrolls, onPen, onDown])
  return strokes
}
