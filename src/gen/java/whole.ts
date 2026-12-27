// A whole program, as it's typed on the Small programs page: read, run from its
// main, and checked by calling what's in it. A lesson's answer goes through
// judge.ts; here there's nothing to count, only what happened and on which line.

import { MEANS } from './judge.ts'
import { JavaError, lex, nearest, straighten, type Tok } from './lex.ts'
import { LONGEST, MOST, tooLong } from './limits.ts'
import { ELSEWHERE, EXCEPTIONS, FACES, IN_UTIL, WIDE } from './lib.ts'
import { read } from './read.ts'
import { run, type Limits, type Ran } from './run.ts'
import type { Typed } from './typed.ts'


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
  /** Lines the whole program prints, in this order, whatever stands between them. */
  | { main: readonly string[] }
export interface Checked {
  ok: boolean
  /** What went in: the call, the lines, or null for the program itself. */
  went: string | null
  about?: string
  /** What came out, and what was expected. */
  came: string
  wanted: string
  /** Why it came to nothing, where it did, or a fact about how the two differ. */
  note?: Trouble
}
/** `unread`: it doesn't compile, so nothing was tried. `cut`: one went on and on, so the ones after it weren't tried. */
export interface Checks { unread?: Trouble; checks: Checked[]; cut?: true }

// ---------- words ----------

/** What a message made for a lesson says here, where nothing is ever counted. */
export const here = (msg: string): string => {
  const m = /^This page’s Java reader doesn’t know (.*?) yet\./.exec(msg), what = m?.[1] ?? '', own = Object.hasOwn(SAID, what) ? SAID[what] : null
  if (own) return own
  return msg.replace(/^This page’s Java reader doesn’t know/, 'This app’s Java doesn’t know').replace(/This page’s (?:Java )?reader/g, 'This app’s Java')
    .replace(/It may be fine in real Java, so it isn’t counted\. Try it another way\./, 'It may be fine in real Java. Here, it needs another way.')
    .replace(/(It’s|They’re) fine in real Java, so it isn’t counted\. Try it another way\./, '$1 fine in real Java. Here, it needs another way.')
    .replace(/ It isn’t counted\. Try it another way\./, ' So this app can’t show it. Try it another way.')
}
const TYPED = 'A program here can’t ask for typing. Put what it would read in a list or an array, and go through that.'
const NEWER = (what: string, way: string) => `${what} came to Java after version 8, and this app’s Java is version 8, as on an FTC robot. ${way}`
const DICE = 'It’s different every time it runs, so nothing here could check it. Give a Random a number to start from, like new Random(7).'
const SAID: Readonly<Record<string, string>> = {
  Scanner: `This app’s Java doesn’t know Scanner. ${TYPED}`, 'System.in': `This app’s Java doesn’t know System.in. ${TYPED}`, 'System.console': `This app’s Java doesn’t know System.console. ${TYPED}`,
  random: `This app’s Java doesn’t know Math.random. ${DICE}`, 'a Random with no seed': `This app’s Java doesn’t know a Random with nothing in its ( ). ${DICE}`, 'shuffle without a Random that has a seed': `This app’s Java doesn’t know shuffle with only a list. ${DICE}`,
  repeat: NEWER('repeat', 'A loop does the same.'), isBlank: NEWER('isBlank', 'trim and then isEmpty do the same.'), strip: NEWER('strip', 'trim does nearly the same.'), lines: NEWER('lines', 'split does the same.'),
}

/** The line a place in the text is on, from 1. */
const lineAt = (src: string, pos: number): number => src.slice(0, Math.max(0, pos)).split('\n').length

// ---------- reading ----------

const UTIL = new Set(['ArrayList', 'List', 'HashMap', 'Map', 'HashSet', 'Set', 'Collection', 'Collections', 'Arrays', 'Comparator', 'Random', ...IN_UTIL])
const FUNCTION = new Set(Object.keys(FACES).filter((x) => !['Runnable', 'Comparable', 'Comparator'].includes(x)))
/** Which package a class of Java's own has to be imported from; undefined for one that's always there. */
const from = (name: string): string | undefined => (UTIL.has(name) ? 'java.util' : FUNCTION.has(name) ? 'java.util.function' : undefined)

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
      const n = nearest(last, UTIL)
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

/** Two things of newer Java that read as slips to a reader of version 8. */
const newer = (src: string, e: JavaError): string | null =>
  e.message.startsWith('A quotation mark opens') && src.slice(e.pos - 2, e.pos + 1) === '"""' ? NEWER('Text between """', 'Join the lines with + and \\n.')
    : e.message.endsWith('a type named record.') ? NEWER('record', 'A class with fields and a constructor does the same.') : null
