// Strand 9: systems. Two lines on one graph, substitution, elimination,
// systems with no single solution, overlapping inequalities, three unknowns,
// and a line with a parabola.

import type { Grid, PlaneLine } from '../../../diagram/types.ts'
import {
  algebra, drawn, eq, EVERY_POINT, frac, gcd, lcm, m, mistake, n, N, neg, NO_SOLUTION, num, pick, poly, signOf, slip, spot, str, sum, term, undoAdd, until, yesNo,
  type Frac, type Maker, type Mistake, type Problem, type Slip,
} from './parts.ts'
import { choice, count, ends, graphOf, lineAt, lots, PLANE, pt, rise, signed, std, steep, three, yIs, type R } from './kit.ts'

/** From one side equal to the other to x alone, as one line. */
const gather = (a: number, b: number, c: number, d: number, x: number): string => `Put the ${m('x')} terms on one side and the plain numbers on the other: ${m(`${term(a - c, 'x')} = ${N(d - b)}`)}${a - c === 1 ? '' : `, so ${m(`x = ${N(x)}`)}`}.`
const both = (one: string, two: string): string => `Solve ${m(one)} and ${m(two)}. Answer as (x, y).`
const nums = (p: Problem, keys: string): number[] => keys.split(' ').map((k) => n(p, k))
/** Mistakes that are points, when they come out as numbers someone would get. */
const wrongPoints = (all: readonly [readonly [Frac | number, Frac | number] | null, string][]): Mistake[] => all.flatMap(([v, note]) => (v ? [mistake(pt(...v), note)] : []))
const SWAPPED = 'Those are swapped. x comes first.'

// ---------- 9.01 Solving by graphing ----------

/** Far enough apart in direction to see where they cross. */
const apart = (p1: number, q1: number, p2: number, q2: number) => Math.abs(p1 * q2 - p2 * q1) / Math.hypot(p1, q1) / Math.hypot(p2, q2) > 0.3
/** Two lines through one grid point, by slope and y-intercept. */
function twoLines(r: R, whole: boolean): { p1: number; q1: number; b1: number; p2: number; q2: number; b2: number; x: number; y: number; g: Grid } {
  return until(() => {
    const [p1, q1] = steep(r, whole), [p2, q2] = steep(r, whole), x = r.int(-4, 4), y = r.int(-4, 4), b1 = y - (p1 * x) / q1, b2 = y - (p2 * x) / q2
    if (!apart(p1, q1, p2, q2) || !Number.isInteger(b1) || !Number.isInteger(b2) || Math.max(Math.abs(b1), Math.abs(b2)) > 5 || !b1 || !b2 || (x === 0) || (x === y)) return null
    const one = lineAt(p1, q1, b1, { name: 'A' }), two = lineAt(p2, q2, b2, { name: 'B' })
    return one && two && { p1, q1, b1, p2, q2, b2, x, y, g: graphOf([one, two]) }
  })
}
const S901: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'mark' ? 'see' : k },
  gen(r, tier) {
    const id = 'ma.s9.01'
    if (tier === 2 && r.bool(0.2)) {
      const [p1, q1, b1, b2, g] = until(() => { const [p, q] = steep(r), b1 = r.int(-4, 4), b2 = r.int(-4, 4), one = lineAt(p, q, b1, { name: 'A' }), two = lineAt(p, q, b2, { name: 'B' }); return one && two && Math.abs(b1 - b2) > 1 ? [p, q, b1, b2, graphOf([one, two])] as const : null })
      return drawn(algebra(id, tier, { kind: 'side', p1, q1, b1, b2 }, 'What is the solution of the system these two lines show? Answer as (x, y), or say no solution.', NO_SOLUTION, 'system', 'xy'), g)
    }
    if (tier < 3) {
      const { g, ...v } = twoLines(r, tier === 1)
      if (tier === 1 && r.bool(0.4)) return drawn(spot(id, tier, { kind: 'mark', ...v }, 'Mark the solution of the system these two lines show.', v.x, v.y), g)
      return drawn(algebra(id, tier, { kind: 'see', ...v }, 'What is the solution of the system these two lines show? Answer as (x, y), or say no solution.', pt(v.x, v.y), 'system', 'xy'), g)
    }
    if (r.bool()) {
      const { g: _, ...v } = twoLines(r, r.bool(0.6))
      return drawn(spot(id, tier, { kind: 'draw', ...v }, `Mark the point where ${m(yIs(frac(v.p1, v.q1), v.b1))} and ${m(yIs(frac(v.p2, v.q2), v.b2))} cross.`, v.x, v.y), { ...PLANE, x: [-5, 5], y: [-5, 5] })
    }
    const [v, right, wrong] = until(() => {
      const { g: _, ...v } = twoLines(r, true), { p1, b1, p2, b2 } = v, of = (s: number, b: number, t: number, c: number) => { const one = lineAt(s, 1, b), two = lineAt(t, 1, c); return one && two && s !== t ? graphOf([one, two]) : null }
      const right = of(p1, b1, p2, b2), wrong = right && three(right, r.shuffle([
        { graph: of(-p1, b1, p2, b2), why: `One line is right. The one that crosses the y-axis at ${N(b1)} tilts the wrong way.` },
        { graph: of(p1, b1, -p2, b2), why: `One line is right. The one that crosses the y-axis at ${N(b2)} tilts the wrong way.` },
        { graph: of(p1, b2, p2, b1), why: 'The slopes are right, but each goes with the other line’s y-intercept.' },
        { graph: of(p1, -b1, p2, -b2), why: 'The slopes are right, but both lines cross the y-axis on the wrong side of 0.' },
        { graph: of(-p1, b1, -p2, b2), why: 'The y-intercepts are right, but both lines tilt the wrong way.' },
      ]))
      return right && wrong && b1 !== b2 ? [v, right, wrong] as const : null
    })
    return pick(r, id, tier, { kind: 'pick', ...v }, `Which graph shows the system ${m(yIs(v.p1, v.b1))} and ${m(yIs(v.p2, v.b2))}?`, { graph: right, why: 'Both lines have the right slope and the right y-intercept.' }, wrong)
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'side') return ends(['A solution is a point on both lines, so look for where they cross.', 'These two have the same slope and stay the same distance apart, so they never cross.', `No point is on both: ${NO_SOLUTION}.`], p)
    const [x, y, p1, q1, b1, p2, q2, b2] = nums(p, 'x y p1 q1 b1 p2 q2 b2'), s = frac(p1, q1), t = frac(p2, q2)
    if (kind === 'see' || kind === 'mark') return ends(['A solution is a point on both lines, so look for where they cross.', 'From the origin, count how far across that place is, then how far up or down.', `They cross where x is ${N(x)} and y is ${N(y)}, so the solution is ${m(pt(x, y))}.`], p)
    const line = (f: Frac, b: number) => `${m(yIs(f, b))} starts at ${N(b)} on the y-axis and goes ${count(Math.abs(Number(f.p)), 'square')} ${f.p > 0n ? 'up' : 'down'} for every ${f.q === 1n ? 'square' : `${f.q} squares`} to the right.`
    if (kind === 'pick') return ends([line(s, b1), line(t, b2), `The graph with both of those lines is ${choice(p)}.`], p)
    return ends([line(s, b1), line(t, b2), 'Find a few points on each from there, and look for the one they share.', `They cross at ${m(pt(x, y))}. Check it in both: ${([[s, b1], [t, b2]] as const).map(([f, b]) => eq(`${by(f, x)} ${signOf(b)} ${Math.abs(b)}`, N(y))).join(' and ')}`], p)
  },
  slips(p): Slip[] {
    if (p.answer.kind !== 'spot') return []
    const [x, y, b1, b2] = nums(p, 'x y b1 b2'), up = (v: number, h: number, note: string): Slip => ({ ...slip(v, note), up: frac(h) })
    return [up(y, x, 'Those are swapped: the first number goes across, the second goes up.'), up(-x, y, 'The height is right. Check which way across.'), up(x, -y, 'Right across, but check whether it’s up or down.'), ...[b1, b2].map((b) => up(0, b, 'That’s where one line crosses the y-axis. The solution is on both lines.'))]
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    if (str(p, 'kind') === 'side') return [mistake(EVERY_POINT, 'That’s for two equations with the same line. These are two different lines, side by side.')]
    const [x, y, b1, b2] = nums(p, 'x y b1 b2')
    return [mistake(pt(y, x), SWAPPED), mistake(pt(-x, y), 'Check the sign of x: which side of 0 it’s on.'), mistake(pt(x, -y), 'Check the sign of y: whether it’s above or below 0.'), ...[b1, b2].map((b) => mistake(pt(0, b), 'That’s where one line crosses the y-axis. The solution is on both lines.')), mistake(NO_SOLUTION, 'The lines do cross, so there is a solution: the point they share.')]
  },
}
const by = (f: Frac, x: number): string => (f.q === 1n ? lots(Number(f.p), x) : f.p < 0n ? `−(${N({ p: -f.p, q: f.q })})(${N(x)})` : `(${N(f)})(${N(x)})`)

