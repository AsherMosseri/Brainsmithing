// How hard: an Elo/Rasch model (Pelánek's adaptive-practice variant).
//   P = c + (1 - c) * sigmoid(theta_subject + beta_skill - b_item)
// Item difficulty b is fixed: bank items use their author tier, generators
// declare b(params). Answers never change b; tier offsets and generator
// coefficients are re-fitted offline from the event log.

/** b for author tiers T1..T5 (index = tier - 1). Tier 3 is the anchor. */
export const TIER_B = [-2.5, -1.5, -0.5, 0.5, 1.5] as const
export const ANCHOR_B = TIER_B[2]
const CLAMP = 4

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export const logit = (p: number) => Math.log(p / (1 - p))
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

export interface Estimate {
  /** theta for a subject, beta for a skill. */
  v: number
  /** Number of updates so far. */
  n: number
}

/** Guess floor: 1/k for k-option multiple choice, 0.5 true/false, 0 typed. */
export function guessFloor(format: 'typed' | 'tf' | { mc: number }): number {
  if (format === 'typed') return 0
  if (format === 'tf') return 0.5
  return 1 / format.mc
}

export function predict(theta: number, beta: number, b: number, c = 0): number {
  return c + (1 - c) * sigmoid(theta + beta - b)
}

/** Step sizes shrink with practice but never below a floor, so estimates keep tracking learning and forgetting. */
export const uSubj = (n: number) => Math.max(0.05, 0.8 / (1 + 0.05 * n))
export const uSkill = (n: number) => Math.max(0.15, 1.0 / (1 + 0.05 * n))

export interface UpdateResult {
  subj: Estimate
  skill: Estimate
  /** The prediction made before the answer. */
  p: number
}

/**
 * One answer. `score` is 0..1 (speed-scaled for fluency skills). `w` is 0.5
 * for self-graded work. During placement the subject step is fixed at 1.
 */
export function update(
  subj: Estimate, skill: Estimate, b: number, score: number,
  opts: { c?: number; w?: number; placement?: boolean } = {},
): UpdateResult {
  const c = opts.c ?? 0
  const w = opts.w ?? 1
  const p = predict(subj.v, skill.v, b, c)
  const e = score - p
  const us = opts.placement ? 1 : uSubj(subj.n)
  return {
    p,
    subj: { v: clamp(subj.v + w * us * e, -CLAMP, CLAMP), n: subj.n + 1 },
    skill: { v: clamp(skill.v + w * uSkill(skill.n) * e, -CLAMP, CLAMP), n: skill.n + 1 },
  }
}

/** Predicted chance of getting a standard (tier-3) question right. Shown on stats. */
export const pref = (theta: number, beta: number) => sigmoid(theta + beta - ANCHOR_B)

/** The item difficulty that gives success probability `pt`. */
export function targetB(theta: number, beta: number, pt: number, c = 0): number {
  const q = clamp((pt - c) / (1 - c), 0.01, 0.99)
  return theta + beta - logit(q)
}

/** Starting beta for a new skill: the mean of its prerequisites' betas, minus 0.5. */
export function initialBeta(prereqBetas: readonly number[]): number {
  if (prereqBetas.length === 0) return 0
  return prereqBetas.reduce((s, x) => s + x, 0) / prereqBetas.length - 0.5
}

/** Of several candidate items, the one whose b is nearest the target (first wins ties). */
export function nearest<T>(cands: readonly T[], bOf: (x: T) => number, target: number): T {
  if (cands.length === 0) throw new RangeError('no candidates')
  let best = cands[0], bestD = Math.abs(bOf(best) - target)
  for (let i = 1; i < cands.length; i++) {
    const d = Math.abs(bOf(cands[i]) - target)
    if (d < bestD) { best = cands[i]; bestD = d }
  }
  return best
}
