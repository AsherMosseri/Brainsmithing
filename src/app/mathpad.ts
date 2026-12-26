// Typing algebra, apart from how it looks. The answer is a row of characters
// and templates (a fraction, a root, a power), each template with rows of its
// own, and a cursor somewhere among them. Every key gives a new state, so the
// rules can be tested without a page. No box on the page takes the typing: the
// keys on screen and a keyboard both come through press(), as the number
// keypad's do, so the system keyboard never opens.
//
// Typing straight through works as it reads: in x^2+5 the plus leaves the
// power, and in (x+1)/(x+2)+3 the second plus leaves the fraction.

import { ALL_REALS, EVERY_POINT, NO_LIMIT, NO_SOLUTION, pretty, TRIGS, tryParse, UNDEFINED, write } from '../gen/math/alg/expr.ts'
import type { MathAnswer, MathForm } from '../gen/math/alg/types.ts'

/** A character, or a template: a fraction's top and bottom, what's under a root, a power's exponent, a log's base (none is 10), a matrix's boxes (row by row, so many across) or a vector's. A trig function is one string, "sin", and what's typed of its name so far is "~si". */
export type Node = string | { f: readonly [Row, Row] } | { r: Row } | { p: Row } | { l: Row } | { m: readonly Row[]; across: number; vector?: true }
export type Row = readonly Node[]
/** One template on the way to the cursor: its place in the row, and which of its rows (0, or 1 for a bottom, or a matrix's box). */
export interface Hop { at: number; slot: number }
export interface Entry { row: Row; path: readonly Hop[]; at: number }

export type MathKey =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | '+' | '−' | '±' | '×' | '=' | '<' | '>' | '≤' | '≥' | '(' | ')' | ',' | 'or' | 'π'
  | 'power' | 'fraction' | 'root' | 'left' | 'right' | 'up' | 'down' | 'out' | 'del' | 'clear' | (string & {})

export const EMPTY: Entry = { row: [], path: [], at: 0 }
/** A matrix with nothing in it yet, and the cursor in its first box. */
const boxes = (down: number, across: number, vector = false): Entry => ({ row: [{ m: Array.from({ length: down * across }, () => []), across, ...(vector ? { vector: true as const } : {}) }], path: [{ at: 0, slot: 0 }], at: 0 })
/** What an answer starts as: nothing, or for a matrix its empty boxes. */
export function startFor(a: MathAnswer | null): Entry {
  const x = a?.form === 'matrix' || a?.form === 'vector' ? tryParse(a.text) : null
  if (a?.form === 'vector') return boxes(1, x?.k === 'vec' ? x.xs.length : 2, true)
  return x?.k === 'mat' ? boxes(x.rows.length, x.rows[0].length) : EMPTY
}
type Boxes = Extract<Node, { m: unknown }>
const boxesOf = (e: Entry): Boxes | null => { const n = e.row[0]; return n !== undefined && typeof n !== 'string' && 'm' in n ? n : null }
/** Longer than any answer; a held key stops here. */
export const MAX_NODES = 60
const MAX_DIGITS = 9

const isDigit = (n: Node | undefined): n is string => typeof n === 'string' && /^\d$/.test(n)
const OPS = new Set(['+', '−', '±', '×']), RELS = new Set(['=', '<', '>', '≤', '≥'])
const isOp = (n: Node | undefined) => typeof n === 'string' && OPS.has(n)
const isRel = (n: Node | undefined) => typeof n === 'string' && RELS.has(n)
/** Nothing before it to carry on from: the start of a row, after an open bracket, a relation, a comma or “or”. */
const isStart = (n: Node | undefined) => n === undefined || n === '(' || n === '[' || n === ',' || n === 'or' || n === '∪' || isRel(n)

// ---------- trig functions ----------

