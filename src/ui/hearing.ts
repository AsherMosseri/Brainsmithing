// Speech for a spelling question on screen (app/speech.ts does the talking).

import { useCallback, useEffect, useRef, useState } from 'react'
import { currentVoice, onVoices, say, stop } from '../app/speech.ts'
import type { SpellAnswer } from '../gen/mental/types.ts'

/** "I can’t listen now" holds until it's undone, or the app is opened again. */
let quiet = false

export interface Hearing {
  /** There's a voice to hear: it hasn't failed, and listening hasn't been put off. */
  can: boolean
  /** Put off by its learner, though there is a voice. */
  off: boolean
  hear: () => void
  setOff: (off: boolean) => void
}

/** Speech for one question. It stops when the question goes, once it's answered (`done`), and when the page is hidden. */
export function useHearing(a: SpellAnswer | null, done: boolean): Hearing {
  const [voice, setVoice] = useState(() => currentVoice() !== null)
  const [off, set] = useState(quiet)
  const [failed, setFailed] = useState(false)
  const live = useRef(true)
  const spell = a !== null
  useEffect(() => {
    if (!spell) return
    live.current = true
    const look = () => setVoice(currentVoice() !== null)
    look()
    const gone = onVoices(look)
    const hidden = () => { if (document.visibilityState === 'hidden') stop() }
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', stop)
    return () => { live.current = false; stop(); gone(); document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', stop) }
  }, [spell])
  useEffect(() => { if (spell && done) stop() }, [spell, done])
  const can = voice && !off && !failed
  const hear = useCallback(() => {
    if (!a || done || !can) return
    say([a.text, a.say, a.text], (how) => {
      if (live.current && how === 'failed') setFailed(true)
    })
  }, [a, done, can])
  const setOff = useCallback((x: boolean) => { quiet = x; stop(); set(x) }, [])
  return { can, off: off && voice && !failed, hear, setOff }
}
