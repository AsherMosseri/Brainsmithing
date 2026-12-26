// The enabled skills and strands, without their generators: all the skill graph
// needs, so the background fold doesn't load every problem maker with it.

import map from './skills.gen.json'

export interface MathMapped { id: string; title: string; strand: string; course: string; prereqs: { id: string; w: number }[] }

const full = (short: string) => `ma.s${short}`
/** The enabled skills in map order, with prerequisites among themselves. Each is a line of the map: "1.02|Comparing whole numbers|pre-alg|1.01:0.5". */
export const MATH_SKILLS: readonly MathMapped[] = map.skills.map((line) => {
  const [id, title, course, needs] = line.split('|')
  return { id: full(id), title, strand: `s${id.split('.')[0]}`, course, prereqs: needs ? needs.split(',').map((x) => { const [p, w] = x.split(':'); return { id: full(p), w: Number(w) } }) : [] }
})
export const STRANDS: Readonly<Record<string, string>> = map.strands
export const skillById = new Map(MATH_SKILLS.map((s) => [s.id, s]))
