// Small networks, and number lines whose spaces multiply: every label clear, and
// words that list what's there without giving an answer away.

import { beforeAll, describe, expect, it } from 'vitest'
import { picture } from './draw.ts'
import { bringNets } from './late.ts'
import { NET_PICTURES } from './nets.ts'
import { say } from './say.ts'
import type { Net, NumberLine } from './types.ts'

beforeAll(() => bringNets(NET_PICTURES))
const texts = (d: Net | NumberLine) => picture(d).marks.flatMap((m) => (m.t === 'text' ? [m.text] : []))

describe('a network', () => {
  const d: Net = { kind: 'net', at: { A: [0, 0], B: [4, 0], C: [4, 3], D: [0, 3] }, lines: [['AB', '7'], ['CB', '12', true], ['CD', '5'], ['DA', '9'], ['AC', '4']] }
  it('shows every place and number, with room for each', () => {
    expect(picture(d).crowded).toEqual([])
    expect(texts(d).sort()).toEqual(['12', '4', '5', '7', '9', 'A', 'B', 'C', 'D'])
  })
  it('is read out line by line, by name, with the thick ones said', () => {
    expect(say(d)).toBe('A network of four places: A, B, C and D. Its lines, each with its number: A to B, 7; A to C, 4; A to D, 9; B to C, 12, drawn thick; C to D, 5.')
    expect(say({ ...d, lines: [['BA'], ['BC']] })).toContain('Its lines: A to B; B to C.')
  })
})

describe('a number line whose spaces multiply', () => {
  const d: NumberLine = { kind: 'line', from: 0, to: 6, tick: [1, 1], show: [0, 2, 4, 6], names: ['1', '100', '10,000', '1,000,000'], points: [{ at: 3 }] }
  it('has its own numbers under the ticks, and the words use them', () => {
    expect(picture(d).crowded).toEqual([])
    expect(texts(d)).toEqual(expect.arrayContaining(d.names!))
    expect(say(d)).toBe('A number line. The numbers on it are 1, 100, 10,000 and 1,000,000, with 2 equal spaces from each to the next. The point is 1 space to the right of 100.')
  })
})
