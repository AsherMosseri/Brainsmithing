// The letter models: every one is there, inside its lines, smooth where it
// should be, and joined at the height the next one begins at. Whether they look
// right is for eyes: scripts/hand-sheet.ts draws them.

import { describe, expect, it } from 'vitest'
import { at, cubics, knots, length, trail, type Cubic, type Pt } from './curve.ts'
import { COPIES, letterById, LETTERS, PAIRS, SENTENCES, SETS, sheetById, SHEETS, ways, WORDS } from './bank.ts'
import { CAPITALS, LOWER } from './cursive.ts'
import { guide } from './guide.ts'
import { NUMERALS, PRINT, PRINT_CAPITALS } from './print.ts'
import { LEAN, readStroke, write } from './write.ts'

const AZ = 'abcdefghijklmnopqrstuvwxyz'
const box = (ps: readonly Pt[]) => ({ b: Math.min(...ps.map((p) => p.y)), t: Math.max(...ps.map((p) => p.y)), l: Math.min(...ps.map((p) => p.x)), r: Math.max(...ps.map((p) => p.x)) })
const angle = (a: Pt, b: Pt) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
const between = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) }
const leaves = (c: Cubic) => angle(c[0], at(c, 0.002)), arrives = (c: Cubic) => angle(at(c, 0.998), c[3])
/** Every stroke as it's written down, with the letter it's in. */
const LINES: [string, string][] = [
  ...Object.entries({ ...PRINT, ...PRINT_CAPITALS, ...NUMERALS }).flatMap(([ch, w]) => [w.strokes, ...(w.or ?? [])].flat().map((s): [string, string] => [ch, s])),
  ...Object.entries(LOWER).flatMap(([ch, l]) => [l.body, ...(l.after ?? [])].map((s): [string, string] => [`cursive ${ch}`, s])),
  ...Object.entries(CAPITALS).flatMap(([ch, c]) => [c.strokes, ...(c.or ?? [])].flat().map((s): [string, string] => [`cursive ${ch}`, s])),
]

describe('a curve', () => {
  it('goes through its points, the way it says', () => {
    const [c, d] = cubics(knots('0,0:90 50,80:0 100,0:270'))
    expect(c[0]).toEqual({ x: 0, y: 0 }); expect(c[3]).toEqual({ x: 50, y: 80 }); expect(d[3]).toEqual({ x: 100, y: 0 })
    expect(leaves(c)).toBeCloseTo(90, 0); expect(arrives(c)).toBeCloseTo(0, 0); expect(leaves(d)).toBeCloseTo(0, 0); expect(arrives(d)).toBeCloseTo(-90, 0)
  })
  it('is straight where nothing is said, and a corner where two ways are', () => {
    const [c] = cubics(knots('0,0 100,50'))
    for (const t of [0.2, 0.5, 0.8]) { const p = at(c, t); expect(p.y).toBeCloseTo(p.x / 2, 6) }
    const [a, b] = cubics(knots('0,100:270 0,0:270/90 50,100:0'))
    expect(between(arrives(a), -90)).toBeLessThan(1); expect(between(leaves(b), 90)).toBeLessThan(1)
  })
  it('a half circle is one, to within a hundredth', () => { for (const p of trail(cubics(knots('0,0:90 50,50:0 100,0:270')))) expect(Math.hypot(p.x - 50, p.y)).toBeCloseTo(50, 0) })
  it('says what it can’t read', () => { expect(() => knots('0,0 a,5')).toThrow(/not a point/) })
  it('its points are even, and end where it does', () => {
    const ps = trail(cubics(knots('0,0:90 50,80:0 100,0:270')), 5)
    for (let i = 1; i < ps.length; i++) expect(Math.hypot(ps[i].x - ps[i - 1].x, ps[i].y - ps[i - 1].y)).toBeLessThan(6)
    expect(ps.at(-1)).toEqual({ x: 100, y: 0 })
  })
})

