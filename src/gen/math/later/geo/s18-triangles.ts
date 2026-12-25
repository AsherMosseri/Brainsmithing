// Strand 18, second part: triangles that match. Congruence, isosceles
// triangles, similar ones and the lengths in them, a line across a triangle,
// and a triangle's four centers.

import {
  apex, apexBy, choice, deg, figure, frac, gcd, m, midOf, N, PAIRS, placed, polar, pt, over, showFrac, signed, skill, solveLine, str, sum, trio, until,
  type Ask, type Figure, type FigureAngle, type FigureSide, type FullMaker, type Option, type Problem, type R, type Vals, type Way, type Wrong,
} from './kit.ts'

/** "a" or "an", as the number is said. */
const an = (n: number): string => (/^(8|11$|18$)/.test(String(n)) ? 'an' : 'a')
const names = (p: Problem): string => str(p, 'names')
type XY = [number, number]

// ---------- 18.05 Which congruence rule ----------

type Rule = 'SSS' | 'SAS' | 'ASA' | 'AAS' | 'HL'
const NONE = 'Not enough is marked'
/** Three corners of a triangle with no two angles or sides alike. A tall one has its narrowest angle on top, which leaves room for labels. */
const scalene = (r: R, tall = false, base = 10): { pts: [XY, XY, XY]; angles: [number, number, number] } => {
  const [a, b] = until(() => { const a = r.int(42, 82), b = r.int(42, 82), c = 180 - a - b; return c >= 42 && (!tall || c < Math.min(a, b)) && Math.min(Math.abs(a - b), Math.abs(b - c), Math.abs(a - c)) >= 9 ? [a, b] : null })
  return { pts: [[0, 0], [base, 0], apexBy(base, a, b)], angles: [a, b, 180 - a - b] }
}
/** Two copies of a triangle side by side, the second maybe turned over. */
function sideBySide(one: string, two: string, pts: readonly XY[], flip: boolean, gap = 3): Record<string, [number, number]> {
  const wide = Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0])), x0 = Math.min(...pts.map((p) => p[0]))
  const at = placed(Object.fromEntries([...one].map((n, i) => [n, pts[i]]))), other = placed(Object.fromEntries([...two].map((n, i) => [n, [(flip ? wide + 2 * x0 - pts[i][0] : pts[i][0]) + wide + gap, pts[i][1]] as XY])))
  return { ...at, ...other }
}
const SIDES = [[0, 1], [1, 2], [2, 0]] as const
const sideOf = (t: string, i: number): string => t[SIDES[i][0]] + t[SIDES[i][1]]
const angleOf = (t: string, i: number): string => t[(i + 2) % 3] + t[i] + t[(i + 1) % 3]
/** Side i joins corners i and i + 1, so it's across from corner i + 2. */
const across = (side: number): number => (side + 2) % 3
/** Which sides and which angles are marked for a rule, wherever in the triangle it starts. */
function marksFor(rule: Rule | 'SSA' | 'AAA', k: number): { s: number[]; a: number[] } {
  switch (rule) {
    case 'SSS': return { s: [0, 1, 2], a: [] }
    case 'SAS': return { s: [k, (k + 2) % 3], a: [k] }
    case 'ASA': return { s: [k], a: [k, (k + 1) % 3] }
    case 'AAS': return { s: [k], a: [across(k), k] }
    case 'SSA': return { s: [k, (k + 1) % 3], a: [k] }
    case 'AAA': return { s: [], a: [0, 1, 2] }
    default: return { s: [], a: [] }
  }
}
const ORDER: Readonly<Record<string, string>> = {
  SSS: 'All three pairs of sides are marked, and no angles.', SAS: 'Two pairs of sides are marked, and the angles between them.', ASA: 'Two pairs of angles are marked, and the sides between them.', AAS: 'Two pairs of angles are marked, and a pair of sides that isn’t between them.',
}
const NEEDS: Readonly<Record<string, string>> = {
  SSS: 'SSS needs all three pairs of sides.', SAS: 'SAS needs two pairs of sides and the angles between them.', ASA: 'ASA needs two pairs of angles and the sides between them.', AAS: 'AAS needs two pairs of angles and a pair of sides that isn’t between them.',
  HL: 'HL needs right angles, the longest sides and one more pair of sides.', [NONE]: 'There is enough here for a rule: count a side the triangles share, and angles that have to be equal.',
}
const rules = (r: R, right: string, from: readonly string[], why: string): { right: Option; wrong: Option[] } => ({ right: { text: right, why }, wrong: r.shuffle(from.filter((x) => x !== right && x !== NONE)).slice(0, right === NONE || !from.includes(NONE) ? 3 : 2).concat(right === NONE || !from.includes(NONE) ? [] : [NONE]).map((x) => ({ text: x, why: NEEDS[x] })) })

/** A pair of triangles that share a side or a corner: what's marked, what comes free, and the rule it makes. */
interface Joined { shape: 'kite' | 'bow'; sides: string[]; angles: string[]; rule: string; free: string; why: string }
/** Kite ABCD cut by AC; and a bow tie, AB and CD crossing at E, with triangles ACE and BDE. Letters are placeholders. */
const JOINED: readonly Joined[] = [
  { shape: 'kite', sides: ['AB AD', 'CB CD'], angles: [], rule: 'SSS', free: 'shared', why: 'That’s three pairs of sides' },
  { shape: 'kite', sides: ['AB AD'], angles: ['BAC DAC'], rule: 'SAS', free: 'shared', why: 'AC and the marked side have the marked angle between them' },
  { shape: 'kite', sides: [], angles: ['BAC DAC', 'BCA DCA'], rule: 'ASA', free: 'shared', why: 'AC is between the two marked angles' },
  { shape: 'kite', sides: [], angles: ['BAC DAC', 'ABC ADC'], rule: 'AAS', free: 'shared', why: 'AC isn’t between the two marked angles' },
  { shape: 'kite', sides: [], angles: ['BAC DAC'], rule: NONE, free: 'shared', why: 'That’s one pair of sides and one pair of angles, and every rule needs three pairs' },
  { shape: 'kite', sides: ['AB AD'], angles: ['BCA DCA'], rule: NONE, free: 'shared', why: 'The marked angle isn’t between the two sides, and that can fit two different triangles' },
  { shape: 'bow', sides: ['AE BE', 'CE DE'], angles: [], rule: 'SAS', free: 'vertical', why: 'Those angles are between the marked sides' },
  { shape: 'bow', sides: ['AE BE'], angles: ['CAE DBE'], rule: 'ASA', free: 'vertical', why: 'The marked side is between the two angles' },
  { shape: 'bow', sides: ['AC BD'], angles: ['CAE DBE'], rule: 'AAS', free: 'vertical', why: 'The marked side isn’t between the two angles' },
  { shape: 'bow', sides: ['AE BE'], angles: [], rule: NONE, free: 'vertical', why: 'That’s one pair of sides and one pair of angles, and every rule needs three pairs' },
]
const swapLetters = (text: string, to: string): string => text.replace(/\b[A-E]{2,4}\b/g, (w) => [...w].map((c) => to['ABCDE'.indexOf(c)]).join(''))
const S1805 = skill('ma.s18.05',
  'Proving two triangles are exact copies from only three matching parts.',
  'Congruent triangles are exact copies. Three pairs of equal parts are enough if they’re SSS, SAS (the angle between the sides), ASA (the side between the angles) or AAS. AAA only fixes the shape. Two sides and an angle that isn’t between them can fit two different triangles. One exception is HL: right triangles with equal longest sides and one more pair of equal sides.',
  [
    {
      kind: 'rule', at: [1, 0, 0],
      make(r) {
        const [one, two] = r.pick(PAIRS), { pts } = scalene(r), rule = r.pick(['SSS', 'SAS', 'ASA', 'AAS'] as const), k = r.int(0, 2), { s, a } = marksFor(rule, k)
        const both = [one, two], sides = both.flatMap((t) => [0, 1, 2].map((i): FigureSide => [sideOf(t, i), '', '|'.repeat(s.indexOf(i) + 1)])), angles = both.flatMap((t) => a.map((i, n): FigureAngle => [angleOf(t, i), '', '('.repeat(n + 1)]))
        return { q: 'Which rule shows that these triangles are congruent?', v: { rule, k, names: `${one} ${two}`, s: s.map((i) => sideOf(one, i)), a: a.map((i) => one[i]) }, fig: figure(`Two triangles, ${one} and ${two}.`, sideBySide(one, two, pts, r.bool()), sides, angles), ...rules(r, rule, ['SSS', 'SAS', 'ASA', 'AAS'], ORDER[rule]) }
      },
      same: (v, p) => ['marks', str(p, 'rule'), v.k],
      steps(_, p) { const s = p.params.s as string[], a = p.params.a as string[]; return [`Read off what’s marked in the first triangle: ${[s.length ? `side${s.length > 1 ? 's' : ''} ${s.join(', ')}` : '', a.length ? `angle${a.length > 1 ? 's' : ''} ${a.join(', ')}` : ''].filter(Boolean).join(', and ')}. The second has the same marks.`, ORDER[str(p, 'rule')], `In order, S for a side and A for an angle, that’s ${choice(p)}.`] },
    },
    {
      kind: 'finish', at: [0, 1, 0],
      make(r) {
        const [one, two] = r.pick(PAIRS), { pts } = scalene(r), form = r.int(0, 3), k = r.int(0, 2)
        // Two pairs already marked: sides k and k + 1; side k with the angle at one end, or the one across; or two angles.
        const s = form === 0 ? [k, (k + 1) % 3] : form === 3 ? [] : [k], a = form === 0 ? [] : form === 1 ? [k] : form === 2 ? [across(k)] : [k, (k + 1) % 3]
        const left = r.shuffle([...[0, 1, 2].filter((i) => !s.includes(i)).map((i) => ({ t: 'S', i })), ...[0, 1, 2].filter((i) => !a.includes(i)).map((i) => ({ t: 'A', i }))]), works = left.map((x) => proves([...s, ...(x.t === 'S' ? [x.i] : [])], [...a, ...(x.t === 'A' ? [x.i] : [])]))
        const label = (t: string, i: number) => { const n = left.findIndex((x) => x.t === t && x.i === i); return n < 0 ? '' : `${n + 1}` }
        const sides = [...[0, 1, 2].map((i): FigureSide => [sideOf(one, i), label('S', i), '|'.repeat(s.indexOf(i) + 1) || 'n']), ...[0, 1, 2].map((i): FigureSide => [sideOf(two, i), '', '|'.repeat(s.indexOf(i) + 1)])]
        const angles = [...[0, 1, 2].map((i): FigureAngle => [angleOf(one, i), label('A', i), '('.repeat(a.indexOf(i) + 1) || 'n']), ...a.map((i, n): FigureAngle => [angleOf(two, i), '', '('.repeat(n + 1)])]
        return {
          q: 'Which numbered part would prove congruence on its own, if it equals its match? List every one.', v: { form, k, names: `${one} ${two}`, parts: left.map((x) => (x.t === 'S' ? `side ${sideOf(one, x.i)}` : `angle ${one[x.i]}`)), rules: works.map((w) => w ?? ''), known: [...s.map((i) => `side ${sideOf(one, i)}`), ...a.map((i) => `angle ${one[i]}`)] },
          fig: figure(`Two triangles, ${one} and ${two}. ${one[0]} matches ${two[0]}, ${one[1]} matches ${two[1]} and ${one[2]} matches ${two[2]}.`, sideBySide(one, two, pts, false), sides, angles),
          text: works.flatMap((w, i) => (w ? [`${i + 1}`] : [])).join(', '), form: 'set',
        }
      },
      same: (v) => ['finish', v.form, v.k],
      steps(_, p) {
        const parts = p.params.parts as string[], rule = p.params.rules as string[], known = p.params.known as string[]
        return [`One pair is needed besides ${known[0]} and ${known[1]}. Try each number, and see which rule the three parts make.`, ...parts.map((x, i) => `${i + 1} is ${x}. ${rule[i] ? `That makes ${rule[i]}, so it’s enough.` : p.params.form === 3 ? 'That makes three angles, which don’t fix the size.' : 'That leaves an angle that isn’t between the two sides, and that can fit two different triangles.'}`), `The list: ${m(rule.flatMap((x, i) => (x ? [`${i + 1}`] : [])).join(', '))}`]
      },
      slips(_, p) { const rule = p.params.rules as string[], good = rule.flatMap((x, i) => (x ? [i + 1] : [])), sides = (p.params.parts as string[]).map((x) => x.startsWith('side')), of = (f: (i: number) => boolean) => [1, 2, 3, 4].filter((n) => f(n - 1)).join(', '); return ([['1, 2, 3, 4', p.params.form === 3 ? 'One is a third angle. Three angles fix the shape but not the size.' : 'Not all four. An angle only works with two sides when it’s between them.'], ...good.map((g) => [good.filter((x) => x !== g).join(', '), `Those work, and so does ${g}: with it, the three parts make ${rule[g - 1]}.`]), [of((i) => sides[i]), 'Those are the sides. Try each angle too, and check each rule.'], [of((i) => !sides[i]), 'Those are the angles. Try each side too, and check each rule.']] as Wrong[]).filter(([t]) => t !== '') },
    },
    joined('shared', 'kite', 4), joined('crossing', 'bow', 3),
    rightPair('HL', 3), rightPair('right angles', 3),
  ])
