// A double tap on a screen of "Say it": only its first half counts.

import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import { dropSecondHalf } from '../tap.ts'

/** For a whole screen: once `on` changes, and as it first comes up, the second half of the tap that did it lands on nothing here. */
export function useDropsSecond(on: string): { onMouseDownCapture: (e: MouseEvent) => void; onClickCapture: (e: MouseEvent) => void } {
  const since = useRef<number | null>(null), drop = (e: MouseEvent) => dropSecondHalf(since.current, e)
  useLayoutEffect(() => { since.current = performance.now() }, [on])
  return { onMouseDownCapture: drop, onClickCapture: drop }
}