/** Among an item's letters, these stand for the trig keys: all six, or only sine and cosine. The third is for ln alone. */
export const SIX = 'ƒ', TWO = '∿', NATURAL = 'ℓ'
const FNS = new Set<Node | undefined>(TRIGS)
const isFn = (n: Node | undefined): n is string => FNS.has(n)
const TYPED = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'sqrt'] as const
const spells = (letters: string) => letters.includes(SIX) || letters.includes(TWO)
/** How far into a function's name, "sin" or "sin^2" next to its parenthesis, the cursor is: how many nodes come before it, or 0. */
const nameBefore = (row: Row, at: number): number => (isFn(row[at - 1]) ? 1 : kindOf(row[at - 1]) === 'p' && isFn(row[at - 2]) ? 2 : 0)
/** The name of a function, as it's typed letter by letter. Null when the letter isn't part of one. */
function spelled(e: Entry, ch: string, letters: string): Entry | null {
  const row = rowAt(e.row, e.path), before = row[e.at - 1]
  const had = typeof before !== 'string' ? '' : before.startsWith('~') ? before.slice(1) : letters.includes(before) && /^[a-zθ]$/.test(before) ? (before === 'θ' ? 't' : before) : ''
  const word = had + ch, on = (w: string) => TYPED.some((f) => f.startsWith(w))
  if (had && on(word)) {
    const bare = replaceBefore(e, 1, [])
    if (word === 'sqrt') return press(bare, 'root', letters)
    return isFn(word) ? press(bare, word, letters) : insert(bare, [`~${word}`])
  }
  const clear = typeof before === 'string' && before.startsWith('~') ? given(e, letters) : e
  if (letters.includes(ch)) return clear === e ? null : press(clear, ch, letters)
  return on(ch) ? insert(clear, [`~${ch}`]) : clear === e ? null : press(clear, MEANS[ch] ?? ch, letters)
}
/** What a letter on its own does where there are no function names to type. */
const MEANS: Record<string, MathKey> = { o: 'or', i: '∞', n: 'ln-end' }
/** The start of a name that didn't turn into one: an s makes a root, as it does everywhere else, letters of the item's own stay, and anything else goes. */
function given(e: Entry, letters: string): Entry {
  const word = (rowAt(e.row, e.path)[e.at - 1] as string).slice(1), bare = replaceBefore(e, 1, [])
  return word === 's' ? press(bare, 'root', letters) : insert(bare, [...word].filter((l) => letters.includes(l)))
}

const slotOf = (n: Node, slot: number): Row => (typeof n === 'string' ? [] : 'm' in n ? n.m[slot] : 'f' in n ? n.f[slot] : 'r' in n ? n.r : 'l' in n ? n.l : n.p)
const withSlot = (n: Node, slot: number, row: Row): Node =>
  typeof n === 'string' ? n : 'm' in n ? { ...n, m: n.m.map((r, i) => (i === slot ? row : r)) } : 'f' in n ? { f: slot ? [n.f[0], row] : [row, n.f[1]] } : 'r' in n ? { r: row } : 'l' in n ? { l: row } : { p: row }

const rowAt = (row: Row, path: readonly Hop[]): Row => path.reduce<Row>((r, h) => slotOf(r[h.at], h.slot), row)
const setRow = (row: Row, path: readonly Hop[], to: Row): Row =>
  path.length === 0 ? to : row.map((n, i) => (i === path[0].at ? withSlot(n, path[0].slot, setRow(slotOf(n, path[0].slot), path.slice(1), to)) : n))
const size = (row: Row): number => row.reduce((s, n) => s + 1 + (typeof n === 'string' ? 0 : 'm' in n ? n.m.reduce((t, r) => t + size(r), 0) : 'f' in n ? size(n.f[0]) + size(n.f[1]) : size(slotOf(n, 0))), 0)

/** The template the cursor is in, if any. */
const holder = (e: Entry): Node | undefined => { const h = e.path.at(-1); return h && rowAt(e.row, e.path.slice(0, -1))[h.at] }
const kindOf = (n: Node | undefined): 'f' | 'r' | 'p' | 'l' | 'm' | null => (n === undefined || typeof n === 'string' ? null : 'm' in n ? 'm' : 'f' in n ? 'f' : 'r' in n ? 'r' : 'l' in n ? 'l' : 'p')

const insert = (e: Entry, nodes: readonly Node[]): Entry => {
  const row = rowAt(e.row, e.path)
  return { ...e, row: setRow(e.row, e.path, [...row.slice(0, e.at), ...nodes, ...row.slice(e.at)]), at: e.at + nodes.length }
}
const replaceBefore = (e: Entry, n: number, nodes: readonly Node[]): Entry => {
  const row = rowAt(e.row, e.path)
  return { ...e, row: setRow(e.row, e.path, [...row.slice(0, e.at - n), ...nodes, ...row.slice(e.at)]), at: e.at - n + nodes.length }
}
/** Out of a template, to just after it; from a fraction's top, to its bottom. */
function leave(e: Entry): Entry {
  const h = e.path.at(-1), n = holder(e)
  if (!h) return e
  // From a matrix's box to the next, and no further than the last.
  if (kindOf(n) === 'm') return h.slot + 1 < (n as Boxes).m.length ? inBox(e, h.slot + 1, 'end') : e
  if (h.slot === 0 && kindOf(holder(e)) === 'f') { const path = [...e.path.slice(0, -1), { at: h.at, slot: 1 as const }]; return { ...e, path, at: rowAt(e.row, path).length } }
  return exit(e)
}
/** In one of a matrix's boxes, at its start or its end. */
const inBox = (e: Entry, slot: number, side: 'start' | 'end'): Entry => { const path = [{ at: 0, slot }]; return { ...e, path, at: side === 'end' ? rowAt(e.row, path).length : 0 } }
/** All the way out of the template the cursor is in, fraction or not. From a log's base, into the parentheses after it. */
const exit = (e: Entry): Entry => {
  const h = e.path.at(-1)
  if (!h) return e
  const path = e.path.slice(0, -1), kind = kindOf(holder(e)), row = rowAt(e.row, path), next = (kind === 'l' || (kind === 'p' && isFn(row[h.at - 1]))) && row[h.at + 1] === '('
  return { ...e, path, at: h.at + (next ? 2 : 1) }
}