/** Two triangles joined at a side or at a corner, where something is equal without a mark. */
function joined(kind: string, shape: Joined['shape'], often: number): Way {
  return {
    kind, at: [0, 0, often],
    make(r) {
      const j = r.pick(JOINED.filter((x) => x.shape === shape)), to = r.pick(['ABCDE', 'PQRST', 'JKLMN']), { pts } = scalene(r), w = (t: string) => swapLetters(t, to), [A, B, C, D, E] = to
      const flip = r.bool()
      // The kite's second half is the first turned over along the shared side; the bow's is the first turned half around.
      const [x, y] = pts[2], at = j.shape === 'kite' ? { [A]: [0, 0] as XY, [C]: [10, 0] as XY, [B]: [x, y] as XY, [D]: [x, -y] as XY } : { [E]: [0, 0] as XY, [A]: [-10, 0] as XY, [C]: [x - 10, y] as XY, [B]: [10, 0] as XY, [D]: [10 - x, -y] as XY }
      const tick = (on: string) => { const n = j.sides.findIndex((s) => s.split(' ').some((q) => q === on || q === on[1] + on[0])); return '|'.repeat(n + 1) }, arc = (n: number) => '('.repeat(n + 1)
      const sides = (j.shape === 'kite' ? ['AB', 'CB', 'AD', 'CD', 'AC'] : ['AC', 'AE', 'CE', 'BD', 'BE', 'DE']).map((s): FigureSide => [w(s), '', tick(s)])
      const angles = j.angles.flatMap((two, n) => two.split(' ').map((a): FigureAngle => [w(a), '', arc(n)]))
      const [one, two] = j.shape === 'kite' ? [A + B + C, A + D + C] : [A + C + E, B + D + E]
      const of = j.shape === 'kite' ? `Triangles ${one} and ${two} share the side ${A}${C}, with ${B} and ${D} on opposite sides of it.` : `The lines ${A}${B} and ${C}${D} cross at ${E}, making triangles ${one} and ${two}.`
      const why = j.rule === NONE ? 'It takes three pairs of the right kind, and there aren’t three here.' : j.free === 'shared' ? 'The shared side is the third pair.' : 'The angles across from each other where the lines cross are the third pair.'
      return { q: `Which rule shows that triangles ${one} and ${two} are congruent, if one does?`, v: { j: JOINED.indexOf(j), to }, fig: figure(of, placed(at, j.shape === 'kite' ? r.pick([0, 90]) : 0, flip), sides, angles), ...rules(r, j.rule, ['SSS', 'SAS', 'ASA', 'AAS', NONE], why) }
    },
    same: (v) => ['joined', v.j],
    steps(v, p) { const j = JOINED[v.j], to = str(p, 'to'), [A, , C, , E] = to, marks = j.sides.length + j.angles.length; return [`${marks === 1 ? 'One pair is' : 'Two pairs are'} marked equal. Look for a pair that has to be equal without a mark.`, j.free === 'shared' ? `Both triangles have the side ${A}${C}, so that’s a pair of equal sides.` : `The angles at ${E} are straight across from each other where two lines cross, so they’re a pair of equal angles.`, `${swapLetters(j.why, to)}.`, `So the answer is: ${choice(p)}.`] },
  }
}
/** Two right triangles: HL, or the right angles as one pair of angles among others. */
function rightPair(kind: 'HL' | 'right angles', often: number): Way {
  return {
    kind, at: [0, 0, often], ...(kind === 'HL' ? { tells: true as const } : {}),
    make(r) {
      const [one, two] = r.pick(PAIRS), [a, b] = until(() => { const a = r.int(5, 12), b = r.int(5, 12); return Math.abs(a - b) >= 2 && a / b < 2 && b / a < 2 ? [a, b] : null }), c = r.pick(RIGHT_ONES.filter((x) => (x.rule === 'HL') === (kind === 'HL')))
      // Corners: 0 at the end of the base, 1 the right angle, 2 the top. Sides: 0 the base, 1 the upright, 2 the longest.
      const both = [one, two], sides = both.flatMap((t) => [0, 1, 2].map((i): FigureSide => [sideOf(t, i), '', '|'.repeat(c.s.indexOf(i) + 1)])), angles = both.flatMap((t): FigureAngle[] => [[angleOf(t, 1), '', '#'], ...c.a.map((i): FigureAngle => [angleOf(t, i), '', '('])])
      const why = c.rule === NONE ? 'A pair of right angles and one more pair makes two, and every rule needs three.' : c.rule === 'HL' ? 'Right angles, the longest sides and one more pair of sides.' : ORDER[c.rule]
      return { q: 'Which rule shows that these right triangles are congruent, if one does?', v: { c: RIGHT_ONES.indexOf(c), names: `${one} ${two}` }, fig: figure(`Two triangles, ${one} and ${two}.`, sideBySide(one, two, [[0, 0], [b, 0], [b, a]], r.bool()), sides, angles), ...rules(r, c.rule, c.rule === 'HL' || c.rule === NONE ? ['SAS', 'ASA', 'AAS', 'HL', NONE] : [c.rule, 'HL', NONE, c.rule === 'SAS' ? 'ASA' : 'SAS'], why) }
    },
    same: (v) => ['right', v.c],
    steps(v, p) { const c = RIGHT_ONES[v.c], [one] = names(p).split(' '), s = c.s.map((i) => sideOf(one, i)), a = c.a.map((i) => one[i]); return [`The right angles at ${one[1]} and in the other triangle are already a pair of equal angles.`, `Also marked: ${[...s.map((x) => `side ${x}`), ...a.map((x) => `angle ${x}`)].join(' and ')}. The longest side, across from the right angle, is ${sideOf(one, 2)}.`, c.why, `So the answer is: ${choice(p)}.`] },
  }
}
/** The rule that equal sides and angles make, if they make one. */
function proves(s: readonly number[], a: readonly number[]): Rule | null {
  if (s.length === 3) return 'SSS'
  if (s.length === 2 && a.length === 1) return a[0] === across([0, 1, 2].find((i) => !s.includes(i))!) ? 'SAS' : null
  if (s.length === 1 && a.length === 2) return a.includes(across(s[0])) ? 'AAS' : 'ASA'
  return null
}
const RIGHT_ONES: readonly { s: number[]; a: number[]; rule: Rule | typeof NONE; why: string }[] = [
  { s: [2, 0], a: [], rule: 'HL', why: 'The longest side and one more side of a right triangle settle the third side, so they’re enough. This rule, HL, is for right triangles only.' },
  { s: [1, 2], a: [], rule: 'HL', why: 'The longest side and one more side of a right triangle settle the third side, so they’re enough. This rule, HL, is for right triangles only.' },
  { s: [0, 1], a: [], rule: 'SAS', why: 'The right angle is between those two sides.' },
  { s: [2], a: [0], rule: 'AAS', why: 'That’s two angles, and the side isn’t between them.' },
  { s: [0], a: [0], rule: 'ASA', why: 'The side runs from that angle to the right angle, so it’s between the two angles.' },
  { s: [1], a: [0], rule: 'AAS', why: 'That’s two angles, and the side isn’t between them.' },
  { s: [2], a: [], rule: NONE, why: 'That’s one pair of angles and one pair of sides. Every rule needs three pairs.' },
  { s: [0], a: [], rule: NONE, why: 'That’s one pair of angles and one pair of sides. Every rule needs three pairs.' },
]

// ---------- 18.07 Isosceles and equilateral triangles ----------

