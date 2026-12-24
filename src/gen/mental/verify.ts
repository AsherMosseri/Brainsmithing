// The independent check every generated item must pass. It recomputes the
// answer from the item's canonical expression with a separate exact
// evaluator, never through the generator or the trick's steps.

import { eq, plain, show } from '../dec.ts'
import { evaluateFrac } from '../expr.ts'
import { cutOff, feq, showFrac, toDec, type Frac } from '../frac.ts'
import type { Problem, Technique } from './types.ts'

export function verify(t: Technique, p: Problem): string[] {
  const errs: string[] = []
  const err = (m: string) => errs.push(`${t.id} T${p.tier}${p.decoy ? ' decoy' : ''} "${p.prompt}": ${m}`)
  if (p.tech !== t.id) err(`tech is ${p.tech}`)
  if (!Number.isFinite(p.b)) err('b is not finite')
  if (/NaN|undefined|Infinity|\+ −|− −|−−|\+ \+|\$\$/.test(p.prompt)) err('malformed prompt')

  let exact: Frac
  try { exact = evaluateFrac(p.expr) } catch (e) { err(`expr: ${(e as Error).message}`); return errs }

  const steps = t.steps(p)
  if (steps.some((s) => /NaN|undefined/.test(s.text))) err('malformed step')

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
  if (t.applies(p) === p.decoy) err(`applies() is ${t.applies(p)} on a ${p.decoy ? 'decoy' : 'normal item'}`)
  return errs
}

/** Whether a fraction with this denominator is a decimal that ends: only 2s and 5s in it. */
function endsAsDecimal(q: bigint): boolean {
  for (const k of [2n, 5n]) while (q % k === 0n) q /= k
  return q === 1n
}