/** Where the bracket that closes just before `to` opened, or -1. */
function opened(row: Row, to: number): number {
  let depth = 0
  for (let i = to; i >= 0; i--) { if (row[i] === ')') depth++; else if (row[i] === '(' && --depth === 0) return i }
  return -1
}
/** Whether a bracket before the cursor is still open. */
const openBefore = (row: Row, at: number): boolean => { let depth = 0; for (const n of row.slice(0, at)) { if (n === '(' || n === '[') depth++; else if ((n === ')' || n === ']') && depth) depth-- } return depth > 0 }
/** A row that's one bracketed group from end to end. */
const oneGroup = (row: Row): boolean => row.length > 2 && row.at(-1) === ')' && opened(row, row.length - 1) === 0

/** How far back the thing just typed goes: what a fraction bar takes for its top ("3x" in 5 + 3x). */
function operand(row: Row, at: number): number {
  let i = at
  while (i > 0) {
    const n = row[i - 1]
    if (isStart(n) || isOp(n)) break
    if (n === ')') { const o = opened(row, i - 1); if (o < 0) break; i = o } else i--
  }
  return i
}

/** Keys that end an exponent: everything but digits, a point, a minus in front, and a fraction. */
const inPower = (row: Row, key: MathKey) => /^\d$/.test(key) || key === '.' || key === 'fraction' || (key === '−' && row.length === 0)
const MOVES = new Set(['left', 'right', 'up', 'down', 'out', 'del', 'clear', 'home', 'end'])

/** The state after a key. `letters` are the ones this item uses; anything else is left alone. */
export function press(e: Entry, key: MathKey, letters: string): Entry {
  const matrix = boxesOf(e)
  if (key === 'clear') return matrix ? boxes(matrix.m.length / matrix.across, matrix.across, matrix.vector) : EMPTY
  if (MOVES.has(key)) return move(e, key)
  const kind = kindOf(holder(e)), here = rowAt(e.row, e.path)
  if (key.startsWith(':')) return spelled(e, key.slice(1), letters) ?? (MEANS[key.slice(1)] ? press(e, MEANS[key.slice(1)], letters) : e)
  if (spells(letters) && /^[a-z]$/.test(key)) { const f = spelled(e, key, letters); if (f) return f }
  const last = here[e.at - 1]
  if (typeof last === 'string' && last.startsWith('~')) return press(given(e, letters), key, letters)
  // Right after a function's name: a power goes on the name, and anything else into its parentheses.
  if (here[e.at] === '(' && nameBefore(here, e.at)) {
    if (key === 'power' && isFn(last)) { const g = insert(e, [{ p: [] }]); return { ...g, path: [...g.path, { at: g.at - 1, slot: 0 }], at: 0 } }
    return key === '(' ? { ...e, at: e.at + 1 } : press({ ...e, at: e.at + 1 }, key, letters)
  }
  if (here[e.at] === '(' && here[e.at - 1] === 'ln') return key === '(' ? { ...e, at: e.at + 1 } : press({ ...e, at: e.at + 1 }, key, letters)
  if (kind === 'p' && !inPower(here, key)) {
    // e^(2x) typed with its brackets: whatever is between them belongs up there. They go when they close, since the exponent has its own place.
    if (key === '(' && here.length === 0) return insert(e, ['('])
    if (openBefore(here, e.at)) {
      if (key !== ')') return inside(e, key, letters)
      if (here[0] !== '(') return inside(e, key, letters)
      return here.length === 1 ? e : exit(here[0] === '(' && e.at === here.length ? { ...e, row: setRow(e.row, e.path, here.slice(1)) } : e)
    }
    // 2^x: a letter that comes first is up there too.
    if (here.length === 0 && ((key.length === 1 && letters.includes(key)) || isFn(key))) return isFn(key) ? inside(e, key, letters) : insert(e, [key])
    // sin^2(x): its parenthesis is there already.
    if (key === '(' && here.length && nameBefore(rowAt(e.row, e.path.slice(0, -1)), e.path.at(-1)!.at)) return exit(e)
    if (key === '(') return press(exit(e), key, letters)
    if (key === ')') return here.length === 0 ? e : exit(e)
    if (here.length === 0 || (here.length === 1 && here[0] === '−')) return e
    return press(exit(e), key, letters)
  }
  if (kind === 'l') {
    if (key === 'ln-end') return here.length ? e : asNatural(e)
    if (key === '(') return exit(e)
    if (!/^\d$/.test(key) && key !== '.' && key !== 'fraction' && !(key.length === 1 && letters.includes(key))) return here.length ? press(exit(e), key, letters) : e
  }
  return inside(e, key, letters)
}
/** A log with nothing in its base yet, as a natural log. The cursor waits in front of its parenthesis, so that one typed after it isn't a second. */
const asNatural = (e: Entry): Entry => { const h = e.path.at(-1)!, outer = e.path.slice(0, -1); return { path: outer, at: h.at + 1, row: setRow(e.row, outer, rowAt(e.row, outer).map((n, i) => (i === h.at ? 'ln' : n))) } }

