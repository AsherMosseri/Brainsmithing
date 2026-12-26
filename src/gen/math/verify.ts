// The check every math problem must pass. The answer has to match what the
// strand's checker works out from the prompt alone (check/), the prompt has to
// say what form is wanted, the answer has to be one the keypad can type, and
// the worked steps have to be true and end at the answer. Tests run it; the app
// doesn't ship it.

import { MAX_DIGITS, MAX_PLACES } from '../../app/keypad.ts'
import { SIX, TWO, wordsFor } from '../../app/mathpad.ts'
import { plain } from '../dec.ts'
import { evaluateFrac } from '../expr.ts'
import { picture, smallWidth, TALL, TALLEST } from '../../diagram/draw.ts'
import { markable, spotAt } from '../../diagram/mark.ts'
import { lookOf } from '../../diagram/plane.ts'
import { say, wordsOf } from '../../diagram/say.ts'
import { SMALL, WIDTH } from '../../diagram/sketch.ts'
import { cutOff, feq, fromDec, mixedParts, plainFrac, showFrac } from '../frac.ts'
import { equations } from '../mental/explain-lint.ts'
import { hasMath, parse, pieces, plainText, tryParse, WORD_ANSWERS } from './alg/expr.ts'
import { judge, solutions } from './alg/judge.ts'
import { asSum } from './alg/norm.ts'
import type { MathAnswer, MathForm } from './alg/types.ts'
import type { Diagram } from '../../diagram/types.ts'
import type { ChoiceAnswer } from '../mental/types.ts'
import { falseAlgebra } from './check/lines.ts'
import { isPoint, spell, tidy, type Checker } from './check/read.ts'
import { keysFor } from './check/typing.ts'
import { LINES_MAX, NUMBERED, STORY_MAX, storyParts } from './story.ts'
import type { MathGenerator, Problem } from './types.ts'

/** What the app's fonts can show, beyond letters and digits. */
const GLYPHS = /^[A-Za-z0-9 \u00a0.,:;?()[\]+−±×÷·=<>≤≥^|/%$√²³π°…_’“”-]*$/
/** θ and ⟨ ⟩ are only ever inside algebra, which is drawn in a font of its own that has them. */
const drawnOnly = (s: string, raw: string): string => (pieces(raw).some((x) => 'text' in x && /[θ⟨⟩]/.test(x.text)) ? s : s.replace(/[θ⟨⟩]/g, ''))
const BROKEN = /NaN|undefined|Infinity|null|\+ −|− −|−−|\+ \+|(?<![\d,._])0\d|\(\)| {2}|\d\.(?=\d*[a-wyz])/

