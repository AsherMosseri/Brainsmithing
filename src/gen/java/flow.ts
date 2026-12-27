// The rules about the way a program runs through its lines, as Java's compiler
// has them: a line that can never run, a method that can end with nothing given
// back, a variable read before it has a value, and a final one given two.

import type { Class, Expr, Field, Local, Method, Stmt } from './ast.ts'
import { JavaError } from './lex.ts'

/** The variables sure to have a value here, and the ones that may have; null where the program never gets to, so anything holds. */
type Set1 = { sure: ReadonlySet<number>; may: ReadonlySet<number> } | null
const meet = (a: Set1, b: Set1): Set1 => (a === null ? b : b === null ? a : { sure: new Set([...a.sure].filter((x) => b.sure.has(x))), may: new Set([...a.may, ...b.may]) })
const plus = (a: Set1, x: number): Set1 => (a === null ? null : { sure: new Set([...a.sure, x]), may: new Set([...a.may, x]) })

export function flow(classes: readonly Class[]): void {
  for (const c of classes) {
    const blanks = c.fields.filter((f) => f.final && !f.init)
    for (const f of blanks) if (f.static) throw new JavaError(f.p, `${f.name} is final, so it needs its value here.`)
    if (blanks.length && !c.ctors.length) throw new JavaError(blanks[0].p, `${blanks[0].name} is final, so it needs a value here or in a constructor.`)
    for (const m of c.ctors) one(m, c, blanks)
    for (const m of c.methods) if (m.body) one(m, c, [])
    // A lambda kept in a field has lines of its own.
    for (const f of c.fields) if (f.init) one({ name: f.name, params: [], ret: 'void', static: f.static, abstract: false, final: false, vis: 'private', override: false, throws: [], owner: c.name, p: f.p, body: { k: 'block', p: f.p, end: f.p, body: [{ k: 'expr', p: f.p, x: f.init }] } }, c, [])
  }
}