/** The same for a key that belongs where the cursor is. */
function inside(e: Entry, key: MathKey, letters: string): Entry {
  const kind = kindOf(holder(e)), here = rowAt(e.row, e.path)
  if ((kind === 'f' || kind === 'r') && e.at === here.length && oneGroup(here) && (OPS.has(key) || RELS.has(key) || key === ',')) return press(exit(e), key, letters)
  if (size(e.row) >= MAX_NODES) return e
  const before = here[e.at - 1]

  if (/^\d$/.test(key)) {
    let from = e.at
    while (from > 0 && (isDigit(here[from - 1]) || here[from - 1] === '.')) from--
    const run = here.slice(from, e.at)
    if (run.filter(isDigit).length >= MAX_DIGITS) return e
    return run.length === 1 && run[0] === '0' ? replaceBefore(e, 1, [key]) : insert(e, [key])
  }
  if (key === '.') {
    let i = e.at
    while (i > 0 && isDigit(here[i - 1])) i--
    if (here[i - 1] === '.') return e
    return insert(e, isDigit(before) ? ['.'] : ['0', '.'])
  }
  if (OPS.has(key)) {
    if (isStart(before)) return key === '−' || key === '±' ? insert(e, [key]) : e
    // A second sign takes the first one's place, but not one that opens the row: "−+" means nothing.
    if (isOp(before)) return isStart(here[e.at - 2]) && key !== '−' && key !== '±' ? e : replaceBefore(e, 1, [key])
    return insert(e, [key])
  }
  if (RELS.has(key)) {
    if (kind || openBefore(here, e.at)) return e
    if (key === '=' && (before === '<' || before === '>')) return replaceBefore(e, 1, [before === '<' ? '≤' : '≥'])
    if (isRel(before)) return replaceBefore(e, 1, [key])
    return isStart(before) || isOp(before) ? e : insert(e, [key])
  }
  if (key === ',' && kind === 'm') return leave(e)
  if (key === ',') return kind || isStart(before) || isOp(before) ? e : insert(e, [','])
  if (key === 'or') return kind || openBefore(here, e.at) || isStart(before) || isOp(before) ? e : insert(e, ['or'])
  if (key === '∪') return kind || openBefore(here, e.at) || isStart(before) || isOp(before) ? e : insert(e, ['∪'])
  if (key === '(' || (key === '[' && !kind)) return insert(e, [key])
  if (key === '∞') return isStart(before) || before === '−' ? insert(e, [key]) : e
  if (isFn(key)) { const g = insert(e, [key, '(']); return { ...g, at: g.at - 1 } }
  if (key === 'log' || key === 'ln') {
    const g = insert(e, [key === 'ln' ? 'ln' : { l: [] }, '('])
    return key === 'ln' ? g : { ...g, path: [...g.path, { at: g.at - 2, slot: 0 }], at: 0 }
  }
  if (key === ')' || key === ']') {
    if (openBefore(here, e.at)) return isStart(before) || isOp(before) ? e : insert(e, [key])
    if (!kind || kind === 'm' || !here.length) return e
    // x^(1/2) typed with its brackets: the one after the fraction closes the exponent.
    const out = exit(e)
    return kindOf(holder(out)) === 'p' && openBefore(rowAt(out.row, out.path), out.at) ? press(out, key, letters) : out
  }
  if (key === 'power') {
    const next = here[e.at - 1]
    if (kindOf(next) === 'p') return { ...e, path: [...e.path, { at: e.at - 1, slot: 0 }], at: slotOf(next, 0).length }
    if (isStart(before) || isOp(before)) return e
    // A fraction to a power needs brackets around it, or the page can't show which part is raised.
    const f = kindOf(before) === 'f' ? replaceBefore(e, 1, ['(', before, ')']) : e
    const g = insert(f, [{ p: [] }])
    return { ...g, path: [...g.path, { at: g.at - 1, slot: 0 }], at: 0 }
  }
  if (key === 'fraction') {
    const from = operand(here, e.at), taken = here.slice(from, e.at)
    const top = oneGroup(taken) ? taken.slice(1, -1) : taken
    const g = replaceBefore(e, taken.length, [{ f: [top, []] }])
    return { ...g, path: [...g.path, { at: g.at - 1, slot: top.length ? 1 : 0 }], at: 0 }
  }
  if (key === 'root') { const g = insert(e, [{ r: [] }]); return { ...g, path: [...g.path, { at: g.at - 1, slot: 0 }], at: 0 } }
  if (letters.includes(key) || key === 'π') return insert(e, [key])
  return e
}

