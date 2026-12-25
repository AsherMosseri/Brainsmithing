// The inequality skills that use a number line: one and two steps (strand 5),
// two inequalities at once, and absolute values (strand 7).

import type { NumberLine } from '../../../diagram/types.ts'
import {
  algebra, ALL_REALS, drawn, frac, gcd, isWhole, m, mistake, n, N, NO_SOLUTION, pick, poly, signOf, str, sum, undoAdd, until,
  type Frac, type Maker, type Mistake, type Problem,
} from './parts.ts'
import { choice, ends, signed, three } from './kit.ts'

type Op = '<' | '>' | '≤' | '≥'
const TURN: Record<Op, Op> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, STRICT: Record<Op, Op> = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }
const OPS = ['<', '>', '≤', '≥'] as const
const strict = (o: Op) => o === '<' || o === '>', less = (o: Op) => o === '<' || o === '≤'
const side = (a: number, b: number): string => poly([a, b])
const op = (p: Problem, k: string): Op => str(p, k) as Op

/** Part of the number line: its two ends, and whether each is counted. */
interface Part { lo?: number; loIn?: boolean; hi?: number; hiIn?: boolean }
const ray = (o: Op, at: number): Part => (less(o) ? { hi: at, hiIn: !strict(o) } : { lo: at, loIn: !strict(o) })
const LINE = { kind: 'line', from: -8, to: 8, tick: [1, 1], show: [-8, -6, -4, -2, 0, 2, 4, 6, 8] } as const
const rail = (parts: readonly Part[]): NumberLine => ({
  ...LINE, tick: [...LINE.tick], show: [...LINE.show],
  spans: parts.map((p) => ({ ...(p.lo === undefined ? {} : { from: p.lo }), ...(p.hi === undefined ? {} : { to: p.hi }), ...((p.lo !== undefined && !p.loIn) || (p.hi !== undefined && !p.hiIn) ? { open: [...(p.lo !== undefined && !p.loIn ? ['from' as const] : []), ...(p.hi !== undefined && !p.hiIn ? ['to' as const] : [])] } : {}) })),
})
const between = (lo: number | Frac, l: Op, h: Op, hi: number | Frac): string => `${N(lo)} ${l} x ${h} ${N(hi)}`
const outside = (lo: number | Frac, l: Op, h: Op, hi: number | Frac): string => `x ${l} ${N(lo)} or x ${h} ${N(hi)}`
const circle = (o: Op) => (strict(o) ? 'open, so its number doesn’t count' : 'filled, so its number counts')
const COUNTS = 'The numbers are right. Look at each end again: ≤ and ≥ count their number, and < and > don’t.'

// ---------- 5.09 One- and two-step inequalities ----------

