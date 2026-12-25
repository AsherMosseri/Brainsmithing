// Independent answers for strand 20. Right triangles are measured with a
// computer's own sines and cosines, not the table in the question, and circles
// by putting places on one and measuring the angles there.

import { frac } from '../../frac.ts'
import { exactly, near, valueAt } from './algebra.ts'
import { angleAt, areaOf, close, count, cross, halfOf, isEqual, onRing, real, seek, seen, toPlaces, wholeRoot, type Frac, type P } from './figure.ts'
import { read, whole, type Checker, type Truth } from './read.ts'
import { STORIES } from './story.ts'
import { all, find, solveX, withX } from './see.ts'

const RAD = Math.PI / 180
const FUNCTION: Record<string, (deg: number) => number> = { sin: (d) => Math.sin(d * RAD), cos: (d) => Math.cos(d * RAD), tan: (d) => Math.tan(d * RAD) }
/** An exact length whose square is this fraction. */
const rootOf = (p: number, q = 1): Truth => (answer) => { const v = valueAt(answer); return v > 0n && near((v * v) / valueAt('1'), valueAt(`${p}/${q}`)) }
/** A label like "6√2" squared. */
const squareOf = (label: string): number => Math.round(real(label) ** 2)

/** A right triangle's letters: its square corner and the other two; and its marked angle, if it has one. */
function rightOne(d: string) {
  const [name] = find(d, /^Triangle ([A-Z]{3})\./), f = seen(d), [corner] = f.square
  if (f.square.length !== 1) throw new Error('no right angle')
  const others = [...name].filter((c) => c !== corner)
  return { f, corner, others, over: (c: string) => others.find((x) => x !== c)! }
}
/** How long a side is next to the longest one, from an angle at c: 1 for the longest side itself. */
const shareOf = (side: string, c: string, corner: string, deg: number): number => (!side.includes(corner) ? 1 : side.includes(c) ? Math.cos(deg * RAD) : Math.sin(deg * RAD))
/** The two sides that meet at the first corner of a triangle, when they're equal. */
const twin = (d: string): { f: ReturnType<typeof seen>; A: string; B: string; C: string; leg: string } => {
  const [A, B, C] = find(d, /^Triangle ([A-Z])([A-Z])([A-Z])\./), f = seen(d)
  if (f.square.length || !isEqual(f, A + B, A + C)) throw new Error('no two equal sides')
  return { f, A, B, C, leg: f.has(A + B) ? A + B : A + C }
}
/** The whole degree whose function is on either side of a value. */
const nearest = (f: string, v: number): Frac => seek((k) => { const [a, b] = [FUNCTION[f](k - 0.5), FUNCTION[f](k + 0.5)]; return Math.min(a, b) < v && v < Math.max(a, b) }, 1, 89)
/** An angle from an arc's size, measured: A at 0, B that far on, and the corner on what's left of the circle. */
const inscribed = (arc: number): number => angleAt(onRing(0), onRing(arc + (360 - arc) * 0.37), onRing(arc))
const same = (a: number, b: number) => Math.abs(a - b) < 1e-6
const arcFor = (angle: number): Frac => seek((k) => same(inscribed(k), angle), 1, 359)
const arcs = (d: string): { from: string; to: string; label: string }[] => all(d, /The arc from ([A-Z]) to ([A-Z])(?:, (?:not )?through [^,]+(?:, [A-Z])*,)? is (?:marked )?([^.]+?)\.(?= |$)/).map(([from, to, label]) => ({ from, to, label: label.replace(/°$/, '').replace(/^\((.+)\)$/, '$1') }))
const onCircle = (d: string, names: string) => find(d, new RegExp(`^(${names}) are on a circle`))
/** An angle at C is half of the short arc only from the far side of it, so the words have to say that's where C is. */
const farSide = (d: string) => find(d, /C is on the longer arc from A to B\./)
/** Four places on a circle whose arcs, in order from A, are these. */
const four = (p: number, q: number, r: number): Record<string, P> => ({ A: onRing(0), B: onRing(p), C: onRing(p + q), D: onRing(p + q + r) })
const SQUARE = /^ABCD is a four-sided shape with every corner on a circle\./

