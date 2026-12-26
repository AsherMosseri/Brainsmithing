// Strand 24, networks: paths that use every line once (24.13), trees and
// shortest routes (24.14), and coloring (24.15). Every network is drawn with no
// lines crossing, and its picture's words list the lines.

import type { At, Net } from '../../../../diagram/types.ts'
import {
  Cap, choice, ends, factorial, four, joined, judged, judgedSlips, judgedSteps, keep, net, nums, open, orders, pl, range, roomy, skill, spots, total, txt, txts, until, wd, words,
  type Claim, type FullMaker, type R, type Vals, type Wrong,
} from './kit.ts'

const text = (o: Record<string, unknown>): Vals => o as unknown as Vals
/** A drawn network in one piece: its places and its lines. */
interface G { at: Record<string, At>; on: string[] }
/** One with this many places and lines (fewer, where there's no room for more), and nothing hanging loose. */
type Span = readonly [number, number]
function web(r: R, n: Span, lines: Span, ok: (g: G) => boolean = () => true): G {
  return until(() => {
    const at = spots(r, r.int(...n)), all = open(r, at), many = r.int(...lines)
    const on = r.shuffle(all).slice(0, many), g = { at, on }
    return joined(Object.keys(at), on) && ok(g) && roomy(net(at, on.map((e) => [e]))) ? g : null
  })
}
const namesOf = (g: G): string[] => Object.keys(g.at)
const odd = (g: G): string[] => namesOf(g).filter((a) => ends(g.on, a) % 2)
const plain = (g: G): Net => net(g.at, g.on.map((e) => [e]))
const counts = (v: Vals): string => { const on = txts(v, 'on'); return `Lines at each place: ${txts(v, 'names').map((a) => `${a} ${ends(on, a)}`).join(', ')}.` }
const kept = (g: G, more: Record<string, unknown> = {}): Vals => text({ names: namesOf(g), on: g.on, ...more })
const oddIn = (v: Vals): string[] => txts(v, 'names').filter((a) => ends(txts(v, 'on'), a) % 2)
const drawnAlike = (_: Vals, p: { prompt: string; diagram?: unknown }) => [p.prompt, JSON.stringify((p.diagram as Net | undefined)?.lines ?? '')]

// ---------- 24.13 Graphs and Euler paths ----------

