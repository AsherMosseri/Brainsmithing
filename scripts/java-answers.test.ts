// Every answer in scripts/java-check/answers.txt gets the verdict beside it.
// Real Java runs the same programs in scripts/java-truth.ts.

import { describe, expect, it } from 'vitest'
import { SKILLS } from '../src/gen/java/index.ts'
import { judge } from '../src/gen/java/judge.ts'
import { answers } from './java-check/answers.ts'

describe('answers typed by hand', () => {
  const all = answers()
  it('come from every skill', () => {
    expect(all.length).toBeGreaterThan(2000)
    expect(SKILLS.map((s) => s.id).filter((id) => !all.some((x) => x.p.skill === id))).toEqual([])
  })
  it('each get the verdict they should, quickly', () => {
    let slowest = 0
    const off = all.flatMap((x) => {
      const t = performance.now(), got = judge(x.p, x.a)
      slowest = Math.max(slowest, performance.now() - t)
      return got.v === x.v ? [] : [`${x.name}: "${x.typed}" should be ${x.v}, and is ${got.v}${got.v === 'right' ? '' : ` (${got.say.join(' ')})`}`]
    })
    expect(off).toEqual([])
    // On a phone a judgment can take several times as long, and has to feel like nothing.
    expect(slowest).toBeLessThan(1000)
  }, 60_000)
  it('and nothing said is useless or a machine’s own words', () => {
    for (const x of all) {
      const got = judge(x.p, x.a), say = got.v === 'right' ? '' : got.say.join(' ')
      expect(say, `${x.name}: ${x.typed}`).not.toMatch(/undefined|NaN(?! is Java’s|.*NaN is Java’s)|\[object|never ends/)
      if (got.v !== 'right') expect(say.length, `${x.name}: ${x.typed}`).toBeGreaterThan(10)
    }
  }, 60_000)
})
