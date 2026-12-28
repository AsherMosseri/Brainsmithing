// The scratch pad's button, and its place on a question's screen. The paper and
// the ink (Pad.tsx) are a file of their own, fetched the first time it's opened
// and kept for offline use with the rest of the app.

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type MouseEvent as Press, type ReactNode } from 'react'
import { isTextEntry } from '../../app/shortcuts.ts'
import { storage } from '../play/keys.ts'
import { dropSamePlace, type Tap } from '../tap.ts'
import { Desk } from './desk.ts'
import type { PadProps } from './Pad.tsx'

export const desk = new Desk(storage)

let Pad: ComponentType<PadProps> | null = null
const load = async () => { Pad = (await import('./Pad.tsx')).default }

export interface Scratch {
  /** The paper is on the screen, and the rest makes room for it. */
  open: boolean
  /** For the screen's head: it stays in one place, and takes no room from the question. */
  tool: ReactNode
  /** Under the question on a phone, beside it on a wide screen. Null while it's closed. */
  paper: ReactNode
  /** The question has been answered and gone on from: what was drawn goes. */
  done: () => void
}

/**
 * The pad for one question, `of` being that question's own name. Null where the
 * question has no use for one. `keys` says that a keypad is on the screen too, and
 * `set` names what it's one of, where the others can be gone back to.
 */
export function useScratch(of: string, { offered, keys, set }: { offered: boolean; keys: boolean; set?: string }): Scratch | null {
  const { open } = useSyncExternalStore(desk.subscribe, desk.read, desk.read), on = offered && open
  const [byHand, setByHand] = useState(false), [failed, setFailed] = useState(false), [, setLoaded] = useState(Pad !== null)
  const button = useRef<HTMLButtonElement>(null)
  // A question that has no pad leaves the page alone: a paused problem can still be gone back to.
  useLayoutEffect(() => { if (offered) desk.turnTo(of, set) }, [of, offered, set])
  // Opening or closing moves everything under the finger, so the second half of a double tap would shut the pad again, or land on a key or on Next.
  const turned = useRef<Tap | null>(null)
  useEffect(() => {
    if (!offered) return
    const drop = (e: MouseEvent) => dropSamePlace(turned.current, e)
    window.addEventListener('mousedown', drop, true); window.addEventListener('click', drop, true)
    return () => { window.removeEventListener('mousedown', drop, true); window.removeEventListener('click', drop, true) }
  }, [offered])
  useEffect(() => {
    if (!on || Pad || failed) return
    let live = true
    load().then(() => { if (live) setLoaded(true) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [on, failed])
  if (!offered) return null

  const toggle = (e: Press) => {
    turned.current = { at: performance.now(), x: e.clientX, y: e.clientY }
    // The paper needs the room that a phone's keyboard takes. A key typed later still finds its box.
    const at = document.activeElement
    if (!open && isTextEntry(at)) (at as HTMLElement).blur()
    setFailed(false); setByHand(!open); desk.set({ open: !open })
  }
  // Closed from its own button, which goes with it: whoever goes by the keyboard is back at the one that opens it.
  const close = (e: Press) => { const inside = document.getElementById('scratch')?.contains(document.activeElement); toggle(e); if (inside) button.current?.focus({ preventScroll: true }) }
  const Paper = on ? Pad : null, ready = Paper !== null
  return {
    open: ready,
    done: () => desk.clear(),
    tool: (
      <>
        {/* A press keeps the focus where it was, so that Enter still checks and not this. */}
        <button ref={button} type="button" className="scratch-on" aria-expanded={on} aria-controls={ready || (on && failed) ? 'scratch' : undefined} aria-describedby="scratch-what" onMouseDown={(e) => e.preventDefault()} onClick={toggle}>Scratch pad</button>
        <span id="scratch-what" hidden>Optional. Paper to work it out on. It isn’t graded or read.</span>
      </>
    ),
    // While its file comes there's nothing to lay out yet, and its styles come with it.
    paper: Paper ? <Paper key={of} of={of} keys={keys} stays={set !== undefined} byHand={byHand} onClose={close} /> : on && failed ? (
      <section id="scratch" className="scratch-failed" aria-label="Scratch pad">
        <p role="alert" className="note">The scratch pad didn’t load. Check your connection, then try again.</p>
        <button type="button" className="secondary" onClick={() => setFailed(false)}>Try again</button>
      </section>
    ) : null,
  }
}
