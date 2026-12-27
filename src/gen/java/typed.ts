// The rules of types and names, as Java's compiler has them, for the part of
// Java the lessons use. It fills in each expression's type and what each name
// means, and stops at the first thing Java wouldn't compile.

import type { Class, Const, Expr, Field, Local, Method, Program, Stmt, Target } from './ast.ts'
import { JavaError, KEYWORDS, near, nearest, type Fault } from './lex.ts'
import { CHECKED, ELSEWHERE, EXCEPTIONS, FACES, FACES_MORE, HOLDS as NARROW_HOLDS, isReal, LIB as NARROW, ROBOT_MORE, sigs as sigsOf, SYSTEM_MORE, WIDE, WIDE_HOLDS, type Sig } from './lib.ts'
import { lastName, PRIMITIVES } from './parse.ts'

const bare = <T,>(x: Record<string, T>): Readonly<Record<string, T>> => Object.assign(Object.create(null) as Record<string, T>, x)
const BOXES = bare({ int: 'Integer', double: 'Double', boolean: 'Boolean', char: 'Character', long: 'Long', float: 'Float' })
const UNBOX = bare(Object.fromEntries(Object.entries(BOXES).map(([a, b]) => [b, a])))
export const isPrim = (t: string): boolean => PRIMITIVES.has(t)
export const boxOf = (t: string): string => BOXES[t] ?? t
/** The primitive inside a type, or null for a type with none. */
export const unboxed = (t: string): string | null => (isPrim(t) ? t : UNBOX[t] ?? null)
const RANK = bare({ char: 0, int: 1, long: 2, float: 3, double: 4 })
/** Other languages' words for a type, and what to say to each: which word it isn't, never the one it is. */
const OTHERS = bare({ integer: 'Java’s own word for a whole number is shorter than integer.', Interger: 'Java’s own word for a whole number is shorter than that.', bool: 'Java writes the word for true or false in full.', Bool: 'Java writes the word for true or false in full, in small letters.', str: 'Java writes the word for text in full, with a capital.' })
const isNum = (t: string | null): t is string => t !== null && t in RANK
const isWhole = (t: string | null): t is string => t === 'int' || t === 'char' || t === 'long'
const widens = (from: string, to: string): boolean => from === to || (from in RANK && to in RANK && to !== 'char' && RANK[from] < RANK[to])
/** What two numbers work out as together. */
const both = (a: string, b: string): string => (['double', 'float', 'long'].find((t) => a === t || b === t) ?? 'int')
/** What a loop takes out of an array, a list or a set. */
export const elementOf = (t: string): string | null => (t.endsWith('[]') ? t.slice(0, -2) : /^(?:(?:Array)?List|(?:Hash)?Set|Collection)<(.*)>$/.exec(t)?.[1] ?? null)
const isList = (t: string) => /^(Array)?List</.test(t), isSet = (t: string) => /^(Hash)?Set</.test(t), isMap = (t: string) => /^(?:Hash|Tree)?Map</.test(t), isPair = (t: string) => t.startsWith('Map.Entry<')
/** The name before the <. */
const headOf = (t: string): string => t.split('<')[0]
/** The types between < and >, one by one. */
export function typesIn(t: string): string[] {
  const out: string[] = []
  if (!t.includes('<')) return out
  let depth = 0, cur = ''
  for (const c of t.slice(t.indexOf('<') + 1, t.lastIndexOf('>'))) { if (c === '<') depth++; else if (c === '>') depth--; if (c === ',' && !depth) { out.push(cur); cur = '' } else cur += c }
  return [...out, cur]
}
const ABOVE = bare<readonly string[]>({ ArrayList: ['List', 'Collection'], List: ['Collection'], HashSet: ['Set', 'Collection'], Set: ['Collection'], HashMap: ['Map'], TreeMap: ['Map'] })
/** Which of Java's classes in lib.ts has this type's methods. */
const kindOf = (t: string): string => (isList(t) ? 'ArrayList' : isSet(t) ? 'HashSet' : t.startsWith('TreeMap<') ? 'TreeMap' : isMap(t) ? 'HashMap' : t.startsWith('Collection<') ? 'Collection' : isPair(t) ? 'Map.Entry' : t in EXCEPTIONS ? 'RuntimeException' : t)
/** The type of a lambda until it's known what it's for. */
const LAMBDA = '->'

/** A type as it's said to a person: the class's own name. */
export const say = (t: string): string => (t === LAMBDA ? 'lambda' : t).replace(/[\w.]+\.(\w+)/g, '$1').replace(/,/g, ', ').replace(/<\*(, \*)?>/, '')
const A = (t: string) => (/^[aeiouAEIOU]/.test(say(t)) ? 'an ' : 'a ') + say(t)

interface Scope { names: Map<string, Local>; up: Scope | null }

/** `locals`: every variable the program's own methods declare. */
export interface Typed { classes: Map<string, Class>; order: Class[]; locals: Local[] }

