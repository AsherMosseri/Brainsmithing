// Whether what was typed does the job, and what to say about it: facts only,
// with the line, the input, what Java saw, and what was printed against what
// was wanted.

import type { Typed } from './typed.ts'
import { say as sayType } from './typed.ts'
import { JavaError, lex, straighten } from './lex.ts'
import { inputs, keyAnswer, programOf, type Answer, type Problem, type Whole } from './program.ts'
import { read } from './read.ts'
import { run, type Ran } from './run.ts'

export type Verdict =
  | { v: 'right'; printed: string[] }
  /** A semicolon, a bracket or a name: said, and tried again without counting. Or it works, and isn't in the form that was asked for. */
  | { v: 'slip'; say: string[] }
  /** More than this page's reader knows. Never counted. */
  | { v: 'beyond'; say: string[] }
  | { v: 'miss'; say: string[] }

const wants = new WeakMap<Problem, Ran[]>()
/** What the key's program does, case by case. */
export function wanted(p: Problem): Ran[] {
  let w = wants.get(p)
  if (!w) wants.set(p, w = runAll(p, programOf(p, keyAnswer(p))).ran)
  return w
}
function runAll(p: Problem, w: Whole): { t: Typed; ran: Ran[] } {
  const t = read(w.src, p.draft.robot)
  return { t, ran: Array.from({ length: w.cases }, (_, i) => run(t, 'Main', `case${i}`)) }
}

/** What each error means, in plain words. */
const MEANS: Record<string, string> = {
  ArithmeticException: 'A whole number was divided by zero.', NullPointerException: 'Something there is null, so there’s no object to use.',
  ArrayIndexOutOfBoundsException: 'That position isn’t in the array.', IndexOutOfBoundsException: 'That position isn’t in the list.', StringIndexOutOfBoundsException: 'That position isn’t in the text.',
  ClassCastException: 'The object isn’t of that class.', NegativeArraySizeException: 'An array can’t have a size below zero.', ConcurrentModificationException: 'The list changed while a loop was going through it.',
  IllegalFormatConversionException: 'The % code and the value don’t match: %d is for whole numbers, %f for doubles.', MissingFormatArgumentException: 'There are more % codes than values.', NumberFormatException: 'That text isn’t a number.',
}
const cut = (s: string, n = 160) => (s.length > n ? `${s.slice(0, n)}…` : s)
const outText = (s: string) => cut(s.replace(/\n$/, '').split('\n').join(' | '))

export function judge(p: Problem, raw: Answer): Verdict {
  const a: Answer = { ...raw, typed: raw.typed.map(straighten), ...(raw.edit ? { edit: { ...raw.edit, text: straighten(raw.edit.text) } } : {}) }
  if (p.kind === 'says') return judgeSays(p, a.typed[0] ?? '')
  const w = programOf(p, a)
  /** The visible line a place is on, from 1, or null when it's out of sight. */
  const lineOf = (pos: number): number | null => (pos < w.from || pos > w.to ? null : w.src.slice(w.from, pos).split('\n').length)
  const at = (pos: number, say: string) => { const n = lineOf(pos); return n === null ? `The rest of the program, which isn’t shown, needs what this makes, and Java stops there. ${say}` : `Line ${n}: ${say}` }
  let done: ReturnType<typeof runAll>
  try { done = runAll(p, w) } catch (e) {
    if (!(e instanceof JavaError)) return { v: 'beyond', say: ['This page’s Java reader couldn’t make sense of that. It isn’t counted. Try it another way.'] }
    const say = [at(e.pos, e.message)]
    return { v: e.fault === 'beyond' ? 'beyond' : e.fault === 'error' ? 'miss' : 'slip', say }
  }
  const { t, ran } = done, want = wanted(p)
  for (const [name, type] of Object.entries(p.draft.types ?? {})) {
    const v = t.locals.find((x) => x.name === name) ?? t.order.flatMap((c) => (c.lib ? [] : c.fields)).find((f) => f.name === name)
    if (v && v.t !== type) return { v: 'miss', say: [`${name} is ${article(sayType(v.t))} here, and it should be ${article(sayType(type))}.`] }
  }
  const off = ran.findIndex((r, i) => r.endless !== undefined || r.out !== want[i].out || r.err?.name !== want[i].err?.name)
  if (off < 0) {
    const f = p.draft.form
    if (f && !inForm(learners(p, a), f)) return { v: 'slip', say: [`That works. ${f.say}`] }
    return { v: 'right', printed: ran.map((r) => r.out) }
  }
  return { v: 'miss', say: told(p, ran[off], want[off], off, at) }
}
const article = (t: string) => (/^[aeiou]/i.test(t) ? `an ${t}` : `a ${t}`)

