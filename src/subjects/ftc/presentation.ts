// The judging presentation (skill J4): up to 5 minutes the team presents
// without interruption at the start of the interview (rules A205, A207). The
// practice timer counts up and chimes at a minute left, 30 seconds left and
// time.

export const LIMIT_S = 300

/** Seconds into the run, and what each chime says. */
export const CHIMES: readonly { at: number; say: string; last?: boolean }[] = [
  { at: 240, say: 'One minute left.' },
  { at: 270, say: '30 seconds left.' },
  { at: 300, say: 'That’s 5 minutes.', last: true },
]

/** m:ss, from milliseconds (whole seconds, rounded down). */
export function clock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Under the clock while it runs. */
export function leftText(ms: number): string {
  const s = Math.floor(ms / 1000)
  return s < LIMIT_S ? `${clock((LIMIT_S - s) * 1000)} left` : `Over by ${clock((s - LIMIT_S) * 1000)}`
}

/** After a run. */
export function runText(ms: number): string {
  const s = Math.floor(ms / 1000)
  if (s <= LIMIT_S) return `${clock(ms)}, inside the 5 minutes.`
  const over = s - LIMIT_S
  return `${clock(ms)}: ${over < 60 ? `${over} second${over === 1 ? '' : 's'}` : clock(over * 1000)} over the 5 minutes.`
}

/** The chimes passed since the last check: `done` is how many have sounded. */
export function chimesDue(ms: number, done: number): number {
  let n = done
  while (n < CHIMES.length && ms >= CHIMES[n].at * 1000) n++
  return n
}