/** `sees`: a class of the checks' own, which may use what's private (whole.ts). */
export function typed(prog: Program, robot: readonly Class[] = [], wide = false, sees?: string): Typed {
  const LIB = wide ? WIDE : NARROW, HOLDS = wide ? WIDE_HOLDS : NARROW_HOLDS, sigs = (c: string, which: 'static' | 'own') => sigsOf(c, which, wide)
  const classes = new Map<string, Class>([...robot, ...prog.classes].map((c) => [c.name, c]))
  const locals: Local[] = []
  let cls: Class = prog.classes[0] ?? { name: '' } as Class
  let method: Method | null = null
  let still = false // in a static place, with no object to speak of
  let scope: Scope | null = null
  let slots = 0
  let initOf: Field | null = null
  let loops = 0, breaks = 0
  /** How many lambdas this is inside, and the outside variables the nearest one uses. */
  let deep = 0, held: { v: Local; p: number }[] = []
  /** The tries this is inside: what each catches, and the checked errors that got to it. */
  let tries: { types: readonly string[]; got: Set<string> }[] = []

  const fail = (pos: number, msg: string, fault?: Fault): never => { throw new JavaError(pos, msg, fault) }
  const beyond = (pos: number, what: string): never => fail(pos, `This page’s Java reader doesn’t know ${what} yet. It may be fine in real Java, so it isn’t counted. Try it another way.`, 'beyond')

  // ---------- types ----------

  const supers = (name: string): string[] => { const c = classes.get(name); return c ? [...(c.super ? [c.super] : []), ...c.ifaces] : [] }
  const outers = function* (from: Class | undefined) { for (let c = from; c; c = c.outer ? classes.get(c.outer) : undefined) yield c }
  /** A class written inside this one or inside what it extends. */
  function nested(owner: string, id: string, seen: readonly string[] = []): string | null {
    if (classes.has(`${owner}.${id}`)) return `${owner}.${id}`
    for (const s of supers(owner)) { const n = seen.includes(s) ? null : nested(s, id, [...seen, owner]); if (n) return n }
    return null
  }
  function findType(id: string): string | null {
    for (const c of outers(cls)) { if (lastName(c.name) === id) return c.name; const n = nested(c.name, id); if (n) return n }
    const top = classes.get(id)
    if (top) return !top.lib || top.vis === 'public' || cls.lib ? id : null
    return id in LIB || id in EXCEPTIONS || id in HOLDS || id in FACES ? id : null
  }
  /** `all`: those a variable might be named after as well, like Map. */
  const typeNames = (all = true) => [...PRIMITIVES, ...KEYWORDS, 'void', ...(all ? [...Object.keys(HOLDS), ...Object.keys(FACES), ...Object.keys(EXCEPTIONS)] : ['List', 'ArrayList']), ...Object.keys(LIB).filter((x) => all || !(x in HOLDS)), ...[...classes.values()].filter((c) => !c.name.includes('<') && (!c.lib || c.vis === 'public' || cls.lib)).map((c) => lastName(c.name))]
  /** One of Java's own interfaces with one method, made for these types the first time it's asked for. */
  function faceOf(name: string, args: readonly string[]): string {
    const full = args.length ? `${name}<${args.join(',')}>` : name
    if (!classes.has(full)) {
      const [of, sig] = FACES[name], vars = of.split(','), put = (t: string) => (vars.includes(t) ? args[vars.indexOf(t)] : t), [, id, ps, ret] = /^(\w+)\((.*)\)(\w+)$/.exec(sig)!
      const m: Method = { name: id, params: ps ? ps.split(',').map((t, i) => ({ name: `x${i}`, t: put(t), final: false, p: 0 })) : [], ret: put(ret), static: false, abstract: true, final: false, vis: 'public', override: false, throws: [], owner: full, body: null, p: 0 }
      classes.set(full, { kind: 'interface', name: full, super: null, ifaces: [], abstract: true, final: false, vis: 'public', static: true, fields: [], methods: [m], ctors: [], consts: [], outer: null, lib: true, p: 0 })
    }
    return full
  }
  /** A type as written into the one it means. */
  function real(t: string, pos: number): string {
    if (t.endsWith('[]')) return `${real(t.slice(0, -2), pos)}[]`
    if (isPrim(t) || t === 'void') return t
    const g = /^([\w.]+)<(.*)>$/.exec(t)
    if (g) {
      if (g[1].startsWith('java.')) beyond(pos, 'a class by its whole name')
      const takes = classes.has(g[1]) ? 0 : wide && g[1] === 'Map.Entry' ? 2 : HOLDS[g[1]] ?? (FACES[g[1]]?.[0] ? FACES[g[1]][0].split(',').length : 0)
      if (!takes) { if (ELSEWHERE.has(g[1])) beyond(pos, g[1]); const n = findType(g[1]); return n ? fail(pos, `${g[1]} doesn’t take a type in < >.`) : unknownType(g[1], pos) }
      if (g[2] === '') return `${g[1]}<>`
      const written = typesIn(t)
      if (written.length !== takes) return fail(pos, takes === 1 && g[1] in HOLDS ? `${g[1]} holds one type of thing.` : isMap(t) ? `${g[1]} takes two types: what things are looked up by, and what’s kept there.` : `${g[1]} takes ${takes === 1 ? 'one type' : `${takes} types`} in < >.`)
      const inner = written.map((x) => real(x, pos)), prim = inner.find(isPrim)
      if (prim) fail(pos, `Between < and > Java needs a class, and ${prim} isn’t one: classes start with a capital. There’s one made to stand in for ${prim}.`)
      return g[1] in HOLDS || g[1] === 'Map.Entry' ? `${g[1]}<${inner.join(',')}>` : faceOf(g[1], inner)
    }
    const parts = t.split('.')
    if (parts[0] === 'java' && parts.length > 1) return beyond(pos, 'a class by its whole name')
    let n = findType(parts[0])
    for (const p of parts.slice(1)) { if (n === null) break; const m: string | null = nested(n, p); if (m === null) return ROBOT_TYPES.has(p) ? beyond(pos, p) : unknownType(p, pos, classes.has(n) ? [...classes.keys()].filter((c) => c.startsWith(`${n}.`)).map(lastName) : []); n = m }
    if (n === null) return unknownType(parts[0], pos)
    if (!classes.has(n) && (n in HOLDS || FACES[n]?.[0])) return beyond(pos, isMap(`${n}<`) ? `${n} without its two types, like ${n}<String, Integer>` : `${n} without the type it holds, like ${n}<String>`)
    if (!classes.has(n) && n in FACES) return faceOf(n, [])
    if (n === 'Math' || n === 'Arrays' || n === 'Collections') return fail(pos, `${n} isn’t something a variable can hold.`)
    return n
  }
  function unknownType(id: string, pos: number, among = typeNames()): never {
    if (ELSEWHERE.has(id) || (wide && id === 'System')) beyond(pos, id)
    if (id in OTHERS) fail(pos, OTHERS[id], 'name')
    const n = nearest(id, among)
    return fail(pos, n ? `Java doesn’t know the type ${id}. There is ${n}.` : `Java doesn’t know a type named ${id}.`, n ? 'name' : 'error')
  }

  /** Whether a value of one reference type can be held as the other. */
  function sub(a: string, b: string): boolean {
    if (a === b) return true
    if (a === 'null') return !isPrim(b) && b !== 'void'
    if (isPrim(a) || isPrim(b) || a === 'void' || b === 'void') return false
    if (b === 'Object') return true
    if (a.endsWith('[]') && b.endsWith('[]')) return sub(a.slice(0, -2), b.slice(0, -2))
    const x = headOf(a), y = headOf(b)
    if (x in HOLDS && a !== x && y in HOLDS && b !== y) return (x === y || (ABOVE[x] ?? []).includes(y)) && (typesIn(a)[0] === '*' || typesIn(a).join() === typesIn(b).join())
    if (a in EXCEPTIONS) return sub(EXCEPTIONS[a], b)
    return supers(a).some((s) => sub(s, b))
  }
  /** Whether a call can hand `a` to a parameter of type `b`: without changing int to Integer and back, or with. */
  const passes = (a: string, b: string, loose: boolean): boolean => {
    if (a === 'void') return false
    if (isPrim(a) && isPrim(b)) return widens(a, b)
    if (isPrim(a) === isPrim(b)) return sub(a, b)
    if (!loose) return false
    if (isPrim(a)) return sub(boxOf(a), b)
    const u = unboxed(a)
    return u !== null && widens(u, b)
  }
  /** Whether an argument can go there: a lambda by how many values it takes, anything else by its type. */
  const goes = (e: Expr, to: string, loose: boolean): boolean => (e.t === LAMBDA ? aims(e, to) : passes(e.t, to, loose))
  function aims(e: Expr, to: string): boolean {
    if (e.k === 'cond' || e.k === 'ref') return fnOf(to) !== null
    if (e.k !== 'lambda') return to.startsWith('Comparator<')
    return fnOf(to)?.params.length === e.params.length
  }
  /** A small whole number known in advance can go into a char. */
  const fitsChar = (e: Expr, to: string) => (to === 'char' || to === 'Character') && (e.t === 'int' || e.t === 'char') && typeof e.c === 'number' && e.c >= 0 && e.c <= 65535
  const holds = (e: Expr, to: string): boolean => passes(e.t, to, true) || fitsChar(e, to)

  /** Says why a value can't go where it's put. */
  function fit(e: Expr, to: string, where: string): void {
    if (holds(e, to)) return
    const t = e.t, u = unboxed(t), v = unboxed(to)
    if (t === 'void') fail(e.p, 'This method gives nothing back, so there’s nothing to store.')
    if (t === 'null') fail(e.p, `${cap(A(to))} can’t be null.`)
    if (u && v && isNum(u) && isNum(v)) {
      if (isPrim(t) && !isPrim(to) && u !== v) fail(e.p, `${cap(A(t))} doesn’t turn into ${A(to)} by itself. Java only does that for ${boxOf(u)}.`)
      fail(e.p, v === 'int' || v === 'long' || v === 'char' ? `This is ${A(t)}, and ${where} ${A(to)}. Java won’t do that by itself, because part of the number could be lost.` : `This is ${A(t)}, and ${where} ${A(to)}. Java won’t do that by itself, because it could lose digits.`)
    }
    // ':' + ' ' is a number, and it's text that was meant.
    if (wide && to === 'String' && e.k === 'bin' && e.op === '+' && t === 'int') { const sign = (x: Expr): Expr | undefined => (x.k === 'lit' && x.of === 'char' ? x : x.k === 'bin' && x.op === '+' ? sign(x.a) ?? sign(x.b) : undefined), c = sign(e); if (c && e.a.t !== 'String') fail(e.p, `A char added to a number, or to another char, makes a number. Text goes in double quotes: "${String.fromCharCode(Number(c.c))}".`) }
    if (t === 'String' && v === 'char') fail(e.p, `Double quotes make a String, and ${where} a char. A char goes in single quotes.`)
    fail(e.p, `This is ${A(t)}, and ${where} ${A(to)}.`)
  }

  // ---------- members ----------

  /** In the class a program starts in, what static code asks for is nearly always a method or a field whose static was left out: said where that goes. */
  function unstatic(x: Method | Field, pos: number): void {
    const c = classes.get(x.owner)
    if (wide && c && !c.outer && c.methods.some((m) => m.name === 'main' && m.static)) fail(x.p > 0 ? x.p : pos, `Write \`static\` in front of \`${x.name}\`.`)
  }
  const topOf = (name: string): string => name.split('.')[0]
  function canSee(vis: string, owner: string): boolean {
    if (cls.lib || cls.name === sees) return true
    if (vis === 'private') return topOf(owner) === topOf(cls.name)
    if (classes.get(owner)?.lib) return vis === 'public' || (vis === 'protected' && [...outers(cls)].some((c) => sub(c.name, owner)))
    return true
  }
  function fieldIn(owner: string, id: string): Field | null {
    const f = classes.get(owner)?.fields.find((x) => x.name === id)
    if (f) return f
    for (const s of supers(owner)) { const g = fieldIn(s, id); if (g) return g }
    return null
  }
  /** Every method of a name that an object of this class has, the nearest version of each. */
  function methodsIn(owner: string, id: string, out: Method[] = []): Method[] {
    for (const m of classes.get(owner)?.methods ?? []) if (m.name === id && !out.some((x) => sameParams(x, m))) out.push(m)
    for (const s of supers(owner)) methodsIn(s, id, out)
    return out
  }
  const sameParams = (a: Method, b: Method) => a.params.length === b.params.length && a.params.every((p, i) => p.t === b.params[i].t)
  const allNames = (owner: string): string[] => { const c = classes.get(owner); return c ? [...c.fields.filter((f) => canSee(f.vis, f.owner)).map((f) => f.name), ...supers(owner).flatMap(allNames)] : [] }
  const allMethods = (owner: string): string[] => { const c = classes.get(owner); return c ? [...c.methods.filter((m) => canSee(m.vis, m.owner)).map((m) => m.name), ...supers(owner).flatMap(allMethods)] : [] }

  /** The one version of a method these arguments fit, the way Java picks. */
  function choose<T extends { params: string[] }>(cands: T[], args: Expr[], pos: number, name: string): T {
    for (const loose of [false, true]) {
      const fits = cands.filter((c) => c.params.length === args.length && c.params.every((p, i) => p === '*' ? args[i].t !== 'void' && args[i].t !== LAMBDA : goes(args[i], p, loose)))
      if (!fits.length) continue
      const best = fits.filter((a) => fits.every((b) => a.params.every((p, i) => (isPrim(p) && isPrim(b.params[i]) ? widens(p, b.params[i]) : sub(p, b.params[i])))))
      if (best.length === 1 || (best.length > 1 && best.every((b) => b.params.join() === best[0].params.join()))) return best[0]
      if (fits.length === 1) return fits[0]
      if (args.some((a) => a.t === LAMBDA)) beyond(pos, `which ${name} a lambda is for`)
      fail(pos, `More than one ${name} fits this call, and Java can’t tell which is meant.`)
    }
    const void1 = args.find((a) => a.t === 'void')
    if (void1) fail(void1.p, 'This method gives nothing back, so it can’t be handed to another.')
    const of = (ts: string[]) => (ts.length ? `(${ts.map(say).join(', ')})` : 'nothing')
    if (cands.length === 1) {
      const c = cands[0]
      if (c.params.length !== args.length) return fail(pos, `${name} takes ${c.params.length === 0 ? 'nothing in its ( )' : `${count(c.params.length)}: ${of(c.params)}`}. This call gives ${args.length === 0 ? 'none' : count(args.length)}.`)
      const i = c.params.findIndex((p, k) => (p === '*' ? args[k].t === LAMBDA : !goes(args[k], p, true)))
      if (args[i].t === LAMBDA) value(args[i], c.params[i])
      return fail(args[i].p, `${name} needs ${A(c.params[i])} here, and this is ${A(args[i].t)}.`)
    }
    return fail(pos, `No version of ${name} takes ${of(args.map((a) => a.t))}.`)
  }
  const count = (n: number) => (n === 1 ? '1 value' : `${n} values`)

  // ---------- names ----------

  const lookup = (id: string): Local | null => { for (let s = scope; s; s = s.up) { const v = s.names.get(id); if (v) return v } return null }
  function declare(name: string, t: string, p: number, o: { final?: boolean; blank?: boolean; c?: Const } = {}): Local {
    if (lookup(name)) fail(p, `${name} is already the name of a variable here.`)
    if (t === 'void') fail(p, 'void is only for methods. A variable needs a type like int.')
    const v: Local = { id: slots++, name, t, final: o.final ?? false, blank: o.blank ?? false, p, deep, ...(o.c === undefined ? {} : { c: o.c }) }
    scope!.names.set(name, v)
    locals.push(v)
    return v
  }
  function within<T>(f: () => T): T { scope = { names: new Map(), up: scope }; try { return f() } finally { scope = scope!.up } }

  function unknownName(id: string, pos: number, call = false): never {
    const here: string[] = []
    for (let s = scope; s; s = s.up) here.push(...s.names.keys())
    const fields = [...outers(cls)].flatMap((c) => allNames(c.name)), methods = [...outers(cls)].flatMap((c) => allMethods(c.name))
    const names = call ? methods : [...here, ...fields, ...typeNames(false), 'System', 'true', 'false', 'null', 'this']
    if (ELSEWHERE.has(id) || (id === 'java' && !call) || (call && cls.super && ROBOT_MORE.has(id))) beyond(pos, id)
    const n = nearest(id, names)
    if (n) fail(pos, call ? `There’s no method named ${id}. There is ${n}.` : `Nothing here is named ${id}. There is ${n}.`, 'name')
    if (call && (here.includes(id) || fields.includes(id))) fail(pos, `${id} is a variable, not a method, so it takes no ( ).`)
    if (!call && methods.includes(id)) fail(pos, `${id} is a method. Calling it needs ( ) after its name.`)
    return fail(pos, call ? `There’s no method named ${id} here.` : `Nothing here is named ${id}.`)
  }

  const fieldState = new Map<Field, 'doing' | 'done'>()
  /** Checks a field's starting value, once, and works it out where it's known in advance. */
  function settle(f: Field): void {
    if (fieldState.has(f) || !f.init) return
    fieldState.set(f, 'doing')
    const keep = { cls, method, still, scope, slots, initOf, deep, held, tries }
    deep = 0; tries = []; cls = classes.get(f.owner)!; method = null; still = f.static; scope = { names: new Map(), up: null }; slots = 0; initOf = f
    value(f.init, f.t)
    fit(f.init, f.t, `${f.name} is`)
    if (f.final && f.init.c !== undefined && (isPrim(f.t) || f.t === 'String')) f.c = change(f.init.c, f.init.t, f.t)
    ;({ cls, method, still, scope, slots, initOf, deep, held, tries } = keep)
    fieldState.set(f, 'done')
  }

  function fieldRef(e: Extract<Expr, { k: 'name' | 'field' }>, f: Field, self: boolean, pos: number): string {
    if (!canSee(f.vis, f.owner)) fail(pos, f.vis === 'private' ? `${f.name} is private to ${lastName(f.owner)}, so nothing outside that class can use it.` : `${f.name} can’t be used from here.`, 'private')
    if (self && !f.static && still) unstatic(f, pos)
    if (self && !f.static && still) fail(pos, `${f.name} belongs to an object, and static code has no object of its own.`)
    if (f.final && fieldState.get(f) === undefined) settle(f)
    if (self && initOf && initOf.owner === f.owner && initOf.static === f.static && f.p >= initOf.p && e.k === 'name') fail(pos, `${f.name} is used before the line that makes it.`)
    e.ref = { k: 'field', f, self }
    if (f.c !== undefined && (e.k === 'name' || e.on.k === 'name')) e.c = f.c
    return f.t
  }

  // ---------- expressions ----------

  function value(e: Expr, want?: string): string {
    e.t = typeOf(e, want)
    if (e.c === undefined) { const c = fold(e); if (c !== undefined) e.c = c }
    return e.t
  }
  /** A type where only one of these will do. */
  function number(e: Expr, op: string): string {
    const t = value(e), u = unboxed(t)
    if (!isNum(u)) return fail(e.p, t === 'String' ? `${op} doesn’t work on a String.` : t === 'void' ? 'This method gives nothing back, so there’s no number here.' : `${op} needs a number, and this is ${A(t)}.`)
    return u
  }
  function truth(e: Expr, word: string): void {
    if (e.k === 'set' && e.op === '=') {
      const t = value(e)
      if (unboxed(t) !== 'boolean') fail(e.p, 'One = stores a value. To ask whether two are equal, use ==.')
    }
    const t = value(e)
    if (unboxed(t) !== 'boolean') fail(e.p, t === 'void' ? 'This method gives nothing back, so there’s no true or false here.' : `${word} needs true or false, and this is ${A(t)}.`)
  }

  function typeOf(e: Expr, want?: string): string {
    switch (e.k) {
      case 'lit': return e.of
      case 'this': return still ? fail(e.p, 'Static code has no object of its own, so there’s no this.') : cls.name
      case 'class': { const t = findType(e.of); if (t === null) unknownType(e.of, e.p); e.of = t!; return 'Class' }
      case 'braces': {
        if (!want || !want.endsWith('[]')) return fail(e.p, want ? `Values in { } make an array, and this is ${A(want)}.` : 'Values in { } only go where an array is declared.')
        const el = want.slice(0, -2)
        for (const x of e.items) { value(x, el); fit(x, el, 'each value here is') }
        return want
      }
      case 'name': {
        const v = lookup(e.id)
        if (v) { e.ref = { k: 'local', v }; if (v.deep < deep) held.push({ v, p: e.p }); if (v.c !== undefined) e.c = v.c; return v.t }
        for (const c of outers(cls)) {
          const f = fieldIn(c.name, e.id)
          if (f) { if (c !== cls && !f.static) fail(e.p, `${e.id} belongs to ${lastName(c.name)}, and there’s no ${lastName(c.name)} object here.`); return fieldRef(e, f, true, e.p) }
          // Inside an enum its own names stand alone.
          if (c.consts.includes(e.id)) { e.ref = { k: 'lib', key: `enum ${c.name}.${e.id}` }; return c.name }
        }
        const t = findType(e.id)
        if (t) return fail(e.p, `${e.id} is a type, and Java expected a value here.`)
        return unknownName(e.id, e.p)
      }
      case 'field': return dot(e)
      case 'index': {
        const t = value(e.on)
        if (!t.endsWith('[]')) fail(e.on.p, isList(t) ? 'A list has no [ ]. It’s get(…).' : t === 'String' ? 'A String has no [ ]. It’s charAt(…).' : `[ ] only goes after an array, and this is ${A(t)}.`)
        const u = unboxed(value(e.i))
        if (u !== 'int' && u !== 'char') fail(e.i.p, `A position is an int, and this is ${A(e.i.t)}.`)
        return t.slice(0, -2)
      }
      case 'call': return call(e, want)
      case 'new': return make(e, want)
      case 'array': {
        const t = real(e.of, e.p)
        e.of = t
        if (/<[^*]/.test(t)) fail(e.p, 'Java can’t make an array of lists that have a type.')
        for (const d of e.dims) { const u = unboxed(value(d)); if (u !== 'int' && u !== 'char') fail(d.p, `An array’s size is an int, and this is ${A(d.t)}.`) }
        if (e.init) { const el = t.slice(0, -2); for (const x of e.init) { value(x, el); fit(x, el, 'each value here is') } }
        return t
      }
      case 'un': {
        if (e.op === '!') { truth(e.x, '!'); return 'boolean' }
        const u = number(e.x, e.op)
        if (e.op === '~' && !isWhole(u)) fail(e.p, '~ needs a whole number.')
        return u === 'char' ? 'int' : u
      }
      case 'step': {
        number(e.x, e.op)
        assignable(e.x)
        return e.x.t
      }
      case 'bin': return binary(e)
      case 'cond': {
        truth(e.q, 'The question before ?')
        const a = value(e.a, want), b = value(e.b, want), ua = unboxed(a), ub = unboxed(b)
        if (a === 'void' || b === 'void') return fail(e.p, 'Both sides of : have to be values.')
        if (a === b) return a
        if (isNum(ua) && isNum(ub)) {
          if (ua === ub) return ua
          if (ua === 'char' && fitsChar(e.b, 'char') && b === 'int') return 'char'
          if (ub === 'char' && fitsChar(e.a, 'char') && a === 'int') return 'char'
          return both(ua, ub)
        }
        if (ua === 'boolean' && ub === 'boolean') return 'boolean'
        const x = boxOf(a), y = boxOf(b)
        if (want && !isPrim(want)) { fit(e.a, want, 'this needs'); fit(e.b, want, 'this needs'); return want }
        return sub(x, y) ? y : sub(y, x) ? x : 'Object'
      }
      case 'cast': {
        const to = real(e.to, e.p)
        e.to = to
        const t = value(e.x, fnOf(to) ? to : undefined), u = unboxed(t), v = unboxed(to)
        if (t === 'void') fail(e.x.p, 'This method gives nothing back, so there’s nothing to change.')
        const ok = isPrim(to) ? (isPrim(t) ? (isNum(t) && isNum(to)) || t === to : (u !== null && widens(u, to)) || t === 'Object') : isPrim(t) ? sub(boxOf(t), to) : castable(t, to)
        if (!ok) fail(e.p, t === 'String' && v ? `A String can’t be cast to ${A(to)}. Reading a number from text is ${v === 'int' ? 'Integer.parseInt' : 'Double.parseDouble'}.` : `${cap(A(t))} can’t be cast to ${A(to)}.`)
        return to
      }
      case 'is': {
        const t = value(e.x)
        e.of = real(e.of, e.p)
        if (isPrim(t) || t === 'void') fail(e.p, `instanceof asks about an object, and this is ${A(t)}.`)
        if (isPrim(e.of) || /<[^*]/.test(e.of)) fail(e.p, 'instanceof needs a class after it.')
        if (!castable(t, e.of)) fail(e.p, `${cap(A(t))} can never be ${A(e.of)}.`)
        return 'boolean'
      }
      case 'set': return store(e)
      case 'lambda': return lambda(e, want)
      case 'ref': return refer(e, want)
    }
  }

  // ---------- lambdas ----------

  /** The one method an interface asks for, which is what a lambda can stand for. */
  function fnOf(t: string | undefined): Method | null {
    if (t === undefined || classes.get(t)?.kind !== 'interface') return null
    const ms = [...new Set(allMethodsRaw(t))].flatMap((n) => methodsIn(t, n)).filter((m) => m.abstract && !(m.name === 'toString' && !m.params.length) && !(m.name === 'equals' && m.params[0]?.t === 'Object'))
    return ms.length === 1 ? ms[0] : null
  }
  function lambda(e: Extract<Expr, { k: 'lambda' }>, want?: string, has = 'the lambda has to give back'): string {
    const f = fnOf(want)
    if (!want) return fail(e.p, 'A lambda stands for an interface’s one method, and nothing here says which interface.')
    if (!f) return fail(e.p, classes.get(want)?.kind === 'interface' ? `A lambda can only stand for an interface with one method, and ${say(want)} has ${allMethodsRaw(want).length ? 'more' : 'none'}.` : `This is a lambda, and ${A(want)} is needed here.`)
    if (e.params.length !== f.params.length) fail(e.p, `This lambda takes ${e.params.length ? count(e.params.length) : 'nothing'}, and ${f.name} in ${say(want)} is handed ${f.params.length ? count(f.params.length) : 'nothing'}.`)
    const keep = { method, loops, breaks, tries, held }
    method = { ...f, name: 'this lambda', params: [], static: still, abstract: false, owner: cls.name, override: false }
    loops = 0; breaks = 0; tries = []; held = []; deep++
    within(() => {
      if (e.first) e.first.v = declare(ON, e.first.x.t, e.p)
      e.params.forEach((q, i) => {
        const t = q.t === null ? f.params[i].t : real(q.t, q.p)
        if (t !== f.params[i].t) fail(q.p, `${q.name} is ${A(f.params[i].t)} here, and the lambda says it’s ${A(t)}.`)
        q.v = declare(q.name, t, q.p)
      })
      const b = e.body
      if (b.k === 'block') { within(() => b.body.forEach(stmt)); return }
      if (f.ret === 'void') {
        if (b.wrap || !['set', 'step', 'call', 'new'].includes(b.k)) fail(b.p, `${f.name} in ${say(want)} gives nothing back, so after -> goes something to do, not a value.`)
        value(b)
      } else {
        value(b, f.ret)
        if (b.t === 'void') fail(b.p, `${f.name} in ${say(want)} gives back ${A(f.ret)}, and this gives nothing.`)
        fit(b, f.ret, has)
      }
    })
    e.fn = f; e.held = held
    deep--
    ;({ method, loops, breaks, tries, held } = keep)
    return want
  }
  // ---------- Task::getName ----------

  /** What a method that's handed over is asked of: a type, or a value. */
  function heldBy(e: Ref): { type: string } | { value: string } {
    if (!e.on) return { type: real(e.of!, e.p) }
    if (e.on.k === 'field' && e.on.id === 'Entry' && e.on.on.k === 'name' && e.on.on.id === 'Map') return { type: 'Map.Entry' }
    const type = asType(e.on)
    return type === null ? { value: value(e.on) } : { type }
  }
  /** Every version of it there is, each with whether it's static. */
  function versions(t: string, id: string): { params: string[]; static: boolean }[] {
    if (classes.has(t)) {
      const ms = methodsIn(t, id).map((m) => ({ params: m.params.map((p) => p.t), static: m.static }))
      if (ms.length) return ms
    }
    const all = classes.has(t) ? sigs('Object', 'own').map((s) => ({ ...s, static: false })) : [...sigs(t, 'static').map((s) => ({ ...s, static: true })), ...sigs(kindOf(t), 'own').map((s) => ({ ...s, static: false }))]
    return all.filter((s) => s.name === id)
  }
  /** How many values it could be handed. */
  function takes(e: Ref): Set<number> {
    const h = heldBy(e)
    return new Set('value' in h ? versions(h.value, e.id).map((m) => m.params.length) : versions(h.type, e.id).map((m) => m.params.length + (m.static ? 0 : 1)))
  }
  /** It's the lambda that calls it with whatever it's handed: found the way Java finds it, and put in its place. */
  function refer(e: Ref, want?: string): string {
    const name = `${e.on?.k === 'name' ? e.on.id : e.on?.k === 'this' ? 'this' : e.of ?? ''}::${e.id}`, f = fnOf(want)
    if (!want) return fail(e.p, `${name} stands for an interface’s one method, and nothing here says which interface.`)
    if (!f) return fail(e.p, classes.get(want)?.kind === 'interface' ? `${name} can only stand for an interface with one method, and ${say(want)} has ${allMethodsRaw(want).length ? 'more' : 'none'}.` : `${name} hands over a method, and ${A(want)} is needed here.`)
    const given = f.params.map((p) => p.t), at = { p: e.p, t: '' }, xs = given.map((_, i): Expr => ({ k: 'name', p: e.p, t: '', id: ` ${i}` }))
    const none = (why: string): never => fail(e.idp, `${name} doesn’t fit here. ${why}`)
    const hands = given.length ? given.map(say).join(' and ') : 'nothing'
    const put = (body: Expr, first?: Expr): string => { Object.assign(e, { k: 'lambda', params: given.map((_, i) => ({ name: ` ${i}`, t: null, p: e.p })), body, first: first && { x: first } }); return lambda(e as unknown as Extract<Expr, { k: 'lambda' }>, want, `${say(want)} has to give back`) }
    const h = heldBy(e)
    if (e.id === 'new') {
      if ('value' in h) return fail(e.p, 'Before ::new goes the name of a class.')
      if (h.type.endsWith('[]')) return given.length === 1 ? put({ ...at, k: 'array', of: h.type, dims: xs, init: null }) : none(`An array is made from its size, and it’s handed ${hands}.`)
      return put({ ...at, k: 'new', of: h.type in HOLDS ? `${h.type}<>` : h.type, args: xs })
    }
    const all = versions('value' in h ? h.value : h.type, e.id)
    /** The one of these Java would pick for values of these types. */
    const pick = (cands: typeof all, ts: readonly string[]) => { try { return choose(cands, ts.map((t): Expr => ({ k: 'this', p: e.p, t })), e.p, e.id) } catch (x) { if (x instanceof JavaError && x.fault !== 'beyond') return null; throw x } }
    const call = (on: Expr | null, args: Expr[]): Expr => ({ ...at, k: 'call', idp: e.idp, on, id: e.id, args })
    if ('value' in h) {
      const t = h.value
      if (t === 'PrintStream') return put(call(e.on, xs))
      if (isPrim(t) || t === 'void') fail(e.p, `${t === 'void' ? 'This gives nothing back' : `${cap(A(t))} is a plain value`}, so it has no methods.`)
      if (t.endsWith('[]')) beyond(e.p, 'an array before ::')
      if (all.length && pick(all, given)?.static) return none(`${e.id} is static, so it goes with its class’s name.`)
      return put(call(e.on!.k === 'this' ? e.on : { k: 'name', p: e.p, t: '', id: ON }, xs), e.on!.k === 'this' ? undefined : e.on!)
    }
    const t = h.type, [one, ...rest] = given, own = classes.get(t)
    if (t.endsWith('[]') || (own?.lib && !e.of)) beyond(e.p, `${say(t)} before ::`)
    if (['Math', 'Collections', 'Arrays'].includes(t)) return put(call(e.on, xs))
    // List::size: what's between < and > follows from what it's handed.
    const raw = t in HOLDS || t === 'Map.Entry', ofIt = one !== undefined && !isPrim(one) && (raw ? headOf(one) === t || (ABOVE[headOf(one)] ?? []).includes(t) : sub(one, t))
    if (raw || e.of) return raw && ofIt ? put(call(xs[0], xs.slice(1))) : raw && one !== undefined && !isPrim(one) && headOf(one) in HOLDS ? none(`It’s handed ${hands}.`) : beyond(e.p, `${name} here`)
    if (!all.length) { if (own ? ['hashCode', 'getClass', 'compareTo'].includes(e.id) : isReal(kindOf(t), e.id)) beyond(e.idp, e.id); const n = nearest(e.id, own ? allMethods(t) : [...sigs(t, 'static'), ...sigs(kindOf(t), 'own')].map((s) => s.name)); return fail(e.idp, `${cap(A(t))} has no method named ${e.id}.${n ? ` It has ${n}.` : ''}`, n ? 'name' : 'error') }
    // Java looks twice: for one that's handed everything, and for one that's called on the first thing. Only one of the two may be there.
    const fixed = all.filter((m) => m.static), loose = all.filter((m) => !m.static), byAll = pick(all, given), byFirst = ofIt ? pick(all, rest) : null
    if (byAll?.static && !(ofIt && pick(loose, rest))) return put(call(e.on, xs))
    if (byFirst && !byFirst.static && !pick(fixed, given)) return put(call(xs[0], xs.slice(1)))
    return none(byAll?.static ? `${lastName(t)} has two of them that would, one static and one not, and Java can’t tell which is meant.` : `It’s handed ${hands}, and ${e.id} takes ${all.length > 1 ? 'something else' : !all[0].static && !ofIt ? `${A(t)} to be called on` : all[0].params.length ? all[0].params.map(say).join(' and ') : 'nothing'}.`)
  }

  /** Whether what it is depends on where it goes. */
  const waits = (e: Expr): boolean => e.k === 'lambda' || e.k === 'ref' || (e.k === 'cond' && (waits(e.a) || waits(e.b))) || (e.k === 'call' && e.on?.k === 'name' && !lookup(e.on.id) && !classes.has(e.on.id)
    && ((e.on.id === 'Comparator' && (['reverseOrder', 'naturalOrder'].includes(e.id) || (/^comparing/.test(e.id) && (e.args[0]?.k === 'ref' || (e.args[0]?.k === 'lambda' && !e.args[0].params[0]?.t))))) || (e.on.id === 'Collections' && e.id === 'reverseOrder' && !e.args.length)))
  /** What a call is handed, each worked out by itself, except where it depends on which method it's for. */
  function early(args: readonly Expr[], want?: string): void { for (const a of args) if (waits(a)) a.t = LAMBDA; else value(a, want) }
  /** Those, once the method is known. */
  function aim(args: readonly Expr[], params: readonly string[]): void { args.forEach((a, i) => { if (a.t === LAMBDA) { value(a, params[i]); fit(a, params[i], 'this needs') } }) }
  /** Where no lambda can go. */
  function plain(args: readonly Expr[]): void { const a = args.find((x) => x.t === LAMBDA); if (a) fail(a.p, 'A lambda stands for an interface’s one method, and nothing here says which interface.') }

  /** Whether Java has an order of its own for these. */
  const sortable = (t: string): boolean => t === 'String' || UNBOX[t] !== undefined || classes.get(t)?.kind === 'enum' || [...classes.keys()].some((x) => x.startsWith('Comparable<') && sub(t, x) && sub(t, typesIn(x)[0]))
  /** What a rule goes by: comparingInt(lap -> lap.cones). */
  function key(a: Expr, t: string, as: string): void {
    if (as) { const f = faceOf(as === 'Int' ? 'ToIntFunction' : 'ToDoubleFunction', [t]); value(a, f); fit(a, f, 'this needs'); return }
    if (a.k !== 'ref' && (a.k !== 'lambda' || a.body.k === 'block')) return beyond(a.p, 'comparing with this in its ( )')
    value(a, faceOf('Function', [t, 'Object']))
    const { body } = a as Extract<Expr, { k: 'lambda' }> & { body: Expr }
    if (!sortable(boxOf(body.t))) fail(body.p, `Java has no order of its own for ${A(body.t)}, so it can’t compare by it.`)
  }
  function comparator(e: Extract<Expr, { k: 'call' }>, want?: string): string {
    const to = want?.startsWith('Comparator<') ? typesIn(want)[0] : null, [a] = e.args
    if (e.id === 'reverseOrder' || e.id === 'naturalOrder') {
      if (a || !to) return beyond(e.p, `${e.id} here`)
      if (!sortable(to)) fail(e.p, `Java has no order of its own for ${A(to)}, so there’s none to ${e.id === 'reverseOrder' ? 'turn around' : 'use'}.`)
      e.to = { k: 'lib', key: `Comparator.${e.id}`, params: [] }
      return want!
    }
    if (!['comparing', 'comparingInt', 'comparingDouble'].includes(e.id)) { if (FACES_MORE.has(e.id)) beyond(e.idp, `Comparator.${e.id}`); const n = nearest(e.id, ['comparing', 'comparingInt', 'comparingDouble', 'reverseOrder', 'naturalOrder']); return fail(e.idp, `Comparator has no method named ${e.id}.${n ? ` It has ${n}.` : ''}`, n ? 'name' : 'error') }
    if (e.args.length !== 1) return e.args.length ? beyond(e.p, `${e.id} with this many values`) : fail(e.p, `${e.id} needs to be told what to compare by.`)
    // With nothing to go by but Task::getDay, that says it's about a Task, where there's only one getDay.
    const alone = (r: Ref): string => { const h = heldBy(r), all = 'type' in h && (classes.has(h.type) || ALONE.has(`${h.type}::${r.id}`)) ? versions(h.type, r.id) : []; return all.length === 1 && 'type' in h && all[0].params.length === (all[0].static ? 1 : 0) ? (all[0].static ? all[0].params[0] : h.type) : beyond(r.p, `${e.id} with this before a dot`) }
    const t = a.k === 'lambda' && a.params[0]?.t ? real(a.params[0].t, a.p) : to ?? (a.k === 'ref' ? alone(a) : 'Object')
    key(a, t, e.id.slice(9))
    e.to = { k: 'lib', key: `Comparator.${e.id}`, params: [a.t] }
    return faceOf('Comparator', [t])
  }
  /** What a rule itself can do: turn round, or go on to another where two are the same. */
  function ruled(e: Extract<Expr, { k: 'call' }>, t: string): string | null {
    const [of] = typesIn(t), [a] = e.args
    if (e.id === 'reversed') { if (a) fail(e.p, 'reversed takes nothing in its ( ).'); e.to = { k: 'lib', key: 'Comparator.reversed', params: [] }; return t }
    if (!['thenComparing', 'thenComparingInt', 'thenComparingDouble'].includes(e.id) || e.args.length !== 1) return null
    const as = e.id.slice(13)
    const n = a.k === 'ref' && !as ? takes(a) : null
    if (n?.has(1) && n.has(2)) beyond(a.p, `${e.id} with this in its ( )`)
    if (as || (a.k === 'lambda' && a.params.length === 1) || n?.has(1)) { key(a, of, as); e.to = { k: 'lib', key: 'Comparator.then key', params: [a.t] } } else { if (a.t === LAMBDA) value(a, t); fit(a, t, 'this needs'); e.to = { k: 'lib', key: 'Comparator.then', params: [t] } }
    return t
  }
  /** Collections.sort and the others that work on a whole list. */
  function collections(e: Extract<Expr, { k: 'call' }>, want?: string): string {
    if (wide && e.id === 'nCopies') {
      const [n, x] = e.args
      plain(e.args)
      if (e.args.length !== 2) return fail(e.p, 'nCopies takes how many, and what to have so many of.')
      if (!passes(n.t, 'int', true)) fail(n.p, `How many is an int, and this is ${A(n.t)}.`)
      if (x.t === 'void') fail(x.p, 'This method gives nothing back, so there’s nothing to copy.')
      const to = want && isList(want) ? elementOf(want)! : null, el = to && !isPrim(x.t) && sub(x.t, to) ? to : boxOf(x.t)
      if (el === 'null') return beyond(x.p, 'null here')
      e.to = { k: 'lib', key: 'Collections.nCopies', params: ['int', el] }
      return `List<${el}>`
    }
    const also = wide && Object.hasOwn(WHOLE, e.id) ? WHOLE[e.id] : undefined
    if (also) {
      const [l, ...more] = e.args
      plain(e.args)
      if (more.length !== also.length) return beyond(e.p, e.id === 'shuffle' ? 'shuffle without a Random that has a seed' : `Collections.${e.id} with this many values`)
      if (elementOf(l.t) === null || l.t.endsWith('[]') || (e.id !== 'frequency' && !isList(l.t))) fail(l.p, `Collections.${e.id} needs a list, and this is ${A(l.t)}.`)
      more.forEach((x, i) => { if (!passes(x.t, also[i], true)) fail(x.p, `${e.id} needs ${A(also[i])} here, and this is ${A(x.t)}.`) })
      e.to = { k: 'lib', key: `Collections.${e.id}`, params: [l.t, ...also] }
      return e.id === 'frequency' ? 'int' : 'void'
    }
    const [xs, rule] = e.args, all = sigs('Collections', 'static').filter((s) => s.name === e.id)
    if (e.id === 'reverseOrder' && !xs) return comparator(e, want)
    if (e.id === 'reverseOrder') return beyond(e.p, 'reverseOrder with a rule')
    if (!all.length) return noMethod('Collections', e, true)
    if (!xs) return fail(e.p, `${e.id} needs a list in its ( ).`)
    if (xs.t === LAMBDA) plain(e.args)
    const list = e.id === 'sort' || e.id === 'reverse', el = elementOf(xs.t)
    if (el === null || xs.t.endsWith('[]') || (list && !isList(xs.t))) return fail(xs.p, `Collections.${e.id} needs a list, and this is ${A(xs.t)}.${xs.t.endsWith('[]') && e.id === 'sort' ? ' For an array it’s Arrays.sort.' : ''}`)
    if (rule && e.id !== 'sort') return beyond(e.p, `Collections.${e.id} with this many values`)
    if (rule) { ordered(e, el, rule, 'Collections.sort'); return 'void' }
    if (e.id !== 'reverse' && !sortable(el)) fail(xs.p, `Java has no order of its own for ${A(el)}. ${e.id === 'sort' ? 'sort needs a rule after the list' : `Collections.${e.id} can’t tell which is ahead`}.`)
    e.to = { k: 'lib', key: `Collections.${e.id}`, params: [xs.t] }
    return e.id === 'max' || e.id === 'min' ? el : 'void'
  }
  /** A sort by a rule that's handed over. */
  function ordered(e: Extract<Expr, { k: 'call' }>, el: string, rule: Expr, key: string): void {
    const c = faceOf('Comparator', [el])
    if (e.args.length > 2) beyond(e.p, `${e.id} with this many values`)
    if (rule.t === LAMBDA) value(rule, c)
    else if (rule.t.startsWith('Comparator<') && rule.t !== c && sub(el, typesIn(rule.t)[0])) beyond(rule.p, 'a rule for another type')
    fit(rule, c, 'sort needs')
    e.to = { k: 'lib', key, params: [e.args[0].t, c] }
  }
  /** Whether a reference might turn out to be the other type. */
  function castable(a: string, b: string): boolean {
    if (sub(a, b) || sub(b, a)) return true
    if (a.endsWith('[]') || b.endsWith('[]')) return a.endsWith('[]') && b.endsWith('[]') && !isPrim(a.slice(0, -2)) && !isPrim(b.slice(0, -2)) && castable(a.slice(0, -2), b.slice(0, -2))
    const x = classes.get(a), y = classes.get(b)
    return !!x && !!y && ((x.kind === 'interface' && !y.final && y.kind !== 'enum') || (y.kind === 'interface' && !x.final && x.kind !== 'enum'))
  }

  function dot(e: Extract<Expr, { k: 'field' }>): string {
    // A type before the dot: Math.PI, State.OPEN, DcMotor.Direction.REVERSE.
    const owner = asType(e.on)
    if (owner !== null) {
      e.on.t = 'type'
      const f = fieldIn(owner, e.id)
      if (f) { if (!f.static) fail(e.idp, `${e.id} belongs to an object of ${lastName(owner)}, not to the class itself.`); return fieldRef(e, f, false, e.idp) }
      const c = classes.get(owner)
      if (c?.consts.includes(e.id)) { e.ref = { k: 'lib', key: `enum ${owner}.${e.id}` }; return owner }
      const own = LIB[owner]?.fields ?? {}, t = Object.hasOwn(own, e.id) ? own[e.id] : undefined
      if (t) { e.ref = { k: 'lib', key: `${owner}.${e.id}` }; const v = KNOWN[`${owner}.${e.id}`]; if (v !== undefined) e.c = v; return t }
      const among = [...(c?.consts ?? []), ...(c ? allNames(owner) : []), ...Object.keys(own)], n = nearest(e.id, among)
      if (LIB[owner]?.more?.split(/\s+/).includes(e.id)) beyond(e.idp, `${owner}.${e.id}`)
      if (n) fail(e.idp, `${lastName(owner)} has no ${e.id}. It has ${n}.`, 'name')
      if (c && allMethods(owner).includes(e.id)) fail(e.idp, `${e.id} is a method. Calling it needs ( ) after its name.`)
      if (c?.lib && !cls.lib) beyond(e.idp, `${lastName(owner)}.${e.id}`)
      return fail(e.idp, `${lastName(owner)} has no ${e.id}.`)
    }
    if (e.on.k === 'name' && e.on.id === 'System' && !lookup('System')) { if (e.id === 'out') return 'PrintStream'; if (SYSTEM_MORE.has(e.id)) beyond(e.idp, `System.${e.id}`); const n = near(e.id, 'out'); return fail(e.idp, `System has no ${e.id}. Printing is System.out.`, n ? 'name' : 'error') }
    const t = value(e.on)
    if (isPrim(t)) fail(e.idp, `${cap(A(t))} is a plain value, with nothing after a dot.`)
    if (t.endsWith('[]')) {
      if (e.id === 'length') { e.ref = { k: 'length' }; return 'int' }
      fail(e.idp, near(e.id, 'length') ? `An array has no ${e.id}. It has length.` : e.id === 'size' ? 'An array has no size. It has length.' : `An array has no ${e.id}.`, near(e.id, 'length') ? 'name' : 'error')
    }
    const f = classes.has(t) ? fieldIn(t, e.id) : null
    if (f) return fieldRef(e, f, false, e.idp)
    // A value's own enum can be named through it, odd as that looks.
    if (classes.get(t)?.consts.includes(e.id)) { e.ref = { k: 'lib', key: `enum ${t}.${e.id}` }; return t }
    const has = classes.has(t) ? allMethods(t) : sigs(kindOf(t), 'own').map((s) => s.name)
    if (has.includes(e.id)) fail(e.idp, `${e.id} is a method. Calling it needs ( ) after its name.`)
    if (classes.get(t)?.lib && !cls.lib && ROBOT_MORE.has(e.id)) beyond(e.idp, e.id)
    const n = nearest(e.id, [...(classes.has(t) ? allNames(t) : []), ...has])
    if (n) fail(e.idp, `${cap(A(t))} has no ${e.id}. It has ${n}.`, 'name')
    if (classes.get(t)?.lib && !cls.lib) beyond(e.idp, `${say(t)}’s ${e.id}`)
    return fail(e.idp, `${cap(A(t))} has no ${e.id}.${e.id === 'length' && headOf(t) in HOLDS ? ' It has size( ).' : ''}`)
  }
  /** The type a name stands for, when it's a type and not a variable. */
  function asType(e: Expr): string | null {
    if (e.k === 'name') {
      if (lookup(e.id) || [...outers(cls)].some((c) => fieldIn(c.name, e.id))) return null
      return findType(e.id)
    }
    if (e.k === 'field') { const o = asType(e.on); return o === null || fieldIn(o, e.id) ? null : nested(o, e.id) }
    return null
  }

  function binary(e: Extract<Expr, { k: 'bin' }>): string {
    const { op, a, b } = e
    if (op === '&&' || op === '||') { truth(a, op); truth(b, op); return 'boolean' }
    if (op === '+') {
      const x = value(a), y = value(b)
      if (x === 'void' || y === 'void') fail((x === 'void' ? a : b).p, 'This method gives nothing back, so there’s nothing to add.')
      if (x === 'String' || y === 'String') return 'String'
      const u = unboxed(x), v = unboxed(y)
      if (!isNum(u) || !isNum(v)) return fail(e.p, `+ adds two numbers or joins text, and this is ${A(x)} and ${A(y)}.`)
      return both(u, v)
    }
    if (['-', '*', '/', '%'].includes(op)) return both(number(a, op), number(b, op))
    if (['<', '>', '<=', '>='].includes(op)) {
      if (a.k === 'bin' && ['<', '>', '<=', '>='].includes(a.op)) { value(a); fail(e.p, `${a.op} gives true or false, so another ${op} can’t follow it. Use two comparisons with && between them.`) }
      number(a, op); number(b, op)
      return 'boolean'
    }
    if (op === '<<' || op === '>>' || op === '>>>') { const x = number(a, op), y = number(b, op); if (!isWhole(x) || !isWhole(y)) fail(e.p, `${op} needs whole numbers.`); return x === 'char' ? 'int' : x }
    if (op === '&' || op === '|' || op === '^') {
      const u = unboxed(value(a)), v = unboxed(value(b))
      if (u === 'boolean' && v === 'boolean') return 'boolean'
      if (isWhole(u) && isWhole(v)) return both(u, v)
      return fail(e.p, `${op} needs two true-or-false values here${op === '^' ? '' : `, and asking both is usually ${op}${op}`}. This is ${A(a.t)} and ${A(b.t)}.`)
    }
    // == and !=
    const x = value(a), y = value(b), u = unboxed(x), v = unboxed(y)
    if (x === 'void' || y === 'void') fail(e.p, 'This method gives nothing back, so there’s nothing to compare.')
    const ok = isPrim(x) || isPrim(y) ? (isNum(u) && isNum(v)) || (u === 'boolean' && v === 'boolean') || (x === 'Object' && isPrim(y)) || (y === 'Object' && isPrim(x)) : castable(x, y)
    if (!ok) fail(e.p, `${op} can’t compare ${A(x)} with ${A(y)}.`)
    if ((x === 'Object' && isPrim(y)) || (y === 'Object' && isPrim(x))) beyond(e.p, 'comparing an Object with a plain value')
    return 'boolean'
  }

  function assignable(x: Expr): void {
    if (x.k === 'field' && x.ref?.k === 'length') fail(x.p, 'An array’s length can’t be changed.')
    if ((x.k === 'name' || x.k === 'field') && x.ref) {
      if (x.ref.k === 'local' && x.ref.v.final && !x.ref.v.blank) fail(x.p, `${x.ref.v.name} is final, so it can’t be given another value.`)
      if (x.ref.k === 'local') {
        const v = x.ref.v
        if (v.deep < deep) fail(x.p, `${v.name} is a variable of the method around this lambda, so the lambda can read it and can’t change it.`)
        if (v.caught) v.caught = undefined
      }
      if (x.ref.k === 'field' && x.ref.f.final) {
        const f = x.ref.f, building = method !== null && method.name === lastName(cls.name) && f.owner === cls.name && !f.static && !f.init && (x.k === 'name' || x.on.k === 'this')
        if (!building) fail(x.p, `${f.name} is final, so it can’t be given another value.`)
      }
      if (x.ref.k === 'lib') fail(x.p, 'This can’t be given another value.')
    }
    x.c = undefined
  }
  function store(e: Extract<Expr, { k: 'set' }>): string {
    const t = value(e.to)
    assignable(e.to)
    value(e.x, t)
    if (e.op === '=') { fit(e.x, t, e.to.k === 'name' ? `${e.to.id} is` : 'what it goes into is'); return t }
    const op = e.op.slice(0, -1), u = unboxed(t), v = unboxed(e.x.t)
    if (op === '+' && t === 'String') { if (e.x.t === 'void') fail(e.x.p, 'This method gives nothing back, so there’s nothing to add.'); return t }
    if (op === '+' && t === 'Object') return beyond(e.p, '+= on an Object')
    const logic = ['&', '|', '^'].includes(op)
    if (logic && u === 'boolean' && v === 'boolean') return t
    if (!isNum(u) || !isNum(v) || ((logic || /[<>]/.test(op)) && (!isWhole(u) || !isWhole(v)))) return fail(e.p, `${e.op} needs numbers, and this is ${A(t)} and ${A(e.x.t)}.`)
    if (!isPrim(t) && both(u, v) !== u) fail(e.p, `This works out as ${A(both(u, v))}, and what it goes into is ${A(t)}.`)
    return t
  }

  // ---------- calls ----------

  function throwsOut(list: readonly string[], pos: number, name: string): void {
    for (const x of list) if (CHECKED.has(x) && !stopped(x) && !(method?.throws ?? []).some((y) => sub(x, y))) fail(pos, `${name} may throw ${x}, so this method has to say throws ${x}.`)
  }
  /** Whether a catch around this takes it. Each try it gets to makes a note. */
  function stopped(x: string): boolean {
    for (let i = tries.length - 1; i >= 0; i--) { tries[i].got.add(x); if (tries[i].types.some((t) => sub(x, t))) return true }
    return false
  }
  const target = (m: Method, virtual: boolean): Target => ({ k: 'own', m, virtual })

  function call(e: Extract<Expr, { k: 'call' }>, want?: string): string {
    const args = e.args
    if (!e.on) {
      if (e.id === 'this' || e.id === 'super') {
        if (!method || method.name !== lastName(cls.name) || method.body?.body[0]?.k !== 'expr' || (method.body.body[0] as Extract<Stmt, { k: 'expr' }>).x !== e) fail(e.p, `${e.id}( ) only goes first in a constructor.`)
        still = true
        early(args)
        still = false
        const owner = e.id === 'this' ? cls.name : cls.super
        if (!owner) { if (args.length) fail(e.p, `${lastName(cls.name)} extends nothing, so super( ) takes nothing.`); e.to = { k: 'lib', key: 'nothing', params: [] }; return 'void' }
        const m = ctorFor(owner, args, e.p)
        if (m === method) fail(e.p, 'This constructor calls itself.')
        e.to = m ? target(m, false) : { k: 'lib', key: 'nothing', params: [] }
        return 'void'
      }
      early(args)
      if (e.sup) {
        if (still) fail(e.p, 'Static code has no object of its own, so there’s no super.')
        const ms = cls.super ? methodsIn(cls.super, e.id) : []
        if (!ms.length) { if (['toString', 'equals'].includes(e.id)) beyond(e.p, `super.${e.id}`); const n = nearest(e.id, cls.super ? allMethods(cls.super) : []); return fail(e.idp, cls.super ? `${lastName(cls.super)} has no method named ${e.id}.${n ? ` There is ${n}.` : ''}` : `${lastName(cls.name)} extends nothing, so there’s no super.${e.id}.`, n ? 'name' : 'error') }
        const m = choose(ms.map((x) => ({ params: x.params.map((p) => p.t), m: x })), args, e.p, e.id).m
        if (m.abstract) fail(e.p, `${e.id} in ${lastName(m.owner)} is abstract, so there’s nothing there to call.`)
        return own(e, m, false, false)
      }
      for (const c of outers(cls)) {
        const ms = methodsIn(c.name, e.id)
        if (!ms.length) continue
        const m = choose(ms.map((x) => ({ params: x.params.map((p) => p.t), m: x })), args, e.p, e.id).m
        if (!m.static && (still || c !== cls)) unstatic(m, e.p)
        if (!m.static && (still || c !== cls)) fail(e.p, `${e.id} belongs to an object, and static code has no object of its own.`)
        return own(e, m, !m.static, true)
      }
      // What every enum has, called from inside one.
      const list = [...outers(cls)].find((c) => c.kind === 'enum')
      if (list && !args.length && e.id === 'values') { e.to = { k: 'lib', key: `values ${list.name}`, params: [] }; return `${list.name}[]` }
      if (list === cls && !args.length && !still && (e.id === 'ordinal' || e.id === 'name')) { e.on = { k: 'this', p: e.p, t: cls.name }; e.to = { k: 'lib', key: `enum.${e.id}`, params: [] }; return e.id === 'ordinal' ? 'int' : 'String' }
      if (e.id === 'toString' && !still && !args.length) { e.on = { k: 'this', p: e.p, t: cls.name }; e.to = { k: 'lib', key: 'Object.toString()', params: [] }; return 'String' }
      return unknownName(e.id, e.p, true)
    }
    if (e.on.k === 'name' && e.on.id === 'System' && !lookup('System')) { if (SYSTEM_MORE.has(e.id)) beyond(e.idp, `System.${e.id}`); fail(e.idp, `System has no method named ${e.id}. Printing is System.out.println(…).`) }
    const type = asType(e.on)
    if (type !== null) {
      e.on.t = 'type'
      early(args)
      if (classes.has(type)) {
        const c = classes.get(type)!, ms = methodsIn(type, e.id)
        if (!ms.length) {
          if (c.kind === 'enum' && (e.id === 'values' || e.id === 'valueOf')) { if (e.id === 'valueOf') beyond(e.idp, 'valueOf on an enum'); e.to = { k: 'lib', key: `values ${type}`, params: [] }; if (args.length) fail(e.p, 'values takes nothing in its ( ).'); return `${type}[]` }
          return noMethod(type, e, true)
        }
        const m = choose(ms.map((x) => ({ params: x.params.map((p) => p.t), m: x })), args, e.p, e.id).m
        if (!m.static) fail(e.idp, `${e.id} belongs to an object of ${lastName(type)}. It’s called on a variable, not on the class’s name.`)
        return own(e, m, false, false)
      }
      if (type === 'Arrays' && e.id === 'asList') {
        if (args.some((a) => a.t === LAMBDA)) return beyond(e.p, 'asList with these')
        // An array of objects is the list itself, not one thing in it.
        if (args.length === 1 && args[0].t.endsWith('[]') && !isPrim(args[0].t.slice(0, -2))) { e.to = { k: 'lib', key: 'Arrays.asList of', params: [args[0].t] }; return `List<${args[0].t.slice(0, -2)}>` }
        const ts = [...new Set(args.map((a) => boxOf(a.t)))], el = want && isList(want) ? elementOf(want)! : ts[0]
        if (!args.length || ts.length > 1 || ts[0] !== el || ts[0].endsWith('[]') || ts[0] === 'void' || ts[0] === 'null') return beyond(e.p, 'asList with these')
        e.to = { k: 'lib', key: 'Arrays.asList', params: args.map(() => el) }
        return `List<${el}>`
      }
      if (type === 'Comparator') return comparator(e, want)
      if (wide && type === 'String' && e.id === 'join') {
        plain(args)
        const [glue, ...rest] = args
        if (!rest.length || glue.t !== 'String') return beyond(e.p, 'join with these')
        const whole = rest.length === 1 && (rest[0].t === 'String[]' || (elementOf(rest[0].t) === 'String' && !rest[0].t.endsWith('[]')))
        if (!whole && rest.some((x) => x.t !== 'String')) return beyond(e.p, 'join with these')
        e.to = { k: 'lib', key: whole ? 'String.join all' : 'String.join', params: args.map((x) => x.t) }
        return 'String'
      }
      if (type === 'Collections') return collections(e, want)
      if (type === 'Collection' && (e.id === 'reverseOrder' || sigs('Collections', 'static').some((s) => s.name === e.id))) return fail(e.on.p, `${e.id} is in Collections, with an s at the end.`, 'name')
      if (type in HOLDS && ['of', 'copyOf', 'entry', 'ofEntries'].includes(e.id)) return fail(e.idp, `${type}.${e.id} came to Java after version 8, which is what robot code uses. It isn’t counted. Try it another way.`, 'beyond')
      const all = sigs(type, 'static').filter((s) => s.name === e.id)
      if (!all.length) return noMethod(type, e, true)
      if (type === 'String' && e.id === 'format') return format(e, 'String.format')
      if (type === 'Arrays') return arrays(e, all)
      const s = choose(all, args, e.p, e.id)
      if (s.params[0] === '*' && args[0].t === 'null') beyond(e.p, 'null here')
      return lib(e, s)
    }
    const t = value(e.on)
    early(args, isMap(t) ? typesIn(t)[1] : t.endsWith('>') ? elementOf(t) ?? undefined : undefined)
    if (t === 'PrintStream') return print(e)
    if (t === 'void') fail(e.on.p, 'This method gives nothing back, so nothing can follow it with a dot.')
    if (isPrim(t)) fail(e.idp, `${cap(A(t))} is a plain value, so it has no methods.${e.id === 'equals' ? ' Compare it with ==.' : ''}`)
    if (t.endsWith('[]')) { if (e.id === 'length') fail(e.idp, 'An array’s length has no ( ) after it.'); if (e.id === 'equals' || e.id === 'toString') return lib(e, choose(sigs('Object', 'own').filter((s) => s.name === e.id), args, e.p, e.id)); if (wide && e.id === 'clone') { if (args.length) fail(e.p, 'clone takes nothing in its ( ).'); e.to = { k: 'lib', key: 'Arrays.clone', params: [] }; return t } if (['clone', 'hashCode', 'getClass'].includes(e.id)) beyond(e.idp, e.id); return fail(e.idp, `An array has no method named ${e.id}.`) }
    if (classes.has(t)) {
      // hardwareMap.get(DcMotor.class, "left") gives a DcMotor: its one type follows from what it's handed.
      if (t === 'HardwareMap' && e.id === 'get' && !cls.lib) {
        if (args.length === 1 && args[0].t === 'String') beyond(e.idp, 'get with only a name')
        if (args.length !== 2 || args[0].k !== 'class' || (args[1].t !== 'String' && args[1].t !== 'null')) fail(e.p, args.length === 2 && args[0].t === 'String' ? 'get takes the kind of device first, like DcMotor.class, then its name.' : 'get takes the kind of device, like DcMotor.class, and its name in quotes.')
        const of = (args[0] as Extract<Expr, { k: 'class' }>).of
        if (want && !sub(of, want)) fail(e.p, `This gets ${A(of)}, and it goes into ${A(want)}.`)
        e.to = target(methodsIn(t, 'find')[0], false)
        return of
      }
      if (t === 'HardwareMap' && e.id === 'getAll' && !cls.lib) {
        if (args.length !== 1 || args[0].k !== 'class') return fail(e.p, 'getAll takes only the kind of device, like LynxModule.class.')
        const of = `List<${args[0].of}>`
        if (want && !sub(of, want)) fail(e.p, `This gets ${A(of)}, and it goes into ${A(want)}.`)
        if (args[0].of !== 'LynxModule') beyond(e.idp, 'getAll with this kind of device')
        e.to = target(methodsIn(t, 'all')[0], false)
        return of
      }
      const ms = methodsIn(t, e.id)
      if (!ms.length) {
        const c = classes.get(t)!
        if (c.kind === 'enum' && !args.length && (e.id === 'name' || e.id === 'ordinal' || e.id === 'toString')) { e.to = { k: 'lib', key: `enum.${e.id}`, params: [] }; return e.id === 'ordinal' ? 'int' : 'String' }
        if (c.kind === 'enum' && !args.length && e.id === 'values') { e.to = { k: 'lib', key: `values ${t}`, params: [] }; return `${t}[]` }
        const os = sigs('Object', 'own').filter((s) => s.name === e.id)
        if (os.length) return lib(e, choose(os, args, e.p, e.id))
        // What an interface of Java's brings along with its one method.
        const face = [...classes.keys()].find((x) => headOf(x) in FACES && classes.get(x)!.lib && sub(t, x))
        if (face?.startsWith('Comparator<')) { const r = ruled(e, face); if (r) return r }
        if (face && FACES_MORE.has(e.id)) beyond(e.idp, e.id)
        return noMethod(t, e, false)
      }
      const m = choose(ms.map((x) => ({ params: x.params.map((p) => p.t), m: x })), args, e.p, e.id).m
      return own(e, m, !m.static, false)
    }
    const base = kindOf(t), [k, v] = isMap(t) || isPair(t) ? typesIn(t) : ['', ''], el = isMap(t) || isPair(t) ? '' : elementOf(t) ?? ''
    /** A type of the library's, with what this one holds put in. */
    const put = (p: string): string => { const x = p.replace(/\b[EKV]\b/g, (n) => (n === 'E' ? el : n === 'K' ? k : v)); return headOf(x) in FACES ? faceOf(headOf(x), typesIn(x)) : x }
    const all = sigs(base, 'own').filter((s) => s.name === e.id).map((s) => ({ ...s, params: base === t ? s.params : s.params.map(put), ret: base === t ? s.ret : put(s.ret) }))
    if (!all.length) {
      const os = sigs('Object', 'own').filter((s) => s.name === e.id)
      return os.length && t === 'Object' ? lib(e, choose(os, args, e.p, e.id)) : noMethod(t, e, false)
    }
    // Real ones that take more: what a call to one of those is told is that it's more than this reader knows.
    if (wide && REST[`${base}.${e.id}`] === args.length) beyond(e.p, `${e.id} with this many values`)
    const s = choose(all, args, e.p, e.id), nothing = args.findIndex((a, i) => s.params[i] === '*' && a.t === 'null')
    if (nothing >= 0) beyond(args[nothing].p, 'null here')
    return lib(e, s)
  }
  function lib(e: Extract<Expr, { k: 'call' }>, s: Sig): string { aim(e.args, s.params); e.to = { k: 'lib', key: s.key, params: s.params }; return s.ret }
  function own(e: Extract<Expr, { k: 'call' }>, m: Method, virtual: boolean, self: boolean): string {
    if (!canSee(m.vis, m.owner)) fail(e.idp, m.vis === 'private' ? `${m.name} is private to ${lastName(m.owner)}, so nothing outside that class can call it.` : `${m.name} can’t be called from here.`, 'private')
    if (!m.static && self && still) unstatic(m, e.p)
    if (!m.static && self && still) fail(e.p, `${m.name} belongs to an object, and static code has no object of its own.`)
    aim(e.args, m.params.map((p) => p.t))
    throwsOut(m.throws, e.p, m.name)
    e.to = target(m, virtual)
    return m.ret
  }
  function noMethod(t: string, e: Extract<Expr, { k: 'call' }>, onType: boolean): never {
    const c = classes.get(t), base = kindOf(t in HOLDS ? `${t}<` : t)
    const names = c ? allMethods(t) : [...new Set([...sigs(base, 'own'), ...sigs(base, 'static')].map((s) => s.name))]
    // A plain DcMotor can't hold a speed. That's a miss for someone who has met DcMotorEx, and news to anyone else.
    if (c?.name === 'DcMotor' && allMethods('DcMotorEx').includes(e.id)) fail(e.idp, `A DcMotor has no method named ${e.id}. That one is DcMotorEx’s own.${prog.names.has('DcMotorEx') ? '' : ' It isn’t counted.'}`, prog.names.has('DcMotorEx') ? 'error' : 'beyond')
    if (c ? c.lib && ROBOT_MORE.has(e.id) : isReal(base, e.id)) beyond(e.idp, e.id)
    if (c?.lib && headOf(t) in FACES && FACES_MORE.has(e.id)) beyond(e.idp, e.id)
    if (c && ['hashCode', 'getClass', 'compareTo', 'clone', 'wait', 'notify'].includes(e.id)) beyond(e.idp, e.id)
    if (isMap(t) && e.id === 'add') fail(e.idp, 'A map has no add( ). It’s put( ), with what to look it up by and what to keep.')
    if (isMap(t) && e.id === 'contains') fail(e.idp, 'A map has no contains( ). It has containsKey( ).')
    if (isSet(t) && e.id === 'get') fail(e.idp, 'A set has no places, so there’s no get( ). It has contains( ).')
    const n = nearest(e.id, names), what = onType ? lastName(t) : cap(A(t))
    if (n) fail(e.idp, `${what} has no method named ${e.id}. It has ${n}.`, 'name')
    if (c && !onType && fieldIn(t, e.id)) fail(e.idp, `${e.id} is a field of ${A(t)}, not a method, so it takes no ( ).`)
    if (e.id === 'length' && isList(t)) fail(e.idp, 'A list has no length( ). It has size( ).')
    if (e.id === 'size' && t === 'String') fail(e.idp, 'A String has no size( ). It has length( ).')
    // Real Java lets a class's own method be called on an object, and warns about it.
    if (!onType && names.includes(e.id)) beyond(e.idp, `${lastName(t)}.${e.id} called on an object`)
    if (names.includes(e.id)) fail(e.idp, `${e.id} is called on ${A(t)}, not on the name ${lastName(t)}.`)
    if (c?.lib && !cls.lib) fail(e.idp, `${what} has no method named ${e.id}.`)
    return fail(e.idp, `${what} has no method named ${e.id}.`)
  }
  function print(e: Extract<Expr, { k: 'call' }>): string {
    if (e.id === 'printf' || e.id === 'format') return format(e, 'printf')
    if (['equals', 'hashCode', 'toString', 'getClass', 'format', 'append', 'write', 'flush', 'close', 'checkError', 'notify', 'notifyAll', 'wait'].includes(e.id)) beyond(e.idp, `System.out.${e.id}`)
    if (e.id !== 'println' && e.id !== 'print') { const n = ['println', 'print'].find((x) => near(e.id, x)); return fail(e.idp, n ? `System.out has no ${e.id}. It has ${n}.` : `System.out has no method named ${e.id}.`, n ? 'name' : 'error') }
    plain(e.args)
    if (e.args.length > 1) fail(e.p, `${e.id} takes one value. To print several, join them with +.`)
    if (!e.args.length && e.id === 'print') fail(e.p, 'print needs something to print.')
    const t = e.args[0]?.t
    if (t === 'void') fail(e.args[0].p, 'This method gives nothing back, so there’s nothing to print.')
    if (t === 'null') fail(e.args[0].p, 'Java can’t tell which print is meant for null.')
    e.to = { k: 'lib', key: e.id, params: t ? [isPrim(t) || t === 'char[]' || t === 'String' ? t : 'Object'] : [] }
    return 'void'
  }
  /** String.format and printf: the first value says how to write the rest. */
  function format(e: Extract<Expr, { k: 'call' }>, key: string): string {
    const far = wide && e.args[0]?.t === 'Locale' ? ['Locale'] : [], [f, ...rest] = e.args.slice(far.length)
    plain(e.args)
    if (f?.t === 'null') return beyond(f.p, 'null here')
    if (!f || f.t !== 'String') return fail(e.p, `${e.id} needs its pattern first, in quotes.`)
    if (rest.length === 1 && rest[0].t === 'null') beyond(rest[0].p, 'null here')
    const v = rest.find((x) => x.t === 'void')
    if (v) fail(v.p, 'This method gives nothing back, so there’s nothing to show.')
    e.to = { k: 'lib', key, params: [...far, 'String', ...rest.map(() => 'Object')] }
    return key === 'printf' ? 'PrintStream' : 'String'
  }
  function arrays(e: Extract<Expr, { k: 'call' }>, all: Sig[]): string {
    const t = e.args[0]?.t ?? '', s = all[0]
    if (e.id === 'sort' && e.args.length === 2 && t.endsWith('[]')) {
      const el = t.slice(0, -2)
      if (isPrim(el)) return fail(e.p, `A rule of your own only works on objects, and this array holds ${el}. Java’s own order is the only one for those.`)
      ordered(e, el, e.args[1], 'Arrays.sort by')
      return 'void'
    }
    plain(e.args)
    if (e.args.length !== s.params.length) return beyond(e.p, `Arrays.${e.id} with this many values`)
    if (!t.endsWith('[]')) return fail(e.args[0].p, `Arrays.${e.id} needs an array, and this is ${A(t)}.`)
    if (e.id === 'sort' && !isPrim(t.slice(0, -2)) && !sortable(t.slice(0, -2))) return beyond(e.p, 'sorting these')
    if (e.id === 'deepToString' && isPrim(t.slice(0, -2))) return fail(e.args[0].p, `deepToString is for an array of arrays, and this holds ${t.slice(0, -2)}. Here it’s Arrays.toString.`)
    if (e.id === 'equals' && e.args[1].t !== t) return beyond(e.p, 'comparing these')
    if (e.id === 'copyOf') { if (!passes(e.args[1].t, 'int', false)) fail(e.args[1].p, `A size is a whole number, and this is ${A(e.args[1].t)}.`); e.to = { k: 'lib', key: 'Arrays.copyOf', params: [t, 'int'] }; return t }
    if (e.id === 'fill') { if (!passes(e.args[1].t, t.slice(0, -2), true)) fail(e.args[1].p, `The array holds ${say(t.slice(0, -2))}, and this is ${A(e.args[1].t)}.`) }
    e.to = { k: 'lib', key: `Arrays.${e.id}`, params: e.id === 'fill' ? [t, t.slice(0, -2)] : e.args.map(() => t) }
    return s.ret
  }

  function ctorFor(owner: string, args: Expr[], pos: number): Method | null {
    const c = classes.get(owner)!
    if (!c.ctors.length) { if (args.length) fail(pos, `${lastName(owner)} has no constructor that takes ${args.length === 1 ? 'a value' : 'values'}.`); return null }
    const m = choose(c.ctors.map((x) => ({ params: x.params.map((p) => p.t), m: x })), args, pos, lastName(owner)).m
    if (!canSee(m.vis, m.owner)) fail(pos, `${lastName(owner)}’s constructor is private, so nothing outside that class can use new on it.`, 'private')
    aim(args, m.params.map((p) => p.t))
    throwsOut(m.throws, pos, lastName(owner))
    return m
  }
  function make(e: Extract<Expr, { k: 'new' }>, want?: string): string {
    let t = real(e.of, e.p)
    const head = headOf(t), holds = !classes.has(t) && t !== head && head in HOLDS
    if (holds && head in STANDS) return fail(e.p, `${head} is an interface, so it can’t be made with new. ${STANDS[head]} can.`)
    if (t === `${head}<>`) t = holds && want && (head === headOf(want) || ABOVE[head].includes(headOf(want))) ? `${head}<${typesIn(want).join(',')}>` : HOLDS[head] === 2 ? `${head}<*,*>` : `${head}<*>`
    e.of = t
    early(e.args)
    if (holds && head === 'TreeMap' && typesIn(t)[0] !== '*' && typesIn(t)[0] !== 'String' && !UNBOX[typesIn(t)[0]] && classes.get(typesIn(t)[0])?.kind !== 'enum') beyond(e.p, `a TreeMap that looks things up by ${A(typesIn(t)[0])}`)
    if (holds && head !== 'ArrayList') {
      const [a] = e.args
      if (!a) return t
      const from = isMap(t) ? isMap(a.t) : elementOf(a.t) !== null && !a.t.endsWith('[]')
      if (e.args.length > 1 || !from) return beyond(e.p, `a new ${head} with this in its ( )`)
      if (typesIn(t)[0] === '*') return e.of = `${head}<${typesIn(a.t).join(',')}>`
      return typesIn(a.t)[0] === '*' || typesIn(a.t).every((x, i) => sub(x, typesIn(t)[i])) ? t : fail(a.p, `The new one is ${A(t)}, and this is ${A(a.t)}.`)
    }
    if (t.startsWith('ArrayList<')) {
      if (!e.args.length) return t
      const a = e.args[0]
      if (e.args.length > 1 || elementOf(a.t) === null || a.t.endsWith('[]')) return beyond(e.p, 'a new ArrayList with this in its ( )')
      if (t === 'ArrayList<*>') return e.of = `ArrayList<${elementOf(a.t)}>`
      return sub(elementOf(a.t)!, elementOf(t)!) || elementOf(a.t) === '*' ? t : fail(a.p, `The new list holds ${say(elementOf(t)!)}, and this one holds ${say(elementOf(a.t)!)}.`)
    }
    plain(classes.has(t) ? [] : e.args)
    if (t in EXCEPTIONS && e.args.length === 1 && isPrim(e.args[0].t) && t !== 'IndexOutOfBoundsException') fail(e.args[0].p, `The message is text, and this is ${A(e.args[0].t)}. Join it to some words with +.`)
    if (t in EXCEPTIONS) { if (e.args.length > 1 || (e.args[0] && e.args[0].t !== 'String')) beyond(e.p, 'this way to make an exception'); return t }
    if (wide && t === 'String' && e.args.length === 1 && e.args[0].t === 'char[]') return t
    if (t === 'String') { if (e.args.length !== 1 || e.args[0].t !== 'String') beyond(e.p, 'this way to make a String'); return t }
    if (UNBOX[t]) return beyond(e.p, `new ${t}`)
    if (t === 'Object') { if (e.args.length) fail(e.p, 'Object takes nothing in its ( ).'); return t }
    if (t === 'StringBuilder') { const [a] = e.args; if (e.args.length > 1 || (a && a.t !== 'String' && !passes(a.t, 'int', true))) beyond(e.p, 'a new StringBuilder with this in its ( )'); return t }
    if (t === 'Random') { const [a] = e.args; if (!a) return beyond(e.p, 'a Random with no seed'); if (e.args.length > 1 || !passes(a.t, 'long', true)) fail(a.p, `A Random starts from a whole number, and this is ${A(a.t)}.`); return t }
    const c = classes.get(t)
    if (!c) return beyond(e.p, `new ${t}`)
    if (c.kind === 'enum') fail(e.p, `${lastName(t)} is an enum, so its values already exist, like ${lastName(t)}.${c.consts[0] ?? 'NAME'}.`)
    if (c.kind === 'interface') fail(e.p, `${lastName(t)} is an interface, so it can’t be made with new.`)
    if (c.abstract) fail(e.p, `${lastName(t)} is abstract, so it can’t be made with new.`)
    if (c.outer && !c.static) { if (c.lib) beyond(e.p, lastName(t)); if (still || topOf(cls.name) !== topOf(t)) fail(e.p, `${lastName(t)} belongs to an object of ${lastName(c.outer)}. Making it static lets it stand alone.`) }
    const m = ctorFor(t, e.args, e.p)
    e.to = m ? target(m, false) : { k: 'lib', key: 'nothing', params: [] }
    return t
  }

  // ---------- statements ----------

  function stmt(s: Stmt): void {
    switch (s.k) {
      case 'empty': return
      case 'block': within(() => s.body.forEach(stmt)); return
      case 'expr': {
        if (s.x.k === 'call' && (s.x.id === 'this' || s.x.id === 'super') && !s.x.on) { value(s.x); return }
        value(s.x)
        return
      }
      case 'local': {
        const base = real(s.t, s.p)
        for (const v of s.vars) {
          const t = base + '[]'.repeat(v.dims)
          // The name is there from its own starting value on, though with nothing in it yet.
          const l = declare(v.name, t, v.p, { final: s.final, blank: v.init === null })
          v.v = l
          if (!v.init) continue
          value(v.init, t)
          fit(v.init, t, `${v.name} is`)
          if (s.final && v.init.c !== undefined && (isPrim(t) || t === 'String')) l.c = change(v.init.c, v.init.t, t)
        }
        return
      }
      case 'if': truth(s.q, 'if'); within(() => stmt(s.a)); if (s.b) within(() => stmt(s.b!)); return
      case 'while': truth(s.q, 'while'); inLoop(s.body); return
      case 'do': inLoop(s.body); truth(s.q, 'while'); return
      case 'for': within(() => { s.init.forEach(stmt); if (s.q) truth(s.q, 'The middle part of a for'); s.step.forEach((x) => value(x)); inLoop(s.body) }); return
      case 'each': {
        const over = value(s.over), t = real(s.t, s.p), el = elementOf(over)
        if (el === null) fail(s.over.p, `This kind of for goes through an array or a list, and this is ${A(over)}.${isMap(over) ? ' A map’s keys are in keySet( ).' : ''}`)
        if (!passes(el!, t, true)) fail(s.p, `What’s in it is ${A(el!)}, and ${s.name} is ${A(t)}.`)
        within(() => { s.v = declare(s.name, t, s.p, { final: s.final }); inLoop(s.body) })
        return
      }
      case 'switch': {
        const t = value(s.on), u = unboxed(t), c = classes.get(t), kind = c?.kind === 'enum' ? 'enum' : u === 'int' || u === 'char' || t === 'String' ? (u ?? t) : null
        if (!kind) fail(s.on.p, `A switch works on an int, a char, a String or an enum, and this is ${A(t)}.`)
        const seen = new Set<Const>()
        breaks++
        within(() => {
          for (const g of s.groups) {
            for (const l of g.labels) {
              if (!l) continue
              if (kind === 'enum') {
                if (l.k === 'field') fail(l.p, `Inside this switch it’s only ${l.id}, without the enum’s name.`)
                if (l.k === 'lit' && l.of === 'String') fail(l.p, `An enum’s names aren’t text, so they take no quotation marks${c!.consts.includes(String(l.v)) ? `: only ${String(l.v)}` : ''}.`)
                if (l.wrap) fail(l.p, 'An enum’s name stands alone after case, with no ( ).')
                if (l.k !== 'name' || !c!.consts.includes(l.id)) { const id = l.k === 'name' ? l.id : 'this', n = nearest(id, c!.consts); fail(l.p, `${lastName(t)} has no ${id}.${n ? ` It has ${n}.` : ''}`, n ? 'name' : 'error') }
                l.t = t
                l.c = (l as Extract<Expr, { k: 'name' }>).id
              } else {
                value(l)
                if (l.c === undefined) fail(l.p, 'What comes after case has to be known before the program runs.')
                if (!holds(l, t)) fail(l.p, `The switch is on ${A(t)}, and this case is ${A(l.t)}.`)
              }
              if (seen.has(l.c!)) fail(l.p, 'There are two cases for the same value.')
              seen.add(l.c!)
            }
            g.body.forEach(stmt)
          }
        })
        breaks--
        return
      }
      case 'break': if (!loops && !breaks) fail(s.p, 'break only goes inside a loop or a switch.'); return
      case 'continue': if (!loops) fail(s.p, 'continue only goes inside a loop.'); return
      case 'return': {
        const m = method
        if (!m) return
        if (!s.x) { if (m.ret !== 'void') fail(s.p, `${deep ? 'This lambda' : m.name} has to give back ${A(m.ret)}, and this return gives nothing.`); return }
        if (m.ret === 'void') { value(s.x); fail(s.x.p, m.name === cls.name || m.owner === m.name ? 'A constructor gives nothing back.' : deep ? 'This lambda stands for a method that gives nothing back, so it can’t give anything back.' : `${m.name} is void, so it can’t give anything back.`) }
        value(s.x, m.ret)
        fit(s.x, m.ret, `${m.name} gives back`)
        return
      }
      case 'throw': {
        const t = value(s.x)
        if (!sub(t, 'Exception')) fail(s.x.p, `Only an exception can be thrown, and this is ${A(t)}.`)
        // Thrown on from a catch, it can only be what the try could stop with.
        const v = s.x.k === 'name' && s.x.ref?.k === 'local' ? s.x.ref.v : null
        throwsOut(v?.caught ?? [t], s.p, 'This')
        return
      }
      case 'try': attempt(s); return
    }
  }
  function attempt(s: Extract<Stmt, { k: 'try' }>): void {
    const kinds = s.catches.map((c) => c.types.map((t) => { const n = real(t, c.p); return sub(n, 'Exception') ? n : fail(c.p, `catch takes a kind of error, and ${say(n)} isn’t one.`) }))
    kinds.forEach((ts, i) => ts.forEach((t, k) => {
      const wide = ts.find((u, j) => j !== k && sub(t, u))
      if (wide) fail(s.catches[i].p, `${t} is a kind of ${wide} already, so this catch can’t name both.`)
      if (kinds.slice(0, i).flat().some((u) => sub(t, u))) fail(s.catches[i].p, `A catch above already takes every ${t}, so this one could never run.`)
    }))
    const here = { types: kinds.flat(), got: new Set<string>() }
    tries.push(here)
    within(() => s.body.body.forEach(stmt))
    tries.pop()
    const got = [...here.got]
    s.catches.forEach((c, i) => {
      const ts = kinds[i], never = ts.find((t) => CHECKED.has(t) && t !== 'Exception' && !got.some((g) => sub(g, t) || sub(t, g)))
      if (never) fail(c.p, `Nothing in this try can stop with ${never}, so Java won’t have a catch for it.`)
      let t = ts[0]
      while (!ts.every((u) => sub(u, t))) t = EXCEPTIONS[t]
      within(() => {
        c.v = declare(c.name, t, c.p, { final: ts.length > 1 })
        c.v.caught = got.flatMap((g) => (ts.some((u) => sub(g, u)) ? [g] : ts.filter((u) => sub(u, g))))
        c.body.body.forEach(stmt)
      })
    })
    if (s.last) within(() => s.last!.body.forEach(stmt))
  }
  function inLoop(body: Stmt): void { loops++; within(() => stmt(body)); loops-- }

  // ---------- classes ----------

  const VIS = { private: 0, package: 1, protected: 2, public: 3 }
  function heads(c: Class): void {
    cls = c
    if (c.super) {
      const s = c.super
      c.super = real(s, c.p)
      const up = classes.get(c.super)
      if (!up) { if (c.super in EXCEPTIONS || c.super in LIB) { if (c.super === 'String' || UNBOX[c.super]) fail(c.p, `${c.super} is final, so nothing can extend it.`); beyond(c.p, `extending ${c.super}`) } }
      else {
        if (up.kind === 'interface') fail(c.p, `${lastName(c.super)} is an interface. A class implements it; it doesn’t extend it.`)
        if (up.kind === 'enum') fail(c.p, `${lastName(c.super)} is an enum, so nothing can extend it.`)
        if (up.final) fail(c.p, `${lastName(c.super)} is final, so nothing can extend it.`)
      }
    }
    c.ifaces = c.ifaces.map((f) => { const t = real(f, c.p); if (classes.get(t)?.kind !== 'interface') fail(c.p, `${say(t)} is a class. A class extends it; it doesn’t implement it.`); return t })
  }
  /** Whether a class is somewhere above itself. */
  function circles(c: Class): void {
    const seen = new Set<string>(), up = (n: string): void => { for (const s of supers(n)) { if (s === c.name) fail(c.p, `${lastName(c.name)} ends up extending itself.`); if (!seen.has(s)) { seen.add(s); up(s) } } }
    up(c.name)
  }
  function members(c: Class): void {
    cls = c
    for (const f of c.fields) f.t = real(f.t, f.p)
    // A class inside another belongs to an object of it, unless it's static, and has nothing static of its own.
    const around = c.outer ? classes.get(c.outer) : undefined
    if (wide && around?.outer && !around.static && c.static) fail(c.p, `${lastName(c.name)} is static, and ${lastName(around.name)} isn’t. Make ${lastName(around.name)} static too.`)
    if (wide && c.outer && !c.static) {
      const bad = [...c.methods, ...c.fields].find((x) => x.static && !('init' in x && x.final && x.init && isConst(x.init) && (isPrim(x.t) || x.t === 'String')))
      if (bad) fail(bad.p, `${bad.name} is static, and the class ${lastName(c.name)} isn’t. Write static class ${lastName(c.name)}.`)
    }
    for (const m of [...c.methods, ...c.ctors]) {
      m.ret = real(m.ret, m.p)
      for (const p of m.params) p.t = real(p.t, p.p)
      m.throws = m.throws.map((t) => (t in EXCEPTIONS ? t : real(t, m.p)))
    }
    for (const [list, what] of [[c.methods, 'methods'], [c.ctors, 'constructors']] as const) {
      list.forEach((m, i) => { if (list.slice(0, i).some((x) => x.name === m.name && sameParams(x, m))) fail(m.p, `There are two ${what} named ${m.name} that take the same things.`) })
    }
  }
  function family(c: Class): void {
    cls = c
    const above = [...new Set(supers(c.name))]
    for (const m of c.methods) {
      const up = above.flatMap((s) => methodsIn(s, m.name)).filter((x) => sameParams(x, m) && (x.vis !== 'private'))
      const obj = m.name === 'toString' && !m.params.length ? 'String' : m.name === 'equals' && m.params.length === 1 && m.params[0].t === 'Object' ? 'boolean' : m.name === 'hashCode' && !m.params.length ? 'int' : null
      if (m.override && !up.length && !obj) {
        const n = nearest(m.name, above.flatMap(allMethods)), same = above.flatMap(allMethods).includes(m.name)
        fail(m.p, `@Override says ${m.name} replaces a method from above, and ${same ? 'no version there takes the same things' : 'there’s none with that name'}.${n ? ` There is ${n}.` : ''}`, n ? 'name' : 'error')
      }
      if (obj && !m.static) { if (m.ret !== obj) fail(m.p, `Every class has a ${m.name} that gives back ${A(obj)}, so this one has to as well.`); if (m.vis !== 'public') fail(m.p, `${m.name} is public everywhere, so it has to be public here.`) }
      for (const x of up) {
        if (x.final) fail(m.p, `${m.name} is final in ${lastName(x.owner)}, so it can’t be replaced.`)
        if (x.static !== m.static) fail(m.p, `${m.name} is ${x.static ? '' : 'not '}static in ${lastName(x.owner)}, so it has to be the same here.`)
        if (x.ret !== m.ret && !(sub(m.ret, x.ret) && !isPrim(m.ret) && m.ret !== 'void')) fail(m.p, `${m.name} gives back ${x.ret === 'void' ? 'nothing' : A(x.ret)} in ${lastName(x.owner)}, so it has to here too.`)
        if (VIS[m.vis] < VIS[x.vis]) fail(m.p, `${m.name} is ${x.vis} in ${lastName(x.owner)}, so it has to be ${x.vis} here.`, 'private')
        for (const t of m.throws) if (CHECKED.has(t) && !x.throws.some((y) => sub(t, y))) fail(m.p, `${m.name} in ${lastName(x.owner)} doesn’t throw ${t}, so this one can’t.`)
      }
    }
    if (c.kind === 'class' && !c.abstract) {
      for (const n of new Set(allMethodsRaw(c.name))) for (const m of methodsIn(c.name, n)) {
        if (!m.abstract) continue
        // A body further up can answer for an interface's method.
        if (above.flatMap((s) => bodies(s, n)).some((x) => sameParams(x, m))) continue
        fail(c.p, `${lastName(c.name)} needs a ${n}(${m.params.map((p) => say(p.t)).join(', ')}), because ${lastName(m.owner)} asks for it.`)
      }
    }
  }
  const allMethodsRaw = (o: string): string[] => { const c = classes.get(o); return c ? [...c.methods.map((m) => m.name), ...supers(o).flatMap(allMethodsRaw)] : [] }
  const bodies = (o: string, id: string): Method[] => { const c = classes.get(o); return c ? [...c.methods.filter((m) => m.name === id && m.body), ...(c.super ? bodies(c.super, id) : [])] : [] }

  function body(m: Method, ctor: boolean): void {
    method = m; still = m.static; slots = 0; loops = 0; breaks = 0; initOf = null; scope = null; deep = 0; held = []; tries = []
    within(() => {
      for (const p of m.params) p.v = declare(p.name, p.t, p.p, { final: p.final })
      const first = m.body?.body[0], calls = first?.k === 'expr' && first.x.k === 'call' && !first.x.on && (first.x.id === 'super' || first.x.id === 'this')
      if (ctor && !calls && cls.super && classes.get(cls.super)?.ctors.length && !classes.get(cls.super)!.ctors.some((x) => !x.params.length)) fail(m.p, `${lastName(cls.super)} has no constructor that takes nothing, so this one has to start with super(…).`)
      if (m.body) within(() => m.body!.body.forEach(stmt))
    })
    m.slots = slots
    method = null
  }

  const mine = prog.classes
  for (const c of mine) heads(c)
  for (const c of mine) circles(c)
  for (const c of mine) members(c)
  for (const c of mine) family(c)
  for (const c of mine) for (const f of c.fields) settle(f)
  for (const c of mine) {
    cls = c
    const up = c.super ? classes.get(c.super) : undefined
    if (!c.ctors.length && up?.ctors.length && !up.ctors.some((x) => !x.params.length)) fail(c.p, `${lastName(up.name)} has no constructor that takes nothing, so ${lastName(c.name)} needs one that starts with super(…).`)
    // What an enum's names hand its constructor is worked out where there's no object yet.
    if (c.given && (c.ctors.length || c.given.some((g) => g.args.length))) for (const g of c.given) {
      method = null; still = true; slots = 0; loops = 0; breaks = 0; initOf = null; deep = 0; held = []; tries = []; scope = { names: new Map(), up: null }
      early(g.args)
      g.to = ctorFor(c.name, g.args, g.p)
      scope = null
    }
    for (const m of c.ctors) body(m, true)
    for (const m of c.methods) { cls = c; if (m.body) body(m, false) }
  }
  return { classes, order: [...robot, ...mine], locals }
}

