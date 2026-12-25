// Strand 8, second part: lines. Slope, the three ways of writing a line, the
// line through two points, parallel and perpendicular ones, tables, and
// inequalities whose edge is a line.

import type { Table } from '../../../diagram/types.ts'
import {
  algebra, br, drawn, eq, fmul, fneg, frac, fsub, gcd, isWhole, m, mistake, n, N, neg, num, pick, signOf, slip, spot, str, sum, term, UNDEFINED, undoAdd, until, words, yesNo,
  type Frac, type Maker, type Mistake, type Problem, type Slip,
} from './parts.ts'
import { choice, count, crossings, ends, graphOf, less, lineAt, lots, PLANE, pointSlope, pt, rise, signed, std, steep, three, yIs, type R } from './kit.ts'

const flip = (f: Frac): Frac => frac(f.q, f.p)
const slopeOf = (p: Problem): Frac => frac(n(p, 'p'), n(p, 'q'))
/** "(4)x" would look odd: a slope times a number, as worked out. */
const by = (f: Frac, x: number | Frac): string => `${f.q === 1n ? N(f) : f.p < 0n ? `−(${N(fneg(f))})` : `(${N(f)})`}(${N(x)})`

// ---------- 8.04 Slope ----------

/** On every question in the skill, so it gives nothing away. */
const NONE = ' If it has none, say undefined.'
const S804: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'graph' && !n(p, 'p') ? 'level' : k },
  gen(r, tier) {
    const id = 'ma.s8.04'
    if (tier === 3 && r.bool(0.45)) {
      const kind = r.bool(0.5) ? 'k' : 'flat'
      if (kind === 'flat') { const up = r.bool(0.65), [a, b, c] = until(() => { const v = [signed(r, 1, 9), signed(r, 1, 9), signed(r, 1, 9)]; return v[1] !== v[2] ? v : null }), [P, Q] = up ? [[a, b], [a, c]] : [[b, a], [c, a]]; return algebra(id, tier, { kind, x1: P[0], y1: P[1], x2: Q[0], y2: Q[1] }, `What is the slope of the line through ${m(pt(...P))} and ${m(pt(...Q))}?${NONE}`, up ? UNDEFINED : '0', 'slope', 'm') }
      const [s, q, x, y, t] = until(() => { const [s, q] = steep(r), x = signed(r, 1, 6), y = signed(r, 1, 8), t = signed(r, 1, 3); return Math.abs(y + s * t) <= 15 && x + q * t !== 0 && q > 1 && y + s * t !== 0 ? [s, q, x, y, t] : null })
      return num(id, tier, { kind, p: s, q, x1: x, y1: y, x2: x + q * t, y2: y + s * t }, `The line through ${m(pt(x, y))} and ${m(`(${N(x + q * t)}, k)`)} has a slope of ${m(N(frac(s, q)))}. What is k?`, y + s * t)
    }
    if (tier === 1 || (tier === 2 && r.bool(0.45))) {
      const [line, s, q] = until(() => { const [s, q] = tier === 1 && r.bool(0.1) ? [0, 1] : steep(r), l = lineAt(s, q, r.int(-3, 3)); return l && [l, s, q] as const })
      const [x1, y1] = line.a, [x2, y2] = line.b, p = algebra(id, tier, { kind: 'graph', p: s, q, x1, y1, x2, y2 }, `What is the slope of this line?${NONE}`, N(frac(s, q)), 'slope', 'm')
      return drawn(p, graphOf([line], tier === 1 ? { points: [{ x: x1, y: y1, name: 'P' }, { x: x2, y: y2, name: 'Q' }] } : {}))
    }
    const [x1, y1, x2, y2] = until(() => { const v = tier === 2 ? [signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 9)] : [signed(r, 1, 12), signed(r, 1, 12), signed(r, 1, 12), signed(r, 1, 12)], f = v[0] === v[2] ? null : frac(v[3] - v[1], v[2] - v[0]); return f && f.p !== 0n && f.q <= 7n && (f.p < 0n ? -f.p : f.p) <= 9n && (tier === 2 || (f.q > 1n && v.filter((k) => k < 0).length >= 2)) && v.some((k) => k < 0) ? v : null })
    return algebra(id, tier, { kind: 'points', x1, y1, x2, y2 }, `What is the slope of the line through ${m(pt(x1, y1))} and ${m(pt(x2, y2))}?${NONE}`, N(frac(y2 - y1, x2 - x1)), 'slope', 'm')
  },
  steps(p) {
    const kind = str(p, 'kind'), [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => n(p, k)), f = x1 === x2 ? null : frac(y2 - y1, x2 - x1)
    if (kind === 'graph') {
      const up = y2 - y1, over = x2 - x1
      return ends([`${p.tier === 1 ? 'Go from P to Q' : 'Pick two places where the line goes through grid corners, and go from the left one to the right one'}: ${up ? `${count(Math.abs(up), 'square')} ${up > 0 ? 'up' : 'down'}` : 'no squares up'} and ${count(over, 'square')} right.`, ...(up < 0 ? [`Down counts as negative, so the rise is ${N(up)}.`] : []), `Slope is rise over run: ${gcd(up, over) === 1 && over > 1 ? m(N(f!)) : eq(`${N(up)}/${over}`, N(f!))}`], p)
    }
    if (kind === 'k') { const s = slopeOf(p), run = x2 - x1; return ends([`From one point to the other, the run is ${eq(less(x2, x1), N(run))}.`, `The slope is the rise for each 1 of run, so the rise is ${eq(by(s, run), N(y2 - y1))}.`, `Start from ${N(y1)}: ${eq(`${N(y1)} ${signOf(y2 - y1)} ${Math.abs(y2 - y1)}`, N(y2))}`], p) }
    if (!f) return ends([`Both points have an x of ${N(x1)}, so the line goes straight up and the run is 0.`, `Slope is rise over run. That would be ${N(y2 - y1)}/0, and you can’t divide by 0.`, `So the slope is ${UNDEFINED}.`], p)
    if (y1 === y2) return ends([`Both points have a y of ${N(y1)}, so the line is flat and the rise is 0.`, `Slope is rise over run: ${eq(`0/${br(less(x2, x1))}`, '0')}`], p)
    const top = y2 - y1, bottom = x2 - x1, raw = `${N(top)}/${neg(bottom)}`
    return ends([`The rise is the change in y: ${eq(less(y2, y1), N(top))}`, `The run is the change in x, in the same order: ${eq(less(x2, x1), N(bottom))}`, `Rise over run: ${gcd(top, bottom) === 1 && bottom > 1 ? m(N(f)) : eq(raw, N(f))}`], p)
  },
  slips(p) {
    if (str(p, 'kind') !== 'k') return []
    const s = slopeOf(p), [x1, y1, x2] = ['x1', 'y1', 'x2'].map((k) => n(p, k)), run = x2 - x1
    return [slip(run * Number(s.p) / Number(s.q), 'That’s the rise. Add it to the y you started from.'), slip(y1 - (run * n(p, 'p')) / n(p, 'q'), 'The rise goes the other way. Take the run in the same order as the rise.'), slip(fsub(frac(y1), fneg(fmul(flip(s), frac(run)))), 'That turns the slope upside down. It’s rise over run, so the rise is slope times run.')]
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => n(p, k)), up = y2 - y1, over = x2 - x1
    if (!over) return [mistake('0', 'A slope of 0 is a flat line. This one goes straight up, so its run is 0.'), mistake(N(up), 'The run is 0, and dividing by 0 doesn’t give a number.')]
    if (!up) return [mistake(UNDEFINED, 'That’s for a line that goes straight up. This one is flat: its rise is 0, and 0 can be divided.'), mistake('1', 'A slope of 1 goes up as fast as it goes across. This line is flat.')]
    const f = frac(up, over), out: Mistake[] = [mistake(N(flip(f)), 'That’s run over rise. Slope is rise over run: the change in y on top.'), mistake(N(fneg(f)), str(p, 'kind') === 'graph' ? 'The size is right. Going left to right, check whether the line goes up or down.' : 'The size is right, but the sign isn’t. Subtract the points in the same order, top and bottom.')]
    if (str(p, 'kind') === 'points') { if (x1 + x2) out.push(mistake(N(frac(y1 + y2, x1 + x2)), 'That adds the coordinates. Slope compares changes, so subtract.')); if (x1 + x2) out.push(mistake(N(frac(up, x1 + x2)), 'Check the subtraction on the bottom: taking away a negative is the same as adding.')) }
    return [...out, mistake(N(up), 'That’s the rise. Divide it by the run.')]
  },
}