// ---------- 9.02 Substitution ----------

/** "3x − 2(4x + 1)": a letter's expression in its place in the other equation. */
const put = (c: number, d: number, v: string, e: string): string => (c === 0 ? '' : `${term(c, v)} ${signOf(d)} ${Math.abs(d) === 1 ? '' : Math.abs(d)}(${e})`)
const S902: Maker = {
  kindOf: (p) => (p.tier === 3 ? 'neither alone' : n(p, 'd') === 1 ? 'alone' : 'multiplied'),
  gen(r, tier) {
    const id = 'ma.s9.02'
    // u = a·v + b, and c·v + d·u = e. u is y unless `turn` says x.
    const v = until(() => {
      const turn = tier > 1 && r.bool(0.4), a = signed(r, 1, tier === 1 ? 4 : 5, tier === 1 ? 0.25 : 0.5), b = signed(r, 1, 9), s = tier === 1 ? r.int(1, 6) : signed(r, 1, 7), t = a * s + b
      const c = signed(r, 1, tier === 1 ? 5 : 6, tier === 1 ? 0 : 0.4), d = tier === 1 ? 1 : signed(r, tier === 2 ? 1 : 2, 5), e = c * s + d * t
      return c + d * a !== 0 && t !== 0 && s !== t && Math.abs(t) <= 25 && Math.abs(e) <= 60 && Math.abs(c + d * a) > 1 ? { turn: turn ? 1 : 0, a, b, c, d, e, s, t } : null
    })
    const [i, o] = v.turn ? ['y', 'x'] : ['x', 'y'], x = v.turn ? v.t : v.s, y = v.turn ? v.s : v.t, lead = tier === 1 || r.bool() ? 1 : 2
    const first = tier === 3 ? (v.turn ? `x ${signOf(-v.a)} ${term(Math.abs(v.a), 'y')} = ${N(v.b)}` : `${sum([[-v.a, 'x'], [1, 'y']])} = ${N(v.b)}`) : `${o} = ${sum([[v.a, i], [v.b, '']])}`
    const second = v.turn ? std(v.d, v.c, v.e) : std(v.c, v.d, v.e)
    return algebra(id, tier, { ...v, x, y, lead }, lead === 1 ? both(first, second) : both(second, first), pt(x, y), 'system', 'xy')
  },
  steps(p) {
    const [turn, a, b, c, d, e, s, t] = nums(p, 'turn a b c d e s t'), [i, o] = turn ? ['y', 'x'] : ['x', 'y'], is = sum([[a, i], [b, '']])
    return ends([
      ...(p.tier === 3 ? [`In the ${n(p, 'lead') === 1 ? 'first' : 'second'} equation, ${o} has no number beside it. Get it alone by ${a > 0 ? 'adding' : 'taking'} ${m(term(Math.abs(a), i))} ${a > 0 ? 'to' : 'from'} both sides: ${m(`${o} = ${is}`)}`] : []),
      `Put ${m(is)} in for ${o} in the other equation: ${m(`${put(c, d, i, is)} = ${N(e)}`)}`,
      ...(d === 1 ? [] : [`Multiply out, each term with its sign: ${m(`${sum([[c, i], [d * a, i], [d * b, '']])} = ${N(e)}`)}`]),
      `Put like terms together: ${m(`${sum([[c + d * a, i], [d * b, '']])} = ${N(e)}`)}`,
      `${undoAdd(d * b, d * b < 0)}: ${m(`${term(c + d * a, i)} = ${N(e - d * b)}`)}, so ${m(`${i} = ${N(s)}`)}.`,
      `Now find ${o}: ${m(`${o} = ${lots(a, s)} ${signOf(b)} ${Math.abs(b)} = ${N(t)}`)}`,
      `The solution is ${m(turn ? pt(t, s) : pt(s, t))}.`,
    ], p)
  },
  mistakes(p) {
    const [turn, a, b, c, d, e, x, y] = nums(p, 'turn a b c d e x y'), at = (v: Frac | null): [Frac, Frac] | null => { if (!v) return null; const w = frac(BigInt(a) * v.p + BigInt(b) * v.q, v.q); return turn ? [w, v] : [v, w] }
    return wrongPoints([
      [[y, x], SWAPPED],
      [d !== 1 && c + d * a ? at(frac(e - b * Math.sign(d), c + d * a)) : null, 'What goes in is multiplied by the number in front of it, all of it. Check the parentheses.'],
      [at(frac(e + d * b, c + d * a)), 'That moves the plain number across without changing its sign. Do the opposite to both sides.'],
      [turn ? [-x, y] : [x, -y], `The ${turn ? 'y' : 'x'} is right. Put it back in to check the ${turn ? 'x' : 'y'}.`],
      [turn ? [x, -y] : [-x, y], 'Check the signs: put your point in both equations.'],
    ]).concat(mistake(NO_SOLUTION, 'There is one here. After putting one equation into the other, a letter is still left to solve for.'))
  },
}

// ---------- 9.03 Elimination ----------

