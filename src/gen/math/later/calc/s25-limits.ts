// Strand 25: limits. What a graph or a table is heading for, what a rule is
// heading for, where a graph breaks, and what happens far out.

import type { Plot } from '../../../../diagram/types.ts'
import { scaled } from '../../build.ts'
import {
  and, at, choice, DOWN, eq, fac, factored, frac, fromRoots, keep, leg, less1, lessAt, lim, LIMIT, m, N, neg, NONE, numbered, nums, nz, over, plane, poly, roomy, signed, skill, texts, three, twoLegs, txt, until, UP, V, value, wrongs, xIs,
  type FullMaker, type Grid, type R, type Side, type Wrong,
} from './kit.ts'

const list = (xs: readonly number[]): string => [...xs].sort((a, b) => a - b).map((x) => N(x)).join(', ')
const F = 'f(x)', limF = (c: number, side?: Side) => m(lim(c, F, side))
const dotAt = (c: number, k: number) => ({ points: [{ x: c, y: k }] })

// ---------- 25.01 Limits from graphs and tables ----------

/** A graph with a hole at (c, L): two straight pieces, or a parabola. */
function holed(r: R, c: number, L: number, dot: number | null): Grid {
  const more = dot === null ? {} : dotAt(c, dot)
  if (r.bool(0.4)) {
    const [a, h] = until(() => { const a = r.pick([1, -1]), h = c + r.pick([-2, -1, 0, 1, 2]), k = L - a * (c - h) ** 2; return Math.abs(k) <= 4 ? [a, h] : null }), k = L - a * (c - h) ** 2
    const p: Plot = { f: 'ratio', top: [a, -2 * a * h, a * h * h + k], bottom: [1], holes: [[c, L]] }
    return plane({ plots: [p], ...more })
  }
  return plane({ brief: true, runs: twoLegs(r, c, L, L, ['open', 'open']), ...more })
}
/** Two heights at a jump, with the filled end on one side or the other, or neither. */
const jump = (r: R, c: number, l: number, u: number, fill: Side | null): Grid => plane({ brief: true, runs: twoLegs(r, c, l, u, [fill === 'left' ? 'dot' : 'open', fill === 'right' ? 'dot' : 'open']) })
const tableOf = (xs: readonly string[], ys: readonly string[]) => ({ kind: 'table' as const, rows: [{ name: 'x', cells: [...xs] }, { name: 'f', cells: [...ys] }] })
/** So many hundredths, with a real minus sign. */
const cents = (n: number): string => { const s = `${Math.abs(n)}`.padStart(3, '0'), t = `${s.slice(0, -2)}.${s.slice(-2)}`.replace(/\.?0+$/, ''); return `${n < 0 ? '−' : ''}${t}` }
/** Values closing in on L from the left and R from the right, a tenth and then a hundredth away. */
const closing = (c: number, L: number, R_: number, s1: number, s2: number): { xs: string[]; ys: string[] } => ({ xs: [-10, -1, 1, 10].map((d) => cents(100 * c + d)), ys: [100 * L - 10 * s1, 100 * L - s1, 100 * R_ + s2, 100 * R_ + 10 * s2].map(cents) })
const walls = (a: number, c: number, twice: boolean): Grid => plane({ plots: [twice ? { f: 'ratio', top: [a], bottom: [1, -2 * c, c * c] } : { f: 'ratio', top: [a], bottom: [1, -c] }], lines: [{ a: [c, 0], b: [c, 1], dash: true }] })
const WAY: Readonly<Record<number, string>> = { 1: 'up', [-1]: 'down' }

