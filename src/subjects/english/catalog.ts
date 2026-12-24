// English as the engine sees it: the enabled skills, their graph and clusters,
// and how long a question takes. Status (new, in a lesson, learning, known) is
// mental math's statusOf, which reads any subject's skill.

import { buildGraph } from '../../engine/graph.ts'
import { ENGLISH_SKILLS, englishSkill, englishSoftTime } from '../../gen/english/map.ts'
import type { Tier } from '../../gen/mental/types.ts'

export const ENGLISH = 'en'
export const isEnglish = (id: string) => id.startsWith('en.')

export const ENGLISH_GRAPH = buildGraph(ENGLISH_SKILLS)
/** Map order: strand by strand. */
export const ENGLISH_ORDER: readonly string[] = ENGLISH_SKILLS.map((s) => s.id)
export const strandOf = (id: string): string => englishSkill.get(id)!.strand
export const clusterOf = (id: string): string => englishSkill.get(id)!.cluster
export const levelOf = (id: string): number => englishSkill.get(id)!.level
export const titleEnglish = (id: string): string | undefined => englishSkill.get(id)?.title
/** A title inside a sentence: "comma splices", but "I or me, we or us". */
export const englishTitle = (id: string): string => { const t = englishSkill.get(id)!.title; return /^I\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1) }

/** Reading the answer and the reason, on top of choosing. */
const FEEDBACK_S = 6
/** About how long one question takes in a session, in seconds. */
export const englishSeconds = (id: string, tier: Tier = 2): number => englishSoftTime(id, tier) + FEEDBACK_S
