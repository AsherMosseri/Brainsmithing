// Java text into tokens, for the part of Java the lessons use.
//
// What a phone's keyboard does to code is undone here: curly quotes are read
// as straight ones, and long dashes as the minus signs they were typed as.

/** What went wrong, and how it counts. */
export type Fault =
  /** A semicolon left out. */
  | 'semi'
  /** A bracket or a quotation mark without its partner. */
  | 'pair'
  /** A name or a word a letter or a capital away from one that's there. */
  | 'name'
  /** Hidden, or less public, than the code around it needs. */
  | 'private'
  /** Fine in real Java, perhaps, but more than this reader knows. Never counted against anyone. */
  | 'beyond'
  | 'error'

/** Java wouldn't compile it. `pos` is a place in the text. */
export class JavaError extends Error {
  readonly pos: number
  readonly fault: Fault
  constructor(pos: number, message: string, fault: Fault = 'error') { super(message); this.pos = pos; this.fault = fault }
}

export type Tok =
  | { k: 'id' | 'kw' | 'op' | 'end'; v: string; pos: number; end: number }
  | { k: 'num'; v: string; pos: number; end: number; t: 'int' | 'long' | 'float' | 'double' }
  | { k: 'char' | 'str'; v: string; pos: number; end: number }

export const KEYWORDS: ReadonlySet<string> = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null').split(' '))

/** Longest first. ">" always stands alone, since "ArrayList<ArrayList<Integer>>" closes two lists; the parser joins neighbors. */
const OPS = ['<<=', '...', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<', '(', ')', '{', '}', '[', ']', ';', ',', '.', '@', '=', '<', '>', '!', '~', '?', ':', '+', '-', '*', '/', '%', '&', '|', '^']

/** The same text with straight quotes and plain dashes and spaces, and without marks that can't be seen. */
export const straighten = (s: string): string => s.replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '').replace(/[“”„‟″]/g, '"').replace(/[‘’‚‛′]/g, "'").replace(/—/g, '--').replace(/[–−]/g, '-').replace(/…/g, '...').replace(/[\u00a0\u2007\u202f]/g, ' ')

const ESC: Record<string, string> = { n: '\n', t: '\t', b: '\b', r: '\r', f: '\f', '"': '"', "'": "'", '\\': '\\' }

export function lex(src: string): Tok[] {
  const out: Tok[] = []
  let i = 0
  /** One character of a string or a character literal, after any backslash is dealt with. */
  const one = (): string => {
    if (src[i] !== '\\') return src[i++]
    const c = src[i + 1], octal = /^[0-3]?[0-7]{1,2}/.exec(src.slice(i + 1)), uni = /^u+([0-9a-fA-F]{4})/.exec(src.slice(i + 1))
    if (uni) { i += 1 + uni[0].length; return String.fromCharCode(parseInt(uni[1], 16)) }
    if (octal) { i += 1 + octal[0].length; return String.fromCharCode(parseInt(octal[0], 8)) }
    if (c === undefined || !(c in ESC)) throw new JavaError(i, `Java has no \\${c ?? ''} inside quotes. A backslash itself is written twice.`)
    i += 2
    return ESC[c]
  }
  while (i < src.length) {
    const c = src[i]
    if (/\s/.test(c)) { i++; continue }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue }
    if (src.startsWith('/*', i)) {
      const to = src.indexOf('*/', i + 2)
      if (to < 0) throw new JavaError(i, 'A comment opens with /* and never closes.', 'pair')
      i = to + 2
      continue
    }
    const pos = i
    if (/[A-Za-z_$]/.test(c)) {
      while (i < src.length && /[\w$]/.test(src[i])) i++
      const v = src.slice(pos, i)
      out.push({ k: KEYWORDS.has(v) ? 'kw' : 'id', v, pos, end: i })
      continue
    }
    if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] ?? ''))) { i = number(src, i, out); continue }
    if (c === '"') {
      i++
      let v = ''
      while (src[i] !== '"') {
        if (i >= src.length || src[i] === '\n') throw new JavaError(pos, 'A quotation mark opens and never closes.', 'pair')
        v += one()
      }
      i++
      out.push({ k: 'str', v, pos, end: i })
      continue
    }
    if (c === "'") {
      i++
      if (src[i] === "'") throw new JavaError(pos, 'Single quotes need exactly one character between them.')
      if (i >= src.length || src[i] === '\n') throw new JavaError(pos, 'A quotation mark opens and never closes.', 'pair')
      const v = one()
      if (src[i] !== "'") {
        const line = src.slice(i).split('\n')[0]
        throw line.includes("'") ? new JavaError(pos, 'Single quotes hold one character. Text goes in double quotes.') : new JavaError(pos, 'A quotation mark opens and never closes.', 'pair')
      }
      i++
      out.push({ k: 'char', v, pos, end: i })
      continue
    }
    if (/^\\u+[0-9a-fA-F]{4}/.test(src.slice(i))) throw new JavaError(i, 'This page’s Java reader doesn’t know \\u outside quotes. It’s fine in real Java, so it isn’t counted. Try it another way.', 'beyond')
    const op = OPS.find((o) => src.startsWith(o, i))
    if (!op) throw new JavaError(i, `Java can’t read the character ${c} here.`)
    i += op.length
    out.push({ k: 'op', v: op, pos, end: i })
  }
  out.push({ k: 'end', v: '', pos: src.length, end: src.length })
  return out
}