function move(e: Entry, key: MathKey): Entry {
  const here = rowAt(e.row, e.path), h = e.path.at(-1), kind = kindOf(holder(e))
  switch (key) {
    case 'home': case 'end': if (boxesOf(e)) return key === 'home' ? inBox(e, 0, 'start') : inBox(e, boxesOf(e)!.m.length - 1, 'end')
      return key === 'home' ? { ...e, path: [], at: 0 } : { ...e, path: [], at: e.row.length }
    case 'out': return leave(e)
    case 'right': {
      const n = here[e.at]
      if (n === undefined) { const x = leave(e); return h && x !== e && ((kind === 'f' && h.slot === 0) || kind === 'm') ? { ...x, at: 0 } : x }
      return typeof n === 'string' ? { ...e, at: e.at + 1 } : { ...e, path: [...e.path, { at: e.at, slot: 0 }], at: 0 }
    }
    case 'left': {
      if (e.at === 0) {
        if (!h) return e
        if (kind === 'm') return h.slot ? inBox(e, h.slot - 1, 'end') : e
        if (h.slot === 1) { const path = [...e.path.slice(0, -1), { at: h.at, slot: 0 as const }]; return { ...e, path, at: rowAt(e.row, path).length } }
        return { ...e, path: e.path.slice(0, -1), at: h.at }
      }
      const n = here[e.at - 1]
      if (typeof n === 'string') return { ...e, at: e.at - 1 }
      const slot = 'f' in n ? 1 : 0
      return { ...e, path: [...e.path, { at: e.at - 1, slot }], at: slotOf(n, slot).length }
    }
    case 'up': case 'down': {
      const to = key === 'down' ? 1 : 0
      const i = e.path.findLastIndex((x, j) => x.slot !== to && kindOf(rowAt(e.row, e.path.slice(0, j))[x.at]) === 'f'), matrix = boxesOf(e)
      if (i === -1 && matrix) { const next = e.path[0].slot + (to ? matrix.across : -matrix.across); return matrix.m[next] ? inBox(e, next, 'end') : e }
      if (i === -1) return e
      const path = [...e.path.slice(0, i), { at: e.path[i].at, slot: to as 0 | 1 }]
      return { ...e, path, at: rowAt(e.row, path).length }
    }
    case 'del': {
      if (e.at > 0) {
        const n = here[e.at - 1]
        // A function goes with its parenthesis.
        if (n === '(' && nameBefore(here, e.at - 1)) return replaceBefore(e, 1 + nameBefore(here, e.at - 1), [])
        if (isFn(n) && here[e.at] === '(') return replaceBefore({ ...e, at: e.at + 1 }, 2, [])
        // A template is stepped into first, so one press never clears a whole fraction.
        return typeof n === 'string' ? replaceBefore(e, 1, []) : move(e, 'left')
      }
      if (!h) return e
      if (kind === 'm') return h.slot ? inBox(e, h.slot - 1, 'end') : e
      // At the start of a template: it goes, and what was in it stays.
      const outer = e.path.slice(0, -1), parent = rowAt(e.row, outer), n = parent[h.at]
      const kept = typeof n === 'string' ? [] : 'f' in n ? [...n.f[0], ...n.f[1]] : slotOf(n, 0)
      return { row: setRow(e.row, outer, [...parent.slice(0, h.at), ...kept, ...parent.slice(h.at + 1)]), path: outer, at: h.at + (h.slot === 1 ? slotOf(n, 0).length : 0) }
    }
    default: return e
  }
}

