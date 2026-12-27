// What's said of a letter, held against that letter: every model, turned over,
// leaned, moved, stretched and written backward, and no sentence that its own
// steps or its own lines speak against.

import { describe, expect, it } from 'vitest'
import { LETTERS, ways, type Letter } from '../../gen/hand/bank.ts'
import type { Pt } from '../../gen/hand/curve.ts'
import { trail } from '../../gen/hand/curve.ts'
import { back, L, mirrored, written } from '../../subjects/hand/hands.ts'
import { judge, type Verdict } from '../../subjects/hand/judge.ts'
import { BOTH, says, trySays } from './words.ts'

const model = (l: Letter): Pt[][] => ways(l)[0].strokes.map((s) => trail(s.of, 4))
/** How high and how low the model goes, without its dot. */
const lines = (l: Letter) => { const ys = ways(l)[0].strokes.filter((s) => s.kind !== 'dot').flatMap((s) => trail(s.of)).map((p) => p.y); return { top: Math.max(...ys), foot: Math.min(...ys) } }

/** Every sentence that names a line, a shape or a way must fit the letter it's said of. */
function fair(l: Letter, said: string) {
  const { top, foot } = lines(l), what = `${l.id}: ${said}`, is = (re: RegExp, ok: boolean) => { if (re.test(said)) expect(ok, what).toBe(true) }
  is(/way up to the top line|Stop at the top line/, top > 190)
  is(/partway to the top line|before the top line/, top > 115 && top < 185)
  is(/way up to the middle line|Stop at the middle line/, top < 115)
  is(/the base line/, foot > -10); is(/above the tail/, foot < -90)
  is(/Start at the top line/, /top line/.test(l.steps)); is(/Start at the middle line/, /middle line/.test(l.steps) && !/^Start at the top/.test(l.steps))
  is(/go left/i, /\bleft\b.*\baround\b/.test(l.steps) && l.ch !== 'e'); is(/^Go left first| Go left first/, /^[^.]*\.? ?[^.]*\bleft\b/.test(l.steps) && !/^[^.]*\bright\b/.test(l.steps))
  is(/Start across to the right/, l.ch === 'e')
  is(/oval/, /[adgoqOQ0]/.test(l.ch) || l.id === 'hand.c.A'); is(/round part/, /[bpBDP689]/.test(l.ch))
  is(/\bcane\b/, /cane/.test(l.steps)); is(/\bwave\b/, /wave/.test(l.steps)); is(/slant/, /slant/i.test(l.steps)); is(/\bbar\b/, /Cross it|Add the|Join them/.test(l.steps))
  expect(said, what).not.toMatch(/arrow|where the 1|goes around the other way/)
}
const look = (l: Letter, ink: Pt[][]): { v: Verdict | null; said: string } => { const v = judge(ink, l), said = says(v, l).join(' '); if (v) fair(l, said); return { v, said } }
const each = (change: (m: Pt[][]) => Pt[][], see: (l: Letter, x: { v: Verdict | null; said: string }) => void) => { for (const l of LETTERS) see(l, look(l, change(model(l)))) }

/** Turned over, these are themselves, or as near as makes no odds. */
const EVEN = /^(p\.[xTIHAXY1])$/
describe('no sentence is against the letter it’s said of', () => {
  it('as it is: something right, and nothing to try', () => each((m) => m, (l, { v, said }) => { expect(v?.look, l.id).toBeNull(); expect(said).not.toBe(BOTH) }))
  it('turned over: it faces or goes the other way, or nothing is said', () => each(mirrored, (l, { v, said }) => {
    const id = l.id.slice(5)
    if (EVEN.test(id)) { expect(v?.look, id).toBeNull(); return }
    if (v) expect(id.endsWith('Q') ? ['cross'] : ['flipped', 'way'], `${id}: ${said}`).toContain(v.look?.what)
    expect(said, id).not.toContain('usual way')
  }))
  it('leaned further: cursive is told less, and never more', () => each((m) => written(m, { lean: 0.55 }), (l, { v, said }) => {
    expect(v?.look?.what, l.id).toBe(l.hand === 'cursive' ? 'over' : undefined); expect(said, l.id).not.toMatch(/to the right|other way/)
    if (l.hand === 'cursive') expect(said, l.id).toContain('Lean it a little less.')
  }))
  it('leaned back: to the right, or straighter, and never less', () => each((m) => written(m, { lean: -0.5 }), (l, { v, said }) => { expect(v?.look?.what, l.id).toBe('lean'); expect(said, l.id).toContain(l.hand === 'cursive' ? 'Lean it to the right' : 'straighter') }))
  it('above the line: down, and with a tail it’s the part above it', () => each((m) => written(m, { dy: 32 }), (l, { v, said }) => { expect(v?.look?.what, l.id).toBe('floats'); expect(said, l.id).toMatch(lines(l).foot < -90 ? /above the tail sits a little high/ : /down to the base line/); expect(said).not.toMatch(/a little (low|below)/) }))
  it('under the line: up, and the same of a tail', () => each((m) => written(m, { dy: -32 }), (l, { v, said }) => { expect(v?.look?.what, l.id).toBe('sinks'); expect(said, l.id).toMatch(lines(l).foot < -90 ? /above the tail sits a little low/ : /Stop at the base line/); expect(said).not.toMatch(/a little (high|above)/) }))
  it('too tall: which line it stops at, or before', () => each((m) => written(m, { size: 1.5 }), (l, { v, said }) => { expect(v?.look?.what, l.id).toBe('tall'); expect(said, l.id).toContain('Stop ') }))
  it('too short: which line it goes to, or toward', () => each((m) => written(m, { size: 0.6 }), (l, { v, said }) => { expect(v?.look?.what, l.id).toBe('small'); expect(said, l.id).toMatch(/Go (all the way up|a little higher)/) }))
  it('every stroke backward: it goes the other way, and never the usual one', () => each(back, (l, { v, said }) => { expect(['way', 'stem'], `${l.id}: ${said}`).toContain(v?.look?.what); expect(said, l.id).not.toContain('usual way') }))
  it('one stroke backward, or one that isn’t there', () => {
    for (const l of LETTERS) { const m = model(l); if (m.length > 1) m.forEach((_, i) => { look(l, m.map((s, j) => (i === j ? [...s].reverse() : s))); look(l, m.filter((_, j) => j !== i)) }) }
  })
})

it('a t is told of the space between the lines, both ways', () => { for (const id of ['p.t', 'c.t']) { expect(trySays('small', L(id))).toBe('Go a little higher, partway to the top line.'); expect(trySays('tall', L(id))).toBe('Stop before the top line.') } })
it('an e goes across first, and what closes is named for what it is', () => {
  for (const id of ['p.e', 'c.e']) expect(trySays('way', L(id))).toBe('Start across to the right, then go up and around.')
  for (const id of ['p.B', 'p.D', 'p.P', 'c.B']) { expect(trySays('open', L(id))).toContain('Close the round part.'); expect(says({ good: 'closed', look: null }, L(id))).toEqual(['The round part closes.']) }
  expect(trySays('open', L('p.a'))).toContain('Close the oval.')
  expect(trySays('way', L('c.G'))).toBe('Yours goes the other way.')
})