/** What the learner's program did, for the first input where it went another way. */
function told(p: Problem, got: Ran, want: Ran, i: number, at: (pos: number, say: string) => string): string[] {
  const given = inputs(p.draft, i), withs = given ? `With ${given}: ` : '', say: string[] = []
  if (got.endless !== undefined) say.push(`${withs || ''}${given ? 'it' : 'It'} never ends, so it was stopped.`)
  else if (got.err && got.err.name !== want.err?.name) say.push(`${withs}${given ? 'it' : 'It'} stops with ${got.err.name}${got.err.msg ? ` (${got.err.msg})` : ''}.`, at(got.err.p, /^Unable to find/.test(got.err.msg ?? '') ? 'The robot’s configuration has no such device by that name.' : MEANS[got.err.name] ?? 'That’s where it stopped.'))
  const a = outText(want.out), b = got.endless === undefined ? outText(got.out) : cut(outText(got.out), 40)
  if (a !== b) say.push(...(given && !say.length ? [`With ${given}:`] : []), `Wanted: ${a || 'nothing printed'}`, ...(b || got.endless === undefined ? [`Yours: ${b || 'nothing printed'}`] : []))
  else if (!say.length) say.push(`${withs}it should have stopped with ${want.err?.name}, and it went on.`)
  return say
}

/** Only what the learner typed, for a question about its form. */
const learners = (p: Problem, a: Answer): string => (p.kind === 'fix' ? a.edit?.text ?? '' : a.typed.join(' '))
function inForm(text: string, f: { has?: readonly string[]; not?: readonly string[] }): boolean {
  let s = ' '
  try { s = ` ${lex(text).map((t) => (t.k === 'end' ? '' : text.slice(t.pos, t.end))).join(' ')} ` } catch { return false }
  return (f.has ?? []).every((x) => s.includes(` ${x} `)) && !(f.not ?? []).some((x) => s.includes(` ${x} `))
}

function judgeSays(p: Problem, typed: string): Verdict {
  const w = wanted(p)[0], want = w.err ? w.err.name : w.out.trim(), got = typed.trim()
  if (got === want) return { v: 'right', printed: [w.out] }
  const bare = (s: string) => s.replace(/\s+/g, '')
  if (/^".*"$/.test(got) && got.slice(1, -1) === want) return { v: 'slip', say: ['Right, without the quotation marks: Java prints only what’s between them.'] }
  if (bare(got) === bare(want)) return { v: 'slip', say: ['Close: the spaces are off. Java prints a space only where the code has one.'] }
  if (bare(got).toLowerCase() === bare(want).toLowerCase()) return { v: 'slip', say: ['Close: a capital is off.'] }
  return { v: 'miss', say: [`It doesn’t print ${cut(got, 60)}.`] }
}

// ---------- hints and the answer ----------

/** The key's program on its first input, a step at a time: what each variable becomes. */
export function trace(p: Problem, most = 6): string[] {
  const w = programOf(p, keyAnswer(p)), steps: string[] = [], given = inputs(p.draft, 0)
  const r = run(read(w.src, p.draft.robot), 'Main', 'case0', (name, value, pos) => {
    if (pos < w.from || pos > w.to || steps.length > most || p.draft.robot) return
    const line = w.src.slice(w.from, pos).split('\n').length
    steps.push(`${p.kind === 'order' ? '' : `Line ${line}: `}${name} becomes ${value === '' ? 'empty text' : value}`)
  })
  const shown = steps.slice(0, most), more = steps.length > most
  const last = p.kind === 'says' ? [] : [r.err ? `It stops with ${r.err.name}.` : `At the end it prints: ${outText(r.out) || 'nothing'}`]
  return [...(given ? [`Say ${given}.`] : []), ...shown.map((s) => `${s}.`), ...(more ? ['And so on.'] : []), ...last]
}
/** The three hints, each a step nearer. */
export function hints(p: Problem, idea: string): string[][] {
  const line = p.bug ? p.bug.line + 1 : p.lines.findIndex((row) => row.some((x) => typeof x !== 'string')) + 1
  const first = p.key[0]?.trim().split(/[\s(;.]/)[0]
  const look = p.draft.look ?? (p.kind === 'fix' ? `Line ${line} is the one to change.` : p.kind === 'write' && first ? `The line starts with ${first}.`
    : p.kind === 'order' ? 'Find the line that has to come first: nothing it uses is made by another line.' : p.kind === 'blank' ? `Read the rest of line ${line}, and what comes after it: it says what kind of thing goes in the blank.` : 'Go one line at a time, and write down each value as it changes.')
  const steps = trace(p)
  return [[idea], ...(steps.length ? [steps] : []), [p.kind === 'fix' && p.draft.look ? `Line ${line}. ${p.draft.look}` : look]]
}
/** The code with the key's answer in it, or the line it prints. */
export const answerText = (p: Problem): string => (p.kind === 'says' ? (wanted(p)[0].err ? wanted(p)[0].err!.name : wanted(p)[0].out.trim()) : p.kind === 'fix' ? p.bug!.right.trim() : p.key.join(' … '))