const JOINTS = [['islands', 'bridges'], ['towns', 'roads'], ['rooms', 'doorways'], ['stations', 'tracks']] as const
const S2413 = skill('ma.s24.13',
  'Telling when a figure can be drawn without lifting the pencil.',
  'Count the lines at each place. A path that uses every line once has to leave each place it enters. So lines pair up everywhere, except where the path starts and ends. Say the figure is in one piece. Then it works when no place has an odd number of lines, or when exactly two do.',
  [
    {
      kind: 'lines at a place', at: [5, 0, 0], same: drawnAlike,
      make(r) { const g = web(r, [5, 6], [6, 8]), a = r.pick(namesOf(g).filter((x) => ends(g.on, x) > 1)); return { q: `How many lines meet at ${a}?`, v: kept(g, { a }), fig: plain(g), num: ends(g.on, a) } },
      steps: (v) => { const a = txt(v, 'a'), to = txts(v, 'on').filter((e) => e.includes(a)).map((e) => e.replace(a, '')).sort(); return [`${a} has a line to ${words(to)}.`, `Count them: ${to.length}`] },
      slips: (v): Wrong[] => { const n = ends(txts(v, 'on'), txt(v, 'a')); return [[n + 1, 'Count only the lines that end at this place.'], [n - 1, 'One line is missing. Go all the way round the place.'], [txts(v, 'on').length, 'That’s all the lines in the picture.']] },
    },
    {
      kind: 'can it be traced', at: [6, 0, 0], same: drawnAlike,
      make(r) { const yes = r.bool(), g = web(r, [5, 6], [6, 8], (x) => (yes ? odd(x).length <= 2 : odd(x).length > 2)); return { q: 'Can you trace every line exactly once without lifting your pencil?', v: kept(g), fig: plain(g), yes } },
      steps: (v) => { const o = oddIn(v); return [counts(v), o.length === 0 ? 'No place has an odd number.' : `${words(o)} have an odd number. That’s ${wd(o.length)} places.`, `It works with none or two, so the answer is ${o.length <= 2 ? 'yes' : 'no'}.`] },
    },
    {
      kind: 'how many are odd', at: [0, 5, 0], same: drawnAlike,
      make(r) { const g = web(r, [6, 7], [7, 10]); return { q: 'At how many places does an odd number of lines meet?', v: kept(g), fig: plain(g), num: odd(g).length } },
      steps: (v) => { const o = oddIn(v); return [counts(v), o.length ? `The odd ones are ${words(o)}: ${o.length}` : 'None of those is odd: 0'] },
      slips: (v): Wrong[] => { const n = oddIn(v).length; return [[txts(v, 'names').length - n, 'Those are the even ones.'], [n + 1, 'The number of odd places is always even. Count one of them again.'], [n - 1, 'The number of odd places is always even. Count one of them again.']] },
    },
    {
      kind: 'count lines from both ends', at: [0, 5, 0], told: true, same: (v) => ['ends', txt(v, 'ds')],
      make: (r) => until(() => { const n = r.int(5, 8), ds = range(n).map(() => r.int(1, 5)).sort((a, b) => b - a), [places, roads] = r.pick(JOINTS); return total(ds) % 2 || ds[0] >= n ? null : { q: `A map has ${wd(n)} ${places}. The number of ${roads} at each one is ${words(ds.map(String))}. Every one of the ${roads} joins two ${places}. How many ${roads} are there?`, v: text({ ds: keep(ds), roads }), num: total(ds) / 2 } }),
      steps: (v) => { const ds = nums(v, 'ds'); return [`Add them up: ${ds.join(' + ')} = ${total(ds)}.`, `Each one was counted at both of its ends, so halve it: ${total(ds)} ÷ 2 = ${total(ds) / 2}`] },
      slips: (v): Wrong[] => { const t = total(nums(v, 'ds')); return [[t, 'That counts each one twice, once at each end.'], [nums(v, 'ds').length, 'That’s how many places there are.']] },
    },
    {
      kind: 'where to start', at: [0, 0, 6], same: drawnAlike,
      make: (r) => until(() => {
        const g = web(r, [5, 7], [7, 9], (x) => odd(x).length === 2), o = odd(g), even = r.shuffle(namesOf(g).filter((a) => !o.includes(a))), say = (a: string, b: string) => `${[a, b].sort().join(' or ')} only`
        const why = (a: string) => `${a} has ${wd(ends(g.on, a))} lines, which pair up, so the path can’t have an end there.`
        return { q: 'To trace every line exactly once without lifting your pencil, where can you start?', v: kept(g), fig: plain(g), ...four([say(o[0], o[1]), 'These are the two places with an odd number of lines.'], [say(o[0], even[0]), why(even[0])], [say(even[0], even[1]), why(even[1])], ['Anywhere', 'That’s true only when no place has an odd number of lines.']) }
      }),
      steps: (v, p) => [counts(v), 'With two odd places, one is where the path starts and the other is where it ends.', `So it starts at: ${choice(p)}`],
    },
    {
      kind: 'how many strokes', at: [0, 0, 5], same: drawnAlike,
      make(r) { const g = web(r, [6, 8], [8, 11], (x) => odd(x).length >= 4); return { q: 'You draw this without going over a line twice. What’s the fewest times you put your pencil down?', v: kept(g), fig: plain(g), num: odd(g).length / 2 } },
      steps: (v) => { const o = oddIn(v); return [counts(v), `The odd ones are ${words(o)}.`, 'Each stroke has two ends, and every odd place has to be the end of one.', `So the fewest is ${o.length} ÷ 2 = ${o.length / 2}`] },
      slips: (v): Wrong[] => { const o = oddIn(v).length; return [[o, 'One stroke takes care of two odd places, one at each end.'], [1, 'One stroke is enough only with two odd places at most.'], [o / 2 - 1, 'Count the first stroke too.']] },
    },
    {
      kind: 'could it be drawn', at: [0, 0, 4], told: true, same: (_, p) => ['could', p.prompt],
      make(r) {
        const one = (): Claim => { const n = r.int(4, 6), ds = range(n).map(() => r.int(1, 4)).sort((a, b) => b - a), t = total(ds), o = ds.filter((x) => x % 2).length; return [`${Cap(words(ds.map(wd)))}.`, t % 2 === 0, t % 2 ? `That adds up to ${t}. Every line has two ends, so the total has to be even.` : `That adds up to ${t}, which is even, so the ends pair up into ${t / 2} lines. ${o ? `${Cap(wd(o))} of the places are odd, and that’s an even number of them.` : 'No place is odd.'}`] }
        const cs = until(() => { const c = range(4).map(one), ok = c.filter((x) => x[1]).length; return ok > 0 && ok < 4 && new Set(c.map((x) => x[0])).size === 4 ? c : null })
        return judged('Each list says how many lines meet at each place. Two places can have more than one line between them, and a line can’t join a place to itself.', cs, 'Which could be the whole network?')
      },
      steps: (v) => judgedSteps(v, 'it could', 'it can’t'), slips: judgedSlips,
    },
  ])

// ---------- 24.14 Trees and shortest paths ----------

