// Whether what was typed does the job, and what to say about it: facts only,
// with the line, the input, what Java saw, and what was printed against what
// was wanted.

import type { Typed } from './typed.ts'
import { say as sayType } from './typed.ts'
import { JavaError, KEYWORDS, lex, straighten, type Tok } from './lex.ts'
import { LIB } from './lib.ts'
import { inputs, isLong, keyAnswer, programOf, type Answer, type Problem } from './program.ts'
import { read } from './read.ts'
import { run, type Ran } from './run.ts'

export type Verdict =
  | { v: 'right'; printed: string[] }
  /** A semicolon, a bracket or a name: said, and let go the first time in a question. */
  | { v: 'slip'; say: string[] }
  /** It works, or would, and isn't the way this question asks for. Said, and never counted. */
  | { v: 'form'; say: string[] }
  /** More than this page's reader knows. Never counted. */
  | { v: 'beyond'; say: string[] }
  | { v: 'miss'; say: string[] }

const wants = new WeakMap<Problem, Ran[]>()
/** What the key's program does, case by case. */
export function wanted(p: Problem): Ran[] {
  let w = wants.get(p)
  if (!w) { const k = programOf(p, keyAnswer(p)), t = read(k.src, p.draft.robot); wants.set(p, w = Array.from({ length: k.cases }, (_, i) => run(t, 'Main', `case${i}`))) }
  return w
}
/** Longer than anything a line here could need. */
const LONGEST = 1500

/** What each error means, in plain words. */
export const MEANS: Readonly<Record<string, string>> = {
  ArithmeticException: 'A whole number was divided by zero.', NullPointerException: 'Something there is null, so there’s no object to use.',
  ArrayIndexOutOfBoundsException: 'That position isn’t in the array.', IndexOutOfBoundsException: 'That position isn’t in the list.', StringIndexOutOfBoundsException: 'That position isn’t in the text.',
  ClassCastException: 'The object isn’t of that class.', NegativeArraySizeException: 'An array can’t have a size below zero.', ConcurrentModificationException: 'The list changed while a loop was going through it.',
  IllegalFormatConversionException: 'The % code and the value don’t match: %d is for whole numbers, %f for doubles.', MissingFormatArgumentException: 'There are more % codes than values.',
  MissingFormatWidthException: 'A 0 or a - after the % needs a width after it, as in %05d.', IllegalFormatPrecisionException: 'Only %f and %s take a point and a number. %d is for whole numbers.', UnknownFormatConversionException: 'Each % needs a code Java knows after it. A plain percent sign is written %%.',
  FormatFlagsConversionMismatchException: 'One of the signs after the % doesn’t go with that code.', IllegalFormatFlagsException: 'The signs after the % don’t go together.', DuplicateFormatFlagsException: 'One of the signs after the % is there twice.', IllegalFormatWidthException: '%n takes no width.', NumberFormatException: 'That text isn’t a number.', NoSuchElementException: 'There’s nothing in there to give back.',
}
const cut = (s: string, n = 160) => (s.length > n ? `${s.slice(0, n)}…` : s)
const outText = (s: string) => cut(s.replace(/\n$/, '').split('\n').join(' | '))

export function judge(p: Problem, raw: Answer): Verdict {
  const a: Answer = { ...raw, typed: raw.typed.map(straighten), ...(raw.edit ? { edit: { ...raw.edit, text: straighten(raw.edit.text) } } : {}) }
  if (learners(p, a).length > LONGEST) return { v: 'beyond', say: ['That’s longer than this page can read. It isn’t counted. Try it a shorter way.'] }
  if (p.kind === 'says') return judgeSays(p, a.typed[0] ?? '')
  const { v, stopped } = attempt(p, a)
  if (!stopped) return v
  const small = capital(p, a)
  if (isLong(p)) { const off = unpaired(p, a.typed.join('\n')); if (off) return off }
  if (small) return { v: 'slip', say: [`Java writes ${small} in small letters.`] }
  // The { at the end of a line, left out: said for what it is, not as whatever the lines below make of it.
  const open = opened(p, a)
  if (open) {
    const w = attempt(p, open).v
    return w.v === 'right' || w.v === 'form' ? { v: 'slip', say: ['The line needs its { at the end, to open the block below it.'] } : { ...w, say: [...w.say, 'The line needs its { at the end, too.'] }
  }
  return v
}

