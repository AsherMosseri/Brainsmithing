// The scratch pad: paper to work a problem out on, never graded and never read.
// Nothing here looks at what's drawn, and nothing keeps it (desk.ts). The rules
// for who draws are app/ink.ts's, and the canvas is Handwriting's (ui/pen).

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react'
import { isTextEntry } from '../../app/shortcuts.ts'
import { clearOfPad } from '../dock.ts'
import { useInk, useScreen } from '../pen/useInk.ts'
import { heightFor, MOST, Page, placeOn, reachFor, SQUARE, startFor, unitFor } from './paper.ts'
import { desk } from './Scratch.tsx'
import './scratch.css'

export interface PadProps {
  of: string
  /** A keypad is on the screen too. */
  keys: boolean
  /** The question can be gone back to, and its paper with it. */
  stays?: boolean
  /** It was opened just now, and wasn't open already when the question came up. */
  byHand: boolean
  onClose: (e: MouseEvent) => void
}
const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault()
/** Drawing puts a phone's keyboard away. A key typed after that still finds its box. */
const putKeysAway = () => { if (isTextEntry(document.activeElement)) (document.activeElement as HTMLElement).blur() }
const sawPen = () => desk.set({ pen: true })

export default function Pad({ of, keys, stays = false, byHand, onClose }: PadProps) {
  const { plain, pen, finger } = useSyncExternalStore(desk.subscribe, desk.read, desk.read)
  const [page] = useState(() => desk.page(of, () => new Page({ pen, finger })).met({ pen, finger })), { pad } = page
  const [rooms, setRooms] = useState(page.rooms), [erasing, setErasing] = useState(false), [said, setSaid] = useState('')
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), end = useRef<HTMLDivElement>(null)
  const { px, ratio, theme } = useScreen(box)
  // Looked up when the paper's width changes, not as a phone's address bar comes and goes.
  // oxlint-disable-next-line react/exhaustive-deps
  const start = useMemo(() => (px ? startFor(window.innerHeight, { wide: matchMedia('(min-width: 900px)').matches, keys }) : 0), [px, keys])
  const unit = px ? unitFor(px, page.wide) : 0, height = unit ? heightFor(start, rooms, unit, page.tall, page.had) : 0
  const strokes = useInk(canvas, pad, { px, height, ratio, unit, theme }, { place: placeOn, scrolls: true, onPen: sawPen, onDown: putKeysAway }), any = strokes.length > 0

  // As big as it was when it was drawn on, so that a window that gets smaller cuts nothing off. That's how big it is now, so nothing moves.
  useLayoutEffect(() => { page.drawn(px, height, unit) }, [strokes]) // oxlint-disable-line react/exhaustive-deps -- when something's drawn, and not when the window changes
  useEffect(() => { if (unit) pad.setEraser(erasing ? reachFor(matchMedia('(pointer: coarse)').matches) / unit : 0) }, [pad, erasing, unit])
  // Gone in the middle of a line, by a key or a turned tablet: the line ends there, or the next one could never begin.
  useEffect(() => () => pad.letGo(performance.now()), [pad])

  // Opened, or made longer, the paper comes into view. Never by itself.
  const show = useRef<'paper' | 'end' | null>(byHand ? 'paper' : null)
  useEffect(() => {
    if (!height || !show.current) return
    const el = (show.current === 'paper' ? box : end).current
    el?.scrollIntoView({ block: 'nearest' })
    // Algebra's keys can be taller than the page's own scroll-padding allows for.
    clearOfPad(el)
    show.current = null
  }, [height])
  const more = () => { if (!page.longer()) return; show.current = 'end'; setRooms(page.rooms); setSaid('The paper is longer.') }
  const undo = useCallback(() => { if (!pad.canUndo) return; pad.undo(); setSaid('Undone.') }, [pad])
  const clear = useCallback(() => { if (!pad.strokes.length) return; pad.clear(); setErasing(false); setSaid('Cleared. Undo brings it back.') }, [pad])

  return (
    <section id="scratch" className="scratch" aria-label="Scratch pad" aria-describedby="scratch-note">
      <div className="scratch-tools" onMouseDown={keepFocus}>
        <button type="button" className="secondary" aria-disabled={!pad.canUndo || undefined} onClick={undo}>Undo</button>
        <button type="button" className="secondary" aria-pressed={erasing} onClick={() => setErasing(!erasing)}>Erase</button>
        <button type="button" className="secondary" aria-disabled={!any || undefined} onClick={clear}>Clear</button>
        <button type="button" className="secondary" aria-pressed={!plain} onClick={() => desk.set({ plain: !plain })}>Grid</button>
        {pen && <button type="button" className="secondary" aria-pressed={finger} onClick={() => { pad.setFinger(!finger); desk.set({ finger: !finger }) }}>Draw with a finger</button>}
      </div>
      <p role="status" className="visually-hidden">{said}</p>
      <div ref={box} role="img" aria-label={`${any ? 'Scratch paper, with your work on it' : 'Scratch paper, clean'}. Drawing here needs a pen, a finger or a mouse.`}
        className={`scratch-paper${plain ? '' : ' grid'}${erasing ? ' erasing' : ''}${pen && !finger ? ' pen' : ''}`} style={{ height: height || undefined, backgroundSize: `${SQUARE * unit}px ${SQUARE * unit}px` }}>
        <canvas ref={canvas} aria-hidden="true" style={{ width: px, height }} />
      </div>
      <div ref={end} className="scratch-tools" onMouseDown={keepFocus}>
        <button type="button" className="secondary" aria-disabled={rooms >= MOST || undefined} onClick={more}>More room</button>
        <button type="button" className="secondary" onClick={onClose}>Close the pad</button>
      </div>
      <p id="scratch-note" className="scratch-note">Only for you. It isn’t graded or read, {stays ? 'and it stays with this question until the set is done or the app is closed' : 'and it’s gone when you go on'}.</p>
    </section>
  )
}