/** "Divide both sides by −4. That's a negative, so < turns into >." */
const divide = (a: number, o: Op, what = 'both sides'): string => `Divide ${what} by ${N(a)}. ${a < 0 ? `That’s a negative, so ${o} turns into ${TURN[o]}` : `${N(a)} is positive, so ${o} stays as it is`}`
const S509: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'pick' || k === 'read' ? k : k === 'two' || k === 'under' ? (n(p, 'a') < 0 ? 'two steps, turned' : 'two steps') : n(p, 'a') < 0 ? 'turned' : 'one step' },
  gen(r, tier) {
    const id = 'ma.s5.09', o = r.pick(OPS), solve = (l: string, q: number) => `Solve ${m(`${l} ${o} ${N(q)}`)}.`
    if (tier === 1) {
      const kind = r.pick(['read', 'add', 'add', 'times', 'over'])
      if (kind === 'read') { const x = signed(r, 0, 7); return drawn(algebra(id, tier, { kind, x, o }, 'What inequality in x does this number line show?', `x ${o} ${N(x)}`, 'inequality'), rail([ray(o, x)])) }
      const a = r.int(2, 9), b = signed(r, 1, 12), x = signed(r, 1, 9, 0.3)
      if (kind === 'add') return algebra(id, tier, { kind, a: 1, b, x, o }, solve(side(1, b), x + b), `x ${o} ${N(x)}`, 'inequality')
      if (kind === 'times') return algebra(id, tier, { kind, a, b: 0, x, o }, solve(`${a}x`, a * x), `x ${o} ${N(x)}`, 'inequality')
      return algebra(id, tier, { kind, a, b: 0, x: a * x, o }, solve(`x/${a}`, x), `x ${o} ${N(a * x)}`, 'inequality')
    }
    if (tier === 2) {
      const kind = r.pick(['two', 'two', 'flip', 'flip', 'under']), x = signed(r, 1, 9)
      if (kind === 'flip') { const a = -r.int(2, 9); return algebra(id, tier, { kind: 'times', a, b: 0, x, o }, solve(`${N(a)}x`, a * x), `x ${TURN[o]} ${N(x)}`, 'inequality') }
      if (kind === 'under') { const a = r.int(2, 6), b = signed(r, 1, 9); return algebra(id, tier, { kind, a, b, x: a * x, o }, solve(`x/${a} ${signOf(b)} ${Math.abs(b)}`, x + b), `x ${o} ${N(a * x)}`, 'inequality') }
      const a = r.int(2, 9), b = signed(r, 1, 12)
      return algebra(id, tier, { kind, a, b, x, o }, solve(side(a, b), a * x + b), `x ${o} ${N(x)}`, 'inequality')
    }
    const a = -r.int(2, 9), b = signed(r, 1, 15)
    if (r.bool(0.4)) {
      const x = signed(r, 1, 6), t = TURN[o], says = (q: Op, v: number) => (v !== x ? 'The number has the wrong sign.' : q === TURN[t] ? 'This goes the wrong way: dividing by a negative turns the sign around.' : 'The circle at the end is the wrong kind.')
      const wrong = three(rail([ray(t, x)]), r.shuffle([[TURN[t], x], [STRICT[t], x], [t, -x], [TURN[STRICT[t]], x]] as [Op, number][]).map(([q, v]) => ({ graph: rail([ray(q, v)]), why: q === TURN[STRICT[t]] && v === x ? 'This goes the wrong way, and the circle is the wrong kind.' : says(q, v) })))!
      return pick(r, id, tier, { kind: 'pick', a, b, x, o }, `Which number line shows the solution of ${m(`${sum([[b, ''], [a, 'x']])} ${o} ${N(a * x + b)}`)}?`, { graph: rail([ray(t, x)]), why: 'It starts at the right number, goes the right way and has the right kind of circle.' }, wrong)
    }
    const x = signed(r, 1, 12)
    return algebra(id, tier, { kind: 'two', a, b, x, o }, solve(r.bool() ? sum([[b, ''], [a, 'x']]) : side(a, b), a * x + b), `x ${TURN[o]} ${N(x)}`, 'inequality')
  },
  steps(p) {
    const kind = str(p, 'kind'), x = n(p, 'x'), o = op(p, 'o')
    if (kind === 'read') return ends([`The circle is at ${N(x)}. It’s ${circle(o)}.`, `The shading goes to the ${less(o) ? 'left, where numbers are less' : 'right, where numbers are greater'}.`, `So it’s ${m(`x ${o} ${N(x)}`)}.`], p)
    const a = n(p, 'a'), b = n(p, 'b')
    if (kind === 'over' || kind === 'under') return ends([b ? `${undoAdd(b, b < 0)}: ${m(`x/${a} ${o} ${N(x / a)}`)}` : `${m('x')} is divided by ${a}, so multiply to undo that.`, `Multiply both sides by ${a}. ${a} is positive, so ${o} stays as it is: ${m(`x ${o} ${N(x)}`)}`], p)
    if (a === 1) return ends([`${b < 0 ? `${-b} is taken away from` : `${b} is added to`} ${m('x')}, so do the opposite. Adding and taking away never turn the sign.`, `${undoAdd(b, b < 0)}: ${m(`x ${o} ${N(x)}`)}`], p)
    const t = a < 0 ? TURN[o] : o, lines = [b ? `${undoAdd(b, b < 0)}: ${m(`${N(a)}x ${o} ${N(a * x)}`)}` : `${m('x')} is multiplied by ${N(a)}, so divide to undo that.`, `${divide(a, o)}: ${m(`x ${t} ${N(x)}`)}`]
    return ends(kind === 'pick' ? [...lines, `So the circle at ${N(x)} is ${strict(t) ? 'open' : 'filled'} and the shading goes ${less(t) ? 'left' : 'right'}.`, `That’s ${choice(p)}.`] : lines, p)
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const kind = str(p, 'kind'), x = n(p, 'x'), o = op(p, 'o')
    if (kind === 'read') return [mistake(`x ${TURN[o]} ${N(x)}`, 'The number is right. Check which way the shading goes: numbers to the right are greater.'), mistake(`x ${STRICT[o]} ${N(x)}`, 'The number is right. A filled circle counts its number (≤ or ≥), and an open one doesn’t (< or >).'), mistake(`x ${o} ${N(-x)}`, 'Check which side of 0 the circle is on.')]
    const a = n(p, 'a'), b = n(p, 'b'), t = a < 0 && kind !== 'over' && kind !== 'under' ? TURN[o] : o, over = kind === 'over' || kind === 'under'
    const out: Mistake[] = [
      mistake(`x ${TURN[t]} ${N(x)}`, t !== o ? 'The number is right. Dividing by a negative turns the sign around.' : 'The number is right, but the sign only turns around when both sides are multiplied or divided by a negative.'),
      mistake(`x ${STRICT[t]} ${N(x)}`, `The number is right. The question has ${o}, so ${strict(o) ? 'the end isn’t counted' : 'the end is counted'}.`),
      mistake(`x ${t} ${N(-x)}`, 'The size is right, but the number’s sign isn’t.'), mistake(`x ${TURN[t]} ${N(-x)}`, 'Check the number’s sign, and which way the inequality goes.'),
    ]
    if (b) out.push(mistake(`x ${t} ${N(over ? a * (x / a + 2 * b) : frac(a * x + 2 * b, a))}`, 'That moves the plain number across without changing its sign. Do the opposite to both sides.'))
    if (over) out.push(mistake(`x ${t} ${N(frac(x, a * a))}`, `Dividing by ${a} is undone by multiplying.`))
    else if (Math.abs(a) > 1) out.push(mistake(`x ${o} ${N(a * x)}`, 'That’s before the last step. The number beside the letter still has to be undone.'))
    return out
  },
}