/** The name, one nobody can type, of what's before a :: */
const ON = ' on'
/** Java's own methods with only one version, so that naming one is enough to say what it's about. */
const ALONE: ReadonlySet<string> = new Set(['String::length', 'String::isEmpty', 'String::trim', 'Integer::intValue', 'Double::doubleValue'])
type Ref = Extract<Expr, { k: 'ref' }>
/** What Collections has beside sorting, for whole programs: what each takes after the list. */
const WHOLE: Readonly<Record<string, readonly string[]>> = { swap: ['int', 'int'], shuffle: ['Random'], frequency: ['Object'] }
const REST: Readonly<Record<string, number>> = { 'String.split': 2, 'StringBuilder.append': 3, 'StringBuilder.insert': 4 }
/** Made of nothing but numbers, text and signs. */
const isConst = (e: Expr): boolean => e.k === 'lit' || (e.k === 'un' && isConst(e.x)) || (e.k === 'bin' && isConst(e.a) && isConst(e.b)) || (e.k === 'cast' && isConst(e.x)) || e.k === 'name' || e.k === 'field'
/** What to make with new where the name is only an interface. */
const STANDS = bare({ List: 'ArrayList', Collection: 'ArrayList', Set: 'HashSet', Map: 'HashMap' })
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
const ROBOT_TYPES: ReadonlySet<string> = new Set(['MotorNeutralMode', 'Item', 'Line', 'Resolution', 'LedEffect', 'RumbleEffect', 'DisplayFormat', 'Log', 'DeviceMapping', 'ZeroPowerBehavior'])

