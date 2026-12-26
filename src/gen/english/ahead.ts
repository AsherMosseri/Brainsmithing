// For tests: the English map with every skill that has frames switched on, as if
// it were live, so what's written ahead of the app is held to the same rules.
//
//   vi.mock('./skills.gen.json', () => import('./ahead.ts'))

import map from '../../../data/english/skills.json'
import { WRITTEN } from './frames/written.ts'

interface Mapped { strands: Record<string, string>; clusters: Record<string, string>; skills: { id: string; title: string; strand: string; level: number; cluster: string; prereqs: string[] }[] }

const has = new Set(WRITTEN.map((s) => s.id)), all: Mapped = map
const on = all.skills.filter((s) => has.has(s.id)).map((s) => ({ id: s.id, title: s.title, strand: s.strand, level: s.level, cluster: s.cluster, prereqs: s.prereqs.filter((p) => has.has(p)).map((p) => ({ id: p, w: 1 })) }))
export default { strands: all.strands, clusters: all.clusters, skills: on }