const S2501 = skill('ma.s25.01', 'Finding what a function is heading for as x gets close to a number.',
  'A limit is where a graph is heading, not where it is. Follow the graph toward an x from both sides. If both sides head for one height, that’s the limit. What happens right at that x doesn’t matter. The point there can be somewhere else, or missing.', [
    {
      kind: 'from a graph', at: [5, 0, 0], tight: true,
      make(r) { const c = r.int(-3, 3), L = r.int(-3, 3), k = r.bool(0.65) ? until(() => { const k = r.int(-4, 4); return Math.abs(k - L) > 1 ? k : null }) : null; return { q: `This is the graph of f. What is ${limF(c)}?`, v: { c, L, has: k === null ? 0 : 1, k: k ?? 0 }, fig: holed(r, c, L, k), num: L } },
      steps: (v) => [`Follow the graph toward x = ${N(v.c)} from the left. It heads for a height of ${N(v.L)}.`, 'Now come from the right. It heads for the same height.', v.has ? `At x = ${N(v.c)} itself, the filled dot is at ${N(v.k)}. The limit doesn’t look there.` : `At x = ${N(v.c)} itself there’s a hole. The limit doesn’t look there.`, `Both sides agree, so the limit is ${N(v.L)}`],
      slips: (v) => wrongs(v.has && [v.k, `That’s the filled dot, so it’s ${m(`f(${N(v.c)})`)}. The limit is where the rest of the graph is heading.`], [v.c, 'That’s the x. The limit is a height.']),
    },
    {
      kind: 'from a table', at: [5, 0, 0],
      make(r) { const c = r.int(1, 9), L = signed(r, 1, 9, 0.3), s1 = nz(r, 1, 6), s2 = until(() => { const s = nz(r, 1, 6); return s === s1 ? null : s }), t = closing(c, L, L, s1, s2); return { q: `The table shows values of f close to ${xIs(c)}. What whole number does ${limF(c)} look like?`, v: { c, L, s1, s2 }, fig: tableOf(t.xs, t.ys), num: L } },
      steps(v) { const { xs, ys } = closing(v.c, v.L, v.L, v.s1, v.s2); return [`From the left, x goes ${xs[0]}, ${xs[1]}. The values go ${ys[0]}, ${ys[1]}, closing in on ${N(v.L)}.`, `From the right, x goes ${xs[3]}, ${xs[2]}. The values go ${ys[3]}, ${ys[2]}, closing in on ${N(v.L)} too.`, `Both sides head for the same number, ${N(v.L)}`] },
      slips: (v) => [[v.c, `That’s where x is heading. The limit is where the values of f are heading.`], [scaled(100 * v.L - v.s1, 2), 'That’s the closest value in the table. They’re still moving, so say where they’re heading.'], [scaled(100 * v.L + v.s2, 2), 'That’s the closest value in the table. They’re still moving, so say where they’re heading.']],
    },
    {
      kind: 'from one side', at: [0, 5, 3], tight: true,
      make(r) { const c = r.int(-3, 3), [l, u] = until(() => { const l = r.int(-4, 4), u = r.int(-4, 4); return Math.abs(l - u) > 1 ? [l, u] : null }), fill = r.pick(['left', 'right'] as const), side = r.pick(['left', 'right'] as const); return { q: `This is the graph of f. What is ${limF(c, side)}?`, v: V({ c, l, u, side, fill }), fig: jump(r, c, l, u, fill), num: side === 'left' ? l : u } },
      steps(v) { const left = txt(v, 'side') === 'left', y = left ? v.l : v.u; return [`The small ${left ? 'minus' : 'plus'} by the ${N(v.c)} means from the ${left ? 'left, where x is less' : 'right, where x is more'} than ${N(v.c)}.`, `So use only the piece on the ${left ? 'left' : 'right'}.`, txt(v, 'fill') === txt(v, 'side') ? 'Its end is filled in. That changes nothing here.' : 'Its end is an open circle. It’s still heading there.', `It heads for a height of ${N(y)}`] },
      slips: (v): Wrong[] => { const left = txt(v, 'side') === 'left'; return [[left ? v.u : v.l, `That’s from the ${left ? 'right. The small minus means from the left' : 'left. The small plus means from the right'}.`], [v.c, 'That’s the x. The limit is a height.']] },
    },
    {
      kind: 'how far off', at: [0, 4, 0], apart: true, tight: true,
      make(r) { const c = r.int(-3, 3), L = r.int(-3, 3), k = until(() => { const k = r.int(-4, 4); return Math.abs(k - L) > 1 ? k : null }); return { q: `This is the graph of f. How far apart are ${m(`f(${N(c)})`)} and ${limF(c)}?`, v: { c, L, k }, fig: holed(r, c, L, k), num: Math.abs(k - L) } },
      steps: (v) => [`${m(`f(${N(v.c)})`)} is where the point is: the filled dot, at a height of ${N(v.k)}.`, `The limit is where the graph is heading from both sides: the open circle, at ${N(v.L)}.`, `From ${N(Math.min(v.L, v.k))} up to ${N(Math.max(v.L, v.k))} is ${Math.abs(v.k - v.L)}`],
      slips: (v): Wrong[] => [[v.k, 'That’s only the height of the filled dot.'], [v.L, 'That’s only the limit.'], [0, 'They’re two different heights here.'], [Math.abs(v.k + v.L), 'Check the signs. Count from one height to the other.']],
    },
    {
      kind: 'do the sides agree', at: [0, 4, 0],
      make(r) { const c = r.int(1, 9), L = r.int(-8, 12), same = r.bool(0.45), R_ = same ? L : until(() => { const x = r.int(-8, 12); return Math.abs(x - L) > 1 ? x : null }), s1 = nz(r, 1, 5), s2 = nz(r, 1, 5), t = closing(c, L, R_, s1, s2); return { q: `From the table, what does ${limF(c)} look like? If there’s none, say it does not exist.`, v: { c, L, u: R_, s1, s2 }, fig: tableOf(t.xs, t.ys), ...LIMIT(same ? L : NONE) } },
      steps: (v) => [`From the left, the values close in on ${N(v.L)}.`, `From the right, they close in on ${N(v.u)}.`, v.L === v.u ? `Both sides head for the same number: ${m(N(v.L))}` : 'Those are two different numbers, so the limit does not exist'],
      slips: (v) => (v.L === v.u ? [[NONE, 'Look again. Both sides close in on the same number.'], [N(v.c), 'That’s where x is heading.']] : [[N(v.L), 'That’s only from the left. From the right, the values go somewhere else.'], [N(v.u), 'That’s only from the right. From the left, the values go somewhere else.'], [N(frac(v.L + v.u, 2)), 'Halfway between isn’t where either side is heading.']]),
    },
    {
      kind: 'more than one break', at: [0, 0, 5], tight: true,
      make: (r) => until(() => {
        // Three straight pieces: a jump at one x and a hole at the other.
        const b = r.int(-3, -1), d = r.int(1, 3), first = r.bool(), [l1, r1] = [r.int(-4, 4), r.int(-4, 4)], [l2, r2] = [r.int(-4, 4), r.int(-4, 4)], ask = r.pick([b, d]), dot = r.int(-4, 4), hole = first ? d : b
        if (first ? l1 === r1 || l2 !== r2 : l1 !== r1 || l2 === r2) return null
        if (Math.abs(l1 - r1) === 1 || Math.abs(l2 - r2) === 1 || Math.abs(r1 - l2) > 2 * (d - b)) return null
        const L = first ? l2 : l1
        if (Math.abs(dot - L) < 2) return null
        const [ja, jb] = r.bool() ? (['dot', 'open'] as const) : (['open', 'dot'] as const), e1 = first ? ja : 'open', e2 = first ? jb : 'open', e3 = first ? 'open' : ja, e4 = first ? 'open' : jb
        const fig = plane({ brief: true, runs: [leg(r, [b, l1], 'left', e1), { at: [[b, r1], [d, l2]], ends: [e2, e3] }, leg(r, [d, r2], 'right', e4)], ...dotAt(hole, dot) })
        const [l, u] = ask === b ? [l1, r1] : [l2, r2]
        return { q: `This is the graph of f. What is ${limF(ask)}? If there’s none, say it does not exist.`, v: { c: ask, l, u, dot: ask === hole ? 1 : 0, k: dot }, fig, ...LIMIT(l === u ? l : NONE) }
      }),
      steps: (v) => [`Look only close to x = ${N(v.c)}. From the left, the graph heads for ${N(v.l)}.`, `From the right, it heads for ${N(v.u)}.`, ...(v.dot ? [`The filled dot at ${N(v.k)} is ${m(`f(${N(v.c)})`)}, not the limit.`] : []), v.l === v.u ? `The sides agree: ${m(N(v.l))}` : 'The sides don’t agree, so the limit does not exist'],
      slips: (v) => wrongs(v.dot && [N(v.k), `That’s ${m(`f(${N(v.c)})`)}. The limit is where the graph is heading.`], v.l !== v.u && [N(v.l), 'That’s only from the left.'], v.l !== v.u && [N(v.u), 'That’s only from the right.'], v.l === v.u && [NONE, 'There’s a hole there, but both sides still head for one height.']),
    },
    {
      kind: 'without end', at: [0, 0, 4], tight: true,
      make(r) {
        const c = r.int(-2, 2), a = r.pick([1, -1, 2, -2]), twice = r.bool(0.4), side = r.pick(twice ? ['', 'left', 'right'] : ['', 'left', 'right', 'left', 'right']) as Side | '', l = twice ? a : -a, u = a, seenAs = side === 'left' ? l : side === 'right' ? u : l > 0 === u > 0 ? u : 0
        return { q: `This is the graph of f. What is ${limF(c, side || undefined)}?${side ? '' : ' If there’s none, say it does not exist.'}`, v: V({ c, side, l: Math.sign(l), u: Math.sign(u) }), fig: walls(a, c, twice), ...LIMIT(seenAs === 0 ? NONE : seenAs > 0 ? UP : DOWN) }
      },
      steps(v) {
        const s = txt(v, 'side'), sign = (k: number) => m(k > 0 ? UP : DOWN)
        if (s) { const k = s === 'left' ? v.l : v.u; return [`Come toward x = ${N(v.c)} from the ${s} only.`, `The graph goes ${WAY[k]} beside the dashed line, past every height.`, `So there’s no number, and it’s ${sign(k)}`] }
        return [`From the left, the graph goes ${WAY[v.l]} without end.`, `From the right, it goes ${WAY[v.u]} without end.`, v.l === v.u ? `Both sides do the same: ${sign(v.l)}` : 'The sides go opposite ways, so the limit does not exist']
      },
      slips(v) { const s = txt(v, 'side'), k = s === 'left' ? v.l : s === 'right' ? v.u : v.l === v.u ? v.l : 0; return k ? [[k > 0 ? DOWN : UP, s && v.l !== v.u ? `That’s from the ${s === 'left' ? 'right' : 'left'}.` : 'Look which way the graph goes beside the dashed line.'], [N(v.c), 'That’s the x it’s close to. The limit is about the height.'], ['0', 'The graph gets close to 0 far away, not here.']] : [[UP, 'That’s only one side. The other goes down.'], [DOWN, 'That’s only one side. The other goes up.'], [N(v.c), 'That’s the x it’s close to. The limit is about the height.']] },
    },
    {
      kind: 'pick the graph', at: [0, 0, 4],
      make: (r) => until(() => {
        const c = r.int(-2, 2), L = r.int(-3, 3), k = r.int(-3, 3), other = r.int(-3, 3)
        if (Math.abs(L - k) < 2 || Math.abs(other - L) < 2 || other === k) return null
        const g = (l: number, u: number, dot: number) => plane({ brief: true, runs: twoLegs(r, c, l, u, ['open', 'open']), ...dotAt(c, dot) }), right = g(L, L, k)
        const wrong = three(right, [{ graph: g(k, k, L), why: `There the graph heads for ${N(k)}, and the dot is at ${N(L)}. It’s the wrong way round.` }, { graph: g(L, other, k), why: `From the right, that one heads for ${N(other)}. The sides have to agree.` }, { graph: g(other, L, k), why: `From the left, that one heads for ${N(other)}. The sides have to agree.` }])
        return !wrong || ![right, ...wrong.map((x) => x.graph as Grid)].every(roomy) ? null : { q: `Which graph has ${m(`f(${N(c)}) = ${N(k)}`)} and ${m(`${lim(c, F)} = ${N(L)}`)}?`, v: { c, L, k }, right: { graph: right, why: `Right. Both sides head for ${N(L)}, and the dot is at ${N(k)}.` }, wrong }
      }),
      steps: (v, p) => [`The limit says that both sides of the graph head for a height of ${N(v.L)} at x = ${N(v.c)}.`, `${m(`f(${N(v.c)})`)} says that the filled dot there is at ${N(v.k)}.`, `Only one does both: ${choice(p)}`],
    },
  ])