describe('the letters', () => {
  it('are all there: both alphabets in both hands, and ten numerals, each once', () => {
    expect(Object.keys(PRINT).sort().join('')).toBe(AZ); expect(Object.keys(LOWER).sort().join('')).toBe(AZ)
    expect(Object.keys(PRINT_CAPITALS).sort().join('')).toBe(AZ.toUpperCase()); expect(Object.keys(CAPITALS).sort().join('')).toBe(AZ.toUpperCase())
    expect(Object.keys(NUMERALS).sort().join('')).toBe('0123456789')
    expect(LETTERS).toHaveLength(114); expect(new Set(LETTERS.map((l) => l.id)).size).toBe(114)
    for (const s of SETS) expect([...s.groups.flatMap((g) => g.of.map((l) => l.ch))].sort().join('')).toBe(s.title === 'Numerals' ? '0123456789' : s.title === 'Capitals' ? AZ.toUpperCase() : AZ)
    for (const l of LETTERS) expect(letterById(l.id)).toBe(l)
  })
  it('have a dot on i and j, and a cross on t and f in print', () => {
    for (const hand of ['p', 'c']) for (const ch of 'ij') expect(ways(letterById(`hand.${hand}.${ch}`)!)[0].strokes.map((s) => s.kind)).toEqual(['stroke', 'dot'])
    for (const id of ['hand.p.t', 'hand.p.f', 'hand.c.t', 'hand.c.x']) expect(ways(letterById(id)!)[0].strokes.map((s) => s.kind)).toEqual(['stroke', 'cross'])
  })
  it('stay inside their lines: small ones under the middle, tall ones to the top, and tails to the line below', () => {
    for (const l of LETTERS) for (const [i, w] of ways(l).entries()) {
      const { b, t, l: left } = box(w.strokes.filter((s) => s.kind !== 'dot').flatMap((s) => trail(s.of))), what = `${l.id} ${i}`
      expect(left, what).toBeCloseTo(0, 6)
      const small = 'acegijmnopqrsuvwxyz', tail = l.hand === 'cursive' ? 'fgjpqyzJYZ' : 'gjpqy'
      if (small.includes(l.ch)) { expect(t, what).toBeGreaterThan(93); expect(t, what).toBeLessThan(109) } else if (l.ch === 't') { expect(t, what).toBeGreaterThan(155); expect(t, what).toBeLessThan(172) } else { expect(t, what).toBeGreaterThan(193); expect(t, what).toBeLessThan(203) }
      if (tail.includes(l.ch)) { expect(b, what).toBeGreaterThan(-103); expect(b, what).toBeLessThan(-95) } else { expect(b, what).toBeGreaterThan(l.ch === 'Q' ? -9 : -3); expect(b, what).toBeLessThan(3) }
    }
  })
  it('have no kinks: pieces meet without a turn, unless a corner is asked for', () => {
    for (const [ch, s] of LINES) {
      const { at: ks } = readStroke(s), cs = cubics(ks)
      for (let i = 1; i < cs.length; i++) if (ks[i].in !== null && ks[i].in === ks[i].out) expect(between(arrives(cs[i - 1]), leaves(cs[i])), `${ch}: ${s} at ${i}`).toBeLessThan(2.5)
      // And inside a piece nothing turns so sharply that it would look like a corner.
      for (const [i, c] of cs.entries()) { const ps = trail([c], 4); for (let j = 2; j < ps.length; j++) expect(between(angle(ps[j - 2], ps[j - 1]), angle(ps[j - 1], ps[j])), `${ch}: ${s}, inside ${i}`).toBeLessThan(48) }
    }
  })
  it('every corner is one on purpose: a point, a stem gone back over, or two straight lines', () => {
    for (const [ch, s] of LINES) for (const k of readStroke(s).at) if (k.in !== k.out && k.in !== null && k.out !== null) expect(between(k.in, k.out), `${ch}: ${s}`).toBeGreaterThan(45)
  })
  it('lean the same: every straight stem of a hand is at its slant', () => {
    for (const l of LETTERS) for (const s of ways(l)[0].strokes) for (const c of s.of) {
      const chord = angle(c[0], c[3]), slant = 90 - (Math.atan(LEAN[l.hand]) * 180) / Math.PI
      const straight = Math.hypot(c[3].x - c[0].x, c[3].y - c[0].y) / length(trail([c], 3)) > 0.9999
      if (straight && s.kind === 'stroke' && Math.abs(c[3].y - c[0].y) > 60 && between(chord, slant) + between(chord, slant - 180) < 182.1 && !/[vwxyzkAKMNVWXYZR1247]/.test(l.ch)) expect(Math.min(between(chord, slant), between(chord, slant - 180)), l.id).toBeLessThan(1.2)
    }
  })
  it('have ovals about as wide as each other', () => {
    const wide = (ch: string) => { const p = trail(cubics(readStroke(LOWER[ch].body).at.slice(2, 5))); return box(p).r - box(p).l }
    const all = [...'adgqo'].map(wide)
    expect(Math.max(...all) - Math.min(...all)).toBeLessThan(6)
  })
  it('say how to write them, in a few short sentences', () => {
    for (const l of LETTERS) {
      expect(l.steps, l.id).toMatch(/^[A-Z].*\.$/); expect(l.steps).not.toMatch(/!|—|→|undefined/)
      const each = l.steps.split('. ')
      expect(each.length, l.id).toBeGreaterThanOrEqual(1); expect(each.length, l.id).toBeLessThanOrEqual(5)
      expect(l.steps.split(' ').length, l.id).toBeLessThanOrEqual(44); for (const e of each) expect(e.split(' ').length, `${l.id}: ${e}`).toBeLessThanOrEqual(22)
    }
    const all = LETTERS.map((l) => l.steps).join(' ')
    expect(all).not.toMatch(/swing out/i)
    for (const s of SETS.filter((x) => x.hand === 'cursive')) expect(s.groups.flatMap((g) => g.of).filter((l) => /wing up to the right/.test(l.steps)).length, s.title).toBeGreaterThan(8)
    // Off a stem it's said which way around, and a slant that starts elsewhere says where.
    for (const id of ['p.B', 'p.D', 'p.P', 'p.R', 'p.3', 'p.5', 'c.B', 'c.P', 'c.R']) expect(letterById(`hand.${id}`)!.steps, id).toMatch(/[Gg]o around to the right/)
    for (const id of ['p.x', 'p.X', 'c.x', 'c.X']) expect(letterById(`hand.${id}`)!.steps, id).toContain('from the top right')
    expect(new Set(LETTERS.filter((l) => l.hand === 'cursive' && l.ch === l.ch.toLowerCase()).map((l) => l.steps)).size).toBe(26)
  })
})