const linear = (a: number, b: number): string => sum([[a, 'x'], [b, '']])
/** An isosceles triangle with its odd corner first: AB and AC are the equal sides. */
function twoEqual(r: R, [A, B, C]: readonly string[], top: number, labels: { A?: string; B?: string; C?: string; AB?: string; AC?: string; BC?: string }, marks: { sides?: boolean; angles?: boolean; upright?: boolean }, long = 10): Figure {
  const half = (top * Math.PI) / 360, w = long * Math.sin(half), h = long * Math.cos(half), arc = marks.angles ? '(' : ''
  return figure(`Triangle ${A}${B}${C}.`, placed({ [A]: [0, h], [B]: [-w, 0], [C]: [w, 0] }, r.pick(marks.upright ? [0, 180] : [0, 0, 90, 180, 270]), r.bool()),
    [[A + B, labels.AB ?? '', marks.sides ? '|' : ''], [A + C, labels.AC ?? '', marks.sides ? '|' : ''], [B + C, labels.BC ?? '']],
    [labels.A ? [B + A + C, labels.A] : null, labels.B || arc ? [A + B + C, labels.B ?? '', arc] : null, labels.C || arc ? [A + C + B, labels.C ?? '', arc] : null])
}
const S1807 = skill('ma.s18.07',
  'Using equal sides to find angles, and equal angles to find sides.',
  'An isosceles triangle has two equal sides. The angles across from them are equal too, because the triangle folds onto itself down the middle. It works both ways: two equal angles mean the sides across from them are equal. When all three sides are equal, so are the angles, and each is a third of 180°, or 60°.',
  [
    {
      kind: 'one of two', at: [5, 0, 0],
      make(r) { const t = trio(r), top = until(() => { const x = 2 * r.int(14, 52); return Math.abs(x - 60) > 4 ? x : null }); return { q: `How many degrees is angle ${t[1]}?`, v: { top, names: t.join('') }, fig: twoEqual(r, t, top, { A: deg(top), B: '?' }, { sides: true }), num: (180 - top) / 2 } },
      steps(v, p) { const [A, B, C] = names(p), left = 180 - v.top; return [`${A}${B} and ${A}${C} are equal, so the angles across from them, at ${C} and ${B}, are equal.`, `All three angles add to 180°, so those two share ${m(`180 − ${v.top} = ${left}`)}.`, `Half of that each: ${m(`${left}/2 = ${left / 2}`)}`] },
      slips: (v) => [[180 - v.top, 'That’s both equal angles together. Halve it.'], [v.top, 'That’s the angle between the equal sides. The question asks for one of the other two.'], [180 - 2 * v.top, 'The marked angle is between the equal sides, so it isn’t one of the two equal angles.']],
    },
    {
      kind: 'between', at: [5, 0, 0],
      make(r) { const t = trio(r), b = until(() => { const x = r.int(38, 76); return Math.abs(x - 60) > 2 ? x : null }), left = r.bool(); return { q: `How many degrees is angle ${t[0]}?`, v: { b, left: left ? 1 : 0, names: t.join('') }, fig: twoEqual(r, t, 180 - 2 * b, { A: '?', [left ? 'B' : 'C']: deg(b) }, { sides: true }), num: 180 - 2 * b } },
      steps(v, p) { const [A, B, C] = names(p); return [`${A}${B} and ${A}${C} are equal, so the angles at ${B} and ${C} are equal: ${v.b}° each.`, `Together they’re ${m(`${v.b} + ${v.b} = ${2 * v.b}`)}.`, `All three add to 180°: ${m(`180 − ${2 * v.b} = ${180 - 2 * v.b}`)}`] },
      slips: (v) => [[v.b, 'That’s one of the two equal angles. The one between the equal sides is different.'], [180 - v.b, 'That takes away one of the equal angles. There are two.'], ...(v.b % 2 ? [] : [[(180 - v.b) / 2, 'The marked angle isn’t between the equal sides. It has an equal partner at the other end.'] as Wrong])],
    },
    {
      kind: 'x', at: [0, 5, 0],
      make(r) { const t = trio(r, true), [a, b, x, v] = until(() => { const a = r.int(2, 6), b = signed(r, 0, 15), x = r.int(4, 30), v = a * x + b; return v >= 36 && v <= 70 && Math.abs(v - 60) > 2 && v !== x ? [a, b, x, v] : null }), left = r.bool(); return { q: 'The labels are in degrees. What is x?', v: { a, b, x, y: v, names: t.join('') }, fig: twoEqual(r, t, 180 - 2 * v, { [left ? 'B' : 'C']: linear(a, b), [left ? 'C' : 'B']: deg(v) }, { sides: true, upright: true }), num: x } },
      steps: (v, p) => { const [A, B, C] = names(p); return [`${A}${B} and ${A}${C} are equal, so the angles at ${B} and ${C} are equal.`, `So ${m(`${linear(v.a, v.b)} = ${v.y}`)}.`, ...(v.b ? [`${v.b < 0 ? 'Add' : 'Take away'} ${Math.abs(v.b)}${v.b < 0 ? ' to' : ' from'} both sides: ${m(`${v.a}x = ${v.y - v.b}`)}.`] : []), `Divide by ${v.a}: ${m(`x = ${v.x}`)}`] },
      slips: (v) => [[v.y, 'That’s the size of the angle. The question asks for x.'], [frac(180 - v.y - v.b, v.a), 'That makes the two labels add to 180°. They’re equal.'], [frac(v.y + v.b, v.a), 'Check the plain number: to undo it, do the opposite on both sides.']],
    },
    {
      kind: 'equal angles', at: [0, 4, 0],
      make(r) { const t = trio(r, true), [a, b, x, side] = until(() => { const a = r.int(2, 5), b = signed(r, 1, 9), x = r.int(3, 12), v = a * x + b; return v >= 8 && v <= 40 && v !== x ? [a, b, x, v] : null }), top = 2 * r.int(20, 50), left = r.bool(); return { q: 'Two sides have a label. What is x?', v: { a, b, x, y: side, names: t.join('') }, fig: twoEqual(r, t, top, { [left ? 'AB' : 'AC']: linear(a, b), [left ? 'AC' : 'AB']: `${side}` }, { angles: true }, side), num: x } },
      steps: (v, p) => { const [A, B, C] = names(p); return [`The angles at ${B} and ${C} are marked equal, so the sides across from them, ${A}${C} and ${A}${B}, are equal.`, `So ${m(`${linear(v.a, v.b)} = ${v.y}`)}.`, `${v.b < 0 ? 'Add' : 'Take away'} ${Math.abs(v.b)}${v.b < 0 ? ' to' : ' from'} both sides: ${m(`${v.a}x = ${v.y - v.b}`)}.`, `Divide by ${v.a}: ${m(`x = ${v.x}`)}`] },
      slips: (v) => [[v.y, 'That’s the length of the side. The question asks for x.'], [frac(180 - v.y - v.b, v.a), 'These labels are lengths, not angles, so they don’t add to 180.'], [frac(v.y + v.b, v.a), 'Check the plain number: to undo it, do the opposite on both sides.'], [v.y - v.b, `That’s ${v.a} x’s. Divide by ${v.a}.`]],
    },
    {
      kind: 'all equal', at: [0, 3, 0],
      make(r) {
        const t = trio(r, true), [A, B, C] = t, h = 5 * Math.sqrt(3), at = placed({ [A]: [0, h], [B]: [-5, 0], [C]: [5, 0] }, r.pick([0, 90, 180, 270])), [a, b, x] = until(() => { const a = r.int(2, 9), b = signed(r, 0, 24), x = (60 - b) / a; return Number.isInteger(x) && x >= 3 && x <= 30 ? [a, b, x] : null })
        const on = r.pick([B + A + C, A + B + C, A + C + B])
        return { q: 'The angle’s label is in degrees. What is x?', v: { a, b, x, names: t.join('') }, fig: figure(`Triangle ${A}${B}${C}.`, at, [[A + B, '', '|'], [B + C, '', '|'], [A + C, '', '|']], [[on, linear(a, b)]]), num: x }
      },
      steps: (v) => ['All three sides are marked equal, so all three angles are equal.', `They add to 180°, so each is ${m('180/3 = 60')} degrees, and ${m(`${linear(v.a, v.b)} = 60`)}.`, ...(v.b ? [`${v.b < 0 ? 'Add' : 'Take away'} ${Math.abs(v.b)}${v.b < 0 ? ' to' : ' from'} both sides: ${m(`${v.a}x = ${60 - v.b}`)}.`] : []), `Divide by ${v.a}: ${m(`x = ${v.x}`)}`],
      slips: (v) => [[60, 'That’s the size of each angle. The question asks for x.'], [frac(180 - v.b, v.a), 'That uses 180°, which is all three angles together. Each one is a third of it.'], [frac(90 - v.b, v.a), 'No corner here is square. Three equal angles share 180°, so each is 60°.'], [frac(60 + v.b, v.a), 'Check the plain number: to undo it, do the opposite on both sides.']],
    },
    {
      kind: 'outside', at: [0, 0, 5],
      make(r) {
        const t = trio(r), [A, B, C] = t, D = 'M', b = until(() => { const x = r.int(35, 76); return Math.abs(x - 60) > 2 ? x : null }), h = (b * Math.PI) / 180, w = 10 * Math.cos(h)
        return { q: `How many degrees is angle ${A}?`, v: { b, out: 180 - b, names: t.join('') + D }, fig: figure(`Triangle ${A}${B}${C}, with ${B}${C} carried on past ${C} to ${D}.`, placed({ [A]: [0, 10 * Math.sin(h)], [B]: [-w, 0], [C]: [w, 0], [D]: [w + 6, 0] }, r.pick([0, 0, 180]), r.bool()), [[A + B, '', '|'], [A + C, '', '|'], [B + D]], [[A + C + D, deg(180 - b)], [B + A + C, '?']]), num: 180 - 2 * b }
      },
      steps(v, p) { const [A, B, C, D] = names(p); return [`Angle ${A}${C}${D} and the triangle’s own angle at ${C} make a straight line, so that one is ${m(`180 − ${v.out} = ${v.b}`)} degrees.`, `${A}${B} and ${A}${C} are equal, so the angle at ${B} is ${v.b}° too.`, `Together those are ${m(`${v.b} + ${v.b} = ${2 * v.b}`)}, and all three add to 180°.`, `So angle ${A} is ${m(`180 − ${2 * v.b} = ${180 - 2 * v.b}`)}.`] },
      slips: (v) => [[v.b, 'That’s one of the two equal angles. The question asks for the one between the equal sides.'], [180 - v.b, 'That’s the outside angle again.'], [2 * v.b, 'That’s the two equal angles together. Take it from 180°.'], [v.out / 2, 'The outside angle is the two far inside angles together, but those two aren’t equal here.']],
    },
    chain('chain', false), chain('chain back', true),
  ])