/** How two equations lose a letter: what each is multiplied by, and whether they're then added or subtracted. */
function plan(a1: number, b1: number, a2: number, b2: number): { gone: 'x' | 'y'; k1: number; k2: number; add: boolean } {
  const way = (u: number, v: number, gone: 'x' | 'y') => { const l = lcm(Math.abs(u), Math.abs(v)); return { gone, k1: l / Math.abs(u), k2: l / Math.abs(v), add: u * v < 0 } }
  const x = way(a1, a2, 'x'), y = way(b1, b2, 'y'), cost = (w: typeof x) => (w.k1 > 1 ? 2 : 0) + (w.k2 > 1 ? 2 : 0) + (w.add ? 0 : 1) + (w.k1 * w.k2) / 100
  return cost(x) < cost(y) ? x : y
}
const S903: Maker = {
  kindOf(p) { const [a1, b1, a2, b2] = nums(p, 'a1 b1 a2 b2'), w = plan(a1, b1, a2, b2); return w.k1 > 1 && w.k2 > 1 ? 'both multiplied' : w.k1 > 1 || w.k2 > 1 ? 'one multiplied' : w.add ? 'add' : 'subtract' },
  gen(r, tier) {
    const id = 'ma.s9.03'
    const v = until(() => {
      const x = tier === 1 ? signed(r, 1, 7, 0.2) : signed(r, 1, 7), y = tier === 1 ? signed(r, 1, 7, 0.2) : signed(r, 1, 7)
      const c = () => signed(r, tier === 3 ? 2 : 1, tier === 1 ? 6 : 7, 0.35)
      let [a1, b1, a2, b2] = [c(), c(), c(), c()]
      if (tier === 1) { b2 = r.bool(0.6) ? -b1 : b1; if (r.bool(0.3)) [a1, b1, a2, b2] = [b1, a1, b2, a2] }
      if (a1 * b2 === a2 * b1 || a1 < 0 || x === y) return null
      const w = plan(a1, b1, a2, b2), times = (w.k1 > 1 ? 1 : 0) + (w.k2 > 1 ? 1 : 0), c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y
      if (times !== tier - 1 || Math.max(w.k1, w.k2) > 6 || Math.max(Math.abs(c1), Math.abs(c2)) > 60 || !c1 || !c2) return null
      return gcd(gcd(a1, b1), c1) === 1 && gcd(gcd(a2, b2), c2) === 1 ? { a1, b1, c1, a2, b2, c2, x, y } : null
    })
    return algebra(id, tier, v, both(std(v.a1, v.b1, v.c1), std(v.a2, v.b2, v.c2)), pt(v.x, v.y), 'system', 'xy')
  },
  steps(p) {
    const [a1, b1, c1, a2, b2, c2, x, y] = nums(p, 'a1 b1 c1 a2 b2 c2 x y'), { gone, k1, k2, add } = plan(a1, b1, a2, b2), kept = gone === 'x' ? 'y' : 'x', lines: string[] = []
    const [U, V] = gone === 'x' ? [k1 * a1, k2 * a2] : [k1 * b1, k2 * b2], aim = `Aim for ${m(term(U, gone))} ${U === V ? 'in both equations' : `and ${m(term(V, gone))}`}, so they cancel. `
    const times = (k: number, which: string, a: number, b: number, c: number) => { if (k > 1) lines.push(`${lines.length ? '' : aim}Multiply every term of the ${which} equation by ${k}: ${m(std(k * a, k * b, k * c))}`) }
    times(k1, 'first', a1, b1, c1); times(k2, 'second', a2, b2, c2)
    const sign = add ? 1 : -1, [u, v] = gone === 'y' ? [k1 * a1, k2 * a2] : [k1 * b1, k2 * b2], left = u + sign * v, right = k1 * c1 + sign * k2 * c2, got = gone === 'y' ? x : y, op = add ? '+' : '−'
    // One column at a time, so taking away a negative is seen on its own.
    const letters = eq(`${term(u, kept)} ${op} ${v < 0 ? `(${term(v, kept)})` : term(v, kept)}`, term(left, kept)), numbers = eq(`${N(k1 * c1)} ${op} ${neg(k2 * c2)}`, N(right))
    lines.push(`${add ? `The ${gone} terms are opposites, so add the equations and they cancel` : `The ${gone} terms are the same, so take the second equation from the first and they cancel`}. One column at a time: ${letters} and ${numbers}.`, `That leaves ${m(`${term(left, kept)} = ${N(right)}`)}${left === 1 ? '' : `, so ${m(`${kept} = ${N(got)}`)}`}.`)
    const [f, g] = gone === 'y' ? [a1, b1] : [b1, a1], other = gone === 'y' ? y : x, moved = f * got
    lines.push(`Put ${N(got)} in for ${kept} in the first equation: ${m(gone === 'y' ? `${lots(f, x)} ${signOf(g)} ${term(Math.abs(g), 'y')} = ${N(c1)}` : `${term(g, 'x')} ${signOf(f)} ${Math.abs(f) === 1 ? neg(y) : lots(Math.abs(f), y)} = ${N(c1)}`)}`, `${undoAdd(moved, moved < 0)}: ${m(`${term(g, gone)} = ${N(c1 - moved)}`)}${g === 1 ? '' : `, so ${m(`${gone} = ${N(other)}`)}`}.`)
    return ends([...lines, `The solution is ${m(pt(x, y))}.`], p)
  },
  mistakes(p) {
    const [a1, b1, c1, a2, b2, c2, x, y] = nums(p, 'a1 b1 c1 a2 b2 c2 x y'), { gone, k1, k2, add } = plan(a1, b1, a2, b2)
    const from = (kept: Frac | null): [Frac, Frac] | null => { if (!kept) return null; const [f, g] = gone === 'y' ? [a1, b1] : [b1, a1], o = frac(BigInt(c1) * kept.q - BigInt(f) * kept.p, BigInt(g) * kept.q); return gone === 'y' ? [kept, o] : [o, kept] }
    const [u, v] = gone === 'y' ? [k1 * a1, k2 * a2] : [k1 * b1, k2 * b2], over = (top: number, bottom: number) => (bottom ? frac(top, bottom) : null), s = add ? 1 : -1
    return wrongPoints([
      [[y, x], SWAPPED],
      [from(over(k1 * c1 - s * k2 * c2, u - s * v)), add ? `Subtracting doesn’t cancel the ${gone} terms here. They have opposite signs, so add.` : `Adding doesn’t cancel the ${gone} terms here. They’re the same, so subtract.`],
      [!add ? from(over(c1 * k1 + c2 * k2, u - v)) : null, 'When you subtract an equation, subtract its right side too.'],
      [k1 > 1 || k2 > 1 ? from(over(c1 + s * c2, u + s * v)) : null, 'Multiply every term of the equation, the number on the right side too.'],
      [gone === 'y' ? [x, -y] : [-x, y], `The ${gone === 'y' ? 'x' : 'y'} is right. Put it back in to check the ${gone}.`],
      [gone === 'y' ? [-x, y] : [x, -y], 'Check the signs: put your point in both equations.'],
    ]).concat(mistake(NO_SOLUTION, 'There is one here. Only one letter cancels, so the other can be found.'))
  },
}

// ---------- 9.04 Systems with no single solution ----------

