import { describe, expect, it } from 'vitest'
import { LETTERS, ways } from '../../gen/hand/bank.ts'
import { trail, type Pt } from '../../gen/hand/curve.ts'
import { back, CLUMSY, drawn, L, mirrored, model, written, type Way } from './hands.ts'
import { even, holes, judge, type Good, type Try } from './judge.ts'

const what = (ink: Pt[][], id: string): Try | 'fine' | 'silent' => { const v = judge(ink, L(id)); return v ? v.look?.what ?? 'fine' : 'silent' }

describe('what passes', () => {
  /** Every usual way to make every letter, written like this. */
  const all = (h: Way) => LETTERS.flatMap((l) => ways(l).map((w, i) => { const v = judge(written(w.strokes.map((s) => trail(s.of, 4)), { ...h, seed: `${h.seed ?? ''} ${l.id} ${i}` }), l); return { what: `${l.id} ${i}: ${v?.look?.what ?? (v ? 'fine' : 'silent')}`, good: v?.good, ok: v !== null && !v.look } }))
  it('every model passes itself, with something good to say', () => { const r = all({}); expect(r.filter((x) => !x.ok || !x.good).map((x) => x.what)).toEqual([]) })
  it.each<[string, Way]>([['moved along', { dx: 300 }], ['smaller', { size: 0.85 }], ['bigger', { size: 1.2 }], ['leaned', { lean: 0.15 }], ['leaned back', { lean: -0.15 }], ['wide', { wide: 1.25 }], ['narrow', { wide: 0.8 }], ['shaky', { shake: 5 }], ['a little high', { dy: 8 }]])('and so does one that’s %s', (_, h) => {
    expect(all(h).filter((x) => !x.ok).map((x) => x.what)).toEqual([])
  })
  it('three clumsy but fine hands aren’t nagged', () => {
    for (const h of CLUMSY) { const bad = all(h).filter((x) => !x.ok); expect(bad.map((x) => x.what)).toEqual([]) }
  })
  it('a hand’s own habits: cross first, cross from the right, dot first, two strokes for one', () => {
    for (const id of ['p.t', 'p.f', 'c.t', 'c.x', 'p.x', 'p.i', 'c.i', 'c.j', 'p.T', 'p.H', 'p.A', 'p.E']) {
      const m = model(id)
      expect(what([...m].reverse(), id), `${id}, the other order`).toBe('fine')
      const last = m.at(-1)!
      expect(what([...m.slice(0, -1), [...last].reverse()], id), `${id}, crossed from the right`).toBe('fine')
    }
    expect(what(drawn(0.09, '60,70:95 33,100:180 0,48:270 28,0:0 60,30:85', '60,100 60,0'), 'p.a')).toBe('fine')
    expect(what(drawn(0.09, '60,70:95 33,100:180 0,48:270 28,0:0 60,30:85', '60,200 60,0'), 'p.d')).toBe('fine')
    // A k in one line or two, and a one with a flag.
    for (const way of [0, 1, 2]) { expect(what(model('p.k', way), 'p.k')).toBe('fine'); expect(what(model('p.1', way), 'p.1')).toBe('fine') }
  })
  it('a cursive letter without its lead in, or its way out', () => {
    for (const id of ['c.a', 'c.i', 'c.n', 'c.l', 'c.g', 'c.o', 'c.m']) for (const cut of [[1, 0], [0, 1], [1, 1]]) {
      const [s, ...rest] = ways(L(id))[0].strokes
      expect(what([trail(s.of.slice(cut[0], s.of.length - cut[1]), 4), ...rest.map((x) => trail(x.of, 4))], id), `${id} ${cut}`).toBe('fine')
    }
  })
})