/** Two triangles with equal sides, one after the other: from the far angle to the near one, or back. */
function chain(kind: string, back: boolean): Way {
  return {
    kind, at: [0, 0, 3], tight: true,
    make(r) {
      // D on BC with BD = AD = AC: angle B is b, so ADC and C are 2b.
      const t = trio(r), [A, B, C] = t, D = 'M', b = until(() => { const x = r.int(20, 41); return x !== 30 && x !== 36 ? x : null }), k = Math.PI / 180, dc = 2 * Math.cos(2 * b * k) * 10
      const at = placed({ [B]: [0, 0], [D]: [10, 0], [C]: [10 + dc, 0], [A]: [10 + 10 * Math.cos(2 * b * k), 10 * Math.sin(2 * b * k)] }, 0, r.bool())
      return { q: `How many degrees is angle ${back ? B : C}?`, v: { b, back: back ? 1 : 0, names: t.join('') + D }, fig: figure(`Triangle ${A}${B}${C}. ${D} is on ${B}${C}, and a line joins ${A} to ${D}.`, at, [[B + D, '', '|'], [D + C], [A + D, '', '|'], [A + C, '', '|'], [A + B]], [[A + B + D, back ? '?' : deg(b)], [A + C + D, back ? deg(2 * b) : '?']]), num: back ? b : 2 * b }
    },
    steps(v, p) {
      const [A, B, C, D] = names(p), two = 2 * v.b
      return v.back ? [`${A}${D} and ${A}${C} are equal, so in triangle ${A}${D}${C} the angles at ${D} and ${C} are equal: ${two}° each.`, `Angle ${A}${D}${C} is outside triangle ${A}${B}${D}, so it’s that triangle’s two far angles added, at ${B} and at ${A}.`, `Those two are equal, because ${B}${D} and ${A}${D} are equal. Half each: ${m(`${two}/2 = ${v.b}`)}`]
        : [`${B}${D} and ${A}${D} are equal, so in triangle ${A}${B}${D} the angles at ${B} and at ${A} are equal: ${v.b}° each.`, `Angle ${A}${D}${C} is outside that triangle, so it’s those two added: ${m(`${v.b} + ${v.b} = ${two}`)}.`, `${A}${D} and ${A}${C} are equal, so in triangle ${A}${D}${C} the angle at ${C} equals the one at ${D}: ${m(`${two}`)}.`]
    },
    slips: (v) => (v.back ? [[2 * v.b, 'That’s the marked angle. The one asked about is in the other small triangle.'], [180 - 4 * v.b, 'That’s the third angle of the triangle with the marked angle in it.'], [90 - v.b, 'No corner here is marked square.']] : [[v.b, 'The two marked sides in each small triangle are different ones. Go from one triangle to the next.'], [180 - 2 * v.b, 'That’s the wide angle in the first small triangle.'], [90 - v.b, 'No corner here is marked square.'], [180 - 4 * v.b, 'That’s the third angle of the second small triangle.']]),
  }
}

// ---------- 18.09 Similar triangles ----------

