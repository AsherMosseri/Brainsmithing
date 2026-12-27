// Tokens into a program, for the part of Java the lessons use. It stops at the
// first thing Java wouldn't accept, and says it in plain words: what a learner
// sees after leaving out a semicolon comes from here.

import type { Class, Expr, Field, Method, Program, Stmt, Vis } from './ast.ts'
import { JavaError, KEYWORDS, lex, near, type Tok } from './lex.ts'
import { ELSEWHERE, EXCEPTIONS, FACES, packageOf, WIDE } from './lib.ts'

export const PRIMITIVES: ReadonlySet<string> = new Set(['int', 'double', 'boolean', 'char', 'long', 'float'])
const SMALL = new Set(['byte', 'short'])
const MODS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract'])
const NOTES = ['Override', 'TeleOp', 'Autonomous', 'Disabled']
const LEVELS: string[][] = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>=', 'instanceof'], ['<<', '>>', '>>>'], ['+', '-'], ['*', '/', '%']]
const SETS = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>='])
const later = (what: string) => `This page’s Java reader doesn’t know ${what} yet. It may be fine in real Java, so it isn’t counted. Try it another way.`

/** The name of a class as it's written inside its own: "State" for "Arm.State". */
export const lastName = (name: string): string => name.slice(name.lastIndexOf('.') + 1)

/** Java's own classes by their whole names, java.util.List, read as the last part alone: they need no import that way. */
function shortened(toks: readonly Tok[]): Tok[] {
  const out: Tok[] = []
  let importing = false
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]
    if (t.k === 'kw' && (t.v === 'import' || t.v === 'package')) importing = true
    if (t.v === ';') importing = false
    if (!importing && t.k === 'id' && t.v === 'java' && toks[i - 1]?.v !== '.') {
      const pack: string[] = []
      let j = i
      while (toks[j].k === 'id' && /^[a-z]/.test(toks[j].v) && toks[j + 1]?.v === '.') { pack.push(toks[j].v); j += 2 }
      const last = toks[j], from = pack.join('.')
      if (pack.length && last.k === 'id' && /^[A-Z]/.test(last.v)) {
        const has = packageOf(last.v) ?? (last.v in WIDE || last.v in EXCEPTIONS || last.v in FACES ? 'java.lang' : null)
        if (has !== from) throw new JavaError(t.pos, later(ELSEWHERE.has(last.v) ? last.v : `${from}.${last.v}`), 'beyond')
        i = j
      }
    }
    out.push(toks[i])
  }
  return out
}

interface Mods { vis: Vis; has: Set<string>; notes: string[]; p: number }

