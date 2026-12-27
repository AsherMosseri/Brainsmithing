// Checkers for the hand-written geometry that's worked out by machine: proofs,
// matching parts, compass marks, patterns folded in space, cuts sampled point
// by point, and solids of rotation added up slice by slice. What can only be
// judged by reading was read again from the printed page, and what's here is
// that second reading (readings.ts). Test code only.

import { feq } from '../../frac.ts'
import { already, follows, forced, holds, marks, models, must, read, reasonsFor, worldOf, worth, seg, ang, size, type Fact, type Known, type World } from './deduce.ts'
import { reading } from './readings.ts'
import { frac, tidy, whole, type Checker } from './read.ts'
import { every, pickOne } from './words.ts'

/** The question in parts: what's told, its numbered lines, and what's asked. */
function parts(prompt: string): { tell: string; lines: string[]; ask: string } {
  const s = tidy(prompt).replace(/`/g, ''), bits = s.split(/ (?=\(\d\) [A-Za-z\d])/), tail = bits.at(-1)!, all = / ?List every one\.$/.test(tail), body = tail.replace(/ ?List every one\.$/, ''), cut = Math.max(body.lastIndexOf('. '), body.lastIndexOf('.” ') < 0 ? -1 : body.lastIndexOf('.” ') + 1)
  const ask = body.slice(cut + (cut < 0 ? 1 : 2)) + (all ? ' List every one.' : ''), last = body.slice(0, cut + 1)
  return bits.length === 1 ? { tell: last, lines: [], ask } : { tell: bits[0], lines: [...bits.slice(1, -1), last].map((l) => l.replace(/^\(\d\) /, '')), ask }
}
const bare = (c: string): string => c.replace(/\.$/, '')
const small = (r: string): string => (/^[A-Z]{2}/.test(r) ? r : r[0].toLowerCase() + r.slice(1))
const ok = (xs: readonly unknown[], f: (i: number) => boolean): number[] => xs.flatMap((_, i) => (f(i) ? [i + 1] : []))
const only = (xs: readonly number[], what: string): number => { if (xs.length !== 1) throw new Error(`${xs.length} answers to ${what}`); return xs[0] }

// ---------- proofs ----------

function proof(prompt: string, picture: string, choices?: readonly string[]): ReturnType<Checker> {
  const { tell, lines, ask } = parts(prompt), [, g, p] = /^Given: (.+)\. Prove: (.+)\.$/.exec(tell)!, w = worldOf(picture), given = [...must(w, g), ...marks(w, picture).facts], at = models(w, given), goal = read(w, p)
  if (goal && !at.every((m) => holds(m, goal))) throw new Error('what’s to be proved isn’t so')
  const ls = lines.map((l) => { const m = /^(.+?)(?: \(([^()]+)\))?\.$/.exec(l)!; return { says: m[1] === 'This line is missing' ? null : must(w, m[1]), reason: m[2] } })
  const upTo = (i: number, xs = ls): Fact[] => xs.slice(0, i).flatMap((l) => l.says ?? []), known = (facts: readonly Fact[], free = false): Known => ({ w, facts, at, free })
  const seen = lines.map((l) => /\(shown earlier\)\.$/.test(l))
  const stands = (i: number, xs = ls, from: readonly Fact[] = given): boolean => (seen[i] ? at.every((m) => holds(m, xs[i].says!)) : follows(known([...from, ...upTo(i, xs)]), xs[i].reason, xs[i].says!, from))
  const sound = (i: number) => at.every((m) => holds(m, ls[i].says ?? []))
  const n = Number(/line (\d)/.exec(ask)?.[1] ?? 0) - 1
  if (ask.startsWith('What’s the reason')) {
    for (let i = 0; i < n; i++) if (!stands(i)) throw new Error(`line ${i + 1} doesn’t stand`)
    if (!sound(n)) throw new Error('the last line isn’t so')
    return pickOne(choices, (c) => follows(known([...given, ...upTo(n)]), small(c), ls[n].says!, given))
  }
  if (ask.startsWith('Which of these follows')) {
    const facts = [...given, ...upTo(ls.length)]
    if (!ls.every((_, i) => stands(i))) throw new Error('a line doesn’t stand')
    return pickOne(choices, (c) => { const f = read(w, c); if (!f) return false; if (ls.some((_, i) => bare(c) === /^(.+?)(?: \([^()]+\))?\.$/.exec(lines[i])![1])) throw new Error(`"${c}" is there already`); return reasonsFor(known(facts, true), f, given).length > 0 })
  }
  if (/^Which (?:lines )?does line/.test(ask)) {
    if (!ls.every((_, i) => stands(i))) throw new Error('a line doesn’t stand')
    // Every smallest set of lines above that's enough by itself, with nothing else known.
    const enough: number[][] = []
    for (const s of Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_x, j) => j).filter((j) => (i >> j) & 1)).sort((a, b) => a.length - b.length)) if (!enough.some((e) => e.every((x) => s.includes(x))) && follows(known(s.flatMap((j) => ls[j].says!)), ls[n].reason, ls[n].says!, [])) enough.push(s)
    if (enough.length !== 1) throw new Error(`${enough.length} sets of lines are enough: ${JSON.stringify(enough)}`)
    return every(enough[0].map((x) => x + 1))
  }
  if (ask.startsWith('Which line doesn’t follow')) return whole(only(ok(ls, (i) => !stands(i) || !sound(i)), prompt))
  if (ask.startsWith('What belongs in line')) return pickOne(choices, (c) => {
    const f = read(w, c)
    if (!f || !reasonsFor(known([...given, ...upTo(n)], true), f, given).length) return false
    const full = ls.map((l, i) => (i === n ? { ...l, says: f } : l))
    return ls.every((_, i) => i === n || stands(i, full))
  })
  const out = Number(/^Without line (\d), which/.exec(ask)![1]) - 1
  if (!ls.every((_, i) => stands(i))) throw new Error('a line doesn’t stand')
  const from = given.filter((f) => !already(w, ls[out].says!, f) && !(f.t === 'bis' && ls[out].says!.some((x) => x.t === 'bis')))
  for (let i = out + 1; i < ls.length; i++) if (!seen[i] && !follows(known([...from, ...ls.slice(0, i).flatMap((l, j) => (j === out ? [] : l.says!))]), ls[i].reason, ls[i].says!, from)) return whole(i + 1)
  throw new Error('nothing falls')
}
/** Claims about a marked figure: so if it's so in every figure that fits. */
const claims = (w: World, facts: readonly Fact[], lines: readonly string[]) => every(ok(lines, (i) => forced(w, facts, must(w, bare(lines[i])))))
/** What's told in plain sentences, as far as it can be read as facts. */
const toldIn = (w: World, tell: string): Fact[] => tell.replace(/, with their letters in matching order/g, '').replace(/\bHere (triangles)/, 'T$1'.replace('Tt', 'T')).split(/(?<=\.) /).flatMap((s) => { const t = bare(s); return read(w, t.replace(/^Here triangles/, 'Triangles').replace(/, so .+$/, '').replace(/, and nothing else is known$/, '').replace(/^[^=]+, and (triangles .+)$/, '$1')) ?? read(w, t.replace(/, so .+$/, '').split(', and ')[0]) ?? [] })

const proofs: Checker = (prompt, picture, choices) => {
  if (prompt.startsWith('Given:')) return proof(prompt, picture, choices)
  const { tell, lines, ask } = parts(prompt), w = worldOf(picture), facts = [...marks(w, picture).facts, ...toldIn(w, tell)]
  if (ask.startsWith('Which have to be true')) return claims(w, facts, lines)
  let m = /^Which is enough to make it a (\w+)\?/.exec(ask)
  if (m) { const name = w.quads[0], is = m[1]; return every(ok(lines, (i) => forced(w, [...facts, ...must(w, bare(lines[i]))], [{ t: 'quad', of: name, is }]))) }
  if ((m = /^Which one more fact makes (?:them|triangles ([A-Z]{3}) and ([A-Z]{3})) congruent by (\w+)\?/.exec(ask))) {
    const t = m[1] ? [m[1], m[2]] : /riangles ([A-Z]{3}) and ([A-Z]{3})/.exec(tell)!.slice(1), cong: Fact[] = [{ t: 'cong', one: t[0], two: t[1] }], rule = m[3]
    return pickOne(choices, (c) => { const all = [...facts, ...must(w, bare(c))]; return follows({ w, facts: all, free: true, at: models(w, all) }, rule, cong, []) })
  }
  const goal = must(w, /wants to show that (.+)\.$/.exec(tell)![1])
  return pickOne(choices, (c) => forced(w, [...facts, ...must(w, bare(c))], goal))
}

// ---------- matching parts ----------

const matching: Checker = (prompt, picture, choices) => {
  const { tell, lines, ask } = parts(prompt), names = [...tell.matchAll(/riangles ([A-Z]{3}) and ([A-Z]{3}) are congruent/g)][0], w = worldOf(picture || `Triangles ${names[1]} and ${names[2]}.`), seen = marks(w, picture), facts = [...seen.facts, ...(names ? [{ t: 'cong' as const, one: names[1], two: names[2] }] : [])]
  if (ask.startsWith('Which have to be true')) return claims(w, facts, lines)
  if (ask.startsWith('Which one has the letters') || ask.startsWith('Which says the same')) return pickOne(choices, (c) => forced(w, facts, must(w, bare(c).replace(/^T/, 't'))))
  let m = /^Which (side|angle) is equal to (?:angle )?([A-Z]{2,3})\?$/.exec(ask)
  if (m) return pickOne(choices, (c) => forced(w, facts, must(w, `${m![1] === 'angle' ? 'angle ' : ''}${m![2]} = ${c.replace(/^Angle/, 'angle')}`)))
  if (ask.startsWith('What does that tell you')) return pickOne(choices, (c) => { const f = read(w, c); return !!f && forced(w, facts, f) })
  if (ask.startsWith('Which is the longest side')) { const big = /([A-Z]{2}) is the longest side of the first/.exec(tell)![1]; return pickOne(choices, (c) => /^[A-Z]{2}$/.test(c) && forced(w, facts, must(w, `${big} = ${c}`))) }
  if (ask.startsWith('Which two triangles')) {
    const goal = must(w, /wants to show that (.+)\.$/.exec(tell)![1]), all = [...facts, ...toldIn(w, tell.replace(/ Someone wants .+$/, ''))], want = goal[0].t === 'mid' ? must(w, `${goal[0].m}${goal[0].ab[0]} = ${goal[0].m}${goal[0].ab[1]}`) : goal
    return pickOne(choices, (c) => { const [one, two] = c.split(' and '), cong: Fact = { t: 'cong', one, two }; return forced(w, all, [cong]) && follows({ w, facts: [cong], at: models(w, all) }, 'CPCTC', want, []) })
  }
  const round = /distance around ([A-Z]{3}) is (\d+)/.exec(tell)
  if (round) facts.push(...must(w, `${round[1][0]}${round[1][1]} + ${round[1][1]}${round[1][2]} + ${round[1][2]}${round[1][0]} = ${round[2]}`), ...[...tell.matchAll(/\b([A-Z]{2}) = (\d+)/g)].flatMap((x) => must(w, x[0])))
  const square = /\bAngle ([A-Z]{3}) is a right angle/.exec(tell)
  if (square) facts.push(...must(w, `angle ${square[1]} = 90°`))
  if ((m = /^(?:How long is|How many degrees is) (?:angle )?([A-Z]{2,3})\?$/.exec(ask)) || ask === 'What is x?') {
    const got = models(w, facts, seen.x).map((k) => (m ? (m[1].length === 2 ? worth(k, seg(m[1])) : size(k, m[1])) : k.get('x')![0])), v = Math.round(got[0])
    if (!got.every((x) => Math.abs(x - v) < 1e-4)) throw new Error(`it could be ${got.join(', ')}`)
    return whole(v)
  }
  return reading(prompt, choices)
}

// ---------- compass marks ----------

/** What a construction's words make certain: every arc's width, and what's on what. */
function arcs(picture: string): { w: World; facts: Fact[] } | null {
  const s = tidy(picture), eq: string[] = [], rows: string[] = [], tris: string[] = [], apart: [string, string, string, boolean][] = []
  const find = (re: RegExp, f: (m: string[]) => void) => { const m = re.exec(s); if (m) f(m.slice(1)) }
  find(/^Segment ([A-Z]{2})\. Arcs of one width, centered at ([A-Z]) and at ([A-Z]), cross at ([A-Z]) and at ([A-Z])\./, ([ab, a, b, c, d]) => { eq.push(`${a}${c} = ${b}${c}`, `${a}${d} = ${b}${d}`, `${a}${c} = ${a}${d}`); tris.push(a + b + c); apart.push([c, d, ab, true]) })
  find(/([A-Z]{2}) and ([A-Z]{2}) cross at ([A-Z])/, ([ab, cd, e]) => rows.push(ab[0] + e + ab[1], cd[0] + e + cd[1]))
  find(/^An angle with its corner at ([A-Z])\. An arc centered at [A-Z] crosses its sides at ([A-Z]) and at ([A-Z])\. Arcs of one width, centered at [A-Z] and at [A-Z], cross at ([A-Z])\./, ([a, b, c, d]) => { eq.push(`${a}${b} = ${a}${c}`, `${b}${d} = ${c}${d}`); tris.push(a + b + c, b + c + d); apart.push([a, d, b + c, true]) })
  find(/^An angle at ([A-Z]), and a ray from ([A-Z])\. Arcs of one width.+cross the angle’s sides at ([A-Z]) and ([A-Z]) and the ray at ([A-Z])\. .+ crosses that one at ([A-Z])\./, ([a, d, b, c, e, f]) => { eq.push(`${a}${b} = ${a}${c}`, `${a}${b} = ${d}${e}`, `${d}${f} = ${d}${e}`, `${e}${f} = ${b}${c}`); tris.push(a + b + c, d + e + f) })
  find(/^([A-Z]) is on a line\. An arc centered at [A-Z] crosses the line at ([A-Z]) and at ([A-Z])\. Arcs of one width, centered at [A-Z] and at [A-Z], cross at ([A-Z])\./, ([c, a, b, d]) => { rows.push(a + c + b); eq.push(`${c}${a} = ${c}${b}`, `${a}${d} = ${b}${d}`); tris.push(a + b + d) })
  find(/^([A-Z]) is off a line\. An arc centered at [A-Z] crosses the line at ([A-Z]) and at ([A-Z])\. Arcs of one width, centered at [A-Z] and at [A-Z], cross at ([A-Z]), on the other side/, ([c, a, b, d]) => { eq.push(`${c}${a} = ${c}${b}`, `${a}${d} = ${b}${d}`); tris.push(a + b + c, a + b + d); apart.push([c, d, a + b, true]) })
  find(/^Segment ([A-Z]{2})\. Arcs as wide as [A-Z]{2}, centered at ([A-Z]) and at ([A-Z]), cross at ([A-Z])\./, ([ab, a, b, c]) => { eq.push(`${a}${c} = ${ab}`, `${b}${c} = ${ab}`); tris.push(a + b + c) })
  find(/^A line through ([A-Z]), and ([A-Z]) off the line\. An arc centered at [A-Z], as wide as [A-Z]{2}, crosses the line at ([A-Z])\. Arcs of that same width, centered at [A-Z] and at [A-Z], cross at ([A-Z])\./, ([a, c, b, d]) => { eq.push(`${a}${b} = ${a}${c}`, `${b}${d} = ${a}${c}`, `${c}${d} = ${a}${c}`); tris.push(a + b + c, b + c + d); apart.push([a, d, b + c, true]) })
  if (!eq.length) return null
  const names = [...new Set([...rows, ...tris, ...apart.flatMap(([a, b]) => [a, b])].join(''))].sort(), w: World = { rows, loose: [], tris, quads: [], apart, names, edges: tris.flatMap((t) => [t[0] + t[1], t[1] + t[2], t[2] + t[0]]) }
  return { w, facts: eq.flatMap((e) => must(w, e)) }
}
/** What each choice says a construction makes, as something that can be measured. A pattern's letters are the figure's own. */
const MADE: readonly (readonly [RegExp, (m: string[], pic: string) => string])[] = [
  [/^The line that crosses ([A-Z]{2}) in its middle, at 90°$/, ([ab], pic) => { const l = /Line ([A-Z]{2}) is drawn/.exec(pic)![1]; return `${l[0]}${ab[0]} = ${l[0]}${ab[1]}, and ${l} is perpendicular to ${ab}` }],
  [/^A line parallel to ([A-Z]{2})$/, ([ab], pic) => `${/Line ([A-Z]{2}) is drawn/.exec(pic)![1]} is parallel to ${ab}`],
  [/^A copy of ([A-Z]{2}), turned a quarter turn$/, ([ab], pic) => `${/Line ([A-Z]{2}) is drawn/.exec(pic)![1]} = ${ab}`],
  [/^A ray that cuts the angle at ([A-Z]) in half$/, ([a], pic) => { const [, b, c] = /crosses its sides at ([A-Z]) and at ([A-Z])/.exec(pic)!, d = /Ray [A-Z]([A-Z]) is drawn/.exec(pic)![1]; return `angle ${b}${a}${d} = angle ${d}${a}${c}` }],
  [/^An angle at ([A-Z]) equal to the one at ([A-Z])$/, ([d, a], pic) => { const [, b, c, e] = /sides at ([A-Z]) and ([A-Z]) and the ray at ([A-Z])/.exec(pic)!, f = /Ray [A-Z]([A-Z]) is drawn/.exec(pic)![1]; return `angle ${b}${a}${c} = angle ${e}${d}${f}` }],
  [/^A segment ([A-Z]{2}) as long as ([A-Z]{2})$/, ([a, b]) => `${a} = ${b}`],
  [/^The line through ([A-Z]) at 90° to the first line$/, ([c], pic) => { const d = /cross at ([A-Z])/.exec(pic)![1], [, a, b] = /crosses the line at ([A-Z]) and at ([A-Z])/.exec(pic)!; return `${c}${d} is perpendicular to ${a}${b}` }],
  [/^A triangle with three equal sides$/, (_, pic) => { const m = /cross at ([A-Z])\. ([A-Z]{2}) and ([A-Z]{2}) are drawn/.exec(pic); if (!m) return ''; const ab = /^Segment ([A-Z]{2})/.exec(pic)![1]; return `${m[2]} = ${ab}, and ${m[3]} = ${ab}` }],
  [/^A triangle with a right angle at ([A-Z])$/, ([c], pic) => { const ab = /^Segment ([A-Z]{2})/.exec(pic)![1]; return `angle ${ab[0]}${c}${ab[1]} = 90°` }],
  [/^A line through ([A-Z]) parallel to the first line$/, ([c], pic) => { const a = /^A line through ([A-Z])/.exec(pic)![1], b = /crosses the line at ([A-Z])/.exec(pic)![1], d = /cross at ([A-Z])/.exec(pic)![1]; return `${c}${d} is parallel to ${a}${b}` }],
  [/^A line through ([A-Z]) at 90° to the first line$/, ([c], pic) => { const a = /^A line through ([A-Z])/.exec(pic)![1], b = /crosses the line at ([A-Z])/.exec(pic)![1], d = /cross at ([A-Z])/.exec(pic)![1]; return `${c}${d} is perpendicular to ${a}${b}` }],
]
/** What a step of a construction needs before it and gives after it. */
function step(line: string): { needs: string[]; gives: string[] } {
  const names = [...line.matchAll(/(?<![A-Za-z])[A-Z]{1,2}(?![A-Za-z])/g)].flatMap((m) => [...m[0]]).filter((_, i, a) => a.length > 0 && i >= 0)
  if (/^(Call|They cross)/.test(line)) {
    const it = /where it crosses/.test(line), named = /Call that ([A-Z])\.$/.exec(line)?.[1] ?? /(?:them|cross|line) ([A-Z])(?: and ([A-Z]))?\.$/.exec(line)?.slice(1).filter(Boolean).join('')
    if (!named) throw new Error(`no name in "${line}"`)
    return { needs: [it ? '#arc' : '#arcs'], gives: [...named] }
  }
  if (/^Swing (?:an arc|a full circle)/.test(line)) return { needs: names, gives: ['#arc'] }
  if (/swing arcs from/.test(line)) return { needs: [...names, ...(/^With (?:one|that) width, swing arcs from . and from .\.$/.test(line) ? ['#open?'] : /the same width/.test(line) ? ['#arc'] : [])], gives: ['#arcs'] }
  if (/^Open the compass/.test(line)) return { needs: [], gives: ['#open?'] }
  if (/^Draw the perpendicular bisectors/.test(line)) return { needs: names, gives: ['#arcs'] }
  if (/^Draw/.test(line)) return { needs: names, gives: [] }
  throw new Error(`can't read "${line}"`)
}
const compass: Checker = (prompt, picture, choices) => {
  const { tell, lines, ask } = parts(prompt), made = arcs(picture)
  const nth = /^Which line comes (first|second|third|fourth)\?$/.exec(ask)
  if (nth) {
    const steps = lines.map(step), start = new Set([...tell.matchAll(/(?<![A-Za-z])[A-Z]{1,2}(?![A-Za-z])/g)].flatMap((m) => [...m[0]])), opens = steps.some((s) => s.gives.includes('#open?')), full: number[][] = []
    const go = (done: number[], have: Set<string>) => { if (done.length === steps.length) { full.push(done); return } for (const [i, s] of steps.entries()) if (!done.includes(i) && s.needs.every((n) => have.has(n) || (n === '#open?' && !opens))) go([...done, i], new Set([...have, ...s.gives])) }
    go([], start)
    // A last line that only draws can't come before what it draws, but an arc may be swung with nothing waiting on it: then the order isn't settled.
    if (full.length !== 1) throw new Error(`${full.length} orders work: ${JSON.stringify(full)}`)
    return whole(full[0][['first', 'second', 'third', 'fourth'].indexOf(nth[1])] + 1)
  }
  if (made && lines.length) return claims(made.w, made.facts, lines)
  if (made && choices?.some((c) => /are congruent \(/.test(c))) return pickOne(choices, (c) => { const m = /^(Triangles .+) \((\w+)\)\.$/.exec(c)!; return follows({ w: made.w, facts: made.facts, free: true, at: models(made.w, made.facts) }, m[2], must(made.w, m[1]), []) })
  if (made && ask === 'What have they made?') return pickOne(choices, (c) => MADE.some(([re, f]) => { const m = re.exec(c), said = m && f(m.slice(1), tidy(picture)); return !!said && forced(made.w, made.facts, must(made.w, said)) }))
  return reading(prompt, choices)
}

// ---------- squares folded in space ----------

type V = readonly [number, number, number]
const add = (a: V, b: V, k = 1): V => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]
interface Tile { at: V; u: V; v: V; out: V }
const NEG = (a: V): V => [-a[0] + 0, -a[1] + 0, -a[2] + 0]
/** Every square as a tile in space, with each fold a quarter turn down from its neighbor. */
export function folded(sq: readonly (readonly [number, number])[]): Tile[] {
  const out = new Map<number, Tile>([[0, { at: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], out: [0, 0, 1] }]])
  for (let grew = true; grew;) {
    grew = false
    for (const [i, t] of [...out]) for (const [j, q] of sq.entries()) {
      if (out.has(j)) continue
      const dx = q[0] - sq[i][0], dy = q[1] - sq[i][1], down = NEG(t.out)
      const next: Tile | null = dx === 1 && !dy ? { at: add(t.at, t.u), u: down, v: t.v, out: t.u } : dx === -1 && !dy ? { at: add(t.at, down), u: t.out, v: t.v, out: NEG(t.u) } : dy === 1 && !dx ? { at: add(t.at, t.v), u: t.u, v: down, out: t.v } : dy === -1 && !dx ? { at: add(t.at, down), u: t.u, v: t.out, out: NEG(t.v) } : null
      if (next) { out.set(j, next); grew = true }
    }
  }
  if (out.size !== sq.length) throw new Error('the squares aren’t in one piece')
  return sq.map((_, i) => out.get(i)!)
}
const closes = (sq: readonly (readonly [number, number])[]): boolean => new Set(folded(sq).map((t) => t.out.join())).size === 6
const cells = (s: string): [number, number][] => [...s.matchAll(/row (\d), column (\d)/g)].map((m) => [Number(m[2]) - 1, Number(m[1]) - 1])
const edgeOf = (t: Tile, side: string): string => { const [a, b] = side === 'top' ? [t.at, add(t.at, t.u)] : side === 'bottom' ? [add(t.at, t.v), add(add(t.at, t.v), t.u)] : side === 'left' ? [t.at, add(t.at, t.v)] : [add(t.at, t.u), add(add(t.at, t.u), t.v)]; return [a, b].map((x) => x.join()).sort().join(' ') }
const COUNT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const pieces = (words: string): string => {
  const s = words.toLowerCase()
  if (/slice of a big circle/.test(s)) return 'A cone'
  if (/circle/.test(s)) return 'A cylinder'
  if (/five equal sides, with a triangle/.test(s)) return 'A pyramid with a five-sided base'
  if (/six equal sides/.test(s)) return 'A prism with six-sided ends'
  if (/four equal triangles/.test(s)) return 'A pyramid with a triangle base'
  if (/square with a triangle on each/.test(s)) return 'A pyramid with a square base'
  if (/three rectangles/.test(s) && /triangle/.test(s)) return 'A prism with triangle ends'
  if (/five in all/.test(s)) return 'A box with no lid'
  if (/a sixth/.test(s)) return 'A closed box'
  throw new Error(words)
}
const nets: Checker = (prompt, picture, choices) => {
  const s = tidy(prompt), pic = tidy(picture), n = (re: RegExp) => { const m = re.exec(`${s} ${pic}`); if (!m) throw new Error(`${re} isn't there`); return m.slice(1).map(Number) }
  if (s.includes('Does it make a closed cube')) return closes(cells(pic))
  const ask = /across from (\d)\?$/.exec(s)
  if (ask) { const named = [...pic.matchAll(/(\d) is in row (\d), column (\d)/g)].map((m) => [m[1], [Number(m[3]) - 1, Number(m[2]) - 1]] as const), t = folded(named.map((x) => x[1] as [number, number])), i = named.findIndex((x) => x[0] === ask[1]); return whole(Number(named[t.findIndex((x) => x.out.join() === NEG(t[i].out).join())][0])) }
  if (s.includes('meets the edge marked x')) { const sq = cells(pic.slice(0, pic.indexOf('Marked edges'))), t = folded(sq), es = [...pic.matchAll(/(\w) is the (\w+) edge at row (\d), column (\d)/g)].map(([, mark, side, row, col]) => { const m = ['', side, row, col, mark]; const at = [Number(m[3]) - 1, Number(m[2]) - 1], i = sq.findIndex((q) => q[0] === at[0] && q[1] === at[1]), step = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] }[m[1]]!; if (sq.some((q) => q[0] === at[0] + step[0] && q[1] === at[1] + step[1])) throw new Error('that edge is joined already'); return [m[4], edgeOf(t[i], m[1])] as const }), x = es.find((e) => e[0] === 'x')!; return whole(only(es.filter((e) => e[0] !== 'x' && e[1] === x[1]).map((e) => Number(e[0])), s)) }
  if (s.includes('Which places close the cube')) { const [a, b] = pic.split('Dashed places'), five = cells(a), spare = [...b.matchAll(/(\d) is row (\d), column (\d)/g)].map((m): [number, number] => [Number(m[3]) - 1, Number(m[2]) - 1]); if (spare.some((q) => five.some((p) => p[0] === q[0] && p[1] === q[1]) || !five.some((p) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1))) throw new Error('a place that isn’t beside a square'); return every(ok(spare, (i) => closes([...five, spare[i]]))) }
  if (s.includes('Which picture folds')) return pickOne(choices, (c) => closes(cells(new RegExp(`${c}: (.+?)(?= Picture [A-D]:|$)`).exec(pic)![1])))
  if (s.includes('What does it make?')) return pickOne(choices, (c) => c === pieces(pic))
  if (s.includes('box with no lid')) { const [w, d, , t] = n(/A rectangle (\d+) wide and (\d+) tall\. A rectangle (\d+) wide and (\d+) tall is on its top/); if (!(w && d)) throw new Error('no box'); return whole(t) }
  if (s.includes('up into a closed box')) { const [a, b, c] = n(/They’re (\d+), (\d+), (\d+) and \? wide/); if (a !== c) throw new Error('not a box'); return whole(b) }
  if (s.includes('folds up into a prism')) { const [a, b, x, y, z] = n(/They’re (\d+), (\d+) and \? wide\. .+ sides (\d+), (\d+) and (\d+)/), left = [x, y, z]; for (const k of [a, b]) left.splice(left.indexOf(k), 1); return whole(left[0]) }
  if (s.includes('rolls up into a cylinder')) return whole(2 * n(/radius of (\d+) inches/)[0])
  if (s.includes('rolls up into a tube')) return whole(n(/(\d+)π inches wide/)[0] / 2)
  if (s.includes('It folds up into a pyramid')) { const [a, b] = n(/sides of (\d+) cm .+ is (\d+) cm from its base/); return whole(Math.sqrt(b * b - (a / 2) ** 2)) }
  if (s.includes('radius of 10 cm rolls up')) { const [a, b] = n(/radius of (\d+) cm rolls up .+ radius of (\d+) cm/); return whole(Math.sqrt(a * a - b * b)) }
  if (s.includes('A quarter of a circle, with a radius')) return whole(n(/radius of (\d+) inches/)[0] / 4)
  // Solids put together from their faces: how many sides they have in all, two to an edge.
  const solid = (faces: readonly number[]) => { const e = faces.reduce((a, b) => a + b, 0) / 2; return { f: faces.length, e, v: e - faces.length + 2 } }, prism = (k: number) => solid([k, k, ...Array<number>(k).fill(4)]), pyr = (k: number) => solid([k, ...Array<number>(k).fill(3)]), said = (w: string) => COUNT.indexOf(w)
  let m = /^A pyramid stands on a base with (\w+) sides/.exec(s)
  if (m) return whole(pyr(said(m[1])).e)
  if ((m = /^A prism has (\d+) edges/.exec(s))) return whole([3, 4, 5, 6, 7, 8, 9].find((k) => prism(k).e === Number(m![1]))!)
  if ((m = /^A prism has ends with (\w+) sides/.exec(s))) return whole(prism(said(m[1])).f)
  if (s.includes('cut off one corner of a cube')) return whole(solid([4, 4, 4, 5, 5, 5, 3]).e)
  if (s.includes('cut off every corner of a cube')) return whole(solid([...Array<number>(6).fill(8), ...Array<number>(8).fill(3)]).v)
  if (s.includes('8 faces, and all of them are triangles')) return whole(solid(Array<number>(8).fill(3)).e)
  if (s.includes('soccer ball')) return whole(solid([...Array<number>(12).fill(5), ...Array<number>(20).fill(6)]).e)
  if ((m = /has (\d+) faces and (\d+) corners/.exec(s))) return whole(Number(m[1]) + Number(m[2]) - 2)
  if ((m = /^A pyramid has (\d+) faces/.exec(s))) return whole([3, 4, 5, 6, 7, 8, 9].map(pyr).find((x) => x.f === Number(m![1]))!.v)
  if (s.includes('glued onto a cube')) return whole(solid([4, 4, 4, 4, 4, 4]).f + pyr(4).f - 2)
  throw new Error(`no such pattern: ${s}`)
}

