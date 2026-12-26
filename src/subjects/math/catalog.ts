// Math as the engine sees it: the enabled skills, their graph, and how long
// each one takes. Status (new, in a lesson, learning, known) is mental math's
// statusOf, which reads any subject's skill.

import type { Derived } from '../../engine/fold.ts'
import { buildGraph } from '../../engine/graph.ts'
import { MATH_SKILLS, mathById, skillById } from '../../gen/math/index.ts'

export const MATH = 'ma'
export const isMath = (id: string) => id.startsWith('ma.')

export const MATH_GRAPH = buildGraph(MATH_SKILLS)
/** Map order: strand by strand, each after what it builds on inside its strand. */
export const MATH_ORDER: readonly string[] = MATH_SKILLS.map((s) => s.id)
export const strandOf = (id: string): string => skillById.get(id)!.strand
export const titleMath = (id: string): string | undefined => skillById.get(id)?.title

/** Reading the answer and its feedback, on top of working the problem out. */
export const MATH_FEEDBACK_S = 6
/** About how long one problem takes in a session, in seconds. */
export const mathSeconds = (id: string, tier: 1 | 2 | 3 = 2): number => (mathById.get(id)?.softTime[tier - 1] ?? 20) + MATH_FEEDBACK_S

/** The learner's current math class: a setting, asked once at the start of the math check. */
export const COURSES = ['pre-alg', 'alg1', 'geo', 'alg2', 'precalc'] as const
export type Course = (typeof COURSES)[number]
/** The usual sequence of classes, with calculus at its end. Statistics, discrete math and contest problems are outside it. */
const LADDER: readonly string[] = [...COURSES, 'calc']
export const COURSE_KEY = 'math.course'
export function courseNow(d: Derived): Course | null {
  const v = d.settings[COURSE_KEY]?.val
  return (COURSES as readonly unknown[]).includes(v) ? (v as Course) : null
}
/** Classes past the current one that a check asks about. Skills beyond that aren't asked, and a strand made only of them waits (toCheck in check.ts). */
export const CLASSES_AHEAD = 1
export const beyond = (id: string, now: Course | null): boolean => (below(skillById.get(id)!.course, now) ?? 0) < -CLASSES_AHEAD

/** How many classes a skill sits below the current one: 0 in it, negative above it; null with no class given, or for a skill outside the usual sequence. */
export function below(course: string, now: Course | null): number | null {
  const at = LADDER.indexOf(course)
  return now === null || at === -1 ? null : LADDER.indexOf(now) - at
}
/** Outside the usual sequence of classes: statistics, discrete math and contest problems, which go alongside. */
export const alongside = (id: string): boolean => !LADDER.includes(skillById.get(id)!.course)