export function verify(g: MathGenerator, p: Problem, truth: Checker | undefined, opts: { steps?: boolean } = {}): string[] {
  const errs: string[] = []
  const err = (m: string) => errs.push(`${g.id} T${p.tier} "${p.prompt}": ${m}`)
  if (p.tech !== g.id) err(`made for ${p.tech}`)
  if (!Number.isFinite(p.b)) err('b is not finite')
  if (p.decoy) err('math has no decoys')
  const text = (raw: string, what: string) => {
    // A factorial, the one use for "!" here.
    const s = plainText(raw).replace(/(?<=\d)!/g, '')
    if (BROKEN.test(p.answer.kind === 'math' && (p.answer.form === 'slope' || p.answer.form === 'exact-value') ? s.replace(/\b(is|say) undefined\b/g, '$1') : s)) err(`${what} is malformed: ${s}`)
    if (!GLYPHS.test(drawnOnly(s, raw))) err(`${what} has a character the fonts lack: ${s}`)
    if (/bracket/i.test(s)) err(`${what} says bracket, not parentheses: ${s}`)
  }
  text(p.math ?? p.prompt, 'the prompt')
  if (p.math !== undefined && plainText(p.math) !== p.prompt) err('the prompt and its display don’t match')
  const story = storyParts(p), lines = story ? story.story.split(NUMBERED) : [], max = lines.length > 1 ? LINES_MAX : story ? STORY_MAX : 110
  if (p.prompt.length > max) err(`prompt is ${p.prompt.length} characters`)
  if (story) {
    // One to three sentences, one more when it has a number that isn't needed, then one question.
    const before = lines[0] ? lines[0].split(/(?<=\.) (?=[A-Z0-9])/).length : 0
    if (before > ((p.params.more ?? p.params.x) ? 4 : 3)) err(`${before} sentences before the question`)
    if (!/^[A-Z][^?]*\?$/.test(story.ask.replace(/ List every one\.$/, '')) || story.story.includes('?')) err('doesn’t end in one question')
    if (lines.slice(1).some((x, i) => !x.startsWith(`(${i + 1}) `))) err('has lines out of order')
  }
  if (!truth) { err('has no checker'); return errs }

  // 1. The answer, worked out again from the words on screen.
  let right: ReturnType<Checker>
  try { right = truth(p.prompt, wordsOf(p), p.answer.kind === 'choice' ? p.answer.options.map((o) => o.text) : undefined) } catch (e) { err(String(e)); return errs }
  const a = p.answer
  if (a.kind === 'math' || typeof right === 'function') {
    if (a.kind !== 'math' || typeof right !== 'function' || !right(a.text)) err(`the answer ${a.kind === 'math' ? a.text : a.kind} is wrong`)
    else for (const m of algebraForm(p.prompt, a)) err(m)
  } else if (a.kind === 'choice' || typeof right === 'string') {
    if (a.kind !== 'choice' || right !== a.text) err(`the choice ${a.kind === 'choice' ? a.text : a.kind} is wrong: ${typeof right === 'string' ? right : typeof right}`)
    else for (const m of choiceForm(p.tier, a, opts.steps !== false)) err(m)
  } else if (a.kind === 'yesno' || typeof right === 'boolean') {
    if (a.kind !== 'yesno' || right !== a.value) err('the yes/no answer is wrong')
  } else if (isPoint(right)) {
    if (a.kind !== 'spot' || !a.up || !feq(right.value, a.value) || !feq(right.up, a.up)) err('the point is wrong')
  } else if (a.kind === 'near') {
    if (!feq(right, fromDec(a.value))) err(`about ${plain(a.value)}, but the prompt gives ${plainFrac(right)}`)
    if (Number(plain(a.lo)) * 3 > Number(plain(a.value)) || Number(plain(a.hi)) < Number(plain(a.value)) * 3) err('turns down a guess within 3 times')
    if (!/^About how many|\babout how many/i.test(p.prompt)) err('doesn’t ask for an estimate')
    if (plain(a.hi).length > MAX_DIGITS) err('too long to type')
  } else if (a.kind === 'num' && a.cut) {
    if (!feq(fromDec(cutOff(right, a.places)), fromDec(a.value))) err(`answer ${plain(a.value)} but it's ${showFrac(right)}`)
    if (!p.prompt.includes(`cut off after ${a.places} places`)) err('doesn’t say where to cut off')
  } else {
    const v = a.kind === 'num' ? fromDec(a.value) : a.value
    if (!feq(right, v)) err(`answer ${plainFrac(v)} but the prompt gives ${plainFrac(right)}`)
  }

  // 2. The form: said in the prompt, and one the keypad can type.
  if (a.kind === 'num') {
    const s = plain(a.value).replace('-', '')
    if (s.replace('.', '').length > MAX_DIGITS || a.value.s > MAX_PLACES) err(`${s} can't be typed`)
    if (a.value.s > 0 && !/as a decimal|percent|in dollars|\d\.\d|nearest tenth/.test(p.prompt)) err('doesn’t say it wants a decimal')
  } else if (a.kind === 'frac') {
    if (a.value.q === 1n) err('a whole number, so there’s no fraction to write')
    if (!/as an? (improper )?fraction|in lowest terms|^Which is (bigger|smaller), /.test(p.prompt)) err('doesn’t ask for a fraction')
    if (plainFrac(a.value).replace(/\D/g, '').length > MAX_DIGITS) err('too long to type')
  } else if (a.kind === 'mixed') {
    const { whole, part } = mixedParts(a.value)
    if (whole === 0n || part.p === 0n) err('not a mixed number')
    if (!/as a mixed number/.test(p.prompt)) err('doesn’t ask for a mixed number')
  }

  if (a.kind === 'spot') {
    if (!markable(p.diagram) || !spotAt(p.diagram, a.up ? `(${plainFrac(a.value)}, ${plainFrac(a.up)})` : plainFrac(a.value))) err('the answer isn’t a place on the picture')
    if (!/^Mark /.test(p.prompt)) err('doesn’t ask for a mark')
  }

  // 3. The working, and the mistakes it knows.
  if (opts.steps === false) return errs
  const steps = g.steps(p), last = steps.at(-1)
  if (!last) err('no steps')
  for (const s of steps) {
    text(s.text, 'a step')
    for (const m of hasMath(s.text) ? falseAlgebra(s.text, p, steps.map((x) => x.text)) : falseEquations(s.text)) err(m)
  }
  if (last && a.kind === 'num' && !(last.value && feq(fromDec(last.value), fromDec(a.value)))) err('the last step doesn’t carry the answer')
  if (last && (a.kind === 'frac' || a.kind === 'mixed') && !(last.frac && feq(last.frac, a.value))) err('the last step doesn’t carry the answer')
  if (last && a.kind === 'near') { const at = Number(/([\d,]+)\D*$/.exec(last.text)?.[1].replace(/,/g, '')); if (!(at >= Number(plain(a.lo)) && at <= Number(plain(a.hi)))) err('the working’s estimate isn’t close enough') }
  if (last && a.kind === 'choice' && !last.text.includes(a.text)) err(`the last step doesn’t name ${a.text}: ${last.text}`)
  if (last && a.kind === 'math' && !givesAnswer(last.text, a)) err(`the last step doesn’t give the answer ${a.text}: ${last.text}`)
  for (const x of g.mistakes?.(p) ?? []) {
    text(x.note, 'a mistake’s note')
    if (!WORD_ANSWERS.has(x.text) && !tryParse(x.text)) err(`can’t read the mistake ${x.text}`)
  }
  for (const x of g.slips?.(p) ?? []) {
    text(x.note, 'a slip’s note')
    for (const m of falseEquations(x.note)) err(m)
  }
  return errs
}

