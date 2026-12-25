// The part of the screen a phone's keyboard leaves free. iOS draws its keyboard
// over the page and scrolls to keep the cursor in view, which pushes whatever is
// at the bottom out of sight. So the editor is held to the visible part, and its
// text scrolls inside it: the last line and the button stay above the keyboard.

import { useLayoutEffect, useState, type RefObject } from 'react'

/** Under this much height only what's needed to write stays; under the second (a phone on its side), less still. */
const TIGHT = 460, TINY = 240
/** What a screen of this height leaves out, as a class name. */
export const roomFor = (height: number): '' | ' tight' | ' tight tiny' => (height < TINY ? ' tight tiny' : height < TIGHT ? ' tight' : '')

/** Keeps `--room` and `--room-top` on the element in step with what's visible, and says how much there is. */
export function useRoom(el: RefObject<HTMLElement | null>): ReturnType<typeof roomFor> {
  const [room, setRoom] = useState<ReturnType<typeof roomFor>>('')
  useLayoutEffect(() => {
    const vv = window.visualViewport
    const fit = () => {
      // Zoomed in, the visible part is what the writer chose to look at: leave the page its full height.
      const zoomed = vv !== null && vv.scale > 1.05, height = vv && !zoomed ? vv.height : window.innerHeight
      el.current?.style.setProperty('--room', `${Math.round(height)}px`)
      el.current?.style.setProperty('--room-top', `${vv && !zoomed ? Math.round(vv.offsetTop) : 0}px`)
      setRoom(roomFor(height))
    }
    fit()
    vv?.addEventListener('resize', fit)
    vv?.addEventListener('scroll', fit)
    window.addEventListener('resize', fit)
    return () => { vv?.removeEventListener('resize', fit); vv?.removeEventListener('scroll', fit); window.removeEventListener('resize', fit) }
  }, [el])
  return room
}