const S904: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return p.tier === 2 ? 'k' : p.tier === 3 ? 'cancel' : k },
  gen(r, tier) {
    const id = 'ma.s9.04', ask = (one: string, two: string) => `Solve ${m(one)} and ${m(two)}. Answer as (x, y), ${NO_SOLUTION}, or ${EVERY_POINT}.`
    if (tier === 2) {
      const [a, b, c, k, none] = until(() => { const a = r.int(1, 6), b = signed(r, 1, 6), c = signed(r, 1, 9), k = r.pick([-3, -2, 2, 3, 4]); return gcd(gcd(a, b), c) === 1 && a !== Math.abs(b) ? [a, b, c, k, r.bool()] as const : null })
      if (!none) { const at = r.pick(['b', 'c']); return num(id, tier, { kind: 'all', a, b, c, k, at }, `For what number k are ${m(std(a, b, c))} and ${m(at === 'c' ? `${sum([[k * a, 'x'], [k * b, 'y']])} = k` : `${term(k * a, 'x')} + ky = ${N(k * c)}`)} the same line?`, k * (at === 'c' ? c : b)) }
      const c2 = until(() => { const v = signed(r, 1, 20); return v !== k * c ? v : null }), at = r.pick(['a', 'b'])
      return num(id, tier, { kind: 'none', a, b, c, k, c2, at }, `For what number k do ${m(std(a, b, c))} and ${m(at === 'a' ? `kx ${signOf(k * b)} ${term(Math.abs(k * b), 'y')} = ${N(c2)}` : `${term(k * a, 'x')} + ky = ${N(c2)}`)} have ${NO_SOLUTION}?`, k * (at === 'a' ? a : b))
    }
    const kind = r.pick(['none', 'none', 'none', 'all', 'all', 'all', 'one', 'one'])
    if (tier === 1) {
      const a = signed(r, 1, 6), b = signed(r, 1, 9), k = r.pick([2, 3, 4])
      if (kind === 'one') { const [a1, b1, a2, b2, x, y] = until(() => { const [a1, a2, x] = [signed(r, 1, 5), signed(r, 1, 5), signed(r, 1, 5)], b1 = signed(r, 1, 9), y = a1 * x + b1, b2 = y - a2 * x; return a1 !== a2 && b2 && b2 !== b1 && Math.abs(b2) <= 12 && x !== y && Math.abs(y) <= 15 ? [a1, b1, a2, b2, x, y] : null }); return algebra(id, tier, { kind, a1, b1, a2, b2, x, y }, ask(yIs(a1, b1), yIs(a2, b2)), pt(x, y), 'system', 'xy') }
      if (kind === 'none') { const c = until(() => { const c = signed(r, 1, 9); return c !== b ? c : null }); return algebra(id, tier, { kind, a, b, c, k: 1 }, ask(yIs(a, b), yIs(a, c)), NO_SOLUTION, 'system', 'xy') }
      return algebra(id, tier, { kind, a, b, c: b, k }, ask(yIs(a, b), `${k}y = ${rise(k * a, k * b)}`), EVERY_POINT, 'system', 'xy')
    }
    if (kind === 'one') return algebra(id, tier, ...one(r, ask))
    const v = until(() => { const a = r.int(1, 5), b = signed(r, 1, 5), c = signed(r, 1, 6), k1 = r.pick([1, 2, 3]), k2 = r.pick([-3, -2, 2, 3, 4]), c2 = kind === 'all' ? k2 * c : k2 * c + signed(r, 1, 6); return gcd(a, b) === 1 && gcd(k1, k2) === 1 && c2 && Math.abs(k2 * c) < 40 ? { kind, a1: k1 * a, b1: k1 * b, c1: k1 * c, a2: k2 * a, b2: k2 * b, c2, k1, k2 } : null })
    return algebra(id, tier, v, ask(std(v.a1, v.b1, v.c1), std(v.a2, v.b2, v.c2)), kind === 'all' ? EVERY_POINT : NO_SOLUTION, 'system', 'xy')
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (p.tier === 2) {
      const [a, b, c, k] = nums(p, 'a b c k'), at = str(p, 'at'), from = at === 'a' ? [b, k * b, 'y'] : [a, k * a, 'x'], what = at === 'a' ? a : at === 'b' ? b : c
      const lead = kind === 'all' ? 'Two equations are the same line when one is a multiple of the other: every number in it, the plain one too.' : 'There’s no solution when the lines are parallel: the x and y numbers of one are a multiple of the other’s, and the plain number isn’t.'
      return ends([lead, `The ${from[2]} numbers show which multiple: ${N(from[0] as number)} times ${neg(k)} is ${N(from[1] as number)}.`, `k has to be the same multiple, so it’s ${N(what)} times ${neg(k)}: ${m(`k = ${lots(k, what)}${k * what === what ? '' : ` = ${N(k * what)}`}`)}`], p)
    }
    if (p.tier === 1) {
      if (kind === 'one') { const [a1, b1, a2, b2, x, y] = nums(p, 'a1 b1 a2 b2 x y'); return ends([`The slopes are ${N(a1)} and ${N(a2)}. They’re different, so the lines cross once.`, `Both equal y, so ${m(`${rise(a1, b1)} = ${rise(a2, b2)}`)}.`, gather(a1, b1, a2, b2, x), `Then ${m(`y = ${lots(a1, x)} ${signOf(b1)} ${Math.abs(b1)} = ${N(y)}`)}. The solution is ${m(pt(x, y))}.`], p) }
      const [a, b, c, k] = nums(p, 'a b c k')
      if (kind === 'none') return ends([`Both lines have a slope of ${N(a)}, so they go the same way.`, `They cross the y-axis at different places, ${N(b)} and ${N(c)}, so they never meet.`, `No point is on both: ${NO_SOLUTION}.`], p)
      return ends([`Get y alone in the second equation too. Divide every term by ${k}: ${m(yIs(a, b))}`, 'That’s the first equation again, so they’re the same line.', `The answer is ${EVERY_POINT}.`], p)
    }
    const [a1, b1, c1, a2, b2, c2] = nums(p, 'a1 b1 c1 a2 b2 c2')
    if (kind === 'one') return S903.steps(p)
    const w = plan(a1, b1, a2, b2), lines: string[] = [], s = w.add ? 1 : -1, gap = w.k1 * c1 + s * w.k2 * c2
    for (const [k, which, a, b, c] of [[w.k1, 'first', a1, b1, c1], [w.k2, 'second', a2, b2, c2]] as const) if (k > 1) lines.push(`Multiply every term of the ${which} equation by ${k}: ${m(std(k * a, k * b, k * c))}`)
    lines.push(`${w.add ? 'Add the equations' : 'Take one equation from the other'}. Both letters cancel, which leaves ${m(`0 = ${N(gap)}`)}.`)
    return ends([...lines, gap ? `That’s never true, so no point is on both lines: ${NO_SOLUTION}.` : `That’s always true, because the two equations are the same line. The answer is ${EVERY_POINT}.`], p)
  },
  slips(p) {
    if (p.tier !== 2) return []
    const [a, b, c, k] = nums(p, 'a b c k'), at = str(p, 'at'), what = at === 'a' ? a : at === 'b' ? b : c, by = at === 'a' ? b : a
    return [slip(-k * what, 'Check the sign: the multiple can be negative.'), slip(k, 'That’s the multiple. k is a number in the first equation times it.'), slip(what, 'That’s the number in the first equation. It has to be multiplied like the others were.'), slip(what + (k * by - by), 'Each number is multiplied, not added to.')]
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const kind = str(p, 'kind')
    if (kind === 'none') return [mistake(EVERY_POINT, p.tier === 1 ? 'The slopes match, but the y-intercepts don’t, so these are two different lines.' : 'The x and y numbers match up, but the plain numbers don’t, so these are two different lines.'), ...(p.tier === 1 ? [mistake(pt(0, 0), 'Put 0 in for x in each equation: y isn’t 0 in either.')] : [mistake(pt(0, 0), 'When both letters cancel, that doesn’t make them 0. Look at whether what’s left is true.')])]
    if (kind === 'all') return [mistake(NO_SOLUTION, 'Parallel lines have no solution, but these are the same line. One equation is a multiple of the other.'), mistake(pt(0, 0), 'When everything cancels, that doesn’t make x and y 0. What’s left is always true.')]
    const [x, y] = nums(p, 'x y')
    return [mistake(pt(y, x), SWAPPED), mistake(NO_SOLUTION, 'That needs parallel lines. These have different slopes, so they cross once.'), mistake(EVERY_POINT, 'That needs the same line twice. These have different slopes, so they cross once.'), mistake(pt(x, -y), 'The x is right. Put it back in to check y.')]
  },
}
/** A system with one solution among the ones without. */
function one(r: R, ask: (a: string, b: string) => string): [Problem['params'], string, string, 'system', string] {
  const v = until(() => {
    const [a1, b1, a2, b2, x, y] = [r.int(1, 5), signed(r, 1, 5), signed(r, 2, 6), signed(r, 1, 6), signed(r, 1, 5), signed(r, 1, 5)], c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y, w = plan(a1, b1, a2, b2)
    return a1 * b2 !== a2 * b1 && x !== y && c1 && c2 && w.k1 * w.k2 <= 3 && Math.abs(c1) + Math.abs(c2) < 50 ? { kind: 'one', a1, b1, c1, a2, b2, c2, x, y } : null
  })
  return [v, ask(std(v.a1, v.b1, v.c1), std(v.a2, v.b2, v.c2)), pt(v.x, v.y), 'system', 'xy']
}