// ---------- what was typed ----------

const digitsOnly = (row: Row) => row.length > 0 && row.every(isDigit)
/** One row in the notation the checker reads; a bracket left open is closed at the end. */
function rowText(row: Row): string {
  let out = '', open = 0
  // An interval's end says whether its number counts, so none is put in.
  const ends = row.some((n) => n === '[' || n === ']' || n === '∞' || n === '∪')
  row.forEach((n, i) => {
    if (typeof n === 'string') {
      if (n === '(') open++
      if (n === ')') open--
      out += OPS.has(n) || RELS.has(n) ? (isStart(row[i - 1]) ? n : ` ${n} `) : n === ',' ? ', ' : n === 'or' || n === '∪' ? ' or ' : n
    } else if ('l' in n) out += n.l.length ? `log_${grouped(n.l)}` : 'log'
    else if ('m' in n && n.vector) out += `⟨${n.m.map(rowText).join(', ')}⟩`
    else if ('m' in n) out += `[${n.m.map((r, j) => `${j ? (j % n.across ? ', ' : '; ') : ''}${rowText(r)}`).join('')}]`
    else if ('p' in n) out += `^${grouped(n.p)}`
    else if ('r' in n) out += `√${grouped(n.r)}`
    // A number right in front of a plain fraction is a mixed number, as it looks.
    else if (isDigit(row[i - 1]) && digitsOnly(n.f[0]) && digitsOnly(n.f[1])) out += ` ${rowText(n.f[0])}/${rowText(n.f[1])}`
    else out += `${grouped(n.f[0])}/${grouped(n.f[1])}`
  })
  return ends ? out : out + ')'.repeat(Math.max(0, open))
}
/** A template's row in brackets, unless what was typed there already is. */
const grouped = (row: Row): string => (oneGroup(row) ? rowText(row) : `(${rowText(row)})`)
/** The answer as text, the same whichever way it was typed: "" when there's nothing yet. */
export function textOf(e: Entry): string {
  const raw = rowText(e.row), x = tryParse(raw)
  // Written back without the brackets only the templates needed.
  return x ? write(x) : raw
}
export const complete = (e: Entry): boolean => tryParse(rowText(e.row)) !== null

// ---------- on the page ----------

const TEX: Record<string, string> = { '−': '-', '±': '\\pm ', '×': '\\times ', '≤': '\\le ', '≥': '\\ge ', '<': '<', '>': '>', 'π': '\\pi ', ',': ',\\;\\allowbreak ', or: '\\text{ or }\\allowbreak ', '∪': '\\cup\\allowbreak ', '∞': '\\infty ', ln: '\\ln', 'θ': '\\theta ', ...Object.fromEntries(TRIGS.map((f) => [f, `\\${f}`])) }
export const CARET = '\\htmlClass{mx-caret}{\\rule{0pt}{0.7em}}'
const BOX = '\\htmlClass{mx-box}{\\phantom{0}}'

/** TeX for the entry, with the cursor in its place and a box for each empty part. */
export function texOf(e: Entry, caret = true): string {
  const go = (row: Row, path: readonly Hop[] | null, deep: boolean): string => {
    const here = caret && path !== null && path.length === 0
    if (!row.length && deep) return here ? `${CARET}${BOX}` : BOX
    let out = ''
    const inner = (i: number, slot: number) => (path && path.length && path[0].at === i && path[0].slot === slot ? path.slice(1) : null)
    row.forEach((n, i) => {
      if (here && e.at === i) out += CARET
      if (typeof n === 'string') out += n.startsWith('~') ? `\\text{${n.slice(1)}}` : TEX[n] ?? n
      else if ('m' in n && n.vector) out += `\\left\\langle ${n.m.map((r, j) => `${j ? ',\\,' : ''}${go(r, inner(i, j), true)}`).join('')}\\right\\rangle `
      else if ('m' in n) out += `\\begin{bmatrix}${n.m.map((r, j) => `${j ? (j % n.across ? '&' : '\\\\') : ''}${go(r, inner(i, j), true)}`).join('')}\\end{bmatrix}`
      else if ('l' in n) out += !n.l.length && !inner(i, 0) ? '\\log' : `\\log_{${go(n.l, inner(i, 0), true)}}`
      else if ('p' in n) out += `^{${go(n.p, inner(i, 0), true)}}`
      else if ('r' in n) out += `\\sqrt{${go(n.r, inner(i, 0), true)}}`
      else out += `${deep ? '\\frac' : '\\dfrac'}{${go(n.f[0], inner(i, 0), true)}}{${go(n.f[1], inner(i, 1), true)}}`
      // A power needs something to sit on when the cursor comes between.
      if (here && e.at === i + 1 && kindOf(row[i + 1]) === 'p') out += '{}'
    })
    return here && e.at === row.length ? out + CARET : out
  }
  return go(e.row, e.path, false)
}

