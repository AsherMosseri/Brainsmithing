// Runs a checked program the way Java would: 32-bit whole numbers that wrap,
// text and boxed numbers that are objects with an identity, arguments worked
// out left to right, and the same errors in the same places. It walks the tree;
// nothing is ever turned into JavaScript. After STEPS steps it gives up, so a
// loop that never ends can't hang the page, and it stops at a text or a list far
// bigger than any lesson needs, so one that grows can't fill its memory.

import type { Class, Const, Expr, Method, Stmt, Target } from './ast.ts'
import { JavaError } from './lex.ts'
import { EXCEPTIONS, IN_UTIL } from './lib.ts'
import { Dice, pattern, pieces } from './wide.ts'
import { lastName } from './parse.ts'
import { fixed, primText } from './text.ts'
import { arith, boxOf, change, compare, convert, elementOf, isPrim, setText, shift, unboxed, type Typed } from './typed.ts'

setText(primText)

export const STEPS = 200_000
const DEEP = 300, LONG = 20_000, BIG = 20_000
/** How many steps go by between looks at the clock. */
const LOOK = 2000

class Str { readonly s: string; constructor(s: string) { this.s = s } }
class Box { readonly t: string; readonly v: Const; constructor(t: string, v: Const) { this.t = t; this.v = v } }
class Arr { readonly t: string; readonly a: V[]; constructor(t: string, a: V[]) { this.t = t; this.a = a } }
/** `fixed`: it can't grow or shrink. `same`: what's in it can't change either, as nCopies gives it. */
class List { a: V[] = []; mod = 0; fixed = false; same = false }
class Obj { readonly c: Class; readonly f = new Map<string, V>(); readonly name: string | null; readonly ord: number; constructor(c: Class, name: string | null = null, ord = -1) { this.c = c; this.name = name; this.ord = ord } }
/** `own`: Java made it, so where it has no message here, a newer Java may write one. */
class Exc { readonly t: string; readonly msg: string | null; readonly own: boolean; constructor(t: string, msg: string | null, own = false) { this.t = t; this.msg = msg; this.own = own } }
/** A map: what's in it, in the order Java's own HashMap goes through it, which is by where each key's hash puts it. */
class Hash {
  readonly at = new Map<Const | object, { k: V; v: V; h: number | null; n: number; pair?: Pair }>()
  /** How many places its table has, and how often something was put in or taken out. */
  size = 0; mod = 0; n = 0
  /** A TreeMap's: in the order of its keys. */
  tree = false
  find: (k: V) => [Const | object, number | null] = () => ['', null]
  get(k: V) { return this.at.get(this.find(k)[0]) }
  /** `front`: merge puts a new key ahead of the ones that share its place, where put adds it after them. */
  put(k: V, v: V, front = false): V {
    const [id, h] = this.find(k), old = this.at.get(id)
    if (old) { const was = old.v; old.v = v; return was }
    this.n++
    this.at.set(id, { k, v, h, n: front ? -this.n : this.n })
    this.mod++
    if (!this.size) this.size = 16
    if (this.at.size > this.size * 0.75) this.size *= 2
    return null
  }
  drop(k: V): V { const [id] = this.find(k), old = this.at.get(id); if (!old) return null; this.at.delete(id); this.mod++; return old.v }
  /** Room for so many, as a copy starts out. */
  room(n: number): void { this.size = 1; while (this.size < n) this.size *= 2 }
}
/** A set, or a map's keys: the keys of a map. */
class Keys { readonly m: Hash; readonly part: boolean; constructor(m: Hash, part = false) { this.m = m; this.part = part } }
/** A map's values. */
class Vals { readonly m: Hash; constructor(m: Hash) { this.m = m } }
/** One key with its value, out of a map: it's the map's own, so it changes when that does. */
class Pair { readonly e: { k: V; v: V }; constructor(e: { k: V; v: V }) { this.e = e } }
/** Everything in a map, a pair at a time. */
class Pairs { readonly m: Hash; constructor(m: Hash) { this.m = m } }
/** Text that can change. */
class Text { s: string; constructor(s: string) { this.s = s } }
/** A lambda, or a rule Java made: what it does with what it's handed. */
class Fn { readonly t: string; readonly go: (args: V[], p: number) => V; constructor(t: string, go: (args: V[], p: number) => V) { this.t = t; this.go = go } }
/** A value while the program runs: a primitive as itself, everything else as an object or null. */
type V = number | bigint | boolean | Str | Box | Arr | List | Hash | Keys | Vals | Pair | Pairs | Text | Dice | Fn | Obj | Exc | null | undefined

/** Java stopped with an error. */
class Thrown extends Error { readonly x: Exc; p: number; placed = false; constructor(x: Exc, p: number) { super(x.t); this.x = x; this.p = p } }
class Endless extends Error { /** The calls it was in, the nearest first. */ readonly via: number[] = []; readonly p: number; readonly big: boolean; readonly deep: boolean; readonly why: Ran['why']; constructor(p: number, big = false, deep = false, why?: Ran['why']) { super('endless'); this.p = p; this.big = big; this.deep = deep; this.why = why } }

export interface Ran {
  out: string
  /** The error that stopped it, by Java's name for it. */
  err?: { name: string; msg: string | null; p: number }
  /** Where it was when it had gone on far too long. */
  endless?: number
  /** It was methods calling methods with no end to it, not a loop. */
  deep?: true
  /** Where it made something bigger than this holds. */
  big?: number
  /** The calls it was in when it was stopped, the nearest first. */
  via?: readonly number[]
  /** With limits of its own: which one it came to. */
  why?: 'steps' | 'time' | 'lines'
}
/** How far a whole program may go (docs/programs.md). A lesson's answer goes by STEPS and LONG alone. */
export interface Limits {
  steps: number
  lines: number
  /** The clock, and when to stop by it. */
  now: () => number
  until: number
  /** Told what's printed, as it's printed. */
  onOut?: (s: string) => void
}
/** Told each time a variable gets a value, for a trace. */
export type Watch = (name: string, value: string, p: number) => void

/** One % code of a format: "%-6.2f". */
interface Code { text: string; flags: string; width: number | null; prec: number | null; c: string }
type Frame = { v: V[]; self: Obj | null; ret: string }
const BREAK = 1, CONTINUE = 2, RETURN = 3