function number(src: string, at: number, out: Tok[]): number {
  const rest = src.slice(at)
  const special = /^0[xX][0-9a-fA-F_]+|^0[bB][01_]+/.exec(rest)
  const m = special ?? /^(\d[\d_]*)?(\.(\d[\d_]*)?)?([eE][+-]?\d+)?/.exec(rest)!
  let text = m[0], end = at + text.length
  if (text.endsWith('_')) throw new JavaError(at, 'A number can’t end in an underscore.')
  const real = !special && /[.eE]/.test(text), suffix = src[end] ?? ''
  let t: 'int' | 'long' | 'float' | 'double' = real ? 'double' : 'int'
  if (/[lL]/.test(suffix) && !real) { t = 'long'; end++ } else if (/[fF]/.test(suffix) && !special) { t = 'float'; end++ } else if (/[dD]/.test(suffix) && !special) { t = 'double'; end++ }
  if (/[\w$]/.test(src[end] ?? '')) throw new JavaError(at, `Java can’t read ${/^[\w$.]+/.exec(rest)![0]}. A name can’t start with a digit, and multiplying needs its *.`)
  text = text.replace(/_/g, '')
  if (t === 'int' || t === 'long') {
    if (/^0\d/.test(text)) {
      if (/[89]/.test(text)) throw new JavaError(at, 'A whole number that starts with 0 is read in base 8, so it can’t hold an 8 or a 9. Leave the 0 off.')
      text = String(BigInt(`0o${text.slice(1)}`))
    } else if (special) {
      // Hexadecimal and binary give the bits, so the top half of the range is negative.
      text = String(BigInt.asIntN(t === 'int' ? 32 : 64, BigInt(text)))
    }
    const size = BigInt(text), top = t === 'int' ? 2n ** 31n : 2n ** 63n
    if (size > top) throw new JavaError(at, t === 'int' ? `${text} is too big for an int, which stops at 2147483647.` : `${text} is too big for a long.`)
  }
  out.push({ k: 'num', v: text, pos: at, end, t })
  return end
}

const plain = (s: string): string => s.toLowerCase().replace(/_/g, '')
/** The name that was probably meant: one that differs only in its capitals before one that's a letter off. */
export function nearest(id: string, names: Iterable<string>): string | undefined {
  const all = [...names].filter((x) => x !== id)
  return all.find((x) => x.toLowerCase() === id.toLowerCase()) ?? all.find((x) => plain(x) === plain(id)) ?? all.find((x) => near(id, x))
}
/** Whether two names are a capital, a letter, or two swapped letters apart. */
export function near(a: string, b: string): boolean {
  if (a === b) return false
  if (plain(a) === plain(b)) return true
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const x = a.slice(i), y = b.slice(i)
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
}