// ---------- what's known in advance ----------

const KNOWN: Readonly<Record<string, number>> = { 'Integer.MAX_VALUE': 2147483647, 'Integer.MIN_VALUE': -2147483648, 'Math.PI': Math.PI, 'Math.E': Math.E, 'Double.MAX_VALUE': Number.MAX_VALUE, 'Double.MIN_VALUE': Number.MIN_VALUE }

/** A value known in advance, as another type. */
export function change(v: Const, from: string, to: string): Const {
  const a = unboxed(from), b = unboxed(to)
  if (a === b || b === null || typeof v === 'string' || typeof v === 'boolean') return v
  return convert(v, b)
}
/** A number as another of Java's number types, the way a cast does it. */
export function convert(v: number | bigint, to: string): number | bigint {
  switch (to) {
    case 'double': return Number(v)
    case 'float': return Math.fround(Number(v))
    case 'long': {
      if (typeof v === 'bigint') return BigInt.asIntN(64, v)
      if (Number.isNaN(v)) return 0n
      return v >= 2 ** 63 ? 2n ** 63n - 1n : v <= -(2 ** 63) ? -(2n ** 63n) : BigInt(Math.trunc(v))
    }
    default: {
      let n: number
      if (typeof v === 'bigint') n = Number(BigInt.asIntN(32, v))
      else if (Number.isNaN(v)) n = 0
      else n = v >= 2147483647 ? 2147483647 : v <= -2147483648 ? -2147483648 : Math.trunc(v) | 0
      return to === 'char' ? n & 0xffff : n
    }
  }
}
/** Arithmetic on two numbers already of type `t`; null for a whole number divided by zero. */
export function arith(op: string, t: string, a: number | bigint, b: number | bigint): number | bigint | null {
  if (t === 'long') {
    const x = BigInt(a), y = BigInt(b)
    if ((op === '/' || op === '%') && y === 0n) return null
    return BigInt.asIntN(64, op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : op === '%' ? x % y : op === '&' ? x & y : op === '|' ? x | y : x ^ y)
  }
  const x = Number(a), y = Number(b)
  if (t === 'int') {
    if ((op === '/' || op === '%') && y === 0) return null
    switch (op) {
      case '+': return (x + y) | 0
      case '-': return (x - y) | 0
      case '*': return Math.imul(x, y)
      case '/': return (x / y) | 0
      case '%': return (x % y) | 0
      case '&': return x & y
      case '|': return x | y
      default: return x ^ y
    }
  }
  const r = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y
  return t === 'float' ? Math.fround(r) : r
}
export function shift(op: string, t: string, a: number | bigint, b: number | bigint): number | bigint {
  if (t === 'long') { const n = BigInt(b) & 63n, x = BigInt(a); return BigInt.asIntN(64, op === '<<' ? x << n : op === '>>' ? x >> n : BigInt.asUintN(64, x) >> n) }
  const n = Number(BigInt.asIntN(32, BigInt(b))) & 31, x = Number(a)
  return op === '<<' ? x << n : op === '>>' ? x >> n : (x >>> n) | 0
}
export function compare(op: string, a: number | bigint | boolean, b: number | bigint | boolean): boolean {
  // oxlint-disable-next-line eqeqeq
  return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : op === '>=' ? a >= b : op === '==' ? a == b : a != b
}
/** Set by run.ts, which knows how Java writes each number as text. */
let toText: (v: Const, t: string) => string = String
export const setText = (f: typeof toText): void => { toText = f }