// ---------- 8.05 Slope-intercept form ----------

/** Graphs a line can be taken for: the wrong tilt, the wrong start, or the slope upside down. */
const lookalikes = (r: R, p: number, q: number, b: number, one = {}) => r.shuffle([
  { graph: [-p, q, b], why: `This line ${p > 0 ? 'falls' : 'rises'} from left to right. A ${p > 0 ? 'positive' : 'negative'} slope ${p > 0 ? 'rises' : 'falls'}.` },
  { graph: [p, q, -b], why: `This line crosses the y-axis at ${N(-b)}, not ${N(b)}.` },
  { graph: [q * Math.sign(p), Math.abs(p), b], why: 'The start is right, but the slope is upside down: it’s rise over run.' },
  { graph: [-p, q, -b], why: 'Both the slope and the y-intercept have the wrong sign.' },
  { graph: q === 1 ? [b, 1, p] : [p, 1, b], why: q === 1 ? 'The slope and the y-intercept are swapped.' : `This line goes ${p > 0 ? 'up' : 'down'} ${count(Math.abs(p), 'square')} for each square across. The slope says for every ${q}.` },
]).map(({ graph: [s, t, c], why }) => { const g = s ? gcd(s, t) : 1, l = lineAt(s / g, t / g, c, one); return { graph: l && graphOf([l]), why } })
const S805: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'slope' || k === 'start' ? 'read' : k },
  gen(r, tier) {
    const id = 'ma.s8.05'
    if (tier === 1) {
      const kind = r.pick(['slope', 'start', 'make', 'mark']), a = signed(r, 2, 9), b = signed(r, 1, 9)
      if (kind === 'slope') return algebra(id, tier, { kind, a, b }, `What is the slope of the line ${m(yIs(a, b))}?`, N(a), 'slope', 'm')
      if (kind === 'start') return algebra(id, tier, { kind, a, b }, `At what point does the line ${m(yIs(a, b))} cross the y-axis?`, pt(0, b), 'pair', 'xy')
      if (kind === 'make') return algebra(id, tier, { kind, a, b }, `What line has a slope of ${N(a)} and a y-intercept of ${N(b)}? Write it in slope-intercept form.`, yIs(a, b), 'slope-int', 'xy')
      const [p, x, y, c] = until(() => { const p = signed(r, 1, 3), c = signed(r, 0, 4), x = signed(r, 1, 3), y = p * x + c; return Math.abs(y) <= 4 && y !== c ? [p, x, y, c] : null })
      return drawn(spot(id, tier, { kind, a: p, b: c, x }, `Mark the point on the line ${m(yIs(p, c))} where ${m(`x = ${N(x)}`)}.`, x, y), { ...PLANE, x: [-5, 5], y: [-5, 5] })
    }
    if ((tier === 2 && r.bool(0.55)) || (tier === 3 && r.bool(0.3))) {
      const [line, p, q, b] = until(() => { const [p, q] = tier === 3 ? steep(r) : r.bool(0.6) ? steep(r, true) : steep(r), b = r.int(-3, 3), l = lineAt(p, q, b); return l && b && (tier === 2 || q > 1) && crossings(p, q, b).some(([x]) => x === 0) ? [l, p, q, b] as const : null })
      return drawn(algebra(id, tier, { kind: 'graph', p, q, b }, 'What is the equation of this line, in slope-intercept form?', yIs(frac(p, q), b), 'slope-int', 'xy'), graphOf([line]))
    }
    if (tier === 2 || r.bool(0.5)) {
      const [a, b, c] = until(() => { const b = r.int(2, 6) * (tier === 3 ? -1 : 1), a = signed(r, 1, 9), k = signed(r, 1, 6), c = b * k; return gcd(gcd(a, b), c) === 1 && (tier === 2 ? r.bool(0.4) || a % b === 0 : a % b !== 0) ? [a, b, c] : null })
      return algebra(id, tier, { kind: 'rearrange', a, b, c }, `Write ${m(`${sum([[a, 'x'], [b, 'y']])} = ${N(c)}`)} in slope-intercept form.`, yIs(frac(-a, b), c / b), 'slope-int', 'xy')
    }
    const [p, q, b, right, wrong] = until(() => { const [p, q] = steep(r), b = signed(r, 1, 3), l = lineAt(p, q, b), wrong = l && three(graphOf([l]), lookalikes(r, p, q, b)); return l && wrong && Math.abs(p) !== b ? [p, q, b, l, wrong] as const : null })
    return pick(r, id, tier, { kind: 'pick', p, q, b }, `Which is the graph of ${m(yIs(frac(p, q), b))}?`, { graph: graphOf([right]), why: 'It crosses the y-axis in the right place and has the right slope.' }, wrong)
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'slope') return ends([`The form ${m('y = mx + b')} has the slope beside ${m('x')}.`, `Here that’s ${m(N(n(p, 'a')))}.`], p)
    if (kind === 'start') return ends([`On the y-axis, ${m('x')} is 0, so the ${m('x')} term is gone and ${N(n(p, 'b'))} is left.`, `The point is ${m(pt(0, n(p, 'b')))}.`], p)
    if (kind === 'make') return ends([`In ${m('y = mx + b')}, the slope goes beside ${m('x')} and the y-intercept goes at the end.`, `So it’s ${m(yIs(n(p, 'a'), n(p, 'b')))}.`], p)
    if (kind === 'mark') { const [a, b, x] = ['a', 'b', 'x'].map((k) => n(p, k)); return ends([`Put ${N(x)} in for ${m('x')}: ${eq(`${lots(a, x)}${b ? ` ${signOf(b)} ${Math.abs(b)}` : ''}`, N(a * x + b))}`, `Go to ${N(x)} across, then to a height of ${N(a * x + b)}.`], p) }
    if (kind === 'rearrange') {
      const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k))
      return ends([`${undoAdd(term(Math.abs(a), 'x'), a < 0)}: ${m(`${term(b, 'y')} = ${sum([[-a, 'x'], [c, '']])}`)}`, `Divide every term by ${N(b)}${b < 0 ? ', which changes every sign' : ''}: ${m(yIs(frac(-a, b), c / b))}`], p)
    }
    const s = slopeOf(p), b = n(p, 'b'), across = `The line crosses the y-axis at ${N(b)}, so ${m('b')} is ${N(b)}.`, up = `From there it goes ${count(Math.abs(n(p, 'p')), 'square')} ${n(p, 'p') > 0 ? 'up' : 'down'} for every ${n(p, 'q') === 1 ? 'square' : `${n(p, 'q')} squares`} across, so the slope is ${m(N(s))}.`
    if (kind === 'graph') return ends([across, up, `Put them in ${m('y = mx + b')}: ${m(yIs(s, b))}`], p)
    return ends([`The number at the end is where the line crosses the y-axis: ${N(b)}.`, `The slope is ${m(N(s))}: ${count(Math.abs(n(p, 'p')), 'square')} ${n(p, 'p') > 0 ? 'up' : 'down'} for every ${n(p, 'q') === 1 ? 'square' : `${n(p, 'q')} squares`} to the right.`, `That’s ${choice(p)}.`], p)
  },
  slips(p): Slip[] {
    if (p.answer.kind !== 'spot') return []
    const [a, b, x] = ['a', 'b', 'x'].map((k) => n(p, k)), y = a * x + b, up = (v: number, h: number, note: string): Slip => ({ ...slip(h, note), up: frac(v) })
    return [up(x, y, 'Those are swapped: the first number goes across, the second goes up.'), up(-a * x + b, x, 'Check the sign when you multiply by x.'), up(a * x, x, `That leaves out the ${N(b)} at the end.`), up(b, 0, 'That’s where the line crosses the y-axis. The question asks for another point on it.')]
  },
  mistakes(p) {
    const kind = str(p, 'kind')
    if (p.answer.kind !== 'math') return []
    if (kind === 'rearrange') { const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)); return [mistake(yIs(frac(a, b), c / b), `Check the sign of the slope: moving the ${m('x')} term to the other side changes it.`), mistake(yIs(-a, c / b), `Divide the ${m('x')} term by ${N(b)} too.`), mistake(yIs(frac(-a, b), c), `Divide the plain number by ${N(b)} too.`), mistake(yIs(frac(-a, b), -c / b), 'Check the sign of the plain number.')] }
    if (kind === 'graph') { const s = slopeOf(p), b = n(p, 'b'); return [mistake(yIs(fneg(s), b), 'The y-intercept is right. Going left to right, check whether the line goes up or down.'), mistake(yIs(flip(s), b), 'The y-intercept is right. The slope is upside down: it’s rise over run.'), mistake(yIs(b, s), 'Those are swapped. The slope goes beside x, and the y-intercept at the end.'), mistake(yIs(s, -b), 'The slope is right. Check the sign of the y-intercept.')] }
    const a = n(p, 'a'), b = n(p, 'b')
    if (kind === 'slope') return [mistake(N(b), 'That’s the y-intercept. The slope is the number beside x.'), mistake(N(-a), 'The sign goes with the number.')]
    if (kind === 'start') return [mistake(pt(b, 0), 'Those are swapped. On the y-axis, x is 0.'), mistake(pt(0, a), 'That’s the slope. The y-intercept is the number at the end.'), mistake(pt(a, b), 'The slope isn’t a coordinate. On the y-axis, x is 0.')]
    return [mistake(yIs(b, a), 'Those are swapped. The slope goes beside x, and the y-intercept at the end.')]
  },
}