/** The second triangle's size, as a scale factor that keeps both drawn to scale. */
const FACTORS: readonly (readonly [number, number])[] = [[3, 2], [4, 3], [5, 2], [5, 3], [5, 4], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]
/** Three whole sides for a triangle and a copy k times as big, none too thin. */
function copies(r: R, [p, q]: readonly [number, number], most = 36): { small: [number, number, number]; big: [number, number, number] } {
  return until(() => {
    const [a, b, c] = [r.int(2, 9), r.int(2, 9), r.int(2, 9)], t = [a, b, c].map((x) => x * q) as [number, number, number], u = [a, b, c].map((x) => x * p) as [number, number, number], s = [...t].sort((x, y) => x - y)
    return new Set([...t, ...u]).size === 6 && s[0] + s[1] > s[2] * 1.15 && s[0] * 2.4 > s[2] && Math.max(...t, ...u) <= most && Math.min(...t, ...u) >= 3 && gcd(gcd(a, b), c) === 1 ? { small: t, big: u } : null
  })
}
/** Both triangles to one scale, side by side, from AB, BC and CA; the second maybe turned over. */
function scaledPair(r: R, one: string, two: string, s: readonly number[], t: readonly number[]): Record<string, [number, number]> {
  const p: XY[] = [[0, 0], [s[0], 0], apex(s[0], s[2], s[1])], q: XY[] = [[0, 0], [t[0], 0], apex(t[0], t[2], t[1])], flip = r.bool(), top = Math.max(s[0], t[0]), gap = top * 0.45
  const wide = (x: XY[]) => [Math.min(...x.map((k) => k[0])), Math.max(...x.map((k) => k[0]))], [, p1] = wide(p), [q0, q1] = wide(q)
  return placed({ ...Object.fromEntries([...one].map((n, i) => [n, p[i]])), ...Object.fromEntries([...two].map((n, i) => [n, [p1 + gap + (flip ? q1 - q[i][0] : q[i][0] - q0), q[i][1]] as XY])) })
}
const alike = (one: string, two: string): string => `Triangle ${one} is similar to triangle ${two}.`
const matching = (one: string, two: string): string => `Triangles ${one} and ${two}. ${one[0]} matches ${two[0]}, ${one[1]} matches ${two[1]} and ${one[2]} matches ${two[2]}.`
const lowest = ', as a fraction in lowest terms'
const S1809 = skill('ma.s18.09',
  'Telling when one triangle is a scaled copy of another.',
  'Similar triangles have the same shape: equal angles, and every side multiplied by the same number, the scale factor. Two pairs of equal angles are enough (AA), since the third pair has to match. So are three pairs of sides with one scale factor (SSS), or two such pairs with equal angles between them (SAS). In “ABC is similar to DEF”, A matches D.',
  [
    {
      kind: 'angles', at: [1, 0, 0],
      make(r) {
        const [one, two] = r.pick(PAIRS), yes = r.bool(), { pts, angles } = scalene(r, true), k = r.pick([0.85, 0.9, 1.15]), i = r.int(0, 2), j = (i + r.int(1, 2)) % 3
        // The second triangle shows two of its angles; at least one of them isn't one of the two shown on the first.
        const other = until((): [number, number, number] | null => { if (yes) return angles; const d = r.pick([-9, -6, -5, 5, 6, 9]), t: [number, number, number] = [angles[0], angles[1] + d, angles[2] - d]; return Math.min(...t) >= 38 && Math.max(...t) <= 88 && new Set(t).size === 3 ? t : null })
        const show = yes ? r.shuffle([[i, 3 - i - j], [j, 3 - i - j]])[0] : r.shuffle([0, 1, 2]).slice(0, 2), q = apexBy(10 * k, other[0], other[1]), flip = r.bool(), wide = Math.max(10, pts[2][0])
        const at = placed({ [one[0]]: pts[0], [one[1]]: pts[1], [one[2]]: pts[2], ...Object.fromEntries([[0, 0] as XY, [10 * k, 0] as XY, q].map((c, n) => [two[n], [wide + 3 + (flip ? 10 * k - c[0] : c[0]), c[1]] as XY])) })
        const shown = [angles[i], angles[j]], seen = show.map((n) => other[n]), full = (t: readonly number[]) => [...t, 180 - t[0] - t[1]].sort((x, y) => x - y).join(), same = full(shown) === full(seen)
        return { q: 'Are these two triangles similar?', v: { a: shown[0], b: shown[1], c: seen[0], d: seen[1], yes: same ? 1 : 0 }, fig: figure(`Two triangles, ${one} and ${two}.`, at, [0, 1, 2].flatMap((n): FigureSide[] => [[sideOf(one, n)], [sideOf(two, n)]]), [...[i, j].map((n): FigureAngle => [angleOf(one, n), deg(angles[n])]), ...show.map((n): FigureAngle => [angleOf(two, n), deg(other[n])])]), yes: same }
      },
      steps(v) { const e = 180 - v.a - v.b, f = 180 - v.c - v.d; return ['Each triangle shows two angles. Find the third, since all three add to 180°.', `First triangle: 180 − ${v.a} − ${v.b} = ${e}. Second triangle: 180 − ${v.c} − ${v.d} = ${f}.`, `So the angles are ${v.a}°, ${v.b}°, ${e}° and ${v.c}°, ${v.d}°, ${f}°. ${v.yes ? 'They’re the same three, so yes.' : 'They aren’t the same three, so no.'}`] },
    },
    {
      kind: 'factor', at: [0, 5, 0],
      make(r) {
        const [one, two] = r.pick(PAIRS), whole = r.bool(0.3), f = whole ? r.pick([[2, 1], [3, 1]] as const) : r.pick(FACTORS), { small, big } = copies(r, f, whole ? 24 : 36), i = r.int(0, 2), more = r.bool() ? (i + 1) % 3 : -1
        const fig = figure(matching(one, two), scaledPair(r, one, two, small, big), [0, 1, 2].flatMap((n): FigureSide[] => [[sideOf(one, n), n === i || n === more ? `${small[n]}` : ''], [sideOf(two, n), n === i ? `${big[n]}` : '']]))
        const q = `${one} is similar to ${two}. What is the scale factor from ${one} to ${two}${f[1] === 1 ? '' : lowest}?`, v = { s: small[i], t: big[i], more: more < 0 ? 0 : small[more], names: `${one} ${two}`, i }
        return f[1] === 1 ? { q, v, fig, num: f[0] } : { q, v, fig, frac: frac(...f) }
      },
      steps(v, p) { const [one, two] = names(p).split(' '); return [`The letters match in order, so ${sideOf(one, v.i)} matches ${sideOf(two, v.i)}. Both have a label.`, `${v.s} times the factor has to be ${v.t}, so divide: the new side over the old one.`, `The factor is ${over(v.t, v.s)}.`] },
      slips: (v) => [[frac(v.s, v.t), `That goes from the second triangle back to the first. Put the new side, ${v.t}, on top.`], ...(v.more ? [[frac(v.t, v.more), 'Those two sides don’t match. The letters’ order says which side goes with which.'] as Wrong] : []), [v.t - v.s, 'That subtracts. A scaled copy has its sides multiplied, not added to.']],
    },
    {
      kind: 'match', at: [0, 5, 0],
      make(r) {
        const [one, two] = r.pick(PAIRS), { pts, angles } = scalene(r, true), k = r.pick([0.85, 0.9, 1.15]), i = r.int(0, 2), j = (i + r.int(1, 2)) % 3, ask = 3 - i - j, turn = r.pick([0, 180]), flip = r.bool()
        const q = placed(Object.fromEntries(pts.map(([x, y], n) => [two[n], [x * k, y * k] as XY])), turn, flip), xs = Object.values(q).map((c) => c[0]), ys = Object.values(q).map((c) => c[1]), dx = 13 - Math.min(...xs), dy = -Math.min(...ys)
        const at = placed({ ...Object.fromEntries(pts.map((c, n) => [one[n], c])), ...Object.fromEntries(Object.entries(q).map(([n, [x, y]]) => [n, [x + dx, y + dy] as XY])) })
        return { q: `${alike(one, two)} How many degrees is angle ${two[ask]}?`, v: { a: angles[i], b: angles[j], names: `${one} ${two}`, i, j, ask }, fig: figure(matching(one, two), at, [0, 1, 2].flatMap((n): FigureSide[] => [[sideOf(one, n)], [sideOf(two, n)]]), [[angleOf(one, i), deg(angles[i])], [angleOf(two, j), deg(angles[j])], [angleOf(two, ask), '?']]), num: angles[ask] }
      },
      steps(v, p) { const [one, two] = names(p).split(' '); return [`The letters match in order: ${one[v.i]} goes with ${two[v.i]}. Similar triangles have equal angles, so angle ${two[v.i]} is ${v.a}° too.`, `Now two angles of ${two} are known: ${v.a}° and ${v.b}°. They add to ${m(`${v.a} + ${v.b} = ${v.a + v.b}`)}.`, `All three add to 180°: ${m(`180 − ${v.a + v.b} = ${180 - v.a - v.b}`)}`] },
      slips: (v) => [[v.a, 'That angle belongs to another corner. Match the letters in order.'], [v.b, 'That one’s already marked, at another corner.'], [v.a + v.b, 'That’s the two known angles together. Take it from 180°.'], [Math.abs(180 - v.a - v.b - v.a), 'Each angle counts once.']],
    },
    {
      kind: 'which rule', at: [0, 0, 1], tight: true,
      make(r) {
        const [one, two] = r.pick(PAIRS), rule = r.pick(['AA', 'SAS', 'SSS', 'No rule'] as const), f = r.pick(rule === 'SAS' ? FACTORS.slice(0, 2) : [[2, 1], ...FACTORS.slice(0, 5)] as const)
        const cos = (t: readonly number[], n: number) => { const [x, y, z] = [t[n], t[(n + 2) % 3], t[(n + 1) % 3]]; return Math.round((Math.acos((x * x + y * y - z * z) / (2 * x * y)) * 180) / Math.PI) }
        const k = r.int(0, 2), l = (k + 1) % 3, { small, big } = until(() => { const c = copies(r, f, 30), a = cos(c.small, k); return rule !== 'SAS' || (a >= 48 && a <= 78 && Math.min(...c.small) >= 9 && Math.max(...c.small) <= 1.7 * Math.min(...c.small)) ? c : null }), off = rule === 'No rule', t = off ? until(() => { const u = [...big], n = r.int(0, 2); u[n] += r.pick([-2, -1, 1, 2]); const s = [...u].sort((x, y) => x - y); return s[0] > 2 && s[0] + s[1] > s[2] * 1.12 && s[2] <= 32 ? u : null }) : big
        const { pts, angles: three } = scalene(r, true), at = rule === 'AA' ? sideBySide(one, two, pts, r.bool()) : scaledPair(r, one, two, small, t), size = (n: number) => (rule === 'AA' ? three[n] : cos(small, n))
        // Shown by angles alone, the second is drawn a little smaller.
        if (rule === 'AA') { const [[x0, y0], c] = [at[two[0]], r.pick([0.8, 0.86])]; for (const n of two) at[n] = [x0 + (at[n][0] - x0) * c, y0 + (at[n][1] - y0) * c] }
        const sides = rule === 'SSS' || off ? [0, 1, 2] : rule === 'SAS' ? [k, (k + 2) % 3] : [], angles = rule === 'AA' ? [k, l] : rule === 'SAS' ? [k] : []
        const why = { AA: 'AA needs two pairs of angles marked with the same size.', SAS: 'SAS needs two pairs of sides with one scale factor, and the angles between them equal.', SSS: 'SSS needs three pairs of sides that all have the same scale factor.', 'No rule': 'The parts that are marked do fit a rule: compare the matching sides, or the angles.' }
        return { q: `Which rule shows that these triangles are similar, if one does?`, v: { rule, s: sides.map((n) => `${small[n]}`), t: sides.map((n) => `${t[n]}`), a: angles.map((n) => `${size(n)}`), names: `${one} ${two}`, on: sides.map((n) => `${sideOf(one, n)} ${sideOf(two, n)}`) },
          fig: figure(matching(one, two), placed(at), [0, 1, 2].flatMap((n): FigureSide[] => [[sideOf(one, n), sides.includes(n) ? `${small[n]}` : ''], [sideOf(two, n), sides.includes(n) ? `${t[n]}` : '']]), angles.flatMap((n): FigureAngle[] => [[angleOf(one, n), deg(size(n))], [angleOf(two, n), deg(size(n))]])),
          right: { text: rule, why: 'It fits what’s marked.' }, wrong: (Object.keys(why) as (keyof typeof why)[]).filter((x) => x !== rule).map((x) => ({ text: x, why: why[x] })) }
      },
      steps(_, p) {
        const rule = str(p, 'rule'), [s, t, a, on] = ['s', 't', 'a', 'on'].map((k) => p.params[k] as string[]), ratio = s.map((x, i) => frac(Number(t[i]), Number(x))), line = (i: number) => `${on[i].split(' ').join(' to ')}: ${gcd(Number(s[i]), Number(t[i])) === 1 ? `${t[i]}/${s[i]}` : `${t[i]}/${s[i]} = ${showFrac(ratio[i])}`}`
        return rule === 'AA' ? [`Two angles are marked in each triangle: ${a.map(deg).join(' and ')} in both.`, 'Two pairs of equal angles are enough, because the third pair has to match as well.', `So the answer is: ${choice(p)}.`]
          : [`Divide each side of the second triangle by its match in the first. ${s.map((_x, i) => line(i)).join('. ')}.`, rule === 'No rule' ? 'Those aren’t all the same number, so it’s not a scaled copy.' : `That’s the same scale factor each time.${rule === 'SAS' ? ` And the angles between those sides are both ${a[0]}°.` : ' That’s all three pairs of sides.'}`, `So the answer is: ${choice(p)}.`]
      },
    },
  ])

// ---------- 18.10 Lengths in similar triangles ----------

/** From a known side to the one asked for, by the scale factor. */
const byFactor = (v: Vals, p: Problem): string[] => {
  const [one, two] = names(p).split(' '), f = frac(v.t, v.s), [from, to] = v.back ? [two, one] : [one, two], [x, y] = v.back ? [v.t, v.s] : [v.s, v.t], g = v.back ? frac(v.s, v.t) : f
  return [
    `The letters match in order, so ${sideOf(from, v.i)} goes with ${sideOf(to, v.i)}. That pair is known: ${x} and ${y}.`,
    `From ${from} to ${to}, every side is multiplied by the new one over the old one: ${over(y, x)}.`,
    `${sideOf(to, v.j)} goes with ${sideOf(from, v.j)}, which is ${v.known}.`, `Multiply it by the same number: ${m(`${v.known} × ${showFrac(g)} = ${v.ans}`)}`,
  ]
}
const factorSlips = (v: Vals): Wrong[] => { const [x, y] = v.back ? [v.t, v.s] : [v.s, v.t]; return [[frac(v.known * x, y), 'That’s the scale factor upside down. Check which triangle is the bigger one.'], [v.known + y - x, 'That adds the difference. In a scaled copy, sides are multiplied by the same number.'], [v.known, 'The two triangles are different sizes, so matching sides aren’t equal.'], [y, 'That’s the other side with a label.']] }
/** Two triangles with one matching pair known, and another pair half known: the side asked for is in the bigger one or in the smaller. */
function pairOf(r: R, f: readonly [number, number], most: number, bigger: boolean): Ask {
  const [one, two] = r.pick(PAIRS), { small, big } = copies(r, f, most), i = r.int(0, 2), j = (i + r.int(1, 2)) % 3, back = f[0] > f[1] !== bigger, at = scaledPair(r, one, two, small, big)
  const label = (t: string, n: number, len: readonly number[], asked: boolean): FigureSide => [sideOf(t, n), n === i ? `${len[n]}` : n === j ? (asked ? '?' : `${len[n]}`) : '']
  return { q: `${alike(one, two)} How long is ${sideOf(back ? one : two, j)}?`, v: { s: small[i], t: big[i], known: back ? big[j] : small[j], ans: back ? small[j] : big[j], back: back ? 1 : 0, i, j, names: `${one} ${two}` }, fig: figure(matching(one, two), at, [0, 1, 2].flatMap((n) => [label(one, n, small, back), label(two, n, big, !back)])), num: back ? small[j] : big[j] }
}
const WHOLE = [[2, 1], [3, 1], [2, 1], [1, 2], [1, 3]] as const
const S1810 = skill('ma.s18.10',
  'Finding a length you can’t measure from a scaled copy.',
  'In similar triangles, every side of one is the same number of times its match in the other. Find that scale factor from a pair of matching sides you know: new over old. Then multiply. Follow the letters to see which sides match, since one triangle may be turned around. Shadows work this way too, because the sun’s rays are all at one angle.',
  [
    { kind: 'bigger', at: [3, 0, 0], make: (r) => pairOf(r, r.pick(WHOLE), 24, true), steps: byFactor, slips: factorSlips },
    { kind: 'smaller', at: [2, 0, 0], make: (r) => pairOf(r, r.pick(WHOLE), 24, false), steps: byFactor, slips: factorSlips },
    { kind: 'bigger by a fraction', at: [0, 3, 0], make: (r) => pairOf(r, r.pick(FACTORS), 36, true), steps: byFactor, slips: factorSlips },
    { kind: 'smaller by a fraction', at: [0, 3, 0], make: (r) => pairOf(r, r.pick(FACTORS), 36, false), steps: byFactor, slips: factorSlips },
    {
      kind: 'shadow', at: [0, 4, 0],
      make(r) { const [h, s, S, H] = until(() => { const h = r.int(3, 8), s = r.int(2, 12), k = r.pick([2, 3, 4, 5, 6, 2.5, 1.5, 3.5]), S = s * k, H = h * k; return h !== s && Number.isInteger(S) && Number.isInteger(H) && H >= 9 && H <= 40 && h / s < 2.5 && s / h < 2 ? [h, s, S, H] : null }), [thing, what] = r.pick([['tree', 'post'], ['flagpole', 'stake'], ['shed', 'post'], ['light pole', 'sign'], ['wall', 'stick']]); return { q: `${h === 8 ? 'An' : 'A'} ${h} ft ${what} has ${an(s)} ${s} ft shadow when a ${thing} has ${an(S)} ${S} ft shadow. How many feet tall is the ${thing}?`, v: { h, s, S, H, thing, what }, num: H } },
      steps(v, p) { const f = frac(v.S, v.s); return [`The sun hits both at the same angle, so each one and its shadow make similar right triangles.`, `The ${str(p, 'thing')}’s shadow is ${over(v.S, v.s)} times the ${str(p, 'what')}’s.`, `Its height is ${N(f)} times the ${str(p, 'what')}’s height too: ${m(`${v.h} × ${showFrac(f)} = ${v.H}`)}`] },
      slips: (v) => [[v.h + v.S - v.s, 'That adds the difference between the shadows. Heights and shadows grow by multiplying.'], [frac(v.S * v.s, v.h), 'That’s upside down. Compare shadow with shadow, then height with height.'], [v.S, 'That’s the length of its shadow.']],
    },
    inside('one inside', false, 3), inside('the one inside', true, 2),
  ])