type Sized = Record<string, number>
const lengthOf = (size: Sized, a: string, b: string): number => size[a + b] ?? size[b + a]
/** The best way from a place to every other: how far, and by which place it comes in. */
function routes(names: readonly string[], size: Sized, from: string): Record<string, { far: number; by: string[]; ways: number }> {
  const out: Record<string, { far: number; by: string[]; ways: number }> = { [from]: { far: 0, by: [from], ways: 1 } }, done = new Set<string>()
  for (;;) {
    const next = names.filter((n) => out[n] && !done.has(n)).sort((a, b) => out[a].far - out[b].far)[0]
    if (!next) return out
    done.add(next)
    for (const e of Object.keys(size)) if (e.includes(next)) {
      const to = e.replace(next, ''), far = out[next].far + size[e]
      if (!out[to] || far < out[to].far) out[to] = { far, by: [...out[next].by, to], ways: out[next].ways }
      else if (far === out[to].far && !done.has(to)) out[to].ways += out[next].ways
    }
  }
}
/** The lines a cheapest tree takes, cheapest first, and the ones it skips on the way. */
function cheapest(size: Sized): { took: string[]; tried: [string, boolean][] } {
  const group: Record<string, string> = {}, top = (x: string): string => (group[x] && group[x] !== x ? top(group[x]) : x), took: string[] = [], tried: [string, boolean][] = []
  for (const e of Object.keys(size).sort((a, b) => size[a] - size[b])) { const a = top(e[0]), b = top(e[1]); tried.push([e, a !== b]); if (a !== b) { group[a] = b; took.push(e) } }
  return { took, tried }
}
/** The cost of going the way that always takes the shortest line next, or null when that gets stuck. */
function greedy(size: Sized, from: string, to: string): number | null {
  let at = from, far = 0
  const seen = new Set([from])
  while (at !== to) { const next = Object.keys(size).filter((e) => e.includes(at) && !seen.has(e.replace(at, ''))).sort((a, b) => size[a] - size[b])[0]; if (!next) return null; far += size[next]; at = next.replace(at, ''); seen.add(at) }
  return far
}
/** A network with a different number on each line, or nearly. */
function roads(r: R, n: Span, lines: Span, lo: number, hi: number, apart = false): { g: G; size: Sized } {
  return until(() => {
    const g = web(r, n, lines), ks = apart ? r.shuffle(range(hi - lo + 1, lo)).slice(0, g.on.length) : g.on.map(() => r.int(lo, hi)), size = Object.fromEntries(g.on.map((e, i) => [e, ks[i]]))
    return roomy(net(g.at, g.on.map((e) => [e, size[e]]))) ? { g, size } : null
  })
}
const sizes = (v: Vals): Sized => Object.fromEntries(txts(v, 'on').map((e, i) => [e, nums(v, 'ks')[i]]))
const priced = (g: G, size: Sized): Net => net(g.at, g.on.map((e) => [e, size[e]]))
const keepSizes = (g: G, size: Sized, more: Record<string, unknown> = {}): Vals => kept(g, { ks: keep(g.on.map((e) => size[e])), ...more })
const show = (by: readonly string[]): string => by.join(' to ')
const addUp = (size: Sized, by: readonly string[]): string => `${by.slice(1).map((b, i) => lengthOf(size, by[i], b)).join(' + ')} = ${total(by.slice(1).map((b, i) => lengthOf(size, by[i], b)))}`
const LINKS = [['computers', 'cables'], ['cabins', 'paths'], ['towns', 'roads'], ['lamps', 'wires'], ['villages', 'bridges']] as const

