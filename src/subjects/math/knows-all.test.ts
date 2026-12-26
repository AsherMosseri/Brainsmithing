// Someone who knows all of it: what the check leaves open is placed by two
// questions or taught, and then there's only upkeep. In a file of its own,
// since a dozen made-up learners take a while.

import { beforeAll, describe, expect, it } from 'vitest'
import { createSchedulers, type Schedulers } from '../../engine/fsrs.ts'
import { skillById } from '../../gen/math/index.ts'
import { below, MATH_ORDER } from './catalog.ts'
import { LATE, PAUSED, promises } from './months.ts'
import { simulateMath } from './sim-learner.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

describe('months of sessions with math', () => {
  it('settles into light upkeep for a learner who knows it all', { timeout: 240_000 }, async () => {
    // How much the check leaves open is luck, from seven months of light days to a year and more, over nine of them. So twelve learners are taken together, and the middle one is through. Its time grows with the skills there are: 200 days when there were 203, 260 for 263, 330 for 334, and 338 for 342.
    const lessons: string[] = [], left: number[] = []
    for (const who of ['', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l']) {
      const { days } = await simulateMath({ sch, days: 338, seed: `knows${who}`, len: 10, light: (d) => d > 0 && LATE(d), paused: PAUSED, course: 'geo', knows: new Set(MATH_ORDER) })
      promises(days, 10)
      left.push(days.at(-1)!.freshMath)
      lessons.push(...days.flatMap((x) => x.startedMath))
      // Placed skills are asked again now and then, so a wrong placement turns up.
      const asked = new Set(days.flatMap((x) => MATH_ORDER.filter((id) => x.d.skills[id] !== undefined)))
      expect(asked.size).toBeGreaterThan(30)
    }
    expect([...left].sort((a, b) => a - b)[6], left.join()).toBe(0)
    // Few lessons: only for what the check left open, two quick questions not having placed it.
    // That's a fifth of the skills up to the class at most. Of the ones past it, 103 now and 11 when this was written, the check takes about half for not learned yet, and they get their lesson.
    const ahead = (id: string) => (below(skillById.get(id)!.course, 'geo') ?? 0) < 0, share = (is: boolean) => lessons.filter((id) => ahead(id) === is).length / 12 / MATH_ORDER.filter((id) => ahead(id) === is).length
    expect(share(false)).toBeLessThanOrEqual(0.2)
    expect(share(true)).toBeLessThanOrEqual(0.5)
  })
})
