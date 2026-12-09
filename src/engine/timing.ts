// Response time counts only for fluency skills, only when the page stayed
// visible and focused, 0.3-120 s, with no hint. It scales the Elo update and
// never changes an FSRS grade.

export interface Timed {
  ms: number
  /** The page stayed visible and focused the whole time. */
  visible: boolean
  hinted?: boolean
}

export const rtValid = (t: Timed) => t.visible && !t.hinted && t.ms >= 300 && t.ms <= 120_000

/** Median of the last 20 valid correct times (in ms), computed on log time. */
export function medianMs(validCorrectMs: readonly number[]): number | null {
  return logMedian(validCorrectMs.slice(-20))
}

/** Median on log time, the middle two averaged for an even count, over every value given. */
export function logMedian(ms: readonly number[]): number | null {
  const xs = ms.map(Math.log).sort((a, b) => a - b)
  if (xs.length === 0) return null
  const m = xs.length >> 1
  return Math.exp(xs.length % 2 ? xs[m] : (xs[m - 1] + xs[m]) / 2)
}

/** 1 up to 1.5x the median, sliding linearly to a floor of 0.6 at 4x. */
export function speedScore(ms: number, median: number | null): number {
  if (median === null || median <= 0) return 1
  const r = ms / median
  return r <= 1.5 ? 1 : Math.max(0.6, 1 - 0.16 * (r - 1.5))
}

/** The score fed to Elo: 0 for wrong, speed-scaled for valid correct fluency answers. */
export function eloScore(correct: boolean, fluency: boolean, t: Timed, median: number | null): number {
  if (!correct) return 0
  if (!fluency || !rtValid(t)) return 1
  return speedScore(t.ms, median)
}