/** What an expression works out to before the program runs, or undefined when that isn't known. */
function fold(e: Expr): Const | undefined {
  switch (e.k) {
    case 'lit': return e.v ?? undefined
    case 'un': {
      const c = e.x.c
      if (c === undefined || !isPrim(e.x.t)) return undefined
      if (e.op === '!') return !c
      if (e.op === '~') return e.t === 'long' ? ~(c as bigint) : ~(c as number)
      if (e.op === '+') return c
      return e.t === 'long' ? BigInt.asIntN(64, -(c as bigint)) : e.t === 'int' ? -(c as number) | 0 : -(c as number)
    }
    case 'cast': return e.x.c === undefined || (!isPrim(e.to) && e.to !== 'String') || (isPrim(e.to) && !isPrim(e.x.t)) ? undefined : change(e.x.c, e.x.t, e.to)
    case 'cond': return e.q.c === undefined || e.a.c === undefined || e.b.c === undefined || (!isPrim(e.t) && e.t !== 'String') ? undefined : e.q.c ? change(e.a.c, e.a.t, e.t) : change(e.b.c, e.b.t, e.t)
    case 'bin': {
      const { op, a, b } = e
      if (a.c === undefined || b.c === undefined) return undefined
      if (e.t === 'String') return (typeof a.c === 'string' ? a.c : toText(a.c, a.t)) + (typeof b.c === 'string' ? b.c : toText(b.c, b.t))
      if (op === '&&') return Boolean(a.c && b.c)
      if (op === '||') return Boolean(a.c || b.c)
      if (typeof a.c === 'string' || typeof b.c === 'string') return op === '==' ? a.c === b.c : op === '!=' ? a.c !== b.c : undefined
      if (typeof a.c === 'boolean' || typeof b.c === 'boolean') { const x = Boolean(a.c), y = Boolean(b.c); return op === '==' || op === '!=' ? (x === y) === (op === '==') : op === '&' ? x && y : op === '|' ? x || y : op === '^' ? x !== y : undefined }
      const t = both(unboxed(a.t)!, unboxed(b.t)!)
      if (/^(<|>|<=|>=|==|!=)$/.test(op)) return compare(op, convert(a.c, t), convert(b.c, t))
      if (/^(<<|>>|>>>)$/.test(op)) return shift(op, e.t, convert(a.c, e.t), b.c)
      return arith(op, t, convert(a.c, t), convert(b.c, t)) ?? undefined
    }
    default: return undefined
  }
}
