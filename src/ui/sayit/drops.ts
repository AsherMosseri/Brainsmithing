// A double tap on a screen of "Say it": only its first half counts.

import { useLayoutEffect } from 'react'
import { dropSecondHalf } from '../tap.ts'

/**
 * For a whole screen: once `on` changes, and as it first comes up, the second
 * half of the tap that did it lands on nothing. It's heard on the window,
 * since a wide window has room beside the column where that half can land,
 * and a press there would take the focus off what has just come up.
 */
export function useDropsSecond(on: string): void {
  useLayoutEffect(() => {
    const since = performance.now(), drop = (e: MouseEvent) => dropSecondHalf(since, e)
    window.addEventListener('mousedown', drop, true)
    window.addEventListener('click', drop, true)
    return () => { window.removeEventListener('mousedown', drop, true); window.removeEventListener('click', drop, true) }
  }, [on])
}
