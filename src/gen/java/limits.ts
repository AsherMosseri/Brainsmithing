// How far a whole program may go. Apart from the reader, so the page can say so
// without fetching it.

/** In steps, in milliseconds, and in printed lines. */
export const MOST = { steps: 200_000_000, ms: 2000, lines: 400 } as const
/** Longer than any program here, and still read in a moment. */
export const LONGEST = 20_000
/** What's said when the time is up. */
export const tooLong = (ms: number): string => `Stopped after ${ms === 1000 ? '1 second' : `${ms / 1000} seconds`}. Is there a loop that never ends?`
