// What the bank of small programs is held to, for the tests and scripts. The app never imports this.

import { check, start, type Clock } from '../java/whole.ts'
import { read } from '../java/read.ts'
import { partsAt, programAt, type Program, type Shown } from './kit.ts'

export const CLOCK: Clock = { now: () => performance.now(), ms: 5000 }
/** What any program that builds text, makes a class or goes through letters has in it: how Java is written, and no answer. */
const USUAL = new Set(['StringBuilder out = new StringBuilder();', 'return out.toString();', 'public String toString() {', 'this.name = name;', 'for (char c : s.toCharArray()) {', 'if (Character.isDigit(c)) {', 'System.out.println();', 'System.out.println(new String(row));'])
const words = (s: string) => s.split(/\s+/).filter(Boolean).length

/** A program after a step, with one of that step's likely mistakes in it; null where the mistake has no one place to go. */
export function slipped(p: Program, step: number, [from, to]: readonly [string, string]): string | null {
  const s = p.steps[step], at = Object.entries(s.code).filter(([, v]) => v.includes(from))
  if (at.length !== 1 || at[0][1].split(from).length !== 2) return null
  const [name, code] = at[0]
  return programAt({ ...p, start: { ...partsAt(p, step + 1), [name]: code.replace(from, () => to) }, steps: [] }, 0)
}
/** Whether a piece of code is Java by itself: methods, lines in a method, or whole classes. What's wrong with it, or null. */
export function snippet(code: string): string | null {
  const said: string[] = []
  for (const w of [`import java.util.*; class A {\n${code}\n}`, `import java.util.*; class A { static void a() {\n${code}\n} }`, `import java.util.*;\n${code}`]) {
    try { read(w, false, true); return null } catch (e) { said.push((e as Error).message) }
  }
  return said.join('\n')
}

/** Everything wrong with one program, by step. */
export function faults(p: Program): string[] {
  const out: string[] = [], bad = (at: number | '', what: string, more: unknown = '') => out.push(`${p.id}${at === '' ? '' : ` ${at + 1}`}: ${what} ${typeof more === 'string' ? more : JSON.stringify(more)}`.trimEnd())
  const long = (at: number | '', what: string, s: string, most: number) => { if (words(s) > most) bad(at, `${what} is ${words(s)} words, over ${most}`) }
  long('', 'does', p.does, 32)
  if (p.steps.length < 3 || p.steps.length > 6) bad('', `${p.steps.length} steps`)
  if (p.yours.length < 2 || p.yours.length > 3) bad('', `${p.yours.length} changes to try`)
  p.steps.forEach((s, i) => {
    const src = programAt(p, i + 1), r = check(src, s.checks, CLOCK)
    if (r.unread) bad(i, 'its own answer doesn’t compile', [r.unread, src.split('\n')[(r.unread.line ?? 1) - 1]])
    for (const c of r.checks) if (!c.ok) bad(i, 'its own answer fails', c)
    const before = check(programAt(p, i), s.checks, CLOCK)
    if (before.unread) bad(i, 'what it starts from doesn’t compile', before.unread)
    else if (before.checks.every((c) => c.ok)) bad(i, 'the step before passes already')
    for (let k = 0; k < i; k++) for (const c of check(src, p.steps[k].checks, CLOCK).checks) if (!c.ok) bad(i, `breaks step ${k + 1}`, c)
    if (s.slips.length < 2 || s.slips.length > 4) bad(i, `${s.slips.length} likely mistakes`)
    for (const slip of s.slips) {
      const text = slipped(p, i, slip)
      if (text === null) { bad(i, 'a mistake with no one place to go:', slip[0]); continue }
      const w = check(text, s.checks, CLOCK)
      if (w.unread) bad(i, `a mistake that doesn’t compile (${slip[1]})`, w.unread); else if (w.checks.every((c) => c.ok)) bad(i, 'a mistake that passes:', slip)
    }
    for (const [says, code] of [s.like, s.other] as Shown[]) { const e = snippet(code); if (e) bad(i, 'an example that isn’t Java', [code, e]); long(i, 'what an example says', says, 25); if (code.split('\n').length > 18) bad(i, 'a long example') }
    long(i, 'what to add', s.add, 45); long(i, 'the idea', s.idea, 35); long(i, 'the title', s.title, 5)
    if (s.trace.length < 2 || s.trace.length > 4) bad(i, `${s.trace.length} lines in the trace`)
    for (const t of s.trace) long(i, 'a line of the trace', t, 22)
    // No line of the answer that says anything stands in the step's words, its example or its hints.
    const had = new Set(programAt(p, i).split('\n').map((l) => l.trim())), told = [s.add, ...s.like, s.idea, ...s.trace, ...s.other]
    for (const l of Object.values(s.code).join('\n').split('\n').map((x) => x.trim())) if (l.length > 16 && !USUAL.has(l) && !had.has(l) && told.some((x) => x.includes(l))) bad(i, 'the answer is given away:', l)
  })
  const end = start(programAt(p, p.steps.length), CLOCK)
  if (end.ended.k !== 'done' || end.out.trimEnd() !== p.prints) bad('', 'prints something else:', `\n${end.out}`)
  return out
}