// ---------- 8.06 Point-slope form ----------

/** "Taking away −5 is the same as adding 5, so y − (−5) is y + 5." */
const added = (v: string, c: number): string => `Taking away ${N(c)} is the same as adding ${-c}, so ${m(`${v} − (${N(c)})`)} is ${m(`${v} + ${-c}`)}.`
const S806: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'open' && p.tier === 3 ? 'through' : k },
  gen(r, tier) {
    const id = 'ma.s8.06', h = signed(r, 1, 7, tier === 1 ? 0.3 : 0.6), k = signed(r, 1, 9, tier === 1 ? 0.3 : 0.5)
    const across = (s: string) => m(s)
    if (tier === 1) {
      const a = signed(r, 2, 7, 0.35)
      if (r.bool(0.3)) return algebra(id, tier, { kind: 'read', p: a, q: 1, h, k }, `The form is ${across('y − k = m(x − h)')}. In ${across(pointSlope(frac(a), h, k))}, what is the point ${across('(h, k)')}?`, pt(h, k), 'pair', 'xy')
      return algebra(id, tier, { kind: 'make', p: a, q: 1, h, k }, `Write the line with slope ${N(a)} through ${m(pt(h, k))} in point-slope form.`, pointSlope(frac(a), h, k), 'point-slope', 'xy')
    }
    if (tier === 2) {
      const a = signed(r, 2, 6)
      if (r.bool(0.35)) { const [p, q] = until(() => { const s = steep(r); return s[1] > 1 ? s : null }); return algebra(id, tier, { kind: 'make', p, q, h, k }, `Write the line with slope ${m(N(frac(p, q)))} through ${m(pt(h, k))} in point-slope form.`, pointSlope(frac(p, q), h, k), 'point-slope', 'xy') }
      return algebra(id, tier, { kind: 'open', p: a, q: 1, h, k }, `Write ${m(pointSlope(frac(a), h, k))} in slope-intercept form.`, yIs(a, k - a * h), 'slope-int', 'xy')
    }
    const [p, q, x, y] = until(() => { const [p, q] = steep(r), x = q * signed(r, 1, 4), y = signed(r, 1, 9); return q > 1 ? [p, q, x, y] : null })
    if (r.bool(0.4)) { const t = r.pick([-2, -1, 1, 2]); return num(id, tier, { kind: 'at', p, q, h: x, k: y, x: x + q * t }, `A line with slope ${m(N(frac(p, q)))} goes through ${m(pt(x, y))}. What is y when ${m(`x = ${N(x + q * t)}`)}?`, y + p * t) }
    return algebra(id, tier, { kind: 'open', p, q, h: x, k: y }, `What line has slope ${m(N(frac(p, q)))} and goes through ${m(pt(x, y))}? Write it in slope-intercept form.`, yIs(frac(p, q), y - (p * x) / q), 'slope-int', 'xy')
  },
  steps(p) {
    const kind = str(p, 'kind'), s = slopeOf(p), h = n(p, 'h'), k = n(p, 'k'), form = pointSlope(s, h, k)
    if (kind === 'read') return ends([`Match the parts. ${h < 0 ? `${m(`x + ${-h}`)} is ${m(`x − (${N(h)})`)}, so h is ${N(h)}` : `${m(`x − ${h}`)} makes h ${h}`}, and ${k < 0 ? `${m(`y + ${-k}`)} is ${m(`y − (${N(k)})`)}, so k is ${N(k)}` : `${m(`y − ${k}`)} makes k ${k}`}.`, `The point is ${m(pt(h, k))}.`], p)
    const fill = `Put the point and the slope in ${m('y − k = m(x − h)')}`
    if (kind === 'make') return ends([`The point is ${m('(h, k)')}, so h is ${N(h)} and k is ${N(k)}.${k < 0 ? ` ${added('y', k)}` : ''}${h < 0 ? ` ${k < 0 ? `In the same way, ${added('x', h).split(', so ')[1]}` : added('x', h)}` : ''}`, `${fill}: ${m(form)}`], p)
    if (kind === 'at') { const x = n(p, 'x'), up = Number(fmul(s, frac(x - h)).p); return ends([`From ${N(h)} to ${N(x)}, x changes by ${eq(less(x, h), N(x - h))}.`, `y changes by the slope times that: ${eq(by(s, x - h), N(up))}`, `Start from ${N(k)}: ${eq(`${N(k)} ${signOf(up)} ${Math.abs(up)}`, N(k + up))}`], p) }
    const c = Number(fmul(s, frac(-h)).p)
    return ends([...(p.tier === 3 ? [`${fill}: ${m(form)}`] : []), `Multiply out the right side. For the plain number, ${eq(by(s, -h), ...(s.q > 1n ? [`${N(-h * n(p, 'p'))}/${s.q}`] : []), N(c))}.${s.p < 0n && h > 0 ? ' A negative times a negative is positive.' : ''} That gives ${m(`${sum([[1, 'y'], [-k, '']])} = ${rise(s, c)}`)}.`, `${undoAdd(-k, k > 0)}: ${m(yIs(s, k + c))}`], p)
  },
  slips(p) {
    if (str(p, 'kind') !== 'at') return []
    const [s, h, k, x] = [slopeOf(p), n(p, 'h'), n(p, 'k'), n(p, 'x')], up = (n(p, 'p') * (x - h)) / n(p, 'q')
    return [slip(up, 'That’s the change in y. Add it to the y you started from.'), slip(k - up, 'The change goes the other way. Check the sign of the slope and of the change in x.'), slip(fsub(fmul(s, frac(x)), frac(-k)), `That goes by all of ${N(x)}. Only the change in x counts, from ${N(h)} to ${N(x)}.`)]
  },
  mistakes(p) {
    const kind = str(p, 'kind'), s = slopeOf(p), h = n(p, 'h'), k = n(p, 'k')
    if (kind === 'read') return [mistake(pt(-h, -k), 'The form takes h and k away, so both signs are the other way around.'), mistake(pt(k, h), 'Those are swapped. h goes with x and comes first.'), mistake(pt(-h, k), 'Check the sign of h: the form takes it away.'), mistake(pt(h, -k), 'Check the sign of k: the form takes it away.')]
    if (kind === 'make') return [mistake(pointSlope(s, -h, -k), 'The form takes the coordinates away. Check both signs.'), mistake(pointSlope(s, k, h), 'The coordinates are swapped. The first number goes with x.'), mistake(pointSlope(s, -h, k), 'Check the sign beside x: the form takes h away.'), mistake(pointSlope(s, h, -k), 'Check the sign beside y: the form takes k away.')]
    if (kind === 'at') return []
    const c = fmul(s, frac(-h)), at = (v: Frac) => yIs(s, v)
    return [mistake(at(fsub(frac(k), frac(h))), 'The slope multiplies everything in the parentheses, the plain number too.'), mistake(at(fsub(c, frac(k))), `Check the last step: undo what’s beside ${m('y')} by doing the opposite.`), mistake(at(fsub(frac(k), c)), 'Check the sign where the slope multiplies the plain number.'), mistake(at(frac(k)), `The ${N(k)} is the height at ${m(`x = ${N(h)}`)}, not on the y-axis.`)]
  },
}

