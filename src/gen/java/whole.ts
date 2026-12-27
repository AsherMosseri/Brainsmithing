// A whole program, as it's typed on the Small programs page: read, run from its
// main, and checked by calling what's in it. A lesson's answer goes through
// judge.ts; here there's nothing to count, only what happened and on which line.

import { printing, stuck, sums } from './ends.ts'
import { MEANS } from './judge.ts'
import type { Method } from './ast.ts'
import { JavaError, lex, nearest, straighten, type Tok } from './lex.ts'
import { LONGEST, MOST, tooLong } from './limits.ts'
import { ELSEWHERE, EXCEPTIONS, FACES, IN_JAVA_UTIL, packageOf as from, WIDE } from './lib.ts'
import { read } from './read.ts'
import { run, type Limits, type Ran } from './run.ts'
import { here, newer } from './says.ts'
import type { Typed } from './typed.ts'

export { here }


/** What Java said before the program could start, or what stopped it. `line` counts from 1; null where it isn't about one line. */
export interface Trouble { line: number | null; say: string; /** More than this page's Java knows, and no fault of the program. */ beyond?: true }
export type Ended =
  | { k: 'done' }
  /** It never started. */
  | { k: 'unread'; t: Trouble }
  /** It ran, and an error ended it. */
  | { k: 'error'; name: string; msg: string | null; t: Trouble }
  /** This page ended it. */
  | { k: 'stopped'; why: 'steps' | 'time' | 'lines' | 'deep' | 'big'; t: Trouble }
export interface Outcome { out: string; ended: Ended }

// ---------- what a check asks ----------

/** One thing tried on a program. */
export type Check =
  /** A value to work out, like "tip(50.0, 20)", and what it comes to when it's printed. */
  | { call: string; gives: string }
  /** Lines to run, and what they print. `about` says it in words, where the lines would take reading. */
  | { run: string; prints: string; about?: string }
  /** Lines the whole program prints, in this order, whatever stands between them. `given`: with other values in some of main's variables, by name, and then `about` says so. `never`: lines that have no place there. */
  | { main: readonly string[]; given?: Readonly<Record<string, string>>; never?: readonly string[]; about?: string }
export interface Checked {
  ok: boolean
  /** What went in: the call, the lines, or null for the program itself. */
  went: string | null
  about?: string
  /** What came out, and what was expected. */
  came: string
  wanted: string
  /** A line that was printed and has no place there. */
  stray?: string
  /** Why it came to nothing, where it did, or a fact about how the two differ. */
  note?: Trouble
}
/** `unread`: it doesn't compile, so nothing was tried. `cut`: one went on and on, so the ones after it weren't tried. */
export interface Checks { unread?: Trouble; checks: Checked[]; cut?: true }

// ---------- words ----------

/** The line a place in the text is on, from 1. */
const lineAt = (src: string, pos: number): number => src.slice(0, Math.max(0, pos)).split('\n').length

// ---------- reading ----------

