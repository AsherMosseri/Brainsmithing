// The scratch pad's button, and its place on a question's screen. The paper and
// the ink (Pad.tsx) are a file of their own, fetched the first time it's opened
// and kept for offline use with the rest of the app.

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from 'react'
import { isTextEntry } from '../../app/shortcuts.ts'
import { storage } from '../play/keys.ts'
import { Desk } from './desk.ts'
import type { PadProps } from './Pad.tsx'

export const desk = new Desk(storage)

let Pad: ComponentType<PadProps> | null = null
const load = async () => { Pad = (await import('./Pad.tsx')).default }

export interface Scratch {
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
 * question has no use for one. `keys` says that a keypad is on the screen too.
 */
export function useScratch(of: string, { offered, keys }: { offered: boolean; keys: boolean }): Scratch | null {
  const { open } = useSyncExternalStore(desk.subscribe, desk.read, desk.read), on = offered && open
  const [byHand, setByHand] = useState(false), [failed, setFailed] = useState(false), [, setLoaded] = useState(Pad !== null)
  const button = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => { desk.turnTo(of) }, [of])
  useEffect(() => {
    if (!on || Pad || failed) return
    let live = true
    load().then(() => { if (live) setLoaded(true) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [on, failed])
  if (!offered) return null

  const toggle = () => {
    // The paper needs the room that a phone's keyboard takes. A key typed later still finds its box.
    const at = document.activeElement
    if (!open && isTextEntry(at)) (at as HTMLElement).blur()
    setFailed(false); setByHand(!open); desk.set({ open: !open })
  }
  // Closed from its own button, which goes with it: whoever goes by the keyboard is back at the one that opens it.
  const close = () => { const inside = document.getElementById('scratch')?.contains(document.activeElement); toggle(); if (inside) button.current?.focus({ preventScroll: true }) }
  return {
    open: on,
    done: () => desk.clear(),
    tool: (
      <>
        {/* A press keeps the focus where it was, so that Enter still checks and not this. */}
        <button ref={button} type="button" className="scratch-on" aria-expanded={on} aria-controls={on ? 'scratch' : undefined} aria-describedby="scratch-what" onMouseDown={(e) => e.preventDefault()} onClick={toggle}>Scratch pad</button>
        <span id="scratch-what" hidden>Optional. Paper to work it out on. It isn’t graded or read.</span>
      </>
    ),
    paper: !on ? null : Pad ? <Pad key={of} of={of} keys={keys} byHand={byHand} onClose={close} /> : (
      <section id="scratch" className="scratch" aria-label="Scratch pad" aria-busy={!failed}>
        {failed && (
          <div role="status">
            <p className="note">The scratch pad didn’t load. Check the connection, then try again. After the first time, it works without one.</p>
            <button type="button" className="secondary" onClick={() => setFailed(false)}>Try again</button>
          </div>
        )}
      </section>
    ),
  }
}