describe('joined', () => {
  const main = (text: string) => write(text, 'cursive').strokes[0]
  it('a word is one line, without a break or a kink, then its dots and crosses', () => {
    for (const a of AZ) for (const b of AZ) {
      const s = write(a + b, 'cursive').strokes, of = s[0].of
      expect(s.filter((x) => x.kind === 'stroke'), a + b).toHaveLength(1); expect(s[0].kind).toBe('stroke')
      for (let i = 1; i < of.length; i++) expect(Math.hypot(of[i][0].x - of[i - 1][3].x, of[i][0].y - of[i - 1][3].y), a + b).toBeLessThan(1e-9)
    }
  })
  it('b, o, v and w are left high, and everything else from the base line', () => {
    for (const a of AZ) {
      const end = readStroke(LOWER[a].body).at.at(-1)!
      if ('bovw'.includes(a)) { expect(LOWER[a].out, a).toBe('high'); expect(end.y, a).toBeGreaterThan(75); expect(LOWER[a].dip, a).toBeDefined() } else { expect(LOWER[a].out, a).not.toBe('high'); expect(Math.abs(end.y), a).toBeLessThan(6) }
    }
  })
  it('the line between comes from the height one is left at to the height the next begins at, and never backs up', () => {
    for (const a of AZ) for (const b of AZ) {
      const of = main(a + b).of, n = readStroke(LOWER[a].body).at.length, link = of[n], ps = trail([link]), dip = LOWER[b].in === 'eye' && LOWER[a].out === 'high', first = readStroke(LOWER[b].body).at[0], what = a + b
      expect(link[0].y, what).toBeCloseTo(dip ? knots(LOWER[a].dip!)[0].y : readStroke(LOWER[a].body).at.at(-1)!.y, 6)
      expect(link[3].y, what).toBeCloseTo(dip ? 81 : first.y, 6)
      expect(link[3].x - link[0].x, what).toBeGreaterThan(35); expect(link[3].x - link[0].x, what).toBeLessThan(150)
      for (let i = 1; i < ps.length; i++) expect(ps[i].x - ps[i - 1].x, what).toBeGreaterThan(-1.2)
      // From high up it stays high: only an e has it dip.
      if (LOWER[a].out === 'high') expect(box(ps).b, what).toBeGreaterThan(dip ? 55 : 75)
    }
  })
  it('letters stand clear of each other, and not far off', () => {
    /** Where the letters of a word stand, by the bottoms of their bodies. */
    for (const a of 'acdehiklmnotu') for (const b of 'acdehiklmnotu') {
      const two = write(a + b, 'cursive').width, one = write(a, 'cursive').width + write(b, 'cursive').width
      expect(two, a + b).toBeLessThan(one + 5); expect(two, a + b).toBeGreaterThan(one * 0.62)
    }
  })
  it('a capital joins, or the word starts afresh beside it', () => {
    for (const [ch, c] of Object.entries(CAPITALS)) {
      const alone = ways(letterById(`hand.c.${ch}`)!)[0].strokes.filter((s) => s.kind === 'stroke').length, word = write(`${ch}an`, 'cursive').strokes.filter((s) => s.kind === 'stroke').length
      expect(word, ch).toBe(c.out ? alone : alone + 1)
    }
    expect(Object.keys(CAPITALS).filter((c) => CAPITALS[c].out).sort().join('')).toBe('ACEHJKMNRUXYZ')
  })
  it('nothing tall runs into the capital before it, unless it’s joined to it there', () => {
    for (const C of Object.keys(CAPITALS)) for (const c of 'bdfhklt') {
      const s = write(C + c, 'cursive').strokes, n = ways(letterById(`hand.c.${C}`)!)[0].strokes.length
      // Above the middle line, the capital's own strokes and the letter's: apart by index where the word starts afresh, and by the line's own pieces where it doesn't.
      const fresh = CAPITALS[C].out === null, cap = readStroke(CAPITALS[C].strokes.filter((x) => !x.startsWith('cross')).at(-1)!).at.length - 1
      const high = (ps: Pt[]) => ps.filter((p) => p.y > 105), main = s.findIndex((x, i) => x.kind === 'stroke' && (fresh ? i === n : x.of.length > cap + 2))
      const mine = high([...s[main].of.slice(fresh ? 0 : cap + 1).flatMap((x) => trail([x], 5)), ...(c === 't' ? trail(s.at(-1)!.of, 5) : [])])
      const its = high([...s.filter((_, i) => i !== main && !(c === 't' && i === s.length - 1)).flatMap((x) => trail(x.of, 5)), ...(fresh ? [] : trail(s[main].of.slice(0, cap), 5))])
      expect(mine.length, C + c).toBeGreaterThan(5)
      for (const p of mine) for (const q of its) if (Math.hypot(p.x - q.x, p.y - q.y) < 15) throw new Error(`${C}${c}: ${Math.round(Math.hypot(p.x - q.x, p.y - q.y))} apart at ${Math.round(p.x)}, ${Math.round(p.y)}`)
    }
  })
  it('a stop stands clear, to the right of the last letter’s tail', () => {
    for (const s of SENTENCES) {
      const of = write(s.text, 'cursive').strokes, dot = of.findLast((x) => x.kind === 'dot')!.of[0][0], rest = of.filter((x) => x.kind !== 'dot').flatMap((x) => trail(x.of)).filter((p) => p.y < 100)
      const tail = Math.max(...rest.map((p) => p.x))
      expect(dot.y, s.id).toBe(3); expect(dot.x - tail, s.id).toBeGreaterThan(8); expect(dot.x - tail, s.id).toBeLessThan(30)
    }
  })
  it('the H leaves its second stem near the middle line, and not like a small h', () => {
    const line = trail(ways(letterById('hand.c.H')!)[0].strokes[1].of, 4), foot = line.findIndex((p) => p.y < 1), stem = (p: Pt) => p.x - LEAN.cursive * p.y, away = line.slice(foot).find((p) => Math.abs(stem(p) - stem(line[foot])) > 6)!
    expect(away.y).toBeGreaterThan(70); expect(away.y).toBeLessThan(105)
  })
  it('the two leads of a letter alone are soft, and nothing else is', () => {
    expect(ways(letterById('hand.c.a')!)[0].strokes[0].soft).toEqual([1, 1]); expect(ways(letterById('hand.p.a')!)[0].strokes[0].soft).toEqual([0, 0])
    expect(ways(letterById('hand.c.M')!)[0].strokes[0].soft).toEqual([0, 1]); expect(ways(letterById('hand.c.O')!)[0].strokes[0].soft).toEqual([0, 0])
  })
})