// ---------- 8.07 Standard form and intercepts ----------

const STANDARD = `standard form, ${m('Ax + By = C')}, with no fractions`
/** From y = (p/q)x + b to standard form, the first number positive. */
const toStandard = (p: number, q: number, b: number): string[] => [
  ...(q > 1 ? [`Multiply every term by ${q} to clear the fraction: ${m(`${q}y = ${rise(p, q * b)}`)}`] : []),
  `${q > 1 ? '' : 'There’s no fraction to clear here, so just put both letters on one side. '}${undoAdd(term(Math.abs(p), 'x'), p < 0)}: ${m(std(-p, q, q * b))}`,
  ...(p < 0 ? [] : [`Changing every sign is fine too, so the first number is positive: ${m(std(p, -q, -q * b))}`]),
]
const S807: Maker = {
  kindOf: (p) => str(p, 'kind'),
  gen(r, tier) {
    const id = 'ma.s8.07'
    if (tier < 3) {
      const [a, b, u, v] = until(() => { const u = signed(r, 1, 8, tier === 1 ? 0 : 0.5), v = signed(r, 1, 8, tier === 1 ? 0 : 0.5), g = gcd(u, v), s = u < 0 ? -1 : 1, a = (v * s) / g, b = (u * s) / g; return Math.abs(u) !== Math.abs(v) && Math.abs(a * u) <= 60 && (Math.abs(a) > 1 || Math.abs(b) > 1) ? [a, b, u, v] : null }), c = a * u
      const [x, y, z] = a < 0 && tier === 1 ? [-a, -b, -c] : [a, b, c]
      if (tier === 2 && r.bool(0.35)) return algebra(id, tier, { kind: 'slope', a: x, b: y, c: z, u, v }, `What is the slope of the line ${m(std(x, y, z))}?`, N(frac(-x, y)), 'slope', 'm')
      const on = r.pick(['x', 'y'])
      return algebra(id, tier, { kind: 'cross', on, a: x, b: y, c: z, u, v }, `At what point does the line ${m(std(x, y, z))} cross the ${on}-axis?`, on === 'x' ? pt(u, 0) : pt(0, v), 'pair', 'xy')
    }
    const kind = r.pick(['write', 'write', 'both', 'pick'])
    if (kind === 'write') { const [p, q, b] = until(() => { const [p, q] = steep(r), b = signed(r, 1, 7); return q > 1 ? [p, q, b] : null }); return algebra(id, tier, { kind, p, q, b }, `Write ${m(yIs(frac(p, q), b))} in ${STANDARD}.`, std(p < 0 ? -p : p, p < 0 ? q : -q, p < 0 ? q * b : -q * b), 'standard-line', 'xy') }
    if (kind === 'both') { const [u, v, a, b, c] = until(() => { const u = signed(r, 2, 8), v = signed(r, 2, 8), g = gcd(u, v), a = v / g, b = u / g, s = a < 0 ? -1 : 1; return Math.abs(u) !== Math.abs(v) ? [u, v, a * s, b * s, a * s * u] : null }); return algebra(id, tier, { kind, u, v, a, b, c }, `A line crosses the axes at ${m(pt(u, 0))} and ${m(pt(0, v))}. Write it in ${STANDARD}.`, std(a, b, c), 'standard-line', 'xy') }
    const [a, b, c, u, v, right, wrong] = until(() => {
      const u = signed(r, 1, 4), v = signed(r, 1, 4), g = gcd(u, v), s = v < 0 ? -1 : 1, [a, b] = [(v * s) / g, (u * s) / g], line = (x: number, y: number) => graphOf([{ a: [x, 0], b: [0, y] }])
      if (Math.abs(u) === Math.abs(v)) return null
      const wrong = three(line(u, v), r.shuffle([
        { graph: line(v, u), why: 'The two crossings are swapped. To cross the x-axis, y has to be 0.' }, { graph: line(-u, v), why: `Put ${m('y = 0')} in: this line crosses the x-axis on the wrong side.` },
        { graph: line(u, -v), why: `Put ${m('x = 0')} in: this line crosses the y-axis on the wrong side.` }, { graph: line(-u, -v), why: 'Both crossings have the wrong sign.' },
      ]))
      return wrong && [a, b, a * u, u, v, line(u, v), wrong] as const
    })
    return pick(r, id, tier, { kind, a, b, c, u, v }, `Which is the graph of ${m(std(a, b, c))}?`, { graph: right, why: 'It crosses both axes in the right places.' }, wrong)
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'write') return ends(toStandard(n(p, 'p'), n(p, 'q'), n(p, 'b')), p)
    const [a, b, c, u, v] = ['a', 'b', 'c', 'u', 'v'].map((k) => n(p, k))
    if (kind === 'both') return ends([`The slope is rise over run, from one crossing to the other: ${eq(`${br(less(v, 0))}/${br(less(0, u))}`, N(frac(-v, u)))}`, `With the y-intercept, that’s ${m(yIs(frac(-v, u), v))}.`, ...toStandard(Number(frac(-v, u).p), Number(frac(-v, u).q), v)], p)
    if (kind === 'slope') return ends([`Get ${m('y')} alone. ${undoAdd(term(Math.abs(a), 'x'), a < 0)}: ${m(`${term(b, 'y')} = ${sum([[-a, 'x'], [c, '']])}`)}`, `Divide every term by ${N(b)}. The number beside ${m('x')} is then the slope: ${gcd(a, b) === 1 && b > 1 ? m(N(frac(-a, b))) : eq(`${N(-a)}/${neg(b)}`, N(frac(-a, b)))}`], p)
    const solve = (on: string) => (on === 'x' ? `On the x-axis, ${m('y')} is 0. That leaves ${m(`${term(a, 'x')} = ${N(c)}`)}${a === 1 ? '' : `, so ${m('x')} is ${N(u)}`}.` : `On the y-axis, ${m('x')} is 0. That leaves ${m(`${term(b, 'y')} = ${N(c)}`)}${b === 1 ? '' : `, so ${m('y')} is ${N(v)}`}.`)
    if (kind === 'cross') { const on = str(p, 'on'); const [zero, left] = solve(on).split('. That'); return ends([`${zero}. Put 0 in for it.`, `That${left}`, `The point is ${m(on === 'x' ? pt(u, 0) : pt(0, v))}.`], p) }
    return ends([solve('x').replaceAll('`', ''), solve('y').replaceAll('`', ''), `The line through those two places is ${choice(p)}.`], p)
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const kind = str(p, 'kind')
    if (kind === 'write') { const p0 = n(p, 'p'), q = n(p, 'q'), b = n(p, 'b'); return [mistake(std(p0, q, q * b), `Check the sign of the ${m('x')} term: moving it to the other side changes it.`), mistake(std(-p0, q, b), `Every term gets multiplied by ${q}, the plain number too.`), mistake(std(-p0, q, -q * b), 'Check the sign of the plain number.')] }
    const [a, b, c, u, v] = ['a', 'b', 'c', 'u', 'v'].map((k) => n(p, k))
    if (kind === 'both') return [mistake(std(b, a, c), 'The numbers beside x and y are swapped. Put a crossing in to check.'), mistake(std(a, -b, c), 'Check one of the crossings in your equation: one sign is off.'), mistake(std(u, v, u * v), 'The crossings aren’t the numbers beside x and y. Put one in to check.')]
    if (kind === 'slope') return [mistake(N(frac(a, b)), `Check the sign: moving the ${m('x')} term to the other side changes it.`), mistake(N(frac(-b, a)), 'That’s upside down. The number beside x goes on top.'), mistake(N(a), `The slope is the number beside x once ${m('y')} is alone.`)]
    const x = str(p, 'on') === 'x'
    return [mistake(x ? pt(0, u) : pt(v, 0), `The size is right. On the ${x ? 'x' : 'y'}-axis, it’s ${x ? 'y' : 'x'} that is 0.`), mistake(x ? pt(0, v) : pt(u, 0), `That’s where it crosses the other axis. On the ${x ? 'x' : 'y'}-axis, ${x ? 'y' : 'x'} is 0.`), mistake(x ? pt(-u, 0) : pt(0, -v), 'The size is right, but the sign isn’t.'), mistake(x ? pt(c, 0) : pt(0, c), `Divide ${N(c)} by the number beside the letter.`)]
  },
}

