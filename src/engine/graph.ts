// The skill graph, used for implicit credit (FIRe) and for pulling dependent
// skills forward after a failure. Edge weights: 1.0 on a main prerequisite
// chain, 0.2-0.35 on a partial one. Credit decays 0.8 per extra hop and is
// dropped below 0.2.

export interface Edge {
  id: string
  w: number
}

export interface SkillGraph {
  prereqs: ReadonlyMap<string, readonly Edge[]>
  dependents: ReadonlyMap<string, readonly Edge[]>
  /** Longest prerequisite chain below each skill (0 for a skill with none). */
  depth: ReadonlyMap<string, number>
}

export const HOP_DECAY = 0.8
export const MIN_CREDIT = 0.2

export function buildGraph(skills: readonly { id: string; prereqs: readonly Edge[] }[]): SkillGraph {
  const ids = new Set(skills.map((s) => s.id))
  const prereqs = new Map<string, Edge[]>()
  const dependents = new Map<string, Edge[]>()
  for (const s of skills) {
    for (const e of s.prereqs) {
      if (!ids.has(e.id)) throw new Error(`${s.id}: unknown prerequisite ${e.id}`)
      if (!(e.w > 0 && e.w <= 1)) throw new Error(`${s.id} -> ${e.id}: weight ${e.w}`)
    }
    prereqs.set(s.id, [...s.prereqs])
    for (const e of s.prereqs) dependents.set(e.id, [...(dependents.get(e.id) ?? []), { id: s.id, w: e.w }])
  }
  const depth = new Map<string, number>()
  const visiting = new Set<string>()
  const walk = (id: string): number => {
    const known = depth.get(id)
    if (known !== undefined) return known
    if (visiting.has(id)) throw new Error(`cycle through ${id}`)
    visiting.add(id)
    const d = Math.max(-1, ...(prereqs.get(id) ?? []).map((e) => walk(e.id))) + 1
    visiting.delete(id)
    depth.set(id, d)
    return d
  }
  for (const s of skills) walk(s.id)
  return { prereqs, dependents, depth }
}

/** Prerequisites that receive credit from a success on `skill`, with their credit (best path). */
export function creditTargets(g: SkillGraph, skill: string): Edge[] {
  const best = new Map<string, number>()
  const frontier: { id: string; w: number; hop: number }[] = [{ id: skill, w: 1, hop: 0 }]
  while (frontier.length) {
    const cur = frontier.pop()!
    for (const e of g.prereqs.get(cur.id) ?? []) {
      const w = cur.w * e.w * (cur.hop === 0 ? 1 : HOP_DECAY)
      if (w < MIN_CREDIT || (best.get(e.id) ?? 0) >= w) continue
      best.set(e.id, w)
      frontier.push({ id: e.id, w, hop: cur.hop + 1 })
    }
  }
  return [...best].map(([id, w]) => ({ id, w: Math.round(w * 1000) / 1000 })).sort((a, b) => (a.id < b.id ? -1 : 1))
}

/** Days until a dependent is pulled forward after a failure: weight 1 means tomorrow, lighter edges later. */
export const pullDays = (w: number) => Math.max(1, Math.round(1 / w))