/** The lines a lesson never has: what's imported from where. Real Java won't compile a program that uses a list and doesn't import it. */
export function imports(src: string, own: ReadonlySet<string>): void {
  const toks = lex(src), got = new Set<string>(), all = new Set<string>()
  const fail = (t: Tok, msg: string, fault?: JavaError['fault']): never => { throw new JavaError(t.pos, msg, fault) }
  let i = 0, classes = false
  for (; toks[i].k !== 'end'; i++) {
    const t = toks[i]
    if (t.k === 'kw' && ['class', 'interface', 'enum'].includes(t.v)) classes = true
    if (t.k !== 'kw' || t.v !== 'import') continue
    if (classes) fail(t, 'Imports go at the top, above the first class.')
    const parts: string[] = []
    let j = i + 1
    if (toks[j].v === 'static') fail(t, 'This page’s Java reader doesn’t know import static yet. It may be fine in real Java, so it isn’t counted. Try it another way.', 'beyond')
    for (; toks[j].k !== 'end' && toks[j].v !== ';'; j++) if (toks[j].v !== '.') parts.push(toks[j].v)
    const last = parts.at(-1) ?? '', pack = parts.slice(0, -1).join('.')
    if (last === '*' && ['java.util', 'java.util.function', 'java.lang'].includes(pack)) all.add(pack)
    else if (from(last) === pack) got.add(last)
    else if (parts.join('.') === 'java.util') fail(t, 'java.util is a whole package. One class from it is java.util.ArrayList, and all of them are java.util.*.')
    else if (pack === 'java.lang' && !from(last) && (last in WIDE || last in EXCEPTIONS || last in FACES)) { /* It's there without being asked for, too. */ } else if (pack === 'java.util' && !from(last) && !ELSEWHERE.has(last)) {
      const n = nearest(last, IN_JAVA_UTIL)
      fail(t, n ? `java.util has no ${last}. It has ${n}.` : `This page’s Java reader doesn’t know ${parts.join('.')} yet. It may be fine in real Java, so it isn’t counted. Try it another way.`, n ? 'name' : 'beyond')
    } else if (ELSEWHERE.has(last)) throw new JavaError(t.pos, `This page’s Java reader doesn’t know ${last} yet. It may be fine in real Java, so it isn’t counted. Try it another way.`, 'beyond')
    else if (from(last)) fail(t, `${last} is in ${from(last)}, not in ${pack || 'no package'}.`)
    else fail(t, `This page’s Java reader doesn’t know ${parts.join('.')} yet. It may be fine in real Java, so it isn’t counted. Try it another way.`, 'beyond')
    i = j
  }
  toks.forEach((t, k) => {
    if (t.k !== 'id' || own.has(t.v) || toks[k - 1]?.v === '.' || toks[k - 1]?.v === '@') return
    const pack = from(t.v)
    if (pack && !got.has(t.v) && !all.has(pack)) fail(t, `Java has to be told where ${t.v} is. That’s a line at the top: import ${pack}.${t.v};`)
  })
}

/** A program that compiles, and the class its main is in. Throws JavaError where it doesn't. */
export function open(src: string): { t: Typed; main: string } {
  if (src.length > LONGEST) throw new JavaError(src.length, 'This is longer than this app can read.', 'beyond')
  if (!lex(src).some((t) => t.k !== 'end')) throw new JavaError(src.length, 'There’s nothing here yet.')
  const t = read(src, false, true)
  imports(src, new Set(t.order.map((c) => c.name.slice(c.name.lastIndexOf('.') + 1))))
  const open = t.order.filter((c) => c.outer === null && c.vis === 'public')
  if (open.length > 1) throw new JavaError(open[1].p, `Only one class in a file can be public, and ${open[0].name} is already. Take the word off this one.`)
  const has = t.order.filter((c) => c.methods.some((m) => m.name === 'main')), at = has.find((c) => c.vis === 'public') ?? has[0]
  if (!at) throw new JavaError(t.order[0]?.p ?? 0, 'There’s no main, so nothing starts. A program starts at public static void main(String[] args).')
  const main = at.methods.find((m) => m.name === 'main' && m.params.length === 1 && m.params[0].t === 'String[]')
  if (!main) throw new JavaError(at.methods.find((m) => m.name === 'main')!.p, 'Java starts a program only at a main that takes String[] args.')
  if (!main.static || main.vis !== 'public' || main.ret !== 'void') throw new JavaError(main.p, `main has to be ${main.vis !== 'public' ? 'public' : !main.static ? 'static' : 'void'}, or Java can’t start there.`)
  return { t, main: at.name }
}

const trouble = (src: string, e: JavaError): Trouble => {
  const late = newer(src, e.pos, e.message)
  return { line: e.pos >= src.length && e.fault !== 'pair' ? null : lineAt(src, e.pos), say: late ?? here(e.message), ...(late || e.fault === 'beyond' ? { beyond: true as const } : {}) }
}
const LOST: Trouble = { line: null, say: 'This app’s Java couldn’t make sense of that. The program may be fine.', beyond: true }

// ---------- running ----------

export interface Clock { now: () => number; onOut?: (s: string) => void; ms?: number; /** Fewer than MOST, for a test that can't wait. */ steps?: number }
const limits = ({ now, onOut, ms = MOST.ms, steps = MOST.steps }: Clock): Limits => ({ steps, lines: MOST.lines, now, until: now() + ms, onOut })

