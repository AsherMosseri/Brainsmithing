// Runs a checked program the way Java would: 32-bit whole numbers that wrap,
// text and boxed numbers that are objects with an identity, arguments worked
// out left to right, and the same errors in the same places. It walks the tree;
// nothing is ever turned into JavaScript. After STEPS steps it gives up, so a
// loop that never ends can't hang the page, and it stops at a text or a list far
// bigger than any lesson needs, so one that grows can't fill its memory.

import type { Class, Const, Expr, Method, Stmt, Target } from './ast.ts'
import { JavaError } from './lex.ts'
import { EXCEPTIONS } from './lib.ts'
import { lastName } from './parse.ts'
import { fixed, primText } from './text.ts'
import { arith, boxOf, change, compare, convert, elementOf, isPrim, setText, shift, unboxed, type Typed } from './typed.ts'

setText(primText)

export const STEPS = 200_000
const DEEP = 300, LONG = 20_000, BIG = 20_000

class Str { readonly s: string; constructor(s: string) { this.s = s } }
class Box { readonly t: string; readonly v: Const; constructor(t: string, v: Const) { this.t = t; this.v = v } }
class Arr { readonly t: string; readonly a: V[]; constructor(t: string, a: V[]) { this.t = t; this.a = a } }
class List { a: V[] = []; mod = 0; fixed = false }
class Obj { readonly c: Class; readonly f = new Map<string, V>(); readonly name: string | null; readonly ord: number; constructor(c: Class, name: string | null = null, ord = -1) { this.c = c; this.name = name; this.ord = ord } }
class Exc { readonly t: string; readonly msg: string | null; constructor(t: string, msg: string | null) { this.t = t; this.msg = msg } }
/** A value while the program runs: a primitive as itself, everything else as an object or null. */
type V = number | bigint | boolean | Str | Box | Arr | List | Obj | Exc | null | undefined

/** Java stopped with an error. */
class Thrown extends Error { readonly x: Exc; p: number; placed = false; constructor(t: string, msg: string | null, p: number) { super(t); this.x = new Exc(t, msg); this.p = p } }
class Endless extends Error { readonly p: number; readonly big: boolean; constructor(p: number, big = false) { super('endless'); this.p = p; this.big = big } }

export interface Ran {
  out: string
  /** The error that stopped it, by Java's name for it. */
  err?: { name: string; msg: string | null; p: number }
  /** Where it was when it had gone on far too long. */
  endless?: number
  /** Where it made something bigger than this holds. */
  big?: number
}
/** Told each time a variable gets a value, for a trace. */
export type Watch = (name: string, value: string, p: number) => void

/** One % code of a format: "%-6.2f". */
interface Code { text: string; flags: string; width: number | null; prec: number | null; c: string }
type Frame = { v: V[]; self: Obj | null; ret: string }
const BREAK = 1, CONTINUE = 2, RETURN = 3

