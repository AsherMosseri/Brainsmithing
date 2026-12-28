// The second half of a double tap. It lands on whatever has come up in the same
// place, which it wasn't meant for.

/** Two taps closer together than this are one. */
export const TWICE_MS = 300
/** A slower double click still says that it's one (`detail`), for as long as a system can be set to wait. */
const SLOWEST_MS = 1000

/** Whether a tap at `now` is the second half of the one at `last`. Times are performance.now()'s. */
export const isSecondHalf = (last: number | null, now: number, detail = 1): boolean =>
  last !== null && (now - last < TWICE_MS || (detail > 1 && now - last < SLOWEST_MS))

/**
 * Drops a press that's the second half of the tap that changed the screen at
 * `last`. It's for the press as well as the click, since the press alone would
 * take the focus off what has just come up. A key's click counts no taps
 * (`detail` is 0), and is never dropped.
 */
export function dropSecondHalf(last: number | null, e: { detail: number; preventDefault: () => void; stopPropagation: () => void }, now: number = performance.now()): void {
  if (e.detail > 0 && isSecondHalf(last, now, e.detail)) { e.preventDefault(); e.stopPropagation() }
}

/** Where and when a tap did something. */
export interface Tap { at: number; x: number; y: number }
/** Two taps further apart than this, in px, are for two different things. */
const APART = 40
/** The same, for a tap that made what's under it move away: only a press in that same place is its second half, and one on anything else counts, however soon. */
export function dropSamePlace(last: Tap | null, e: Parameters<typeof dropSecondHalf>[1] & { clientX: number; clientY: number }, now: number = performance.now()): void {
  if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < APART) dropSecondHalf(last.at, e, now)
}

/** Runs one thing at a time: a tap while it's still going, or right after it worked, is dropped. `what` says whether it worked. */
export function oneAtATime(clock: () => number = () => performance.now()): (what: () => Promise<boolean>) => Promise<void> {
  let busy = false, worked: number | null = null
  return async (what) => {
    if (busy || isSecondHalf(worked, clock())) return
    busy = true
    try { if (await what()) worked = clock() } finally { busy = false }
  }
}
