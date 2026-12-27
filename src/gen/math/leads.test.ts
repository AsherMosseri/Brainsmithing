import { describe, expect, it } from 'vitest'
import { fold, empty } from '../../engine/fold.ts'
import { createSchedulers } from '../../engine/fsrs.ts'
import { rng } from '../../engine/rng.ts'
import { GRAPH } from '../../subjects/graph.ts'
import { serveMath } from '../../subjects/math/items.ts'
import { makeMath, mathById } from './index.ts'
import { canLead, leadTier, LED } from './leads.ts'
import { loadStories } from './story.ts'

await loadStories()
const plainest = (id: string) => { const g = mathById.get(id)!; return Array.from({ length: 300 }, (_, seed) => makeMath(g, seed, 1)).filter((p) => !g.kinds || g.kindOf!(p) === g.kinds[0][0]) }

describe('a lesson’s first example', () => {
  it('leaves out what anyone does in their head, and never runs short of others', () => {
    for (const id of LED) {
      const g = mathById.get(id)!, all = plainest(id), fit = all.filter((p) => canLead(g, p))
      expect(fit.length / all.length, `${id}: how many can lead`).toBeGreaterThan(0.1)
      expect(fit.length, `${id}: a line that leaves nothing out`).toBeLessThan(all.length)
    }
  })
  it('knows the ones it’s there for', () => {
    const shown = new Map(LED.map((id) => [id, new Map(plainest(id).map((p) => [p.prompt, canLead(mathById.get(id)!, p)]))]))
    for (const [id, prompt] of [['ma.s1.04', '3 × 5'], ['ma.s1.12', 'What is the least common multiple of 5 and 3?'], ['ma.s2.04', 'Which is bigger, 4/7 or 1/7?'], ['ma.s2.09', '1/2 × 1/2, as a fraction in lowest terms'], ['ma.s2.14', '1.1 + 6.1'], ['ma.s2.17', '1/2 as a decimal'], ['ma.s2.19', 'What is 10% of 100?'], ['ma.s4.08', '3²'], ['ma.s5.07', 'Solve x + 6 = 18.'], ['ma.s6.01', 'What is 10^4?']]) expect(shown.get(id)!.get(prompt), prompt).toBe(false)
    for (const [id, prompt] of [['ma.s1.04', '7 × 8'], ['ma.s1.12', 'What is the least common multiple of 4 and 10?'], ['ma.s2.04', 'Which is bigger, 2/7 or 2/9?'], ['ma.s2.14', '2.5 + 4.7'], ['ma.s2.19', 'What is 35% of 280?'], ['ma.s5.07', 'Solve x − 8 = −6.']]) expect(shown.get(id)!.get(prompt), prompt).toBe(true)
  })
  it('is what a lesson opens with', async () => {
    const d = fold(await createSchedulers(), [], empty(), GRAPH)
    for (const id of LED) for (let i = 0; i < 10; i++) {
      const x = serveMath({ tech: id, role: 'explain', tier: 1, block: 'learn', fresh: true } as unknown as Parameters<typeof serveMath>[0], d, 0.8, rng(`${id}:${i}`), new Set())
      expect(canLead(mathById.get(id)!, x.problem as Parameters<typeof canLead>[1]), `${id}: ${x.problem.prompt}`).toBe(true)
    }
  })
  it('comes from a harder tier where the easiest one never needs the idea', async () => {
    const d = fold(await createSchedulers(), [], empty(), GRAPH), g = mathById.get('ma.s2.08')!
    expect(leadTier(g.id)).toBe(2)
    expect(leadTier('ma.s1.04')).toBeUndefined()
    // Tier 1 never carries or borrows, so none of it can lead.
    expect(plainest(g.id).filter((p) => canLead(g, p))).toEqual([])
    for (let i = 0; i < 40; i++) {
      const slot = { tech: g.id, role: 'explain', tier: 1, block: 'learn', fresh: true } as unknown as Parameters<typeof serveMath>[0]
      const x = serveMath(slot, d, 0.8, rng(`carry:${i}`), new Set())
      expect(x.tier).toBe(2)
      expect(g.steps(x.problem as Parameters<typeof canLead>[1]).map((s) => s.text).join(' '), x.problem.prompt).toMatch(/so carry the 1/)
      expect(g.steps(x.problem as Parameters<typeof canLead>[1]).length, x.problem.prompt).toBeLessThanOrEqual(5)
    }
  })
  it('keeps the ones that say the least off the page', () => {
    const lead = (id: string) => plainest(id).filter((p) => canLead(mathById.get(id)!, p))
    for (const p of lead('ma.s6.01')) expect(Number(p.params.b) ** Number(p.params.k), p.prompt).toBeLessThanOrEqual(130)
    for (const p of lead('ma.s2.20')) expect(p.params.frame, p.prompt).not.toBe('sixgames')
    for (const p of lead('ma.s2.22')) expect(p.prompt).toMatch(/^0\./)
    for (const p of lead('ma.s5.07')) expect([p.params.a, p.params.x], p.prompt).not.toContain(10)
    for (const p of lead('ma.s1.14')) expect(p.params.k, p.prompt).not.toBe(10)
  })
})