export const CHECK_S20: Record<string, Checker> = {
  'ma.s20.01': (p, d) => read(p, [[/^How long is ([A-Z]{2})(, in simplest radical form)?\?$/, (want, exact): Truth => {
    const { f, corner, others } = rightOne(d), at = others.find((c) => f.hasAngle(c) && /^(30|45|60)$/.test(f.angle(c)))
    if (!at) throw new Error('no angle given')
    // Each side squared, next to the longest one squared: 1, 1/2, 1/4 or 3/4.
    const deg = count(f.angle(at)), part = (side: string) => Math.round(4 * shareOf(side, at, corner, deg) ** 2), known = [others.join(''), others[0] + corner, others[1] + corner].find((s) => f.has(s) && f.side(s) !== '?')!, sq = squareOf(f.side(known)) * part(want), under = part(known)
    return exact ? rootOf(sq, under) : wholeRoot(sq / under)
  }]]),
  'ma.s20.02': (p, d) => read(p, [
    [/^What is (sin|cos|tan) ([A-Z]), as a fraction in lowest terms\?$/, (fn, at) => {
      const { f, corner, others, over } = rightOne(d), sides = [over(at) + corner, at + corner, others.join('')]
      // The missing side is found by trying every whole number.
      const withK = (k: number) => sides.map((s) => (f.has(s) ? count(f.side(s)) : k)), [a, b, c] = withK(Array.from({ length: 60 }, (_, i) => i + 1).find((k) => { const [x, y, z] = withK(k); return x * x + y * y === z * z })!)
      return fn === 'sin' ? frac(a, c) : fn === 'cos' ? frac(b, c) : frac(a, b)
    }],
    [/^x is between 0 and 90, and (sin|cos) x° = (sin|cos) (\d+)°\. What number is x\?$/, (f, g, k) => seek((x) => close(FUNCTION[f](x), FUNCTION[g](+k)), 1, 89)],
    [/^(?:A is an acute angle of a right triangle, and|In a right triangle with acute angles A and B,) (sin|cos|tan) A = (\d+)\/(\d+)\. What is (sin|cos|tan) ([AB]), as a fraction in lowest terms\?$/, (f, u, v, g, at) => {
      // Every right triangle with whole sides up to 60 whose first angle fits: they're all the same shape.
      const out = new Set<string>()
      for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) { const c = Math.sqrt(a * a + b * b); if (!Number.isInteger(c)) continue; const is = (fn: string, x: number, y: number) => (fn === 'sin' ? frac(x, c) : fn === 'cos' ? frac(y, c) : frac(x, y)), have = is(f, a, b); if (have.p === frac(+u, +v).p && have.q === frac(+u, +v).q) { const w = at === 'A' ? is(g, a, b) : is(g, b, a); out.add(`${w.p}/${w.q}`) } }
      if (out.size !== 1) throw new Error(`${out.size} values fit`)
      const [x, y] = [...out][0].split('/').map(Number)
      return frac(x, y)
    }],
  ]),
  'ma.s20.03': (p, d) => read(p, [[/^Find x to the nearest tenth\. A calculator is fine\. Use sin (\d+)° = ([\d.]+), cos \1° = ([\d.]+) and tan \1° = ([\d.]+)\.$/, (deg, ...given) => {
    for (const [i, fn] of ['sin', 'cos', 'tan'].entries()) if (FUNCTION[fn](+deg).toFixed(3) !== given[i]) throw new Error(`${fn} ${deg}° isn't ${given[i]}`)
    if (/is a right angle/.test(d)) {
      const { f, corner, others } = rightOne(d), at = others.find((c) => f.hasAngle(c))!, sides = [others.join(''), others[0] + corner, others[1] + corner], known = sides.find((s) => f.has(s) && f.side(s) !== 'x')!, want = sides.find((s) => f.has(s) && f.side(s) === 'x')!
      if (f.angle(at) !== deg) throw new Error('another angle')
      return toPlaces((count(f.side(known)) / shareOf(known, at, corner, +deg)) * shareOf(want, at, corner, +deg), 1)
    }
    // Two equal sides, built with the third side flat: the top is over its middle.
    const { f, B, C, leg } = twin(d)
    if (f.angle(f.hasAngle(B) ? B : C) !== deg) throw new Error('another angle')
    return f.side(leg) === 'x' ? toPlaces(count(f.side(B + C)) / (2 * Math.cos(+deg * RAD)), 1) : toPlaces(2 * count(f.side(leg)) * Math.cos(+deg * RAD), 1)
  }]]),
  'ma.s20.04': (p, d) => read(p, [
    [/^(sin|cos|tan) ([A-Z]) is(?: about)? (\S+)\. Use the table\. (?:How many degrees is angle \2|Which of its angles is \2 closest to, in degrees)\?$/, (fn, at, v) => {
      const rows = [at, fn].map((r) => find(d, new RegExp(`The ${r} row: (.+?)\\.(?= The|$)`))[0].split(', ')), off = rows[1].map((x) => Math.abs(Number(x) - real(v))), i = off.indexOf(Math.min(...off))
      if (rows[0].some((x, k) => FUNCTION[fn](parseInt(x)).toFixed(3) !== rows[1][k])) throw new Error('the table is wrong')
      return whole(parseInt(rows[0][i]))
    }],
    [/^(sin|cos|tan) A = ([\d.]+)\. Use a calculator\. What is angle A, to the nearest degree\?$/, (fn, v) => nearest(fn, Number(v))],
    [/^Use a calculator\. What is angle ([A-Z]), to the nearest degree\?$/, (at) => {
      if (/is a right angle/.test(d)) { const { f, corner, others, over } = rightOne(d), opp = over(at) + corner, next = at + corner, long = others.join(''), n = (s: string) => count(f.side(s)); return !f.has(next) ? nearest('sin', n(opp) / n(long)) : !f.has(opp) ? nearest('cos', n(next) / n(long)) : nearest('tan', n(opp) / n(next)) }
      const { f, A, B, C, leg } = twin(d), [s, w] = [count(f.side(leg)), count(f.side(B + C))], top: P = { x: w / 2, y: Math.sqrt(s * s - (w * w) / 4) }, at2 = { [A]: top, [B]: { x: 0, y: 0 }, [C]: { x: w, y: 0 } }, [u, v] = [A, B, C].filter((c) => c !== at)
      return whole(Math.round(angleAt(at2[u], at2[at], at2[v])))
    }],
  ]),
  'ma.s20.05': STORIES['ma.s20.05'].check,
  'ma.s20.06': (p, d) => {
    /** Built from its two sides and the angle between them, and measured. */
    const built = (): { area: number; deg: number; f: ReturnType<typeof seen>; sides: [string, string] } => { const [A, B, C] = find(d, /^Triangle ([A-Z])([A-Z])([A-Z])\./), f = seen(d), deg = count(f.angle(C)), n = (s: string) => (f.side(s) === 'x' ? 1 : count(f.side(s))), [a, b] = [n(B + C), n(A + C)]; return { f, deg, sides: [B + C, A + C], area: areaOf([{ x: 0, y: 0 }, { x: b, y: 0 }, { x: a * Math.cos(deg * RAD), y: a * Math.sin(deg * RAD) }]) } }
    const given = (deg: string, v: string) => { if (Math.abs(FUNCTION.sin(+deg) - real(v)) > 0.0005 || !close(FUNCTION.sin(+deg), FUNCTION.sin(built().deg))) throw new Error('not that sine') }
    return read(p, [
      [/^What is the triangle’s area, in square units\? Use sin (\d+)° = (.+)\.$/, (k, v) => { given(k, v); return halfOf(built().area) }],
      [/^What is the triangle’s area, to the nearest tenth\? A calculator is fine\. Use sin (\d+)° = (.+)\.$/, (k, v) => { given(k, v); return toPlaces(built().area, 1) }],
      [/^What is the triangle’s area, in simplest radical form\? Use sin (\d+)° = (.+)\.$/, (k, v) => { given(k, v); return rootOf(Math.round(4 * built().area ** 2), 4) }],
      [/^The triangle’s area is (\d+) square units\. How long is the side marked x\? Use sin (\d+)° = (.+)\.$/, (area, k, v) => { given(k, v); const one = built().area; return seek((x) => close(one * x, +area)) }],
    ])
  },
  'ma.s20.07': (p, d) => read(p, [
    [/^O is the center\. How many degrees is angle (AOB|ACB)\?$/, (want) => {
      onCircle(d, 'A, B and C'); farSide(d)
      const f = seen(d)
      if (f.hasAngle('OAB')) { const arc = seek((k) => same(angleAt(onRing(0), onRing(k), { x: 0, y: 0 }), count(f.angle('OAB'))), 1, 179); return whole(Math.round(inscribed(Number(arc.p)))) }
      return want === 'AOB' ? arcFor(count(f.angle('C'))) : whole(Math.round(inscribed(count(f.angle('O')))))
    }],
    [/^How many degrees is (angle ACB|the arc from A to B, the one without C)\?$/, (want) => { onCircle(d, 'A, B and C'); const [arc] = arcs(d); return want === 'angle ACB' ? whole(Math.round(inscribed(count(arc.label)))) : arcFor(count(seen(d).angle('C'))) }],
    [/^AB goes through the center, O\. How many degrees is angle B\?$/, () => { onCircle(d, 'A, B and C'); const a = count(seen(d).angle('A')), [A, B] = [onRing(180), onRing(0)], t = seek((k) => same(angleAt(B, A, onRing(k)), a), 1, 179); return whole(Math.round(angleAt(A, B, onRing(Number(t.p))))) }],
    [/^How many degrees is (angle ADB|the arc from A to B, the one without C and D)\?$/, (want) => { find(d, /^A, B, D and C are on a circle, in that order around it\./); const arc = arcFor(count(seen(d).angle('C'))); return want === 'angle ADB' ? whole(Math.round(inscribed(Number(arc.p)))) : arc }],
    [/^O is the center\. What is x\?$/, () => { onCircle(d, 'A, B and C'); farSide(d); const f = seen(d), whole = f.hasAngle('AOB') ? f.angle('AOB') : f.hasAngle('O') ? f.angle('O') : arcs(d)[0].label; return solveX((x) => { const arc = withX(whole, x); return arc > 0 && arc < 180 && same(inscribed(arc), withX(f.angle('C'), x)) }) }],
  ]),
  'ma.s20.08': (p, d) => read(p, [
    [/^How long is E([A-D])\?$/, (want) => { find(d, /^(Chords AB and CD cross at E)\./); const f = seen(d), mate = { A: 'B', B: 'A', C: 'D', D: 'C' }[want]!, others = 'AB'.includes(want) ? ['C', 'D'] : ['A', 'B'], n = (c: string) => count(f.side(`E${c}`)); return seek((k) => k * n(mate) === n(others[0]) * n(others[1])) }],
    [/^PA and PB touch the circle at A and B\. (?:How long is PB|What is x)\?$/, () => { const f = seen(d); return f.side('PB') === '?' ? whole(count(f.side('PA'))) : solveX((x) => withX(f.side('PB'), x) === count(f.side('PA'))) }],
    [/^How long is (CD|PD, the whole way from P)\?$/, (want) => { find(d, /^(A line from P meets a circle at A, then B)\./); const f = seen(d), n = (s: string) => count(f.side(s)), far = seek((k) => k * n('PC') === n('PA') * (n('PA') + n('AB'))); return want === 'CD' ? whole(Number(far.p) - n('PC')) : far }],
    [/^PT touches the circle at T\. (?:How long is (?:PT|AB)|What is x)\?$/, () => { find(d, /(Another line from P meets the circle at A, then B)\./); const f = seen(d), n = (s: string, k: number) => (/^\d+$/.test(f.side(s)) ? count(f.side(s)) : k); return seek((k) => n('PT', k) ** 2 === n('PA', k) * (n('PA', k) + n('AB', k)), 1, 2000) }],
    [/^PT touches the circle at T, and O is the center\. How long is (?:OT|PT|OP)\?$/, () => { const f = seen(d), n = (s: string, k: number) => (f.side(s) === '?' ? k : count(f.side(s))); return seek((k) => same(angleAt({ x: 0, y: n('OT', k) }, { x: 0, y: 0 }, { x: n('PT', k), y: 0 }), 90) && n('OT', k) ** 2 + n('PT', k) ** 2 === n('OP', k) ** 2) }],
    [/^Chords AB and CD cross at E\. How many degrees is angle AEC\?$/, () => { const by = arcs(d), p1 = count(by.find((a) => a.from === 'A')!.label), q1 = count(by.find((a) => a.from === 'B')!.label), at = { A: onRing(0), C: onRing(p1), B: onRing(p1 + 40), D: onRing(p1 + 40 + q1) }; return whole(Math.round(angleAt(at.A, cross(at.A, at.B, at.C, at.D), at.C))) }],
    [/^How many degrees is angle P\?$/, () => { const by = arcs(d), near1 = count(by.find((a) => a.from === 'C')!.label), far = count(by.find((a) => a.from === 'B')!.label), at = { C: onRing(-near1 / 2), A: onRing(near1 / 2), B: onRing(180 - far / 2), D: onRing(180 + far / 2) }; return whole(Math.round(angleAt(at.B, cross(at.A, at.B, at.C, at.D), at.D))) }],
  ]),
  'ma.s20.09': (p) => read(p, [
    [/^Write (\d+)° in radians, in terms of π\.$/, (k) => (answer) => near(valueAt(answer) * 180n, valueAt(`${k}π`))],
    [/^Write (.+) radians in degrees\. Give just the number\.$/, (r) => seek((k) => near(valueAt(r) * 180n, valueAt(`${k}π`)))],
    [/^An arc is ([\d.]+) long on a circle with radius (\d+)\. How many radians is its angle(?:, as a decimal)?\?$/, (a, r) => exactly(valueAt(`${a}/${r}`))],
    [/^A circle has radius (\d+)\. How long is the arc of a (.+) radian angle, in terms of π\?$/, (r, t) => (answer) => near(valueAt(`(${answer})/(2π · ${r})`), valueAt(`(${t})/(2π)`))],
    [/^A slice of a circle has radius (\d+) and angle (.+) radians\. What is its area, in terms of π\?$/, (r, t) => (answer) => near(valueAt(`(${answer})/(π · ${r}^2)`), valueAt(`(${t})/(2π)`))],
  ]),
  'ma.s20.10': (p, d) => read(p, [
    [/^In order around it, a shape’s angles are (\d+)°, (\d+)°, (\d+)° and (\d+)°\. Can a circle go through all four corners\?$/, (...s) => { const [a, b, c, e] = s.map(Number); if (a + b + c + e !== 360) throw new Error('not 360°'); return a + c === b + e }],
    [/^(?:BC goes on past C to E\. (?:Angle DCE is (\d+)°\. )?)?How many degrees is angle ([A-D]|DCE)\?$/, (outer, want) => {
      find(d, new RegExp(`(${SQUARE.source.slice(1)})`))
      if (outer !== undefined && seen(d).angle('DCE') !== outer) throw new Error('the picture has another angle outside')
      const f = seen(d), by = arcs(d), known = (on: string) => ((on !== 'DCE' || /Angle DCE/.test(d)) && f.hasAngle(on) && f.angle(on) !== '?' ? count(f.angle(on)) : null)
      const inside = (at: Record<string, P>, c: string) => { const i = 'ABCD'.indexOf(c); return Math.round(angleAt(at['ABCD'[(i + 3) % 4]], at[c], at['ABCD'[(i + 1) % 4]])) }
      if (by.length) { const arc = (c: string) => by.find((a) => a.from === c), sizes = [...'ABCD'].map((c) => (arc(c) ? count(arc(c)!.label) : null)), free = sizes.filter((x) => x === null).length, rest = 360 - sizes.reduce<number>((s, x) => s + (x ?? 0), 0), all4 = sizes.map((x) => x ?? rest / free); return whole(inside(four(all4[0], all4[1], all4[2]), want)) }
      if (/AC is drawn across it/.test(d)) { const [cd, da] = [2 * known('DAC')!, 2 * known('ACD')!]; return whole(inside(four((360 - cd - da) / 2, (360 - cd - da) / 2, cd), want)) }
      // Arcs that give one known corner its size; the shape's other corners don't change the one across.
      const [c, size] = [...'ABCD'].flatMap((k): [string, number][] => { const v = k === 'C' && known('DCE') !== null ? 180 - known('DCE')! : known(k); return v === null ? [] : [[k, v]] }).find(([k]) => ('ABCD'.indexOf(k) - 'ABCD'.indexOf(want === 'DCE' ? 'C' : want)) % 2 === 0)!
      const i = 'ABCD'.indexOf(c), arc = [0, 0, 0, 0]
      arc[(i + 1) % 4] = arc[(i + 2) % 4] = size
      arc[i] = arc[(i + 3) % 4] = 180 - size
      const got = inside(four(arc[0], arc[1], arc[2]), want === 'DCE' ? 'C' : want)
      return whole(want === 'DCE' ? 180 - got : got)
    }],
    [/^What is x\?$/, () => { find(d, new RegExp(`(${SQUARE.source.slice(1)})`)); const f = seen(d), [a, b] = [...'ABCD'].filter((c) => f.hasAngle(c)); if ('ABCD'.indexOf(b) - 'ABCD'.indexOf(a) !== 2) throw new Error('not across'); return solveX((x) => withX(f.angle(a), x) + withX(f.angle(b), x) === 180) }],
  ]),
}