export function run(prog: Typed, cls: string, method: string, watch?: Watch): Ran {
  let out = '', steps = 0, deep = 0, given: V
  const words = new Map<string, Str>(), small = new Map<string, Box>(), statics = new Map<string, V>(), ready = new Set<string>(), enums = new Map<string, Obj[]>()
  const word = (s: string): Str => { let w = words.get(s); if (!w) words.set(s, w = new Str(s)); return w }
  const oops = (t: string, msg: string | null, p: number): never => { throw new Thrown(t, msg, p) }
  const tick = (p: number, n = 1): void => { steps += n; if (steps > STEPS) throw new Endless(p) }
  /** Making or reading something long takes as many steps as it's long, give or take. */
  const weigh = (p: number, n: number): void => { if (n > BIG) throw new Endless(p, true); if (n > 64) tick(p, n >> 4) }
  const made = (s: string, p: number): Str => { weigh(p, s.length); return new Str(s) }
  const say = (s: string, p: number): void => { out += s; if (out.length > LONG) throw new Endless(p) }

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
    if (v instanceof Exc) return `java.lang.${v.t}${v.msg === null ? '' : `: ${v.msg}`}`
    if (v instanceof Obj) {
      const m = find(v.c, 'toString', [])
      if (m) { const s = invoke(m, v, [], p); return s === null ? 'null' : (s as Str).s }
      return v.name ?? `${lastName(v.c.name)}@…`
    }
    return String(v)
  }
  /** A value of a known type as text: a char is a letter and a double has its point. */
  const show = (v: V, t: string, p: number): string => (isPrim(t) ? primText(v as Const, t) : text(v, p))

  function same(a: V, b: V, p: number): boolean {
    if (a === b) return true
    if (a === null || a === undefined || b === null || b === undefined) return false
    if (a instanceof Str) { weigh(p, a.s.length); return b instanceof Str && a.s === b.s }
    if (a instanceof Box) return b instanceof Box && a.t === b.t && Object.is(a.v, b.v)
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
    if (c.kind === 'enum') enums.set(name, c.consts.map((n, i) => new Obj(c, n, i)))
    const fs = c.fields.filter((f) => f.static)
    for (const f of fs) statics.set(f.key, f.c !== undefined ? constant(f.c, f.t) : zero(f.t))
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
  function enter(p: number): void { tick(p); if (++deep > DEEP) throw new Endless(p) }
  /** An error inside the made-up robot is placed at the call that led there: the last line that's the learner's. */
  function placed<T>(owner: string, p: number, f: () => T): T {
    try { return f() } catch (x) {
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
  function put(fr: Frame, l: { id: number; name: string; t: string }, v: V, p: number): void { fr.v[l.id] = v; watch?.(l.name, show(v, l.t, p), p) }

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
      case 'throw': { const x = ev(s.x, fr); if (x === null) oops('NullPointerException', null, s.p); const e = x as Exc, t = new Thrown(e.t, e.msg, s.p); throw t }
    }
  }
  const ev2 = (e: Expr, fr: Frame, to: string): V => (e.k === 'braces' ? ev(e, fr) : conv(ev(e, fr), e.t, to, e.p))

  // ---------- expressions ----------

  /** Somewhere a value can be put: read it, then write it. */
  function place(e: Expr, fr: Frame): { get: () => V; set: (v: V) => void; t: string } {
    if (e.k === 'name' || e.k === 'field') {
      const r = e.ref!
      if (r.k === 'local') return { get: () => fr.v[r.v.id], set: (v) => put(fr, r.v, v, e.p), t: r.v.t }
      if (r.k === 'field') {
        const f = r.f, note = (v: V) => watch?.(f.name, show(v, f.t, e.p), e.p)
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
    return { get: () => at().a[i], set: (v) => { at().a[i] = v; if (watch && x.on.k === 'name') watch(`${x.on.id}[${i}]`, show(v, x.t, x.p), x.p) }, t: x.t }
  }

  function ev(e: Expr, fr: Frame): V {
    if (e.c !== undefined && e.k !== 'set' && e.k !== 'step') return constant(e.c, e.t)
    switch (e.k) {
      case 'lit': return e.v === null ? null : constant(e.v, e.of)
      case 'this': return fr.self
      case 'class': return word(lastName(e.of))
      case 'name': return place(e, fr).get()
      case 'field': {
        const r = e.ref!
        if (r.k === 'length') { const a = ev(e.on, fr) as Arr | null; return a ? a.a.length : oops('NullPointerException', null, e.idp) }
        if (r.k === 'lib') {
          if (r.key.startsWith('enum ')) { if (e.on.t !== 'type') ev(e.on, fr); return enumOf(e.t).find((o) => o.name === e.id)! }
          return { 'Double.POSITIVE_INFINITY': Infinity, 'Double.NEGATIVE_INFINITY': -Infinity, 'Double.NaN': NaN, 'Long.MAX_VALUE': 2n ** 63n - 1n, 'Long.MIN_VALUE': -(2n ** 63n) }[r.key]!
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
        if (e.of.startsWith('ArrayList<')) { const l = new List(); if (e.args.length) l.a = args[0] === null ? oops('NullPointerException', null, e.p) : [...(args[0] as List).a]; return l }
        if (e.of === 'String') return args[0] === null ? oops('NullPointerException', null, e.p) : new Str((args[0] as Str).s)
        if (e.of in EXCEPTIONS) return new Exc(e.of, args[0] ? (args[0] as Str).s : null)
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
    if (v instanceof List) return /^(Array)?List</.test(t)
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
    const dot = key.indexOf('.'), cls = key.slice(0, dot), m = key.slice(dot + 1), name = m.split('(')[0]
    if (cls === 'enum') return name === 'ordinal' ? (on as Obj).ord : word((on as Obj).name!)
    switch (cls) {
      case 'String': return string(name, on as Str, a, p)
      case 'Math': return mathOf(name, m, a, p)
      case 'ArrayList': return list(name, m, on as List, a, p)
      case 'Arrays': {
        if (name === 'asList') { const l = new List(); l.a = a; l.fixed = true; return l }
        const arr = a[0] as Arr | null
        if (arr) { weigh(p, arr.a.length); tick(p, arr.a.length) }
        if (name === 'toString') return new Str(arr === null ? 'null' : `[${arr.a.map((x) => show(x, arr.t.slice(0, -2), p)).join(', ')}]`)
        if (arr === null) return oops('NullPointerException', null, p)
        if (name === 'fill') { arr.a.fill(a[1]); return undefined }
        if (name === 'copyOf') { const n = a[1] as number; if (n < 0) oops('NegativeArraySizeException', String(n), p); weigh(p, n); tick(p, n); return new Arr(arr.t, Array.from({ length: n }, (_, i) => (i < arr.a.length ? arr.a[i] : zero(arr.t.slice(0, -2))))) }
        if (name === 'equals') { const b = a[1] as Arr | null; return b !== null && arr.a.length === b.a.length && arr.a.every((x, i) => (typeof x === 'object' ? same(x, b.a[i], p) : Object.is(x, b.a[i]))) }
        arr.a.sort((x, y) => (x instanceof Str ? order(x.s, (y as Str).s) : (x as number) < (y as number) ? -1 : (x as number) > (y as number) ? 1 : 0))
        return undefined
      }
      case 'Object': return name === 'equals' ? same(on, a[0], p) : new Str(text(on, p))
      case 'RuntimeException': return name === 'getMessage' ? ((on as Exc).msg === null ? null : new Str((on as Exc).msg!)) : new Str(text(on, p))
      default: return boxed(cls, name, m, on as Box | null, a, p)
    }
  }
  const order = (x: string, y: string): number => { for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x.charCodeAt(i) - y.charCodeAt(i); return x.length - y.length }

  function string(name: string, on: Str | null, a: V[], p: number): V {
    if (name === 'valueOf') return a[0] as Str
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
      case 'toCharArray': return new Arr('char[]', [...s].map((c) => c.charCodeAt(0)))
      default: return on
    }
  }

  function list(name: string, m: string, on: List, a: V[], p: number): V {
    const n = on.a.length, at = (i: number, top: number): number => (i < 0 || i >= top ? oops('IndexOutOfBoundsException', `Index ${i} out of bounds for length ${n}`, p) : i)
    if (on.fixed && ['add', 'remove', 'clear'].includes(name)) oops('UnsupportedOperationException', null, p)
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
      default: return new Str(text(on, p))
    }
  }

  function boxed(cls: string, name: string, m: string, on: Box | null, a: V[], p: number): V {
    const parse = (whole: boolean): number | bigint => {
      if (a[0] === null) oops(whole ? 'NumberFormatException' : 'NullPointerException', null, p)
      const s = (a[0] as Str).s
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
      case 'sum': return arith('+', 'int', a[0] as number, a[1] as number)!
      case 'isNaN': return Number.isNaN(on ? on.v : a[0])
      case 'intValue': return convert(on!.v as number, 'int')
      case 'doubleValue': return convert(on!.v as number, 'double')
      case 'longValue': return convert(on!.v as number, 'long')
      case 'floatValue': case 'booleanValue': case 'charValue': return on!.v as number
      case 'isDigit': return /\d/.test(c)
      case 'isLetter': return /\p{L}/u.test(c)
      case 'isLetterOrDigit': return /[\p{L}\d]/u.test(c)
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
    const m = prog.classes.get(cls)?.methods.find((x) => x.name === method && x.static && x.body && !x.params.length)
    // Brackets moved about can leave the program's start inside some other class.
    if (!m) return { out, err: { name: 'missing', msg: null, p: 0 } }
    wake(cls)
    invoke(m, null, [], m.p)
    return { out }
  } catch (x) {
    if (x instanceof Thrown) return { out, err: { name: x.x.t, msg: x.x.msg, p: x.p } }
    if (x instanceof Endless) return x.big ? { out, big: x.p } : { out, endless: x.p }
    // The browser's own stack ran out first: the same thing as far as the program goes.
    if (x instanceof RangeError) return { out, endless: 0 }
    throw x
  }
}