describe('what’s caught, and what it says', () => {
  it('an oval that goes the other way', () => {
    for (const id of ['p.o', 'p.0', 'p.c', 'c.O']) expect(what(back(model(id)), id), id).toBe('way')
    expect(what(drawn(0.09, '28,0:180 0,48:90 33,100:0 60,60:270 28,0:180', '60,100 60,0'), 'p.a')).toBe('way')
  })
  it('a stem that goes up', () => { for (const id of ['p.l', 'p.1']) expect(what(back(model(id)), id), id).toBe('stem') })
  it('a cross or a dot that isn’t there, and where', () => {
    for (const id of ['p.t', 'p.f', 'c.t', 'c.x', 'p.x', 'p.T', 'p.H', 'p.A', 'p.E', 'c.F', 'c.T', 'p.5']) expect(what(model(id).slice(0, -1), id), id).toBe('cross')
    for (const id of ['p.i', 'p.j', 'c.i', 'c.j']) expect(what(model(id).slice(0, -1), id), id).toBe('dot')
    const v = judge(written(model('c.t').slice(0, -1), { dx: 200 }), L('c.t'))!, mid = model('c.t')[1]
    expect(v.look!.at.x).toBeCloseTo((mid[0].x + mid.at(-1)!.x) / 2 + 200, -1); expect(v.look!.at.y).toBeCloseTo(124, -1)
  })
  it('the stem made last', () => { for (const id of ['p.B', 'p.D', 'p.P', 'p.R', 'p.K', 'c.K']) expect(what([...model(id)].reverse(), id), id).toBe('order') })
  it('an oval left open, with the mark in the gap', () => {
    const v = judge(drawn(0.09, '46,97:160 33,100:180 0,48:270 28,0:0 60,30:80 74,100:88/270 74,0'), L('p.a'))!
    expect(v.look!.what).toBe('open'); expect(v.look!.at.x).toBeGreaterThan(50); expect(v.look!.at.x).toBeLessThan(85); expect(v.look!.at.y).toBeGreaterThan(75)
    expect(what(drawn(0.09, '20,96:200 0,50:270 34,0:0 68,50:90 52,92:130'), 'p.o')).toBe('open')
  })
  it('an e with no room in its eye', () => { expect(what(drawn(0.34, '0,0:12 48,68:86 46,100:120/262 42,50:270 74,0:0 108,50:68'), 'c.e')).toBe('eye') })
  it('one that floats, or goes under the line', () => {
    for (const id of ['p.a', 'c.a', 'p.g', 'c.y', 'p.A', 'p.n', 'c.S']) { expect(what(written(model(id), { dy: 32 }), id), id).toBe('floats'); expect(what(written(model(id), { dy: -32 }), id), id).toBe('sinks') }
    // The mark is on the writing, at the line and not at the end of a tail.
    expect(judge(written(model('c.g'), { dy: 32 }), L('c.g'))!.look!.at.y).toBeCloseTo(32, -1)
  })
  it('one that’s much too small or too tall', () => { for (const id of ['p.a', 'c.a', 'c.y', 'p.A', 'p.n']) { expect(what(written(model(id), { size: 0.6 }), id), id).toBe('small'); expect(what(written(model(id), { size: 1.5 }), id), id).toBe('tall') } })
  it('cursive that leans back', () => { for (const id of ['c.l', 'c.a', 'c.n']) expect(what(written(model(id), { lean: -0.45 }), id), id).toBe('lean') })
  it('one that faces the other way', () => {
    for (const id of ['p.b', 'p.d', 'p.p', 'p.s', 'p.z', 'p.S', 'p.N', 'p.J', 'p.3', 'p.7', 'p.5', 'p.2', 'p.4', 'p.c', 'p.j', 'p.g', 'p.L', 'p.E', 'p.r']) expect(what(mirrored(model(id)), id), id).toBe('flipped')
    expect(what(model('p.b'), 'p.d')).toBe('flipped'); expect(what(model('p.d'), 'p.b')).toBe('flipped')
  })
  it('says something right first, whatever it says next, and never the opposite of it', () => {
    const cases: [Pt[][], string][] = [[model('p.t').slice(0, 1), 'p.t'], [written(model('p.a'), { dy: 32 }), 'p.a'], [written(model('c.a'), { size: 0.6 }), 'c.a'], [back(model('p.o')), 'p.o'], [[...model('p.K')].reverse(), 'p.K']]
    const NOT: Partial<Record<Try, Good>> = { open: 'closed', way: 'way', stem: 'way', order: 'way', floats: 'line', sinks: 'line', small: 'height', tall: 'height', lean: 'lean', dot: 'dot' }
    for (const [ink, id] of cases) { const v = judge(ink, L(id))!; expect(v.good, id).not.toBeNull(); expect(v.good, id).not.toBe(NOT[v.look!.what]) }
  })
})

describe('when it can’t tell, it says nothing', () => {
  it('for another letter altogether', () => {
    for (const [a, b] of ['ab', 'ba', 'ou', 'nh', 'hn', 'rn', 'nr', 'li', 'ga', 'ag', '71', '17', '27', '72', '60', '06', '08', '80', '5s', 'mn', 'nm', 'ec']) expect(what(model(`p.${a}`), `p.${b}`), `${a} for ${b}`).toBe('silent')
  })
  it('for a scribble, a dot, or nothing', () => {
    expect(judge([], L('p.a'))).toBeNull(); expect(judge([[{ x: 5, y: 5 }]], L('p.a'))).toBeNull()
    expect(what([Array.from({ length: 400 }, (_, i) => ({ x: 60 + 60 * Math.sin(i / 9), y: 50 + 50 * Math.cos(i / 7) }))], 'p.a')).toBe('silent')
    expect(what([Array.from({ length: 90 }, (_, i) => ({ x: i * 4, y: 50 + 8 * Math.sin(i) }))], 'c.m')).toBe('silent')
  })
  it('and a page of ink is no letter, and is told quickly', () => { const t = Date.now(); expect(judge([Array.from({ length: 9000 }, (_, i) => ({ x: i, y: (i * 7) % 90 }))], L('p.a'))).toBeNull(); expect(Date.now() - t).toBeLessThan(2000) })
})

it('steps along a line evenly, however it was drawn', () => {
  const ps = even([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 33 }], 5)
  for (let i = 1; i < ps.length; i++) expect(Math.hypot(ps[i].x - ps[i - 1].x, ps[i].y - ps[i - 1].y)).toBeLessThanOrEqual(5 + 1e-9)
  expect(ps.length).toBe(15); expect(even([{ x: 3, y: 3 }])).toEqual([{ x: 3, y: 3 }])
})
it('finds the space inside a ring, and none in a line', () => {
  const ring = Array.from({ length: 60 }, (_, i) => ({ x: 40 * Math.cos((i / 59) * 2 * Math.PI), y: 40 * Math.sin((i / 59) * 2 * Math.PI) }))
  const [h, ...more] = holes([ring], 9)
  expect(more).toEqual([]); expect(Math.hypot(h.at.x, h.at.y)).toBeLessThan(5); expect(h.size).toBeGreaterThan(3200); expect(h.size).toBeLessThan(5000)
  expect(holes([ring.slice(0, 50)], 9)).toEqual([]); expect(holes([[{ x: 0, y: 0 }, { x: 100, y: 0 }]], 9)).toEqual([])
})