// ---------- 25.02 Limits with algebra ----------

const both0 = (c: number): string => `Put in ${N(c)}. The top and the bottom are both 0, so there’s something to cancel.`
const S2502 = skill('ma.s25.02', 'Finding a limit from a rule, with no graph or table.',
  'Try putting the number in. If the bottom isn’t 0, that’s the limit. If the top and bottom are both 0, rewrite the rule first. Factor and cancel, or clear the root. The new rule agrees with the old one everywhere but at that x. A limit doesn’t look there, so now put the number in.', [
    {
      kind: 'put it in', at: [4, 0, 0], apart: true,
      make: (r) => until(() => {
        const c = nz(r, 1, 5, 0.4)
        if (r.bool(0.4)) { const p = [r.pick([1, 1, 2, -1]), nz(r, 1, 6), nz(r, 1, 9)], L = at(p, c); return { q: `What is ${m(lim(c, poly(p)))}?`, v: V({ c, top: keep(p), low: ['1'], L }), ...LIMIT(L) } }
        const top = [r.int(1, 6), nz(r, 1, 9)], low = [r.int(1, 3), nz(r, 1, 7)], b = at(low, c), t = at(top, c)
        return Math.abs(b) < 2 || t % b || !t ? null : { q: `What is ${m(lim(c, `(${poly(top)})/(${poly(low)})`))}?`, v: V({ c, top: keep(top), low: keep(low), L: t / b }), ...LIMIT(t / b) }
      }),
      steps(v) { const top = nums(v, 'top'), low = nums(v, 'low'); return low.length === 1 ? ['There’s nothing to divide by, so the graph has no hole or break. Put the number in.', `So the limit is ${m(value(top, v.c))}`] : [`Look at the bottom first: ${m(value(low, v.c))}. It isn’t 0, so the number can go in.`, `The top is ${m(value(top, v.c))}.`, `Divide: ${m(`${N(at(top, v.c))}/${neg(at(low, v.c))} = ${N(v.L)}`)}`] },
      slips: (v): Wrong[] => { const top = nums(v, 'top'), low = nums(v, 'low'); return [[low.length > 1 ? frac(at(top, -v.c), at(low, -v.c) || 1) : at(top, -v.c), 'Check the sign of the number that goes in.'], ...(low.length > 1 ? [[at(top, v.c), 'That’s only the top. Divide by the bottom.'] as Wrong] : []), [v.c, 'That’s where x is heading. Put it in the rule.']] },
    },
    {
      kind: 'cancel first', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const c = nz(r, 1, 8, 0.4), b = r.bool(0.4) ? -c : nz(r, 0, 9); return b === c || c - b === 0 ? null : { q: `What is ${m(lim(c, `(${poly(fromRoots([c, b]))})/(${less1(c)})`))}?`, v: { c, b }, ...LIMIT(c - b) } }),
      steps: (v) => [both0(v.c), `Factor the top: ${eq(poly(fromRoots([v.c, v.b])), factored(1, [v.c, v.b]))}.`, `Cancel ${m(fac(v.c))}. That leaves ${m(less1(v.b))}.`, `Now put ${N(v.c)} in: ${m(lessAt(v.c, v.b))}`],
      slips: (v): Wrong[] => [[0, 'The top is 0 there, but so is the bottom. That settles nothing yet.'], [v.c, 'That’s where x is heading. The limit is where the fraction is heading.'], [v.b, `There the top is 0 too. Put in ${N(v.c)}, not ${N(v.b)}.`], [v.c + v.b, 'Check a sign in the factoring.'], [2 * v.c - v.b, `Cancel ${fac(v.c)} once, then put the number in once.`]],
    },
    {
      kind: 'factor both', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const c = nz(r, 1, 5), a = nz(r, 0, 6), b = nz(r, 0, 6), t = c - a, u = c - b; return new Set([a, b, c]).size < 3 || Math.abs(u) < 2 ? null : { q: `What is ${m(lim(c, `(${poly(fromRoots([c, a]))})/(${poly(fromRoots([c, b]))})`))}?`, v: { c, a, b }, ...LIMIT(frac(t, u)) } }),
      steps: (v) => [both0(v.c), `Factor the top: ${eq(poly(fromRoots([v.c, v.a])), factored(1, [v.c, v.a]))}.`, `Factor the bottom: ${eq(poly(fromRoots([v.c, v.b])), factored(1, [v.c, v.b]))}.`, `Cancel ${m(fac(v.c))}. That leaves ${m(`${fac(v.a)}/${fac(v.b)}`)}.`, `Now put ${N(v.c)} in: ${m(over(v.c - v.a, v.c - v.b))}`],
      slips: (v) => [[NONE, 'The bottom is 0 there, but so is the top. Factor both and see what’s left.'], ['1', 'Both 0 doesn’t make it 1. Factor and cancel first.'], ['0', 'The bottom is 0 too, so the top being 0 settles nothing.'], [N(frac(v.c - v.b, v.c - v.a)), 'That’s upside down.'], [N(frac(v.c + v.a, v.c + v.b || 1)), 'Check the signs in the factoring.']],
    },
    {
      kind: 'with h in it', at: [0, 4, 0], apart: true,
      make(r) { const c = nz(r, 1, 9, 0.3), a = r.pick([1, 1, 2, 3, 4, 5]), sq = `${a === 1 ? '' : a}(${N(c)} + h)^2 − ${a * c * c}`; return { q: `What is ${m(lim(0, `(${sq})/h`, undefined, 'h'))}?`, v: { a, c }, ...LIMIT(2 * a * c) } },
      steps(v) { const A = v.a * v.c * v.c, B = 2 * v.a * v.c, k = v.a === 1 ? '' : `${v.a}`, open = (n: number, j: string) => `${n * v.c * v.c} ${B < 0 ? '−' : '+'} ${2 * n * Math.abs(v.c)}h + ${j}h^2`; return ['Put in 0 for h, and the top and bottom are both 0. So multiply out.', `The square is ${eq(`(${N(v.c)} + h)^2`, open(1, ''))}.`, ...(k ? [`Times ${k}, that’s ${m(open(v.a, k))}.`] : []), `Take away ${A}, and the top is ${m(`${N(B)}h + ${k}h^2`)}.`, `Divide by h: ${m(`${N(B)} + ${k}h`)}.`, `Now h can go to 0: ${m(`${N(B)} + ${k ? `${k}(0)` : '0'} = ${N(B)}`)}`] },
      slips: (v): Wrong[] => [[0, 'The top does go to 0, but so does the bottom.'], [v.a * v.c, `Squaring gives the middle part twice: 2 × ${neg(v.c)} × h.`], [v.a * v.c * v.c, 'That part is taken away again.'], [2 * v.a * v.c + v.a, 'Let h go to 0 at the end. It isn’t 1.']],
    },
    {
      kind: 'a root in it', at: [0, 3, 4], apart: true,
      make(r) { const b = r.int(2, 9), [a, c] = until(() => { const c = nz(r, 0, 9, 0.3), a = b * b - c; return a ? [a, c] : null }), flip = r.bool(0.35), root = `√(${less1(-a)}) − ${b}`, bottom = less1(c), q = flip ? `${fac(c) === 'x' ? 'x' : `(${bottom})`}/(${root})` : `(${root})/${fac(c) === 'x' ? 'x' : `(${bottom})`}`; return { q: `What is ${m(lim(c, q))}?`, v: { a, b, c, flip: flip ? 1 : 0 }, ...LIMIT(flip ? 2 * b : frac(1, 2 * b)) } },
      steps: (v) => [both0(v.c), `Multiply the top and the bottom by ${m(`√(${less1(-v.a)}) + ${v.b}`)}, the same two parts with a plus.`, `The root goes: ${eq(`(√(${less1(-v.a)}) − ${v.b})(√(${less1(-v.a)}) + ${v.b})`, `${less1(-v.a)} − ${v.b * v.b}`)}, which is ${m(less1(v.c))}.`, `Cancel ${m(fac(v.c))}. That leaves ${m(v.flip ? `√(${less1(-v.a)}) + ${v.b}` : `1/(√(${less1(-v.a)}) + ${v.b})`)}.`, `Put ${N(v.c)} in. The root is ${v.b}: ${m(v.flip ? `${v.b} + ${v.b} = ${2 * v.b}` : `1/(${v.b} + ${v.b}) = 1/${2 * v.b}`)}`],
      slips: (v) => [['0', 'The other part is 0 too, so that settles nothing.'], [NONE, 'Both parts are 0, so there’s something to cancel. Clear the root first.'], [v.flip ? `1/${2 * v.b}` : `${2 * v.b}`, 'That’s upside down.'], [v.flip ? `${v.b}` : `1/${v.b}`, `After canceling, the root and the ${v.b} are both still there. Add them.`]],
    },
    {
      kind: 'which line breaks', at: [0, 3, 4], told: true, same: (v) => ['breaks', v.c, v.b, v.bad],
      make: (r) => until(() => {
        const c = nz(r, 2, 7, 0.3), b = nz(r, 1, 8), bad = r.pick([2, 3, 4]), sum = c - b
        if (b === c || b === -c || sum === 0) return null
        const top = poly(fromRoots([c, b])), [u, w] = bad === 2 ? [c, -b] : [c, b], left = bad === 3 ? less1(-b) : less1(bad === 2 ? -b : b), end = bad === 3 ? c + b : bad === 2 ? c + b : c - b, off = bad === 4 ? end + r.pick([1, -1, 2]) * Math.max(1, Math.abs(b) - 1) : end
        const lines = [`Put in ${N(c)}: the top and the bottom are both 0.`, `Factor the top: ${m(`${top} = ${fac(u)}${fac(w)}`)}.`, `Cancel what’s on both, and ${m(left)} is left.`, `Put ${N(c)} in: ${m(bad === 4 ? `${left.replace('x', N(c))} = ${N(off)}` : `${left.replace('x', N(c))} = ${N(end)}`)}.`]
        return bad === 4 && off === end ? null : { q: numbered(`Someone finds ${m(lim(c, `(${top})/(${less1(c)})`))}.`, lines), v: { c, b, bad, off }, num: bad }
      }),
      steps(v) { const { c, b, bad } = v; return ['Line 1 is right. Both are 0, so there’s something to cancel.', `The top factors like this: ${eq(poly(fromRoots([c, b])), factored(1, [c, b]))}. ${bad === 2 ? 'Line 2 has a sign the wrong way round.' : 'Line 2 says that.'}`, ...(bad > 2 ? [`Cancel ${m(fac(c))}, and ${m(less1(b))} is left. ${bad === 3 ? 'Line 3 has the wrong sign.' : 'Line 3 says that.'}`] : []), ...(bad > 3 ? [`With ${N(c)} put in, that’s ${m(`${N(c)}${and(-b)} = ${N(c - b)}`)}, not ${N(v.off)}.`] : []), `So the first mistake is in line ${bad}`] },
      slips: (v): Wrong[] => [[1, 'Line 1 is right: try it.'], [2, 'Multiply line 2 back out. It gives the top again.'], [3, v.bad === 2 ? 'Line 3 follows from line 2. The mistake is before it.' : 'Line 3 is right: that’s the factor that’s left.'], [4, 'Line 4 follows from the one before. The mistake is earlier.']],
    },
    {
      kind: 'a fraction in it', at: [0, 0, 4], apart: true,
      make(r) { const a = r.int(2, 9), k = r.pick([1, 1, 2, 3, 5]); return { q: `What is ${m(lim(a, `(${k}/x − ${N(frac(k, a))})/(x − ${a})`))}?`, v: { a, k }, ...LIMIT(frac(-k, a * a)) } },
      steps: ({ a, k }) => [`Put in ${a}. The top and the bottom are both 0.`, `Put the top over one bottom: ${eq(`${k}/x − ${N(frac(k, a))}`, `(${k * a} − ${k === 1 ? '' : k}x)/(${a}x)`)}.`, `The top of that is ${m(`−${k === 1 ? '' : k}(x − ${a})`)}, so ${m(`x − ${a}`)} cancels.`, `That leaves ${m(`−${k}/(${a}x)`)}.`, `Put ${a} in: ${m(`−${k}/(${a}(${a})) = ${N(frac(-k, a * a))}`)}`],
      slips: ({ a, k }) => [[N(frac(k, a * a)), `Check the sign. ${m(`${k * a} − ${k === 1 ? '' : k}x`)} is ${m(`−${k === 1 ? '' : k}(x − ${a})`)}.`], ['0', 'The top does go to 0, but so does the bottom.'], [NONE, 'Both parts are 0, so there’s something to cancel.'], [N(frac(-k, a)), `The bottom has an ${m('x')} left in it too. Put ${a} in for it.`]],
    },
    {
      kind: 'what’s left on the bottom', at: [0, 0, 4],
      make: (r) => until(() => {
        const c = nz(r, 1, 6), a = nz(r, 0, 7), side = r.pick(['left', 'right'] as const), twice = r.bool(0.4), t = c - a
        if (!t || a === c) return null
        const sign = Math.sign(t) * (twice || side === 'right' ? 1 : -1), q = r.bool(0.5) && !twice ? `(${poly(fromRoots([c, a]))})/${fac(c)}^2` : `${fac(a)}/${twice ? `${fac(c)}^2` : `(${less1(c)})`}`
        return { q: `What is ${m(lim(c, q, side))}?`, v: V({ c, a, side, twice: twice ? 1 : 0, hid: !twice && q.includes('^2') ? 1 : 0 }), ...LIMIT(sign > 0 ? UP : DOWN) }
      }),
      steps(v) {
        const s = txt(v, 'side'), t = v.c - v.a, low = v.twice || s === 'right' ? 1 : -1, sign = Math.sign(t) * low
        return [...(v.hid ? [`Factor the top: ${eq(poly(fromRoots([v.c, v.a])), factored(1, [v.c, v.a]))}. One ${m(fac(v.c))} cancels, and one stays on the bottom.`] : []), `Put in ${N(v.c)}. The top is ${m(lessAt(v.c, v.a))} and the bottom is 0. So nothing ${v.hid ? 'more ' : ''}cancels, and it goes on without end.`, v.twice ? 'Which way? The bottom is a square, so it’s positive on both sides.' : `Which way? From the ${s}, x is a bit ${s === 'left' ? 'less' : 'more'} than ${N(v.c)}, so the bottom is a small ${s === 'left' ? 'negative' : 'positive'}.`, `The top is ${t > 0 ? 'positive' : 'negative'}, so the answer is ${m(sign > 0 ? UP : DOWN)}`]
      },
      slips(v) { const t = v.c - v.a, sign = Math.sign(t) * (v.twice || txt(v, 'side') === 'right' ? 1 : -1); return [[sign > 0 ? DOWN : UP, 'Check the signs of the top and the bottom close to that x.'], ['0', 'The top isn’t 0 there. It’s the bottom that is.'], [N(t), 'That’s only the top. It’s divided by something very close to 0.']] },
    },
  ])

