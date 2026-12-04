// Answer -> FSRS grade. Easy is never sent; Hard only for hints and skill
// slips (one Hard pushes difficulty from about 3.5 to 6.1 in FSRS-7).
// Response time never changes a grade.

export const Grade = { Again: 1, Hard: 2, Good: 3 } as const
export type Grade = (typeof Grade)[keyof typeof Grade]

export interface ItemAnswer {
  correct: boolean
  /** A hint (first letter, a cue) was shown before answering. */
  hinted?: boolean
  /** The answer was shown before the learner got it right. */
  revealedFirst?: boolean
  /** Accent mistakes: 'changes-word' is sí/si, él/el, è/e and the like. */
  accent?: 'none' | 'minor' | 'changes-word'
}

/** First review of the day on an item card (vocabulary, facts). */
export function gradeItem(a: ItemAnswer): Grade {
  if (!a.correct || a.revealedFirst || a.accent === 'changes-word') return Grade.Again
  if (a.hinted) return Grade.Hard
  return Grade.Good
}

/**
 * First review of the day on a skill card. A miss is followed straight away by
 * a twin (same skill and tier, new numbers): twin right means a slip (Hard),
 * twin wrong means a lapse (Again).
 */
export function gradeSkill(first: { correct: boolean; hinted?: boolean }, twin?: { correct: boolean }): Grade {
  if (first.correct) return first.hinted ? Grade.Hard : Grade.Good
  if (!twin) throw new Error('a missed skill review needs its twin first')
  return twin.correct ? Grade.Hard : Grade.Again
}

/** A same-day retry after an Again: a correct retry is Good, a wrong one is never sent. */
export function gradeRetry(correct: boolean): Grade | null {
  return correct ? Grade.Good : null
}