const S2414 = skill('ma.s24.14',
  'Finding the shortest way through a network, or the cheapest way to join it up.',
  'A tree joins every place and has no loops, so n places take n − 1 lines. For the cheapest tree, take the cheapest line first, and skip any that closes a loop. For the shortest route, write the best distance to each place. Work outward from the start.',
  [
    {
      kind: 'how long is this way', at: [5, 0, 0], same: drawnAlike,
      make: (r) => until(() => { const { g, size } = roads(r, [5, 6], [6, 7], 2, 15), names = namesOf(g), from = r.pick(names), by = [from]; for (let i = 0; i < 3; i++) { const to = r.shuffle(g.on.filter((e) => e.includes(by.at(-1)!)).map((e) => e.replace(by.at(-1)!, ''))).find((x) => !by.includes(x)); if (to) by.push(to) } return by.length < 4 ? null : { q: `Each number is a distance in miles. How many miles is it from ${show(by)}?`, v: keepSizes(g, size, { by }), fig: priced(g, size), num: total(by.slice(1).map((b, i) => lengthOf(size, by[i], b))) } }),
      steps: (v) => { const by = txts(v, 'by'), s = sizes(v); return [by.slice(1).map((b, i) => `${by[i]} to ${b} is ${lengthOf(s, by[i], b)}`).join(', ') + '.', addUp(s, by)] },
      slips: (v): Wrong[] => { const by = txts(v, 'by'), s = sizes(v), legs = by.slice(1).map((b, i) => lengthOf(s, by[i], b)); return [[legs[0] + legs[1], 'That stops one line early.'], [total(nums(v, 'ks')), 'That adds every line in the picture.']] },
    },
    {
      kind: 'how many lines a tree has', at: [5, 0, 0], told: true, same: (v) => ['tree', v.n, v.i],
      make(r) { const i = r.int(0, LINKS.length - 1), [what, by] = LINKS[i], n = r.int(6, 40); return { q: `There are ${n} ${what}, joined by as few ${by} as possible, so that each can be reached from every other. How many ${by} are there?`, v: { n, i }, num: n - 1 } },
      steps: (v) => ['Start with one place. Each new line brings in one more place.', 'A line between two places that are joined already would be one too many.', `So it takes one fewer than the number of places: ${v.n} − 1 = ${v.n - 1}`],
      slips: (v): Wrong[] => [[v.n, 'The first place needs no line to bring it in.'], [(v.n * (v.n - 1)) / 2, 'That joins every pair directly. They only have to be reachable.'], [v.n / 2, 'That only joins them in pairs.']],
    },
    {
      kind: 'the shortest route', at: [0, 6, 0], same: drawnAlike,
      make: (r) => until(() => { const { g, size } = roads(r, [6, 7], [8, 10], 2, 15), [a, b] = r.shuffle(namesOf(g)), best = routes(namesOf(g), size, a)[b], few = greedy(size, a, b); return best.ways > 1 || best.by.length < 4 ? null : { q: `Each number is a distance in miles. How many miles is the shortest way from ${a} to ${b}?`, v: keepSizes(g, size, { a, b, greedy: few ?? 0 }), fig: priced(g, size), num: best.far } }),
      steps: (v) => shortest(v, sizes(v)),
      slips: (v): Wrong[] => { const s = sizes(v), a = txt(v, 'a'), b = txt(v, 'b'), names = txts(v, 'names'), one = routes(names, Object.fromEntries(Object.keys(s).map((e) => [e, 1])), a)[b].by, cost = total(one.slice(1).map((x, i) => lengthOf(s, one[i], x))); return [[cost, 'That way has the fewest lines, but another way has fewer miles.'], ...(v.greedy ? [[v.greedy, 'Taking the shortest line at each place doesn’t always give the shortest way. Compare whole routes.'] as Wrong] : []), [one.length - 1, 'That counts lines. Add their miles.']] },
    },
    {
      kind: 'join it all for the least', at: [0, 6, 0], same: drawnAlike,
      make: (r) => until(() => { const { g, size } = roads(r, [5, 6], [7, 9], 1, 16, true), { took, tried } = cheapest(size); return tried.slice(0, took.length).every(([, ok]) => ok) ? null : { q: 'Each number is a line’s cost in dollars. What’s the least it can cost to join every place?', v: keepSizes(g, size), fig: priced(g, size), num: total(took.map((e) => size[e])) } }),
      steps: (v) => treeSteps(sizes(v)),
      slips: (v): Wrong[] => { const s = sizes(v), { took } = cheapest(s), n = took.length, low = Object.values(s).sort((a, b) => a - b).slice(0, n); return [[total(low), `The ${wd(n)} cheapest lines include one that closes a loop, and they miss a place.`], [total(Object.values(s)), 'That pays for every line. Leave out the ones that close a loop.'], [total(took.slice(0, -1).map((e) => s[e])), 'One place isn’t joined yet.']] },
    },
    {
      kind: 'with a road closed', at: [0, 0, 6], same: drawnAlike,
      make: (r) => until(() => {
        const { g, size } = roads(r, [6, 7], [9, 10], 2, 15), names = namesOf(g), [a, b] = r.shuffle(names), best = routes(names, size, a)[b], i = r.int(0, best.by.length - 2), cut = [best.by[i], best.by[i + 1]].sort(), less = Object.fromEntries(Object.entries(size).filter(([e]) => !(e.includes(cut[0]) && e.includes(cut[1])))), next = routes(names, less, a)[b]
        return best.ways > 1 || best.by.length < 3 || !next || next.ways > 1 || next.far === best.far ? null : { q: `The numbers are miles. The road from ${cut[0]} to ${cut[1]} is closed. How many miles is the shortest way from ${a} to ${b} now?`, v: keepSizes(g, size, { a, b, c: cut[0], d: cut[1], was: best.far }), fig: priced(g, size), num: next.far }
      }),
      steps: (v) => [`Leave out the line from ${txt(v, 'c')} to ${txt(v, 'd')}.`, ...shortest(v, open_(v))],
      slips: (v): Wrong[] => [[v.was, 'That way uses the closed road.'], [v.was + lengthOf(sizes(v), txt(v, 'c'), txt(v, 'd')), 'The closed road can’t be used at all. Find another whole route.']],
    },
    {
      kind: 'which line is next', at: [0, 0, 4], same: drawnAlike,
      make: (r) => until(() => {
        const { g, size } = roads(r, [6, 6], [8, 9], 1, 16, true), { took, tried } = cheapest(size), i = tried.findIndex(([, ok]) => !ok), j = tried.findIndex(([, ok], k) => k > i && ok)
        if (i < 0 || j < 0) return null
        const so = tried.slice(0, i).filter(([, ok]) => ok).map(([e]) => e), next = tried[j][0], loops = tried.slice(i, j).map(([e]) => e), later = tried.slice(j + 1).map(([e]) => e), say = (e: string) => [...e].sort().join(' to ')
        const wrong = [...loops.map((e) => [say(e), `It’s cheaper, but both ends are joined already, so it closes a loop.`] as const), ...later.map((e) => [say(e), `It costs ${size[e]}, and a cheaper one that closes no loop is left.`] as const)].slice(0, 3)
        return wrong.length < 3 || so.length < 2 || took.length !== 5 ? null : { q: `Building the cheapest tree, you’ve taken ${words(so.map(say))}. Which line do you take next?`, v: keepSizes(g, size, { so, loops, next }), fig: net(g.at, g.on.map((e): readonly [string, number, true?] => (so.includes(e) ? [e, size[e], true] : [e, size[e]]))), ...four([say(next), 'It’s the cheapest one left that doesn’t close a loop.'], ...wrong) }
      }),
      steps(v, p) { const s = sizes(v), say = (e: string) => [...e].sort().join(' to '); return ['Look at the cheapest line that’s left, then the next cheapest.', ...txts(v, 'loops').map((e) => `${say(e)} costs ${s[e]}, but its ends are joined already. Skip it.`), `The next one brings in a new place: ${choice(p)}`] },
    },
    {
      kind: 'lines to take out', at: [0, 0, 4], told: true, same: (v) => ['cut', v.n, v.e, v.i],
      make(r) { const i = r.int(0, LINKS.length - 1), [what, by] = LINKS[i], n = r.int(6, 30), e = n - 1 + r.int(2, Math.min(20, ((n - 1) * (n - 2)) / 2)); return { q: `A network has ${n} ${what} and ${e} ${by}, and each can be reached from every other. Some of the ${by} are taken out, one at a time, and everything stays joined. What’s the greatest number that can go?`, v: { n, e, i }, num: e - n + 1 } },
      steps: (v) => ['When no more can go, there are no loops left. That’s a tree.', `A tree with ${v.n} places has ${v.n} − 1 = ${v.n - 1} lines.`, `The rest can go: ${v.e} − ${v.n - 1} = ${v.e - v.n + 1}`],
      slips: (v): Wrong[] => [[v.e - v.n, `A tree has one fewer line than places, so ${v.n - 1} stay, not ${v.n}.`], [v.n - 1, 'That’s how many have to stay.'], [v.e, 'Then nothing would be joined.']],
    },
  ])
