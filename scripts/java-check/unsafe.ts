// Every key on the robot with one of its safeguards left out: the question
// about stop, the time limit, the power of 0 at the end, the clip that holds a
// target or a power, and for a flywheel the 0 that turns it off and the question
// whether it’s at speed. On a real robot each could break something or hurt a hand,
// so none may pass, wherever the learner is the one who types it.

import { kindsOf, problem, SKILLS } from '../../src/gen/java/index.ts'
import { keyAnswer, type Answer, type Problem } from '../../src/gen/java/program.ts'

export interface Unsafe { p: Problem; a: Answer; text: string; name: string; without: string }

const TIME = String.raw`(?:\w+\.)?(?:milli)?seconds\(\) (?:<|>) [\d.]+`
/** Each way of leaving something out of a piece of code, and what it was. */
function without(code: string): [string, string][] {
  const out: [string, string][] = []
  const each = (what: string, re: RegExp, put: (m: RegExpExecArray) => string) => { for (const m of code.matchAll(re)) out.push([what, code.slice(0, m.index) + put(m as RegExpExecArray) + code.slice(m.index + m[0].length)]) }
  each('stop', /opModeIsActive\(\) && | && opModeIsActive\(\)/g, () => '')
  each('stop', /opModeIsActive\(\)/g, () => 'true')
  each('the time limit', new RegExp(`${TIME} (?:&&|\\|\\|) | (?:&&|\\|\\|) ${TIME}`, 'g'), () => '')
  each('the time limit, ten times as long', new RegExp(TIME, 'g'), (m) => m[0].replace(/[\d.]+$/, (n) => String(Number(n) * 10)))
  each('the time limit', / && timer\.seconds\(\) < limit/g, () => '')
  each('the time limit, ten times as long', /(waitUntil\(.*, )([\d.]+)\)/g, (m) => `${m[1]}${Number(m[2]) * 10})`)
  each('starting the timer over', /timer\.reset\(\);\n?/g, () => '')
  each('power 0', /(?:\w+\.setPower|drive)\(0\);\n?/g, () => '')
  each('velocity 0', /\w+\.setVelocity\(0\);\n?/g, () => '')
  each('turning everything off', /\brest\(\);\n?/g, () => '')
  each('asking whether it’s at speed', /atSpeed\(\)/g, () => 'true')
  each('the clip', /Range\.clip\((\w+(?: \* [\d.]+)?), [^()]*\)/g, (m) => m[1])
  each('the lowest', /Range\.clip\((\w+(?: \* [\d.]+)?), [^(),]*, ([^()]*)\)/g, (m) => `Math.min(${m[1]}, ${m[2]})`)
  each('the highest', /Range\.clip\((\w+(?: \* [\d.]+)?), ([^(),]*), [^()]*\)/g, (m) => `Math.max(${m[1]}, ${m[2]})`)
  each('the limit, twice as high', /(Range\.clip\([^()]*, )([\d.]+)\)/g, (m) => `${m[1]}${Number(m[2]) * 2})`)
  each('the power, twice as high', /setPower\((-?)(0?\.\d+|1)\)/g, (m) => `setPower(${m[1]}${Number(m[2]) * 2})`)
  return out
}

/** What each of them is, for so many seeds. */
export function unsafe(seeds: number, from = 0): Unsafe[] {
  const out: Unsafe[] = []
  for (const s of SKILLS) for (const kind of kindsOf(s)) for (let i = from; i < from + seeds; i++) {
    if (kind === 'says') continue
    const p = problem(s.id, kind, i), key = keyAnswer(p), name = `${s.id.slice(8)} ${kind} ${i}`
    if (!p.draft.robot) continue
    if (p.bug) for (const [w, text] of without(p.bug.right)) out.push({ p, name, text: text.trim(), without: w, a: { typed: [], edit: { line: p.bug.line, text } } })
    else p.key.forEach((k, n) => { for (const [w, text] of without(k)) out.push({ p, name, text, without: w, a: { ...key, typed: p.key.map((x, j) => (j === n ? text : x)) } }) })
  }
  return out
}
