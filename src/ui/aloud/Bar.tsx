// The bar at the bottom while there's something to say: Record and Stop in one
// button, how long it's been, whether it hears you, and the way on without a
// recording. Out loud and "Say it" (ui/sayit) share it.

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Recorder, RecState } from '../../app/recorder.ts'
import { Hint } from '../SessHead.tsx'
import { clock, reach, troubleSays } from './words.ts'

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

/** After this long with nothing heard, it says so. */
const DEAF_MS = 5000
/** `enter`: whether Enter is this bar's, and not something else's on the page. */
export function TakeBar({ state, able, ms, line, homeScreen, enter = true, onPress, onSaid }: {
  state: RecState; able: boolean; ms: number; line?: React.Ref<HTMLSpanElement>; homeScreen: boolean; enter?: boolean; onPress: () => void; onSaid: () => void
}) {
  const on = state.at === 'recording', busy = state.at === 'asking' || state.at === 'stopping', deaf = on && state.heard === false && ms >= DEAF_MS
  return (
    <div className="actionbar">
      {state.at === 'trouble' && able && <p role="alert" className="note">{troubleSays(state.what, homeScreen)}</p>}
      {/* In the page from the start, so what changes in it is read out. The time isn't: it would talk over the talk. */}
      <p role="status" className={state.at === 'asking' || deaf ? 'al-says' : 'visually-hidden'}>{state.at === 'asking' ? 'Waiting for the microphone.' : deaf ? 'Nothing heard yet. Is the microphone covered, or muted?' : on ? 'Recording.' : ''}</p>
      {on && (
        <div className="al-live">
          <p className="al-time" role="timer" aria-live="off">{clock(ms)}</p>
          <div className="al-hears" aria-hidden="true">
            {state.heard !== null && <><span className="al-line"><span ref={line} /></span><span>{state.heard ? 'It hears you' : 'Listening'}</span></>}
          </div>
        </div>
      )}
      {able && <button type="button" className="primary" aria-disabled={busy || undefined} onClick={() => { if (!busy) onPress() }}>{on ? 'Stop' : state.at === 'asking' ? 'Waiting' : state.at === 'stopping' ? 'Stopping' : 'Record'}{enter && <Hint k="Enter" />}</button>}
      {!on && !busy && <button type="button" className={able ? 'secondary' : 'primary'} onClick={onSaid}>{able ? 'I’ve said it, no recording' : 'I’ve said it'}{!able && enter && <Hint k="Enter" />}</button>}
    </div>
  )
}