/** The roads that are still open. */
const open_ = (v: Vals): Sized => Object.fromEntries(Object.entries(sizes(v)).filter(([e]) => !(e.includes(txt(v, 'c')) && e.includes(txt(v, 'd')))))
function shortest(v: Vals, s: Sized): string[] {
  const all = routes(txts(v, 'names'), s, txt(v, 'a')), b = txt(v, 'b'), best = all[b], near = Object.entries(all).filter(([n, x]) => x.far > 0 && x.far < best.far && n !== b).sort((x, y) => x[1].far - y[1].far)
  return [`Work outward from ${txt(v, 'a')}. The best distance to each place: ${near.map(([n, x]) => `${n} ${x.far}`).join(', ')}.`, `The best way into ${b} is from ${best.by.at(-2)}.`, best.by.length > 2 ? `So go ${show(best.by)}: ${addUp(s, best.by)}` : `So go straight there: ${best.far}`]
}
function treeSteps(s: Sized): string[] {
  const { took, tried } = cheapest(s), say = (e: string) => [...e].sort().join(' to '), last = tried.findIndex(([e]) => e === took.at(-1)), skips = tried.slice(0, last).filter(([, ok]) => !ok).map(([e]) => e)
  return ['Take the cheapest line, then the next cheapest, and skip any that closes a loop.', `Take ${took.map((e) => `${say(e)} for ${s[e]}`).join(', ')}.`, `Skip ${words(skips.map((e) => `${say(e)} for ${s[e]}`))}, since ${skips.length > 1 ? 'they close loops' : 'it closes a loop'}.`, `${took.map((e) => s[e]).join(' + ')} = ${total(took.map((e) => s[e]))}`]
}

// ---------- 24.15 Coloring graphs ----------