// ---------- 9.06 Systems of inequalities ----------

type Op = '<' | '>' | '≤' | '≥'
const TURN: Record<Op, Op> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, STRICT: Record<Op, Op> = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }
/** The graphs to choose from are A to D, so the lines on them go by other letters. */
const PQ = 'PQ'
const holds = (l: number, o: Op, g: number) => (o === '<' ? l < g : o === '>' ? l > g : o === '≤' ? l <= g : l >= g)
const THAN: Record<Op, string> = { '<': 'less than', '>': 'greater than', '≤': 'less than or equal to', '≥': 'greater than or equal to' }
const above = (o: Op) => o === '>' || o === '≥', strict = (o: Op) => o === '<' || o === '>'
interface Half { p: number; q: number; b: number; o: Op }
const halfWords = (h: Half): string => `y ${h.o} ${rise(frac(h.p, h.q), h.b)}`
function overlap(s: Half, t: Half, names = 'AB'): Grid | null {
  const line = (h: Half, name: string): PlaneLine | null => lineAt(h.p, h.q, h.b, { ...(strict(h.o) ? { dash: true as const } : {}), name }), one = line(s, names[0]), two = line(t, names[1])
  return one && two && s.p * t.q !== t.p * s.q ? graphOf([one, two], { shade: [[0, above(s.o) ? 'above' : 'below'], [1, above(t.o) ? 'above' : 'below']] }) : null
}
/** Whether there's much to see where both are true: they cross two squares or more from the edge that part opens to, and it isn't a sliver. */
function roomy(s: Half, t: Half, x: number, y: number): boolean {
  const [l, h] = PLANE.x, [d, u] = PLANE.y, up = above(s.o), right = up ? s.p / s.q < t.p / t.q : s.p / s.q > t.p / t.q
  if ((up === above(t.o) ? (up ? u - y : y - d) : right ? h - x : x - l) < 2) return false
  let n = 0; for (let i = l + 0.25; i < h; i += 0.5) for (let j = d + 0.25; j < u; j += 0.5) if ([s, t].every((k) => above(k.o) === j > k.p * i / k.q + k.b)) n++
  // Quarters of a square: six squares of a hundred.
  return n >= 24
}
const halfOf = (p: Problem, i: 1 | 2): Half => ({ p: n(p, `p${i}`), q: n(p, `q${i}`), b: n(p, `b${i}`), o: str(p, `o${i}`) as Op })
const keep = (s: Half, t: Half) => ({ p1: s.p, q1: s.q, b1: s.b, o1: s.o, p2: t.p, q2: t.q, b2: t.b, o2: t.o })
const S906: Maker = {
  kindOf: (p) => str(p, 'kind'),
  gen(r, tier) {
    const id = 'ma.s9.06', op = () => r.pick(['<', '>', '≤', '≥'] as const)
    if (tier === 1) {
      const [s, t, x, y, a, b] = until(() => {
        const s: Half = { p: signed(r, 1, 3), q: 1, b: signed(r, 1, 5), o: op() }, t: Half = { p: signed(r, 1, 3), q: 1, b: signed(r, 1, 5), o: op() }, x = signed(r, 0, 4), y = signed(r, 0, 6)
        if (s.p === t.p) return null
        const a = holds(y, s.o, s.p * x + s.b), b = holds(y, t.o, t.p * x + t.b)
        return a || b || r.bool(0.2) ? [s, t, x, y, a, b] as const : null
      })
      return yesNo(id, tier, { kind: 'yes', ...keep(s, t), x, y }, `Is ${m(pt(x, y))} a solution of the system ${m(halfWords(s))} and ${m(halfWords(t))}?`, a && b)
    }
    if (tier === 2 && r.bool(0.35)) {
      const [s, t, x, y] = until(() => { const a = signed(r, 1, 4), c = signed(r, 1, 4), x = signed(r, 1, 5), y = signed(r, 1, 9); return a !== c && y - a * x && y - c * x && Math.abs(y - a * x) <= 15 && Math.abs(y - c * x) <= 15 && x !== y ? [{ p: a, q: 1, b: y - a * x, o: op() }, { p: c, q: 1, b: y - c * x, o: op() }, x, y] as const : null })
      return algebra(id, tier, { kind: 'corner', ...keep(s, t), x, y }, `At what point do the edges of ${m(halfWords(s))} and ${m(halfWords(t))} meet? Answer as (x, y).`, pt(x, y), 'pair', 'xy')
    }
    const draw = () => until(() => { const { p1, q1, b1, p2, q2, b2, x, y } = twoLines(r, tier === 3 || r.bool(0.5)), s: Half = { p: p1, q: q1, b: b1, o: op() }, t: Half = { p: p2, q: q2, b: b2, o: op() }, g = overlap(s, t, tier === 3 ? PQ : 'AB'); return g && b1 !== b2 && roomy(s, t, x, y) ? [s, t, g] as const : null })
    if (tier === 2) { const [s, t, g] = draw(); return drawn(algebra(id, tier, { kind: 'other', ...keep(s, t) }, `One inequality this graph shows is ${m(halfWords(s))}. What’s the other? Write it with y alone on the left.`, halfWords(t), 'region', 'xy'), g) }
    const [s, t, right, wrong] = until(() => {
      const [s, t, g] = draw(), turn = (h: Half): Half => ({ ...h, o: TURN[h.o] }), kind = (h: Half): Half => ({ ...h, o: STRICT[h.o] })
      const side = (h: Half) => `Only one side is right. ${m(halfWords(h))} is ${above(h.o) ? 'above' : 'below'} its line.`, edge = (h: Half) => `The shading is right. The edge of ${m(halfWords(h))} should be ${strict(h.o) ? 'dashed' : 'solid'}.`
      const wrong = three(g, r.shuffle([
        { graph: overlap(turn(s), t, PQ), why: side(s) }, { graph: overlap(s, turn(t), PQ), why: side(t) }, { graph: overlap(turn(s), turn(t), PQ), why: 'Both inequalities are shaded on the wrong side.' },
        { graph: overlap(kind(s), t, PQ), why: edge(s) }, { graph: overlap(s, kind(t), PQ), why: edge(t) },
      ]))
      return wrong && [s, t, g, wrong] as const
    })
    return pick(r, id, tier, { kind: 'pick', ...keep(s, t) }, `Which graph shows the system ${m(halfWords(s))} and ${m(halfWords(t))}?`, { graph: right, why: 'Both edges are the right kind, and the shaded part is where both are true.' }, wrong)
  },
  steps(p) {
    const kind = str(p, 'kind'), s = halfOf(p, 1), t = halfOf(p, 2)
    if (kind === 'yes') {
      const [x, y] = nums(p, 'x y'), ok = (h: Half) => holds(y, h.o, h.p * x + h.b), test = (h: Half) => `In ${m(halfWords(h))}: ${eq(`${lots(h.p, x)} ${signOf(h.b)} ${Math.abs(h.b)}`, N(h.p * x + h.b))}, and ${N(y)} ${ok(h) ? 'is' : 'isn’t'} ${THAN[h.o]} ${N(h.p * x + h.b)}.`
      return ends(['A solution of a system has to make both true.', test(s), test(t), ok(s) && ok(t) ? 'Both are true, so the answer is yes.' : `${!ok(s) && !ok(t) ? 'Neither is' : 'They aren’t both'} true, so the answer is no.`], p)
    }
    if (kind === 'corner') { const [x, y] = nums(p, 'x y'); return ends([`The edges are the lines ${m(yIs(s.p, s.b))} and ${m(yIs(t.p, t.b))}.`, `Where they meet, both equal y: ${m(`${rise(s.p, s.b)} = ${rise(t.p, t.b)}`)}`, gather(s.p, s.b, t.p, t.b, x), `Then ${m(`y = ${lots(s.p, x)} ${signOf(s.b)} ${Math.abs(s.b)} = ${N(y)}`)}.`, `The point is ${m(pt(x, y))}.`], p) }
    const lineWords = (h: Half) => `it crosses the y-axis at ${N(h.b)} with a slope of ${m(N(frac(h.p, h.q)))}`
    if (kind === 'other') return ends([`Line A goes with ${m(halfWords(s))}, so look at line B: ${lineWords(t)}.`, `Line B is ${strict(t.o) ? 'dashed, so its own points don’t count' : 'solid, so its own points count'}, and the shaded part is ${above(t.o) ? 'above' : 'below'} it.`, `So the other inequality is ${m(halfWords(t))}.`], p)
    const say2 = (h: Half) => `${m(halfWords(h))} has a ${strict(h.o) ? 'dashed' : 'solid'} edge and is shaded ${above(h.o) ? 'above' : 'below'} it.`
    return ends([say2(s), say2(t), 'The system is only the part where both shadings overlap.', `That’s ${choice(p)}.`], p)
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const s = halfOf(p, 1), t = halfOf(p, 2)
    if (str(p, 'kind') === 'corner') { const [x, y] = nums(p, 'x y'); return wrongPoints([[[y, x], SWAPPED], [[x, -y], 'The x is right. Put it back in to check y.'], [[-x, y], 'Check the signs: put your point in both lines.'], [[frac(s.b + t.b, s.p - t.p), frac(s.p * (s.b + t.b) + s.b * (s.p - t.p), s.p - t.p)], 'That moves the plain number across without changing its sign.'], [[0, s.b], 'That’s where one edge crosses the y-axis. Look for the point on both.'], [[0, t.b], 'That’s where one edge crosses the y-axis. Look for the point on both.']]) }
    const f = frac(t.p, t.q), rest = rise(f, t.b)
    return [mistake(halfWords(s), 'That’s the one the question gives. Look at the other line.'), mistake(`y ${TURN[t.o]} ${rest}`, 'The line is right. Check which side of it the shaded part is on.'), mistake(`y ${STRICT[t.o]} ${rest}`, 'Nearly. A dashed line doesn’t count its own points (< or >), and a solid one does (≤ or ≥).'), mistake(`y ${TURN[STRICT[t.o]]} ${rest}`, 'The line is right. Check which side is shaded, and whether the line is dashed.'), mistake(`y ${t.o} ${rise(frac(-t.p, t.q), t.b)}`, 'Check the slope: going left to right, see whether the line goes up or down.'), mistake(`y ${t.o} ${rise(frac(t.q, t.p), t.b)}`, 'The slope is upside down: it’s rise over run.')]
  },
}