// ---------- 8.08 The line through two points ----------

const S808: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'line' && !n(p, 'x1') ? 'start known' : k === 'line' && n(p, 'q') > 1 ? 'fraction' : k },
  gen(r, tier) {
    const id = 'ma.s8.08', ask = (P: readonly number[], Q: readonly number[]) => `What line goes through ${m(pt(...P))} and ${m(pt(...Q))}? Write it in slope-intercept form.`
    if (tier === 3 && r.bool(0.3)) {
      const up = r.bool(), [a, b, c] = until(() => { const v = [signed(r, 1, 9), signed(r, 1, 9), signed(r, 1, 9)]; return v[1] !== v[2] ? v : null }), [P, Q] = up ? [[a, b], [a, c]] : [[b, a], [c, a]]
      return algebra(id, tier, { kind: 'flat', x1: P[0], y1: P[1], x2: Q[0], y2: Q[1] }, `What is the equation of the line through ${m(pt(...P))} and ${m(pt(...Q))}?`, `${up ? 'x' : 'y'} = ${N(a)}`, 'line', 'xy')
    }
    const [p, q, x1, y1, x2, y2] = until(() => {
      const [p, q] = tier === 3 ? steep(r) : [signed(r, 1, 6), 1], b = signed(r, 1, 9), u = tier === 1 ? 0 : q * signed(r, 1, 3), w = u + q * r.int(1, 3) * (r.bool(0.7) ? 1 : -1)
      return (tier < 3 || q > 1) && w !== 0 && Math.abs((p * w) / q + b) <= 20 && Math.abs((p * u) / q + b) <= 20 ? [p, q, u, (p * u) / q + b, w, (p * w) / q + b] : null
    })
    return algebra(id, tier, { kind: 'line', p, q, x1, y1, x2, y2 }, ask([x1, y1], [x2, y2]), yIs(frac(p, q), y1 - (p * x1) / q), 'slope-int', 'xy')
  },
  steps(p) {
    const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => n(p, k))
    if (str(p, 'kind') === 'flat') return x1 === x2 ? ends([`Both points have the same x, ${N(x1)}, so the line goes straight up and down.`, `Every point on it has that x, whatever its y: ${m(`x = ${N(x1)}`)}`], p) : ends([`Both points have the same y, ${N(y1)}, so the line is flat.`, `Every point on it has that y, whatever its x: ${m(`y = ${N(y1)}`)}`], p)
    const s = slopeOf(p), b = Number(fsub(frac(y1), fmul(s, frac(x1))).p), top = y2 - y1, bottom = x2 - x1
    const slope = [`The change in y: ${eq(less(y2, y1), N(top))}`, `The change in x, in the same order: ${eq(less(x2, x1), N(bottom))}`, `The slope is the change in y over the change in x: ${gcd(top, bottom) === 1 && bottom > 1 ? m(N(s)) : eq(`${N(top)}/${neg(bottom)}`, N(s))}`]
    if (x1 === 0) return ends([...slope, `${m(pt(x1, y1))} is on the y-axis, so ${m('b')} is ${N(y1)}.`, `Put both in ${m('y = mx + b')}: ${m(yIs(s, y1))}`], p)
    const up = Number(fmul(s, frac(x1)).p)
    return ends([...slope, `Put ${m(pt(x1, y1))} in ${m('y = mx + b')}: ${m(`${N(y1)} = ${by(s, x1)} + b`)}`, `That’s ${m(`${N(y1)} = ${N(up)} + b`)}. ${undoAdd(up, up < 0)}: ${m(`b = ${N(b)}`)}`, `The line is ${m(yIs(s, b))}.`], p)
  },
  mistakes(p) {
    const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => n(p, k))
    if (str(p, 'kind') === 'flat') return x1 === x2 ? [mistake(`y = ${N(x1)}`, 'That’s a flat line. Here it’s x that stays the same.')] : [mistake(`x = ${N(y1)}`, 'That line goes straight up and down. Here it’s y that stays the same.')]
    const s = slopeOf(p), at = (t: Frac) => fsub(frac(y1), fmul(t, frac(x1)))
    return [mistake(yIs(flip(s), at(flip(s))), 'The slope is upside down. It’s rise over run: the change in y on top.'), mistake(yIs(fneg(s), at(fneg(s))), 'Check the sign of the slope: subtract the points in the same order, top and bottom.'), mistake(yIs(s, y1), `The slope is right. ${N(y1)} is the height at ${m(`x = ${N(x1)}`)}, not at 0.`), mistake(yIs(s, y2), `The slope is right. ${N(y2)} is the height at ${m(`x = ${N(x2)}`)}, not at 0.`), mistake(yIs(s, fsub(frac(-y1), fmul(s, frac(-x1)))), 'The slope is right. Check the sign of the y-intercept.')]
  },
}

