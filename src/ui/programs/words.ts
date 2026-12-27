// What a run and a check are said to have come to. Facts, with the line, and
// nothing that cheers or scolds.

import type { Result } from '../../app/java-runner.ts'
import type { Checked, Trouble } from '../../gen/java/whole.ts'

export const LOST = 'That didn’t run: the part of the app that reads Java didn’t start. Try it once more.'
export const HALTED = 'Stopped.'
export const SILENT = 'It ran to the end, and printed nothing. To see what a method gives back, print it in main.'
export const DONE = 'It ran to the end.'
/** Once, on the page itself. */
export const NO_TYPING = 'A program here can’t ask you anything while it runs. What it would ask for stands in the program, as a list.'
export const KEPT = 'Your code is saved on this device as you type. It isn’t sent anywhere, and it isn’t on your other devices.'
export const NOT_KEPT = 'This device isn’t saving right now. You can go on, and copy your code before you leave.'

/** "Line 6: There’s no semicolon at the end." As it's read out, so the marks around code words are left out. */
export const troubleSays = (t: Trouble): string => { const say = t.say.split('`').length % 2 ? t.say.replaceAll('`', '') : t.say; return t.line === null ? say : `Line ${t.line}: ${say}` }
/** What stands over it. */
export function heading(t: Trouble): string { return t.beyond ? 'This app can’t run that' : 'It doesn’t run yet' }

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}, and more` : s)
const lines = (s: string) => s.replace(/\n$/, '').split('\n')
/** How a run is said, all at once, to someone who hears the page. */
export function announce(r: Result | null): string {
  if (!r) return ''
  if (r.k === 'lost') return LOST
  if (r.k === 'halted') return HALTED
  if (r.k === 'checked') {
    const { unread, checks } = r.checks
    if (unread) return troubleSays(unread)
    const off = checks.filter((c) => !c.ok)
    return off.length ? `${passed(checks)} ${failSays(off[0])}` : 'Every check passes.'
  }
  const { out, ended } = r.outcome
  if (ended.k === 'unread') return troubleSays(ended.t)
  const n = out ? lines(out).length : 0, said = n ? `It printed ${n === 1 ? '1 line' : `${n} lines`}: ${cut(lines(out).join('. '), 400)}.` : ''
  return ended.k === 'done' ? said || SILENT : [said, troubleSays(ended.t)].filter(Boolean).join(' ')
}

/** "2 of 3 checks pass." */
export function passed(checks: readonly Checked[]): string {
  const ok = checks.filter((c) => c.ok).length
  return ok ? `${ok} of ${checks.length} checks ${ok === 1 ? 'passes' : 'pass'}.` : checks.length === 1 ? 'The check doesn’t pass yet.' : 'The checks don’t pass yet.'
}
export const NOTHING = 'nothing'
/** What was tried, in words or in code. */
export const wentIn = (c: Checked): string => c.about ?? c.went ?? 'The whole program'
export function failSays(c: Checked): string {
  const note = c.note ? ` ${troubleSays(c.note)}` : ''
  if (c.stray !== undefined) return `${wentIn(c)}. It printed ${c.stray}, which has no place there.`
  return `${wentIn(c)}. Came out: ${cut(c.came || NOTHING, 160)}. Expected: ${cut(c.wanted || NOTHING, 160)}.${note}`
}
/** Which line to mark in the box, for a run or a check of this very text. */
export function badLine(r: Result | null): number | null {
  if (r?.k === 'ran') return r.outcome.ended.k === 'done' ? null : r.outcome.ended.t.line
  if (r?.k === 'checked') return r.checks.unread?.line ?? r.checks.checks.find((c) => !c.ok)?.note?.line ?? null
  return null
}