// ---------- 9.07 Three unknowns ----------

type Row = [number, number, number, number]
const ORD = ['first', 'second', 'third'] as const
const row = (v: Row): string => `${sum([[v[0], 'x'], [v[1], 'y'], [v[2], 'z']])} = ${N(v[3])}`
/** How a letter goes: the row that has it plain, and what to add of it to each other row that has the letter. Null when no row has it with 1 or −1. */
function away(rows: readonly Row[], most: number): { by: number; gone: number; left: { from: number; k: number; row: Row }[] } | null {
  for (const gone of [2, 1, 0]) for (let by = 0; by < 3; by++) {
    if (Math.abs(rows[by][gone]) !== 1) continue
    const left = rows.flatMap((r, i) => (i === by ? [] : [{ from: i, k: -r[gone] * rows[by][gone], row: r.map((v, j) => v - r[gone] * rows[by][gone] * rows[by][j]) as Row }]))
    const [p, q] = left.map((l) => l.row.filter((_, j) => j !== gone))
    if (left.every((l) => Math.abs(l.k) <= most) && p[0] * q[1] !== p[1] * q[0]) return { by, gone, left }
  }
  return null
}
/** One column of two equations added, or the second taken from the first: "−3y − (−4y) = y". */
const column = (a: number, b: number, add: boolean, v = ''): string => eq(`${term(a, v)} ${add ? '+' : '−'} ${b < 0 ? `(${term(b, v)})` : term(b, v)}`, term(a + (add ? b : -b), v))
/** Two rows with the same two letters left, solved in two or three lines. */
function pairOff(one: Row, two: Row, [i, j]: readonly number[], at: readonly number[]): string[] {
  const L = 'xyz', w = plan(one[i], one[j], two[i], two[j]), big = (v: Row, by: number) => v.map((x) => x * by) as Row, A = big(one, w.k1), B = big(two, w.k2), [gone, kept] = w.gone === 'x' ? [i, j] : [j, i], s = w.add ? 1 : -1, left = w.k1 * one[kept] + s * w.k2 * two[kept], right = w.k1 * one[3] + s * w.k2 * two[3]
  const times = [w.k1 > 1 ? `Multiply the first by ${w.k1}: ${m(row(A))}.` : '', w.k2 > 1 ? `Multiply the second by ${w.k2}: ${m(row(B))}.` : ''].filter(Boolean).join(' '), from = Math.abs(one[gone]) === 1 || Math.abs(two[gone]) !== 1 ? one : two, known = from[kept] * at[kept], c = from[gone]
  return [
    ...(times ? [`Those two have only ${L[i]} and ${L[j]}. ${times}`] : []),
    `${times ? '' : `Those two have only ${L[i]} and ${L[j]}. `}${w.add ? 'Add them' : 'Take the second from the first'}, and ${L[gone]} cancels: ${column(A[kept], B[kept], w.add, L[kept])} and ${column(A[3], B[3], w.add)}. So ${left === 1 ? '' : `${m(`${term(left, L[kept])} = ${N(right)}`)} and `}${m(`${L[kept]} = ${N(at[kept])}`)}.`,
    `Put that in ${m(row(from))}: ${m(`${kept < gone ? `${N(known)} ${signOf(c)} ${term(Math.abs(c), L[gone])}` : `${term(c, L[gone])} ${signOf(known)} ${Math.abs(known)}`} = ${N(from[3])}`)}, so ${c === 1 ? '' : `${m(`${term(c, L[gone])} = ${N(from[3] - known)}`)} and `}${m(`${L[gone]} = ${N(at[gone])}`)}.`,
  ]
}
const S907: Maker = {
  kindOf: (p) => (p.tier === 1 ? 'stairs' : 'combine'),
  gen(r, tier) {
    const id = 'ma.s9.07'
    const [rows, at] = until(() => {
      const at = [signed(r, 1, 6, tier === 1 ? 0.2 : 0.4), signed(r, 1, 6, tier === 1 ? 0.2 : 0.4), signed(r, 1, 6, tier === 1 ? 0.2 : 0.4)], fill = (v: number[]): Row => [v[0], v[1], v[2], v[0] * at[0] + v[1] * at[1] + v[2] * at[2]]
      if (new Set(at).size < 3) return null
      // The first tier is a staircase: one letter is known, the next takes one step, the last takes one more.
      if (tier === 1) { const rows = [fill([1, signed(r, 1, 3, 0.4), signed(r, 1, 3, 0.4)]), fill([0, 1, signed(r, 1, 4)]), fill([0, 0, r.pick([1, 2, 3])])]; return rows.every((x) => Math.abs(x[3]) <= 30) ? [rows, at] as const : null }
      const c = () => (tier === 2 ? r.pick([-1, 1, 1, 1, 2]) : signed(r, 1, 3, 0.4)), rows = [fill([1, c(), c()]), fill([c(), c(), c()]), fill([c(), c(), c()])].map((x) => (x[0] < 0 ? x.map((v) => -v) as Row : x)), a = away(rows, tier === 2 ? 1 : 3)
      return a && rows.every((x) => x[3] !== 0 && Math.abs(x[3]) <= 30) && a.left.every((l) => l.row.slice(0, 3).filter((v) => v).length === 2 && l.row.slice(0, 3).every((v) => Math.abs(v) <= 9)) && (tier === 2 || a.left.some((l) => Math.abs(l.k) > 1)) ? [rows, at] as const : null
    })
    return algebra(id, tier, { rows: JSON.stringify(rows), x: at[0], y: at[1], z: at[2] }, `Solve ${m(row(rows[0]))}, ${m(row(rows[1]))} and ${m(row(rows[2]))}. Answer as (x, y, z).`, pt(...at), 'pair', 'xyz')
  },
  steps(p) {
    const rows = JSON.parse(str(p, 'rows')) as Row[], at = nums(p, 'x y z'), L = 'xyz', done = `The solution is ${m(pt(...at))}.`
    /** An equation with numbers in for some of its letters. */
    const filled = (v: Row, known: (j: number) => boolean) => {
      const parts = [0, 1, 2].filter((j) => v[j]).map((j, i) => { const c = v[j], t = known(j) ? lots(i ? Math.abs(c) : c, at[j]) : term(i ? Math.abs(c) : c, L[j]); return i ? ` ${signOf(c)} ${known(j) && Math.abs(c) === 1 ? neg(at[j]) : t}` : t })
      return `${parts.join('')} = ${N(v[3])}`
    }
    if (p.tier === 1) return ends([
      rows[2][2] === 1 ? `The third equation gives z: ${m(`z = ${N(at[2])}`)}` : `Start with the third equation, which has one letter: ${m(`z = ${N(at[2])}`)}`,
      `Put that in the second: ${m(filled(rows[1], (j) => j === 2))}, so ${m(`y = ${N(at[1])}`)}.`, `Put both in the first: ${m(filled(rows[0], (j) => j > 0))}, so ${m(`x = ${N(at[0])}`)}.`, done], p)
    const { by, gone, left } = away(rows, p.tier === 2 ? 1 : 3)!, keepers = [0, 1, 2].filter((j) => j !== gone)
    const how = ({ from, k, row: got }: { from: number; k: number; row: Row }, lead = '', again = false) => {
      const size = Math.abs(k), taken = rows[by].map((v) => v * size) as Row, [a, b, c] = [...keepers, 3].map((j) => column(rows[from][j], taken[j], k > 0, L[j] ?? ''))
      return [...(size > 1 && !again ? [`${lead}Multiply the ${ORD[by]} equation by ${size}: ${m(row(taken))}`] : []), `${size > 1 ? '' : lead}${k > 0 ? 'Add' : 'Take'} ${size === 1 ? `the ${ORD[by]} equation` : again ? 'the same' : 'that'} ${k > 0 ? 'to' : 'from'} the ${ORD[from]}, one column at a time: ${a}, ${b} and ${c}. That leaves ${m(row(got))}.`]
    }
    return ends([
      ...how(left[0], `Get rid of ${L[gone]} first. `), ...how(left[1], '', Math.abs(left[0].k) === Math.abs(left[1].k)),
      ...pairOff(left[0].row, left[1].row, keepers, at),
      `Put both in the ${ORD[by]} equation: ${m(filled(rows[by], (j) => j !== gone))}, so ${m(`${L[gone]} = ${N(at[gone])}`)}.`, done], p)
  },
  mistakes(p) {
    const [x, y, z] = nums(p, 'x y z'), gone = p.tier === 1 ? 0 : away(JSON.parse(str(p, 'rows')) as Row[], p.tier === 2 ? 1 : 3)!.gone, last = [x, y, z].map((v, i) => (i === gone ? -v : v))
    return [mistake(pt(z, y, x), 'The numbers are right, but they go in the order x, y, z.'), ...[[y, x, z], [x, z, y], [y, z, x], [z, x, y]].map((v) => mistake(pt(...v), 'The numbers are right, but they go in the order x, y, z.')), mistake(pt(...last), `Two of them are right. Check the sign of ${'xyz'[gone]} when you put them back in.`), ...[0, 1, 2].filter((i) => i !== gone).map((i) => mistake(pt(...[x, y, z].map((v, j) => (j === i ? -v : v))), 'Two of them are right. Put your answer in all three equations to find the other.'))]
  },
}