function one(m: Method, c: Class, blanks: readonly Field[]): void {
  const fail = (p: number, msg: string): never => { throw new JavaError(p, msg) }
  /** Fields a constructor has to fill get numbers past any variable's. */
  const idOf = (f: Field): number => { const i = blanks.indexOf(f); return i < 0 ? -1 : 100_000 + i }
  /** How many loops deep each variable was declared, and the finals given a value deeper than that: a loop that goes round again gives a second one. */
  const depth = new Map<number, number>()
  let loops = 0, inside: { id: number; name: string; p: number; v: Local | null }[] = []
  let outs: Set1[][] = [], agains: Set1[][] = []
  /** The tries this is inside, each with whatever got a value in it. */
  const tries: Set<number>[] = []
  /** Where lambdas use variables from outside them. */
  const held: { v: Local; p: number }[] = []
  let deep = 0

  // ---------- expressions ----------

  const cond = (e: Expr, s: Set1): [Set1, Set1] => {
    if (e.c === true) return [val(e, s, true), null]
    if (e.c === false) return [null, val(e, s, true)]
    if (e.k === 'un' && e.op === '!') { const [t, f] = cond(e.x, s); return [f, t] }
    if (e.k === 'bin' && e.op === '&&') { const [t, f] = cond(e.a, s), [u, g] = cond(e.b, t); return [u, meet(f, g)] }
    if (e.k === 'bin' && e.op === '||') { const [t, f] = cond(e.a, s), [u, g] = cond(e.b, f); return [meet(t, u), g] }
    if (e.k === 'cond' && e.t === 'boolean') { const [t, f] = cond(e.q, s), [a, b] = cond(e.a, t), [x, y] = cond(e.b, f); return [meet(a, x), meet(b, y)] }
    const o = val(e, s)
    return [o, o]
  }
  const gives = (e: Expr, s: Set1): Set1 => {
    const id = e.k === 'name' && e.ref?.k === 'local' ? e.ref.v.id : (e.k === 'name' || (e.k === 'field' && e.on.k === 'this')) && e.ref?.k === 'field' ? idOf(e.ref.f) : -1
    if (id < 0) return s
    const v = e.k === 'name' && e.ref?.k === 'local' ? e.ref.v : null, final = v ? v.final : true, name = e.k === 'name' || e.k === 'field' ? e.id : ''
    if (s?.may.has(id)) { if (final) fail(e.p, `${name} is final, and it may already have a value here.`); v!.moved = true }
    if (loops > (depth.get(id) ?? 0)) inside.push({ id, name, p: e.p, v: final ? null : v })
    for (const t of tries) t.add(id)
    return plus(s, id)
  }
  function val(e: Expr, s: Set1, known = false): Set1 {
    switch (e.k) {
      case 'lit': case 'this': case 'class': return s
      case 'name': {
        if (e.ref?.k === 'local' && s !== null && !s.sure.has(e.ref.v.id)) fail(e.p, `${e.id} may not have a value yet when this runs.`)
        if (e.ref?.k === 'field' && idOf(e.ref.f) >= 0 && s !== null && !s.sure.has(idOf(e.ref.f))) fail(e.p, `${e.id} may not have a value yet when this runs.`)
        return s
      }
      case 'field': return e.on.t === 'type' || (e.on.k === 'name' && e.on.id === 'System') ? s : val(e.on, s)
      case 'index': return val(e.i, val(e.on, s))
      case 'call': { let o = e.on && e.on.t !== 'type' && !(e.on.k === 'field' && e.on.t === 'PrintStream') ? val(e.on, s) : s; for (const a of e.args) o = val(a, o); return o }
      case 'new': { let o = s; for (const a of e.args) o = val(a, o); return o }
      case 'array': { let o = s; for (const a of [...e.dims, ...(e.init ?? [])]) o = val(a, o); return o }
      case 'braces': { let o = s; for (const a of e.items) o = val(a, o); return o }
      case 'un': if (e.op === '!' && !known) { const [t, f] = cond(e, s); return meet(t, f) } return val(e.x, s)
      case 'step': { const o = val(e.x, s); return e.x.k === 'name' && e.x.ref?.k === 'local' ? gives(e.x, o) : o }
      case 'bin': {
        if ((e.op === '&&' || e.op === '||') && !known) { const [t, f] = cond(e, s); return meet(t, f) }
        return val(e.b, val(e.a, s))
      }
      case 'cond': {
        const [t, f] = cond(e.q, s)
        return meet(val(e.a, t), val(e.b, f))
      }
      case 'cast': case 'is': return val(e.x, s)
      case 'lambda': {
        held.push(...e.held ?? [])
        if (e.first) { s = val(e.first.x, s); depth.set(e.first.v!.id, 0) }
        const inner = e.params.reduce((x, p) => { depth.set(p.v!.id, 0); return plus(x, p.v!.id) }, e.first ? plus(s, e.first.v!.id) : s), keep = { outs, agains, loops, inside }
        if (e.body.k !== 'block') { val(e.body, inner); return s }
        outs = []; agains = []; loops = 0; inside = []; deep++
        const end = block(e.body.body, inner)
        deep--
        ;({ outs, agains, loops, inside } = keep)
        if (end.on && e.fn!.ret !== 'void') fail(e.body.end, `This lambda has to give back ${article(e.fn!.ret)} every way through, and it can get to its last } without a return.`)
        return s
      }
      case 'ref': return s // Read as a lambda by now.
      case 'set': {
        if (e.op !== '=') { const o = val(e.x, val(e.to, s)); return e.to.k === 'name' && e.to.ref?.k === 'local' ? gives(e.to, o) : o }
        const before = e.to.k === 'index' ? val(e.to.i, val(e.to.on, s)) : e.to.k === 'field' && e.to.on.t !== 'type' ? val(e.to.on, s) : s
        return gives(e.to, val(e.x, before))
      }
    }
  }

  // ---------- statements ----------

  /** What holds after a statement, and whether the program can get past it. */
  type After = { s: Set1; on: boolean }
  function block(body: readonly Stmt[], s: Set1): After {
    let now: After = { s, on: true }
    for (const x of body) {
      if (!now.on) fail(x.p, 'The program can never get to this line.')
      now = stmt(x, now.s)
    }
    return now
  }
  /** A loop's body: what holds where it goes round again, and where it breaks out. */
  function round(body: Stmt, s: Set1, first: () => void = () => undefined): { again: Set1; goes: boolean; out: Set1[] } {
    outs.push([]); agains.push([]); loops++
    first()
    const a = stmt(body, s)
    loops--
    const more = agains.pop()!, out = outs.pop()!
    let again: Set1 = a.on ? a.s : null
    for (const m of more) again = meet(again, m)
    return { again, goes: a.on || more.length > 0, out }
  }
  /** Where a loop goes round again, a final variable from outside it can't have been given its value in it. */
  function again(s: Set1): void {
    for (const f of inside) if (loops >= (depth.get(f.id) ?? 0) && s?.may.has(f.id)) { if (f.v) f.v.moved = true; else fail(f.p, `${f.name} is final, and a loop could give it a value more than once.`) }
    inside = inside.filter((f) => loops > (depth.get(f.id) ?? 0))
  }
  function stmt(x: Stmt, s: Set1): After {
    switch (x.k) {
      case 'empty': return { s, on: true }
      case 'block': return block(x.body, s)
      case 'expr': return { s: val(x.x, s), on: true }
      case 'local': {
        for (const v of x.vars) {
          depth.set(v.v!.id, loops)
          if (v.init) { s = plus(val(v.init, s), v.v!.id) }
        }
        return { s, on: true }
      }
      case 'if': {
        // Java lets an if hold a line that never runs, so a constant can switch code off.
        const [t, f] = cond(x.q, s), a = stmt(x.a, t)
        if (!x.b) return { s: meet(a.on ? a.s : null, f), on: true }
        const b = stmt(x.b, f)
        return { s: meet(a.on ? a.s : null, b.on ? b.s : null), on: a.on || b.on }
      }
      case 'while': {
        const [t, f] = cond(x.q, s)
        if (x.q.c === false) fail(x.body.p, 'The program can never get to this line.')
        const r = round(x.body, t)
        again(r.again)
        return { s: r.out.reduce(meet, f), on: x.q.c !== true || r.out.length > 0 }
      }
      case 'do': {
        const r = round(x.body, s), [t, f] = cond(x.q, r.again)
        again(t)
        return { s: r.out.reduce(meet, f), on: (r.goes && x.q.c !== true) || r.out.length > 0 }
      }
      case 'for': {
        for (const i of x.init) s = stmt(i, s).s
        const [t, f] = x.q ? cond(x.q, s) : [s, null]
        if (x.q?.c === false) fail(x.body.p, 'The program can never get to this line.')
        const r = round(x.body, t)
        let round2 = r.again
        loops++
        for (const e of x.step) round2 = val(e, round2)
        loops--
        again(round2)
        return { s: r.out.reduce(meet, f), on: (x.q !== null && x.q.c !== true) || r.out.length > 0 }
      }
      case 'each': {
        const o = val(x.over, s)
        const r = round(x.body, plus(o, x.v!.id), () => { depth.set(x.v!.id, loops) })
        again(r.again)
        return { s: r.out.reduce(meet, o), on: true }
      }
      case 'switch': {
        const o = val(x.on, s)
        outs.push([])
        let last: After = { s: null, on: false }, fallback = false
        for (const g of x.groups) {
          if (g.labels.includes(null)) fallback = true
          last = block(g.body, last.on ? meet(last.s, o) : o)
        }
        const out = outs.pop()!
        let after: Set1 = last.on ? last.s : null
        for (const b of out) after = meet(after, b)
        if (!fallback || !x.groups.length) after = meet(after, o)
        return { s: after, on: last.on || out.length > 0 || !fallback || !x.groups.length }
      }
      case 'break': outs.at(-1)!.push(s); return { s: null, on: false }
      case 'continue': agains.at(-1)!.push(s); return { s: null, on: false }
      case 'return': { const o = x.x ? val(x.x, s) : s; if (blanks.length && !deep) full(o, x.p); return { s: null, on: false } }
      case 'throw': val(x.x, s); return { s: null, on: false }
      case 'try': {
        const got = new Set<number>()
        tries.push(got)
        const a = block(x.body.body, s)
        tries.pop()
        // It can stop anywhere in there, so a catch is only sure of what came before.
        const from: Set1 = s && { sure: s.sure, may: new Set([...s.may, ...got]) }
        const ends = [a, ...x.catches.map((c) => { depth.set(c.v!.id, loops); return block(c.body.body, plus(from, c.v!.id)) })]
        let after: Set1 = null
        for (const e of ends) if (e.on) after = meet(after, e.s)
        const on = ends.some((e) => e.on)
        if (!x.last) return { s: after, on }
        const last = block(x.last.body, from && after ? { sure: from.sure, may: new Set([...from.may, ...after.may]) } : from)
        return { s: after && last.s ? { sure: new Set([...after.sure, ...last.s.sure]), may: new Set([...after.may, ...last.s.may]) } : after, on: on && last.on }
      }
    }
  }
  const full = (s: Set1, p: number): void => { if (s !== null) for (const f of blanks) if (!s.sure.has(idOf(f))) fail(p, `${f.name} is final, so every constructor has to give it a value.`) }

  const given = new Set<number>(m.params.map((p) => p.v!.id)), start: Set1 = { sure: given, may: given }
  for (const p of m.params) depth.set(p.v!.id, 0)
  const first = m.body!.body[0]
  if (blanks.length && first?.k === 'expr' && first.x.k === 'call' && first.x.id === 'this' && !first.x.on) blanks = []
  const end = block(m.body!.body, start), stuck = held.find((x) => x.v.moved)
  if (stuck) fail(stuck.p, `A lambda can only use a variable from around it that never changes, and ${stuck.v.name} is given a new value somewhere.`)
  if (!end.on) return
  if (m.ret !== 'void') fail(m.body!.end, `${m.name} has to give back ${article(m.ret)} every way through, and it can get to its last } without a return.`)
  if (blanks.length) full(end.s, m.p)
  void c
}
const article = (t: string): string => (/^[aeiou]/i.test(t) ? `an ${t}` : `a ${t}`)