export function parse(src: string, lib = false, wide = false): Program {
  const toks = wide ? shortened(lex(src)) : lex(src)
  let i = 0, switches = 0, inCase = false
  const classes: Class[] = []

  const at = (n = 0): Tok => toks[Math.min(i + n, toks.length - 1)]
  const is = (v: string, n = 0) => { const t = at(n); return (t.k === 'op' || t.k === 'kw') && t.v === v }
  const fail = (msg: string, fault?: JavaError['fault'], pos = at().pos): never => { throw new JavaError(pos, msg, fault) }
  const eat = (v: string): boolean => { if (!is(v)) return false; i++; return true }
  const seen = (t: Tok) => (t.k === 'end' ? 'the end' : t.k === 'str' ? `"${t.v}"` : src.slice(t.pos, t.end))
  /** The end of the token before this one: where something left out would have gone. */
  const before = () => (i > 0 ? toks[i - 1].end - 1 : 0)
  const need = (v: string, where: string): void => {
    if (eat(v)) return
    if (v === ')' || v === ']' || v === '}') fail(`There’s no ${v} ${where}.`, 'pair', before())
    if (v === '(' || v === '{') fail(`There’s no ${v} ${where}.`, 'pair', before())
    fail(`Java expected ${v} ${where}, and found ${seen(at())}.`)
  }
  /** Two tokens on one line. */
  const together = (a: Tok, b: Tok) => !src.slice(a.end, b.pos).includes('\n')
  /** Something on the same line that can't be where it is, named; nothing said where the line has simply ended. */
  const unexpected = (): void => {
    const t = at(), last = toks[i - 1]
    if (!last || t.k === 'end' || t.v === '}' && t.k === 'op' || t.v === 'else' || !together(last, t)) return
    const pair = `${seen(last)} ${seen(t)}`
    if (is('==')) fail('Java didn’t expect == here. It asks whether two are equal. To store a value, use one =.', 'semi')
    if ((last.k === 'num' && (is('(') || t.k === 'id')) || (last.v === ')' && last.k === 'op' && is('('))) fail(`Java can’t read ${pair}. Multiplying needs its *.`, 'semi')
    fail(`Java didn’t expect ${seen(t)} here. Something is missing just before it, or it doesn’t belong.`, 'semi')
  }
  const semi = (): void => {
    if (eat(';')) return
    const t = at(), last = toks[i - 1]
    // "If (x > 3) {" reads as a call of something named If.
    if (is('{') && last?.v === ')') {
      let depth = 0, j = i - 1
      for (; j >= 0; j--) { if (toks[j].v === ')') depth++; else if (toks[j].v === '(' && --depth === 0) break }
      const name = toks[j - 1]
      if (name?.k === 'id' && KEYWORDS.has(name.v.toLowerCase())) fail(`Java writes ${name.v.toLowerCase()} in small letters.`, 'name', name.pos)
      if (name?.k === 'id' && /^(els?e?if|elif)$/i.test(name.v)) fail('In Java it’s two words: else if.', 'name', name.pos)
    }
    if (last && (last.v === ')' || last.k !== 'op' || [']', '++', '--'].includes(last.v)) && [')', ']'].includes(t.v)) fail(`There’s a ${t.v} with nothing to close.`, 'pair')
    unexpected()
    fail('There’s no semicolon at the end.', 'semi', before())
  }
  const ident = (what: string): string => {
    const t = at()
    if (t.k === 'id') { i++; return t.v }
    if (t.k === 'kw' && MODS.has(t.v)) fail(`${t.v} goes before the type, not after it.`)
    if (t.k === 'kw') fail(`${t.v} is one of Java’s own words, so it can’t be ${what}.`)
    if (t.k === 'num') fail(`Java expected ${what}, and found the number ${seen(t)}.`)
    return fail(`Java expected ${what}, and found ${seen(t)}.`)
  }

  // ---------- types ----------

  /** Where a type ends if one starts here, else -1. Changes nothing. */
  function typeEnd(j: number): number {
    const t = toks[j]
    if (!t) return -1
    if (t.k === 'kw' && (PRIMITIVES.has(t.v) || SMALL.has(t.v))) j++
    else if (t.k === 'id') {
      j++
      while (toks[j]?.v === '.' && toks[j + 1]?.k === 'id') j += 2
      if (toks[j]?.v === '<' && toks[j].k === 'op') {
        j++
        if (toks[j]?.v === '>') j++
        else {
          for (;;) {
            j = typeEnd(j)
            if (j < 0) return -1
            if (toks[j]?.v === ',') { j++; continue }
            if (toks[j]?.v === '>') { j++; break }
            return -1
          }
        }
      }
    } else return -1
    while (toks[j]?.v === '[' && toks[j + 1]?.v === ']') j += 2
    return j
  }
  function type(what = 'a type'): string {
    const t = at()
    let out: string
    if (t.k === 'kw' && PRIMITIVES.has(t.v)) { i++; out = t.v }
    else if (t.k === 'kw' && SMALL.has(t.v)) return fail(later(`the type ${t.v}`), 'beyond')
    else if (t.k === 'id') {
      out = ident(what)
      while (is('.') && at(1).k === 'id') { i++; out += `.${ident(what)}` }
      if (is('<')) {
        i++
        if (eat('>')) out += '<>'
        else {
          if (is('?')) fail(later('? between < and >'), 'beyond')
          const args = [type()]
          while (eat(',')) args.push(type())
          need('>', 'after the type')
          out += `<${args.join(',')}>`
        }
      }
    } else return fail(`Java expected ${what}, and found ${seen(t)}.`)
    while (is('[') && is(']', 1)) { i += 2; out += '[]' }
    return out
  }

  // ---------- classes ----------

  function mods(): Mods {
    const p = at().pos, has = new Set<string>(), notes: string[] = []
    let vis: Vis = 'package'
    for (;;) {
      if (is('@') && !is('interface', 1)) {
        i++
        const q = at().pos, note = ident('a name after @')
        if (!NOTES.includes(note)) {
          const n = NOTES.find((x) => x.toLowerCase() === note.toLowerCase())
          fail(n ? `Java writes it @${n}, with its capitals.` : later(`@${note}`), n ? 'name' : 'beyond', q)
        }
        if (notes.includes(note)) fail(`@${note} is there twice.`, 'error', q)
        notes.push(note)
        if (eat('(')) {
          if (note === 'Override' || note === 'Disabled') { if (!eat(')')) fail(`@${note} takes nothing in ( ).`); continue }
          const has: string[] = []
          while (!eat(')')) {
            const r = at().pos, key = ident('a name like name')
            if (!(note === 'TeleOp' ? ['name', 'group'] : ['name', 'group', 'preselectTeleOp']).includes(key)) fail(`@${note} has no ${key}. It has name and group.`, near(key, 'name') || near(key, 'group') ? 'name' : 'error', r)
            if (has.includes(key)) fail(`${key} is there twice.`, 'error', r)
            has.push(key)
            need('=', `after ${key}`)
            if (at().k !== 'str') fail(`${key} needs text in double quotes.`)
            i++
            while (eat('+')) { if (at().k !== 'str') fail(`${key} needs text in double quotes.`); i++ }
            if (!eat(',') && !is(')')) fail(`There’s no ) to close @${note}(.`, 'pair', before())
          }
        }
        continue
      }
      const t = at()
      if (t.k === 'kw' && ['synchronized', 'volatile', 'transient', 'native', 'strictfp'].includes(t.v)) fail(later(t.v), 'beyond')
      if (t.k === 'kw' && t.v === 'default' && !is(':', 1)) fail(later('default methods'), 'beyond')
      if (t.k !== 'kw' || !MODS.has(t.v)) return { vis, has, notes, p }
      if (has.has(t.v)) fail(`${t.v} is there twice.`)
      if (t.v === 'public' || t.v === 'private' || t.v === 'protected') {
        if (vis !== 'package') fail(`${vis} and ${t.v} can’t go together.`)
        vis = t.v
      }
      has.add(t.v)
      i++
    }
  }

  function classDecl(m: Mods, outer: string | null): void {
    const kind = at().v as Class['kind'], p = at().pos
    if (m.notes.includes('Override')) fail('@Override goes before a method.', 'error', m.p)
    i++
    const simple = ident(kind === 'enum' ? 'the enum’s name' : `the ${kind}’s name`), name = outer ? `${outer}.${simple}` : simple
    if (is('<')) fail(later('classes with type parameters'), 'beyond')
    const c: Class = {
      kind, name, super: null, ifaces: [], abstract: kind === 'interface' || m.has.has('abstract'), final: m.has.has('final'), vis: m.vis,
      static: m.has.has('static') || kind !== 'class' || outer === null, fields: [], methods: [], ctors: [], consts: [], outer, lib, p,
    }
    if (c.final && c.abstract && kind === 'class') fail('A class can’t be both abstract and final.', 'error', p)
    if (eat('extends')) {
      if (kind === 'interface') { c.ifaces.push(type()); while (eat(',')) c.ifaces.push(type()) } else { c.super = type(); if (is(',')) fail('A class can extend only one class.') }
    }
    if (eat('implements')) {
      if (kind === 'interface') fail('An interface extends another; it doesn’t implement one.')
      c.ifaces.push(type())
      while (eat(',')) c.ifaces.push(type())
    }
    if (is('extends')) fail('extends goes before implements.')
    if (classes.some((x) => x.name === name)) fail(`There are two of ${simple}.`, 'error', p)
    classes.push(c)
    need('{', `after ${kind} ${simple}`)
    if (kind === 'enum') {
      while (at().k === 'id' || is('@')) {
        const q = at().pos, id = ident('a constant’s name')
        if ((is('(') && !wide) || is('{')) fail(later('enum constants that hold more than a name'), 'beyond')
        if (c.consts.includes(id)) fail(`There are two of ${id} in ${simple}.`, 'error', q)
        const given = is('(') ? args() : []
        if (is('{')) fail(later('enum constants that hold more than a name'), 'beyond')
        c.consts.push(id)
        if (wide) (c.given ??= []).push({ args: given, p: q })
        if (!eat(',')) break
      }
      if (!is('}') && !eat(';')) {
        if (at().k === 'id') fail('There’s no comma between two of the enum’s names.', 'error', before())
        fail(`Java expected , or } in the enum, and found ${seen(at())}.`)
      }
    }
    while (!eat('}')) {
      if (at().k === 'end') fail(`There’s no } to close ${simple}.`, 'pair', before())
      if (eat(';')) continue
      member(c)
    }
  }

  function member(c: Class): void {
    const m = mods()
    if (is('class') || is('interface') || is('enum')) { classDecl(m, c.name); return }
    if (is('{')) fail(m.has.has('static') ? later('static blocks') : later('a block straight inside a class'), 'beyond')
    if (is('<')) fail(later('methods with type parameters'), 'beyond')
    const p = at().pos
    // A constructor: the class's own name, straight before a bracket.
    if (at().k === 'id' && is('(', 1)) {
      const name = at().v, own = lastName(c.name)
      if (name !== own) {
        const slip = name.toLowerCase() === own.toLowerCase()
        fail(slip ? `A constructor has its class’s name exactly: ${own}.` : `The method ${name} doesn’t say what it returns. A type or void goes before its name.`, slip ? 'name' : 'error')
      }
      if (c.kind === 'interface') fail('An interface has no constructor.')
      i++
      if (m.notes.includes('Override')) fail('@Override goes before a method, not a constructor.', 'error', m.p)
      for (const bad of ['static', 'final', 'abstract']) if (m.has.has(bad)) fail(`A constructor can’t be ${bad}.`, 'error', p)
      const params = parameters(), throws = throwing()
      if (!is('{')) fail('A constructor needs a body in { }.', 'pair', before())
      c.ctors.push({ name, params, ret: 'void', static: false, abstract: false, final: false, vis: c.kind === 'enum' ? 'private' : m.vis, override: false, throws, owner: c.name, body: block(), p })
      return
    }
    const isVoid = is('void')
    if (!isVoid && typeEnd(i) < 0) {
      const t = at()
      if (t.k === 'kw' && ['if', 'for', 'while', 'return', 'switch', 'do', 'break'].includes(t.v)) fail(`${t.v} has to be inside a method.`)
      fail(`Java expected a field or a method here, and found ${seen(t)}.`)
    }
    const t = isVoid ? (i++, 'void') : type()
    if (at().k !== 'id') {
      if (is('=') || is(';') || is('.') || is('(') || is('++')) fail('A line like this has to be inside a method.', 'error', p)
    }
    const name = ident('a name')
    if (is('(')) {
      const params = parameters(), throws = throwing(), inFace = c.kind === 'interface'
      const abstract = m.has.has('abstract') || (inFace && !m.has.has('static'))
      const vis: Vis = inFace ? 'public' : m.vis
      if (inFace && (m.vis === 'private' || m.vis === 'protected')) fail('What an interface promises is always public.', 'error', p)
      if (inFace && m.has.has('final')) fail('A method of an interface can’t be final.', 'error', p)
      let body: Method['body'] = null
      if (is('{')) {
        if (abstract) fail(inFace ? `An interface only names its methods: ${name} ends with a semicolon, with no body.` : `${name} is abstract, so it ends with a semicolon and has no body.`)
        body = block()
      } else if (abstract) semi()
      else if (is(';')) fail(`${name} has no body. A method that isn’t abstract needs one, in { }.`)
      else fail(`There’s no { after ${name}( ).`, 'pair', before())
      if (abstract && !inFace) {
        if (!c.abstract) fail(`${name} is abstract, so ${lastName(c.name)} has to be abstract too.`, 'error', p)
        for (const bad of ['private', 'static', 'final']) if (m.has.has(bad)) fail(`An abstract method can’t be ${bad}.`, 'error', p)
      }
      c.methods.push({ name, params, ret: t, static: m.has.has('static'), abstract, final: m.has.has('final'), vis, override: m.notes.includes('Override'), throws, owner: c.name, body, p })
      return
    }
    if (m.notes.includes('Override')) fail('@Override goes before a method.', 'error', m.p)
    if (isVoid) fail('void is only for methods. A field needs a type like int.', 'error', p)
    if (m.has.has('abstract')) fail('A field can’t be abstract.', 'error', p)
    let first = true, id = name
    for (;;) {
      if (!first) id = ident('a name')
      const q = first ? p : at().pos
      first = false
      let ft = t
      while (is('[') && is(']', 1)) { i += 2; ft += '[]' }
      const init = eat('=') ? initial() : null, face = c.kind === 'interface'
      if (face && !init) fail(`${id} is in an interface, so it needs its value here.`, 'error', q)
      if (c.fields.some((f) => f.name === id)) fail(`There are two fields named ${id}.`, 'error', q)
      const f: Field = { name: id, t: ft, static: m.has.has('static') || face, final: m.has.has('final') || face, vis: face ? 'public' : m.vis, owner: c.name, init, p: q, key: `${c.name}.${id}` }
      c.fields.push(f)
      if (!eat(',')) break
    }
    semi()
  }

  function parameters(): Method['params'] {
    need('(', 'here')
    const out: Method['params'] = []
    if (eat(')')) return out
    for (;;) {
      const final = eat('final'), p = at().pos
      if (typeEnd(i) < 0) fail(`Each parameter needs a type and a name. Java found ${seen(at())}.`)
      const only = at().k === 'id' && (is(',', 1) || is(')', 1)) ? at().v : null
      if (only) fail(`The parameter ${only} needs a type before its name.`)
      let t = type()
      if (is('...')) fail(later('parameters with ...'), 'beyond')
      const name = ident('the parameter’s name')
      while (is('[') && is(']', 1)) { i += 2; t += '[]' }
      out.push({ name, t, final, p })
      if (eat(',')) continue
      if (is(';')) fail('Parameters are kept apart by commas.')
      need(')', 'after the parameters')
      return out
    }
  }
  function throwing(): string[] {
    if (!eat('throws')) return []
    const out = [type()]
    while (eat(',')) out.push(type())
    return out
  }

  // ---------- statements ----------

  function block(): Extract<Stmt, { k: 'block' }> {
    const p = at().pos
    need('{', 'here')
    const body: Stmt[] = []
    while (!is('}')) {
      if (at().k === 'end') fail('A { opens and never closes.', 'pair', before())
      body.push(stmt(false))
    }
    const end = at().pos
    i++
    return { k: 'block', p, body, end }
  }

  const initial = (): Expr => (is('{') ? braces() : expr())
  function braces(): Expr {
    const p = at().pos, items: Expr[] = []
    need('{', 'here')
    while (!eat('}')) {
      items.push(initial())
      if (!eat(',') && !is('}')) { if (at().k === 'end' || is(';')) fail('A { opens and never closes.', 'pair', before()); fail('Values in { } are kept apart by commas.') }
    }
    return { k: 'braces', p, t: '', items }
  }

  /** A declaration starts here: a type, then a name. */
  const declares = (): boolean => { const j = typeEnd(i); return j > 0 && toks[j]?.k === 'id' }
  function locals(p: number, final: boolean, endless: boolean): Stmt {
    if (at().v === 'var' && at(1).k === 'id') fail('var came to Java after version 8, which is what robot code uses. Write the type, like int.')
    const t = type(), vars: Extract<Stmt, { k: 'local' }>['vars'] = []
    do {
      const q = at().pos, name = ident('a name')
      let dims = 0
      while (is('[') && is(']', 1)) { i += 2; dims++ }
      if (is('(')) fail('A method can’t be written inside another method.', 'error', q)
      vars.push({ name, dims, init: eat('=') ? initial() : null, p: q })
    } while (eat(','))
    if (!endless) semi()
    return { k: 'local', p, t, final, vars }
  }

  /** `alone`: the one statement after an if or a loop, where a declaration can't be. */
  function stmt(alone: boolean): Stmt {
    const t = at(), p = t.pos
    if (is('{')) return block()
    if (eat(';')) return { k: 'empty', p }
    if (is('@')) fail(later('notes like this inside a method'), 'beyond')
    if (t.k === 'kw') {
      switch (t.v) {
        case 'if': {
          i++
          const q = test('if'), a = stmt(true), b = eat('else') ? (is('(') ? otherwise() : stmt(true)) : null
          return { k: 'if', p, q, a, b }
        }
        case 'while': { i++; const q = test('while'); return { k: 'while', p, q, body: stmt(true) } }
        case 'do': {
          i++
          const body = stmt(true)
          if (!eat('while')) fail('A do block needs while and its condition after it.')
          const q = test('while')
          semi()
          return { k: 'do', p, q, body }
        }
        case 'for': { i++; return loop(p) }
        case 'switch': { i++; return choose(p) }
        case 'return': { i++; const x = is(';') || is('}') ? null : expr(); semi(); return { k: 'return', p, x } }
        case 'throw': { i++; const x = expr(); semi(); return { k: 'throw', p, x } }
        case 'break': case 'continue': { i++; if (at().k === 'id' && together(toks[i - 1], at())) fail(later('labels'), 'beyond'); semi(); return { k: t.v, p } }
        case 'else': return fail('This else has no if just before it. A semicolon or a } may have ended the if early.')
        case 'case': case 'default': return fail(`${t.v} only goes inside a switch.`)
        case 'try': { i++; return attempt(p) }
        case 'catch': case 'finally': return fail(`This ${t.v} has no try just before it.`)
        case 'synchronized': case 'assert': return fail(later(t.v), 'beyond')
        case 'final': {
          if (alone) fail('A variable can’t be declared here without { } around it.')
          i++
          if (is('class')) fail(later('classes inside a method'), 'beyond')
          if (typeEnd(i) < 0 || !declares()) fail('final needs a type and a name after it.')
          return locals(p, true, false)
        }
        case 'class': case 'abstract': return fail(later('classes inside a method'), 'beyond')
        case 'public': case 'private': case 'protected': case 'static': return fail(`${t.v} can’t be used inside a method. A } may be missing above this line.`)
        case 'void': if (at(1).k === 'id' && is('(', 2) && is(')', 3) && is(';', 4)) fail('void goes where a method is written. A call is only its name and ( ).'); return fail('A method can’t start inside another one. A } may be missing above this line.')
      }
    }
    if (declares()) {
      if (alone) fail('A variable can’t be declared here without { } around it.')
      return locals(p, false, false)
    }
    // "int = 5" and "int 2nd = 5"
    if (t.k === 'kw' && PRIMITIVES.has(t.v) && !is('.', 1)) { type(); ident('the variable’s name') }
    if (t.k === 'id' && is(':', 1)) fail(near(t.v, 'default') ? `${t.v} isn’t default. Java would take it for a label and say nothing.` : switches ? `To Java, ${t.v}: is a label, not a case. A case starts with the word case, and the one for everything else is default.` : later('labels'), 'beyond')
    const x = expr()
    if (x.k === 'lambda') fail('This line makes a lambda and does nothing with it. Something inside an object comes after a dot, and a value is stored with =.', 'semi', p)
    if (x.wrap && ['set', 'step', 'call', 'new'].includes(x.k)) fail('A whole statement can’t be inside ( ).', 'error', p)
    if (!['set', 'step', 'call', 'new'].includes(x.k)) {
      if (x.k === 'name' && ['id', 'num', 'kw', 'str'].includes(at().k)) fail(KEYWORDS.has(x.id.toLowerCase()) ? `Java writes ${x.id.toLowerCase()} in small letters.` : `Java can’t read ${x.id} followed by ${seen(at())}.`, KEYWORDS.has(x.id.toLowerCase()) ? 'name' : 'error', p)
      if (x.k === 'bin' && x.op === '==') fail('== asks a question, and nothing uses the answer. To store a value, use one =.', 'error', p)
      fail('This isn’t a whole statement: it works something out and does nothing with it.', 'error', p)
    }
    semi()
    return { k: 'expr', p, x }
  }

  function attempt(p: number): Stmt {
    if (is('(')) fail(later('try with ( ) after it'), 'beyond')
    if (!is('{')) fail('What try holds goes in { }.', 'pair', before())
    const body = block(), catches: Extract<Stmt, { k: 'try' }>['catches'] = []
    while (is('catch')) {
      i++
      if (!is('(')) fail('catch needs the kind of error and a name in ( ), like (NumberFormatException e).', 'error', before())
      i++
      eat('final')
      const q = at().pos, types = [type('the kind of error')]
      while (eat('|')) types.push(type('the kind of error'))
      if (is(')')) fail(`This catch needs a name for the error after ${types.at(-1)}, like e.`)
      const name = ident('a name for the error')
      need(')', 'after the error’s name')
      if (!is('{')) fail('What catch does goes in { }.', 'pair', before())
      catches.push({ types, name, p: q, body: block() })
    }
    let last: Extract<Stmt, { k: 'block' }> | null = null
    if (eat('finally')) { if (!is('{')) fail('What finally does goes in { }.', 'pair', before()); last = block() }
    if (!catches.length && !last) fail('A try needs a catch after its }, or a finally.', 'error', before())
    return { k: 'try', p, body, catches, last }
  }

  /** An else with a ( straight after it: nearly always a question that can't go there. */
  function otherwise(): Stmt {
    let depth = 0, j = i
    do { if (toks[j].v === '(') depth++; else if (toks[j].v === ')') depth-- } while (depth && ++j < toks.length)
    if (toks[j + 1]?.v === '{') fail('else takes no question. For another question it’s else if.')
    return stmt(true)
  }

  function test(word: string): Expr {
    if (!is('(')) fail(`What ${word} asks goes in ( ).`, 'pair', before())
    i++
    const q = expr()
    need(')', `after the condition of ${word}`)
    return q
  }

  function loop(p: number): Stmt {
    need('(', 'after for')
    // for (int x : xs)
    const j = is('final') ? i + 1 : i, k = typeEnd(j)
    let after = k + 1
    while (toks[after]?.v === '[' && toks[after + 1]?.v === ']') after += 2
    if (k > 0 && toks[k]?.k === 'id' && toks[after]?.v === ':') {
      const final = eat('final')
      let t = type()
      const name = ident('a name')
      while (is('[')) { i += 2; t += '[]' }
      i++
      const over = expr()
      need(')', 'after for')
      return { k: 'each', p, t, name, final, over, body: stmt(true) }
    }
    const init: Stmt[] = [], step: Expr[] = []
    const part = (what: string) => {
      if (eat(';')) return
      if (is(',')) fail('The three parts of a for are kept apart by semicolons, not commas.')
      if (at().k === 'id' && ['in', 'of'].includes(at().v)) fail(`To go through everything in a list or an array, Java writes a colon, not ${at().v}.`)
      if (at().k !== 'id' && at().k !== 'num') unexpected()
      fail(`There’s no semicolon after ${what} of the for.`, 'semi', before())
    }
    if (!is(';')) {
      const q = at().pos
      if (eat('final')) init.push(locals(q, true, true))
      else if (declares()) init.push(locals(q, false, true))
      else do { const x = doing(); init.push({ k: 'expr', p: x.p, x }) } while (eat(','))
    }
    part('the first part')
    const q = is(';') ? null : expr()
    part('the condition')
    if (!is(')')) do step.push(doing()); while (eat(','))
    if (is(';')) fail('The last part of a for has no semicolon after it.')
    need(')', 'after the last part of the for')
    return { k: 'for', p, init, q, step, body: stmt(true) }
  }
  const doing = (): Expr => {
    const x = expr()
    if (!['set', 'step', 'call', 'new'].includes(x.k)) fail('This part of the for works something out and does nothing with it.', 'error', x.p)
    return x
  }

  function choose(p: number): Stmt {
    const on = test('switch'), groups: Extract<Stmt, { k: 'switch' }>['groups'] = []
    need('{', 'after switch')
    switches++
    let fallback = false
    while (!eat('}')) {
      const q = at().pos, labels: (Expr | null)[] = []
      while (is('case') || is('default')) {
        if (eat('default')) { if (fallback) fail('A switch has one default at most.', 'error', q); fallback = true; labels.push(null) } else { i++; inCase = true; labels.push(ternary()); inCase = false }
        if (is('->')) fail('case with -> came to Java after version 8. Use a colon.')
        if (is(',')) fail('Each case has one value in Java 8. Write case twice.')
        if (!eat(':')) fail('There’s no colon after the case.', 'error', before())
      }
      if (!labels.length) { if (at().k === 'end') fail('There’s no } to close the switch.', 'pair', before()); fail(`Inside a switch, Java expected case or default, and found ${seen(at())}.`) }
      const body: Stmt[] = []
      while (!is('case') && !is('default') && !is('}')) {
        if (at().k === 'end') fail('There’s no } to close the switch.', 'pair', before())
        body.push(stmt(false))
      }
      groups.push({ labels, body, p: q })
    }
    switches--
    return { k: 'switch', p, on, groups }
  }

  // ---------- expressions ----------

  function expr(): Expr {
    const a = ternary(), t = at()
    let sign = t.k === 'op' ? t.v : ''
    // x >>= 1 comes in as single signs.
    if (sign === '>') { const [v, n] = op(); if (SETS.has(v)) { sign = v; i += n - 1 } }
    if (sign === '::') fail(later('method references'), 'beyond')
    if (sign === '->') fail('Java didn’t expect -> here. Something inside an object comes after a dot.', 'semi')
    if (!SETS.has(sign)) return a
    if (a.k !== 'name' && a.k !== 'field' && a.k !== 'index') fail('Only a variable can be on the left of =.', 'error', a.p)
    i++
    return { k: 'set', p: a.p, t: '', op: sign, to: a, x: is('{') ? fail('A list in { } only works where the array is declared. Here it needs new int[] first, or its own type.') : expr() }
  }
  const adjacent = (n: number) => at(n).pos === at(n - 1).end

  function ternary(): Expr {
    const q = binary(0)
    if (!is('?')) return q
    i++
    const a = expr()
    if (!eat(':')) fail('After ? there are two values with a colon between them.')
    return { k: 'cond', p: q.p, t: '', q, a, b: ternaryOrSet() }
  }
  const ternaryOrSet = (): Expr => ternary()

  /** The operator here, with neighboring > signs joined, and how many tokens it takes. */
  function op(): [string, number] {
    const t = at()
    if (t.k === 'kw' && t.v === 'instanceof') return ['instanceof', 1]
    if (t.k !== 'op') return ['', 0]
    if (t.v !== '>') return [t.v, 1]
    let v = '>', n = 1
    while (n < 3 && is('>', n) && adjacent(n)) { v += '>'; n++ }
    if (is('=', n) && adjacent(n)) { v += '='; n++ }
    return [v, n]
  }
  function binary(level: number): Expr {
    if (level === LEVELS.length) return unary()
    let a = binary(level + 1)
    for (;;) {
      const [v, n] = op()
      if (!LEVELS[level].includes(v)) {
        if (level === 6 && v === '=' && is('<', 1) && adjacent(1)) fail('Java writes it <=, with the = second.', 'error')
        if (level === 6 && v === '=' && is('>', 1) && adjacent(1)) fail('Java writes it >=, with the = second. A lambda’s arrow is ->, with a minus.', 'error')
        return a
      }
      i += n
      if (v === 'instanceof') { a = { k: 'is', p: a.p, t: '', x: a, of: type() }; if (at().k === 'id') fail('Naming a variable after instanceof came after Java 8.'); continue }
      a = { k: 'bin', p: a.p, t: '', op: v, a, b: binary(level + 1) }
    }
  }

  /** Whether a lambda starts here: a name and ->, or ( ) and ->. */
  function arrow(): boolean {
    if (inCase) return false
    if (at().k === 'id') return is('->', 1)
    if (!is('(')) return false
    let to = 0
    for (let depth = 0; at(to).k !== 'end'; to++) { if (is('(', to)) depth++; else if (is(')', to) && --depth === 0) break }
    return is('->', to + 1)
  }
  function lambda(): Expr {
    const p = at().pos, params: Extract<Expr, { k: 'lambda' }>['params'] = []
    if (at().k === 'id') { params.push({ name: at().v, t: null, p }); i++ } else {
      need('(', 'here')
      if (is(',')) fail(later('a lambda with a gap where a parameter goes'), 'beyond')
      while (!is(')')) {
        const final = eat('final'), q = at().pos, j = typeEnd(i)
        const typed = final || (j > 0 && toks[j]?.k === 'id')
        const t = typed ? type() : null
        if (params.length && (params[0].t === null) !== (t === null)) fail('In a lambda, either every parameter has its type or none has.', 'error', q)
        params.push({ t, name: ident('a parameter’s name'), p: q })
        if (!eat(',')) break
        if (is(')')) fail('After the comma, Java expected another parameter.')
      }
      need(')', 'after the lambda’s parameters')
    }
    i++
    return { k: 'lambda', p, t: '', params, body: is('{') ? block() : expr() }
  }

  function unary(): Expr {
    const t = at(), p = t.pos
    if (arrow()) return lambda()
    if (t.k === 'op' && (t.v === '++' || t.v === '--')) {
      i++
      const x = unary()
      if (x.k !== 'name' && x.k !== 'field' && x.k !== 'index') fail(`${t.v} only works on a variable.`, 'error', p)
      return { k: 'step', p, t: '', op: t.v, pre: true, x }
    }
    if (t.k === 'op' && (t.v === '+' || t.v === '-' || t.v === '!' || t.v === '~')) {
      i++
      const n = at()
      // The lowest whole number can only be written with its minus sign.
      if (t.v === '-' && n.k === 'num' && (n.t === 'int' || n.t === 'long') && BigInt(n.v) === (n.t === 'int' ? 2n ** 31n : 2n ** 63n)) {
        i++
        return postfix({ k: 'lit', p, t: '', of: n.t, v: n.t === 'int' ? -2147483648 : -(2n ** 63n) })
      }
      return { k: 'un', p, t: '', op: t.v, x: unary() }
    }
    if (is('(')) {
      const j = typeEnd(i + 1)
      if (j > 0 && toks[j]?.v === ')') {
        const prim = toks[i + 1].k === 'kw' && toks[j - 1].v !== ']', next = toks[j + 1]
        // "(int) (angle)" with its semicolon left out isn't a cast of the next line.
        const starts = (prim || together(toks[j], next)) && (next.k === 'id' || next.k === 'num' || next.k === 'str' || next.k === 'char' || ['(', '!', '~', 'this', 'new', 'super', 'true', 'false', 'null'].includes(next.v))
        if (prim || starts) {
          i++
          const to = type()
          i++
          return { k: 'cast', p, t: '', to, x: unary() }
        }
      }
    }
    return postfix(primary())
  }

  function args(): Expr[] {
    need('(', 'here')
    const out: Expr[] = []
    if (eat(')')) return out
    for (;;) {
      if (typeEnd(i) > 0 && toks[typeEnd(i)]?.k === 'id') fail('A call gives values, not types: the type only goes where the method is written.')
      out.push(expr())
      if (eat(',')) continue
      if (!is(')') && (at().k === 'id' || at().k === 'num' || at().k === 'str')) fail(`Java can’t read ${seen(at())} here. A comma, a + or a ) may be missing before it.`, 'error')
      need(')', 'to close this ( ')
      return out
    }
  }

  /** What comes after ::, the method that's handed over. */
  function handed(on: Expr | null, p: number, of?: string): Expr {
    i++
    const idp = at().pos, id = eat('new') ? 'new' : ident('a method’s name')
    return { k: 'ref', p, idp, t: '', on, id, ...(of === undefined ? {} : { of }) }
  }
  function primary(): Expr {
    const t = at(), p = t.pos
    // int[]::new, and ArrayList<String>::new
    if (wide && (t.k === 'id' || PRIMITIVES.has(t.v))) { const j = typeEnd(i); if (j > 0 && toks[j]?.v === '::' && [']', '>'].includes(toks[j - 1].v)) { const of = type(); return handed(null, p, of) } }
    if (t.k === 'num') {
      i++
      if (t.t === 'int' || t.t === 'long') {
        const n = BigInt(t.v)
        if (n === (t.t === 'int' ? 2n ** 31n : 2n ** 63n)) fail(`${t.v} is one too big for ${t.t === 'int' ? 'an int' : 'a long'}.`, 'error', p)
        return { k: 'lit', p, t: '', of: t.t, v: t.t === 'int' ? Number(n) : n }
      }
      const n = Number(t.v), v = t.t === 'float' ? Math.fround(n) : n
      if (!Number.isFinite(v)) fail('This number is too big.', 'error', p)
      return { k: 'lit', p, t: '', of: t.t, v }
    }
    if (t.k === 'str') { i++; return { k: 'lit', p, t: '', of: 'String', v: t.v } }
    if (t.k === 'char') { i++; return { k: 'lit', p, t: '', of: 'char', v: t.v.charCodeAt(0) } }
    if (is('(')) {
      i++
      if (is(')')) fail(is('=', 1) && is('>', 2) ? 'A lambda’s arrow is ->, with a minus.' : 'There’s nothing in these ( ).', is('=', 1) && is('>', 2) ? 'semi' : 'error')
      const x = expr()
      need(')', 'to close this (')
      x.wrap = true
      return x
    }
    if (t.k === 'kw') {
      switch (t.v) {
        case 'true': case 'false': i++; return { k: 'lit', p, t: '', of: 'boolean', v: t.v === 'true' }
        case 'null': i++; return { k: 'lit', p, t: '', of: 'null', v: null }
        case 'this': {
          i++
          if (is('(')) return { k: 'call', p, idp: p, t: '', on: null, id: 'this', args: args() }
          return { k: 'this', p, t: '' }
        }
        case 'super': {
          i++
          if (is('(')) return { k: 'call', p, idp: p, t: '', on: null, id: 'super', args: args() }
          if (is('::')) fail(later('super before ::'), 'beyond', p)
          need('.', 'after super')
          const idp = at().pos, id = ident('a method’s name')
          if (!is('(')) fail(later('super with a field'), 'beyond', p)
          return { k: 'call', p, idp, t: '', on: null, sup: true, id, args: args() }
        }
        case 'new': { i++; return create(p) }
      }
      if (PRIMITIVES.has(t.v)) {
        if (is('.', 1) && is('class', 2)) fail(later(`${t.v}.class`), 'beyond')
        fail(`${t.v} is a type, and Java expected a value here.`)
      }
      if (t.v === 'if' || t.v === 'else' || t.v === 'for' || t.v === 'while' || t.v === 'return') fail(`Java expected a value before ${t.v}.`)
      if (t.v === 'switch') fail('A switch that gives a value came after Java 8.')
    }
    if (t.k === 'id') {
      i++
      if (is('(')) return { k: 'call', p, idp: p, t: '', on: null, id: t.v, args: args() }
      return { k: 'name', p, t: '', id: t.v }
    }
    if (t.k === 'end' || [')', ']', '}', ';', ','].includes(t.v)) fail(`Something is missing before ${t.k === 'end' ? 'the end' : t.v}.`, 'error', before())
    return fail(`Java expected a value here, and found ${seen(t)}.`)
  }

  function create(p: number): Expr {
    const t = at()
    if (t.k !== 'id' && !(t.k === 'kw' && (PRIMITIVES.has(t.v) || SMALL.has(t.v)))) fail(`After new, Java expected a class, and found ${seen(t)}.`)
    // The type without its [ ], so "new int[5]" reads the 5.
    const save = i
    let of = type()
    if (of.endsWith('[]')) {
      if (is('{')) return postfixArray(p, of, [])
      if (is('[')) { i = save; return fail('The size of the first [ ] has to be given.') }
      return fail('A new array needs its size, like new int[5], or its values in { }.')
    }
    if (is('[')) {
      const dims: Expr[] = []
      while (is('[')) {
        if (is(']', 1)) { i += 2; of += '[]'; continue }
        if (of.endsWith('[]')) fail('The sizes come first, then the empty [ ].')
        i++
        dims.push(expr())
        if (is(',')) fail('Each size goes in its own [ ], one after the other.', 'semi')
        need(']', 'after the size')
      }
      if (is('{')) fail('An array with its values in { } has no size in [ ].')
      return postfix({ k: 'array', p, t: '', of: of + '[]'.repeat(dims.length), dims, init: null })
    }
    if (!is('(')) fail(`There’s no ( ) after new ${of}.`, 'pair', before())
    const a = args()
    if (is('{')) fail(later('a class written where it’s used'), 'beyond')
    return { k: 'new', p, t: '', of, args: a }
  }
  function postfixArray(p: number, of: string, dims: Expr[]): Expr {
    const b = braces()
    return { k: 'array', p, t: '', of, dims, init: b.k === 'braces' ? b.items : [] }
  }

  function postfix(x: Expr): Expr {
    for (;;) {
      if (is('.')) {
        i++
        if (is('class')) { i++; if (x.k !== 'name') fail('.class goes after a class’s name.'); x = { k: 'class', p: x.p, t: '', of: (x as Extract<Expr, { k: 'name' }>).id }; continue }
        const idp = at().pos
        if (is('new') || is('this') || is('super') || is('<')) fail(later(`.${at().v}`), 'beyond')
        const id = ident('a name after the dot')
        x = is('(') ? { k: 'call', p: x.p, idp, t: '', on: x, id, args: args() } : { k: 'field', p: x.p, idp, t: '', on: x, id }
      } else if (is('[')) {
        i++
        if (is(']')) fail('There’s no position in these [ ].')
        const n = expr()
        if (is(',')) fail('Each position goes in its own [ ], one after the other: the row, then the column.', 'semi')
        need(']', 'after the position')
        x = { k: 'index', p: x.p, t: '', on: x, i: n }
      } else if (is('++') || is('--')) {
        const v = at().v as '++' | '--'
        if (x.k !== 'name' && x.k !== 'field' && x.k !== 'index') fail(`${v} only works on a variable.`)
        i++
        x = { k: 'step', p: x.p, t: '', op: v, pre: false, x }
      } else if (wide && is('::')) return handed(x, x.p)
      else return x
    }
  }

  while (at().k !== 'end') {
    if (eat(';')) continue
    // A whole program's own imports, a sign at a time: one left without its ; would take the next line with it.
    if (wide && (is('import') || is('package'))) {
      const all = is('import')
      i++
      if (all) eat('static')
      ident('a package')
      while (eat('.')) { if (all && eat('*')) break; ident('a name after the dot') }
      semi()
      continue
    }
    if (is('import') || is('package')) { while (at().k !== 'end' && !is(';')) i++; semi(); continue }
    const m = mods()
    if (is('class') || is('interface') || is('enum')) {
      for (const bad of ['private', 'protected', 'static']) if (m.has.has(bad)) fail(`A class at the top of a file can’t be ${bad}.`, 'error', m.p)
      classDecl(m, null)
      continue
    }
    if (is('}')) fail('There’s a } with nothing to close.', 'pair')
    fail(is('void') || typeEnd(i) > 0 ? 'A method or a variable has to be inside a class. There may be one } too many above.' : `Java expected a class here, and found ${seen(at())}.`)
  }
  return { classes, names: new Set(toks.flatMap((t) => (t.k === 'id' ? [t.v] : []))) }
}