const trouble = (src: string, e: JavaError): Trouble => {
  const new_ = newer(src, e)
  return { line: e.pos >= src.length && e.fault !== 'pair' ? null : lineAt(src, e.pos), say: new_ ?? here(e.message), ...(new_ || e.fault === 'beyond' ? { beyond: true as const } : {}) }
}
const LOST: Trouble = { line: null, say: 'This app’s Java couldn’t make sense of that. The program may be fine.', beyond: true }

// ---------- running ----------

export interface Clock { now: () => number; onOut?: (s: string) => void; ms?: number; /** Fewer than MOST, for a test that can't wait. */ steps?: number }
const limits = ({ now, onOut, ms = MOST.ms, steps = MOST.steps }: Clock): Limits => ({ steps, lines: MOST.lines, now, until: now() + ms, onOut })

/** An error by its name, and in the learner's words where it has a message. */
const named = (name: string, msg: string | null) => `${name}${msg ? ` (${msg})` : ''}`
function ended(src: string, r: Ran, ms: number): Ended {
  const line = (p: number) => (p >= src.length ? null : lineAt(src, p))
  if (r.err) return { k: 'error', name: r.err.name, msg: r.err.msg, t: { line: line(r.err.p), say: `It stopped here with ${named(r.err.name, r.err.msg)}.${MEANS[r.err.name] ? ` ${MEANS[r.err.name]}` : ''}` } }
  if (r.big !== undefined) return { k: 'stopped', why: 'big', t: { line: line(r.big), say: 'Stopped: this makes something bigger than this app can hold.' } }
  if (r.endless === undefined) return { k: 'done' }
  if (r.deep) return { k: 'stopped', why: 'deep', t: { line: r.endless ? line(r.endless) : null, say: 'Stopped: a method went on calling itself, hundreds of calls deep. Is there a case where it stops?' } }
  const at = line(r.endless)
  return { k: 'stopped', why: r.why ?? 'steps', t: { line: at, say: STOPS[r.why ?? 'steps'](ms) } }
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
    return { out: r.out, ended: ended(src, r, clock.ms ?? MOST.ms) }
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
  if (squash(came) === squash(wanted)) return 'The signs are right. The spaces or the line breaks aren’t.'
  if (squash(came).toLowerCase() === squash(wanted).toLowerCase()) return 'Only the capitals are off.'
  return undefined
}

function one(src: string, main: string, c: Check, clock: Clock): { c: Checked; endless: boolean } {
  const went = 'call' in c ? c.call : 'run' in c ? c.run : null, about = 'run' in c && c.about ? { about: c.about } : {}
  const wanted = 'call' in c ? c.gives : 'run' in c ? tidy(c.prints) : c.main.join('\n'), base = { went, ...about, wanted }
  let r: Ran
  try { r = run(read(withCheck(src, main, c), false, true), CHECKER, 'check', undefined, limits(clock)) } catch (e) {
    if (!(e instanceof JavaError)) return { c: { ...base, ok: false, came: '', note: LOST }, endless: false }
    const t = trouble(src, e)
    return { c: { ...base, ok: false, came: '', note: e.fault === 'private' && t.line === null ? { line: null, say: `${t.say} The checks are outside it. Take the word private off.` } : t }, endless: false }
  }
  const end = ended(src, r, clock.ms ?? MOST.ms), came = tidy(r.out)
  if (end.k === 'error' || end.k === 'stopped') return { c: { ...base, ok: false, came, note: end.t }, endless: end.k === 'stopped' }
  if ('main' in c) {
    const gone = missing(r.out, c.main), printed = tidy(r.out).split('\n')
    const say = gone === null ? undefined : printed.some((l) => alike(l, gone.trimEnd())) ? 'That line is printed, but not in this place. The order counts.'
      : /[a-z]{3}/i.test(gone) ? apart(printed.find((l) => apart(l, gone)) ?? '', gone) : undefined
    return { c: { ...base, ok: gone === null, came, wanted: gone ?? wanted, ...(say ? { note: { line: null, say } } : {}) }, endless: false }
  }
  const ok = alike(came, tidy(wanted)), say = ok ? undefined : apart(came, wanted)
  return { c: { ...base, ok, came, ...(say ? { note: { line: null, say } } : {}) }, endless: false }
}

/** Tries every check on a program. One that goes on and on is the last. */
export function check(typed: string, checks: readonly Check[], clock: Clock): Checks {
  const src = straighten(typed), out: Checked[] = []
  let main: string
  try { main = open(src).main } catch (e) { return { unread: e instanceof JavaError ? trouble(src, e) : LOST, checks: [] } }
  for (const c of checks) {
    const x = one(src, main, c, { now: clock.now, ms: clock.ms })
    out.push(x.c)
    if (x.endless && out.length < checks.length) return { checks: out, cut: true }
  }
  return { checks: out }
}