/** Where the cursor is, in words, for a screen reader when it moves between parts. */
export function placeOf(e: Entry): string {
  const k = kindOf(holder(e)), slot = e.path.at(-1)?.slot ?? 0
  if (k === 'm') { const { across, vector } = holder(e) as Boxes; return vector ? `part ${slot + 1} of the vector` : `row ${Math.floor(slot / across) + 1}, column ${(slot % across) + 1}` }
  return k === null ? 'main line' : k === 'p' ? 'in the power' : k === 'r' ? 'under the root' : k === 'l' ? 'in the base of the log' : e.path.at(-1)!.slot ? 'bottom of the fraction' : 'top of the fraction'
}
/** What's been typed, as words and signs, with "blank" for an empty part. */
export const spoken = (e: Entry): string => (e.row.length ? pretty(textOf(e).replace(/\(\)/g, '(blank)').replace(/(?<=[[⟨,;] ?)(?=[,;\]⟩])/g, 'blank').replace(/⟨([^⟩]*)⟩/g, 'vector $1').replace(/log_(\w+|\([^()]*\))/g, 'log base $1 of ')) : '')

// ---------- keys ----------

/** A hardware key as a pad key, or null. `letters` decides which letters count; capitals and small ones both work when only one is used. */
export function mathKey(key: string, letters: string): MathKey | null {
  if (/^\d$/.test(key) || ['.', '+', '=', '<', '>', '(', ')', '[', ']', ',', '≤', '≥', '±', '×', 'π', '∞', '∪'].includes(key)) return key
  if (letters.includes(key) && /^[a-zA-Zθ]$/.test(key)) return key
  if (spells(letters) && /^[sincotaeqr]$/.test(key) && !(key === 't' && letters.includes('θ'))) return `:${key}`
  if (key === 't' && letters.includes('θ')) return 'θ'
  const other = key.length === 1 ? (key === key.toLowerCase() ? key.toUpperCase() : key.toLowerCase()) : ''
  if (/^[a-zA-Z]$/.test(other) && letters.includes(other)) return other
  switch (key) {
    case '-': case '−': case '–': return '−'
    case '*': case '·': return '×'
    case '^': return 'power'
    case '/': case '÷': return 'fraction'
    case '√': case 's': return 'root' // "sqrt" typed out: the s makes the root, and the rest isn't used
    case 'p': return 'π'
    case 'o': return 'or'
    case 'l': return 'log' // and then n turns it into ln
    case 'n': return 'ln-end'
    case 'i': return '∞'
    case 'u': return '∪'
    case ' ': return 'out'
    case 'ArrowLeft': return 'left'
    case 'ArrowRight': return 'right'
    case 'ArrowUp': return 'up'
    case 'ArrowDown': return 'down'
    case 'Home': return 'home'
    case 'End': return 'end'
    case 'Backspace': return 'del'
    case 'Delete': return 'clear'
    default: return null
  }
}

/** Whether up and down have somewhere to go: the cursor is somewhere inside a fraction or a matrix. */
export const inFraction = (e: Entry): boolean => boxesOf(e) !== null || e.path.some((_, i) => kindOf(rowAt(e.row, e.path.slice(0, i))[e.path[i].at]) === 'f')