/** Four different choices, one of them right, each with a sentence about it. */
function choiceForm(tier: number, a: ChoiceAnswer, close: boolean): string[] {
  const out: string[] = [], seen = a.options.map((o) => (o.graph ? say(o.graph) : o.text))
  if (tier === 2) out.push('a choice at the tier checks use')
  if (a.options.length !== 4 || new Set(seen).size !== 4) out.push('not four different choices')
  // By what they come to for every seed, and by the marks themselves for the ones looked at closely (drawing takes longer).
  const graphs = a.options.flatMap((o) => (o.graph ? [o.graph] : [])), looks = [...(close ? [graphs.map(drawnAs)] : []), graphs.map((g) => (g.kind === 'grid' ? lookOf(g) : JSON.stringify(g)))]
  if (looks.some((x) => new Set(x).size !== x.length)) out.push('two choices draw the same picture')
  for (const o of a.options) if (!/^[A-Z√0-9`].*\.$/.test(o.why)) out.push(`a choice says nothing about itself: ${o.why}`)
  return out
}

/** A small graph as it's drawn, whatever order its marks go on in and whichever end each starts from. A line's letter doesn't count: the same two lines with their names swapped are the same graph. */
export function drawnAs(d: Diagram): string {
  const at = (p: readonly number[]) => p.map((n) => Math.round(n * 10) / 10 + 0).join(), marks = picture(d, TALL, smallWidth(d)).marks
  return marks.map((m) => {
    if (m.t === 'text') return /^[A-Z]$/.test(m.text) ? '' : `${m.text} ${at(m.at)}`
    if (m.t !== 'path') return JSON.stringify(m)
    const pts = m.pts.map(at), way = m.close !== undefined || m.ink === null ? [...pts].sort().join(' ') : [pts.join(' '), [...pts].reverse().join(' ')].sort()[0]
    return `${m.ink} ${m.fill ?? ''} ${way}`
  }).sort().join('\n')
}

/** Everything a picture must be: the right size, with every label readable and clear of the lines, and in words as well. */
export function verifyPicture(p: Problem): string[] {
  const graphs = p.answer.kind === 'choice' ? p.answer.options.flatMap((o) => (o.graph ? [o.graph] : [])) : []
  return [...(p.diagram ? verifyOne(p, p.diagram) : []), ...graphs.flatMap((d) => verifyOne(p, d, smallWidth(d)))]
}
function verifyOne(p: Problem, d: Diagram, wide = WIDTH): string[] {
  const errs: string[] = [], err = (m: string) => errs.push(`${p.tech} T${p.tier} ${JSON.stringify(d)}: ${m}`)
  const words = say(d), high = p.answer.kind === 'spot' ? TALLEST : TALL, pic = picture(d, high, wide)
  if (pic.crowded.length) err(`labels with no clear place: ${pic.crowded.join(', ')}`)
  if (pic.w !== wide || pic.h > high || pic.h < 40) err(`${pic.w} by ${pic.h}`)
  if (JSON.stringify(d).length > 400) err('too much data')
  if (BROKEN.test(words) || !GLYPHS.test(words)) err(`its words are malformed: ${words}`)
  if (words.length > (d.kind === 'grid' && (d.curve || d.plots) && d.lines ? 760 : 540)) err(`its words are ${words.length} characters`)
  // The scale's own numbers are counted in the words, not listed.
  const scaled = d.kind === 'grid' || d.kind === 'polar' || d.kind === 'protractor' || d.kind === 'chart' || d.kind === 'scatter'
  for (const m of pic.marks) {
    if (m.t !== 'text') continue
    if (m.size < SMALL) err(`"${m.text}" is too small`)
    if (!GLYPHS.test(m.text)) err(`"${m.text}" has a character the fonts lack`)
    if (!(scaled && /^−?[\d,.]*(?:π(?:\/\d+)?)?$/.test(m.text)) && m.text !== 'x' && m.text !== 'y' && !m.text.split(': ').every((x) => words.includes(x))) err(`"${m.text}" isn't in its words`)
  }
  return errs
}

/** Any "a = b" between numbers that isn't true. A side with a letter or a "…" in it isn't arithmetic, so it's left alone. */
export function falseEquations(raw: string): string[] {
  const out: string[] = []
  const s = tidy(raw).replace(/\$/g, '').replace(/cube root of (\d+)/g, (_, x: string) => `${Math.round(Math.cbrt(Number(x)))}`)
  if (/[…?]|[a-z] =|= [a-z]|\d[a-z] /.test(s)) return out
  for (const [l, r] of equations(spellSafe(s))) {
    // "= 4 of them": the side stops at the number.
    const a = l.replace(/^[\s.,;:]+|[\s.,;:]+$/g, ''), b = r.replace(/^[\s.,;:]+|[\s.,;:]+$/g, '').replace(/ of$/, '')
    if (!/\d/.test(a) || !/\d/.test(b)) continue
    try { if (!feq(evaluateFrac(a), evaluateFrac(b))) out.push(`a false line: ${raw}`) } catch { out.push(`can't read "${a} = ${b}" in: ${raw}`) }
  }
  return out
}
function spellSafe(s: string): string { try { return spell(s) } catch { return s } }

/** How each form is asked for. */
const ASKS: Record<MathForm, RegExp> = {
  simplest: /^(Simplify|Expand|Add|Subtract|Write|Multiply)|simplify|in simplest form|in terms of π/, standard: /standard form/, factored: /^Factor|factored form/, gcf: /^Factor out/,
  power: /positive exponents|^Simplify|as one power/, exponent: /power of/, base: /as one power/, radical: /simplest (radical )?form|[Ss]implify/, scientific: /scientific notation/, vertex: /in the form/,
  formula: /^Solve .* for \w\.$/, inequality: /^Solve .*[<>≤≥]|What inequality/, solutions: /^Solve/, solution: /^Solve/,
  any: /[Ww]hat expression/, set: /domain|range|List every one\.$/, pair: /point|as \((x, y(, z)?|h, k)\)/, system: /as \(x, y\)/, points: /every solution as \(x, y\)/, slope: /slope/,
  line: /equation/, 'slope-int': /slope-intercept form|starting with y =/, 'point-slope': /point-slope form/, 'standard-line': /standard form, Ax \+ By = C, with no fractions/,
  limit: /limit|∞/, rule: /derivative|What is [a-z](’)?\(x\)|what is [a-z](’)?\(x\)/, antiderivative: /\+ C\b/,
  'exact-value': /exact value/, trig: /^Simplify|as short|one trig function/, wave: /equation/, vector: /vector|⟨|What is [uvw \d+−()·]+\?$/, polar: /polar coordinates/,
  complex: /as `?a \+ bi|^(Simplify|Add|Subtract|Multiply) /, matrix: /matrix/,
  'one-log': /as one log\.$/, logs: /as a sum or difference of logs/, 'log-base': /using (natural|common) logs only/, 'log-solutions': /^Solve .*exact/, 'log-eq': /as an equation with a log\.$/, 'power-eq': /as an equation with an exponent\.$/, span: /interval notation/, between: /as an inequality/,
  circle: /as \(x − h\)² \+ \(y − k\)² = r²/, curve: /equation/, rational: /[Ss]implify|as one fraction|[Ww]hat expression/, quotient: /^Divide|[Ww]hat is .* divided by/, region: /inequality/, 'region-y': /^Solve .* for y\.$/, interval: /^Solve|as an inequality/, 'interval-any': /^Solve|as an inequality/,
}
/** An algebra answer that isn't in its own form, that the prompt doesn't ask for, or that the pad can't type. */
function algebraForm(prompt: string, a: MathAnswer): string[] {
  const out: string[] = []
  if (!ASKS[a.form].test(prompt)) out.push(`doesn’t ask for ${a.form}`)
  const v = judge(a, a.text)
  if (v !== 'right') out.push(`its own answer ${a.text} is ${v}`)
  if (WORD_ANSWERS.has(a.text)) { if (!wordsFor(a).includes(a.text)) out.push(`no button says ${a.text}`); return out }
  const letters = new Set(a.text.replace(/ or |infinity|log|ln|(?:arc)?(?:sin|cos|tan)|csc|sec|cot/g, ' ').match(/[A-Za-zθ]/g) ?? [])
  for (const x of letters) if (!a.letters.includes(x)) out.push(`no key for ${x}`)
  for (const [f] of a.text.matchAll(/(?:arc)?(?:sin|cos|tan)|csc|sec|cot/g)) if (!a.letters.includes(SIX) && !(a.letters.includes(TWO) && /^(sin|cos)$/.test(f))) out.push(`no key for ${f}`)
  if ((keysFor(a.text)?.length ?? 0) > 60) out.push('too long to type')
  if (a.form === 'factored') for (const f of a.text.match(/\([^()]+\)/g) ?? []) if (splits(f)) out.push(`${f} still factors`)
  if (a.form === 'solutions' && solutions(parse(a.text), 'x') === null) out.push('not a set of solutions')
  return out
}
/** Whether a quadratic or cubic factor has a rational root, so isn't fully factored. A second letter is set to 1, which keeps any root of a form like 2x² − 5xy + 3y². */
function splits(factor: string): boolean {
  const had = SPLITS.get(factor)
  if (had !== undefined) return had
  const poly = asSum(parse(factor))
  const at = [0, 0, 0, 0]
  let n = 0, v = !poly
  for (const t of poly?.values() ?? []) { const d = Number(t.m.get('x')?.p ?? 0n); if (d > 3) { v = true; break }; at[d] += Number(t.c.p); n = Math.max(n, d) }
  // A rational root's top divides the plain number and its bottom divides the leading one.
  if (!v && n >= 2) {
    const divides = (a: number) => Array.from({ length: Math.abs(a) }, (_, i) => i + 1).filter((d) => a % d === 0)
    v = at[0] === 0 || divides(at[0]).some((top) => divides(at[n]).some((q) => [top, -top].some((r) => at.slice(0, n + 1).reduce((s, c, d) => s + c * r ** d * q ** (n - d), 0) === 0)))
  }
  SPLITS.set(factor, v)
  return v
}
const SPLITS = new Map<string, boolean>()
/** Whether a line ends at the answer: all of its last piece of algebra, or one side of an "=" in it. */
function givesAnswer(line: string, a: MathAnswer): boolean {
  if (WORD_ANSWERS.has(a.text)) return line.includes(a.text)
  const last = pieces(line).flatMap((x) => ('math' in x ? [x.math] : [])).at(-1)
  return last !== undefined && (judge(a, last) === 'right' || last.split(' = ').some((x) => judge(a, x) === 'right'))
}