// ---------- 25.03 Continuity ----------

/** "3k", "−k". */
const ks = (n: number): string => `${n === 1 ? '' : n === -1 ? '−' : N(n)}k`
/** "3x + k", "kx − 4". */
const pieces = (one: string, two: string, c: number, first: '<' | '≤'): string => `${m(`f(x) = ${one}`)} when ${m(`x ${first} ${N(c)}`)}, and ${m(`f(x) = ${two}`)} when ${m(`x ${first === '<' ? '≥' : '>'} ${N(c)}`)}`
const WHY = {
  hole: 'f has no value there, but it has a limit.', jump: 'f has a value there, but it has no limit.', off: 'f has a value and a limit there, but they’re different.', whole: 'f is continuous there.',
} as const
type Case = keyof typeof WHY
const S2503 = skill('ma.s25.03', 'Telling where a graph breaks, and what would mend it.',
  'A graph is continuous where you can draw through it without lifting your pencil. Three things have to hold at an x. The function has a value there. It has a limit there. And the two are the same number. A hole, a jump or a wall breaks it.', [
    {
      kind: 'where it breaks', at: [5, 0, 0], tight: true,
      make: (r) => until(() => {
        const b = r.int(-3, 3), h = r.int(-3, 3), first = h < b, hole = r.bool(0.4), y = r.int(-3, 3), u = hole ? y : r.int(-3, 3), hy = r.int(-3, 3), dot = r.int(-4, 4)
        if (Math.abs(b - h) < 2 || (!hole && Math.abs(u - y) < 2) || (hole && Math.abs(dot - y) < 2)) return null
        const way = first ? -1 : 1, near = first ? y : u, tilt = (hy - near) / (h - b), out: [number, number] = [h + way, hy + r.pick([-2, -1, 0, 1, 2])]
        if (Math.abs(tilt) > 2 || Math.max(...out.map(Math.abs)) > 4 || (out[1] - hy) / way === tilt) return null
        const [e1, e2] = hole ? (['open', 'open'] as const) : r.bool() ? (['dot', 'open'] as const) : (['open', 'dot'] as const)
        const runs = first ? [{ at: [out, [h, hy], [b, y]] as [number, number][], ends: ['on', e1] as ['on', typeof e1] }, leg(r, [b, u], 'right', e2)] : [leg(r, [b, y], 'left', e1), { at: [[b, u], [h, hy], out] as [number, number][], ends: [e2, 'on'] as [typeof e2, 'on'] }]
        return { q: 'At which x is this graph not continuous?', v: { b, h, hole: hole ? 1 : 0, y }, fig: plane({ brief: true, runs, ...(hole ? dotAt(b, dot) : {}) }), num: b }
      }),
      steps: (v) => ['Trace the graph from left to right, as if with a pencil.', `At x = ${N(v.h)} it turns a corner. You don’t have to lift the pencil there, so it’s continuous.`, v.hole ? 'There’s one place where the dot isn’t on the line. You’d have to lift the pencil.' : 'There’s one place where it jumps to another height. You’d have to lift the pencil.', `That’s at x = ${N(v.b)}`],
      slips: (v): Wrong[] => [[v.h, 'The graph turns there, but it doesn’t break.'], [v.y, 'That’s a height. The question asks for the x.']],
    },
    {
      kind: 'fill the hole', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const c = nz(r, 1, 8, 0.4), b = r.bool(0.4) ? -c : nz(r, 0, 9); return b === c ? null : { q: `${m(`f(x) = (${poly(fromRoots([c, b]))})/(${less1(c)})`)} has a hole at ${xIs(c)}. What should ${m(`f(${N(c)})`)} be to fill it?`, v: { c, b }, num: c - b } }),
      steps: (v) => ['To fill the hole, the value has to be the limit there.', `Factor the top: ${eq(poly(fromRoots([v.c, v.b])), factored(1, [v.c, v.b]))}.`, `Cancel ${m(fac(v.c))}. That leaves ${m(less1(v.b))}.`, `Put ${N(v.c)} in: ${m(lessAt(v.c, v.b))}`],
      slips: (v): Wrong[] => [[0, `The top is 0 there, but so is the bottom. Find where the graph is heading.`], [v.c, 'That’s the x where the hole is. The question asks how high it is.'], [v.c + v.b, 'Check a sign in the factoring.'], [v.b, 'That’s the other place where the top is 0.']],
    },
    {
      kind: 'make them meet', at: [0, 5, 0], apart: true,
      make: (r) => until(() => {
        const c = nz(r, 1, 4, 0.3), sq = [1, nz(r, 0, 3), nz(r, 1, 9)], y = at(sq, c), times = r.bool(), a = nz(r, 2, 6), b = nz(r, 1, 9), k = times ? (y - b) / c : y - a * c, kFirst = r.bool(), sign = r.pick(['<', '≤'] as const)
        if (!Number.isInteger(k) || !k || Math.abs(k) > 20) return null
        const line = times ? `kx${and(b)}` : `${poly([a, 0])} + k`, [one, two] = kFirst ? [line, poly(sq)] : [poly(sq), line]
        return { q: `${pieces(one, two, c, sign)}. For what k is f continuous?`, v: V({ c, sq: keep(sq), y, times: times ? 1 : 0, a, b, k }), num: k }
      }),
      steps(v) { const sq = nums(v, 'sq'); return [`The two pieces have to meet at x = ${N(v.c)}. So they need the same height there.`, `The piece with no k has the height ${m(value(sq, v.c))}.`, v.times ? `The other one has the height ${m(`${ks(v.c)}${and(v.b)}`)}. Set that equal: ${m(`${ks(v.c)}${and(v.b)} = ${N(v.y)}`)}.` : `The other one has the height ${m(`${N(v.a * v.c)} + k`)}. Set that equal: ${m(`${N(v.a * v.c)} + k = ${N(v.y)}`)}.`, ...(v.times && v.c !== 1 ? [`${v.b < 0 ? `Add ${-v.b} to` : `Take ${v.b} from`} both sides: ${m(`${ks(v.c)} = ${N(v.y - v.b)}`)}.`, `Divide by ${N(v.c)}: ${m(`k = ${N(v.k)}`)}`] : [`${(v.times ? v.b : v.a * v.c) < 0 ? `Add ${-(v.times ? v.b : v.a * v.c)} to` : `Take ${v.times ? v.b : v.a * v.c} from`} both sides: ${m(`k = ${N(v.k)}`)}`])] },
      slips: (v): Wrong[] => [[v.y, 'That’s the height where they meet. Now find the k that gives it.'], [-v.k, 'Check the sign when you get k alone.'], ...(v.times ? [[v.y - v.b, `Divide by ${N(v.c)}: k is multiplied by it.`] as Wrong] : [[v.y - v.a, `Put ${N(v.c)} in for x first.`] as Wrong])],
    },
    {
      kind: 'every break', at: [0, 4, 0], apart: true,
      make: (r) => until(() => { const a = nz(r, 1, 7), b = nz(r, 0, 7), t = nz(r, 1, 9), k = r.int(1, 6); return new Set([a, b, t]).size < 3 ? null : { q: `At which x is ${m(`f(x) = (${k === 1 ? less1(t) : poly([k, -k * t])})/(${poly(fromRoots([a, b]))})`)} not continuous? List every one.`, v: { a, b, t }, text: list([a, b]), form: 'set' } }),
      steps: (v) => ['One polynomial over another breaks only where the bottom is 0.', `Factor the bottom: ${eq(poly(fromRoots([v.a, v.b])), factored(1, [v.a, v.b]))}.`, `Each factor is 0 at one x: ${m(list([v.a, v.b]))}`],
      slips: (v) => [[list([-v.a, -v.b]), `Check the signs. ${m(fac(v.a))} is 0 when x is ${N(v.a)}.`], [N(v.t), 'There the top is 0. f has the value 0 there, and nothing breaks.'], [list([v.a, v.b, v.t]), `At ${N(v.t)} the top is 0, and that’s fine: f is 0 there.`], [N(v.a), 'There’s one more.'], [N(v.b), 'There’s one more.']],
    },
    {
      kind: 'it has to cross', at: [0, 4, 0],
      make: (r) => until(() => { const ys = Array.from({ length: 5 }, () => nz(r, 1, 9)), start = r.int(-3, 4), n = ys.slice(1).filter((y, i) => y * ys[i] < 0).length; return n < 1 ? null : { q: 'f is continuous, and the table has some of its values. At least how many times is f(x) equal to 0?', v: V({ ys: keep(ys), n }), fig: tableOf(ys.map((_, i) => N(start + i)), ys.map((y) => N(y))), num: n } }),
      steps: (v) => { const ys = nums(v, 'ys'); return ['A continuous graph can’t skip a height. To get from below 0 to above it, it has to go through 0.', `So look at the signs: ${ys.map((y) => (y < 0 ? 'minus' : 'plus')).join(', ')}.`, `Count each time the sign changes from one to the next: ${v.n}`] },
      slips: (v): Wrong[] => { const ys = nums(v, 'ys'); return [[0, 'No value in the table is 0, but the graph has to go through 0 between a minus and a plus.'], [ys.filter((y) => y < 0).length, 'That’s how many are negative. Count the changes of sign.'], [4, 'It only has to cross where the sign changes.'], [v.n + 1, 'Count the changes between neighbors, not the groups.']] },
    },
    {
      kind: 'k on both sides', at: [0, 0, 5], apart: true,
      make: (r) => until(() => {
        // kx² + b meets ax + k, or kx + b meets x² + k.
        const c = nz(r, 2, 4, 0.35), sq = r.bool(), a = nz(r, 1, 6), b = nz(r, 1, 9), up = sq ? c * c - 1 : c - 1, right = sq ? a * c - b : c * c - b, k = right / up
        return !Number.isInteger(k) || !k || Math.abs(k) > 12 ? null : { q: `${sq ? pieces(`kx^2${and(b)}`, `${poly([a, 0])} + k`, c, '<') : pieces(`kx${and(b)}`, 'x^2 + k', c, '<')}. For what k is f continuous?`, v: { c, sq: sq ? 1 : 0, a, b, k, n: sq ? c * c : c, w: sq ? a * c : c * c }, num: k }
      }),
      steps: (v) => [`At x = ${N(v.c)}, the left piece comes to ${m(`${N(v.n)}k${and(v.b)}`)}, and the right one to ${m(`${N(v.w)} + k`)}.`, `They have to meet: ${m(`${N(v.n)}k${and(v.b)} = ${N(v.w)} + k`)}.`, `Take k from both sides: ${m(`${ks(v.n - 1)}${and(v.b)} = ${N(v.w)}`)}.`, `${v.b < 0 ? `Add ${-v.b} to` : `Take ${v.b} from`} both sides: ${m(`${ks(v.n - 1)} = ${N(v.w - v.b)}`)}${v.n === 2 ? '' : '.'}`, ...(v.n === 2 ? [] : [`Divide by ${N(v.n - 1)}: ${m(`k = ${N(v.k)}`)}`])],
      slips: (v): Wrong[] => [[frac(v.w - v.b, v.n), 'The right piece has a k too. Take it from both sides.'], [frac(v.w - v.b, v.n + 1), 'Take k from both sides. Don’t add it.'], [frac(v.w + v.b, v.n - 1), 'Check the sign of the plain number.'], [v.w - v.b, `Divide by ${N(v.n - 1)}.`]],
    },
    {
      kind: 'a hole or a wall', at: [0, 0, 4], apart: true,
      make: (r) => until(() => { const c = nz(r, 1, 7), w = nz(r, 0, 7), t = r.bool(0.6) ? nz(r, 0, 7) : null, k = r.int(2, 6); return c === w || t === c || t === w ? null : { q: `${m(`f(x) = (${t === null ? poly([k, -k * c]) : poly(fromRoots([c, t]))})/(${poly(fromRoots([c, w]))})`)} breaks at two x. At which one is there only a hole?`, v: { c, w, k, t: t ?? 0, two: t === null ? 0 : 1 }, num: c } }),
      steps: (v) => [`Factor the bottom: ${eq(poly(fromRoots([v.c, v.w])), factored(1, [v.c, v.w]))}. So it breaks at ${N(v.c)} and ${N(v.w)}.`, `Factor the top: ${v.two ? eq(poly(fromRoots([v.c, v.t])), factored(1, [v.c, v.t])) : eq(poly([v.k, -v.k * v.c]), `${v.k}${fac(v.c)}`)}.`, `${m(fac(v.c))} cancels, so there the graph heads for one height. That’s a hole.`, `${m(fac(v.w))} doesn’t cancel, so there it goes on without end. The hole is at x = ${N(v.c)}`],
      slips: (v): Wrong[] => [[v.w, 'That factor doesn’t cancel, so the graph goes up or down without end there.'], [-v.c, 'Check the sign. The factor has to be 0 there.'], ...(v.two ? [[v.t, 'There the top is 0 and the bottom isn’t. So f is 0 there, with no break.'] as Wrong] : [])],
    },
    {
      kind: 'what goes wrong', at: [0, 0, 4], tight: true,
      make(r) {
        const c = r.int(-2, 2), y = r.int(-2, 2), what = r.pick(['hole', 'jump', 'off', 'whole', 'jump', 'off'] as const), u = until(() => { const u = r.int(-3, 3); return Math.abs(u - y) > 1 ? u : null })
        const fig = until(() => { const runs = what === 'jump' ? twoLegs(r, c, y, u, r.bool() ? ['dot', 'open'] : ['open', 'dot']) : what === 'whole' ? null : twoLegs(r, c, y, y, ['open', 'open']); if (runs) return plane({ brief: true, runs, ...(what === 'off' ? dotAt(c, u) : {}) }); const [a, b] = twoLegs(r, c, y, y, ['dot', 'dot']), tilt = (x: typeof a) => (x.at[1][1] - x.at[0][1]) / (x.at[1][0] - x.at[0][0]); return tilt(a) === tilt(b) ? null : plane({ brief: true, runs: [{ at: [...a.at, b.at[1]], ends: ['on', 'on'] }] }) })
        const no: Record<Case, string> = { hole: what === 'whole' ? 'It does have a value there: the graph goes through it.' : 'There’s a filled dot, so f does have a value there.', jump: 'Both sides head for one height, so there is a limit.', off: what === 'hole' ? 'There’s no filled dot, so f has no value there.' : what === 'jump' ? 'The two sides head for different heights, so there’s no limit.' : 'The value is right where the graph is heading.', whole: 'You’d have to lift your pencil there.' }
        return { q: `This is the graph of f. What is true at ${xIs(c)}?`, v: V({ c, what }), fig, right: { text: WHY[what], why: 'Right. Check the value first, then the limit, then whether they match.' }, wrong: texts((Object.keys(WHY) as Case[]).filter((k) => k !== what).map((k) => [WHY[k], no[k]] as const)) }
      },
      steps(v) { const w = txt(v, 'what') as Case, c = N(v.c); return [w === 'hole' ? `Does f have a value at ${c}? There’s only an open circle, so no.` : `Does f have a value at ${c}? ${w === 'whole' ? 'Yes, the graph goes right through it.' : 'Yes, there’s a filled dot.'}`, w === 'jump' ? 'Does it have a limit? The two sides head for different heights, so no.' : 'Does it have a limit? Both sides head for the same height, so yes.', ...(w === 'off' ? ['Do they match? The dot isn’t at that height, so no.'] : w === 'whole' ? ['Do they match? Yes. A corner isn’t a break.'] : []), `So ${WHY[w]}`] },
    },
  ])

