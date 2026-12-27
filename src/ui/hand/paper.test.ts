import { describe, expect, it } from 'vitest'
import type { Dab } from '../../app/ink.ts'
import { L, model } from '../../subjects/hand/hands.ts'
import { ways } from '../../gen/hand/bank.ts'
import { ABOVE, baseOf, byRow, groups, heightOf, loadPrefs, pathOf, placeOn, ROW, rowOf, savePrefs, SIZES, times, unitFor, wrap, type Prefs } from './paper.ts'

const at = (id: string, dx: number, row = 0): Dab[][] => model(id).map((s) => s.map((p) => [p.x + dx, p.y + baseOf(row), 0.5]))

describe('sizes', () => {
  it('the middle one is 5 to 6 mm on an iPad, which has 132 px to an inch there', () => { const mm = (SIZES.real / 132) * 25.4; expect(mm).toBeGreaterThan(5); expect(mm).toBeLessThan(6); expect((SIZES.small / 132) * 25.4).toBeLessThan(4.2) })
  it('what was written on wide paper shrinks to fit a narrow one, and never grows', () => {
    expect(unitFor('real', 700, null)).toBe(0.29); const wide = 700 / 0.29
    expect(unitFor('real', 350, wide)).toBeCloseTo(0.145, 6); expect(unitFor('real', 1000, wide)).toBe(0.29)
  })
  it('Big fills the room there is for a few letters, and the real sizes stay as they are', () => {
    const room = { across: 34 + 3 * 190 - 60, tall: 590 }
    for (const size of ['real', 'small'] as const) expect(unitFor(size, 680, null, room)).toBe(SIZES[size] / 100)
    // On a tablet a tall letter is well over 200 px, and never past 300. On a narrow phone or in a low window it's never smaller than it was.
    expect(200 * unitFor('big', 680, null, room)).toBeGreaterThan(240); expect(200 * unitFor('big', 2000, null, { ...room, tall: 2000 })).toBe(300)
    expect(unitFor('big', 220, null, room)).toBe(SIZES.big / 100); expect(unitFor('big', 680, null, { ...room, tall: 100 })).toBe(SIZES.big / 100)
    expect(unitFor('big', 680, 1000, room)).toBe(0.68)
  })
  it('a press on the paper is a place on it, and the same place at any size', () => {
    expect(placeOn(0, ABOVE * 0.46, 0.46).y).toBeCloseTo(0, 6); expect(placeOn(46, 0, 0.46)).toEqual({ x: 100, y: ABOVE })
    expect(heightOf(3)).toBe(3 * ROW); expect(placeOn(10, (ABOVE + ROW) * 0.29, 0.29).y).toBeCloseTo(baseOf(1), 6)
  })
})
describe('what’s on it', () => {
  it('each stroke is on the row it’s nearest, tails and tall ones too', () => {
    for (const id of ['p.a', 'p.b', 'p.g', 'c.f', 'c.J', 'p.I']) for (const row of [0, 1, 4]) for (const s of at(id, 50, row).filter((x) => x.length > 1)) expect(rowOf(s), `${id} on ${row}`).toBe(row)
    const rows = byRow([...at('p.a', 0), ...at('p.a', 0, 2)])
    expect([...rows.keys()]).toEqual([0, 2]); rows.get(2)!.flat().forEach(([x, y], i) => { const [a, b] = at('p.a', 0).flat()[i]; expect(x).toBeCloseTo(a, 6); expect(y).toBeCloseTo(b, 6) })
  })
  it('letters apart are groups in the order they were begun, dots and bars with their own', () => {
    const g = groups([...at('p.i', 0), ...at('p.H', 120), ...at('p.a', 400)])
    expect(g.map((x) => x.strokes.length)).toEqual([2, 3, 1]); expect(g[2].l).toBeCloseTo(400, -1)
    // Written from right to left, the last is the one on the left.
    expect(groups([...at('p.a', 400), ...at('p.o', 0)]).at(-1)!.l).toBeLessThan(10)
    // The dot put on later still belongs to its i.
    const [stem, dot] = at('p.i', 0); expect(groups([stem, ...at('p.a', 200), dot]).map((x) => x.strokes.length)).toEqual([2, 1])
  })
})
it('text wraps between words, and one too long has a row to itself', () => {
  const by = (s: string) => s.length
  expect(wrap('the kite got stuck', by, 9)).toEqual(['the kite', 'got stuck']); expect(wrap('a verylongword b', by, 6)).toEqual(['a', 'verylongword', 'b'])
})
it('a stroke as a path starts where the pen does, turned over', () => { const p = pathOf(ways(L('p.l'))[0].strokes[0].of); expect(p).toMatch(/^M\d[\d.]* -200C/); expect(p.match(/M/g)).toHaveLength(1) })
it('strokes are timed one after another, the longer ones longer', () => { const t = times(ways(L('p.E'))[0].strokes); expect(t).toHaveLength(3); expect(t[1].at).toBeGreaterThan(t[0].at + t[0].long); expect(t[0].long).toBeGreaterThan(t[1].long) })
it('the choices are kept on the device, and anything odd in their place is the start again', () => {
  const s = new Map<string, string>(), kept = { getItem: (k: string) => s.get(k) ?? null, setItem: (k: string, v: string) => { s.set(k, v) } }
  expect(loadPrefs(kept, true)).toEqual({ hand: 'print', size: 'real', pen: false, finger: false, told: false }); expect(loadPrefs(null, false).size).toBe('big')
  const p: Prefs = { hand: 'cursive', size: 'small', pen: true, finger: true, told: true }
  savePrefs(kept, p); expect(loadPrefs(kept, true)).toEqual(p)
  for (const odd of ['{', '7', '{"size":"huge","hand":3}', 'null']) { s.set([...s.keys()][0], odd); expect(loadPrefs(kept, false)).toEqual({ hand: 'print', size: 'big', pen: false, finger: false, told: false }) }
  savePrefs({ getItem: () => null, setItem: () => { throw new Error('full') } }, p); savePrefs(null, p)
})
