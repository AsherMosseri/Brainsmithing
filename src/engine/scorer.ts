// Inside a block, items are ranked with Pelánek's scorer:
//   10 * S_prob + 120 * S_time + 10 * S_count
// (weights from the adaptive-practice research; the S_* forms below are
// Pelánek's published ones, written from the research digest).

export interface Candidate {
  /** Predicted success probability. */
  p: number
  /** Seconds since this item (or skill) was last attempted; null if never. */
  sinceS: number | null
  /** Attempts so far. */
  n: number
}

export function sProb(p: number, pt: number): number {
  return p <= pt ? p / pt : (1 - p) / (1 - pt)
}

export const sTime = (sinceS: number | null) => (sinceS === null ? 0 : -1 / Math.max(sinceS, 1))
export const sCount = (n: number) => 1 / Math.sqrt(1 + n)

export function score(c: Candidate, pt: number): number {
  return 10 * sProb(c.p, pt) + 120 * sTime(c.sinceS) + 10 * sCount(c.n)
}

/** Index of the best candidate (first wins ties). */
export function best(cands: readonly Candidate[], pt: number): number {
  let bi = -1, bs = -Infinity
  cands.forEach((c, i) => {
    const s = score(c, pt)
    if (s > bs) { bs = s; bi = i }
  })
  return bi
}