/** One key as the pad shows it: what it types, its name, and how many columns it takes. */
export interface PadKey { key: MathKey; name: string; wide?: true }
const NAMES: Record<string, string> = { ',': 'Comma', '±': 'Plus or minus', '×': 'Times', '<': 'Less than', '>': 'Greater than', '≤': 'Less than or equal to', '≥': 'Greater than or equal to', 'π': 'Pi', '[': 'Open square bracket', ']': 'Close square bracket', '∞': 'Infinity', '∪': 'Union', log: 'Log', ln: 'ln, the natural log', 'θ': 'Theta', sin: 'sin, sine', cos: 'cos, cosine', tan: 'tan, tangent', csc: 'csc, cosecant', sec: 'sec, secant', cot: 'cot, cotangent' }
const keyOf = (key: MathKey): PadKey => ({ key, name: NAMES[key] ?? key })
/** Keys an answer's form needs beyond its letters. */
const SIGNS: readonly MathKey[] = ['<', '>', '≤', '≥'], LOGS: readonly MathKey[] = ['log', 'ln']
export const PAD_EXTRAS: Partial<Record<MathForm, readonly MathKey[]>> = {
  inequality: SIGNS, solutions: [',', '±'], scientific: ['×'], set: [','], pair: [','], system: [','], points: [','], vector: [','], polar: [','], wave: ['='],
  line: ['='], 'slope-int': ['='], 'point-slope': ['='], 'standard-line': ['='], circle: ['='], curve: ['='], 'one-log': LOGS, logs: LOGS, 'log-base': LOGS, 'log-solutions': [...LOGS, ','], 'log-eq': [...LOGS, '='], 'power-eq': ['='], span: ['∪', '[', ']', '∞', ','], limit: ['∞'], between: [...SIGNS, 'or'], region: SIGNS, 'region-y': SIGNS, interval: [...SIGNS, 'or'], 'interval-any': [...SIGNS, 'or'],
}
/** Answers that aren't typed: always there for a kind of question that can have them, so they give nothing away. */
const WORDS: Partial<Record<MathForm, readonly string[]>> = {
  solutions: [NO_SOLUTION], points: [NO_SOLUTION], solution: [NO_SOLUTION, ALL_REALS], 'interval-any': [NO_SOLUTION, ALL_REALS], system: [NO_SOLUTION, EVERY_POINT], slope: [UNDEFINED], 'exact-value': [UNDEFINED], limit: [NO_LIMIT],
}
export const wordsFor = (a: MathAnswer): readonly string[] => WORDS[a.form] ?? []

/**
 * The pad for an item: four rows of six that never move, and above them a row
 * for whatever else it needs (more letters, or the inequality signs). Two
 * places in the four rows take one or two extras, so most items need no row.
 * An answer with “or” in it is only signs and numbers, so there the signs take
 * the places of the parentheses, the power and the root.
 */
export function padKeys(letters: string, extras: readonly MathKey[]): { more: PadKey[]; keys: PadKey[] } {
  const named = (l: string): readonly MathKey[] => (l === SIX ? ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'] : l === TWO ? ['sin', 'cos'] : l === NATURAL ? ['ln'] : [l])
  const also = [...[...letters].slice(1).flatMap(named), ...extras].map(keyOf), few = also.length <= 2
  const [one, two] = few ? also : []
  const k = keyOf, minus = { key: '−', name: 'Minus' }
  const moves = [{ key: 'left', name: 'Move left' }, { key: 'right', name: 'Move right' }, { key: 'del', name: 'Delete' }]
  if (extras.includes('∪')) {
    const paren = [{ key: '(', name: 'Open parenthesis' }, { key: ')', name: 'Close parenthesis' }]
    return { more: [], keys: [k('∞'), ...paren, k('7'), k('8'), k('9'), k('∪'), k('['), k(']'), k('4'), k('5'), k('6'), { key: 'fraction', name: 'Fraction' }, minus, k(','), k('1'), k('2'), k('3'), ...moves, { ...k('0'), wide: true }, { key: '.', name: 'Point' }] }
  }
  if (extras.includes('or')) {
    return {
      more: [],
      keys: [
        k(letters[0]), k('<'), k('>'), k('7'), k('8'), k('9'), k('or'), k('≤'), k('≥'), k('4'), k('5'), k('6'),
        { key: 'fraction', name: 'Fraction' }, { ...minus, wide: true }, k('1'), k('2'), k('3'), ...moves, { ...k('0'), wide: true }, { key: '.', name: 'Point' },
      ],
    }
  }
  return {
    more: few ? [] : also,
    keys: [
      k(letters[0]), { key: '(', name: 'Open parenthesis' }, { key: ')', name: 'Close parenthesis' }, k('7'), k('8'), k('9'),
      { key: 'power', name: 'Power' }, { key: 'fraction', name: 'Fraction' }, { key: 'root', name: 'Square root' }, k('4'), k('5'), k('6'),
      { key: '+', name: 'Plus' }, ...(one ? [minus, one] : [{ ...minus, wide: true as const }]), k('1'), k('2'), k('3'),
      ...moves, ...(two ? [k('0'), { key: '.', name: 'Point' }, two] : [{ ...k('0'), wide: true as const }, { key: '.', name: 'Point' }]),
    ],
  }
}
