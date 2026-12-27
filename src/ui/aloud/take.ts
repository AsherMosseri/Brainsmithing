// A recorder on the screen: what it's doing, for how long, and the line that moves with a voice.

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Recorder, RecState } from '../../app/recorder.ts'
import { reach } from './words.ts'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** What the recorder's doing, how long the take has been going, and the line that moves with a voice. */
export function useTake(rec: Recorder): { state: RecState; ms: number; line: React.RefObject<HTMLSpanElement | null> } {
  const state = useSyncExternalStore(rec.subscribe, rec.read)
  const [time, setTime] = useState({ of: 0, ms: 0 }), line = useRef<HTMLSpanElement>(null), on = state.at === 'recording', since = on ? state.since : 0
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setTime({ of: since, ms: rec.elapsed() }), 250)
    let frame = 0
    // With reduced motion asked for, the line stays as it is, and the words beside it say that it hears you.
    const draw = () => { if (line.current) line.current.style.transform = `scaleX(${reach(rec.level)})`; frame = requestAnimationFrame(draw) }
    if (!still()) draw()
    return () => { clearInterval(id); cancelAnimationFrame(frame) }
  }, [on, since, rec])
  return { state, ms: time.of === since ? time.ms : 0, line }
}