/** A small triangle inside a big one, by a line parallel to a side: the big one’s side is asked for, or the small one’s. */
function inside(kind: string, back: boolean, often: number): Way {
  return {
    kind, at: [0, 0, often], tight: true,
    make(r) {
      const t = trio(r), [A, B, C] = t, [D, E] = ['M', 'N'], [d, b, small, big] = until(() => { const [p, q] = r.pick([[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [3, 5]] as const), k = r.int(2, 7), n = r.int(2, 8), d = p * k, w = q * k, small = p * n, big = q * n; return d !== w - d && w <= 24 && big <= 27 && big < w * 1.6 && big > w * 0.5 && small !== d ? [d, w - d, small, big] : null })
      const w = d + b, side = until(() => { const s = r.int(Math.ceil(Math.max(w, big) * 0.75), Math.floor(Math.min(w + big, 30) * 0.95)); return Math.abs(big * big + s * s - w * w) < 2 * big * s * 0.75 && w * w + s * s - big * big < 2 * w * s * 0.85 ? s : null }), [x, y] = apex(big, w, side)
      const at = placed({ [A]: [x, y], [B]: [0, 0], [C]: [big, 0], [D]: midOf([x, y], [0, 0], d / w), [E]: midOf([x, y], [big, 0], d / w) }, r.pick([0, 0, 180]), r.bool())
      return { q: `How long is ${back ? D + E : B + C}?`, v: { d, b, small, big, back: back ? 1 : 0, names: t.join('') + D + E }, fig: figure(`Triangle ${A}${B}${C}, with ${D} on ${A}${B} and ${E} on ${A}${C}. A line joins ${D} to ${E}.`, at, [[A + D, `${d}`], [D + B, `${b}`], [D + E, back ? '?' : `${small}`, '>'], [B + C, back ? `${big}` : '?', '>'], [A + C]]), num: back ? small : big }
    },
    steps(v, p) {
      const [A, B, C, D, E] = names(p), w = v.d + v.b, f = v.back ? frac(v.d, w) : frac(w, v.d)
      return [`${D}${E} and ${B}${C} are parallel, so triangles ${A}${D}${E} and ${A}${B}${C} have the same angles. They’re similar.`, `Match the sides from ${A}: ${A}${D} is ${v.d}, and all of ${A}${B} is ${m(`${v.d} + ${v.b} = ${w}`)}.`, v.back ? `From big to small, put the small side on top: ${over(v.d, w)}. That’s what to multiply by.` : `From small to big, put the big side on top: ${over(w, v.d)}. That’s what to multiply by.`, `${v.back ? D + E : B + C} is ${m(`${v.back ? v.big : v.small} × ${showFrac(f)} = ${v.back ? v.small : v.big}`)}.`]
    },
    slips(v) { const [x, y] = v.back ? [v.b, v.d] : [v.d, v.b]; return [[frac((v.back ? v.big : v.small) * y, x), 'That compares one part with the other part. The big triangle’s side is both parts together.'], [v.back ? v.big - v.b : v.small + v.b, 'That adds or subtracts. In a scaled copy, sides are multiplied by the same number.'], [v.back ? v.big : v.small, 'The two parallel lines aren’t the same length: one belongs to a smaller triangle.']] },
  }
}

// ---------- 18.11 A line across a triangle ----------

/** Triangle ABC with M on AB and N on AC the same part of the way down from A. */
function cut(r: R, t: readonly string[], AB: number, AC: number, BC: number, part: number, rows: readonly (readonly [string, string?, string?])[], of?: string, up = true): Figure {
  const [A, B, C] = t, [x, y] = apex(BC, AB, AC)
  return figure(of ?? `Triangle ${A}${B}${C}, with M on ${A}${B} and N on ${A}${C}. A line joins M to N.`, placed({ [A]: [x, y], [B]: [0, 0], [C]: [BC, 0], M: midOf([x, y], [0, 0], part), N: midOf([x, y], [BC, 0], part) }, up ? r.pick([0, 0, 180]) : 0, r.bool()), rows.map(([on, text, marks]) => [on, text ?? '', marks ?? '']))
}
/** Three sides that make a triangle with room in it. */
const roomy = (AB: number, AC: number, r: R, even = false): number => until(() => { const c = r.int(Math.max(4, Math.abs(AB - AC) + 2), Math.min(AB + AC - 2, 40)), s = [AB, AC, c].sort((x, y) => x - y); return (!even || c % 2 === 0) && s[0] + s[1] > s[2] * 1.12 && s[0] * 3 > s[2] ? c : null })
const MIDDLES = (t: readonly string[]) => `Triangle ${t.join('')}, with M on ${t[0]}${t[1]} and N on ${t[0]}${t[2]}. A line joins M to N.`
const S1811 = skill('ma.s18.11',
  'Using a line across a triangle that’s parallel to one side.',
  'A line parallel to one side of a triangle cuts the other two sides in the same ratio. If it’s 2 to 3 down one side, it’s 2 to 3 down the other. When it joins the two midpoints it’s called a midsegment: parallel to the third side, and exactly half as long.',
  [
    {
      kind: 'midpoints', at: [1, 0, 0], tight: true,
      make(r) { const t = trio(r), [A, B, C] = t, AB = 2 * r.int(4, 10), AC = 2 * r.int(4, 10), BC = roomy(AB, AC, r, true), back = r.bool(); return { q: `How long is ${back ? B + C : 'MN'}?`, v: { BC, back: back ? 1 : 0, names: t.join('') }, fig: cut(r, t, AB, AC, BC, 0.5, [[`${A}M`, '', '|'], [`M${B}`, '', '|'], [`${A}N`, '', '||'], [`N${C}`, '', '||'], ['MN', back ? `${BC / 2}` : '?'], [B + C, back ? '?' : `${BC}`]], MIDDLES(t)), num: back ? BC : BC / 2 } },
      steps(v, p) { const [A, B, C] = names(p); return [`The marks show that M cuts ${A}${B} into two equal parts, and N does the same to ${A}${C}. So both are midpoints.`, `The line joining two midpoints is half as long as the third side, ${B}${C}.`, v.back ? `So ${B}${C} is twice MN: ${m(`2 × ${v.BC / 2} = ${v.BC}`)}` : `Half of it: ${m(`${v.BC}/2 = ${v.BC / 2}`)}`] },
      slips: (v) => (v.back ? [[v.BC / 2, 'They aren’t equal: MN is closer to the far corner, where the triangle is narrower.'], [frac(v.BC, 4), 'That’s half of MN. The third side is the longer one.']] : [[v.BC, 'They aren’t equal: MN is closer to the far corner, where the triangle is narrower.'], [2 * v.BC, 'That doubles it. MN is the shorter one.']]),
    },
    {
      kind: 'split', at: [0, 1, 0],
      make(r) {
        const t = trio(r), [A, B, C] = t, [p, q, k, l] = until(() => { const p = r.int(1, 5), q = r.int(1, 5), k = r.int(1, 7), l = r.int(1, 7); return p !== q && gcd(p, q) === 1 && k !== l && (p + q) * k >= 8 && (p + q) * l >= 8 && (p + q) * k <= 24 && (p + q) * l <= 24 && Math.max(k, l) / Math.min(k, l) < 2.2 && Math.min(p, q) * Math.min(k, l) >= 2 ? [p, q, k, l] : null }), four = [p * k, q * k, p * l, q * l], ask = r.int(0, 3), BC = roomy((p + q) * k, (p + q) * l, r), lab = (i: number) => (i === ask ? '?' : `${four[i]}`)
        return { q: `How long is ${[`${A}M`, `M${B}`, `${A}N`, `N${C}`][ask]}?`, v: { a: four[0], b: four[1], c: four[2], d: four[3], ask, names: t.join('') }, fig: cut(r, t, (p + q) * k, (p + q) * l, BC, p / (p + q), [[`${A}M`, lab(0)], [`M${B}`, lab(1)], [`${A}N`, lab(2)], [`N${C}`, lab(3)], ['MN', '', '>'], [B + C, '', '>']]), num: four[ask] }
      },
      steps(v, p) { const [A, B, C] = names(p), f = [v.a, v.b, v.c, v.d], on = [`${A}M`, `M${B}`, `${A}N`, `N${C}`], other = v.ask < 2 ? [2, 3] : [0, 1], mate = v.ask ^ 1, top = v.ask % 2, g = frac(f[other[top]], f[other[1 - top]]); return [`MN is parallel to ${B}${C}, so it cuts both sides in the same ratio.`, `Both parts of one side are known: ${on[other[top]]} is ${f[other[top]]} and ${on[other[1 - top]]} is ${f[other[1 - top]]}. So ${on[other[top]]} is ${over(f[other[top]], f[other[1 - top]])} times ${on[other[1 - top]]}.`, `${on[v.ask]} is that many times ${on[mate]}: ${m(`${f[mate]} × ${showFrac(g)} = ${f[v.ask]}`)}`] },
      slips(v) { const f = [v.a, v.b, v.c, v.d], other = v.ask < 2 ? [2, 3] : [0, 1], mate = f[v.ask ^ 1], x = f[other[v.ask % 2]], y = f[other[1 - (v.ask % 2)]]; return [[frac(mate * y, x), 'That’s the ratio upside down. Compare the parts in the same order on both sides.'], [mate + x - y, 'That adds the difference. The parallel line keeps the ratio, not the difference.'], [x, 'That part is on the other side of the triangle. The two sides aren’t the same length.']] },
    },
    {
      kind: 'whole side', at: [0, 0, 5],
      make(r) {
        const t = trio(r), [A, B, C] = t, [p, q, k, l] = until(() => { const p = r.int(1, 4), q = r.int(1, 4), k = r.int(2, 6), l = r.int(2, 6); return p !== q && gcd(p, q) === 1 && k !== l && (p + q) * k >= 10 && (p + q) * l >= 10 && (p + q) * k <= 24 && (p + q) * l <= 24 && Math.min(p, q) * Math.min(k, l) >= 3 ? [p, q, k, l] : null }), W = (p + q) * l, BC = roomy((p + q) * k, W, r), low = r.bool()
        return { q: `${A}${C} is ${W} long. How long is ${low ? `N${C}` : `${A}N`}?`, v: { a: p * k, b: q * k, W, ans: (low ? q : p) * l, low: low ? 1 : 0, names: t.join('') }, fig: cut(r, t, (p + q) * k, W, BC, p / (p + q), [[`${A}M`, `${p * k}`], [`M${B}`, `${q * k}`], [low ? `N${C}` : `${A}N`, '?'], [low ? `${A}N` : `N${C}`], ['MN', '', '>'], [B + C, '', '>']]), num: (low ? q : p) * l }
      },
      steps(v, p) { const [A, B, C] = names(p), w = v.a + v.b, part = v.low ? v.b : v.a, f = frac(part, w), on = v.low ? [`M${B}`, `N${C}`] : [`${A}M`, `${A}N`]; return [`MN is parallel to ${B}${C}, so it cuts both sides in the same ratio.`, `All of ${A}${B} is ${m(`${v.a} + ${v.b} = ${w}`)}, and ${on[0]} is ${over(part, w)} of it.`, `So ${on[1]} is the same part of ${A}${C}, which is ${v.W}: ${m(`${v.W} × ${showFrac(f)} = ${v.ans}`)}`] },
      slips(v) { const [x, y] = v.low ? [v.b, v.a] : [v.a, v.b]; return [[v.W - v.ans, 'That’s the other part of the side.'], [frac(v.W * x, y), 'That compares part with part. The length given is the whole side, so use both parts together.'], [v.W - y, 'That takes the same length off. The parallel line keeps the ratio, not the lengths.'], [v.W / 2, 'M isn’t the midpoint: the two parts beside it aren’t equal.']] },
    },
    {
      kind: 'x', at: [0, 0, 5], tight: true,
      make(r) { const t = trio(r, true), [A, B, C] = t, [a, b, c, d, x, s] = until(() => { const a = r.int(1, 3), b = r.int(1, 9), c = r.int(1, 6), d = signed(r, 0, 9), x = r.int(2, 12), s = a * x + b; return 2 * a !== c && 2 * s === c * x + d && s >= 5 && s <= 18 && s !== x ? [a, b, c, d, x, s] : null }), [AB, AC] = until(() => { const y = 2 * r.int(5, 16), z = 2 * r.int(5, 16), k = [y, z, 2 * s].sort((u, w) => u - w); return k[0] + k[1] > k[2] * 1.15 && 2 * s >= 0.75 * Math.max(y, z) ? [y, z] : null }); return { q: 'MN and the third side have labels. What is x?', v: { a, b, c, d, x, s, names: t.join('') }, fig: cut(r, t, AB, AC, 2 * s, 0.5, [[`${A}M`, '', '|'], [`M${B}`, '', '|'], [`${A}N`, '', '||'], [`N${C}`, '', '||'], ['MN', linear(a, b)], [B + C, linear(c, d)]], MIDDLES(t)), num: x } },
      steps(v, p) { const [, B, C] = names(p); return [`M and N are midpoints, so ${B}${C} is twice MN.`, `Twice ${m(linear(v.a, v.b))} is ${m(`2(${linear(v.a, v.b)}) = ${linear(2 * v.a, 2 * v.b)}`)}, so ${m(`${linear(2 * v.a, 2 * v.b)} = ${linear(v.c, v.d)}`)}.`, ...solveLine(2 * v.a, 2 * v.b, v.c, v.d, v.x)] },
      slips: (v) => [[v.s, 'That’s the length of MN. The question asks for x.'], [2 * v.s, 'That’s the length of the third side. The question asks for x.'], ...(v.c !== v.a ? [[frac(v.b - v.d, v.c - v.a), 'That makes the two lengths equal. The third side is twice the midsegment.'] as Wrong] : []), ...(v.a !== 2 * v.c ? [[frac(2 * v.d - v.b, v.a - 2 * v.c), 'That doubles the wrong one. The midsegment is the shorter one.'] as Wrong] : [])],
    },
  ])

// ---------- 18.12 Centers of a triangle ----------

const CENTERS = {
  Centroid: ['A centroid', 'three medians', 'each goes from a corner to the middle of the side across', 'It’s where a triangle cut from card would balance.'],
  Incenter: ['An incenter', 'three angle bisectors', 'each cuts an angle in half', 'It’s the same distance from all three sides, so a circle fits inside around it.'],
  Circumcenter: ['A circumcenter', 'three perpendicular bisectors', 'each cuts a side in half at a right angle', 'It’s the same distance from all three corners, so a circle around it goes through them.'],
  Orthocenter: ['An orthocenter', 'three altitudes', 'each goes from a corner straight to the side across, at a right angle', 'It’s where the triangle’s three heights cross.'],
} as const
type Center = keyof typeof CENTERS
const ASKED: readonly (readonly [Center, string])[] = [
  ['Centroid', 'Which center is where a triangle’s three medians meet?'], ['Centroid', 'Which center is where a triangle cut from card would balance?'], ['Centroid', 'Which center cuts each median into two parts, one twice as long as the other?'],
  ['Incenter', 'Which center is where a triangle’s three angle bisectors meet?'], ['Incenter', 'Which center is the same distance from all three sides?'], ['Incenter', 'Which center is the middle of the circle that just fits inside a triangle?'],
  ['Circumcenter', 'Which center is where the perpendicular bisectors of a triangle’s sides meet?'], ['Circumcenter', 'Which center is the same distance from all three corners?'], ['Circumcenter', 'Which center is the middle of the circle through a triangle’s three corners?'],
  ['Orthocenter', 'Which center is where a triangle’s three altitudes meet?'], ['Orthocenter', 'Which center is where a triangle’s three heights cross?'],
]
const S1812 = skill('ma.s18.12',
  'Knowing a triangle’s four centers and what each one is good for.',
  'Medians run from each corner to the middle of the side across. They meet at the centroid, the balance point, 2/3 of the way along from the corner. Lines that halve the angles meet at the incenter, equally far from every side. Lines that halve the sides at right angles meet at the circumcenter, equally far from every corner. The heights meet at the orthocenter.',
  [
    {
      kind: 'medians', at: [5, 0, 0], tight: true,
      make(r) {
        const t = trio(r), [A, B, C] = t, k = r.int(2, 11), ask = r.pick(['long', 'short', 'part'] as const), w = 3 * k * r.pick([1.1, 1.4, 1.7]) / 2, lean = r.pick([-0.3, -0.15, 0.2, 0.35]) * 3 * k, tall = Math.sqrt((3 * k) ** 2 - lean ** 2)
        const at = placed({ [A]: [lean, tall], [B]: [-w, 0], [C]: [w, 0], M: [0, 0], N: [(lean + w) / 2, tall / 2], G: [lean / 3, tall / 3] }, r.pick([0, 0, 180]), r.bool())
        const q = ask === 'part' ? `${A}M is ${3 * k} long. How long is ${A}G?` : `How long is ${ask === 'long' ? `${A}G` : 'GM'}?`
        return { q: `G is the centroid. ${q}`, v: { k, ask, names: t.join('') }, fig: figure(`Triangle ${A}${B}${C} with two of its medians, ${A}M and ${B}N, crossing at G.`, at, [[A + B], [A + C], [`${B}M`, '', '|'], [`M${C}`, '', '|'], [`${A}G`, ask === 'short' ? `${2 * k}` : '?'], ['GM', ask === 'long' ? `${k}` : ask === 'short' ? '?' : ''], [`${B}N`]]), num: ask === 'short' ? k : 2 * k }
      },
      steps(v, p) { const [A] = names(p), ask = str(p, 'ask'); return [`The centroid cuts each median into two parts. The part by the corner, ${A}G, is twice the part by the side, GM.`, ask === 'part' ? `So ${A}G is 2/3 of the whole median, ${A}M.` : ask === 'long' ? 'GM is known, so double it.' : `${A}G is known, so halve it.`, ask === 'part' ? `A third of ${3 * v.k} is ${v.k}, and two of those: ${m(`2 × ${v.k} = ${2 * v.k}`)}` : ask === 'long' ? `Twice as long: ${m(`2 × ${v.k} = ${2 * v.k}`)}` : `Half as long: ${m(`${2 * v.k}/2 = ${v.k}`)}`] },
      slips(v, p) { const ask = str(p, 'ask'); return ask === 'part' ? [[v.k, 'That’s the shorter part, by the side. The part by the corner is twice as long.'], [frac(3 * v.k, 2), 'The centroid isn’t the middle of the median. It’s 2/3 of the way down from the corner.']] : ask === 'long' ? [[v.k, 'The two parts aren’t equal. The one by the corner is twice as long.'], [3 * v.k, 'That’s the whole median. The question asks for the part by the corner.'], [frac(v.k, 2), 'The part by the corner is the longer one, so double.']] : [[4 * v.k, 'The part by the side is the shorter one, so halve.'], [2 * v.k, 'The two parts aren’t equal. The one by the side is half as long.'], [frac(2 * v.k, 3), 'A third is for the whole median. This is the longer part, so halve it.']] },
    },
    {
      kind: 'names', at: [4, 0, 0],
      make(r) { const i = r.int(0, ASKED.length - 1), [center, q] = ASKED[i]; return { q, v: { i }, right: { text: center, why: CENTERS[center][3] }, wrong: (Object.keys(CENTERS) as Center[]).filter((c) => c !== center).map((c) => ({ text: c, why: `${CENTERS[c][0]} is where the ${CENTERS[c][1]} meet: ${CENTERS[c][2]}.` })) } },
      same: (v) => ['center', v.i],
      steps(v, p) { const [c] = ASKED[v.i]; return [`${CENTERS[c][0]} is where a triangle’s ${CENTERS[c][1]} meet: ${CENTERS[c][2]}.`, CENTERS[c][3], `So the answer is: ${choice(p)}.`] },
    },
    {
      kind: 'average', at: [0, 5, 0],
      make(r) { const [xs, ys] = until(() => { const f = () => [signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 9)], xs = f(), ys = f(), s = (v: number[]) => v[0] + v[1] + v[2]; return s(xs) % 3 === 0 && s(ys) % 3 === 0 && Math.abs((xs[1] - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (ys[1] - ys[0])) >= 8 && [...xs, ...ys].some((v) => v < 0) ? [xs, ys] : null }), p = [0, 1, 2].map((i) => m(pt(xs[i], ys[i]))); return { q: `A triangle has corners ${p[0]}, ${p[1]} and ${p[2]}. What point is its centroid?`, v: { a: xs[0], b: xs[1], c: xs[2], d: ys[0], e: ys[1], f: ys[2] }, text: pt((xs[0] + xs[1] + xs[2]) / 3, (ys[0] + ys[1] + ys[2]) / 3), form: 'pair', letters: 'xy' } },
      steps(v) { const add = (xs: number[]) => xs.map((x, i) => (i ? `${x < 0 ? '−' : '+'} ${Math.abs(x)}` : N(x))).join(' '), sx = v.a + v.b + v.c, sy = v.d + v.e + v.f, line = add; return ['The centroid is the balance point, so each of its coordinates is the average of the three corners’.', `The x’s: ${m(`${line([v.a, v.b, v.c])} = ${N(sx)}`)}, and a third of that is ${N(sx / 3)}.`, `The y’s: ${m(`${line([v.d, v.e, v.f])} = ${N(sy)}`)}, and a third of that is ${N(sy / 3)}.`, `So it’s ${m(pt(sx / 3, sy / 3))}.`] },
      slips: (v) => [[pt(v.a + v.b + v.c, v.d + v.e + v.f), 'That adds the coordinates. Divide each sum by 3.'], [pt(frac(v.a + v.b + v.c, 2), frac(v.d + v.e + v.f, 2)), 'There are three corners, so divide by 3, not 2.'], [pt(frac(v.b + v.c, 2), frac(v.e + v.f, 2)), 'That’s the middle of one side. The centroid averages all three corners.']],
    },
    {
      kind: 'same distance', at: [0, 5, 0], tight: true,
      make(r) {
        const t = trio(r, true), [A, B, C] = t, [a, b, x, y] = until(() => { const a = r.int(2, 6), b = signed(r, 1, 11), x = r.int(2, 12), y = a * x + b; return y >= 6 && y <= 40 && y !== x ? [a, b, x, y] : null }), [p, q] = until(() => { const p = r.int(100, 122), q = r.int(105, 135); return 360 - p - q >= 105 && 360 - p - q <= 140 ? [p, q] : null }), at0 = r.pick([0, 180]) + r.int(-1, 1) * 8, first = r.bool()
        const at = placed({ O: [0, 0], [A]: polar(y, first ? at0 : at0 - p), [B]: polar(y, first ? at0 + p : at0), [C]: polar(y, (first ? at0 + p : at0) + q) })
        return { q: `O is the triangle’s circumcenter. O${A} and O${B} have labels. What is x?`, v: { a, b, x, y, names: t.join('') }, fig: figure(`Triangle ${A}${B}${C}, with O inside it. Lines join O to ${A} and to ${B}.`, at, [[A + B], [B + C], [A + C], [`O${A}`, first ? linear(a, b) : `${y}`], [`O${B}`, first ? `${y}` : linear(a, b)]]), num: x }
      },
      steps: (v, p) => { const [A, B] = names(p); return [`The circumcenter is the same distance from every corner, so O${A} and O${B} are equal.`, `So ${m(`${linear(v.a, v.b)} = ${v.y}`)}.`, `${v.b < 0 ? 'Add' : 'Take away'} ${Math.abs(v.b)}${v.b < 0 ? ' to' : ' from'} both sides: ${m(`${v.a}x = ${v.y - v.b}`)}.`, `Divide by ${v.a}: ${m(`x = ${v.x}`)}`] },
      slips: (v) => [[v.y, 'That’s the distance. The question asks for x.'], [frac(v.y + v.b, v.a), 'Check the plain number: to undo it, do the opposite on both sides.'], [frac(2 * v.y - v.b, v.a), 'That makes one distance twice the other, as with a centroid. From the circumcenter they’re equal.'], [frac(v.y - 2 * v.b, 2 * v.a), 'That makes one distance twice the other, as with a centroid. From the circumcenter they’re equal.']],
    },
    halfAngles('half angles', false, 3), halfAngles('half angles back', true, 2),
    {
      kind: 'square corner', at: [0, 0, 4],
      make(r) { const [x, y, w, h] = until(() => { const v = [signed(r, 0, 6), signed(r, 0, 6), 2 * signed(r, 1, 6), 2 * signed(r, 1, 6)]; return Math.abs(v[2]) !== Math.abs(v[3]) && Math.abs(v[0] + v[2]) <= 12 && Math.abs(v[1] + v[3]) <= 12 ? v : null }), ps = r.shuffle([pt(x, y), pt(x + w, y), pt(x, y + h)]).map(m); return { q: `A triangle has corners ${ps[0]}, ${ps[1]} and ${ps[2]}. What point is its circumcenter?`, v: { x, y, w, h }, text: pt(x + w / 2, y + h / 2), form: 'pair', letters: 'xy' } },
      steps(v) { const [a, b] = [pt(v.x + v.w, v.y), pt(v.x, v.y + v.h)]; return [`Two of its sides run straight across and straight up, so it has a right angle at ${m(pt(v.x, v.y))}.`, 'In a right triangle, the middle of the longest side is the same distance from all three corners. That’s the circumcenter.', `The longest side joins ${m(a)} and ${m(b)}.`, `Its middle is ${m(pt(v.x + v.w / 2, v.y + v.h / 2))}.`] },
      slips: (v) => [[pt(frac(3 * v.x + v.w, 3), frac(3 * v.y + v.h, 3)), 'That’s the average of the corners, which is the centroid.'], [pt(v.x, v.y), 'That’s the right-angle corner, where the heights meet.'], [pt(v.x + v.w / 2, v.y), 'That’s the middle of a shorter side. Use the longest one, across from the right angle.'], [pt(v.x, v.y + v.h / 2), 'That’s the middle of a shorter side. Use the longest one, across from the right angle.']],
    },
  ])

/** The incenter’s angle from the corner’s, or the corner’s from the incenter’s. */
function halfAngles(kind: string, back: boolean, often: number): Way {
  return {
    kind, at: [0, 0, often], tight: true,
    make(r) {
      const t = trio(r), [A, B, C] = t, a = 2 * r.int(17, 48), b = until(() => { const x = r.int(38, 100); return 180 - a - x >= 38 ? x : null }), c = 180 - a - b, [x, y] = apexBy(10, b, c), I = apexBy(10, b / 2, c / 2)
      return { q: `I is the incenter. How many degrees is angle ${back ? A : `${B}I${C}`}?`, v: { a, half: a / 2, back: back ? 1 : 0, names: t.join('') }, fig: figure(`Triangle ${A}${B}${C}, with I inside it. Lines join I to ${B} and to ${C}.`, placed({ [A]: [x, y], [B]: [0, 0], [C]: [10, 0], I }, r.pick([0, 0, 180]), r.bool()), [[A + B], [B + C], [A + C], [`${B}I`], [`${C}I`]], [[B + A + C, back ? '?' : deg(a)], [`${B}I${C}`, back ? deg(90 + a / 2) : '?']]), num: back ? a : 90 + a / 2 }
    },
    steps(v, p) {
      const [A, B, C] = names(p), big = 90 + v.half, rest = 180 - v.a, k = 180 - big
      return v.back ? [`I is on the lines that halve the angles at ${B} and ${C}.`, `In triangle ${B}I${C}, those two halves add to ${m(`180 − ${big} = ${k}`)}.`, `So the whole angles at ${B} and ${C} add to twice that: ${m(`2 × ${k} = ${rest}`)}.`, `The angle at ${A} is what’s left of 180°: ${m(`180 − ${rest} = ${v.a}`)}`]
        : [`The angles at ${B} and ${C} add to ${m(`180 − ${v.a} = ${rest}`)}.`, `I is on the lines that halve them, so in triangle ${B}I${C} the two small angles add to half of that: ${m(`${rest}/2 = ${k}`)}.`, `That leaves ${m(`180 − ${k} = ${big}`)} for angle ${B}I${C}.`]
    },
    slips: (v) => (v.back ? [[90 - v.half, 'That’s the two half angles together. Double it, then take it from 180°.'], [180 - 2 * v.half - 90, 'The angles at the other two corners are cut in half by the lines to I. Work with the halves first.'], [90 + v.half, 'That’s the angle at I. The one at the corner is narrower.']] : [[180 - v.a, 'That’s the two whole angles together. I’s lines cut them in half.'], [(180 - v.a) / 2, 'That’s the two half angles together. Take it from 180° for the angle at I.'], [2 * v.a, 'Doubling works for the center of the circle through the corners. This is the incenter.'], [v.a, 'The angle at I is wider than the one at the corner.']]),
  }
}

export const TRIANGLE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s18.05': S1805, 'ma.s18.07': S1807, 'ma.s18.09': S1809, 'ma.s18.10': S1810, 'ma.s18.11': S1811, 'ma.s18.12': S1812 }
