// The second half of a double tap. It lands on whatever has come up in the same
// place, which it wasn't meant for.

/** Two taps closer together than this are one. */
export const TWICE_MS = 300
/** A slower double click still says that it's one (`detail`), for as long as a system can be set to wait. */
const SLOWEST_MS = 1000

/** Whether a tap at `now` is the second half of the one at `last`. Times are performance.now()'s. */
export const isSecondHalf = (last: number | null, now: number, detail = 1): boolean =>
  last !== null && (now - last < TWICE_MS || (detail > 1 && now - last < SLOWEST_MS))

/** Runs one thing at a time: a tap while it's still going, or right after it worked, is dropped. `what` says whether it worked. */
export function oneAtATime(clock: () => number = () => performance.now()): (what: () => Promise<boolean>) => Promise<void> {
  let busy = false, worked: number | null = null
  return async (what) => {
    if (busy || isSecondHalf(worked, clock())) return
    busy = true
    try { if (await what()) worked = clock() } finally { busy = false }
  }
}
