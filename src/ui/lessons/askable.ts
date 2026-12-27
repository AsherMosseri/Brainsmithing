// The subjects "Go over a few" can ask on this device: all of them, but the two
// by ear only where there's a voice to hear.

import { useMemo, useSyncExternalStore } from 'react'
import { currentVoice, onVoices, type Tongue } from '../../app/speech.ts'
import { EARS } from '../../gen/listening/listening.ts'
import { PAGES, type LessonPage } from './next.ts'

const TONGUE: Readonly<Record<(typeof EARS)[number]['screen'], Tongue>> = { 'spanish-by-ear': 'es', 'italian-by-ear': 'it' }
export const HEARD: readonly LessonPage['screen'][] = EARS.map((x) => x.screen)
const silent = () => EARS.filter((x) => !currentVoice(TONGUE[x.screen])).map((x) => x.screen).join()

export function useAskable(): readonly LessonPage[] {
  const not = useSyncExternalStore(onVoices, silent)
  return useMemo(() => PAGES.filter((p) => !not.split(',').includes(p.screen)), [not])
}
