// What can be known of a whole program without running it, for two things a
// learner runs into: a loop that never ends because nothing in it changes what
// it asks about, and two chars that were added where text was meant. Each is
// said only where it's sure.

import type { Expr, Local, Method, Stmt } from './ast.ts'
import type { Typed } from './typed.ts'

type Any = Expr | Stmt
type Loop = Extract<Stmt, { k: 'while' | 'do' | 'for' }>

/** What's written straight inside something. */
function kids(x: Any): Any[] {
  switch (x.k) {
    case 'field': return [x.on]
    case 'index': return [x.on, x.i]
    case 'call': return [...(x.on ? [x.on] : []), ...x.args]
    case 'new': return x.args
    case 'array': return [...x.dims, ...(x.init ?? [])]
    case 'braces': return x.items
    case 'un': case 'step': case 'cast': case 'is': case 'throw': case 'expr': return [x.x]
    case 'bin': return [x.a, x.b]
    case 'set': return [x.to, x.x]
    case 'cond': return [x.q, x.a, x.b]
    case 'lambda': return [...(x.first ? [x.first.x] : []), x.body]
    case 'local': return x.vars.flatMap((v) => (v.init ? [v.init] : []))
    case 'if': return [x.q, x.a, ...(x.b ? [x.b] : [])]
    case 'while': case 'do': return [x.q, x.body]
    case 'for': return [...x.init, ...(x.q ? [x.q] : []), ...x.step, x.body]
    case 'each': return [x.over, x.body]
    case 'block': return x.body
    case 'switch': return [x.on, ...x.groups.flatMap((g) => g.body)]
    case 'return': return x.x ? [x.x] : []
    case 'try': return [x.body, ...x.catches.map((c) => c.body), ...(x.last ? [x.last] : [])]
    default: return []
  }
}
const every = (x: Any): Any[] => [x, ...kids(x).flatMap(every)]
const bodies = (t: Typed): Any[] => t.order.filter((c) => !c.lib).flatMap((c) => [...[...c.methods, ...c.ctors].flatMap((m) => (m.body ? [m.body] : [])), ...c.fields.flatMap((f) => (f.init ? [f.init] : []))])
/** The method's own lines print something. */
export const printing = (m: Method): boolean => m.body !== null && every(m.body).some((x) => x.k === 'call' && x.to?.k === 'lib' && /^print/.test(x.to.key))

/** A break that leaves this very loop. */
const leaves = (x: Any): boolean => x.k === 'break' || (!['while', 'do', 'for', 'each', 'switch', 'lambda'].includes(x.k) && kids(x).some(leaves))
/** What takes something out of a list or puts it in. */
const GROWS = /^(?:ArrayList|HashSet|Collection)\.(?:add|remove|clear|removeIf)/
/**
 * The variables a loop asks about, where nothing in it can change the answer and
 * nothing in it leaves; null where that isn't sure.
 */
function asks(loop: Loop, handed: ReadonlySet<Local>): Local[] | null {
  const { q } = loop
  if (!q || q.c !== undefined) return null
  const inside = [q, loop.body, ...(loop.k === 'for' ? loop.step : [])].flatMap(every)
  if (leaves(loop.body) || inside.some((x) => x.k === 'return' || x.k === 'throw')) return null
  const names: Local[] = [], lists: Local[] = []
  const calm = !inside.some((x) => (x.k === 'call' && (x.to?.k === 'own' || (x.to?.k === 'lib' && GROWS.test(x.to.key)))) || x.k === 'new')
  const still = (x: Expr): boolean => {
    if (x.c !== undefined) return true
    if (x.k === 'name' && x.ref?.k === 'local') { const { v } = x.ref; if (v.final || !/^(?:int|long|double|float|boolean|char|String)$/.test(v.t)) return v.final; names.push(v); return true }
    if (x.k === 'field' && x.ref?.k === 'length') return x.on.k === 'name' && x.on.ref?.k === 'local' && !changed(x.on.ref.v)
    if (x.k === 'call' && x.to?.k === 'lib') {
      if (/^String\.(?:length|isEmpty|equals|charAt|startsWith|contains)\(/.test(x.to.key)) return x.on !== null && [x.on, ...x.args].every(still)
      if (/^ArrayList\.(?:size|isEmpty)\(/.test(x.to.key) && x.on?.k === 'name' && x.on.ref?.k === 'local') { lists.push(x.on.ref.v); return calm && !changed(x.on.ref.v) }
      return false
    }
    return (x.k === 'un' || x.k === 'bin' || x.k === 'cond' || x.k === 'cast') && kids(x).every((y) => still(y as Expr))
  }
  const changed = (v: Local) => inside.some((x) => (x.k === 'set' && x.to.k === 'name' && x.to.ref?.k === 'local' && x.to.ref.v === v) || (x.k === 'step' && x.x.k === 'name' && x.x.ref?.k === 'local' && x.x.ref.v === v))
  if (!still(q) || names.some(changed)) return null
  const own = loop.k === 'for' ? loop.init.flatMap((s) => (s.k === 'local' ? s.vars.map((v) => v.v) : [])) : []
  const all = [...new Set(names.length ? names : lists)], first = all.filter((v) => own.includes(v))
  // What was handed in, and stands for how far to go, is less likely the one.
  const here = all.filter((v) => !handed.has(v))
  return first.length ? first : here.length ? here : all
}
/** The loop the program was in, at any of these places, that could never have ended by itself, and the variables it asks about. */
export function stuck(t: Typed, at: readonly number[]): { p: number; names: string[] } | null {
  const all = bodies(t).flatMap(every), handed = new Set(t.order.filter((c) => !c.lib).flatMap((c) => [...c.methods, ...c.ctors]).flatMap((m) => m.params.flatMap((q) => (q.v ? [q.v] : []))))
  for (const p of at) {
    const around = all.filter((x): x is Loop => (x.k === 'while' || x.k === 'do' || x.k === 'for') && every(x).some((y) => y.p === p)).reverse()
    for (const loop of around) { const names = asks(loop, handed); if (names && names.length > 0 && names.length < 3) return { p: loop.p, names: names.map((v) => v.name) } }
  }
  return null
}

/** The chars in quotes in a sum that comes to a number, like ':' + ' '. */
export function added(x: Expr): { text: string[]; two: boolean } | null {
  if (x.k !== 'bin' || x.op !== '+' || x.t !== 'int') return null
  const of = (y: Expr): string[] => (y.k === 'lit' && y.of === 'char' ? [String.fromCharCode(Number(y.v))] : y.k === 'bin' && y.op === '+' && y.t === 'int' ? [...of(y.a), ...of(y.b)] : [])
  const text = of(x)
  return text.length ? { text, two: x.a.t === 'char' && x.b.t === 'char' } : null
}
/** Every such sum that goes into text or gets printed. */
export function sums(t: Typed): { p: number; text: string[]; two: boolean }[] {
  return bodies(t).flatMap(every).flatMap((x): Expr[] =>
    x.k === 'bin' && x.op === '+' && x.t === 'String' ? [x.a, x.b] : x.k === 'set' && x.op === '+=' && x.to.t === 'String' ? [x.x] : x.k === 'call' && x.to?.k === 'lib' && /^print|^StringBuilder\.append/.test(x.to.key) ? x.args : [])
    .flatMap((x) => { const a = added(x); return a ? [{ p: x.p, ...a }] : [] })
}
