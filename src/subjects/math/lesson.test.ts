import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { mathById } from '../../gen/math/index.ts'
import { climb, CLIMB, type Rung } from './lesson.ts'
import { topNeeded } from './plan.ts'

/** Answer a lesson with `right` deciding each problem, until it ends. */
function play(right: (n: number, tier: number) => boolean | 'hint') {
  const done: Rung[] = []
  for (;;) {
    const next = climb(done)
    if (typeof next === 'string') return { end: next, tiers: done.map((x) => x.tier), done }
    const a = right(done.length, next.tier)
    done.push({ ok: a !== false, hint: a === 'hint', tier: next.tier })
  }
}

describe('the climb of a math lesson', () => {
  it('goes up a tier with each clean answer and passes with two at the top', () => {
    expect(play(() => true)).toMatchObject({ end: 'passed', tiers: [1, 2, 3, 3] })
  })

  it('passes with one at the top where two wouldn’t fit in the longest lesson, still after three clean ones in a row', () => {
    const at = (tier: 1 | 2 | 3, ok = true): Rung => ({ ok, hint: false, tier })
    expect(topNeeded('ma.s2.07')).toBe(2)
    expect(topNeeded('ma.s25.11')).toBe(1)
    // Few skills have problems that long.
    expect([...mathById.keys()].filter((id) => topNeeded(id) === 1).length).toBeLessThan(mathById.size / 8)
    expect(climb([at(1), at(2)], CLIMB.streak, 1)).toEqual({ tier: 3 })
    expect(climb([at(1), at(2), at(3)], CLIMB.streak, 1)).toBe('passed')
    expect(climb([at(1), at(2), at(3)])).toEqual({ tier: 3 })
    expect(climb([at(1), at(2), at(3, false), at(3)], CLIMB.streak, 1)).toEqual({ tier: 3 })
  })

  it('stays put after a miss, and drops a tier after two in a row', () => {
    expect(play((n) => n !== 1).tiers).toEqual([1, 2, 2, 3, 3])
    expect(play((n) => n !== 1 && n !== 2).tiers).toEqual([1, 2, 2, 1, 2, 3, 3])
  })

  it('counts an answer with the steps shown as neither clean nor a miss', () => {
    expect(play((n) => (n === 0 ? 'hint' : true)).tiers).toEqual([1, 1, 2, 3, 3])
    expect(play(() => 'hint')).toMatchObject({ end: 'out' })
  })

  it('stops for the day at ten problems, and only passes on three clean answers in a row, two at the top', () => {
    expect(play(() => false).tiers).toHaveLength(CLIMB.most)
    for (let s = 0; s < 500; s++) {
      const r = rng(`climb${s}`)
      const { end, done } = play(() => (r.bool(0.15) ? 'hint' : r.bool(0.7)))
      expect(done.length).toBeLessThanOrEqual(CLIMB.most)
      const last = done.slice(-CLIMB.streak), clean = last.length === CLIMB.streak && last.every((x) => x.ok && !x.hint)
      expect(end === 'passed').toBe(clean && last.filter((x) => x.tier === CLIMB.top).length >= CLIMB.atTop)
      // Never up without a clean answer, never by more than one.
      done.forEach((x, i) => { if (i) expect(x.tier - done[i - 1].tier).toBeLessThanOrEqual(done[i - 1].ok && !done[i - 1].hint ? 1 : 0) })
    }
  })
})
