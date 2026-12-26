// The independent check every generated item must pass. It recomputes the
// answer from the item's canonical expression with a separate exact
// evaluator, never through the generator or the trick's steps.

import { DAYS, showSpan } from '../answers.ts'
import { eq, plain, show, type Dec } from '../dec.ts'
import { evaluateFrac } from '../expr.ts'
import { cutOff, feq, showFrac, toDec, type Frac } from '../frac.ts'
import type { Problem, Step, Technique } from './types.ts'

export function verify(t: Technique, p: Problem): string[] {
  const errs: string[] = []
  const err = (m: string) => errs.push(`${t.id} T${p.tier}${p.decoy ? ' decoy' : ''} "${p.prompt}": ${m}`)
  if (p.tech !== t.id) err(`tech is ${p.tech}`)
  if (!Number.isFinite(p.b)) err('b is not finite')
  if (/NaN|undefined|Infinity|\+ −|− −|−−|\+ \+|\$\$/.test(p.prompt)) err('malformed prompt')

  const steps = t.steps(p)
  if (steps.some((s) => /NaN|undefined/.test(s.text))) err('malformed step')
  if (t.applies(p) === p.decoy) err(`applies() is ${t.applies(p)} on a ${p.decoy ? 'decoy' : 'normal item'}`)
  if (p.answer.kind === 'near' || p.answer.kind === 'day' || p.answer.kind === 'span') return [...errs, ...guess(p, steps).map((m) => `${t.id} T${p.tier} "${p.prompt}": ${m}`)]

  let exact: Frac
  try { exact = evaluateFrac(p.expr) } catch (e) { err(`expr: ${(e as Error).message}`); return errs }

  if (p.answer.kind === 'num') {
    const { value, places, cut } = p.answer
    const ends = endsAsDecimal(exact.q)
    if (cut && ends) err('cut off, but the decimal ends')
    if (!cut && !ends) { err(`the answer never ends (${showFrac(exact)}) and isn't marked as cut off`); return errs }
    const truth = cut ? cutOff(exact, places) : toDec(exact)
    if (!eq(truth, value)) err(`answer ${show(value)} but expr gives ${show(truth)}`)
    try { plain(value, places) } catch { err(`answer needs more than ${places} places`) }
    // The prompt has to say so when a cut-off decimal is wanted, and how long.
    if (cut && !p.prompt.endsWith(`cut off after ${places} places`)) err('the prompt doesn’t say where to cut off')
    const last = steps.findLast((s) => s.value)
    if (!last || !eq(last.value!, value)) err(`steps end at ${last ? show(last.value!) : 'nothing'}`)
  } else if (p.answer.kind === 'frac') {
    const { value } = p.answer
    if (!feq(exact, value)) err(`answer ${showFrac(value)} but expr gives ${showFrac(exact)}`)
    if (exact.p !== value.p || exact.q !== value.q) err('answer isn’t in lowest terms')
    if (value.q === 1n) err('a whole number, so there’s no fraction to write')
    if (!/ (as a fraction|in lowest terms)$|^Which is bigger, /.test(p.prompt)) err('the prompt doesn’t ask for a fraction')
    const last = steps.findLast((s) => s.frac)
    if (!last || !feq(last.frac!, value)) err(`steps end at ${last ? showFrac(last.frac!) : 'nothing'}`)
    if (steps.some((s) => s.slip && feq(s.slip, value))) err('a slip that gives the right answer')
  } else if ('claimed' in p.params) {
    const claimed = BigInt(String(p.params.claimed))
    const passes = exact.q === 1n && (exact.p - claimed) % 9n === 0n
    if (passes !== p.answer.value) err('yes/no answer disagrees with mod-9 check')
    // Asked whether a sum passes the check, a decoy's answer is just what the check gives.
    if (p.decoy) err('a yes/no decoy is answered by the check itself, so it tests nothing')
    // Only the check should give a wrong sum away, not its size.
    const xs = (p.params.xs as string[]).map((x) => BigInt(x))
    if (String(claimed).length !== String(exact.p).length || xs.some((x) => claimed <= x)) err('the claimed sum is wrong by size alone')
  } else {
    // "Is 534 divisible by 3?": the expression divides them, and a whole number means yes.
    if ((exact.q === 1n) !== p.answer.value) err(`yes/no answer disagrees with ${showFrac(exact)}`)
    if (p.decoy) err('a yes/no decoy is answered by the check itself, so it tests nothing')
  }
  return errs
}