/** Several lines, where a { or a } has no partner, or the line above the box was typed again: said for what it is, since Java's own complaint lands somewhere else. */
function unpaired(p: Problem, typed: string): Verdict | null {
  let toks: Tok[]
  try { toks = lex(typed) } catch { return null }
  const lineAt = (pos: number) => typed.slice(0, pos).split('\n').length, quoted = (pos: number) => `“${cut(typed.split('\n')[lineAt(pos) - 1].trim(), 40)}”`
  const head = /(\w+)\([^()]*\) \{$/.exec(String(p.lines[p.lines.findIndex((row) => row.some((x) => typeof x !== 'string')) - 1]?.[0] ?? ''))
  if (head && /^(public|private|static)$/.test(toks[0]?.v ?? '') && toks.slice(0, 8).some((t) => t.v === head[1])) return { v: 'slip', say: [`The first line of ${head[1]} is there already, and so is its last }. Type only what goes between them.`] }
  const open: number[] = []
  for (const t of toks) {
    if (t.k !== 'op') continue
    if (t.v === '{') open.push(t.pos)
    else if (t.v === '}' && open.pop() === undefined) return { v: 'slip', say: ['There’s one } too many. The } that ends the method is there already, under the box.'] }
  }
  return open.length ? { v: 'slip', say: [`The { on ${quoted(open.at(-1)!)} never closes. ${open.length > 1 ? `${open.length} are` : 'One } is'} missing.`] } : null
}

/** One go at it. `stopped`: Java wouldn't have it, so it never ran. */
function attempt(p: Problem, a: Answer): { v: Verdict; stopped?: true } {
  const w = programOf(p, a)
  /** The visible line a place is on, from 1, or null when it's out of sight. */
  const lineOf = (pos: number): number | null => (pos < w.from || pos > w.to ? null : w.src.slice(w.from, pos).split('\n').length)
  const long = isLong(p)
  /** A line by its number, and by its own words where several were typed and none has its number beside it. */
  const named = (n: number): string => { const text = long ? w.src.slice(w.from, w.to).split('\n')[n - 1].trim() : ''; return text && text !== '}' ? `Line ${n}, “${cut(text, 40)}”` : `Line ${n}` }
  const at = (pos: number, say: string) => { const n = lineOf(pos); return n === null ? `The rest of the program, which isn’t shown, needs what this makes, and Java stops there. ${say}` : `${named(n)}: ${say}` }
  const mine = (n: number): boolean => {
    if (p.kind === 'fix') return n - 1 === a.edit?.line || n - 1 === p.bug!.line
    // An answer of several lines moves the ones below it down.
    let row = n - 1
    if (long) { const at = p.lines.findIndex((r) => r.some((x) => typeof x !== 'string')), more = a.typed[0].split('\n').length - 1; row = row < at ? row : Math.max(at, row - more) }
    return (p.lines[p.kind === 'order' ? (a.order ?? p.start)[row] : row] ?? []).some((x) => typeof x !== 'string')
  }
  let t: Typed, ran: Ran[] = [], off = -1
  const want = wanted(p)
  try {
    t = read(w.src, p.draft.robot)
    // The first run that goes another way says enough.
    for (let i = 0; i < w.cases && off < 0; i++) { ran.push(run(t, 'Main', `case${i}`)); const [x, y] = p.draft.robot ? settled(ran[i], want[i]) : [ran[i], want[i]]; if (!alike(x, y) && !(p.draft.robot && nearly(x, y) && sameNumbers(p, a))) off = i }
  } catch (e) {
    if (!(e instanceof JavaError)) return { v: { v: 'beyond', say: ['This page’s Java reader couldn’t make sense of that. It isn’t counted. Try it another way.'] }, stopped: true }
    const n = lineOf(e.pos), say = [at(e.pos, e.message)]
    // Hidden, or less public, where the code around it needs to see it: good Java by itself.
    if (e.fault === 'private' && (n === null || !mine(n))) return { v: { v: 'form', say: [n === null ? `The code out of sight uses this, so it can’t be private here. ${e.message}` : say[0], 'Try it without that word in front.'] }, stopped: true }
    return { v: { v: e.fault === 'beyond' ? 'beyond' : e.fault === 'error' || e.fault === 'private' ? 'miss' : 'slip', say }, stopped: true }
  }
  const types = Object.entries(p.draft.types ?? {}).flatMap(([name, type]) => {
    const v = t.locals.find((x) => x.name === name) ?? t.order.flatMap((c) => (c.lib ? [] : c.fields)).find((f) => f.name === name)
    return v && v.t !== type ? [`${name} is ${article(sayType(v.t))} here, and it should be ${article(sayType(type))}.`] : []
  })
  if (off < 0) {
    if (types.length) return { v: { v: 'form', say: ['That works, with another type.', ...types] } }
    const f = p.draft.form
    if (f && !inForm(learners(p, a), f)) return { v: { v: 'form', say: ['That works.', f.say] } }
    return { v: { v: 'right', printed: ran.map((r) => r.out) } }
  }
  const got = ran[off], wants = want[off]
  if (got.big !== undefined) return { v: { v: 'beyond', say: ['This makes something bigger than this page can hold, so it was stopped. It isn’t counted.'] } }
  if (types.length) return { v: { v: 'miss', say: types } }
  if (got.endless !== undefined && p.draft.robot && /\bwhile\s*\([^\n]*gamepad[12]\./.test(learners(p, a))) return { v: { v: 'form', say: ['On a robot this loop holds up everything else until the button or the stick changes.', 'The loop around it already comes back many times a second, so an if is enough.'] } }
  if (got.endless === undefined && got.err?.name === wants.err?.name && got.out !== wants.out && got.out.replace(/\n$/, '') === wants.out.replace(/\n$/, '')) {
    return { v: { v: 'form', say: ['That prints the right text.', wants.out.endsWith('\n') ? 'print leaves the line open, and println ends it. This one asks for println.' : 'println ends the line, and print leaves it open. This one asks for print.'] } }
  }
  return { v: { v: 'miss', say: told(p, got, wants, off, at) } }
}

/** One of Java's own words with a capital, in what was typed: "Static". Not the names of its classes, like Double. */
function capital(p: Problem, a: Answer): string | null {
  for (const text of p.kind === 'fix' ? [a.edit?.text ?? ''] : a.typed) {
    let toks: Tok[]
    try { toks = lex(text) } catch { continue }
    const t = toks.find((x) => x.k === 'id' && KEYWORDS.has(x.v.toLowerCase()) && !(x.v in LIB))
    if (t) return t.v.toLowerCase()
  }
  return null
}
/** The answer with the { its line has to end with put on, where there's none in it. */
function opened(p: Problem, a: Answer): Answer | null {
  const needs = (key: string, typed: string) => /\{\s*$/.test(key) && typed.trim() !== '' && !typed.includes('{')
  if (p.kind === 'fix') return a.edit && a.edit.line === p.bug!.line && needs(p.bug!.right, a.edit.text) ? { ...a, edit: { ...a.edit, text: `${a.edit.text.replace(/;?\s*$/, '')} {` } } : null
  return p.key.some((k, i) => needs(k, a.typed[i] ?? '')) ? { ...a, typed: a.typed.map((x, i) => (needs(p.key[i], x) ? `${x.replace(/;?\s*$/, '')} {` : x)) } : null
}

/** An error by its name. The SDK's own errors are said by theirs, which stands before the made-up robot's message. */
const errName = (e: NonNullable<Ran['err']>): string => { const own = /^(\w+Exception): (.*)$/.exec(e.msg ?? ''); return own ? `${own[1]} (${own[2]})` : `${e.name}${e.msg ? ` (${e.msg})` : ''}` }
const NUMBER = /-?\d+(?:\.\d+)?(?:E-?\d+)?/g
/** Two numbers with a point that are the same but for the last digits, which depend on how a sum was put. */
const close = (x: string, y: string): boolean => x === y || (x.includes('.') && y.includes('.') && Math.abs(Number(x) - Number(y)) <= 1e-6 * Math.max(1, Math.abs(Number(x))))
function alike(got: Ran, want: Ran): boolean {
  if (got.endless !== undefined || got.big !== undefined || got.err?.name !== want.err?.name) return false
  if (got.out === want.out) return true
  const x = got.out.match(NUMBER) ?? [], y = want.out.match(NUMBER) ?? []
  return got.out.replace(NUMBER, '#') === want.out.replace(NUMBER, '#') && x.length === y.length && x.every((n, i) => close(n, y[i]))
}
/** A moment with every motor at 0: between two moves, or before the first where one's been sent to a place and the power came a trip round the loop later. Not one at the start with nothing set, which is a wait. */
const REST = /^(?:\w+ 0\.0(?: to -?\d+)?(?: \(reversed\))?(?: \(brakes\))?(?:, (?=\w+ 0\.0\b)|(?= for a moment$)))+ for a moment\n/gm
/** Two runs of a robot without what makes no difference to it: those moments; where a motor's count ended, where only the learner's asked for it; the mode a motor is left in once it's at 0; and, where only the learner's has them, brakes, and a line on the screen before start. */
function settled(got: Ran, want: Ran): [Ran, Ran] {
  const moving = (s: string) => s.replace(REST, (m, at: number) => (at > 0 || m.includes(' to ') ? '' : m))
  let mine = moving(got.out), key = moving(want.out)
  if (!key.includes(' (brakes)')) mine = mine.replaceAll(' (brakes)', '')
  if (!/^Before start/m.test(key)) mine = mine.replace(/^Before start, the screen says .*\n/m, '')
  // Looking at a count moves nothing. Whoever asks a question in another order may look where the key didn't.
  mine = mine.replace(/^(\w+) ended near -?\d+\n/gm, (l, motor: string) => (new RegExp(`^${motor} ended near `, 'm').test(key) ? l : ''))
  // Sent on to another place, it's another matter, even at 0.
  const sent = (s: string): readonly string[] => s.match(/\b\w+ 0\.0 to -?\d+/g) ?? []
  if (sent(mine).every((x) => sent(key).includes(x))) [mine, key] = [mine, key].map((s) => s.replace(/\b(\w+ 0\.0) to -?\d+/g, '$1'))
  // How it ended is worth a line only where it isn't how it was.
  const [x, y] = [mine, key].map((s) => s.replace(/^(.*)( for \d+\.\d+ s\n)\1 at the end\n/gm, '$1$2'))
  return [{ ...got, out: x }, { ...want, out: y }]
}
/** On a robot, the same but for a tenth of a second here or there: a loop that asks in another order goes round once more, or once less. */
const LASTS = / for (?:a moment|(\d+\.\d) s)/g
function nearly(got: Ran, want: Ran): boolean {
  const lasts = (s: string) => [...s.matchAll(LASTS)].map((m) => Number(m[1] ?? 0)), x = lasts(got.out), y = lasts(want.out)
  return x.length > 0 && x.length === y.length && x.every((n, i) => Math.abs(n - y[i]) < 0.15) && alike({ ...got, out: got.out.replace(LASTS, '') }, { ...want, out: want.out.replace(LASTS, '') })
}
/** Every number in the key is in what was typed, so a time that's a little off isn't a number that is. */
function sameNumbers(p: Problem, a: Answer): boolean {
  const numbers = (s: string) => { try { return lex(s).flatMap((t) => (t.k === 'num' ? [Number(t.v)] : [])) } catch { return [] } }, mine = new Set(numbers(learners(p, a)))
  return numbers(p.bug?.right ?? p.key.join(' ')).every((n) => mine.has(n))
}
/** What was printed, without digits that make no difference: 1.2000000000000002 beside a wanted 1.2 is 1.2. */
const tidied = (got: string, want: string): string => { const y = want.match(NUMBER) ?? []; let i = 0; return got.replace(NUMBER, (n) => { const w = y[i++]; return w !== undefined && close(n, w) ? w : n }) }
const article = (t: string) => (/^[aeiou]/i.test(t) ? `an ${t}` : `a ${t}`)

/** What the learner's program did, for the first input where it went another way. */
function told(p: Problem, got: Ran, want: Ran, i: number, at: (pos: number, say: string) => string): string[] {
  const given = inputs(p.draft, i), withs = given ? `With ${given}: ` : '', say: string[] = []
  if (got.deep) say.push(`${withs}${given ? 'it' : 'It'} went hundreds of calls deep, each inside the one before, so it was stopped. With no end to them, Java stops with a StackOverflowError. Is there a case that stops it, and does every call get nearer to it?`)
  else if (got.endless !== undefined) say.push(`${withs || ''}${given ? 'it' : 'It'} goes on and on, so it was stopped.`)
  else if (got.err && got.err.name !== want.err?.name) say.push(got.err.name === 'missing' ? 'A { or a } is off, and the program came apart.' : `${withs}${given ? 'it' : 'It'} stops with ${errName(got.err)}.`, ...(got.err.name === 'missing' ? [] : [at(got.err.p, /^Unable to find/.test(got.err.msg ?? '') ? 'The robot’s configuration has no such device by that name.' : /^TargetPosition/.test(got.err.msg ?? '') ? 'setTargetPosition goes before the mode.' : MEANS[got.err.name] ?? 'That’s where it stopped.')]))
  else if (want.err && !got.err) say.push(`${withs}${given ? 'it' : 'It'} should have stopped with ${want.err.name}, and it went on.`)
  const out = tidied(got.out, want.out), a = outText(want.out), b = got.endless === undefined ? outText(out) : cut(outText(out), 40)
  if (a !== b) say.push(...(given && !say.length ? [`With ${given}:`] : []), `Wanted: ${a || 'nothing printed'}`, ...(b || got.endless === undefined ? [`Yours: ${b || 'nothing printed'}`] : []))
  else if (!say.length) {
    // The same as far as there's room to show: the first line that differs, then.
    const x = want.out.split('\n'), y = out.split('\n'), n = x.findIndex((l, k) => l !== y[k]), k = n < 0 ? x.length : n
    const shown = (l: string | undefined) => (l === undefined ? 'nothing more' : cut(l.trim()) || 'an empty line')
    say.push(...(given ? [`With ${given}:`] : []), ...(shown(x[k]) === shown(y[k]) ? [`The words are right on printed line ${k + 1}, and the spaces aren’t.`] : [`On printed line ${k + 1}, wanted: ${shown(x[k])}`, `Yours: ${shown(y[k])}`]))
  }
  if (/\bNaN\b/.test(got.out) && !/\bNaN\b/.test(want.out)) say.push('NaN is Java’s “not a number”: 0.0 divided by 0.')
  return say
}

/** Only what the learner typed, for a question about its form. */
const learners = (p: Problem, a: Answer): string => (p.kind === 'fix' ? a.edit?.text ?? '' : a.typed.join(' '))
function inForm(text: string, f: { has?: readonly (string | readonly string[])[]; not?: readonly string[] }): boolean {
  let s = ' '
  try { s = ` ${lex(text).map((t) => (t.k === 'end' ? '' : text.slice(t.pos, t.end))).join(' ')} ` } catch { return false }
  return (f.has ?? []).every((x) => [x].flat().some((y) => s.includes(` ${y} `))) && !(f.not ?? []).some((x) => s.includes(` ${x} `))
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
    steps.push(`${p.kind === 'order' || isLong(p) ? '' : `Line ${line}: `}${name} becomes ${value === '' ? 'empty text' : value}`)
  })
  const shown = steps.slice(0, most), more = steps.length > most
  const last = p.kind === 'says' ? [] : [r.err ? `It stops with ${r.err.name}.` : `At the end it prints: ${outText(r.out) || 'nothing'}`]
  return [...(given ? [`Say ${given}.`] : []), ...shown.map((s) => `${s}.`), ...(more ? ['And so on.'] : []), ...last]
}
/** Before a hint that's code. */
export const CODE = '\u0001'
/** Lines of code one at a time, each with the } that come straight after it. */
function byLine(code: string): string[] {
  const out: string[] = []
  for (const l of code.split('\n')) if (/^\s*\}\s*$/.test(l) && out.length) out[out.length - 1] += `\n${l}`; else out.push(l)
  return out
}
/** The three hints, each a step nearer. */
export function hints(p: Problem, idea: string): string[][] {
  if (isLong(p)) {
    // The way through, then one run, then the lines one at a time. The last that says anything is left to whoever's typing.
    const steps = trace(p), lines = byLine(p.key.find((k) => k.includes('\n'))!)
    return [[...(p.draft.plan ?? [idea])], ...(steps.length ? [steps] : []), ...lines.slice(0, -1).map((l) => [`${CODE}${l}`])]
  }
  const line = p.bug ? p.bug.line + 1 : p.lines.findIndex((row) => row.some((x) => typeof x !== 'string')) + 1
  const first = p.key[0]?.trim().split(/[\s(;.]/)[0]
  const look = p.draft.look ?? (p.kind === 'fix' ? `Line ${line} is the one to change.` : p.kind === 'write' && first ? `The line starts with ${first}.`
    : p.kind === 'order' ? 'Find the line that has to come first: nothing it uses is made by another line.' : p.kind === 'blank' ? `Read the rest of line ${line}, and what comes after it: it says what kind of thing goes in the blank.` : 'Go one line at a time, and write down each value as it changes.')
  const steps = trace(p)
  return [[idea], ...(steps.length ? [steps] : []), [p.kind === 'fix' && p.draft.look ? `Line ${line}. ${p.draft.look}` : look]]
}
/** The code with the key's answer in it, or the line it prints. */
export const answerText = (p: Problem): string => (p.kind === 'says' ? (wanted(p)[0].err ? wanted(p)[0].err!.name : wanted(p)[0].out.trim()) : p.kind === 'fix' ? p.bug!.right.trim() : p.key.join(' … '))