export function run(prog: Typed, cls: string, method: string, watch?: Watch, limits?: Limits): Ran {
  const most = limits?.steps ?? STEPS
  let out = '', steps = 0, deep = 0, lines = 0, look = limits ? LOOK : Infinity, given: V
  const words = new Map<string, Str>(), small = new Map<string, Box>(), statics = new Map<string, V>(), ready = new Set<string>(), enums = new Map<string, Obj[]>()
  const word = (s: string): Str => { let w = words.get(s); if (!w) words.set(s, w = new Str(s)); return w }
  const oops = (t: string, msg: string | null, p: number): never => { throw new Thrown(new Exc(t, msg, true), p) }
  const tick = (p: number, n = 1): void => {
    steps += n
    if (steps > most) throw new Endless(p, false, false, limits && 'steps')
    if (steps > look) { look = steps + LOOK; if (limits!.now() > limits!.until) throw new Endless(p, false, false, 'time') }
  }
  /** Making or reading something long takes as many steps as it's long, give or take. */
  const weigh = (p: number, n: number): void => { if (n > BIG) throw new Endless(p, true); if (n > 64) tick(p, n >> 4) }
  const made = (s: string, p: number): Str => { weigh(p, s.length); return new Str(s) }
  /** Where real Java's answer changes from one version or one run to the next. */
  const varies = (p: number, what: string): never => { throw new JavaError(p, `${what} It isn’t counted. Try it another way.`, 'beyond') }
  const say = (s: string, p: number): void => {
    if (limits) {
      if (lines >= limits.lines) throw new Endless(p, false, false, 'lines')
      lines += s.split('\n').length - 1
      limits.onOut?.(s)
    }
    out += s
    if (out.length > LONG) throw new Endless(p, false, false, limits && 'lines')
  }

  // ---------- values ----------

  /** Small numbers share one box each, as Java's do. */
  function box(t: string, v: Const): Box {
    const shared = t === 'Boolean' || ((t === 'Integer' || t === 'Long') && Number(v) >= -128 && Number(v) <= 127) || (t === 'Character' && Number(v) <= 127)
    if (!shared) return new Box(t, v)
    const k = `${t}${v}`
    let b = small.get(k)
    if (!b) small.set(k, b = new Box(t, v))
    return b
  }
  function conv(v: V, from: string, to: string, p: number): V {
    if (from === to) return v
    if (isPrim(to)) {
      if (!isPrim(from)) {
        if (v === null || v === undefined) return oops('NullPointerException', null, p)
        const b = v as Box
        return change(b.v, b.t, to) as V
      }
      return change(v as Const, from, to) as V
    }
    if (!isPrim(from)) return v
    const u = unboxed(to) ?? from
    return box(boxOf(u), change(v as Const, from, u))
  }
  const zero = (t: string): V => (!isPrim(t) ? null : t === 'boolean' ? false : t === 'long' ? 0n : 0)

  function text(v: V, p: number): string {
    if (v === null || v === undefined) return 'null'
    if (v instanceof Str) return v.s
    if (v instanceof Box) return primText(v.v, unboxed(v.t)!)
    if (v instanceof List) weigh(p, v.a.length * 4)
    if (v instanceof List) return `[${v.a.map((x) => (x === v ? '(this Collection)' : text(x, p))).join(', ')}]`
    if (v instanceof Arr) return `${{ 'int[]': '[I', 'double[]': '[D', 'boolean[]': '[Z', 'char[]': '[C', 'long[]': '[J', 'float[]': '[F' }[v.t] ?? `[L${v.t.slice(0, -2)};`}@…`
    if (v instanceof Hash) { weigh(p, v.at.size * 6); return `{${along(v, p).map((e) => `${e.k === v ? '(this Map)' : text(e.k, p)}=${e.v === v ? '(this Map)' : text(e.v, p)}`).join(', ')}}` }
    if (v instanceof Keys || v instanceof Vals) { weigh(p, v.m.at.size * 4); return `[${items(v, p).map((x) => text(x, p)).join(', ')}]` }
    if (v instanceof Pairs) { weigh(p, v.m.at.size * 6); return `[${items(v, p).map((x) => text(x, p)).join(', ')}]` }
    if (v instanceof Pair) return `${text(v.e.k, p)}=${text(v.e.v, p)}`
    if (v instanceof Text) return v.s
    if (v instanceof Dice) return varies(p, 'What a Random looks like as text changes from run to run.')
    if (v instanceof Fn) return varies(p, 'What a lambda looks like as text changes from run to run.')
    if (v instanceof Exc) { const m = message(v, p); return `java.${IN_UTIL.has(v.t) ? 'util' : 'lang'}.${v.t}${m === null ? '' : `: ${m}`}` }
    if (v instanceof Obj) {
      const m = find(v.c, 'toString', [])
      if (m) { const s = invoke(m, v, [], p); return s === null ? 'null' : (s as Str).s }
      return v.name ?? `${lastName(v.c.name)}@…`
    }
    return String(v)
  }
  const message = (x: Exc, p: number): string | null => (x.own && (x.t === 'StringIndexOutOfBoundsException' || (x.msg === null && ['NullPointerException', 'ClassCastException', 'NumberFormatException'].includes(x.t))) ? varies(p, `What Java writes in a ${x.t} depends on its version.`) : x.msg)

  // ---------- maps and sets ----------

  /** What a key is kept under here, and its hash as Java has it; null where that's different every run. */
  function hashed(v: V, p: number): [Const | object, number | null] {
    if (v === null || v === undefined) return ['null', 0]
    if (v instanceof Str) { weigh(p, v.s.length); let h = 0; for (let i = 0; i < v.s.length; i++) h = (Math.imul(h, 31) + v.s.charCodeAt(i)) | 0; return [`"${v.s}`, h] }
    if (v instanceof Box) {
      const n = v.v
      if (v.t === 'Boolean') return [`Boolean ${n}`, n ? 1231 : 1237]
      if (v.t === 'Long') return [`Long ${n}`, Number(BigInt.asIntN(32, (n as bigint) ^ (BigInt.asUintN(64, n as bigint) >> 32n)))]
      if (v.t === 'Double') { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, n as number); return [`Double ${Object.is(n, -0) ? '-0' : n}`, d.getInt32(0) ^ d.getInt32(4)] }
      if (v.t === 'Float') return varies(p, 'This page’s Java reader doesn’t keep floats in maps or sets.')
      return [`${v.t} ${n}`, n as number]
    }
    if (v instanceof List) { let h = 1, id = '['; for (const x of v.a) { const [i, n] = hashed(x, p); if (n === null || typeof i === 'object') return varies(p, 'This page’s Java reader can’t look things up by a list like this.'); h = (Math.imul(h, 31) + n) | 0; id += `${String(i).length}:${String(i)}` } return [id, h] }
    if (v instanceof Hash || v instanceof Keys || v instanceof Vals || v instanceof Pair || v instanceof Pairs) return varies(p, 'This page’s Java reader can’t look things up by a map or a set.')
    // Two objects are one key only when hashCode says so, and the reader has no hashCode.
    if (v instanceof Obj && find(v.c, 'hashCode', [])) return varies(p, 'This page’s Java reader doesn’t use a hashCode of your own.')
    return [v as object, null]
  }
  const hash = (): Hash => { const m = new Hash(); m.find = (k) => hashed(k, 0); return m }
  /** What's in a map, in Java's order. */
  function along(m: Hash, p: number) {
    const all = [...m.at.values()]
    tick(p, all.length >> 3)
    if (m.tree) { tick(p, all.length); return all.sort((a, b) => natural(a.k, b.k, p)) }
    if (all.length > 1 && all.some((e) => e.h === null)) varies(p, 'The order things come out of this map or set changes from run to run.')
    const place = (h: number) => (h ^ (h >>> 16)) & (m.size - 1)
    return all.sort((a, b) => place(a.h ?? 0) - place(b.h ?? 0) || a.n - b.n)
  }
  /** Everything in a list, a set or a map's values, in order. */
  const items = (v: V, p: number): V[] => (v instanceof List ? v.a : v instanceof Keys ? along(v.m, p).map((e) => e.k) : v instanceof Vals ? along(v.m, p).map((e) => e.v) : v instanceof Pairs ? along(v.m, p).map((e) => (e.pair ??= new Pair(e))) : oops('NullPointerException', null, p))
  /** Asks a lambda, or an object whose class has the method. */
  function ask(f: V, name: string, a: V[], p: number): V {
    if (f instanceof Fn) return f.go(a, p)
    if (f === null || f === undefined) return oops('NullPointerException', null, p)
    return invoke(named((f as Obj).c, name, a.length), f as Obj, a, p)
  }
  /** A class's own version of an interface's one method. */
  const named = (c: Class, name: string, n: number): Method => { const m = [...chain(c)].reverse().flatMap((x) => x.methods).find((x) => x.name === name && x.body && x.params.length === n); return m! }
  /** Java's own order for two of a kind. */
  function natural(x: V, y: V, p: number): number {
    if (x === null || y === null || x === undefined || y === undefined) return oops('NullPointerException', null, p)
    if (x instanceof Str) return order(x.s, (y as Str).s)
    if (x instanceof Box) return boxed(x.t, 'compareTo', '', x, [y], p) as number
    const o = x as Obj
    if (o.c.kind === 'enum') return o.ord - (y as Obj).ord
    return ask(o, 'compareTo', [y], p) as number
  }
  /** Sorts as Java does it for up to 31 things, so even a rule that contradicts itself comes to the same. */
  function sort(a: V[], by: (x: V, y: V) => number, p: number): void {
    const n = a.length
    if (n < 2) return
    const less = (x: V, y: V) => { tick(p); return by(x, y) < 0 }
    let run = 1
    if (less(a[run++], a[0])) { while (run < n && less(a[run], a[run - 1])) run++; a.splice(0, run, ...a.slice(0, run).reverse()) } else while (run < n && !less(a[run], a[run - 1])) run++
    for (let i = run; i < n; i++) {
      const x = a[i]
      let lo = 0, hi = i
      while (lo < hi) { const mid = (lo + hi) >>> 1; if (less(x, a[mid])) hi = mid; else lo = mid + 1 }
      a.splice(i, 1)
      a.splice(lo, 0, x)
    }
  }
  /** The order a rule gives, or Java's own where it's null. */
  const byRule = (rule: V, p: number) => (x: V, y: V): number => (rule === null ? natural(x, y, p) : ask(rule, 'compare', [x, y], p) as number)
  /** A value of a known type as text: a char is a letter and a double has its point. */
  const show = (v: V, t: string, p: number): string => (isPrim(t) ? primText(v as Const, t) : text(v, p))

  function same(a: V, b: V, p: number): boolean {
    if (a === b) return true
    if (a === null || a === undefined || b === null || b === undefined) return false
    if (a instanceof Str) { weigh(p, a.s.length); return b instanceof Str && a.s === b.s }
    if (a instanceof Box) return b instanceof Box && a.t === b.t && Object.is(a.v, b.v)
    if (a instanceof Hash) return b instanceof Hash && a.at.size === b.at.size && [...a.at.values()].every((e) => { const o = b.get(e.k); return o !== undefined && same(e.v, o.v, p) })
    if (a instanceof Keys) return b instanceof Keys && a.m.at.size === b.m.at.size && [...a.m.at.values()].every((e) => b.m.get(e.k) !== undefined)
    if (a instanceof Pair) return b instanceof Pair && same(a.e.k, b.e.k, p) && (a.e.v === b.e.v || same(a.e.v, b.e.v, p))
    if (a instanceof List) return b instanceof List && a.a.length === b.a.length && a.a.every((x, i) => same(x, b.a[i], p))
    if (a instanceof Obj) { const m = find(a.c, 'equals', ['Object']); if (m) return invoke(m, a, [b], p) as boolean }
    return false
  }

  // ---------- classes ----------

  function find(c: Class, name: string, params: string[]): Method | null {
    for (let x: Class | undefined = c; x; x = x.super ? prog.classes.get(x.super) : undefined) {
      const m = x.methods.find((y) => y.name === name && y.body && y.params.length === params.length && y.params.every((q, i) => q.t === params[i]))
      if (m) return m
    }
    return null
  }
  /** A class gets ready the first time it's used, as in Java. */
  function wake(name: string): void {
    if (ready.has(name)) return
    ready.add(name)
    const c = prog.classes.get(name)
    if (!c) return
    if (c.super) wake(c.super)
    if (c.kind === 'enum' && !c.given) enums.set(name, c.consts.map((n, i) => new Obj(c, n, i)))
    const fs = c.fields.filter((f) => f.static)
    for (const f of fs) statics.set(f.key, f.c !== undefined ? constant(f.c, f.t) : zero(f.t))
    if (c.given) {
      const all: Obj[] = []
      enums.set(name, all)
      c.consts.forEach((n, i) => {
        const { args, to } = c.given![i], o = new Obj(c, n, i), fr: Frame = { v: [], self: null, ret: 'void' }
        for (const f of c.fields) if (!f.static) o.f.set(f.key, zero(f.t))
        all.push(o)
        build(c, to ?? null, o, args.map((a, k) => conv(ev(a, fr), a.t, to!.params[k].t, a.p)), c.given![i].p)
      })
    }
    for (const f of fs) if (f.init && f.c === undefined) statics.set(f.key, conv(ev(f.init, { v: [], self: null, ret: 'void' }), f.init.t, f.t, f.p))
  }
  const enumOf = (name: string): Obj[] => { wake(name); return enums.get(name)! }
  const constant = (c: Const, t: string): V => (typeof c === 'string' ? word(c) : t === 'String' ? word(String(c)) : c)
  const chain = (c: Class): Class[] => { const up: Class | undefined = c.super ? prog.classes.get(c.super) : undefined; return up ? [...chain(up), c] : [c] }

  function make(name: string, ctor: Method | null, args: V[], p: number): Obj {
    wake(name)
    const c = prog.classes.get(name)!, o = new Obj(c)
    for (const x of chain(c)) for (const f of x.fields) if (!f.static) o.f.set(f.key, zero(f.t))
    placed(name, p, () => build(c, ctor, o, args, p))
    return o
  }
  /** One class's part of making an object: the class above first, then its fields' values, then the constructor. */
  function build(c: Class, ctor: Method | null, o: Obj, args: V[], p: number): void {
    enter(p)
    const fr: Frame = { v: [], self: o, ret: 'void' }
    ctor?.params.forEach((q, i) => { fr.v[q.v!.id] = args[i] })
    const body = ctor?.body?.body ?? [], first = body[0], call = first?.k === 'expr' && first.x.k === 'call' && !first.x.on && (first.x.id === 'this' || first.x.id === 'super') ? first.x : null
    const pass = (m: Method): V[] => call!.args.map((a, i) => conv(ev(a, fr), a.t, m.params[i].t, a.p))
    if (call?.id === 'this') { const m = (call.to as Extract<Target, { k: 'own' }>).m; build(c, m, o, pass(m), p) } else {
      const up = c.super ? prog.classes.get(c.super) : undefined
      if (up) { const m = call?.to?.k === 'own' ? call.to.m : up.ctors.find((x) => !x.params.length) ?? null; build(up, m, o, call && m ? pass(m) : [], p) }
      for (const f of c.fields) if (!f.static && f.init) o.f.set(f.key, conv(ev(f.init, fr), f.init.t, f.t, f.p))
    }
    for (const s of call ? body.slice(1) : body) if (st(s, fr)) break
    deep--
  }
  function enter(p: number): void { tick(p); if (++deep > DEEP) throw new Endless(p, false, true) }
  /** An error inside the made-up robot is placed at the call that led there: the last line that's the learner's. */
  function placed<T>(owner: string, p: number, f: () => T): T {
    try { return f() } catch (x) {
      if (x instanceof Endless && x.via.length < 50) x.via.push(p)
      if (x instanceof Thrown && !x.placed) { if (prog.classes.get(owner)?.lib) x.p = p; else x.placed = true }
      throw x
    }
  }
  const invoke = (m: Method, self: Obj | null, args: V[], p: number): V => placed(m.owner, p, () => perform(m, self, args, p))
  function perform(m: Method, self: Obj | null, args: V[], p: number): V {
    enter(p)
    const fr: Frame = { v: [], self, ret: m.ret }
    m.params.forEach((q, i) => { fr.v[q.v!.id] = args[i] })
    for (const s of m.body!.body) if (st(s, fr)) break
    deep--
    const g = given
    given = undefined
    return g
  }

  // ---------- statements ----------

  const yes = (q: Expr, fr: Frame): boolean => conv(ev(q, fr), q.t, 'boolean', q.p) as boolean
  /** A value for a trace: an array by what's in it, and nothing for what has no text of its own, like a lambda. */
  function seen(name: string, v: V, t: string, p: number): void {
    if (!watch) return
    const plain = (x: V, of: string): string | null => {
      if (x instanceof Arr) { const el = of.slice(0, -2), all = x.a.slice(0, 12).map((y) => plain(y, el)); return all.includes(null) ? null : `{${all.join(', ')}${x.a.length > 12 ? ', …' : ''}}` }
      if (x instanceof Fn || (x instanceof Obj && x.name === null && !find(x.c, 'toString', [])) || ((x instanceof Hash || x instanceof Keys) && [...(x instanceof Hash ? x : x.m).at.values()].some((e) => e.h === null)) || (x instanceof Exc && x.own)) return null
      if (x instanceof List && x.a.some((y) => plain(y, '') === null)) return null
      if (x instanceof Hash && [...x.at.values()].some((e) => plain(e.v, '') === null)) return null
      return show(x, of, p)
    }
    const s = plain(v, t)
    if (s !== null) watch(name, s, p)
  }
  function put(fr: Frame, l: { id: number; name: string; t: string }, v: V, p: number): void { fr.v[l.id] = v; seen(l.name, v, l.t, p) }

  /** Runs one statement; anything but 0 says how it was left. */
  function st(s: Stmt, fr: Frame): number {
    tick(s.p)
    switch (s.k) {
      case 'empty': return 0
      case 'block': for (const x of s.body) { const r = st(x, fr); if (r) return r } return 0
      case 'expr': ev(s.x, fr); return 0
      case 'local': for (const v of s.vars) if (v.init) put(fr, v.v!, ev2(v.init, fr, v.v!.t), v.p); return 0
      case 'if': return yes(s.q, fr) ? st(s.a, fr) : s.b ? st(s.b, fr) : 0
      case 'while': while (yes(s.q, fr)) { tick(s.p); const r = st(s.body, fr); if (r === BREAK) break; if (r === RETURN) return r } return 0
      case 'do': do { tick(s.p); const r = st(s.body, fr); if (r === BREAK) break; if (r === RETURN) return r } while (yes(s.q, fr)); return 0
      case 'for': {
        for (const x of s.init) st(x, fr)
        for (; s.q === null || yes(s.q, fr); s.step.forEach((x) => ev(x, fr))) { tick(s.p); const r = st(s.body, fr); if (r === BREAK) break; if (r === RETURN) return r }
        return 0
      }
      case 'each': {
        const over = ev(s.over, fr), el = elementOf(s.over.t)!
        if (over === null) oops('NullPointerException', null, s.over.p)
        if (over instanceof Arr) {
          for (let i = 0; i < over.a.length; i++) { tick(s.p); put(fr, s.v!, conv(over.a[i], el, s.v!.t, s.p), s.p); const r = st(s.body, fr); if (r === BREAK) break; if (r === RETURN) return r }
          return 0
        }
        if (over instanceof Keys || over instanceof Vals || over instanceof Pairs) {
          // The next one is found before each round, so a change in the last round goes unnoticed, as in Java.
          const all = items(over, s.p), was = over.m.mod
          for (const x of all) {
            tick(s.p)
            if (over.m.mod !== was) oops('ConcurrentModificationException', null, s.p)
            put(fr, s.v!, conv(x, el, s.v!.t, s.p), s.p)
            const r = st(s.body, fr)
            if (r === BREAK) break
            if (r === RETURN) return r
          }
          return 0
        }
        const list = over as List, mod = list.mod
        for (let i = 0; i !== list.a.length; i++) {
          tick(s.p)
          if (list.mod !== mod) oops('ConcurrentModificationException', null, s.p)
          put(fr, s.v!, conv(list.a[i], el, s.v!.t, s.p), s.p)
          const r = st(s.body, fr)
          if (r === BREAK) break
          if (r === RETURN) return r
        }
        return 0
      }
      case 'switch': {
        const v = ev(s.on, fr)
        if (v === null) oops('NullPointerException', null, s.on.p)
        const key: Const = v instanceof Str ? v.s : v instanceof Obj ? v.name! : v instanceof Box ? v.v : v as Const
        let i = s.groups.findIndex((g) => g.labels.some((l) => l !== null && l.c === key))
        if (i < 0) i = s.groups.findIndex((g) => g.labels.includes(null))
        if (i < 0) return 0
        for (; i < s.groups.length; i++) for (const x of s.groups[i].body) { const r = st(x, fr); if (r === BREAK) return 0; if (r) return r }
        return 0
      }
      case 'break': return BREAK
      case 'continue': return CONTINUE
      case 'return': if (s.x) given = ev2(s.x, fr, fr.ret); return RETURN
      case 'throw': { const x = ev(s.x, fr); if (x === null) oops('NullPointerException', null, s.p); throw new Thrown(x as Exc, s.p) }
      case 'try': {
        const at = deep
        let r = 0, up: unknown = null
        const go = (f: () => number): void => { up = null; try { r = f() } catch (x) { if (!(x instanceof Thrown)) throw x; deep = at; up = x } }
        go(() => st(s.body, fr))
        if (up instanceof Thrown) {
          const x = up.x, c = s.catches.find((y) => y.v && y.types.some((t) => is(x, t)))
          if (c) go(() => { put(fr, c.v!, x, c.p); return st(c.body, fr) })
        }
        if (s.last) {
          // What was about to be given back stays as it was, unless this leaves another way.
          const keep = given, left = st(s.last, fr)
          if (left) return left
          given = keep
        }
        if (up !== null) throw up
        return r
      }
    }
  }
  const ev2 = (e: Expr, fr: Frame, to: string): V => (e.k === 'braces' ? ev(e, fr) : conv(ev(e, fr), e.t, to, e.p))

  // ---------- expressions ----------

  /** Which array this is, for a trace: "xs", or "g[2]" for a row. */
  function arrayName(e: Expr, fr: Frame): string | null {
    if (e.k === 'name') return e.id
    if (e.k !== 'index' || e.on.k !== 'name') return null
    const at = e.i.k === 'lit' ? e.i.v : e.i.k === 'name' && e.i.ref?.k === 'local' ? fr.v[e.i.ref.v.id] : null
    return typeof at === 'number' ? `${e.on.id}[${at}]` : null
  }
  /** Somewhere a value can be put: read it, then write it. */
  function place(e: Expr, fr: Frame): { get: () => V; set: (v: V) => void; t: string } {
    if (e.k === 'name' || e.k === 'field') {
      const r = e.ref!
      if (r.k === 'local') return { get: () => fr.v[r.v.id], set: (v) => put(fr, r.v, v, e.p), t: r.v.t }
      if (r.k === 'field') {
        const f = r.f, note = (v: V) => seen(f.name, v, f.t, e.p)
        if (f.static) { if (e.k === 'field' && e.on.t !== 'type') ev(e.on, fr); wake(f.owner); return { get: () => statics.get(f.key), set: (v) => { statics.set(f.key, v); note(v) }, t: f.t } }
        const o = (r.self || e.k === 'name' ? fr.self : ev((e as Extract<Expr, { k: 'field' }>).on, fr)) as Obj | null
        const at = (): Obj => o ?? oops('NullPointerException', null, e.k === 'field' ? e.idp : e.p)
        return { get: () => at().f.get(f.key), set: (v) => { at().f.set(f.key, v); note(v) }, t: f.t }
      }
    }
    const x = e as Extract<Expr, { k: 'index' }>
    const arr = ev(x.on, fr) as Arr | null, i = conv(ev(x.i, fr), x.i.t, 'int', x.i.p) as number
    const at = (): Arr => {
      if (arr === null) return oops('NullPointerException', null, x.on.p)
      if (i < 0 || i >= arr.a.length) oops('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${arr.a.length}`, x.i.p)
      return arr
    }
    return { get: () => at().a[i], set: (v) => { at().a[i] = v; if (watch) { const to = arrayName(x.on, fr); if (to) seen(`${to}[${i}]`, v, x.t, x.p) } }, t: x.t }
  }

  function ev(e: Expr, fr: Frame): V {
    if (e.c !== undefined && e.k !== 'set' && e.k !== 'step') return constant(e.c, e.t)
    switch (e.k) {
      case 'lit': return e.v === null ? null : constant(e.v, e.of)
      case 'this': return fr.self
      case 'class': return word(lastName(e.of))
      case 'name': return e.ref?.k === 'lib' ? enumOf(e.t).find((o) => o.name === e.id)! : place(e, fr).get()
      case 'field': {
        const r = e.ref!
        if (r.k === 'length') { const a = ev(e.on, fr) as Arr | null; return a ? a.a.length : oops('NullPointerException', null, e.idp) }
        if (r.k === 'lib') {
          if (r.key.startsWith('enum ')) { if (e.on.t !== 'type') ev(e.on, fr); return enumOf(e.t).find((o) => o.name === e.id)! }
          return { 'Double.POSITIVE_INFINITY': Infinity, 'Double.NEGATIVE_INFINITY': -Infinity, 'Double.NaN': NaN, 'Long.MAX_VALUE': 2n ** 63n - 1n, 'Long.MIN_VALUE': -(2n ** 63n), 'Locale.US': word('en_US'), 'Locale.UK': word('en_GB'), 'Locale.ENGLISH': word('en'), 'Locale.ROOT': word('') }[r.key]!
        }
        return place(e, fr).get()
      }
      case 'index': return place(e, fr).get()
      case 'braces': return new Arr(e.t, e.items.map((x) => ev2(x, fr, e.t.slice(0, -2))))
      case 'array': {
        if (e.init) return new Arr(e.t, e.init.map((x) => ev2(x, fr, e.t.slice(0, -2))))
        const dims = e.dims.map((d) => conv(ev(d, fr), d.t, 'int', d.p) as number), bad = dims.find((n) => n < 0)
        if (bad !== undefined) oops('NegativeArraySizeException', String(bad), e.p)
        if (dims.reduce((a, b) => a * b, 1) > BIG) throw new Endless(e.p, true)
        const fill = (t: string, k: number): V => {
          if (k === dims.length) return zero(t)
          const el = t.slice(0, -2)
          return new Arr(t, Array.from({ length: dims[k] }, () => { tick(e.p); return fill(el, k + 1) }))
        }
        return fill(e.t, 0)
      }
      case 'un': {
        const u = e.op === '!' ? 'boolean' : e.t, v = conv(ev(e.x, fr), e.x.t, u, e.x.p) as Const
        if (e.op === '!') return !v
        if (e.op === '+') return v as number
        if (u === 'long') return BigInt.asIntN(64, e.op === '-' ? -(v as bigint) : ~(v as bigint))
        return e.op === '~' ? ~(v as number) : u === 'int' ? -(v as number) | 0 : -(v as number)
      }
      case 'step': {
        const at = place(e.x, fr), old = at.get(), u = unboxed(at.t)!, n = conv(old, at.t, u, e.p) as number | bigint, w = u === 'char' ? 'int' : u
        const v = conv(convert(arith(e.op[0], w, n, w === 'long' ? 1n : 1)!, u), u, at.t, e.p)
        at.set(v)
        return e.pre ? v : old
      }
      case 'bin': return two(e, fr)
      case 'lambda': {
        // It keeps the variables around it as they are now. They never change, or Java wouldn't have it.
        const kept = [...fr.v], m = e.fn!, b = e.body, self = fr.self
        if (e.first) { const on = ev(e.first.x, fr); if (on === null || on === undefined) oops('NullPointerException', null, e.p); kept[e.first.v!.id] = on }
        return new Fn(e.t, (args, p) => {
          enter(p)
          const own: Frame = { v: [...kept], self, ret: m.ret }
          e.params.forEach((q, i) => put(own, q.v!, args[i], q.p))
          let g: V
          if (b.k === 'block') { given = undefined; st(b, own); g = given; given = undefined } else { g = ev(b, own); if (m.ret !== 'void') g = conv(g, b.t, m.ret, b.p); else g = undefined }
          deep--
          return g
        })
      }
      case 'cond': { const x = yes(e.q, fr) ? e.a : e.b; return conv(ev(x, fr), x.t, e.t, x.p) }
      case 'cast': {
        const v = ev(e.x, fr)
        if (!isPrim(e.to) && !isPrim(e.x.t) && v !== null && !is(v, e.to)) oops('ClassCastException', null, e.p)
        if (isPrim(e.to) && e.x.t === 'Object') { if (v === null) oops('NullPointerException', null, e.p); if (!(v instanceof Box) || v.t !== boxOf(e.to)) oops('ClassCastException', null, e.p) }
        return conv(v, e.x.t, e.to, e.p)
      }
      case 'is': { const v = ev(e.x, fr); return v !== null && is(v, e.of) }
      case 'set': {
        const at = place(e.to, fr)
        if (e.op === '=') { const v = ev2(e.x, fr, at.t); at.set(v); return v }
        const op = e.op.slice(0, -1), old = at.get()
        if (op === '+' && at.t === 'String') { const v = made(text(old, e.p) + show(ev(e.x, fr), e.x.t, e.x.p), e.p); at.set(v); return v }
        const u = unboxed(at.t)!, w = unboxed(e.x.t)!, n = conv(old, at.t, u, e.p) as Const, m = conv(ev(e.x, fr), e.x.t, w, e.x.p) as Const
        let r: Const
        if (u === 'boolean') r = op === '&' ? Boolean(n && m) : op === '|' ? Boolean(n || m) : n !== m
        else if (/[<>]/.test(op)) r = shift(op, u === 'char' ? 'int' : u, n as number, m as number)
        else r = math(op, wider(u, w), change(n, u, wider(u, w)) as number, change(m, w, wider(u, w)) as number, e.p)
        const v = conv(u === 'boolean' ? r as boolean : convert(r as number, u), u, at.t, e.p)
        at.set(v)
        return v
      }
      case 'new': {
        const m = e.to?.k === 'own' ? e.to.m : null
        const args = e.args.map((a, i) => (m ? conv(ev(a, fr), a.t, m.params[i].t, a.p) : ev(a, fr)))
        tick(e.p)
        if (e.of.startsWith('ArrayList<')) { const l = new List(); if (e.args.length) { l.a = [...items(args[0], e.p)]; weigh(e.p, l.a.length) } return l }
        if (e.of.startsWith('HashSet<')) { const h = hash(); if (e.args.length) { const xs = items(args[0], e.p); h.room(Math.max(Math.trunc(xs.length / 0.75) + 1, 16)); for (const x of xs) { tick(e.p); h.put(x, true) } } return new Keys(h) }
        if (e.of.startsWith('TreeMap<')) { const h = hash(); h.tree = true; if (e.args.length) mapped('putAll', h, args, e.p); return h }
        if (e.of.startsWith('HashMap<')) { const h = hash(); if (e.args.length) { if (args[0] === null) oops('NullPointerException', null, e.p); const from = along(args[0] as Hash, e.p); if (from.length) { h.room(Math.trunc(from.length / 0.75 + 1)); for (const x of from) { tick(e.p); h.put(x.k, x.v) } } } return h }
        if (e.of === 'String') return args[0] === null ? oops('NullPointerException', null, e.p) : args[0] instanceof Arr ? new Str(args[0].a.map((c) => String.fromCharCode(c as number)).join('')) : new Str((args[0] as Str).s)
        if (e.of in EXCEPTIONS) return new Exc(e.of, args[0] ? (args[0] as Str).s : null)
        if (e.of === 'StringBuilder' && e.args.length && e.args[0].t !== 'String' && (conv(args[0], e.args[0].t, 'int', e.p) as number) < 0) oops('NegativeArraySizeException', String(args[0]), e.p)
        if (e.of === 'StringBuilder') return new Text(!args.length || e.args[0].t !== 'String' ? '' : args[0] === null ? oops('NullPointerException', null, e.p) : (args[0] as Str).s)
        if (e.of === 'Random') return new Dice(conv(args[0], e.args[0].t, 'long', e.p) as bigint)
        if (e.of === 'Object') return new Obj({ name: 'Object', super: null, methods: [], ifaces: [] } as unknown as Class)
        return make(e.of, m, args, e.p)
      }
      case 'call': return call(e, fr)
    }
  }
  const wider = (a: string, b: string): string => (['double', 'float', 'long'].find((t) => a === t || b === t) ?? 'int')
  const math = (op: string, t: string, a: number | bigint, b: number | bigint, p: number): number | bigint => arith(op, t, a, b) ?? oops('ArithmeticException', '/ by zero', p)
  function is(v: V, t: string): boolean {
    if (t === 'Object') return true
    if (v instanceof Str) return t === 'String'
    if (v instanceof Box) return v.t === t
    if (v instanceof Arr) return v.t === t
    if (v instanceof List) return (v.fixed ? /^(?:List|Collection)</ : /^(?:(?:Array)?List|Collection)</).test(t)
    if (v instanceof Hash) return (v.tree ? /^(?:Tree)?Map</ : /^(?:Hash)?Map</).test(t)
    if (v instanceof Keys) return (v.part ? /^(?:Set|Collection)</ : /^(?:(?:Hash)?Set|Collection)</).test(t)
    if (v instanceof Vals) return t.startsWith('Collection<')
    if (v instanceof Pairs) return /^(?:Set|Collection)</.test(t)
    if (v instanceof Pair) return t.startsWith('Map.Entry<')
    if (v instanceof Text) return t === 'StringBuilder'
    if (v instanceof Dice) return t === 'Random'
    if (v instanceof Fn) return v.t === t
    if (v instanceof Exc) { for (let x: string | undefined = v.t; x; x = EXCEPTIONS[x]) if (x === t) return true; return false }
    if (v instanceof Obj) { const up = (c: Class | undefined): boolean => !!c && (c.name === t || c.ifaces.some((i) => up(prog.classes.get(i))) || up(c.super ? prog.classes.get(c.super) : undefined)); return up(v.c) }
    return false
  }

  function two(e: Extract<Expr, { k: 'bin' }>, fr: Frame): V {
    const { op, a, b } = e
    if (op === '&&') return yes(a, fr) && yes(b, fr)
    if (op === '||') return yes(a, fr) || yes(b, fr)
    const x = ev(a, fr), y = ev(b, fr)
    if (e.t === 'String') { const l = show(x, a.t, a.p); return made(l + show(y, b.t, b.p), e.p) }
    if ((op === '==' || op === '!=') && !isPrim(a.t) && !isPrim(b.t)) return (x === y) === (op === '==')
    const u = unboxed(a.t)!, v = unboxed(b.t)!, l = conv(x, a.t, u, a.p) as Const, r = conv(y, b.t, v, b.p) as Const
    if (u === 'boolean') return op === '==' ? l === r : op === '!=' ? l !== r : op === '&' ? Boolean(l && r) : op === '|' ? Boolean(l || r) : l !== r
    if (/^(<<|>>|>>>)$/.test(op)) return shift(op, e.t, change(l, u, e.t) as number, r as number)
    const w = wider(u, v), m = change(l, u, w) as number, n = change(r, v, w) as number
    return /[<>=]/.test(op) ? compare(op, m, n) : math(op, w, m, n, e.p)
  }

  function call(e: Extract<Expr, { k: 'call' }>, fr: Frame): V {
    const to = e.to!
    if (to.k === 'own') {
      const on = to.m.static || !e.on || e.on.t === 'type' ? fr.self : ev(e.on, fr) as Obj | null
      if (to.m.static && e.on && e.on.t !== 'type') ev(e.on, fr)
      // hardwareMap.get hands over the class by its name.
      const args = e.args.map((a, i) => conv(ev(a, fr), a.k === 'class' ? 'String' : a.t, to.m.params[i].t, a.p))
      if (to.m.static) { wake(to.m.owner); return invoke(to.m, null, args, e.p) }
      if (on === null) return oops('NullPointerException', null, e.idp)
      if (on as unknown instanceof Fn) return (on as unknown as Fn).go(args, e.p)
      const m = to.virtual && to.m.vis !== 'private' ? find(on.c, to.m.name, to.m.params.map((p) => p.t)) ?? to.m : to.m
      return invoke(m, on, args, e.p)
    }
    const key = to.key
    if (key === 'nothing') return undefined
    if (key.startsWith('values ')) return new Arr(e.t, [...enumOf(key.slice(7))])
    if (key === 'println' || key === 'print') {
      const v = e.args.length ? ev(e.args[0], fr) : null, t = e.args[0]?.t
      if (t === 'char[]' && v === null) oops('NullPointerException', null, e.p)
      say((t === undefined ? '' : t === 'char[]' ? (v as Arr).a.map((c) => String.fromCharCode(c as number)).join('') : show(v, t, e.p)) + (key === 'println' ? '\n' : ''), e.p)
      return undefined
    }
    const on = e.on && e.on.t !== 'type' && key !== 'printf' ? ev(e.on, fr) : null
    const args = e.args.map((a, i) => (to.params[i] === '*' ? new Str(a.t === 'char[]' ? (ev(a, fr) as Arr).a.map((c) => String.fromCharCode(c as number)).join('') : show(ev(a, fr), a.t, a.p)) : conv(ev(a, fr), a.t, to.params[i], a.p)))
    if (to.params[0] === 'Locale' && (key === 'printf' || key === 'String.format')) { if (args.shift() === null) varies(e.p, 'This page’s Java reader doesn’t know a format with no Locale in its place.') }
    if (key === 'printf') { format(args, e.p, (s) => say(s, e.p)); return undefined }
    if (key === 'String.format') return new Str(format(args, e.p))
    if (on === null && e.on && e.on.t !== 'type') oops('NullPointerException', null, e.idp)
    return own(key, on, args, e.p)
  }

  // ---------- Java's own methods ----------

  /**
   * String.format and printf, by Java's own rules: every code is looked at before
   * anything is written, and what doesn't go together is an error with a name of its
   * own. printf has already written what came before a part whose value is wrong.
   */
  function format(args: V[], p: number, each: (s: string) => void = () => undefined): string {
    if (args[0] === null) oops('NullPointerException', null, p)
    const f = (args[0] as Str).s, parts: (string | Code)[] = []
    for (let i = 0; i < f.length;) {
      const cut = f.indexOf('%', i)
      if (cut < 0) { parts.push(f.slice(i)); break }
      if (cut > i) parts.push(f.slice(i, cut))
      const m = /^%(\d+\$|<)?([-#+ 0,(]*)(\d+)?(?:\.(\d+))?([tT]?[a-zA-Z%])/.exec(f.slice(cut))
      if (!m) return oops('UnknownFormatConversionException', `Conversion = '${/^%[-#+ 0,(]*\d*(\.?)/.exec(f.slice(cut))?.[1] || '%'}'`, p)
      if (m[1]) throw new JavaError(p, 'This page’s Java reader doesn’t know % codes that pick their value by number. They’re fine in real Java, so it isn’t counted. Try it another way.', 'beyond')
      const c: Code = { text: m[0], flags: m[2], width: m[3] === undefined ? null : Number(m[3]), prec: m[4] === undefined ? null : Number(m[4]), c: m[5] }
      sound(c, p)
      parts.push(c)
      i = cut + m[0].length
    }
    let n = 0, s = ''
    const put = (x: string) => { s += x; weigh(p, s.length); each(x) }
    for (const x of parts) put(typeof x === 'string' ? x : x.c === 'n' ? '\n' : x.c === '%' ? wide('%', x, p) : ++n < args.length ? wide(value(x, args[n], p), x, p) : oops('MissingFormatArgumentException', `Format specifier '${x.text}'`, p))
    return s
  }
  /** What Java won't have in one % code, whatever its value is. */
  function sound({ text: t, flags, width, prec, c }: Code, p: number): void {
    const has = (x: string) => flags.includes(x), bad = (xs: string) => { for (const x of xs) if (has(x)) oops('FormatFlagsConversionMismatchException', `Conversion = ${c}, Flags = ${x}`, p) }
    const twice = [...flags].find((x, i) => flags.indexOf(x) !== i)
    if (twice) oops('DuplicateFormatFlagsException', `Flags = '${twice}'`, p)
    if (!/^[dfsbcn%xXoheEgGaASBCHtT]/.test(c)) oops('UnknownFormatConversionException', `Conversion = '${c}'`, p)
    if (!'dfsbcn%'.includes(c)) throw new JavaError(p, `This page’s Java reader doesn’t know %${c} yet. It’s fine in real Java, so it isn’t counted. Try it another way.`, 'beyond')
    const lost = () => oops('MissingFormatWidthException', t, p)
    if (c === '%' || c === 'n') {
      if (prec !== null) oops('IllegalFormatPrecisionException', String(prec), p)
      if (c === 'n' && width !== null) oops('IllegalFormatWidthException', String(width), p)
      if (flags && (c === 'n' || flags !== '-')) oops('IllegalFormatFlagsException', `Flags = '${flags}'`, p)
      if (flags && width === null) lost()
      return
    }
    if (c === 'd' || c === 'f') {
      if (width === null && (has('-') || has('0'))) lost()
      if ((has('+') && has(' ')) || (has('-') && has('0'))) oops('IllegalFormatFlagsException', `Flags = '${flags}'`, p)
      if (c === 'd' && prec !== null) oops('IllegalFormatPrecisionException', String(prec), p)
      if (c === 'd') bad('#')
      return
    }
    if (c === 'c' && prec !== null) oops('IllegalFormatPrecisionException', String(prec), p)
    if (c === 'c') bad('+ 0,(')
    if (c !== 's') bad('#')
    if (has('-') && width === null) lost()
    bad('+ 0,(')
  }
  const wide = (s: string, { flags, width }: Code, p: number): string => { if (width === null) return s; weigh(p, width); return flags.includes('-') ? s.padEnd(width) : s.padStart(width) }
  function value({ flags, width, prec, c }: Code, v: V, p: number): string {
    const b = v instanceof Box ? v : null, wrong = (): never => oops('IllegalFormatConversionException', `${c} != java.lang.${b?.t ?? (v instanceof Str ? 'String' : 'Object')}`, p)
    const cut = (s: string) => (prec === null ? s : s.slice(0, prec))
    if (c === 's') { if (flags.includes('#')) oops('FormatFlagsConversionMismatchException', 'Conversion = s, Flags = #', p); return cut(text(v, p)) }
    if (c === 'b') return cut(v === null ? 'false' : b?.t === 'Boolean' ? String(b.v) : 'true')
    if (v === null) return c === 'f' ? cut('null') : 'null'
    if (c === 'c') {
      if (b?.t === 'Integer' && ((b.v as number) < 0 || (b.v as number) > 0x10ffff)) oops('IllegalFormatCodePointException', `Code point = 0x${((b.v as number) >>> 0).toString(16)}`, p)
      return b?.t === 'Character' ? String.fromCharCode(b.v as number) : b?.t === 'Integer' ? String.fromCodePoint(b.v as number) : wrong()
    }
    if (!b || (c === 'd' ? b.t !== 'Integer' && b.t !== 'Long' : b.t !== 'Double' && b.t !== 'Float')) return wrong()
    const x = Number(b.v), real = c === 'd' || Number.isFinite(x), below = x < 0 || Object.is(x, -0)
    if (prec !== null) weigh(p, prec)
    let s = c === 'd' ? String(b.v).replace('-', '') : real ? fixed(Math.abs(b.t === 'Float' ? Number(primText(b.v, 'float')) : x), prec ?? 6) : Number.isNaN(x) ? 'NaN' : 'Infinity'
    if (flags.includes(',') && real) s = s.replace(/^\d+/, (d) => d.replace(/\B(?=(\d{3})+$)/g, ','))
    if (flags.includes('#') && c === 'f' && prec === 0 && real) s += '.'
    if (Number.isNaN(x)) return s
    const [front, back] = below ? (flags.includes('(') ? ['(', ')'] : ['-', '']) : [flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '', '']
    if (flags.includes('0') && real) s = s.padStart(width! - front.length - back.length, '0')
    return front + s + back
  }

  function own(key: string, on: V, a: V[], p: number): V {
    const open = key.indexOf('('), dot = key.lastIndexOf('.', open < 0 ? key.length : open), cls = key.slice(0, dot), m = key.slice(dot + 1), name = m.split('(')[0]
    if (cls === 'enum') return name === 'ordinal' ? (on as Obj).ord : word((on as Obj).name!)
    switch (cls) {
      case 'String': return string(name, on as Str, a, p)
      case 'Math': return mathOf(name, m, a, p)
      case 'ArrayList': return list(name, m, on as List, a, p)
      case 'HashMap': case 'TreeMap': return mapped(name, on as Hash, a, p)
      case 'HashSet': case 'Collection': return grouped(name, on, a, p)
      case 'Comparator': return ruled(name, on, a, p)
      case 'Map.Entry': return name === 'getKey' ? (on as Pair).e.k : name === 'getValue' ? (on as Pair).e.v : new Str(text(on, p))
      case 'StringBuilder': return edited(name, on as Text, a, p)
      case 'Random': return name === 'nextInt' ? (a.length ? (on as Dice).below(a[0] as number) ?? oops('IllegalArgumentException', 'bound must be positive', p) : (on as Dice).int()) : name === 'nextDouble' ? (on as Dice).double() : name === 'nextLong' ? (on as Dice).long() : (on as Dice).bit()
      case 'Collections': {
        if (name === 'nCopies') { const n = a[0] as number, l = new List(); if (n < 0) oops('IllegalArgumentException', `List length = ${n}`, p); weigh(p, n); l.a = Array.from({ length: n }, () => a[1]); l.fixed = l.same = true; return l }
        if (name === 'swap') {
          const l = a[0] as List | null, n = l?.a.length ?? 0
          if (l === null) return oops('NullPointerException', null, p)
          const bad = (i: number) => { if (i < 0 || i >= n) oops('IndexOutOfBoundsException', `Index ${i} out of bounds for length ${n}`, p) }, [i, j] = [a[1] as number, a[2] as number]
          bad(i)
          if (l.same) oops('UnsupportedOperationException', null, p)
          bad(j);
          [l.a[i], l.a[j]] = [l.a[j], l.a[i]]
          return undefined
        }
        if (name === 'shuffle') {
          const l = a[0] as List | null, r = a[1] as Dice | null
          if (l === null || (r === null && l.a.length > 1)) return oops('NullPointerException', null, p)
          if (l.same && l.a.length > 1) return oops('UnsupportedOperationException', null, p)
          for (let i = l.a.length; i > 1; i--) { tick(p); const j = r!.below(i)!; [l.a[i - 1], l.a[j]] = [l.a[j], l.a[i - 1]] }
          return undefined
        }
        if (name === 'frequency') { const xs = items(a[0], p); weigh(p, xs.length); return xs.filter((x) => same(a[1], x, p) || (a[1] === null && x === null)).length }
        const l = a[0]
        if (name === 'reverse') { if (l === null) oops('NullPointerException', null, p); tick(p, (l as List).a.length); if ((l as List).same && (l as List).a.length > 1) oops('UnsupportedOperationException', null, p); (l as List).a.reverse(); return undefined }
        const xs = items(l, p), rule = a.length > 1 ? a[1] : null
        if (name === 'sort') { if ((l as List).same && xs.length) oops('UnsupportedOperationException', null, p); if (!(l as List).fixed) (l as List).mod++; sort(xs, byRule(rule, p), p); return undefined }
        if (!xs.length) return oops('NoSuchElementException', null, p)
        return xs.reduce((x, y) => { tick(p); const c = natural(y, x, p); return (name === 'max' ? c > 0 : c < 0) ? y : x })
      }
      case 'Arrays': {
        if (name === 'asList') { const l = new List(); l.a = a; l.fixed = true; return l }
        if (name === 'clone') { const from = on as Arr; weigh(p, from.a.length); tick(p, from.a.length); return new Arr(from.t, [...from.a]) }
        const arr = a[0] as Arr | null
        if (name === 'asList of') { if (arr === null) return oops('NullPointerException', null, p); const l = new List(); l.a = arr.a; l.fixed = true; return l }
        if (arr) { weigh(p, arr.a.length); tick(p, arr.a.length) }
        if (name === 'deepToString') { const deepText = (x: V, t: string): string => (x instanceof Arr ? `[${x.a.map((y) => { tick(p); return deepText(y, t.slice(0, -2)) }).join(', ')}]` : show(x, t, p)); return new Str(arr === null ? 'null' : made(deepText(arr, arr.t), p).s) }
        if (name === 'toString') return new Str(arr === null ? 'null' : `[${arr.a.map((x) => show(x, arr.t.slice(0, -2), p)).join(', ')}]`)
        if (arr === null) return oops('NullPointerException', null, p)
        if (name === 'fill') { arr.a.fill(a[1]); return undefined }
        if (name === 'copyOf') { const n = a[1] as number; if (n < 0) oops('NegativeArraySizeException', String(n), p); weigh(p, n); tick(p, n); return new Arr(arr.t, Array.from({ length: n }, (_, i) => (i < arr.a.length ? arr.a[i] : zero(arr.t.slice(0, -2))))) }
        if (name === 'equals') { const b = a[1] as Arr | null; return b !== null && arr.a.length === b.a.length && arr.a.every((x, i) => (typeof x === 'object' ? same(x, b.a[i], p) : Object.is(x, b.a[i]))) }
        if (name === 'sort by' || !isPrim(arr.t.slice(0, -2))) { sort(arr.a, byRule(name === 'sort by' ? a[1] : null, p), p); return undefined }
        arr.a.sort((x, y) => ((x as number) < (y as number) ? -1 : (x as number) > (y as number) ? 1 : 0))
        return undefined
      }
      case 'Object': return name === 'equals' ? same(on, a[0], p) : new Str(text(on, p))
      case 'RuntimeException': return name === 'getMessage' ? ((s: string | null) => (s === null ? null : new Str(s)))(message(on as Exc, p)) : new Str(text(on, p))
      default: return boxed(cls, name, m, on as Box | null, a, p)
    }
  }
  const order = (x: string, y: string): number => { for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x.charCodeAt(i) - y.charCodeAt(i); return x.length - y.length }

  function string(name: string, on: Str | null, a: V[], p: number): V {
    if (name === 'valueOf') return a[0] as Str
    if (name === 'join' || name === 'join all') {
      const [glue, ...rest] = a
      if (glue === null) return oops('NullPointerException', null, p)
      const parts = name === 'join' ? rest : rest[0] instanceof Arr ? rest[0].a : items(rest[0], p)
      return made(parts.map((x) => text(x, p)).join((glue as Str).s), p)
    }
    const s = on!.s, arg = (i: number): string => (a[i] === null ? oops('NullPointerException', null, p) : a[i] instanceof Str ? (a[i] as Str).s : String.fromCharCode(a[i] as number))
    const as = (r: string): Str => (r === s ? on! : made(r, p))
    if (name !== 'length' && name !== 'charAt') weigh(p, s.length)
    switch (name) {
      case 'length': return s.length
      case 'charAt': { const i = a[0] as number; return i < 0 || i >= s.length ? oops('StringIndexOutOfBoundsException', `Index ${i} out of bounds for length ${s.length}`, p) : s.charCodeAt(i) }
      case 'isEmpty': return s === ''
      case 'equals': return a[0] instanceof Str && a[0].s === s
      case 'equalsIgnoreCase': return a[0] !== null && (a[0] as Str).s.toLowerCase() === s.toLowerCase()
      case 'compareTo': return order(s, arg(0))
      case 'substring': {
        const from = a[0] as number, to = a.length > 1 ? a[1] as number : s.length
        if (from < 0 || to > s.length || from > to) oops('StringIndexOutOfBoundsException', `begin ${from}, end ${to}, length ${s.length}`, p)
        return as(s.slice(from, to))
      }
      case 'indexOf': return s.indexOf(arg(0), (a[1] as number | undefined) ?? 0)
      case 'lastIndexOf': return s.lastIndexOf(arg(0))
      case 'contains': return s.includes(arg(0))
      case 'startsWith': return s.startsWith(arg(0))
      case 'endsWith': return s.endsWith(arg(0))
      case 'toUpperCase': return as(s.toUpperCase())
      case 'toLowerCase': return as(s.toLowerCase())
      case 'trim': return as(s.replace(/^[\0-\x20]+|[\0-\x20]+$/g, '')) // eslint-disable-line no-control-regex
      case 'replace': { const a0 = arg(0), a1 = arg(1); weigh(p, a1.length > a0.length ? s.length * (a1.length + 1) : s.length); return as(s.replaceAll(a0, () => a1)) }
      case 'concat': { const t = arg(0); return t === '' ? on : made(s + t, p) }
      case 'compareToIgnoreCase': return order(s.toUpperCase().toLowerCase(), arg(0).toUpperCase().toLowerCase())
      case 'split': case 'matches': case 'replaceAll': case 'replaceFirst': {
        const re = pattern(arg(0), name === 'matches')
        // Java goes by whole signs, and the browser by halves of the ones outside the first 65,536.
        if (!re || /[\ud800-\udfff]/.test(s) || (name.startsWith('replace') && /[$\\]/.test(arg(1)))) throw new JavaError(p, `This page’s Java reader doesn’t know patterns like this one in ${name} yet. It may be fine in real Java, so it isn’t counted. Try it another way.`, 'beyond')
        if (name === 'matches') return new RegExp(`^(?:${re.source})$`).test(s)
        if (name === 'split') return new Arr('String[]', pieces(s, re).map((x) => new Str(x)))
        const to = arg(1)
        return new Str(made(name === 'replaceAll' ? s.replace(new RegExp(re.source, 'g'), () => to) : s.replace(re, () => to), p).s)
      }
      case 'toCharArray': return new Arr('char[]', [...s].map((c) => c.charCodeAt(0)))
      default: return on
    }
  }

  function list(name: string, m: string, on: List, a: V[], p: number): V {
    const n = on.a.length, at = (i: number, top: number): number => (i < 0 || i >= top ? oops('IndexOutOfBoundsException', `Index ${i} out of bounds for length ${n}`, p) : i)
    // One that can't shrink has nothing against taking out what isn't there.
    if (on.fixed && (name === 'add' || m === 'remove(int)' || (name === 'remove' && on.a.some((x) => same(a[0], x, p))) || (name === 'clear' && n > 0) || (on.same && (name === 'set' || (name === 'sort' && n > 0))))) oops('UnsupportedOperationException', null, p)
    switch (name) {
      case 'size': return n
      case 'isEmpty': return n === 0
      case 'add': weigh(p, n + 1); tick(p); on.mod++; if (a.length === 1) { on.a.push(a[0]); return true } if ((a[0] as number) < 0 || (a[0] as number) > n) oops('IndexOutOfBoundsException', `Index: ${a[0]}, Size: ${n}`, p); tick(p, n >> 6); on.a.splice(a[0] as number, 0, a[1]); return undefined
      case 'get': return on.a[at(a[0] as number, n)]
      case 'set': { const i = at(a[0] as number, n), old = on.a[i]; on.a[i] = a[1]; return old }
      case 'remove': {
        if (m === 'remove(int)') { const i = at(a[0] as number, n); on.mod++; return on.a.splice(i, 1)[0] }
        const i = on.a.findIndex((x) => same(a[0], x, p))
        if (i < 0) return false
        on.mod++
        on.a.splice(i, 1)
        return true
      }
      case 'clear': on.mod++; on.a = []; return undefined
      case 'contains': weigh(p, n); return on.a.some((x) => same(a[0], x, p))
      case 'indexOf': return on.a.findIndex((x) => same(a[0], x, p))
      case 'lastIndexOf': return on.a.findLastIndex((x) => same(a[0], x, p))
      case 'equals': return same(on, a[0], p)
      case 'addAll': { const more = [...items(a[0], p)]; if (on.fixed) { if (more.length) oops('UnsupportedOperationException', null, p); return false } weigh(p, n + more.length); tick(p, more.length); on.mod++; on.a.push(...more); return more.length > 0 }
      case 'sort': { if (!on.fixed) on.mod++; sort(on.a, byRule(a[0], p), p); return undefined }
      case 'forEach': { if (a[0] === null) oops('NullPointerException', null, p); const was = on.mod; for (let i = 0; i < on.a.length && on.mod === was; i++) { tick(p); ask(a[0], 'accept', [on.a[i]], p) } if (on.mod !== was) oops('ConcurrentModificationException', null, p); return undefined }
      case 'removeIf': { if (a[0] === null) oops('NullPointerException', null, p); const stay = on.a.filter((x) => { tick(p); return !(ask(a[0], 'test', [x], p) as boolean) }), any = stay.length < on.a.length; if (any) { if (on.fixed) oops('UnsupportedOperationException', null, p); on.mod++; on.a = stay } return any }
      default: return new Str(text(on, p))
    }
  }

  /** What a TreeMap wants of a key: something, of the kind it has. */
  function ranked(on: Hash, k: V, p: number): void {
    if (k === null || k === undefined) oops('NullPointerException', null, p)
    if (!(k instanceof Str || k instanceof Box || (k instanceof Obj && k.c.kind === 'enum'))) varies(p, 'This page’s Java reader’s TreeMap looks things up by text, numbers and enums alone.')
    const [had] = on.at.values(), kind = (x: V) => (x instanceof Box ? x.t : x instanceof Obj ? x.c.name : 'String')
    if (had && kind(had.k) !== kind(k)) oops('ClassCastException', null, p)
  }
  function mapped(name: string, on: Hash, a: V[], p: number): V {
    if (on.tree) {
      if (['put', 'putIfAbsent', 'get', 'getOrDefault', 'containsKey', 'remove', 'merge', 'floorKey', 'ceilingKey', 'lowerKey', 'higherKey'].includes(name)) ranked(on, a[0], p)
      const all = /^(first|last|floor|ceiling|lower|higher)/.test(name) ? along(on, p) : [], end = name.startsWith('first') ? all[0] : all.at(-1), by = (e: { k: V }) => natural(e.k, a[0], p)
      switch (name) {
        case 'putAll': if (a[0] === null) oops('NullPointerException', null, p); for (const e of [...(a[0] as Hash).at.values()]) { tick(p); weigh(p, on.at.size + 1); ranked(on, e.k, p); on.put(e.k, e.v) } return undefined
        case 'firstKey': case 'lastKey': return end ? end.k : oops('NoSuchElementException', null, p)
        // These stay as they are when the map changes.
        case 'firstEntry': case 'lastEntry': return end ? new Pair({ k: end.k, v: end.v }) : null
        case 'floorKey': return all.findLast((e) => by(e) <= 0)?.k ?? null
        case 'lowerKey': return all.findLast((e) => by(e) < 0)?.k ?? null
        case 'ceilingKey': return all.find((e) => by(e) >= 0)?.k ?? null
        case 'higherKey': return all.find((e) => by(e) > 0)?.k ?? null
        case 'forEach': { if (a[0] === null) oops('NullPointerException', null, p); const was = on.mod; for (const e of along(on, p)) { tick(p); ask(a[0], 'accept', [e.k, e.v], p); if (on.mod !== was) oops('ConcurrentModificationException', null, p) } return undefined }
      }
    }
    switch (name) {
      case 'put': weigh(p, on.at.size + 1); return on.put(a[0], a[1])
      case 'putIfAbsent': { const old = on.get(a[0]); if (old && old.v !== null) return old.v; return on.put(a[0], a[1]) }
      case 'get': return on.get(a[0])?.v ?? null
      case 'getOrDefault': { const e = on.get(a[0]); return e ? e.v : a[1] }
      case 'containsKey': return on.get(a[0]) !== undefined
      case 'containsValue': weigh(p, on.at.size); return [...on.at.values()].some((e) => same(a[0], e.v, p) || (a[0] === null && e.v === null))
      case 'remove': return on.drop(a[0])
      case 'size': return on.at.size
      case 'isEmpty': return on.at.size === 0
      case 'clear': on.mod++; on.at.clear(); return undefined
      case 'keySet': return new Keys(on, true)
      case 'values': return new Vals(on)
      case 'entrySet': return new Pairs(on)
      case 'putAll': { if (a[0] === null) oops('NullPointerException', null, p); for (const e of along(a[0] as Hash, p)) { tick(p); weigh(p, on.at.size + 1); on.put(e.k, e.v) } return undefined }
      case 'merge': {
        if (a[1] === null || a[2] === null) oops('NullPointerException', null, p)
        const old = on.get(a[0])
        if (!old || old.v === null) { weigh(p, on.at.size + 1); on.put(a[0], a[1], true); return a[1] }
        const was = on.mod, v = ask(a[2], 'apply', [old.v, a[1]], p)
        if (on.mod !== was) return varies(p, 'Changing a map from inside its own merge comes out another way in each version of Java.')
        if (v === null) { on.drop(a[0]); return null }
        old.v = v
        return v
      }
      case 'forEach': { if (a[0] === null) oops('NullPointerException', null, p); const was = on.mod; for (const e of along(on, p)) { tick(p); ask(a[0], 'accept', [e.k, e.v], p) } if (on.mod !== was) oops('ConcurrentModificationException', null, p); return undefined }
      case 'equals': return same(on, a[0], p)
      default: return new Str(text(on, p))
    }
  }
  /** What a set can do, and what a list can that's only known as a Collection. */
  function grouped(name: string, on: V, a: V[], p: number): V {
    if (on instanceof Keys && on.m.tree && (name === 'contains' || name === 'remove')) ranked(on.m, a[0], p)
    const set = on instanceof Keys ? on : null, many = on instanceof List ? on.a.length : (on as Keys | Vals | Pairs).m.at.size
    switch (name) {
      case 'size': return many
      case 'isEmpty': return many === 0
      case 'contains': if (set) return set.m.get(a[0]) !== undefined; { const xs = items(on, p); weigh(p, xs.length); return xs.some((x) => same(a[0], x, p) || (a[0] === null && x === null)) }
      case 'add': if (set!.part) oops('UnsupportedOperationException', null, p); weigh(p, set!.m.at.size + 1); if (set!.m.get(a[0])) return false; set!.m.put(a[0], true); return true
      case 'addAll': { if (set!.part) oops('UnsupportedOperationException', null, p); let any = false; for (const x of [...items(a[0], p)]) { tick(p); if (!set!.m.get(x)) { set!.m.put(x, true); any = true } } return any }
      case 'remove': { const was = set!.m.at.size; set!.m.drop(a[0]); return set!.m.at.size < was }
      case 'clear': set!.m.mod++; set!.m.at.clear(); return undefined
      case 'equals': return same(on, a[0], p)
      default: return new Str(text(on, p))
    }
  }
  /** What a StringBuilder does. */
  function edited(name: string, on: Text, a: V[], p: number): V {
    const s = on.s, n = s.length, i = a[0] as number, set = (x: string): Text => { weigh(p, x.length); on.s = x; return on }
    const inside = (): never | void => { if (i < 0 || i >= n) oops('StringIndexOutOfBoundsException', null, p) }
    switch (name) {
      case 'append': tick(p, 1 + ((a[0] as Str).s.length >> 4)); return set(s + (a[0] as Str).s)
      case 'insert': if (i < 0 || i > n) oops('StringIndexOutOfBoundsException', null, p); return set(s.slice(0, i) + (a[1] as Str).s + s.slice(i))
      case 'reverse': return set([...s].reverse().join(''))
      case 'length': return n
      case 'charAt': inside(); return s.charCodeAt(i)
      case 'setCharAt': inside(); set(s.slice(0, i) + String.fromCharCode(a[1] as number) + s.slice(i + 1)); return undefined
      case 'deleteCharAt': inside(); return set(s.slice(0, i) + s.slice(i + 1))
      case 'delete': { const to = Math.min(a[1] as number, n); if (i < 0 || i > to) oops('StringIndexOutOfBoundsException', null, p); return set(s.slice(0, i) + s.slice(to)) }
      case 'setLength': if (i < 0) oops('StringIndexOutOfBoundsException', null, p); weigh(p, i); set(s.slice(0, i).padEnd(i, '\0')); return undefined
      case 'indexOf': return a[0] === null ? oops('NullPointerException', null, p) : s.indexOf((a[0] as Str).s, (a[1] as number | undefined) ?? 0)
      case 'substring': { const to = a.length > 1 ? a[1] as number : n; if (i < 0 || to > n || i > to) oops('StringIndexOutOfBoundsException', null, p); return new Str(s.slice(i, to)) }
      case 'equals': return on === a[0]
      default: return new Str(s)
    }
  }
  const keyOf = (f: Obj, z: V, p: number): V => invoke(chain(f.c).flatMap((c) => c.methods).find((m) => /^apply/.test(m.name) && m.body && m.params.length === 1)!, f, [z], p)
  /** Rules made from others: by a key, turned round, or one after another. */
  function ruled(name: string, on: V, a: V[], p: number): V {
    const rule = (go: (x: V, y: V, q: number) => number) => new Fn('Comparator', ([x, y], q) => go(x, y, q))
    const by = (f: V) => (x: V, y: V, q: number): number => { const go = (z: V) => (f instanceof Fn ? f.go([z], q) : keyOf(f as Obj, z, q)), i = go(x), j = go(y); return i instanceof Object || i === null ? natural(i, j, q) : boxed('Double', 'compare', '', null, [i, j], q) as number }
    const first = (x: V, y: V, q: number) => ask(on, 'compare', [x, y], q) as number
    switch (name) {
      case 'naturalOrder': return rule((x, y, q) => natural(x, y, q))
      case 'reverseOrder': return rule((x, y, q) => natural(y, x, q))
      case 'reversed': return rule((x, y, q) => ask(on, 'compare', [y, x], q) as number)
      case 'then key': { const next = by(a[0]); return rule((x, y, q) => first(x, y, q) || next(x, y, q)) }
      case 'then': return rule((x, y, q) => first(x, y, q) || (ask(a[0], 'compare', [x, y], q) as number))
      default: if (a[0] === null) oops('NullPointerException', null, p); return rule(by(a[0]))
    }
  }

  function boxed(cls: string, name: string, m: string, on: Box | null, a: V[], p: number): V {
    const parse = (whole: boolean): number | bigint => {
      if (a[0] === null) oops(whole ? 'NumberFormatException' : 'NullPointerException', null, p)
      const s = (a[0] as Str).s
      if (whole && a.length > 1) {
        const base = a[1] as number, sign = /^[+-]/.exec(s)?.[0] ?? '', digits = s.slice(sign.length).toLowerCase()
        if (base < 2 || base > 36 || !digits || [...digits].some((c) => !/[0-9a-z]/.test(c) || parseInt(c, 36) >= base)) return oops('NumberFormatException', null, p)
        const n = [...digits].reduce((x, c) => x * BigInt(base) + BigInt(parseInt(c, 36)), 0n) * (sign === '-' ? -1n : 1n)
        return n >= 2n ** 31n || n < -(2n ** 31n) ? oops('NumberFormatException', null, p) : Number(n)
      }
      if (whole) {
        const top = cls === 'Long' ? 2n ** 63n : 2n ** 31n, n = /^[+-]?\d+$/.test(s) ? BigInt(s.replace('+', '')) : null
        if (n === null || n >= top || n < -top) return oops('NumberFormatException', `For input string: "${s}"`, p)
        return cls === 'Long' ? n : Number(n)
      }
      const t = s.trim()
      if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[dDfF]?$/.test(t)) return oops('NumberFormatException', t === '' ? 'empty String' : `For input string: "${s}"`, p)
      return Number(t.replace(/[dDfF]$/, ''))
    }
    const u = unboxed(cls)!, c = typeof a[0] === 'number' ? String.fromCharCode(a[0]) : ''
    switch (name) {
      case 'parseInt': case 'parseLong': return parse(true)
      case 'parseDouble': return parse(false)
      case 'parseBoolean': return a[0] !== null && (a[0] as Str).s.toLowerCase() === 'true'
      case 'valueOf': return box(cls, a[0] instanceof Str || a[0] === null ? parse(cls !== 'Double') : a[0] as Const)
      case 'toString': return new Str(on ? text(on, p) : primText(a[0] as Const, u))
      case 'equals': return same(on, a[0], p)
      case 'compareTo': case 'compare': {
        const [x, y] = on ? [on.v, a[0] === null ? oops('NullPointerException', null, p) : (a[0] as Box).v] : [a[0] as Const, a[1] as Const]
        return cls === 'Character' ? Number(x) - Number(y) : x < y ? -1 : x > y ? 1 : Object.is(x, y) ? 0 : Object.is(x, -0) ? -1 : Object.is(y, -0) ? 1 : Number.isNaN(x) ? (Number.isNaN(y) ? 0 : 1) : -1
      }
      case 'max': case 'min': return mathOf(name, m, a, p)
      case 'toBinaryString': return new Str(((a[0] as number) >>> 0).toString(2))
      case 'toHexString': return new Str(((a[0] as number) >>> 0).toString(16))
      case 'toOctalString': return new Str(((a[0] as number) >>> 0).toString(8))
      case 'bitCount': return ((a[0] as number) >>> 0).toString(2).replaceAll('0', '').length
      case 'signum': return Math.sign(a[0] as number)
      case 'isWhitespace': return /[\t-\r\x1c-\x20\u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]/.test(c) // eslint-disable-line no-control-regex
      case 'sum': return arith('+', 'int', a[0] as number, a[1] as number)!
      case 'isNaN': return Number.isNaN(on ? on.v : a[0])
      case 'intValue': return convert(on!.v as number, 'int')
      case 'doubleValue': return convert(on!.v as number, 'double')
      case 'longValue': return convert(on!.v as number, 'long')
      case 'floatValue': case 'booleanValue': case 'charValue': return on!.v as number
      case 'isDigit': return /\d/.test(c)
      case 'isLetter': return /\p{L}/u.test(c)
      case 'isLetterOrDigit': return /[\p{L}\d]/u.test(c)
      case 'isAlphabetic': return /\p{Alphabetic}/u.test(c)
      case 'isUpperCase': return /\p{Lu}/u.test(c)
      case 'isLowerCase': return /\p{Ll}/u.test(c)
      case 'toUpperCase': return c.toUpperCase().charCodeAt(0)
      case 'toLowerCase': return c.toLowerCase().charCodeAt(0)
      default: return /\d/.test(c) ? Number(c) : /[a-z]/i.test(c) ? c.toLowerCase().charCodeAt(0) - 87 : -1
    }
  }

  function mathOf(name: string, m: string, a: V[], p: number): V {
    const [x, y] = a as number[], t = /\((\w+)/.exec(m)?.[1] ?? 'double'
    if (t === 'long') { const [i, j] = a as bigint[]; return name === 'abs' ? BigInt.asIntN(64, i < 0n ? -i : i) : name === 'max' ? (i > j ? i : j) : i < j ? i : j }
    switch (name) {
      case 'abs': return t === 'int' ? (x < 0 ? -x | 0 : x) : Math.abs(x)
      case 'max': return Math.max(x, y)
      case 'min': return Math.min(x, y)
      case 'round': return convert(Math.round(x), t === 'float' ? 'int' : 'long')
      case 'rint': { const r = Math.round(x), v = Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; return v === 0 && (x < 0 || Object.is(x, -0)) ? -0 : v }
      case 'signum': return Math.sign(x)
      case 'toRadians': return (x * (Math.PI / 180))
      case 'toDegrees': return (x * (180 / Math.PI))
      case 'floorMod': return y === 0 ? oops('ArithmeticException', '/ by zero', p) : ((x % y) + y) % y | 0
      case 'floorDiv': return y === 0 ? oops('ArithmeticException', '/ by zero', p) : Math.floor(x / y) | 0
      default: return (Math as unknown as Record<string, (...n: number[]) => number>)[name](...(a as number[]))
    }
  }

  try {
    const m = prog.classes.get(cls)?.methods.find((x) => x.name === method && x.static && x.body && (!x.params.length || (limits && method === 'main' && x.params.length === 1 && x.params[0].t === 'String[]')))
    // Brackets moved about can leave the program's start inside some other class.
    if (!m) return { out, err: { name: 'missing', msg: null, p: 0 } }
    wake(cls)
    invoke(m, null, m.params.length ? [new Arr('String[]', [])] : [], m.p)
    return { out }
  } catch (x) {
    if (x instanceof Thrown) return { out, err: { name: x.x.t, msg: x.x.msg, p: x.p } }
    if (x instanceof Endless) return x.big ? { out, big: x.p, via: x.via } : { out, endless: x.p, via: x.via, ...(x.deep ? { deep: true as const } : {}), ...(x.why ? { why: x.why } : {}) }
    // The browser's own stack ran out first: the same thing as far as the program goes.
    if (x instanceof RangeError) return { out, endless: 0, deep: true }
    throw x
  }
}
