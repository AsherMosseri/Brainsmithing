// Success targets per block kind, nudged by recent accuracy and the
// Harder / Same / Easier buttons, plus the frustration guard.

export const P_TARGET = {
  practice: 0.8,
  review: 0.9,
  warmup: 0.9,
  mentalSpeed: 0.85,
  puzzle: 0.7,
  placement: 0.6,
} as const
export type BlockKind = keyof typeof P_TARGET

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const round2 = (x: number) => Math.round(x * 100) / 100

/** After each block: last 10 scored answers in the subject. Accuracy below 0.65 eases; above 0.92 hardens. */
export function nudgeBias(bias: number, last10: readonly boolean[]): number {
  if (last10.length === 0) return bias
  const acc = last10.filter(Boolean).length / last10.length
  if (acc < 0.65) bias += 0.05
  else if (acc > 0.92) bias -= 0.05
  return round2(clamp(bias, -0.1, 0.1))
}

/** The Harder / Same / Easier buttons at the end of a block. */
export function buttonBias(bias: number, choice: 'harder' | 'same' | 'easier'): number {
  const d = choice === 'harder' ? -0.05 : choice === 'easier' ? 0.05 : 0
  return round2(clamp(bias + d, -0.1, 0.1))
}

/** Frustration guard: three wrong in a row makes the next item an easy one. */
export const frustrated = (recent: readonly boolean[]) => recent.length >= 3 && recent.slice(-3).every((x) => !x)

export function target(kind: BlockKind, bias: number, recent: readonly boolean[] = []): number {
  if (kind === 'placement') return P_TARGET.placement
  if (frustrated(recent)) return 0.95
  return clamp(P_TARGET[kind] + bias, 0.65, 0.95)
}

/** A skill untouched this long opens at OPEN_STALE_P or easier. */
export const STALE_MS = 30 * 86_400_000
export const OPEN_STALE_P = 0.9

/** In a learn block, 5 of the last 8 wrong stops the lesson (switch subject, retry later). */
export function shouldStopLesson(learnAnswers: readonly boolean[]): boolean {
  const last8 = learnAnswers.slice(-8)
  return last8.filter((x) => !x).length >= 5
}