/** The three kinds that aren't one exact number: a range, a weekday and a length of time. */
function guess(p: Problem, steps: readonly Step[]): string[] {
  const errs: string[] = [], a = p.answer, last = steps.at(-1)?.text ?? ''
  if (a.kind === 'day') {
    // The key is the computer's own calendar, never the trick.
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(p.expr)
    if (!m) return [`expr isn’t a date: ${p.expr}`]
    const at = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
    if (at.toISOString().slice(0, 10) !== p.expr) errs.push(`no such date: ${p.expr}`)
    if (at.getUTCDay() !== a.value) errs.push(`answer ${DAYS[a.value]} but the calendar says ${DAYS[at.getUTCDay()]}`)
    if (last.match(/[A-Z][a-z]+day\b/g)?.at(-1) !== DAYS[a.value]) errs.push(`steps end at "${last}"`)
    return errs
  }
  if (a.kind === 'span') {
    // "(6:15 + 24:00) − 22:40", as minutes.
    const min = evaluateFrac(p.expr.replace(/(\d+):(\d\d)/g, '($1 × 60 + $2)'))
    if (min.q !== 1n || Number(min.p) !== a.value) errs.push(`answer ${a.value} minutes but expr gives ${showFrac(min)}`)
    if (a.value < 1 || a.value >= 1440) errs.push('not a length within a day')
    if (!last.includes(showSpan(a.value))) errs.push(`steps end at "${last}"`)
    return errs
  }
  if (a.kind !== 'near') return ['not one of these']
  // The words on the screen say what counts, so the range is worked out again from them.
  const said = /^Within ([\d.]+)(%| degrees?|) counts[.,]/.exec(a.close)
  if (!said) return [`how close isn’t said: "${a.close}"`]
  const [truth, slack] = truthOf(p.expr), lo = num(a.lo), hi = num(a.hi), v = num(a.value)
  const by = said[2] === '%' ? (truth * Number(said[1])) / 100 : Number(said[1])
  if (!(truth > 0)) errs.push(`the truth is ${truth}`)
  if (Math.abs(v - truth) > 0.5 / 10 ** a.places + slack) errs.push(`value ${v} but the truth is ${truth}`)
  const same = Math.abs(v - truth) <= slack
  if ((a.exact ?? false) !== same) errs.push('says it’s exact when it isn’t, or the other way round')
  if (lo > truth - by + slack || hi < truth + by - slack) errs.push(`${lo} to ${hi} turns away an answer within ${said[1]}${said[2]}`)
  if (lo < truth - 1.5 * by || hi > truth + 1.5 * by) errs.push(`${lo} to ${hi} is wider than within ${said[1]}${said[2]}`)
  const end = steps.findLast((s) => s.value)?.value
  if (!end || steps.at(-1)?.value === undefined) errs.push('the last step has no value')
  // The trick done as taught always lands inside, by what the words say, with nothing borrowed from the rounding out.
  else if (Math.abs(num(end) - truth) > by + slack) errs.push(`the trick gives ${show(end)}, and the truth is ${truth}`)
  return errs
}
const num = (d: Dec): number => Number(plain(d))

/** What an estimate is an estimate of, and how far floating point may be off. A square root, a doubling time and a yearly rate have no exact value to compare with. */
function truthOf(expr: string): [number, number] {
  let m = /^√(\d+)$/.exec(expr)
  if (m) return [Math.sqrt(Number(m[1])), 1e-9]
  m = /^ln\(([\d.]+)\) ÷ ln\(([\d.]+)\)$/.exec(expr)
  if (m) return [Math.log(Number(m[1])) / Math.log(Number(m[2])), 1e-9]
  m = /^\(2 to the power 1\/(\d+) − 1\) × 100$/.exec(expr)
  if (m) return [(2 ** (1 / Number(m[1])) - 1) * 100, 1e-9]
  const f = evaluateFrac(expr)
  return [Number(f.p * 10n ** 12n / f.q) / 1e12, 1e-6 * Math.max(1, Number(f.p / f.q) / 1e6)]
}

/** Whether a fraction with this denominator is a decimal that ends: only 2s and 5s in it. */
function endsAsDecimal(q: bigint): boolean {
  for (const k of [2n, 5n]) while (q % k === 0n) q /= k
  return q === 1n
}