// ---------- 25.04 Limits at infinity ----------

const far = (body: string, down = false): string => m(lim(down ? DOWN : UP, body))
const LEVELS: readonly { say: (a: number, b: number) => string; unit: string }[] = [
  { say: (a, b) => `After t hours on its charger, an old laptop is at ${m(`P(t) = (${a}t)/(t + ${b})`)} percent.`, unit: 'percent' },
  { say: (a, b) => `After t weeks of practice, someone types ${m(`w(t) = (${a}t + ${10 * b})/(t + ${b})`)} words a minute.`, unit: 'words a minute' },
  { say: (a, b) => `After t minutes in a warm room, a cold drink is at ${m(`T(t) = (${a}t + ${40 * b})/(t + ${b})`)} degrees.`, unit: 'degrees' },
  { say: (a, b) => `A tree is ${m(`h(t) = (${a}t + ${b})/(t + ${2 * b})`)} feet tall after t years.`, unit: 'feet' },
  { say: (a, b) => `A shop sells ${m(`s(t) = (${a}t + ${b})/(t + 1)`)} posters a day, t days after it opens.`, unit: 'posters a day' },
]
const lead = (c: number, n: number): string => (n === 0 ? N(c) : `${c === 1 ? '' : c === -1 ? '−' : N(c)}x${n > 1 ? `^${n}` : ''}`)
const S2504 = skill('ma.s25.04', 'Finding where a function settles when x keeps growing.',
  'Far out, the highest power is so much bigger that the rest stops mattering. So compare the highest power on top with the highest below. Bigger below: the limit is 0. The same: divide the numbers in front. Bigger on top: it goes on without end.', [
    {
      kind: 'the same power', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const n = r.pick([1, 1, 2]), a = nz(r, 1, 9, 0.3), b = r.int(1, 6), rest = () => (n === 1 ? [nz(r, 1, 9)] : [nz(r, 0, 9), nz(r, 1, 9)]), top = [a, ...rest()], low = [b, ...rest()]; return Math.abs(a) === b && r.bool(0.8) ? null : { q: `What is ${far(`(${poly(top)})/(${poly(low)})`)}?`, v: V({ a, b, n, top: keep(top), low: keep(low) }), ...LIMIT(frac(a, b)) } }),
      steps: (v) => [`The highest power on top is ${m(lead(v.a, v.n))}. Below, it’s ${m(lead(v.b, v.n))}.`, 'Far out, everything else is tiny next to those.', `The powers are the same, so ${m(v.n > 1 ? `x^${v.n}` : 'x')} cancels and the numbers in front are left: ${m(over(v.a, v.b))}`],
      slips: (v) => { const top = nums(v, 'top'), low = nums(v, 'low'); return [[N(frac(top.at(-1)!, low.at(-1)!)), 'Those are the plain numbers. Far out they stop mattering, and the highest powers decide.'], [N(frac(v.b, v.a)), 'That’s upside down.'], [UP, 'The top does grow without end, but the bottom keeps up with it.'], ['0', 'The bottom does grow without end, but so does the top.']] },
    },
    {
      kind: 'a part that fades', at: [4, 0, 0], apart: true,
      make(r) { const L = nz(r, 1, 12, 0.35), c = nz(r, 1, 20), n = r.pick([1, 1, 2, 3]); return { q: `What is ${far(`${N(L)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}/${n === 1 ? 'x' : `x^${n}`}`)}?`, v: { L, c, n }, ...LIMIT(L) } },
      steps: (v) => [`Look at ${m(`${Math.abs(v.c)}/${v.n === 1 ? 'x' : `x^${v.n}`}`)}. When x is huge, that’s a plain number divided by something huge.`, 'So it gets as close to 0 as you like.', `Only the rest is left: ${m(N(v.L))}`],
      slips: (v): Wrong[] => [[v.L + v.c, 'That puts 1 in for x. Let x grow without end.'], [0, `Only the fraction goes to 0. The ${N(v.L)} stays.`], [v.c, 'That part is divided by something that grows without end.']],
    },
    {
      kind: 'which power wins', at: [0, 5, 0], apart: true,
      make: (r) => until(() => {
        const t = r.int(0, 3), b = r.int(1, 3), a = nz(r, 1, 9, 0.35), d = r.int(1, 6), rest = (n: number) => (n ? Array.from({ length: n }, (_, i) => (i === n - 1 ? nz(r, 1, 9) : r.bool(0.5) ? 0 : nz(r, 1, 9))) : []), top = [a, ...rest(t)], low = [d, ...rest(b)]
        if (Math.max(...[top, low].map((p) => poly(p).replaceAll('^', '').length)) > (Math.max(t, b) > 2 ? 11 : 14)) return null
        if (Math.abs(t - b) > 1 || (t === b && (a === d || r.bool(0.5)))) return null
        return { q: `What is ${far(`${t ? `(${poly(top)})` : N(a)}/(${poly(low)})`)}?`, v: { t, b, a, d }, ...LIMIT(t < b ? 0 : t === b ? frac(a, d) : a > 0 ? UP : DOWN) }
      }),
      steps: (v) => [v.t ? `The highest power on top is in ${m(lead(v.a, v.t))}. Below, it’s in ${m(lead(v.d, v.b))}.` : `The top is a plain number. Below, the highest power is in ${m(lead(v.d, v.b))}.`, ...(v.t < v.b ? ['The bottom has the bigger power, so it outgrows the top.', `A number divided by something far bigger is close to 0: ${m('0')}`] : v.t === v.b ? ['The powers are the same, so neither wins.', `The numbers in front are left: ${m(over(v.a, v.d))}`] : ['The top has the bigger power, so it outgrows the bottom, and there’s no number to settle on.', `Its number in front is ${v.a > 0 ? 'positive' : 'negative'}, so it goes ${v.a > 0 ? 'up' : 'down'}: ${m(v.a > 0 ? UP : DOWN)}`])],
      slips: (v) => wrongs(v.t !== v.b && [N(frac(v.a, v.d)), 'That’s for equal powers. Here one power is bigger.'], v.t < v.b && [UP, 'The bottom has the bigger power, so it wins.'], v.t > v.b && ['0', 'The top has the bigger power, so it wins.'], v.t > v.b && [v.a > 0 ? DOWN : UP, `Check the sign of the number in front, ${N(v.a)}.`], v.t === v.b && ['0', 'The powers are the same, so the bottom doesn’t win.'], v.t === v.b && [UP, 'The powers are the same, so the top doesn’t win.']),
    },
    {
      kind: 'where it levels off', at: [0, 4, 0], told: true, same: (v) => ['level', v.i, v.a, v.b],
      make(r) { const i = r.int(0, LEVELS.length - 1), a = i === 0 ? r.pick([80, 90, 95, 100]) : i === 1 ? r.int(8, 18) * 5 : i === 2 ? r.int(66, 78) : i === 3 ? r.int(20, 90) : r.int(12, 60), b = i === 2 ? r.int(4, 8) * 3 : r.int(2, 9); return { q: `${LEVELS[i].say(a, b)} What number of ${LEVELS[i].unit === 'percent' ? 'percent' : LEVELS[i].unit} does that get closer and closer to?`.replace('What number of percent', 'What percent'), v: { i, a, b }, num: a } },
      steps: (v) => ['The question is what happens as t grows without end.', `On top the highest power is ${m(`${v.a}t`)}, and below it’s ${m('t')}. The plain numbers stop mattering.`, `The powers are the same, so divide what’s in front: ${v.a} ÷ 1 = ${v.a}`],
      slips: (v): Wrong[] => [[0, 'The top grows as fast as the bottom, so it doesn’t fade to 0.'], [v.b, 'The plain numbers stop mattering when t is big.'], [frac(v.a, v.b), 'Compare the highest powers, not the first number with the last.']],
    },
    {
      kind: 'going left', at: [0, 0, 4],
      make: (r) => until(() => {
        const a = nz(r, 1, 6), n = r.int(2, 5), b = nz(r, 1, 9), k = r.int(1, n - 1), c = nz(r, 1, 9), flat = r.bool(0.35), d = r.int(1, 4), even = n % 2 === 0, sign = a > 0 === even
        if (flat) { const low = [d, nz(r, 1, 9)], t = r.pick([2, 3]); return { q: `What is ${far(`(${poly([a, ...(t === 3 ? [0] : []), 0, b])})/(${poly(low)})`, true)}?`, v: { a, d, n: t, left: t - 1, flat: 1 }, ...LIMIT(a > 0 === ((t - 1) % 2 === 0) ? UP : DOWN) } }
        const p = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? a : i === n - k ? b : i === n ? c : 0))
        return { q: `What is ${far(poly(p), true)}?`, v: { a, d: 1, n, left: n, flat: 0 }, ...LIMIT(sign ? UP : DOWN) }
      }),
      steps(v) { const even = v.left % 2 === 0, up = v.a > 0 === even; return [`Far to the left, x is a huge negative number. Only the highest ${v.flat ? 'powers matter' : 'power matters'}.`, v.flat ? `That’s ${m(lead(v.a, v.n))} over ${m(lead(v.d, 1))}. After canceling, there’s ${m(v.left > 1 ? `x^${v.left}` : 'x')} left on top.` : `That’s ${m(lead(v.a, v.n))}.`, `A negative number to ${even ? 'an even power is positive' : v.left === 1 ? 'the first power is still negative' : 'an odd power is negative'}.`, `Its number in front is ${v.a > 0 ? 'positive, so that stays' : 'negative, so that turns around'}: ${m(up ? UP : DOWN)}`] },
      slips: (v) => { const up = v.a > 0 === (v.left % 2 === 0); return [[up ? DOWN : UP, 'Check the sign: a negative number to an odd power is negative, and to an even one positive.'], ['0', 'The highest power grows without end. It doesn’t fade.'], [N(frac(v.a, v.d)), 'That’s the number in front. The power beside it still grows.']] },
    },
    {
      kind: 'a root in it', at: [0, 0, 4], apart: true,
      make(r) { const s = r.int(1, 7), b = nz(r, 1, 9), k = r.int(1, 6), c = nz(r, 1, 9), flip = r.bool(0.4), left = r.bool(0.4), root = `√(${s === 1 ? '' : s * s}x^2${and(b)})`, line = `${k === 1 ? '' : k}x${and(c)}`; return { q: `What is ${far(flip ? `(${line})/${root}` : `${root}/(${line})`, left)}?`, v: { s, k, flip: flip ? 1 : 0, left: left ? 1 : 0 }, ...LIMIT(frac((left ? -1 : 1) * (flip ? k : s), flip ? s : k)) } },
      steps: (v) => [`Under the root, only ${m(`${v.s === 1 ? '' : v.s * v.s}x^2`)} matters far out.`, v.left ? `Its root is ${v.s === 1 ? 'the size of x' : `${v.s} times the size of x`}. x is negative here and a root isn’t, so that’s ${m(`−${v.s === 1 ? '' : v.s}x`)}.` : `Its root is ${m(`${v.s === 1 ? '' : v.s}x`)}, since x is positive.`, `The other part is close to ${m(`${v.k === 1 ? '' : v.k}x`)}.`, `The x cancels: ${m(over((v.left ? -1 : 1) * (v.flip ? v.k : v.s), v.flip ? v.s : v.k))}`],
      slips: (v) => { const t = v.flip ? v.k : v.s, b = v.flip ? v.s : v.k, g = v.left ? -1 : 1; return [[N(frac(-g * t, b)), v.left ? 'Out there x is negative, and a root never is. So the sign changes.' : 'Out there x is positive, so nothing changes sign.'], [N(frac(g * (v.flip ? v.k : v.s * v.s), v.flip ? v.s * v.s : v.k)), `Take the root of ${v.s * v.s} too.`], [UP, 'A root of x² grows only as fast as x.'], ['0', 'The root of x² grows as fast as x.']] },
    },
    {
      kind: 'powers of e', at: [0, 0, 4], apart: true,
      make(r) {
        const kind = r.pick([0, 0, 1, 1, 2, 3]), a = r.int(1, 9), b = nz(r, 1, 9), k = r.int(1, 4), ek = (s: string) => `e^${k === 1 && !s ? 'x' : `(${s}${k === 1 ? '' : k}x)`}`
        if (kind === 0) return { q: `What is ${far(`${a} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${ek('−')}`)}?`, v: { kind_: 0, a, b, k }, ...LIMIT(a) }
        if (kind === 1) { const A = 10 * r.int(2, 60); return { q: `What is ${far(`${A}/(1 + ${a === 1 ? '' : a}${ek('−')})`)}?`, v: { kind_: 1, a: A, b: a, k }, ...LIMIT(A) } }
        if (kind === 2) return { q: `What is ${far(`${a} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${ek('')}`, true)}?`, v: { kind_: 2, a, b, k }, ...LIMIT(a) }
        const n = r.int(1, 5); return { q: `What is ${far(`(${a === 1 ? '' : a}x${n > 1 ? `^${n}` : ''})/${ek('')}`)}?`, v: { kind_: 3, a, b: n, k }, ...LIMIT(0) }
      },
      steps: (v) => (v.kind_ === 3 ? ['Both parts grow without end, so ask which grows faster.', 'A power of e multiplies again and again. In the end it passes every power of x.', `The bottom wins: ${m('0')}`] : [v.kind_ === 2 ? 'Far to the left, the exponent is a huge negative number.' : 'Far to the right, the exponent is a huge negative number.', 'e to a huge negative power is 1 over e to a huge positive one. That fades to 0.', v.kind_ === 1 ? `The bottom goes to ${m('1 + 0 = 1')}. So it settles at ${m(`${v.a}/1 = ${v.a}`)}` : `So only the plain number is left: ${m(N(v.a))}`]),
      slips: (v) => (v.kind_ === 3 ? [[UP, 'The top does grow without end, but the power of e grows faster.'], [N(v.a), 'The two don’t cancel. One outgrows the other.'], ['1', 'The two don’t grow at the same speed.']] : v.kind_ === 1 ? [[N(frac(v.a, 1 + v.b)), 'That’s the value at x = 0.'], ['0', 'The bottom goes to 1. It doesn’t grow without end.'], [UP, 'The exponent has a minus, so the power of e fades to 0.']] : [[N(v.a + v.b), 'That’s the value at x = 0.'], [v.b > 0 ? UP : DOWN, 'The power of e fades to 0 here. It doesn’t grow.'], ['0', `Only the power of e goes to 0. The ${v.a} stays.`]]),
    },
  ])

export const LIMIT_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s25.01': S2501, 'ma.s25.02': S2502, 'ma.s25.03': S2503, 'ma.s25.04': S2504 }