// ---------- 8.09 Parallel and perpendicular lines ----------

const S809: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return p.params.std ? 'standard' : k },
  gen(r, tier) {
    const id = 'ma.s8.09'
    if (tier === 1) {
      const [p, q] = steep(r), b = signed(r, 1, 9)
      if (r.bool(0.4)) {
        const c = signed(r, 1, 9), way = r.pick(['parallel', 'perpendicular']), yes = r.bool(), of = way === 'parallel' ? frac(p, q) : frac(-q, p), off = r.pick([fneg(of), flip(of)])
        const other = yes ? of : off
        return yesNo(id, tier, { kind: 'yes', way, p, q, sp: Number(other.p), sq: Number(other.q), b, c }, `Are the lines ${m(yIs(frac(p, q), b))} and ${m(yIs(other, b === c ? c + 1 || 2 : c))} ${way}?`, way === 'parallel' ? other.p === BigInt(p) && other.q === BigInt(q) : other.p * BigInt(p) === -other.q * BigInt(q))
      }
      const way = r.bool(0.35) ? 'parallel' : 'perpendicular'
      return algebra(id, tier, { kind: 'slope', way, p, q, b }, `What is the slope of a line ${way} to ${m(yIs(frac(p, q), b))}?`, N(way === 'parallel' ? frac(p, q) : frac(-q, p)), 'slope', 'm')
    }
    const [way, p, q, b, h, k] = until(() => {
      const way = tier === 2 ? r.pick(['parallel', 'parallel', 'perpendicular']) : r.pick(['parallel', 'perpendicular', 'perpendicular']), [p, q] = tier === 2 && way === 'parallel' ? [signed(r, 1, 6), 1] : steep(r)
      const s = way === 'parallel' ? frac(p, q) : frac(-q, p), h = Number(s.q) * signed(r, 1, 4), k = signed(r, 1, 9), b = signed(r, 1, 7), at = fsub(frac(k), fmul(s, frac(h)))
      return Math.abs(h) <= 9 && isWhole(at) && (way === 'perpendicular' || Number(at.p) !== b) ? [way, p, q, b, h, k] as const : null
    })
    const s = way === 'parallel' ? frac(p, q) : frac(-q, p), given = tier === 2 ? yIs(frac(p, q), b) : `${sum([[-p * Math.sign(-p || 1), 'x'], [q * Math.sign(-p || 1), 'y']])} = ${N(q * b * Math.sign(-p || 1))}`
    return algebra(id, tier, { kind: 'line', way, p, q, b, h, k, std: tier === 3 }, `Write the line through ${m(pt(h, k))} ${way} to ${m(given)}, in slope-intercept form.`, yIs(s, fsub(frac(k), fmul(s, frac(h)))), 'slope-int', 'xy')
  },
  steps(p) {
    const kind = str(p, 'kind'), way = str(p, 'way'), f = slopeOf(p), s = way === 'parallel' ? f : fneg(flip(f)), rule = way === 'parallel' ? 'Parallel lines have the same slope' : 'For perpendicular lines, turn the slope upside down and change its sign'
    const its = f.q === 1n && (f.p === 1n || f.p === -1n) ? `${m(term(f, 'x'))} on its own means ${N(f)}x, so the slope of the given line is ${m(N(f))}.` : `The slope of the given line is ${m(N(f))}.`
    /** Upside down first, then the sign. */
    const turned = way === 'parallel' ? [`${rule}: ${m(N(s))}`] : [`${rule}. Upside down, ${m(N(f))} is ${m(N(flip(f)))}. With its sign changed, that’s ${m(N(s))}.`]
    if (kind === 'yes') { const o = frac(n(p, 'sp'), n(p, 'sq')), yes = p.answer.kind === 'yesno' && p.answer.value; return ends([`${rule}.`, `The slopes here are ${m(N(f))} and ${m(N(o))}.`, `${way === 'parallel' ? 'They would have to be the same' : `The second would have to be ${m(N(s))}`}, so the answer is ${yes ? 'yes' : 'no'}.`], p) }
    if (kind === 'slope') return ends([its, ...(way === 'parallel' ? turned : [`${rule}. Upside down, ${m(N(f))} is ${m(N(flip(f)))}.`, `Change its sign: ${m(N(s))}`])], p)
    const h = n(p, 'h'), k = n(p, 'k'), b = fsub(frac(k), fmul(s, frac(h))), up = Number(fmul(s, frac(h)).p)
    // The given line, as it's written in standard form.
    const [A, B, C] = [-n(p, 'p'), n(p, 'q'), n(p, 'q') * n(p, 'b')].map((v) => v * Math.sign(-n(p, 'p')))
    const given = p.params.std ? [`Get y alone in the given line. ${undoAdd(term(Math.abs(A), 'x'), A < 0)}: ${m(`${term(B, 'y')} = ${sum([[-A, 'x'], [C, '']])}`)}`, ...(B === 1 ? [`Its slope is ${m(N(f))}.`] : [`Divide every term by ${N(B)}${B < 0 ? ', which changes every sign' : ''}: ${m(yIs(f, n(p, 'b')))}. Its slope is ${m(N(f))}.`])] : [its]
    return ends([...given, ...turned, `Put ${m(pt(h, k))} in ${m('y = mx + b')}: ${m(`${N(k)} = ${by(s, h)} + b`)}`, `That’s ${m(`${N(k)} = ${N(up)} + b`)}. ${undoAdd(up, up < 0)}: ${m(`b = ${N(b)}`)}`, `The line is ${m(yIs(s, b))}.`], p)
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const kind = str(p, 'kind'), way = str(p, 'way'), f = slopeOf(p), s = way === 'parallel' ? f : fneg(flip(f))
    const wrong: [Frac, string][] = way === 'parallel' ? [[fneg(flip(f)), 'That’s the slope of a perpendicular line. A parallel one has the same slope.'], [fneg(f), 'A parallel line has the same slope, sign included.']]
      : [[flip(f), 'Upside down is right. The sign has to change too.'], [fneg(f), 'The sign change is right. The slope has to be turned upside down too.'], [f, 'That’s the slope of a parallel line. For a perpendicular one, turn it upside down and change its sign.']]
    if (kind === 'slope') return wrong.map(([v, note]) => mistake(N(v), note))
    const h = n(p, 'h'), k = n(p, 'k'), b = fsub(frac(k), fmul(s, frac(h)))
    return [...wrong.map(([v, note]) => mistake(yIs(v, fsub(frac(k), fmul(v, frac(h)))), note)), mistake(yIs(s, k), `The slope is right. ${N(k)} is the height at ${m(`x = ${N(h)}`)}, not at 0.`), mistake(yIs(s, n(p, 'b')), 'The slope is right. The y-intercept has to change, so the line goes through the point.'), mistake(yIs(s, fneg(b)), 'The slope is right. Check the sign of the y-intercept.')]
  },
}

// ---------- 8.10 Linear or not, from a table ----------

