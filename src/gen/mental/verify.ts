// The independent check every generated item must pass. It recomputes the
// answer from the item's canonical expression with a separate exact
// evaluator, never through the generator or the trick's steps.

import { evaluate } from '../expr.ts'
import { eq, plain, show } from '../dec.ts'
import type { Problem, Technique } from './types.ts'

export function verify(t: Technique, p: Problem): string[] {
  const errs: string[] = []
  const err = (m: string) => errs.push(`${t.id} T${p.tier}${p.decoy ? ' decoy' : ''} "${p.prompt}": ${m}`)
  if (p.tech !== t.id) err(`tech is ${p.tech}`)
  if (!Number.isFinite(p.b)) err('b is not finite')
  if (/NaN|undefined|Infinity|\+ −|− −|−−|\+ \+|\$\$/.test(p.prompt)) err('malformed prompt')

  let truth
  try { truth = evaluate(p.expr) } catch (e) { err(`expr: ${(e as Error).message}`); return errs }

  if (p.answer.kind === 'num') {
    if (!eq(truth, p.answer.value)) err(`answer ${show(p.answer.value)} but expr gives ${show(truth)}`)
    try { plain(p.answer.value, p.answer.places) } catch { err(`answer needs more than ${p.answer.places} places`) }
    const steps = t.steps(p)
    const valued = steps.filter((s) => s.value)
    const last = valued[valued.length - 1]
    if (!last || !eq(last.value!, p.answer.value)) err(`steps end at ${last ? show(last.value!) : 'nothing'}`)
    if (steps.some((s) => /NaN|undefined/.test(s.text))) err('malformed step')
  } else {
    const claimed = BigInt(String(p.params.claimed))
    const passes = (truth.n - claimed) % 9n === 0n
    if (passes !== p.answer.value) err('yes/no answer disagrees with mod-9 check')
    // Asked whether a sum passes the check, a decoy's answer is just what the check gives.
    if (p.decoy) err('a yes/no decoy is answered by the check itself, so it tests nothing')
    // Only the check should give a wrong sum away, not its size.
    const xs = (p.params.xs as string[]).map((x) => BigInt(x))
    if (String(claimed).length !== String(truth.n).length || xs.some((x) => claimed <= x)) err('the claimed sum is wrong by size alone')
    if (t.steps(p).some((s) => /NaN|undefined/.test(s.text))) err('malformed step')
  }
  if (t.applies(p) === p.decoy) err(`applies() is ${t.applies(p)} on a ${p.decoy ? 'decoy' : 'normal item'}`)
  return errs
}