// ---------- 7.06 Compound inequalities ----------

const S706: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'read' || k === 'readOr' ? 'read' : k === 'pick' ? k : k === 'or' ? (Math.min(n(p, 'a'), n(p, 'c')) < 0 ? 'or, turned' : 'or') : n(p, 'a') === 1 ? 'three parts' : n(p, 'a') < 0 ? 'turned' : 'divided' },
  gen(r, tier) {
    const id = 'ma.s7.06', l = r.pick(['<', '≤'] as const), h = r.pick(['<', '≤'] as const)
    if (tier === 1 && r.bool(0.4)) {
      const lo = r.int(-7, 4), hi = r.int(lo + 2, 7), or = r.bool(0.35), ask = 'Write what this number line shows as an inequality in x.'
      return or ? drawn(algebra(id, tier, { kind: 'readOr', lo, hi, l, h: STRICT[TURN[h]] }, ask, outside(lo, l, STRICT[TURN[h]], hi), 'interval'), rail([ray(l, lo), ray(STRICT[TURN[h]], hi)]))
        : drawn(algebra(id, tier, { kind: 'read', lo, hi, l, h }, ask, between(lo, l, h, hi), 'interval'), rail([{ lo, hi, loIn: l === '≤', hiIn: h === '≤' }]))
    }
    const lo = r.int(-9, 6), hi = r.int(lo + 2, Math.min(9, lo + 10))
    if (tier === 1) { const b = signed(r, 1, 9); return algebra(id, tier, { kind: 'and', a: 1, b, lo, hi, l, h }, `Solve ${m(`${N(lo + b)} ${l} ${side(1, b)} ${h} ${N(hi + b)}`)}.`, between(lo, l, h, hi), 'interval') }
    if (tier === 3 && r.bool(0.35)) {
      const [lo, hi, b] = until(() => { const lo = r.int(-7, 4), hi = r.int(lo + 2, 7); return lo !== -hi ? [lo, hi, signed(r, 1, 9)] : null }), a = r.pick([-3, -2, 2, 3])
      const [L, H] = [l, h], at = { lo, hi, loIn: L === '≤', hiIn: H === '≤' }, given = a > 0 ? `${N(a * lo + b)} ${L} ${side(a, b)} ${H} ${N(a * hi + b)}` : `${N(a * hi + b)} ${H} ${sum([[b, ''], [a, 'x']])} ${L} ${N(a * lo + b)}`
      const wrong = three(rail([at]), r.shuffle([
        { graph: rail([{ ...at, loIn: !at.loIn, hiIn: !at.hiIn }]), why: 'The numbers are right, but both circles are the wrong kind.' },
        { graph: rail([{ lo: -hi, hi: -lo, loIn: at.hiIn, hiIn: at.loIn }]), why: 'Both numbers have the wrong sign.' },
        { graph: rail([{ hi: lo, hiIn: at.loIn }, { lo: hi, loIn: at.hiIn }]), why: 'This shades the outside. x has to be between the two numbers.' },
        ...(at.loIn !== at.hiIn ? [{ graph: rail([{ ...at, loIn: at.hiIn, hiIn: at.loIn }]), why: 'The numbers are right, but the circles are the wrong way round.' }] : []),
      ]))
      if (wrong) return pick(r, id, tier, { kind: 'pick', a, b, lo, hi, l, h }, `Which number line shows the solution of ${m(given)}?`, { graph: rail([at]), why: 'Both ends are at the right number, with the right kind of circle.' }, wrong)
    }
    if (r.bool(0.45)) {
      const g = STRICT[TURN[h]], [a, b, c, d] = until(() => { const a = tier === 3 && r.bool(0.6) ? -r.int(2, 5) : r.int(tier === 2 ? 1 : 2, 6), c = tier === 3 && a > 0 ? -r.int(2, 5) : r.int(1, 5); return a !== c ? [a, signed(r, 1, 9), c, signed(r, 1, 9)] : null })
      return algebra(id, tier, { kind: 'or', a, b, c, d, lo, hi, l, h: g }, `Solve ${m(`${side(a, b)} ${a < 0 ? TURN[l] : l} ${N(a * lo + b)} or ${side(c, d)} ${c < 0 ? TURN[g] : g} ${N(c * hi + d)}`)}.`, outside(lo, l, g, hi), 'interval')
    }
    const a = r.int(2, 6) * (tier === 3 ? -1 : 1), b = signed(r, 1, 12)
    return algebra(id, tier, { kind: 'and', a, b, lo, hi, l, h }, `Solve ${m(a > 0 ? `${N(a * lo + b)} ${l} ${side(a, b)} ${h} ${N(a * hi + b)}` : `${N(a * hi + b)} ${h} ${r.bool() ? sum([[b, ''], [a, 'x']]) : side(a, b)} ${l} ${N(a * lo + b)}`)}.`, between(lo, l, h, hi), 'interval')
  },
  steps(p) {
    const kind = str(p, 'kind'), lo = n(p, 'lo'), hi = n(p, 'hi'), l = op(p, 'l'), h = op(p, 'h')
    if (kind === 'read') return ends([`The shading is between ${N(lo)} and ${N(hi)}, so x is in the middle.`, `The circle at ${N(lo)} is ${circle(l)}. The one at ${N(hi)} is ${circle(h)}.`, `So it’s ${m(between(lo, l, h, hi))}.`], p)
    if (kind === 'readOr') return ends(['There are two shaded parts that don’t touch, so it takes two inequalities with “or” between them.', `One goes left from ${N(lo)}, and its circle is ${circle(l)}. The other goes right from ${N(hi)}, and its circle is ${circle(h)}.`, `So it’s ${m(outside(lo, l, h, hi))}.`], p)
    const a = n(p, 'a'), b = n(p, 'b')
    if (kind === 'or') {
      const [c, d] = [n(p, 'c'), n(p, 'd')]
      const part = (which: string, a: number, b: number, o: Op, v: number) => { const g = a < 0 ? TURN[o] : o, one = `${which}: ${m(`${side(a, b)} ${g} ${N(a * v + b)}`)}. ${undoAdd(b, b < 0)}: ${m(a === 1 ? `x ${o} ${N(v)}` : `${N(a)}x ${g} ${N(a * v)}`)}`; return a === 1 ? [`${one}.`] : [`${one}.`, `${a < 0 ? divide(a, g) : `Divide both sides by ${a}`}: ${m(`x ${o} ${N(v)}`)}.`] }
      return ends(['With “or”, either part will do. So solve each one on its own and keep both.', ...part('First', a, b, l, lo), ...part('Second', c, d, h, hi), `Put them together with “or”: ${m(outside(lo, l, h, hi))}`], p)
    }
    const [u, v, first, last] = a > 0 ? [lo, hi, l, h] : [hi, lo, h, l], each = undoAdd(b, b < 0).replace('both sides', 'each of the three parts')
    if (a === 1) return ends(['Whatever is done to the middle has to be done to both ends.', `${each}: ${m(between(lo, l, h, hi))}`], p)
    const lines = [`Do the same to all three parts. ${each}: ${m(`${N(a * u)} ${first} ${N(a)}x ${last} ${N(a * v)}`)}`]
    if (a > 0) lines.push(`Divide each part by ${a}: ${m(between(lo, l, h, hi))}`)
    else lines.push(`Divide each part by ${N(a)}. That’s a negative, so both signs turn around: ${m(`${N(hi)} ${TURN[h]} x ${TURN[l]} ${N(lo)}`)}`, `Now read it from the other end, so the smaller number comes first. x is ${l === '≤' ? `${N(lo)} or more` : `more than ${N(lo)}`}, and ${h === '≤' ? `${N(hi)} or less` : `less than ${N(hi)}`}: ${m(between(lo, l, h, hi))}`)
    return ends(kind === 'pick' ? [...lines, `So it’s shaded between ${N(lo)} and ${N(hi)}, with ${l === h ? `both circles ${strict(l) ? 'open' : 'filled'}` : `the circle at ${N(lo)} ${strict(l) ? 'open' : 'filled'} and the one at ${N(hi)} ${strict(h) ? 'open' : 'filled'}`}.`, `That’s ${choice(p)}.`] : lines, p)
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const kind = str(p, 'kind'), lo = n(p, 'lo'), hi = n(p, 'hi'), l = op(p, 'l'), h = op(p, 'h'), or = kind === 'or' || kind === 'readOr', way = or ? outside : between
    const out: Mistake[] = [mistake(way(lo, STRICT[l], h, hi), COUNTS), mistake(way(lo, l, STRICT[h], hi), COUNTS), mistake(way(lo, STRICT[l], STRICT[h], hi), COUNTS)]
    out.push(or ? mistake(between(lo, l, STRICT[TURN[h]], hi), 'Those are the numbers in between. With “or”, x is on the outside: left of one number or right of the other.') : mistake(outside(lo, l, TURN[h], hi), 'That’s the outside. Here x has to be between the two numbers, so it’s one inequality with x in the middle.'))
    if (or) out.push(mistake(between(lo, strict(l) ? '<' : '≤', strict(h) ? '<' : '≤', hi), 'Those are the numbers in between. With “or”, x is on the outside: left of one number or right of the other.'))
    if (kind === 'and') {
      const a = n(p, 'a'), b = n(p, 'b'), miss = frac(a * (a > 0 ? hi : lo) + b, a), f = (v: number) => frac(a * v + 2 * b, a)
      out.push(a < 0 ? mistake(between(-hi, h, l, -lo), 'Divide by the negative on every part: the signs of the numbers change, and both inequality signs turn around.') : mistake(between(lo, l, h, miss), 'Whatever you do to the middle, do to both ends.'))
      out.push(mistake(between(f(lo), l, h, f(hi)), 'That moves the plain number across without changing its sign. Do the opposite to all three parts.'))
    }
    if (kind === 'or') {
      const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => n(p, k))
      if (a < 0) out.push(mistake(`x ${TURN[l]} ${N(lo)} or x ${h} ${N(hi)}`, `The numbers are right. In the first part, dividing by ${N(a)} turns the sign around.`), mistake(ALL_REALS, 'Check the signs: dividing by a negative turns the inequality around.'))
      if (c < 0) out.push(mistake(`x ${l} ${N(lo)} or x ${TURN[h]} ${N(hi)}`, `The numbers are right. In the second part, dividing by ${N(c)} turns the sign around.`))
      out.push(mistake(outside(frac(a * lo + 2 * b, a), l, h, frac(c * hi + 2 * d, c)), 'That moves the plain numbers across without changing their signs. Do the opposite to both sides.'), mistake(`x ${l} ${N(lo)}`, 'That’s the first part. Solve the second one too, and join them with “or”.'), mistake(`x ${h} ${N(hi)}`, 'That’s the second part. Solve the first one too, and join them with “or”.'))
    }
    return out
  },
}

