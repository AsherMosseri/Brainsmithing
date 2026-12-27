// The device's voice for a page that's heard (app/speech.ts does the talking).

import { useCallback, useEffect, useRef, useState } from 'react'
import { currentVoice, onVoices, speaker, type Tongue } from '../../app/speech.ts'

/** What the voice's own speed is, and Slower's. */
export const USUAL = 1, SLOWER = 0.7
/** Some browsers list their voices only a moment after the page loads. */
const WAIT_MS = 1500

/** Whether there's a voice in the language on this device. `look` asks again, as after one has been added. */
export function useVoice(tongue: Tongue): { there: boolean | null; name: string; look: () => boolean } {
  const [voice, setVoice] = useState(() => currentVoice(tongue)?.name ?? null), [waited, setWaited] = useState(false)
  const look = () => { const now = currentVoice(tongue)?.name ?? null; setVoice(now); return now !== null }
  useEffect(() => {
    const again = () => setVoice(currentVoice(tongue)?.name ?? null)
    again()
    const gone = onVoices(again), late = setTimeout(() => { again(); setWaited(true) }, WAIT_MS)
    return () => { gone(); clearTimeout(late) }
  }, [tongue])
  return { there: voice !== null ? true : waited ? false : null, name: voice ?? '', look }
}

export interface Player { play: (say: readonly string[], rate?: number) => void; hush: () => void; failed: boolean; clear: () => void }
/** Says things when asked, and stops when what asked goes away or the page is hidden. `failed` is a voice that made no sound. */
export function usePlayer(tongue: Tongue): Player {
  const [failed, setFailed] = useState(false), [voiced] = useState(() => speaker(tongue)), live = useRef(true), clear = useCallback(() => setFailed(false), [setFailed])
  useEffect(() => {
    live.current = true
    const hidden = () => { if (document.visibilityState === 'hidden') voiced.hush() }
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', voiced.hush)
    return () => { live.current = false; voiced.hush(); document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', voiced.hush) }
  }, [voiced])
  return {
    // A curly apostrophe is a straight one to a voice.
    play: (say, rate = USUAL) => { setFailed(false); voiced.hear(say.map((x) => x.replaceAll('’', "'")), () => { if (live.current) setFailed(true) }, rate) },
    hush: voiced.hush, failed, clear,
  }
}