describe('what there is to copy', () => {
  it('has its own name each, and only what both hands can write', () => {
    expect(new Set(SHEETS.map((s) => s.id)).size).toBe(SHEETS.length)
    for (const s of SHEETS) {
      expect(sheetById(s.id)).toBe(s); expect(s.id).toMatch(/^hand\.[jwsf]\.[a-z-]+$/); expect(s.text, s.id).toMatch(/^[A-Za-z][A-Za-z ,.]*$/)
      for (const hand of ['print', 'cursive'] as const) for (const st of write(s.text, hand).strokes) for (const p of trail(st.of, 20)) { expect(Number.isFinite(p.x + p.y), s.id).toBe(true); expect(p.y).toBeGreaterThan(-104); expect(p.y).toBeLessThan(204) }
    }
  })
  it('pairs are two letters with a tip, sentences end in a stop, and a copy is about a minute long', () => {
    for (const p of PAIRS) { expect(p.text).toMatch(/^[a-z]{2}$/); expect(p.tip!.length).toBeLessThan(80) }
    for (const high of 'bovw') expect(PAIRS.some((p) => p.text[0] === high), high).toBe(true)
    for (const s of SENTENCES) { expect(s.text).toMatch(/^[A-Z].*\.$/); expect(s.text.length).toBeLessThan(48) }
    for (const s of COPIES) { const n = s.text.replace(/[^A-Za-z]/g, '').length; expect(n).toBeGreaterThan(95); expect(n).toBeLessThan(135) }
    const all = [...PAIRS, ...WORDS, ...SENTENCES].map((s) => s.text.toLowerCase()).join('')
    for (const ch of AZ) expect(all, ch).toContain(ch)
  })
})

describe('the numbers and arrows', () => {
  it('one number a stroke, near where it starts, and arrows that go its way, none on a line', () => {
    for (const l of LETTERS) {
      const s = ways(l)[0], g = guide(s), ink = s.strokes.flatMap((x) => trail(x.of, 4))
      expect(g.numbers.map((n) => n.n), l.id).toEqual(s.strokes.map((_, i) => i + 1))
      g.numbers.forEach((n, i) => { const p = s.strokes[i].of[0][0]; expect(Math.hypot(n.x - p.x, n.y - p.y)).toBeLessThan(25) })
      expect(g.arrows.length, l.id).toBeGreaterThan(0); expect(g.arrows.length, l.id).toBeLessThan(10)
      for (const a of g.arrows) expect(Math.min(...ink.map((p) => Math.hypot(p.x - a.x, p.y - a.y))), l.id).toBeGreaterThan(6)
    }
  })
})