// ---------- 7.08 Absolute-value inequalities ----------

const bars = (a: number, b: number): string => `|${b ? side(a, b) : a === 1 ? 'x' : `${N(a)}x`}|`
/** What |ax + b| (o) c comes to, for a positive c. */
const spread = (a: number, b: number, c: number, o: Op): string => { const [lo, hi] = [frac(-c - b, a), frac(c - b, a)]; return less(o) ? between(lo, o, o, hi) : outside(lo, TURN[o], o, hi) }
const S708: Maker = {
  kindOf: (p) => (n(p, 'c') < 0 ? 'negative' : n(p, 'k') < 0 ? 'bars alone, turned' : n(p, 'k') !== 1 ? 'bars alone' : n(p, 'a') !== 1 ? 'number inside' : less(op(p, 'o')) ? 'between' : 'outside'),
  gen(r, tier) {
    const id = 'ma.s7.08', o = r.pick(OPS)
    if (tier === 1) { const b = r.bool(0.4) ? 0 : signed(r, 1, 9), c = r.int(1, 12); return algebra(id, tier, { a: 1, b, c, k: 1, h: 0, o }, `Solve ${m(`${bars(1, b)} ${o} ${c}`)}.`, spread(1, b, c, o), 'interval-any') }
    if (tier === 2) {
      const [a, b, c] = until(() => { const a = r.int(2, 5), b = signed(r, 1, 11), c = r.int(1, 15); return isWhole(frac(c - b, a)) && (isWhole(frac(-c - b, a)) || r.bool(0.3)) && gcd(gcd(a, b), c) === 1 ? [a, b, c] : null })
      return algebra(id, tier, { a, b, c, k: 1, h: 0, o }, `Solve ${m(`${bars(a, b)} ${o} ${c}`)}.`, spread(a, b, c, o), 'interval-any')
    }
    // The bars have to be alone first, and then a negative number on the other side settles it.
    const c = r.bool(0.35) ? -r.int(1, 6) : r.int(1, 9), k = r.pick([-3, -2, -1, 2, 3, 4]), b = signed(r, 1, 9), h = signed(r, 1, 12), t = k < 0 ? TURN[o] : o
    return algebra(id, tier, { a: 1, b, c, k, h, o: t }, `Solve ${m(`${k < 0 && h > 0 ? `${h} − ${k === -1 ? '' : -k}${bars(1, b)}` : `${k === -1 ? '−' : N(k)}${bars(1, b)} ${signOf(h)} ${Math.abs(h)}`} ${o} ${N(k * c + h)}`)}.`, c < 0 ? (less(t) ? NO_SOLUTION : ALL_REALS) : spread(1, b, c, t), 'interval-any')
  },
  steps(p) {
    const [a, b, c, k, h] = ['a', 'b', 'c', 'k', 'h'].map((x) => n(p, x)), o = op(p, 'o'), size = bars(a, b), inner = b ? side(a, b) : 'x', lines: string[] = []
    if (k !== 1) lines.push(`Get the bars alone first. ${undoAdd(h, h < 0)}: ${m(`${k === -1 ? '−' : N(k)}${size} ${k < 0 ? TURN[o] : o} ${N(k * c)}`)}`, `${divide(k, k < 0 ? TURN[o] : o)}: ${m(`${size} ${o} ${N(c)}`)}`)
    if (c < 0) return ends([...lines, 'The bars mean a distance from 0, and a distance is never negative.', less(o) ? `So it can’t be ${strict(o) ? `less than ${N(c)}` : `${N(c)} or less`}: ${NO_SOLUTION}.` : `So it’s always more than ${N(c)}, whatever x is: ${ALL_REALS}.`], p)
    const answer = p.answer.kind === 'math' ? p.answer.text : ''
    if (less(o)) {
      lines.push(`The distance from 0 is ${strict(o) ? `less than ${c}` : `${c} or less`}, so what’s inside is between ${-c === 0 ? 0 : N(-c)} and ${c}: ${m(`${N(-c)} ${o} ${inner} ${o} ${c}`)}`)
      if (b) lines.push(`${undoAdd(b, b < 0).replace('both sides', 'each part')}: ${m(a === 1 ? answer : `${N(-c - b)} ${o} ${N(a)}x ${o} ${N(c - b)}`)}`)
    } else {
      lines.push(`The distance from 0 is ${strict(o) ? `more than ${c}` : `${c} or more`}, so what’s inside is ${strict(o) ? `below ${N(-c)} or above ${c}` : `${N(-c)} or below, or ${c} or above`}: ${m(`${inner} ${TURN[o]} ${N(-c)} or ${inner} ${o} ${c}`)}`)
      if (b) lines.push(`${undoAdd(b, b < 0)}, in each part: ${m(a === 1 ? answer : `${N(a)}x ${TURN[o]} ${N(-c - b)} or ${N(a)}x ${o} ${N(c - b)}`)}`)
    }
    if (a > 1) lines.push(`Divide by ${a}: ${m(answer)}`)
    return ends(lines, p)
  },
  mistakes(p) {
    const [a, b, c, k] = ['a', 'b', 'c', 'k'].map((x) => n(p, x)), o = op(p, 'o'), [lo, hi] = [frac(-c - b, a), frac(c - b, a)]
    if (c < 0) return [mistake(less(o) ? ALL_REALS : NO_SOLUTION, less(o) ? 'Turn it around: the bars would have to be less than a negative number, and a distance never is.' : 'Turn it around: the bars have to be more than a negative number, and a distance always is.'), mistake(spread(1, b, -c, o), 'Once the bars are alone, look at the number on the other side. It’s negative, and a distance never is.'), mistake(spread(1, b, -c, TURN[o]), 'Once the bars are alone, look at the number on the other side. It’s negative, and a distance never is.')]
    const out: Mistake[] = [
      mistake(less(o) ? outside(lo, o, TURN[o], hi) : between(lo, TURN[o], TURN[o], hi), less(o) ? 'That’s the outside. Closer to 0 than a number means between, so x is in the middle.' : 'That’s the inside. Farther from 0 than a number means past it on either side, so there are two parts with “or”.'),
      mistake(less(o) ? `x ${o} ${N(hi)}` : `x ${o} ${N(hi)}`, less(o) ? 'That’s one end. The distance can’t go too far to the left either.' : 'That’s one side. What’s inside the bars can also be far below 0.'),
      mistake(spread(a, b, c, STRICT[o]), COUNTS), mistake(spread(a, -b, c, o), 'Check the sign of the number inside the bars: do the opposite to undo it.'),
      mistake(less(o) ? `x ${o} ${N(lo)} or x ${o} ${N(hi)}` : `x ${o} ${N(lo)} or x ${o} ${N(hi)}`, `On the negative side the sign turns the other way.`),
      mistake(less(o) ? between(frac(-(c - b), a), o, o, hi) : outside(frac(-(c - b), a), TURN[o], o, hi), 'The other end isn’t this one with its sign changed. Solve with the negative number too.'),
      mistake(NO_SOLUTION, 'The number across from the bars isn’t negative, so there are solutions.'), mistake(ALL_REALS, 'Try a few numbers for x: not all of them work.'),
    ]
    if (k < 0) out.push(mistake(spread(a, b, c, TURN[o]), 'The numbers are right. Dividing by a negative turns the sign around, and that changes between and outside.'))
    return out
  },
}

export const INEQUALITY_MAKERS: Readonly<Record<string, Maker>> = { 'ma.s5.09': S509, 'ma.s7.06': S706, 'ma.s7.08': S708 }
