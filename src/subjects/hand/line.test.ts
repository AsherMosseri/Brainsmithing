import { expect, it } from 'vitest'
import { PAIRS, SENTENCES, WORDS } from '../../gen/hand/bank.ts'
import { trail, type Pt } from '../../gen/hand/curve.ts'
import { write, type Hand } from '../../gen/hand/write.ts'
import { CLUMSY, written, type Way } from './hands.ts'
import { judgeLine, turns } from './line.ts'

const HANDS: readonly Hand[] = ['print', 'cursive'], ALL = [...PAIRS, ...WORDS, ...SENTENCES]
const ink = (text: string, hand: Hand) => write(text, hand).strokes.map((s) => trail(s.of, 4))
const what = (lines: Pt[][], hand: Hand) => { const v = judgeLine(lines, hand); return v ? v.look?.what ?? 'fine' : 'silent' }
const SAND = 'Low tide left shells all over the sand.', wide = (h: Hand) => write(SAND, h).width

it('finds where a line turns, and leaves out what only trembles', () => {
  const zig: Pt[] = [0, 100, 0, 100, 0].flatMap((y, i, all) => (i ? Array.from({ length: 20 }, (_, k) => ({ x: i * 20 + k, y: all[i - 1] + ((y - all[i - 1]) * (k + 1)) / 20 + (k % 2 ? 3 : 0) })) : [{ x: 0, y }]))
  const t = turns(zig)
  expect(t.tops).toHaveLength(2); expect(t.feet).toHaveLength(3)
})
it('the models keep to the line, their size and their lean, and so do three clumsy hands', () => {
  for (const hand of HANDS) for (const s of ALL) for (const h of [{}, ...CLUMSY] as Way[]) expect(['fine', 'silent'], `${s.text}, ${hand}, ${h.seed ?? 'the model'}`).toContain(what(written(ink(s.text, hand), { ...h, seed: `${h.seed} ${s.id}` }), hand))
  for (const hand of HANDS) for (const s of SENTENCES) expect(judgeLine(ink(s.text, hand), hand), s.text).toEqual({ good: 'line', look: null })
})
it('one that sits off the line, or is much too small or tall', () => {
  for (const hand of HANDS) for (const s of SENTENCES) {
    expect(what(written(ink(s.text, hand), { dy: 32 }), hand), s.text).toBe('floats'); expect(what(written(ink(s.text, hand), { dy: -32 }), hand)).toBe('sinks')
    expect(what(written(ink(s.text, hand), { size: 0.6 }), hand)).toBe('small'); expect(what(written(ink(s.text, hand), { size: 1.5 }), hand)).toBe('tall')
  }
})
it('one that climbs, sinks, shrinks or grows along the way, with the mark near its end', () => {
  for (const hand of HANDS) {
    const W = wide(hand), bend = (f: (x: number, y: number) => number) => ink(SAND, hand).map((l) => l.map((p) => ({ x: p.x, y: f(p.x / W, p.y) })))
    for (const [f, is] of [[(x: number, y: number) => y + 70 * x, 'climbs'], [(x: number, y: number) => y - 70 * x, 'drops'], [(x: number, y: number) => y * (1.25 - 0.6 * x), 'shrinks'], [(x: number, y: number) => y * (0.75 + 0.6 * x), 'grows']] as const) {
      const v = judgeLine(bend(f), hand)!
      expect(v.look?.what, hand).toBe(is); expect(v.look!.at.x, `${hand} ${is}`).toBeGreaterThan(W * 0.68)
    }
  }
})
it('cursive with every stroke at a lean of its own, but not print, where that’s a hand’s own', () => {
  const mix = (hand: Hand) => ink('nine little summer nine', hand).map((l) => l.map((p) => ({ x: p.x + p.y * 0.65 * Math.sin(p.x / 55), y: p.y })))
  expect(what(mix('cursive'), 'cursive')).toBe('lean'); expect(what(mix('print'), 'print')).not.toBe('lean')
})
it('with too little to go by, nothing', () => { expect(judgeLine([], 'print')).toBeNull(); expect(judgeLine(ink('I', 'print'), 'print')).toBeNull(); expect(judgeLine(ink('or', 'cursive'), 'cursive')).toBeNull() })
