// The enabled skills and strands, without their generators: all the skill graph
// needs, so the background fold doesn't load every problem maker with it.

import map from './skills.gen.json'

/** The enabled skills in map order, with prerequisites among themselves. */
export const MATH_SKILLS: readonly { id: string; title: string; strand: string; course: string; prereqs: { id: string; w: number }[] }[] = map.skills
export const STRANDS: Readonly<Record<string, string>> = map.strands
export const skillById = new Map(MATH_SKILLS.map((s) => [s.id, s]))