// ---------- 9.08 A line and a parabola ----------

const S908: Maker = {
  kindOf(p) { const k = str(p, 'kind'), once = n(p, 's') === n(p, 't'); return k === 'see' ? (once ? 'see once' : k) : k === 'solve' ? (once ? 'once' : 'twice') : k },
  gen(r, tier) {
    const id = 'ma.s9.08', tell = `Give every solution as (x, y), or say ${NO_SOLUTION}.`
    if (tier === 1) {
      const [a, h, k, p, b, s, t, g] = until(() => {
        const a = r.pick([1, 1, -1]), h = r.int(-2, 2), k = r.int(-4, 4), f = (x: number) => a * (x - h) ** 2 + k, s = r.int(-4, 3), t = r.bool(0.15) || s === 3 ? s : r.int(s + 2, 4), p = a * (s + t - 2 * h), b = f(s) - p * s
        if (Math.abs(f(s)) > 4 || Math.abs(f(t)) > 4 || Math.abs(p) > 3 || Math.abs(b) > 12) return null
        const line = lineAt(p, 1, b) ?? (p === 0 && Math.abs(b) <= 4 ? { a: [0, b], b: [1, b] } as PlaneLine : null)
        return line && [a, h, k, p, b, s, t, { ...graphOf([line]), curve: { a, h, k } } as Grid] as const
      })
      const f = (x: number) => p * x + b, all = s === t ? [s] : [s, t]
      return drawn(algebra(id, tier, { kind: 'see', a, h, k, p, b, s, t }, `Where do this line and curve meet? ${tell}`, all.map((x) => pt(x, f(x))).join(', '), 'points', 'xy'), g)
    }
    // y = ax² + bx + c and y = px + q, which leave a(x − s)(x − t) = 0; or nothing, for no solution.
    const none = tier === 3 && r.bool(0.25)
    const v = until(() => {
      const a = tier === 3 && !none && r.bool(0.5) ? r.pick([-2, -1, 2, 3]) : 1, s = signed(r, 0, 5), t = !none && r.bool(tier === 3 ? 0.2 : 0.1) ? s : signed(r, 0, 6), p = signed(r, 1, 5), q = signed(r, 0, 9)
      const b2 = none ? signed(r, 0, 5) : -a * (s + t), c2 = none ? r.int(Math.floor((b2 * b2) / 4) + 1, 12) : a * s * t, b = b2 + p, c = c2 + q, ys = [p * s + q, p * t + q]
      return s <= t && ys.every((y) => Math.abs(y) <= 30) && Math.abs(b) <= 15 && Math.abs(c) <= 30 && b2 && (s !== t || s !== 0) ? { kind: none ? 'none' : 'solve', a, b, c, p, q, s, t, b2, c2, std: tier === 3 && r.bool() ? 1 : 0 } : null
    })
    const all = none ? NO_SOLUTION : (v.s === v.t ? [v.s] : [v.s, v.t]).map((x) => pt(x, v.p * x + v.q)).join(', ')
    return algebra(id, tier, v, `Solve ${m(`y = ${poly([v.a, v.b, v.c])}`)} and ${m(v.std ? std(-v.p, 1, v.q) : yIs(v.p, v.q))}. ${tell}`, all, 'points', 'xy')
  },
  steps(p) {
    const kind = str(p, 'kind'), all = p.answer.kind === 'math' ? p.answer.text : '', [s, t] = nums(p, 's t'), xs = s === t ? [s] : [s, t]
    if (kind === 'see') return ends(['A solution is a point on both, so look for every place where the line and the curve meet.', `${xs.length === 1 ? 'They touch once. Count' : 'They meet twice. For each place, count'} across from the origin, then up or down.`, `${xs.length === 1 ? 'The solution is' : 'The solutions are'} ${m(all)}.`], p)
    const [a, b, c, q0, q, b2, c2] = nums(p, 'a b c p q b2 c2'), line = rise(q0, q), lines: string[] = []
    // The line's two terms, each undone its own way.
    const terms = ([[q0, 'x'], [q, '']] as const).filter(([v]) => v), of = (up: boolean) => terms.filter(([v]) => v < 0 === up).map(([v, x]) => m(term(Math.abs(v), x))).join(' and ')
    const clear = [of(true) && `add ${of(true)} to both sides`, of(false) && `take ${of(false)} from both sides`].filter(Boolean).join(' and ').replace(/^./, (x) => x.toUpperCase())
    if (n(p, 'std')) lines.push(`Get y alone in the line’s equation: ${m(`y = ${line}`)}`)
    lines.push(`Both equal y, so ${m(`${poly([a, b, c])} = ${line}`)}.`, `Get 0 on one side. ${clear}: ${m(`${poly([a, b2, c2])} = 0`)}`)
    if (kind === 'none') return ends([...lines, `This doesn’t factor, so check ${m('b^2 − 4ac')}, the part under the square root in the quadratic formula: ${eq(`${b2 < 0 ? `(${N(b2)})` : b2}^2 − 4(1)(${c2})`, N(b2 * b2 - 4 * c2))}. A negative number has no square root here, so no x works.`, `The line misses the curve: ${NO_SOLUTION}.`], p)
    const f = (x: number) => (x ? `(x ${signOf(-x)} ${Math.abs(x)})` : 'x'), front = a === 1 ? '' : a === -1 ? '−' : N(a), product = s === t ? `${front}${f(s)}^2` : s === 0 ? `${front}x${f(t)}` : t === 0 ? `${front}x${f(s)}` : `${front}${f(s)}${f(t)}`
    lines.push(`Factor: ${m(`${product} = 0`)}, so x is ${xs.map(N).join(' or ')}.`)
    lines.push(`Put ${xs.length === 1 ? 'it' : 'each'} in the line for y: ${xs.map((x) => eq(`${lots(q0, x)}${q ? ` ${signOf(q)} ${Math.abs(q)}` : ''}`, ...(q || Math.abs(q0) !== 1 ? [N(q0 * x + q)] : []))).join(' and ')}`)
    return ends([...lines, `${xs.length === 1 ? 'The only solution is' : 'The solutions are'} ${m(all)}.`], p)
  },
  mistakes(p) {
    if (str(p, 'kind') === 'none') return [mistake(EVERY_POINT, 'A line and a curve can’t be the same all along.')]
    const [s, t] = nums(p, 's t'), [q0, q] = str(p, 'kind') === 'see' ? nums(p, 'p b') : nums(p, 'p q'), f = (x: number) => q0 * x + q, xs = s === t ? [s] : [s, t], list = (g: (x: number) => string) => xs.map(g).join(', ')
    return [
      mistake(list((x) => pt(f(x), x)), 'Those are swapped. x comes first.'), ...(s === t ? [] : [mistake(pt(s, t), 'Those are the two x values. Each solution is a point, with its own y.'), mistake(pt(t, s), 'Those are the two x values. Each solution is a point, with its own y.')]),
      mistake(list((x) => pt(x, 0)), 'The x values are right. Put each one back in the line to find its y.'), mistake(list((x) => pt(-x, f(-x))), 'Check the signs of the x values: x − 3 is 0 when x is 3.'), mistake(list((x) => pt(x, -f(x))), 'The x values are right. Check the signs of the y values.'),
      mistake(NO_SOLUTION, str(p, 'kind') === 'see' ? 'They do meet. Look for each place where the line touches the curve.' : 'There is one: the equation with 0 on one side can be factored.'),
    ]
  },
}

export const SYSTEM_MAKERS: Readonly<Record<string, Maker>> = { 'ma.s9.01': S901, 'ma.s9.02': S902, 'ma.s9.03': S903, 'ma.s9.04': S904, 'ma.s9.06': S906, 'ma.s9.07': S907, 'ma.s9.08': S908 }