/** Every way to color the places with k colors so that no line joins two the same. */
function colorings(names: readonly string[], on: readonly string[], k: number): number[][] {
  let out: number[][] = [[]]
  for (const [i, n] of names.entries()) out = out.flatMap((c) => range(k).filter((x) => names.slice(0, i).every((m, j) => c[j] !== x || !on.some((e) => e.includes(n) && e.includes(m)))).map((x) => [...c, x]))
  return out
}
const fewest = (names: readonly string[], on: readonly string[]): number => range(6, 1).find((k) => colorings(names, on, k).length)!
const COLORS = ['red', 'blue', 'green', 'yellow'] as const
/** Three places all joined to each other, or a ring with an odd number of places: why two colors aren't enough. */
function reason(names: readonly string[], on: readonly string[], k: number): string {
  const link = (a: string, b: string) => on.some((e) => e.includes(a) && e.includes(b))
  if (k === 2) return 'Any two joined places have to differ, so one color isn’t enough.'
  if (k === 4) { const f = names.flatMap((a, i) => names.slice(i + 1).flatMap((b, j) => names.slice(i + j + 2).flatMap((c, l) => names.slice(i + j + l + 3).map((d) => [a, b, c, d])))).find((q) => q.every((x, i) => q.slice(i + 1).every((y) => link(x, y)))); if (f) return `${words(f)} are all joined to each other, so they need four.` }
  const t = names.flatMap((a, i) => names.slice(i + 1).flatMap((b, j) => names.slice(i + j + 2).map((c) => [a, b, c]))).find(([a, b, c]) => link(a, b) && link(b, c) && link(a, c))
  return k === 3 && t ? `${words(t)} are all joined to each other, so they need three.` : k === 3 ? 'A ring with an odd number of places can’t take turns between two colors.' : 'Try three colors, and you get stuck however you start.'
}
/** One right coloring in words: "red for A and D, blue for B". */
const inColors = (names: readonly string[], c: readonly number[]): string => [...new Set(c)].sort().map((k) => `${COLORS[k]} for ${words(names.filter((_, i) => c[i] === k))}`).join(', ')
const CLASHES = [['clubs', 'share a member', 'can’t meet at the same time', 'meeting times'], ['exams', 'share a student', 'can’t be in the same hour', 'hours'], ['radio stations', 'are close together', 'can’t use the same channel', 'channels'], ['fish', 'fight', 'can’t share a tank', 'tanks']] as const
const S2415 = skill('ma.s24.15',
  'Giving out as few colors, times or rooms as you can, with nothing clashing.',
  'Join two places when they can’t have the same color. Then color so that every line has two different ends. Places that are all joined to each other each need their own color. That shows you can’t do with fewer. To show that a number is enough, find one coloring that works.',
  [
    {
      kind: 'does it clash', at: [6, 0, 0], told: true, same: drawnAlike,
      make(r) { const g = web(r, [5, 6], [6, 8]), names = namesOf(g), c = until(() => { const x = names.map(() => r.int(0, 2)); return new Set(x).size === 3 ? x : null }), bad = g.on.filter((e) => c[names.indexOf(e[0])] === c[names.indexOf(e[1])]); return { q: `Color it with ${inColors(names, c)}. How many lines have the same color at both ends?`, v: kept(g, { c: keep(c), bad }), fig: plain(g), num: bad.length } },
      steps: (v) => { const bad = txts(v, 'bad'); return ['Go through the lines one at a time and compare the two ends.', bad.length ? `These have the same color at both ends: ${bad.map((e) => [...e].sort().join(' to ')).join(', ')}.` : 'Every line has two different colors at its ends.', `So that’s how many clash: ${bad.length}`] },
      slips: (v): Wrong[] => { const n = txts(v, 'bad').length; return [[txts(v, 'on').length - n, 'Those are the lines that are fine.'], [n + 1, 'Two places can share a color when no line joins them.'], [n - 1, 'One is missing. Go through every line.']] },
    },
    {
      kind: 'how many choices are left', at: [5, 0, 0], same: (_, p) => ['left', p.prompt, JSON.stringify((p.diagram as Net).lines)],
      make: (r) => until(() => { const g = web(r, [5, 6], [7, 9]), names = namesOf(g), a = r.pick(names), near = g.on.filter((e) => e.includes(a)).map((e) => e.replace(a, '')).sort(), k = r.int(4, 6); if (near.length < 2) return null; const c = near.map(() => r.int(0, 2)), used = new Set(c).size; if (g.on.some((e) => near.includes(e[0]) && near.includes(e[1]) && c[near.indexOf(e[0])] === c[near.indexOf(e[1])])) return null; return { q: `You have ${wd(k)} colors. ${words(near.map((n, i) => `${n} is ${COLORS[c[i]]}`))}. How many colors can ${a} be?`, v: kept(g, { a, k, used, near: near.length }), fig: plain(g), num: k - used } }),
      steps: (v) => [`Every place joined to ${txt(v, 'a')} is colored already, with ${pl(v.used, 'color')}.`, `${txt(v, 'a')} can’t be ${v.used > 1 ? 'any of those' : 'that one'}: ${v.k} − ${v.used} = ${v.k - v.used}`],
      slips: (v): Wrong[] => [[v.k - v.near, 'Two of the places next to it have the same color. That color is only lost once.'], [v.used, 'Those are the colors it can’t be.'], [v.k, 'It has to differ from every place it’s joined to.']],
    },
    {
      kind: 'the fewest colors', at: [0, 6, 0], same: drawnAlike,
      make: (r) => until(() => { const g = web(r, [5, 7], [6, 11]), k = fewest(namesOf(g), g.on); return k === 4 || (k === 2 ? r.bool(0.7) : r.bool(0.4)) ? { q: 'Joined places have to be different colors. What’s the fewest colors that will do?', v: kept(g, { k }), fig: plain(g), num: k } : null }),
      steps: (v) => { const names = txts(v, 'names'), on = txts(v, 'on'), c = colorings(names, on, v.k)[0]; return [reason(names, on, v.k), `One way that works: ${inColors(names, c)}.`, `So the fewest is: ${v.k}`] },
      slips: (v): Wrong[] => [[v.k + 1, 'That’s enough, but you can do with fewer. Use a color again wherever two places aren’t joined.'], [v.k - 1, 'Then two joined places would have the same color.'], [txts(v, 'names').length, 'Places that aren’t joined can share a color.'], [Math.max(...txts(v, 'names').map((n) => ends(txts(v, 'on'), n))), 'The most lines at one place doesn’t settle it. Try a coloring.']],
    },
    {
      kind: 'sort out a schedule', at: [0, 5, 0], told: true, same: (_, p) => ['schedule', p.prompt],
      make: (r) => until(() => { const g = web(r, [5, 6], [5, 8]), names = namesOf(g), k = fewest(names, g.on), [what, why, rule, slots] = r.pick(CLASHES), on = g.on.map((e) => [...e].sort().join('')).sort(); return k < 3 && r.bool(0.7) ? null : { q: `There are ${wd(names.length)} ${what}, ${names[0]} to ${names.at(-1)}. Two that ${why} ${rule}. The pairs that ${why} are ${words(on)}. What’s the fewest ${slots} needed?`, v: text({ names, on, k, slots }), num: k } }),
      steps: (v) => { const names = txts(v, 'names'), on = txts(v, 'on'), c = colorings(names, on, v.k)[0]; return ['Draw a line for each pair that clashes, and color the network.', reason(names, on, v.k), `One way that works puts these together: ${range(v.k).map((k) => names.filter((_, i) => c[i] === k).join('')).join(', ')}.`, `So the fewest is: ${v.k}`] },
      slips: (v): Wrong[] => [[v.k + 1, 'That’s enough, but you can do with fewer.'], [v.k - 1, 'Then two that clash would be put together.'], [txts(v, 'names').length, 'The ones that don’t clash can go together.'], [txts(v, 'on').length, 'That’s how many pairs clash.']],
    },
    {
      kind: 'how many ways to color it', at: [0, 0, 6], same: drawnAlike,
      make: (r) => until(() => { const n = r.int(4, 5), g = web(r, [n, n], [n - 1, n + 1]), names = namesOf(g), k = r.int(3, 4), ways = colorings(names, g.on, k).length; return peel(names, g.on) === null || ways < 6 ? null : { q: `You have ${wd(k)} colors, and joined places have to differ. In how many ways can you color this?`, v: kept(g, { k, ways }), fig: plain(g), num: ways } }),
      steps: (v) => { const order = peel(txts(v, 'names'), txts(v, 'on'))!; return ['Color one place at a time. Go in an order where the ones next to it that are done all differ from each other.', ...order.map(([a, near], i) => (i ? `${a} is joined to ${words(near)}, so it has ${pl(v.k - near.length, 'choice')}.` : `${a} can be any of the ${wd(v.k)}.`)), `${order.map(([, near]) => v.k - near.length).join(' × ')} = ${v.ways}`] },
      slips: (v): Wrong[] => { const n = txts(v, 'names').length; return [[v.k ** n, 'That lets joined places have the same color.'], [v.k * (v.k - 1) ** (n - 1), 'A place that’s joined to two colored ones has two fewer choices.'], ...(n <= v.k ? [[orders(v.k, n), 'Places that aren’t joined can share a color.'] as Wrong] : []), [factorial(n), 'That puts the places in order. Count the colors each one can have.']] },
    },
    {
      kind: 'does it have to be', at: [0, 0, 5], same: drawnAlike,
      make: (r) => until(() => {
        const g = web(r, [5, 6], [7, 9]), names = namesOf(g), link = (a: string, b: string) => g.on.some((e) => e.includes(a) && e.includes(b)), [a, b, c] = r.shuffle(names)
        if (!link(a, b) || (link(a, c) || !link(b, c)) && r.bool(0.4)) return null
        const ways = colorings(names, g.on, 3).filter((x) => x[names.indexOf(a)] === 0 && x[names.indexOf(b)] === 1), can = [...new Set(ways.map((x) => x[names.indexOf(c)]))].sort()
        if (!can.length || (can.length > 1 && r.bool(0.35))) return null
        // Where the color is settled, it has to follow by the rule in the working, and not next to both at once every time.
        const tale = can.length === 1 ? settled(g.on, names, a, b, c) : null
        if (can.length === 1 && (!tale || (tale.length < 2 && r.bool(0.7)))) return null
        const right = can.length === 1 ? COLORS[can[0]] : 'open', word = (x: string) => (x === 'open' ? 'It could be more than one of them' : Cap(x))
        return { q: `You have red, blue and green, and joined places differ. ${a} is red and ${b} is blue. What color is ${c}?`, v: kept(g, { a, b, c, right, tale: tale ?? [], two: ways[0].map(String), other: (ways.find((x) => x[names.indexOf(c)] !== ways[0][names.indexOf(c)]) ?? ways[0]).map(String) }), fig: plain(g), ...four([word(right), right === 'open' ? 'There are colorings with different colors there.' : 'Every coloring that works has this color there.'], ...['red', 'blue', 'green', 'open'].filter((x) => x !== right).map((x) => [word(x), x === 'open' ? 'Try the others there, and two joined places end up the same.' : right === 'open' && can.some((k) => COLORS[k] === x) ? 'That works, and so does another color.' : 'Then two joined places end up the same.'] as const)) }
      }),
      steps(v, p) { const names = txts(v, 'names'), a = nums(v, 'two'), b = nums(v, 'other'), c = names.indexOf(txt(v, 'c')); return txt(v, 'right') === 'open' ? ['Try to finish the coloring in different ways.', `One way: ${inColors(names, a)}.`, `Another way: ${inColors(names, b)}.`, `${names[c]} differs, so the answer is: ${choice(p)}`] : ['Go from place to place. One that’s joined to two different colors has to be the third.', ...txts(v, 'tale'), `So ${names[c]} is: ${choice(p)}`] },
    },
  ])