/** An error by its name, and in the learner's words where it has a message. */
const named = (name: string, msg: string | null) => `${name}${msg ? ` (${msg})` : ''}`
function ended(src: string, t: Typed, r: Ran, ms: number): Ended {
  const line = (p: number) => (p >= src.length ? null : lineAt(src, p))
  // A loop that nothing in it could ever have ended is said for what it is, on its own line.
  const at = r.big ?? r.endless, loop = at === undefined || r.deep ? null : stuck(t, [at, ...(r.via ?? [])])
  if (loop && loop.p < src.length) return { k: 'stopped', why: r.big === undefined ? r.why ?? 'steps' : 'big', t: { line: line(loop.p), say: `${r.big !== undefined || r.why === 'lines' ? 'Stopped.' : r.why === 'time' ? tooLong(ms).split('. ')[0].concat('.') : 'Stopped after 200 million steps.'} This loop never ends. Does anything in it change ${loop.names.map((n) => `\`${n}\``).join(' or ')}?` } }
  if (r.err) return { k: 'error', name: r.err.name, msg: r.err.msg, t: { line: line(r.err.p), say: `It stopped here with ${named(r.err.name, r.err.msg)}.${MEANS[r.err.name] ? ` ${MEANS[r.err.name]}` : ''}` } }
  if (r.big !== undefined) return { k: 'stopped', why: 'big', t: { line: line(r.big), say: 'Stopped: this makes something bigger than this app can hold.' } }
  if (r.endless === undefined) return { k: 'done' }
  if (r.deep) return { k: 'stopped', why: 'deep', t: { line: r.endless ? line(r.endless) : null, say: 'Stopped: a method went on calling itself, hundreds of calls deep. Is there a case where it stops?' } }
  return { k: 'stopped', why: r.why ?? 'steps', t: { line: line(r.endless), say: STOPS[r.why ?? 'steps'](ms) } }
}
const STOPS = {
  time: tooLong,
  steps: () => 'Stopped after 200 million steps. Is there a loop that never ends?',
  lines: () => `Stopped after a lot of printing: ${MOST.lines} lines is the most here. Is there a loop that never ends?`,
} as const

/** Runs a program from its main. */
export function start(typed: string, clock: Clock): Outcome {
  const src = straighten(typed)
  let out = ''
  const heard: Clock = { ...clock, onOut: (s) => { out += s; clock.onOut?.(s) } }
  try {
    const { t, main } = open(src), r = run(t, main, 'main', undefined, limits(heard))
    return { out: r.out, ended: ended(src, t, r, clock.ms ?? MOST.ms) }
  } catch (e) {
    if (e instanceof JavaError) return { out, ended: { k: 'unread', t: trouble(src, e) } }
    return { out, ended: { k: 'unread', t: LOST } }
  }
}

// ---------- checking ----------

/** The class the checks are written in. It extends the program's own, so it can call what's in there by name. */
const CHECKER = 'Checks__'
/** A program with one check after it, ready to run. */
export const withCheck = (src: string, main: string, c: Check): string => `${src}\nclass ${CHECKER} extends ${main} { static void check() throws Exception { ${'call' in c ? `System.out.println(${c.call});` : 'run' in c ? c.run : `${main}.main(new String[0]);`} } }`

/** A program with other values in some of main's own variables: what's between the = and the ; where each is made. `gone` is one that isn't made there any more. */
export function refilled(src: string, given: Readonly<Record<string, string>>): { src: string; gone: string | null } {
  for (const [name, value] of Object.entries(given)) {
    const toks = lex(src), main = toks.findIndex((t, i) => t.v === 'main' && t.k === 'id' && toks[i - 1]?.v === 'void')
    let at = -1, deep = 0, held = 0
    for (let i = main + 1; main >= 0 && toks[i].k !== 'end'; i++) {
      const { v, k } = toks[i]
      if (k === 'op' && v === '{') deep++; else if (k === 'op' && v === '}' && --deep === 0) break
      if (k === 'op' && v === '(') held++; else if (k === 'op' && v === ')') held--
      if (deep > 0 && k === 'id' && v === name && (['id', 'kw'].includes(toks[i - 1].k) || [']', '>'].includes(toks[i - 1].v) || (toks[i - 1].v === ',' && !held))) { while (toks[i + 1].v === '[' || toks[i + 1].v === ']') i++; if (toks[i + 1].v === '=') { at = i + 2; break } }
    }
    if (at < 0) return { src, gone: name }
    let to = at
    for (deep = 0; toks[to].k !== 'end' && (deep > 0 || (toks[to].v !== ';' && toks[to].v !== ',')); to++) if (toks[to].k === 'op') { if ('([{'.includes(toks[to].v)) deep++; else if (')]}'.includes(toks[to].v)) deep-- }
    const was = src.slice(toks[at].pos, toks[to].pos)
    // As many lines as before, so an error is still on its own.
    src = src.slice(0, toks[at].pos) + value + '\n'.repeat(was.split('\n').length - 1) + src.slice(toks[to].pos)
  }
  return { src, gone: null }
}

const tidy = (s: string): string => s.split('\n').map((l) => l.trimEnd()).join('\n').replace(/^\n+|\n+$/g, '')
const NUMBER = /-?\d+(?:\.\d+)?(?:E-?\d+)?/g
/** Two doubles that are the same but for their last digits, which depend on how a sum was put. */
const close = (x: string, y: string): boolean => x === y || (x.includes('.') && y.includes('.') && Math.abs(Number(x) - Number(y)) <= 1e-9 * Math.max(1, Math.abs(Number(x))))
export function alike(got: string, want: string): boolean {
  if (got === want) return true
  const x = got.match(NUMBER) ?? [], y = want.match(NUMBER) ?? []
  return got.replace(NUMBER, '#') === want.replace(NUMBER, '#') && x.length === y.length && x.every((n, i) => close(n, y[i]))
}
/** Whether every line is there, in this order; if not, the first that isn't. */
function missing(out: string, lines: readonly string[]): string | null {
  const has = tidy(out).split('\n')
  let at = 0
  for (const want of lines) { const i = has.findIndex((l, k) => k >= at && alike(l, want.trimEnd())); if (i < 0) return want; at = i + 1 }
  return null
}
/** What the two have in common, where that's worth knowing. */
function apart(came: string, wanted: string): string | undefined {
  if (!came) return undefined
  const squash = (s: string) => s.replace(/\s+/g, '')
  if (`${came}.0` === wanted) return 'The number is right. It comes back as a whole number, and a double is wanted.'
  if (came === `${wanted}.0`) return 'The number is right. It comes back as a double, and a whole number is wanted.'
  if (squash(came) === squash(wanted)) return 'The letters are right. Only the spaces or line breaks are off.'
  if (squash(came).toLowerCase() === squash(wanted).toLowerCase()) return 'Only the capitals are off.'
  return undefined
}

/** The method a check calls first, where the program has just one by that name. */
function called(t: Typed, main: string, text: string): Method | null {
  const name = /^(?:System\.out\.println\()?([a-z]\w*)\(/.exec(text)?.[1], all = t.classes.get(main)?.methods.filter((m) => m.name === name) ?? []
  return all.length === 1 ? all[0] : null
}
/** Why a value isn't the one that was asked for, where how the program is written says so. */
function why(src: string, t: Typed, main: string, c: Check, came: string, wanted: string): Trouble | undefined {
  const m = 'call' in c ? called(t, main, c.call) : null, printed = came.split('\n'), want = wanted.split('\n')
  if (m && printing(m) && printed.length > want.length) {
    if (alike(printed.slice(-want.length).join('\n'), wanted)) return { line: lineAt(src, m.p), say: `The answer is right. \`${m.name}\` also prints, and here it only gives back.` }
    if (want.length === 1 && printed.some((l) => alike(l, wanted))) return { line: lineAt(src, m.p), say: `\`${m.name}\` prints the answer. Give it back with \`return\`.` }
  }
  // ':' + " " is text, and ':' + ' ' is the number 90: the sign it was to print is missing, and a number stands there.
  const many = (s: string, x: string) => s.split(x).length
  for (const s of sums(t)) {
    const x = s.text.find((y) => many(came, y) < many(wanted, y))
    if (x !== undefined && s.p < src.length) return { line: lineAt(src, s.p), say: `${s.two ? 'Two chars added make a number.' : 'A char added to a number makes a number.'} Use "${s.text[0].replace('\n', '\\n')}".` }
  }
  return undefined
}
/** One check. `t` is the program by itself, already read. */
function one(own: string, t: Typed, main: string, c: Check, clock: Clock): { c: Checked; endless: boolean } {
  const { src, gone: lost } = 'main' in c && c.given ? refilled(own, c.given) : { src: own, gone: null }
  const went = 'call' in c ? c.call : 'run' in c ? c.run : null, about = !('call' in c) && c.about ? { about: c.about } : {}
  const wanted = 'call' in c ? c.gives : 'run' in c ? tidy(c.prints) : c.main.join('\n'), base = { went, ...about, wanted }, text = withCheck(src, main, c)
  if (lost !== null) return { c: { ...base, ok: false, came: '', note: { line: null, say: `This check gives \`${lost}\` something else to start with, and nothing in \`main\` makes \`${lost}\` any more. Put its line back as it was at first.` } }, endless: false }
  let r: Ran, whole: Typed
  try { whole = read(text, false, true, CHECKER); r = run(whole, CHECKER, 'check', undefined, limits(clock)) } catch (e) {
    if (!(e instanceof JavaError)) return { c: { ...base, ok: false, came: '', note: LOST }, endless: false }
    // Asked for a value, and it's void.
    const m = e.message.startsWith('This method gives nothing back') ? called(t, main, text.slice(e.pos)) : null
    if (m?.ret === 'void') return { c: { ...base, ok: false, came: '', note: { line: lineAt(src, m.p), say: 'call' in c && printing(m) ? `\`${m.name}\` prints the answer. Give it back with \`return\`.` : `\`${m.name}\` is \`void\`, so it gives nothing back. Put a type in its place, and give the answer back with \`return\`.` } }, endless: false }
    return { c: { ...base, ok: false, came: '', note: trouble(src, e) }, endless: false }
  }
  const end = ended(src, whole, r, clock.ms ?? MOST.ms), came = tidy(r.out)
  if (end.k === 'error' || end.k === 'stopped') return { c: { ...base, ok: false, came, note: end.t }, endless: end.k === 'stopped' }
  if ('main' in c) {
    const gone = missing(r.out, c.main), printed = tidy(r.out).split('\n')
    const say = gone === null ? undefined : printed.some((l) => alike(l, gone.trimEnd())) ? 'That line is printed, but not in this place. The order counts.'
      : /[a-z]{3}/i.test(gone) ? apart(printed.find((l) => apart(l, gone)) ?? '', gone) : undefined
    const note = say ? { line: null, say } : gone === null ? undefined : why(src, t, main, c, came, c.main.join('\n'))
    const stray = gone === null ? c.never?.find((x) => printed.some((l) => alike(l, x))) : undefined
    if (stray !== undefined) return { c: { ...base, ok: false, came, stray }, endless: false }
    return { c: { ...base, ok: gone === null, came, wanted: gone ?? wanted, ...(note ? { note } : {}) }, endless: false }
  }
  const ok = alike(came, tidy(wanted)), say = ok ? undefined : apart(came, wanted), note = ok ? undefined : say ? { line: null, say } : why(src, t, main, c, came, tidy(wanted))
  return { c: { ...base, ok, came, ...(note ? { note } : {}) }, endless: false }
}

/** Tries every check on a program. One that goes on and on is the last. */
export function check(typed: string, checks: readonly Check[], clock: Clock): Checks {
  const src = straighten(typed), out: Checked[] = []
  let main: string, t: Typed
  try { ({ main, t } = open(src)) } catch (e) { return { unread: e instanceof JavaError ? trouble(src, e) : LOST, checks: [] } }
  for (const c of checks) {
    const x = one(src, t, main, c, { now: clock.now, ms: clock.ms })
    out.push(x.c)
    if (x.endless && out.length < checks.length) return { checks: out, cut: true }
  }
  return { checks: out }
}