const table = (xs: readonly number[], ys: readonly (number | null)[]): Table => ({ kind: 'table', rows: [{ name: 'x', cells: xs.map(N) }, { name: 'y', cells: ys.map((y) => (y === null ? '?' : N(y))) }] })
const pack = (x: unknown): string => JSON.stringify(x)
const S810: Maker = {
  kindOf: (p) => str(p, 'kind'),
  gen(r, tier) {
    const id = 'ma.s8.10', even = () => { const at = r.int(-3, 4), by = tier === 1 ? r.pick([1, 1, 2]) : r.int(1, 3); return Array.from({ length: 4 }, (_, i) => at + i * by) }
    const uneven = () => { const at = r.int(-4, 3), gaps = until(() => { const g = [r.int(1, 4), r.int(1, 4), r.int(1, 4)]; return new Set(g).size > 1 ? g : null }); return gaps.reduce<number[]>((xs, g) => [...xs, xs.at(-1)! + g], [at]) }
    if (tier === 1 || (tier === 3 && r.bool(0.4))) {
      const yes = r.bool()
      const [xs, ys] = until(() => {
        const xs = tier === 1 ? even() : uneven(), a = signed(r, 2, 7, 0.35), b = signed(r, 0, 12)
        if (yes) return [xs, xs.map((x) => a * x + b)]
        // Not linear: doubling, squares, one step off, or (at the top tier) y in even steps while x isn't.
        const kind = r.pick(tier === 1 ? ['double', 'square', 'off'] : ['steps', 'steps', 'off']), s = r.int(1, 4)
        const ys = kind === 'double' ? xs.map((_, i) => s * 2 ** i) : kind === 'square' ? xs.map((_, i) => (i + s) ** 2) : kind === 'steps' ? xs.map((_, i) => a * i + b) : xs.map((x, i) => a * x + b + (i > 1 ? r.pick([1, 2]) : 0))
        return [xs, ys]
      })
      return drawn(yesNo(id, tier, { kind: 'yes', xs: pack(xs), ys: pack(ys) }, 'Do the points in this table lie on one straight line?', yes), table(xs, ys))
    }
    const xs = tier === 2 ? (r.bool(0.4) ? even() : uneven()) : uneven(), [p, q, b] = until(() => { const [p, q] = tier === 3 && r.bool(0.5) ? steep(r) : [signed(r, 2, 8, 0.35), 1], b = signed(r, 1, 12); return xs.every((x) => (p * x) % q === 0) ? [p, q, b] : tier === 3 ? null : [p, 1, b] }), ys = xs.map((x) => (p * x) / q + b)
    if (tier === 3) { const zero = xs.indexOf(0); return zero >= 0 ? this.gen(r, tier) : drawn(algebra(id, tier, { kind: 'rule', xs: pack(xs), ys: pack(ys), p, q, b }, 'This table is linear. What is its equation, in slope-intercept form?', yIs(frac(p, q), b), 'slope-int', 'xy'), table(xs, ys)) }
    const i = r.int(1, 3)
    return drawn(num(id, tier, { kind: 'gap', xs: pack(xs), ys: pack(ys), i, p }, 'This table is linear. What number goes in place of the question mark?', ys[i]), table(xs, ys.map((y, j) => (j === i ? null : y))))
  },
  steps(p) {
    const kind = str(p, 'kind'), xs = JSON.parse(str(p, 'xs')) as number[], ys = JSON.parse(str(p, 'ys')) as number[]
    const rate = (i: number, j = i + 1) => `${N(ys[j] - ys[i])}/${N(xs[j] - xs[i])}`
    if (kind === 'yes') {
      const rates = [0, 1, 2].map((i) => frac(ys[i + 1] - ys[i], xs[i + 1] - xs[i])), yes = p.answer.kind === 'yesno' && p.answer.value
      const steps = (vs: readonly number[]) => [0, 1, 2].map((i) => N(vs[i + 1] - vs[i]))
      return ends([`From one column to the next, x changes by ${words(steps(xs))}, and y changes by ${words(steps(ys))}.`, `Divide each change in y by the change in x beside it: ${[0, 1, 2].map((i) => (xs[i + 1] - xs[i] === 1 ? N(ys[i + 1] - ys[i]) : rate(i))).map((t) => m(t)).join(', ')}.`, yes ? `They all come to ${m(N(rates[0]))}, so the slope never changes: yes.` : 'They aren’t all the same, so the slope changes and it isn’t a line: no.'], p)
    }
    if (kind === 'gap') {
      const i = n(p, 'i'), a = n(p, 'p'), [u, v] = [0, 1, 2, 3].filter((k) => k !== i).slice(0, 2), from = i - 1
      return ends([`Two full columns give the slope: ${xs[v] - xs[u] === 1 ? m(N(a)) : eq(rate(u, v), N(a))}`, `From ${N(xs[from])} to ${N(xs[i])}, x goes up by ${xs[i] - xs[from]}, so y changes by ${eq(`${N(a)}(${xs[i] - xs[from]})`, N(ys[i] - ys[from]))}.`, `${eq(`${N(ys[from])} ${signOf(ys[i] - ys[from])} ${Math.abs(ys[i] - ys[from])}`, N(ys[i]))}`], p)
    }
    const s = slopeOf(p), b = n(p, 'b'), up = Number(fmul(s, frac(xs[0])).p)
    return ends([`The slope is a change in y over the change in x: ${xs[1] - xs[0] === 1 || gcd(ys[1] - ys[0], xs[1] - xs[0]) === 1 ? m(N(s)) : eq(rate(0), N(s))}`, `The first column is the point ${m(pt(xs[0], ys[0]))}. Put it in ${m('y = mx + b')}: ${m(`${N(ys[0])} = ${by(s, xs[0])} + b`)}, so ${m(`${N(ys[0])} = ${N(up)} + b`)} and ${m(`b = ${N(b)}`)}.`, `The equation is ${m(yIs(s, b))}.`], p)
  },
  slips(p) {
    if (str(p, 'kind') !== 'gap') return []
    const ys = JSON.parse(str(p, 'ys')) as number[], i = n(p, 'i'), a = n(p, 'p')
    return [slip(ys[i - 1] + a, 'That’s the change for one step of x. Check how far x goes here.'), slip(i < 3 ? frac(ys[i - 1] + ys[i + 1], 2) : 2 * ys[2] - ys[1], 'That goes by the y row alone. The steps in x aren’t all the same size.'), slip(ys[i - 1] - (ys[i] - ys[i - 1]), 'The change goes the other way.')]
  },
  mistakes(p) {
    if (str(p, 'kind') !== 'rule') return []
    const xs = JSON.parse(str(p, 'xs')) as number[], ys = JSON.parse(str(p, 'ys')) as number[], s = slopeOf(p), b = n(p, 'b'), step = ys[1] - ys[0]
    return [mistake(yIs(s, ys[0]), `The slope is right. ${N(ys[0])} goes with ${m(`x = ${N(xs[0])}`)}, and the y-intercept is where x is 0.`), mistake(yIs(step, fsub(frac(ys[0]), frac(step * xs[0]))), 'That’s the change in y alone. Divide it by the change in x.'), mistake(yIs(flip(s), b), 'The slope is upside down: it’s the change in y over the change in x.'), mistake(yIs(s, -b), 'The slope is right. Check the sign of the y-intercept.')]
  },
}

// ---------- 8.12 Two-variable inequalities ----------