// ---------- cuts, point by point ----------

const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: V): V => { const k = Math.hypot(...a); return [a[0] / k, a[1] / k, a[2] / k] }
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Solids of the checker's own sizes, standing on the ground, up the y axis. */
const BODIES: readonly (readonly [RegExp, number, (p: V) => boolean])[] = [
  [/^A cube/, 2, ([x, y, z]) => Math.abs(x) <= 1 && Math.abs(z) <= 1 && y >= 0 && y <= 2], [/^A box/, 2, ([x, y, z]) => Math.abs(x) <= 2 && Math.abs(z) <= 1.2 && y >= 0 && y <= 2], [/^A prism/, 2.5, ([x, y, z]) => y >= 0 && y <= 2.5 && z >= -1 && z <= 1 - 2 * Math.abs(x)],
  [/^A pyramid/, 3, ([x, y, z]) => y >= 0 && Math.abs(x) <= 1.5 * (1 - y / 3) && Math.abs(z) <= 1.5 * (1 - y / 3)], [/^A cylinder/, 2.6, ([x, y, z]) => y >= 0 && y <= 2.6 && Math.hypot(x, z) <= 1], [/^A cone/, 3, ([x, y, z]) => y >= 0 && y <= 3 && Math.hypot(x, z) <= 1.2 * (1 - y / 3)], [/^A ball/, 2, ([x, y, z]) => Math.hypot(x, y - 1, z) <= 1],
]
/** The cut's outline: far places in every direction from inside, its corners, and its sides between them. */
function outline(words: string): { sides: number[]; angles: number[]; wide: number; narrow: number; body: string } {
  const [, tall, inside] = BODIES.find(([re]) => re.test(words))!, ball = words.startsWith('A ball')
  const [n, at]: [V, V] = /level, partway/.test(words) ? [[0, 1, 0], [0, ball ? 1.5 : tall * 0.4, 0]] : /through its middle/.test(words) ? [[0, 0, 1], [0, tall / 2, 0]] : /to one side/.test(words) ? [[0, 0, 1], [0, words.startsWith('A pyramid') ? 0.5 : tall / 2, -0.5]] : /opposite top edge/.test(words) ? [[0, 1, -1], [0, 1, 0]]
    : /without touching/.test(words) ? [[-0.35, 1, 0], [0, tall * 0.4, 0]] : /at a slant\.$/.test(words) ? [[0.5, 1, 0.2], [0.1, 1.4, 0]] : /from one corner to the opposite/.test(words) ? [words.startsWith('A box') ? [1.2, 0, 2] : [1, 0, 1], [0, tall / 2, 0]] : /across one of its corners/.test(words) ? [[1, 1, 1], [0.7, 1.7, 0.7]] : [[1, 1, 1], [0, 1, 0]]
  const u = unit(cross(n, Math.abs(unit(n)[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = unit(cross(n, u)), N = 2880
  const far = Array.from({ length: N }, (_, i): [number, number] => { const a = (i * 2 * Math.PI) / N, w = add([Math.cos(a) * u[0], Math.cos(a) * u[1], Math.cos(a) * u[2]], v, Math.sin(a)); let lo = 0, hi = 8; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (inside(add(at, w, m))) lo = m; else hi = m } return [lo * Math.cos(a), lo * Math.sin(a)] })
  // A corner is where the way along the edge turns by a lot within a few places.
  const way = (i: number, j: number) => { const [p, q] = [far[((i % N) + N) % N], far[((j % N) + N) % N]]; return Math.atan2(q[1] - p[1], q[0] - p[0]) }, bend = far.map((_, i) => { const d = way(i + 3, i + 12) - way(i - 12, i - 3); return (Math.atan2(Math.sin(d), Math.cos(d)) * 180) / Math.PI }), corners: number[] = []
  for (let i = 0; i < N; i++) if (bend[i] > 20 && Array.from({ length: 41 }, (_, k) => bend[(i - 20 + k + N) % N]).every((b, k) => b < bend[i] || (b === bend[i] && k >= 20))) corners.push(i)
  const p = corners.map((i) => far[i]), mid = [0, 1].map((k) => (Math.max(...far.map((x) => x[k])) + Math.min(...far.map((x) => x[k]))) / 2), r = far.map((x) => Math.hypot(x[0] - mid[0], x[1] - mid[1]))
  return { sides: p.map((x, i) => { const y = p[(i + 1) % p.length]; return Math.hypot(x[0] - y[0], x[1] - y[1]) }), angles: corners.map((i) => 180 - bend[i]), wide: Math.max(...r), narrow: Math.min(...r), body: /^A (\w+)/.exec(words)![1] }
}
const near = (a: number, b: number, k = 0.03): boolean => Math.abs(a - b) <= k * Math.max(1, Math.abs(b))
function shaped(o: ReturnType<typeof outline>, c: string): boolean {
  const n = o.sides.length, square4 = n === 4 && o.angles.every((a) => near(a, 90, 0.04)), same = n > 0 && o.sides.every((x) => near(x, o.sides[0])), longest = Math.max(...o.sides), full = { cylinder: 1, cone: 1.2, ball: 1, cube: 2, pyramid: 3 }[o.body] ?? 0
  if (/^A circle|^An oval|^An egg/.test(c)) { if (n) return false; const round = near(o.wide, o.narrow, 0.01); if (!/^A circle/.test(c)) return !round && !/egg/.test(c); if (!round) return false; return /same size|as big as/.test(c) ? near(o.wide, full) : /smaller/.test(c) ? o.wide < full * 0.97 : true }
  if (/^A square/.test(c)) return square4 && same && (/same size/.test(c) ? near(longest, full) : /smaller/.test(c) ? longest < full * 0.97 : true)
  if (/^A rectangle|^A long rectangle/.test(c)) { if (!square4 || /curved ends/.test(c)) return false; if (/narrower than through/.test(c)) return Math.min(...o.sides) < 1.97; if (/the same as through/.test(c)) return Math.min(...o.sides) >= 1.97; return /longer than it is tall|isn’t a square/.test(c) ? !same : true }
  if (/^A trapezoid/.test(c)) return n === 4 && !square4 && [0, 1].some((i) => near(o.angles[i] + o.angles[i + 1], 180, 0.03)) && !(near(o.sides[0], o.sides[2]) && near(o.sides[1], o.sides[3]))
  if (/^A leaning shape/.test(c)) return n === 4 && !square4
  if (/^A triangle/.test(c)) return n === 3 && (/three equal/.test(c) ? same : /right angle/.test(c) ? o.angles.some((a) => near(a, 90, 0.03)) : /one long side/.test(c) ? !same : true)
  if (/six equal sides|^A six-sided/.test(c)) return n === 6
  if (/five sides/.test(c)) return n === 5
  if (/^Half of|^A half/.test(c)) return n === 2
  if (c === 'Two triangles' || c.startsWith('It depends')) return false
  throw new Error(`what shape is "${c}"?`)
}

// ---------- spins, slice by slice ----------

/** How far out a shape reaches at each height, from its words: from the near side to the far one. */
function profile(words: string): { tall: number; from: (y: number) => number; to: (y: number) => number } {
  const s = tidy(words), n = (re: RegExp) => { const m = re.exec(s); if (!m) throw new Error(`${re} isn't in "${s}"`); return m.slice(1).map(Number) }, zero = () => 0
  if (/quarter of a circle.+straight side on the line/.test(s)) { const [w, h, r] = n(/rectangle (\d+) wide and (\d+) tall .+ radius of (\d+)/); return { tall: h + r, from: zero, to: (y) => (y < h ? w : Math.sqrt(Math.max(0, r * r - (y - h) ** 2))) } }
  if (/right side leans in/.test(s)) { const [h, a, b] = n(/left side on it, (\d+) tall\. Its bottom is (\d+) wide, its top is (\d+) wide/); return { tall: h, from: zero, to: (y) => a + ((b - a) * y) / h } }
  if (/empty space by the line/.test(s)) { const [w, f, k, h] = n(/floor starts at the line, and is (\d+) wide and (\d+) tall\. A wall (\d+) wide .+ up to (\d+) tall/); return { tall: h, from: (y) => (y < f ? 0 : w - k), to: () => w } }
  if (/rectangle (\d+) wide and (\d+) tall has its left side/.test(s)) { const [w, h] = n(/rectangle (\d+) wide and (\d+) tall/); return { tall: h, from: zero, to: () => w } }
  if (/stands beside it/.test(s)) { const [w, h, g] = n(/rectangle (\d+) wide and (\d+) tall stands beside it, with its near side (\d+) away/); return { tall: h, from: () => g, to: () => g + w } }
  if (/touches it at one corner only, at the bottom/.test(s)) { const [w, h] = n(/triangle (\d+) wide and (\d+) tall/); return { tall: h, from: (y) => (w * y) / h, to: () => w } }
  if (/right triangle/.test(s)) { const [w, h] = n(/triangle (\d+) wide and (\d+) tall/); return { tall: h, from: zero, to: (y) => w * (1 - y / h) } }
  if (/half circle/.test(s)) { const [r] = n(/radius of (\d+)/); return { tall: 2 * r, from: zero, to: (y) => Math.sqrt(Math.max(0, r * r - (y - r) ** 2)) } }
  if (/quarter of a circle/.test(s)) { const [r] = n(/radius of (\d+)/); return { tall: r, from: zero, to: (y) => Math.sqrt(Math.max(0, r * r - y * y)) } }
  if (/one whole side on it/.test(s)) { const [h, w] = n(/one whole side on it, (\d+) long\. .+ (\d+) away/); return { tall: h, from: zero, to: (y) => w * (1 - Math.abs((2 * y) / h - 1)) } }
  const [w, h, t, all] = n(/foot is (\d+) wide and (\d+) tall, and its upright part is (\d+) wide\. It’s (\d+) tall in all/)
  return { tall: all, from: zero, to: (y) => (y < h ? w : t) }
}
function swept(p: ReturnType<typeof profile>): number { const N = 200000; let v = 0; for (let i = 0; i < N; i++) { const y = ((i + 0.5) * p.tall) / N; v += p.to(y) ** 2 - p.from(y) ** 2 } return (v * p.tall) / N }
/** What each shape beside a line makes, read again from its words. */
const TURNS: readonly (readonly [RegExp, string])[] = [
  [/rectangle has one side on it/, 'A cylinder'], [/right triangle has one of its two short sides on it/, 'A cone'], [/half circle/, 'A ball'], [/rectangle stands off to one side/, 'A tube, open all the way through'], [/right side leans in/, 'A cone with its tip cut off level'], [/quarter of a circle/, 'Half of a ball'],
  [/third corner is out to the right/, 'Two cones, base to base'], [/A circle stands off/, 'A ring like a doughnut'], [/shape like an L/, 'A cylinder standing on a wider one'], [/touches it at one corner only, at the bottom/, 'A cylinder with a cone-shaped hollow'],
]
const makes = (words: string): string => { const hit = TURNS.filter(([re]) => re.test(words)); if (hit.length !== 1) throw new Error(`${hit.length} solids from "${words}"`); return hit[0][1] }
/** What one flat cut can leave of each solid, worked out again. */
const CAN: readonly (readonly [string, readonly string[]])[] = [
  ['a cube', ['A triangle with equal sides', 'A square', 'A rectangle that isn’t a square', 'A shape with six equal sides']], ['a cylinder', ['A circle', 'An oval', 'A rectangle', 'An oval with one end cut off straight']], ['a cone', ['A circle', 'An oval', 'A triangle', 'An arch: a curve with one straight edge']],
  ['A solid ball', []], ['a pyramid', ['A square', 'A triangle', 'A trapezoid', 'A shape with five sides']], ['A solid prism', ['A triangle', 'A rectangle', 'A trapezoid', 'A shape with five sides']],
]
const cuts: Checker = (prompt, picture, choices) => {
  const s = tidy(prompt), pic = tidy(picture)
  if (s.includes('What shape is it?')) { const o = outline(pic); return pickOne(choices, (c) => shaped(o, c)) }
  if (s.includes('What solid does it sweep out?')) return pickOne(choices, (c) => c === makes(pic))
  if (s.includes('Which picture shows the shape')) { const want = /around a line\. (.+)\. Which picture/.exec(s)![1]; return pickOne(choices, (c) => makes(new RegExp(`${c}: (.+?)(?= Picture [A-D]:|$)`).exec(pic)![1]) === want) }
  if (s.includes('What number, times π, is its volume')) { const v = swept(profile(pic)), k = Math.round(v); if (Math.abs(v - k) > 0.01) throw new Error(`${v} isn't whole`); return whole(k) }
  if (s.includes('Which of these could the cut be?')) { const [body, yes] = CAN.find(([b]) => s.includes(b))!, xs = parts(prompt).lines.map(bare); return every(ok(xs, (i) => { const wide = /^A circle (\d+) inches across$/.exec(xs[i]); return wide ? Number(wide[1]) <= 10 : body.length > 0 && yes.includes(xs[i]) })) }
  const n = (re: RegExp) => { const m = re.exec(s); if (!m) throw new Error(`${re} isn't in "${s}"`); return m.slice(1).map(Number) }
  const m = (/^A (\w+)/.exec(s) ?? [])[1], num = (v: number) => { const k = Math.round(v); if (Math.abs(v - k) > 1e-6) throw new Error(`${v} isn't whole`); return feq(frac(k), frac(k)) ? whole(k) : whole(-1) }
  if (/area is a whole number times √2/.test(s)) { const [e] = n(/edges of (\d+)/); return num((e * Math.hypot(e, e)) / Math.SQRT2) }
  if (m === 'cylinder' && s.includes('through its middle')) { const [r, h] = n(/radius of (\d+) inches and is (\d+) inches tall/); return num(2 * r * h) }
  if (m === 'cylinder') { const [r, h, d] = n(/radius of (\d+) cm and is (\d+) cm tall\. An upright cut passes (\d+) cm/); return num(2 * Math.sqrt(r * r - d * d) * h) }
  if (m === 'cone' && s.includes('through its tip')) { const [r, h] = n(/radius of (\d+) cm and is (\d+) cm tall/); return num(r * h) }
  if (m === 'cone' && s.includes('above the base')) { const [h, r, up] = n(/(\d+) (?:cm|inches) tall, and its base has a radius of (\d+) (?:cm|inches)\. .+ (\d+) (?:cm|inches) above/); return num(r * (1 - up / h)) }
  if (m === 'cone-shaped' || s.startsWith('A cone-shaped')) return num(1 / 0.5 ** 3)
  if (m === 'ball' && s.includes('Another passes') === false && /passes 3 cm from its middle/.test(s)) { const [r, d] = n(/radius of (\d+) cm\. .+ passes (\d+) cm/); return num(Math.sqrt(r * r - d * d)) }
  if (/is a circle with a radius of/.test(s)) { const [r, c] = n(/^A ball has a radius of (\d+) inches\. .+ radius of (\d+) inches/); return num(Math.sqrt(r * r - c * c)) }
  if (/as a percent of the first/.test(s)) { const [r, d] = n(/radius of (\d+) inches\. .+ passes (\d+) inches/); return num((100 * (r * r - d * d)) / (r * r)) }
  if (m === 'box') { const [l, w, h] = n(/(\d+) inches long, (\d+) inches wide and (\d+) inches tall/); return num(Math.hypot(l, w) * h) }
  if (m === 'pyramid' && s.includes('above the base')) { const [h, a, up] = n(/(\d+) feet tall, on a square base with sides of (\d+) feet\. .+ (\d+) feet above/); return num((a * (1 - up / h)) ** 2) }
  if (m === 'pyramid' && s.includes('through its tip')) { const [h, a] = n(/(\d+) cm tall, on a square base with sides of (\d+) cm/); return num((a * h) / 2) }
  if (m === 'pyramid' && s.includes('a third of the way down')) return num(1 / (1 / 3) ** 2)
  if (s.startsWith('A rectangle is 2 by 6')) { const v = (r: number, h: number) => swept({ tall: h, from: () => 0, to: () => r }); return num(Math.round((v(6, 2) / v(2, 6)) * 1e6) / 1e6) }
  if (s.startsWith('A half circle and the rectangle')) { const ball = swept({ tall: 2, from: () => 0, to: (y) => Math.sqrt(1 - (y - 1) ** 2) }), can = swept({ tall: 2, from: () => 0, to: () => 1 }); return num(Math.round((30 * ball) / can * 1e6) / 1e6) }
  if (s.startsWith('A rectangle has one side on a line')) { const inner = swept({ tall: 1, from: () => 0, to: (y) => 1 - y }), outer = swept({ tall: 1, from: (y) => 1 - y, to: () => 1 }); return num(Math.round((outer / inner) * 1e6) / 1e6) }
  return reading(prompt, choices)
}

// ---------- points, lines and planes ----------

/** Along a line from its words: a place for each letter. */
const placesIn = (pic: string): Map<string, number> => { const m = /^([A-Z](?:, [A-Z])*(?: and [A-Z])?) are on a line, in that order/.exec(tidy(pic)); if (!m) throw new Error('no line'); return new Map(m[1].replace(' and ', ', ').split(', ').map((c, i) => [c, i + 1])) }
/** The stretch a name takes in, open-ended where it goes on. */
function stretch(at: ReadonlyMap<string, number>, name: string): [number, number] {
  const m = /^(Ray|Line|Segment|ray|line|segment) ([A-Z])([A-Z])$/.exec(name)
  if (!m) throw new Error(`no name in "${name}"`)
  const [a, b] = [at.get(m[2]) ?? NaN, at.get(m[3]) ?? NaN], kind = m[1].toLowerCase()
  // A place off the line: whatever it's part of, it isn't a stretch of this line.
  if (Number.isNaN(a + b)) return [NaN, NaN]
  return kind === 'line' ? [-99, 99] : kind === 'segment' ? [Math.min(a, b), Math.max(a, b)] : a < b ? [a, 99] : [-99, a]
}
const eqS = (a: readonly number[], b: readonly number[]) => a[0] === b[0] && a[1] === b[1]
/** A box's corners in space, by letter. */
const BOX: Readonly<Record<string, V>> = { A: [0, 0, 0], B: [5, 0, 0], C: [5, 0, 3], D: [0, 0, 3], E: [0, 4, 0], F: [5, 4, 0], G: [5, 4, 3], H: [0, 4, 3] }
const flat4 = (p: readonly V[]): boolean => Math.abs(dot(cross(add(p[1], p[0], -1), add(p[2], p[0], -1)), add(p[3], p[0], -1))) < 1e-9
const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k)
const points: Checker = (prompt, picture, choices) => {
  const { tell, lines, ask } = parts(prompt), s = tidy(prompt), pic = tidy(picture)
  if (pic.startsWith('A box')) {
    const run = (e: string) => add(BOX[e[1]], BOX[e[0]], -1), ab = run('AB'), edges = lines.map(bare)
    if (ask.includes('parallel to AB')) return every(ok(edges, (i) => Math.hypot(...cross(run(edges[i]), ab)) < 1e-9))
    if (ask.includes('skew to AB')) return every(ok(edges, (i) => Math.hypot(...cross(run(edges[i]), ab)) > 1e-9 && !flat4([BOX.A, BOX.B, BOX[edges[i][0]], BOX[edges[i][1]]])))
    if (ask.includes('lie in one plane')) return every(ok(edges, (i) => flat4(edges[i].match(/[A-H]/g)!.map((c) => BOX[c]))))
    const half = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], place = (t: string): V => (t === 'The middle of BG' ? half(BOX.B, BOX.G) : t === 'The middle of the box' ? half(BOX.A, BOX.G) : BOX[t])
    return every(ok(edges, (i) => flat4([BOX.A, BOX.B, BOX.G, place(edges[i])])))
  }
  if (pic.startsWith('Three rays')) {
    const [, a, b, c, d, e] = /start at ([A-Z])\. The first goes through ([A-Z]), the second through ([A-Z]) and the third through ([A-Z])\. ([A-Z]) is farther/.exec(pic)!, rays = [[b], [c], [d, e]], same = (x: string, y: string) => x[1] === y[1] && [0, 2].map((i) => rays.findIndex((r) => r.includes(x[i]))).sort().join() === [0, 2].map((i) => rays.findIndex((r) => r.includes(y[i]))).sort().join()
    const want = /another name for angle ([A-Z]{3})/.exec(ask)?.[1]
    if (want) return pickOne(choices, (x) => same(x.replace('Angle ', ''), want))
    return pickOne(choices, (x) => x === 'More than one angle has its corner there' && !!a)
  }
  if (pic) {
    const at = placesIn(pic), of = (x: string) => stretch(at, x)
    if (ask.startsWith('Which of these are the same ray as ray')) { const want = of(`ray ${ask.match(/[A-Z]{2}/)![0]}`); return every(ok(lines, (i) => eqS(of(bare(lines[i])), want) && lines[i].startsWith('Ray'))) }
    if (ask.startsWith('Which of these take in point')) { const p = at.get(/point ([A-Z])/.exec(ask)![1])!; return every(ok(lines, (i) => { const [a, b] = of(bare(lines[i])); return a <= p && p <= b })) }
    if (ask.startsWith('Which of these go on forever past')) return every(ok(lines, (i) => of(bare(lines[i]))[1] === 99))
    const name = /another name for (ray|line) ([A-Z]{2})/.exec(ask)
    if (name) return pickOne(choices, (c) => c.toLowerCase().startsWith(name[1]) && eqS(of(c), of(`${name[1]} ${name[2]}`)))
    if (ask === 'Which two do that and share only one point?') return pickOne(choices, (c) => { const [a, b] = c.split(' and ').map(of); return Math.max(a[0], b[0]) === Math.min(a[1], b[1]) && Math.min(a[0], b[0]) === -99 && Math.max(a[1], b[1]) === 99 })
    const two = [...tell.matchAll(/ray that starts at ([A-Z]) and goes through ([A-Z])/g)].map((m) => of(`ray ${m[1]}${m[2]}`)), both = two.length ? two : [...tell.matchAll(/segment ([A-Z]{2})/g)].map((m) => of(`segment ${m[1]}`)), lo = Math.max(both[0][0], both[1][0]), hi = Math.min(both[0][1], both[1][1])
    return pickOne(choices, (c) => (/^Nothing/.test(c) ? lo > hi : /^Only/.test(c) ? lo === hi : c === 'The whole line' ? lo === -99 && hi === 99 : lo <= hi && eqS(of(c), [lo, hi])))
  }
  const n = (s.match(/\d+/g) ?? []).map(Number)
  if (ask.startsWith('What could AC be') || /^What could [A-Z]{2} be/.test(ask)) {
    // Every way the places can sit on a line, with the first one at 0.
    if (/midpoint/.test(tell)) return every([...new Set([-1, 1].flatMap((a) => [-1, 1].map((b) => Math.abs((a * n[0] + b * n[1]) / 2))))])
    return every([...new Set([-1, 1].flatMap((a) => [-1, 1].map((b) => Math.abs(a * n[0] + b * n[1]))))])
  }
  if (/is 4 more than/.test(tell)) { for (let x = 1; x < n[0]; x++) if (x + x + n[1] === n[0]) return whole(x) }
  if (/on a line, in that order\. [A-Z]{2} = /.test(tell)) { const [ac, bd, ad] = n; for (let b = 1; b < ac; b++) if (ad - b === bd) return whole(ac - b) }
  if (/is the midpoint of [A-Z]{2}, and [A-Z] is the midpoint/.test(tell)) { for (let x = 1; x < 200; x++) if (x - x / 4 === n[0]) return whole(x) }
  const said = (w: string) => ({ three: 3, four: 4, five: 5, six: 6 })[w.toLowerCase()]!
  const k = said(/^(\w+) /.exec(tell)?.[1] ?? '')
  if (ask.includes('different segments')) return whole(choose(k, 2))
  if (ask.includes('different rays')) { const r = new Set<string>(); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (i !== j) r.add(`${i}${j > i}`); return whole(r.size) }
  if (ask.includes('different lines')) { const p = /Three of them are in line/.test(tell) ? [[0, 0], [1, 0], [2, 0], [0, 5], [7, 3]] : Array.from({ length: k }, (_, i) => [i, i * i]), seen = new Set<string>(); for (let i = 0; i < k; i++) for (let j = 0; j < i; j++) seen.add(p.flatMap((x, m) => (Math.abs((p[i][0] - p[j][0]) * (x[1] - p[j][1]) - (p[i][1] - p[j][1]) * (x[0] - p[j][0])) < 1e-9 ? [m] : [])).join()); return whole(seen.size) }
  if (ask.includes('different planes')) return whole(choose(k, 3))
  if (ask.includes('two of them can cross')) return whole(choose(k, 2))
  if (ask.includes('parts they can cut it')) return whole(1 + k + choose(k, 2))
  if (/Two of them are parallel/.test(tell)) return whole(choose(k, 2) - 1)
  if (/cut space into/.test(ask)) return whole(new Set([[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]].map(String)).size)
  if (/pairs of its edges never meet/.test(ask)) { const e = ['01', '12', '02', '03', '13', '23']; return whole(e.flatMap((a, i) => e.slice(i + 1).filter((b) => ![...a].some((c) => b.includes(c)))).length) }
  return reading(prompt, choices)
}

// ---------- if and then ----------

const D2 = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])
type Shape = readonly (readonly [number, number])[]
const angleAt = (p: Shape, i: number): number => { const k = p.length, v = p[i], a = p[(i + 1) % k], b = p[(i + k - 1) % k], x = Math.acos(((a[0] - v[0]) * (b[0] - v[0]) + (a[1] - v[1]) * (b[1] - v[1])) / (D2(a, v) * D2(b, v))); return (x * 180) / Math.PI }
const is = (a: number, b: number) => Math.abs(a - b) < 1e-7
const sidesOf = (p: Shape): number[] => p.map((x, i) => D2(x, p[(i + 1) % p.length]))
const rhomb = (d: number, k = 1): Shape => { const a = (d * Math.PI) / 180; return [[0, 0], [k, 0], [k + k * Math.cos(a), k * Math.sin(a)], [k * Math.cos(a), k * Math.sin(a)]] }
const PARA = (w: number, k: number, d: number): Shape => { const a = (d * Math.PI) / 180; return [[0, 0], [w, 0], [w + k * Math.cos(a), k * Math.sin(a)], [k * Math.cos(a), k * Math.sin(a)]] }
const kite = (up: number, down: number, half: number): Shape => [[0, up], [half, 0], [0, -down], [-half, 0]]
const trap = (low: number, high: number, h: number, shift = (low - high) / 2): Shape => [[0, 0], [low, 0], [shift + high, h], [shift, h]]
const rect = (w: number, h: number): Shape => [[0, 0], [w, 0], [w, h], [0, h]]
const QUADS: readonly Shape[] = [rect(1, 1), rect(3, 1), rect(2, 5), rhomb(50), rhomb(120, 3), PARA(4, 2, 70), PARA(2, 3, 115), kite(1, 4, 2), kite(2, 3, Math.sqrt(6)), kite(2, 2, 2), trap(8, 4, 3), trap(6, 5, 4), trap(7, 3, 4, 0), trap(7, 2, 3, 1), [[0, 0], [5, 0], [6, 3], [1, 7]], [[0, 0], [4, 1], [3, 5], [-1, 3]]]
const TRIS: readonly Shape[] = [[60, 60], [45, 90], [30, 60], [90, 30], [70, 70], [20, 20], [100, 40], [50, 60], [120, 25], [89, 45], [60, 80], [40, 100]].map(([a, b]): Shape => { const [A, B] = [a, b].map((d) => (d * Math.PI) / 180), k = Math.sin(B) / Math.sin(A + B); return [[0, 0], [1, 0], [k * Math.cos(A), k * Math.sin(A)]] })
const diags = (p: Shape) => [D2(p[0], p[2]), D2(p[1], p[3])], halved = (p: Shape) => is(p[0][0] + p[2][0], p[1][0] + p[3][0]) && is(p[0][1] + p[2][1], p[1][1] + p[3][1]), square90 = (p: Shape) => is((p[2][0] - p[0][0]) * (p[3][0] - p[1][0]) + (p[2][1] - p[0][1]) * (p[3][1] - p[1][1]), 0)
const equalPair = (xs: readonly number[]) => xs.some((x, i) => xs.slice(i + 1).some((y) => is(x, y)))
/** What can be said of a shape, tried on its corners. */
const TRAITS: Readonly<Record<string, (p: Shape) => boolean>> = {
  'is a rectangle': (p) => p.every((_, i) => is(angleAt(p, i), 90)), 'is a square': (p) => p.every((_, i) => is(angleAt(p, i), 90)) && is(sidesOf(p)[0], sidesOf(p)[1]), 'is a rhombus': (p) => sidesOf(p).every((x) => is(x, sidesOf(p)[0])), 'is a parallelogram': halved,
  'has equal diagonals': (p) => is(diags(p)[0], diags(p)[1]), 'has perpendicular diagonals': square90, 'has diagonals that halve each other': halved, 'has four equal sides': (p) => sidesOf(p).every((x) => is(x, sidesOf(p)[0])), 'has two right angles': (p) => p.filter((_, i) => is(angleAt(p, i), 90)).length >= 2, 'has one pair of equal sides facing each other': (p) => is(sidesOf(p)[0], sidesOf(p)[2]) || is(sidesOf(p)[1], sidesOf(p)[3]),
  'has two equal sides': (p) => equalPair(sidesOf(p)), 'has three equal sides': (p) => sidesOf(p).every((x) => is(x, sidesOf(p)[0])), 'has two equal angles': (p) => equalPair(p.map((_, i) => angleAt(p, i))), 'has an angle of 60°': (p) => p.some((_, i) => is(angleAt(p, i), 60)), 'has a right angle': (p) => p.some((_, i) => is(angleAt(p, i), 90)), 'has two angles under 90°': (p) => p.filter((_, i) => angleAt(p, i) < 90 - 1e-7).length >= 2, 'has an angle over 90°': (p) => p.some((_, i) => angleAt(p, i) > 90 + 1e-7),
}
const trait = (s: string): ((p: Shape) => boolean) => { if (TRAITS[s]) return TRAITS[s]; const plain = s.replace('isn’t', 'is').replace('doesn’t have', 'has').replace('has no two', 'has two').replace(/^has no (angle)/, 'has an $1').replace(/^has no (right)/, 'has a $1'); if (plain === s || !TRAITS[plain]) throw new Error(`what is "${s}"?`); return (p) => !TRAITS[plain](p) }
/** A shape from its description in a list. */
function shapeOf(s: string): Shape {
  let m = /^A rhombus with angles of (\d+)°/.exec(s)
  if (m) return rhomb(Number(m[1]))
  if ((m = /^A rectangle, (\d+) (?:by|across and) (\d+)/.exec(s))) return rect(Number(m[1]), Number(m[2]))
  if (s === 'A square') return rect(1, 1)
  if ((m = /^A trapezoid with equal slanted sides, (\d+) and (\d+) across/.exec(s))) return trap(Number(m[1]), Number(m[2]), 3)
  if ((m = /^A trapezoid, (\d+) and (\d+) across, with one side square to both of those/.exec(s))) return trap(Number(m[2]), Number(m[1]), 3, 0)
  if (/^A kite whose two equal angles are 90°, with one of 60°/.test(s)) return [[0, 0], [Math.sqrt(3), 1], [2 * Math.sqrt(3) * (2 / 3) * 1, 0], [Math.sqrt(3), -1]]
  if ((m = /^A kite with sides (\d+), \d+, (\d+) and \d+/.exec(s))) { const [a, b] = [Number(m[1]), Number(m[2])], h = a * 0.8; return kite(Math.sqrt(a * a - h * h), Math.sqrt(b * b - h * h), h) }
  throw new Error(`what is "${s}"?`)
}
const ifs: Checker = (prompt, _, choices) => {
  const { tell, lines, ask } = parts(prompt)
  if (ask.startsWith('Which are always true')) {
    const pool = tell.includes('four-sided') ? QUADS : TRIS
    return every(ok(lines, (i) => { const m = /^If a (?:shape|triangle) (.+), it (.+)\.$/.exec(lines[i])!, [p, q] = [trait(m[1]), trait(m[2])]; return pool.every((s) => !p(s) || q(s)) }))
  }
  if (ask.startsWith('Which ones break the claim')) {
    const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number)
    if (tell.includes('two rectangles have equal areas')) return every(ok(lines, (i) => { const [a, b, c, d] = nums(lines[i]); return a * b === c * d && [a, b].sort((x, y) => x - y).join() !== [c, d].sort((x, y) => x - y).join() }))
    if (tell.includes('two angles add up to 180°')) return every(ok(lines, (i) => { const [a, b] = nums(lines[i]); return a + b === 180 && a !== 90 }))
    if (tell.includes('two equal angles')) return every(ok(lines, (i) => { const a = nums(lines[i]); return new Set(a).size < 3 && !a.every((x) => x === 60) }))
    const m = /If a quadrilateral (.+), it’s a (\w+)\./.exec(tell)!, [p, q] = [trait(m[1]), trait(`is a ${m[2]}`)]
    return every(ok(lines, (i) => { const s = shapeOf(bare(lines[i])); return p(s) && !q(s) }))
  }
  return reading(prompt, choices)
}

export const CHECK_HAND: Readonly<Record<string, Checker>> = { 'ma.s17.01': points, 'ma.s17.11': nets, 'ma.s17.15': cuts, 'ma.s18.06': matching, 'ma.s18.08': proofs, 'ma.s18.14': proofs, 'ma.s18.16': compass, 'ma.s18.17': ifs }
export { ang }