/** How the color of one place follows from two that are given, a line for each place on the way that matters. Null when "joined to two colors, so it's the third" never reaches it. */
function settled(on: readonly string[], names: readonly string[], a: string, b: string, goal: string): string[] | null {
  const at = new Map<string, { k: number; from: string[] }>([[a, { k: 0, from: [] }], [b, { k: 1, from: [] }]])
  while (!at.has(goal)) {
    const next = names.filter((n) => !at.has(n)).map((n) => ({ n, from: [0, 1, 2].flatMap((k) => on.filter((e) => e.includes(n)).map((e) => e.replace(n, '')).filter((x) => at.get(x)?.k === k).slice(0, 1)) })).filter((x) => x.from.length === 2)
    if (!next.length) return null
    const { n, from } = next.find((x) => x.n === goal) ?? next[0]
    at.set(n, { k: 3 - from.reduce((s, x) => s + at.get(x)!.k, 0), from })
  }
  const need = new Set([goal]), all = [...at.keys()].reverse()
  for (const n of all) if (need.has(n)) at.get(n)!.from.forEach((x) => need.add(x))
  return [...at.keys()].filter((n) => need.has(n) && at.get(n)!.from.length).map((n) => { const { k, from } = at.get(n)!; return `${n} is joined to ${words([...from].sort().map((x) => `${x}, which is ${COLORS[at.get(x)!.k]}`)).replace(' and ', ', and to ')}. So it’s ${COLORS[k]}.` })
}
/** An order for coloring where the joined places already done are joined to each other too, so the choices multiply. Null when there's none. */
function peel(names: readonly string[], on: readonly string[]): [string, string[]][] | null {
  const link = (a: string, b: string) => on.some((e) => e.includes(a) && e.includes(b)), go = (done: [string, string[]][]): [string, string[]][] | null => {
    if (done.length === names.length) return done
    for (const n of names) { if (done.some(([d]) => d === n)) continue; const near = done.map(([d]) => d).filter((d) => link(d, n)); if ((done.length && !near.length) || near.some((x, i) => near.slice(i + 1).some((y) => !link(x, y)))) continue; const out = go([...done, [n, near]]); if (out) return out }
    return null
  }
  return go([])
}

export const GRAPH_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s24.13': S2413, 'ma.s24.14': S2414, 'ma.s24.15': S2415 }