type Op = '<' | '>' | '≤' | '≥'
const TURN: Record<Op, Op> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }
const holds = (l: number, o: Op, g: number) => (o === '<' ? l < g : o === '>' ? l > g : o === '≤' ? l <= g : l >= g)
const half = (p: number, q: number, b: number, o: Op) => { const l = lineAt(p, q, b, o === '<' || o === '>' ? { dash: true } : {}); return l && graphOf([l], { shade: [[0, o === '>' || o === '≥' ? 'above' : 'below']] }) }
const S812: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'solve' && n(p, 'b') < 0 ? 'turned' : k },
  gen(r, tier) {
    const id = 'ma.s8.12', o = r.pick(['<', '>', '≤', '≥'] as const)
    if (tier === 1) {
      const [a, b, x, y] = until(() => { const a = signed(r, 1, 4), b = signed(r, 1, 6), x = signed(r, 0, 4), y = r.bool(0.3) ? a * x + b : a * x + b + signed(r, 1, 4); return Math.abs(y) <= 12 ? [a, b, x, y] : null })
      return yesNo(id, tier, { kind: 'yes', a, b, o, x, y }, `Is ${m(pt(x, y))} a solution of ${m(`y ${o} ${rise(a, b)}`)}?`, holds(y, o, a * x + b))
    }
    if (tier === 2 && r.bool(0.55)) {
      const [p, q, b, g] = until(() => { const [p, q] = r.bool(0.6) ? steep(r, true) : steep(r), b = signed(r, 0, 3), g = half(p, q, b, o); return g && crossings(p, q, b).some(([x]) => x === 0) ? [p, q, b, g] as const : null })
      return drawn(algebra(id, tier, { kind: 'graph', p, q, b, o }, 'What inequality does this graph show? Write it with y alone on the left.', `y ${o} ${rise(frac(p, q), b)}`, 'region', 'xy'), g)
    }
    if (tier === 2 || r.bool(0.4)) {
      const [a, b, c] = until(() => { const b = tier === 2 ? r.pick([-1, 1, 1]) * r.int(1, 6) : -r.int(2, 6), a = signed(r, 1, 9), c = b * signed(r, 1, 6); return (b < 0 || Math.abs(a) > 1) && (b !== 1) && gcd(gcd(a, b), c) === 1 && (tier === 2 ? a % b === 0 || r.bool(0.4) : a % b !== 0) ? [a, b, c] : null })
      return algebra(id, tier, { kind: 'solve', a, b, c, o }, `Solve ${m(`${sum([[a, 'x'], [b, 'y']])} ${o} ${N(c)}`)} for y.`, `y ${b < 0 ? TURN[o] : o} ${rise(frac(-a, b), c / b)}`, 'region-y', 'xy')
    }
    const [p, q, b, right, wrong] = until(() => {
      const [p, q] = steep(r), b = signed(r, 1, 3), right = half(p, q, b, o), strict: Record<Op, Op> = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }
      const wrong = right && three(right, r.shuffle([
        { graph: half(p, q, b, TURN[o]), why: `The wrong side is shaded. y is ${o === '<' || o === '≤' ? 'less' : 'greater'} than the line, so shade ${o === '<' || o === '≤' ? 'below' : 'above'} it.` },
        { graph: half(p, q, b, strict[o]), why: o === '<' || o === '>' ? 'The line itself doesn’t count, so it should be dashed.' : 'The line itself counts, so it should be solid.' },
        { graph: half(-p, q, b, o), why: 'The slope has the wrong sign.' }, { graph: half(p, q, b, TURN[strict[o]]), why: 'The wrong side is shaded, and the line is the wrong kind.' },
      ]))
      return right && wrong && [p, q, b, right, wrong] as const
    })
    return pick(r, id, tier, { kind: 'pick', p, q, b, o }, `Which is the graph of ${m(`y ${o} ${rise(frac(p, q), b)}`)}?`, { graph: right, why: 'The line, its kind and the shaded side are all right.' }, wrong)
  },
  steps(p) {
    const kind = str(p, 'kind'), o = str(p, 'o') as Op, below = o === '<' || o === '≤', strict = o === '<' || o === '>'
    if (kind === 'yes') { const [a, b, x, y] = ['a', 'b', 'x', 'y'].map((k) => n(p, k)), v = a * x + b, yes = holds(y, o, v), than = { '<': 'less than', '>': 'greater than', '≤': 'less than or equal to', '≥': 'greater than or equal to' }[o]; return ends([`Put ${N(x)} in for x: ${eq(`${lots(a, x)} ${signOf(b)} ${Math.abs(b)}`, N(v))}`, `Is ${N(y)} ${than} ${N(v)}? ${yes ? 'Yes' : 'No'}, so the answer is ${yes ? 'yes' : 'no'}.`], p) }
    if (kind === 'solve') { const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), t = b < 0 ? TURN[o] : o; return ends([`${undoAdd(term(Math.abs(a), 'x'), a < 0)}: ${m(`${term(b, 'y')} ${o} ${sum([[-a, 'x'], [c, '']])}`)}`, `Divide every term by ${N(b)}.${b < 0 ? ` That’s a negative, so ${o} turns into ${t}.` : ''} That leaves y alone: ${m(`y ${t} ${rise(frac(-a, b), c / b)}`)}`], p) }
    const s = slopeOf(p), b = n(p, 'b'), line = yIs(s, b), kindOf = strict ? 'dashed, so its own points don’t count' : 'solid, so its own points count too'
    if (kind === 'graph') return ends([`The edge crosses the y-axis at ${N(b)} and has a slope of ${m(N(s))}, so it’s the line ${m(line)}.`, `It’s ${kindOf}, and the shading is ${below ? 'below' : 'above'} it, where y is ${below ? 'less' : 'greater'}.`, `So it’s ${m(`y ${o} ${rise(s, b)}`)}.`], p)
    return ends([`The edge is the line ${m(line)}: it crosses the y-axis at ${N(b)}, with a slope of ${m(N(s))}.`, `The sign is ${o}, so the edge is ${strict ? 'dashed' : 'solid'} and the shading goes ${below ? 'below' : 'above'} it.`, `That’s ${choice(p)}.`], p)
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const o = str(p, 'o') as Op, strict: Record<Op, Op> = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }
    if (str(p, 'kind') === 'solve') {
      const [a, b, c] = ['a', 'b', 'c'].map((k) => n(p, k)), t = b < 0 ? TURN[o] : o, rest = rise(frac(-a, b), c / b)
      return [mistake(`y ${TURN[t]} ${rest}`, b < 0 ? 'The line is right. Dividing by a negative turns the sign around.' : 'The line is right, but the sign only turns around when both sides are divided by a negative.'), mistake(`y ${t} ${rise(frac(a, b), c / b)}`, 'Check the sign of the slope: moving the x term to the other side changes it.'), mistake(`y ${t} ${rise(frac(-a, b), -c / b)}`, 'Check the sign of the plain number.'), mistake(`y ${t} ${rise(-a, c / b)}`, `Divide the x term by ${N(b)} too.`)]
    }
    const s = slopeOf(p), b = n(p, 'b'), rest = rise(s, b)
    return [mistake(`y ${TURN[o]} ${rest}`, 'The line is right. Check which side is shaded: above it, y is greater.'), mistake(`y ${strict[o]} ${rest}`, 'Nearly. A dashed line doesn’t count its own points (< or >), and a solid one does (≤ or ≥).'), mistake(`y ${TURN[strict[o]]} ${rest}`, 'The line is right. Check which side is shaded, and whether the line is dashed.'), mistake(`y ${o} ${rise(fneg(s), b)}`, 'Check the slope: going left to right, see whether the line goes up or down.'), mistake(`y ${o} ${rise(flip(s), b)}`, 'The slope is upside down: it’s rise over run.')]
  },
}

export const LINE_MAKERS: Readonly<Record<string, Maker>> = { 'ma.s8.04': S804, 'ma.s8.05': S805, 'ma.s8.06': S806, 'ma.s8.07': S807, 'ma.s8.08': S808, 'ma.s8.09': S809, 'ma.s8.10': S810, 'ma.s8.12': S812 }
