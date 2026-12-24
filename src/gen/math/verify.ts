// The check every math problem must pass. The answer has to match what the
// strand's checker works out from the prompt alone (check/), the prompt has to
// say what form is wanted, the answer has to be one the keypad can type, and
// the worked steps have to be true and end at the answer. Tests run it; the app
// doesn't ship it.

import { MAX_DIGITS, MAX_PLACES } from '../../app/keypad.ts'
import { plain } from '../dec.ts'
import { evaluateFrac } from '../expr.ts'
import { cutOff, feq, fromDec, mixedParts, plainFrac, showFrac } from '../frac.ts'
import { equations } from '../mental/explain-lint.ts'
import { spell, tidy, type Checker } from './check/read.ts'
import { STORY_MAX, storyParts } from './story.ts'
import type { MathGenerator, Problem } from './types.ts'

/** What the app's fonts can show, beyond letters and digits. */
const GLYPHS = /^[A-Za-z0-9 \u00a0.,:;?()+−×÷=<>/%$√²³π…_’“”-]*$/
const BROKEN = /NaN|undefined|Infinity|null|\+ −|− −|−−|\+ \+|(?<![\d,._])0\d|\(\)| {2}|\d\.(?=\d*[a-z])/

export function verify(g: MathGenerator, p: Problem, truth: Checker | undefined, opts: { steps?: boolean } = {}): string[] {
  const errs: string[] = []
  const err = (m: string) => errs.push(`${g.id} T${p.tier} "${p.prompt}": ${m}`)
  if (p.tech !== g.id) err(`made for ${p.tech}`)
  if (!Number.isFinite(p.b)) err('b is not finite')
  if (p.decoy) err('math has no decoys')
  const text = (s: string, what: string) => {
    if (BROKEN.test(s)) err(`${what} is malformed: ${s}`)
    if (!GLYPHS.test(s)) err(`${what} has a character the fonts lack: ${s}`)
  }
  text(p.prompt, 'the prompt')
  const story = storyParts(p), max = story ? STORY_MAX : 110
  if (p.prompt.length > max) err(`prompt is ${p.prompt.length} characters`)
  if (story) {
    // One to three sentences, one more when it has a number that isn't needed, then one question.
    const before = story.story.split(/(?<=\.) (?=[A-Z0-9])/).length
    if (before > (p.params.x ? 4 : 3)) err(`${before} sentences before the question`)
    if (!/^[A-Z][^?]*\?$/.test(story.ask) || story.story.includes('?')) err('doesn’t end in one question')
  }
  if (!truth) { err('has no checker'); return errs }

  // 1. The answer, worked out again from the words on screen.
  let right: ReturnType<Checker>
  try { right = truth(p.prompt) } catch (e) { err(String(e)); return errs }
  const a = p.answer
  if (a.kind === 'yesno' || typeof right === 'boolean') {
    if (a.kind !== 'yesno' || right !== a.value) err('the yes/no answer is wrong')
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
    if (a.value.s > 0 && !/as a decimal|percent|in dollars|\d\.\d/.test(p.prompt)) err('doesn’t say it wants a decimal')
  } else if (a.kind === 'frac') {
    if (a.value.q === 1n) err('a whole number, so there’s no fraction to write')
    if (!/as an? (improper )?fraction|in lowest terms|^Which is (bigger|smaller), /.test(p.prompt)) err('doesn’t ask for a fraction')
    if (plainFrac(a.value).replace(/\D/g, '').length > MAX_DIGITS) err('too long to type')
  } else if (a.kind === 'mixed') {
    const { whole, part } = mixedParts(a.value)
    if (whole === 0n || part.p === 0n) err('not a mixed number')
    if (!/as a mixed number/.test(p.prompt)) err('doesn’t ask for a mixed number')
  }

  // 3. The working, and the mistakes it knows.
  if (opts.steps === false) return errs
  const steps = g.steps(p), last = steps.at(-1)
  if (!last) err('no steps')
  for (const s of steps) {
    text(s.text, 'a step')
    for (const m of falseEquations(s.text)) err(m)
  }
  if (last && a.kind === 'num' && !(last.value && feq(fromDec(last.value), fromDec(a.value)))) err('the last step doesn’t carry the answer')
  if (last && (a.kind === 'frac' || a.kind === 'mixed') && !(last.frac && feq(last.frac, a.value))) err('the last step doesn’t carry the answer')
  for (const x of g.slips?.(p) ?? []) {
    text(x.note, 'a slip’s note')
    for (const m of falseEquations(x.note)) err(m)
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
