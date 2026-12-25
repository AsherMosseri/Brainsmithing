import { describe, expect, it } from 'vitest'
import { PAD_EXTRAS, padKeys, wordsFor } from '../app/mathpad.ts'
import { picture } from '../diagram/draw.ts'
import { GENERATORS, makeMath } from '../gen/math/index.ts'
import '../gen/math/stories/load-now.ts'
import { scrollFor } from './dock.ts'

describe('the keypad at the bottom of a phone', () => {
  it('leaves what is written in view above it', () => {
    // Already clear of both edges.
    expect(scrollFor(100, 150, 260)).toBe(0)
    // Behind the keypad: up until it's 8 px above.
    expect(scrollFor(250, 300, 260)).toBe(48)
    expect(scrollFor(700, 750, 260)).toBe(498)
    // Past the top: back down.
    expect(scrollFor(-40, 10, 260)).toBe(-48)
    // Taller than the room: from its first line.
    expect(scrollFor(200, 700, 260)).toBe(192)
    expect(scrollFor(8, 700, 260)).toBe(0)
  })

  it('brings back the whole picture too, wherever the page was scrolled to', () => {
    // A 190 px picture, 8 px, and a 47 px answer, above a keypad at 262 (a 320 by 568 screen).
    const after = (picture: number) => { const by = scrollFor(picture + 198, picture + 245, 262, picture); return { picture: picture - by, answer: picture + 245 - by } }
    for (const from of [-62.8, -35.8, -190, 0, 5, 9, 60, 161, 188, 400]) {
      const { picture, answer } = after(from)
      expect(picture, `from ${from}`).toBeGreaterThanOrEqual(0)
      expect(answer, `from ${from}`).toBeLessThanOrEqual(262)
    }
    // Where both show already, nothing moves.
    expect(scrollFor(206, 253, 262, 8)).toBe(0)
    // With working between them there's no room for both, so it's the answer that shows.
    expect(scrollFor(400, 447, 262, -100)).toBe(193)
    expect(scrollFor(150, 197, 262, -300)).toBe(0)
  })

  it('has room above it on a 320 by 568 screen for the whole picture and the answer', { timeout: 30_000 }, () => {
    // Sizes from base.css and diagram.css at that width: 44 px keys 4 px apart (a number keypad's, 6 px), a 64 px action bar, an answer line of about 53 px, and 8 px clear.
    const least = new Map<string, number>()
    for (const g of GENERATORS) for (const tier of [1, 2, 3] as const) for (let seed = 0; seed < 40; seed++) {
      const { diagram, answer: a } = makeMath(g, seed, tier)
      if (!diagram || !['math', 'num', 'frac', 'mixed'].includes(a.kind)) continue
      let rows = 4, gap = 6
      if (a.kind === 'math') {
        const { more, keys } = padKeys(a.letters, PAD_EXTRAS[a.form] ?? [])
        rows = Math.ceil(wordsFor(a).length / 2) + (more.length ? 1 : 0) + Math.ceil(keys.reduce((n, k) => n + (k.wide ? 2 : 1), 0) / 6)
        gap = 4
      }
      const room = 568 - 64 - (6 + rows * 44 + (rows - 1) * gap)
      least.set(g.id, Math.min(least.get(g.id) ?? Infinity, room - (picture(diagram).h + 53 + 8)))
    }
    expect(least.size).toBeGreaterThan(15)
    expect([...least].filter(([, spare]) => spare < 0)).toEqual([])
  })
})
