// What whole programs use beside what the lessons do (docs/programs.md): a Random
// that starts from a number, which gives Java's own numbers one for one, and the
// patterns String.split and the others like it take, as far as they're plain ones.

const MASK = (1n << 48n) - 1n, TIMES = 0x5deece66dn

/** java.util.Random, as its documentation says it has to work: 48 bits, moved on the same way each time. */
export class Dice {
  private at: bigint
  constructor(seed: bigint) { this.at = (BigInt.asUintN(64, seed) ^ TIMES) & MASK }
  private next(bits: number): number {
    this.at = (this.at * TIMES + 11n) & MASK
    return Number(BigInt.asIntN(32, this.at >> BigInt(48 - bits)))
  }
  int(): number { return this.next(32) }
  /** From 0 up to one below `n`; null where there's no such number. */
  below(n: number): number | null {
    if (n <= 0) return null
    let r = this.next(31)
    if ((n & (n - 1)) === 0) return Number((BigInt(n) * BigInt(r)) >> 31n)
    // The few at the top that would make some numbers likelier are drawn again.
    for (let u = r; ((u - (r = u % n) + (n - 1)) | 0) < 0;) u = this.next(31)
    return r
  }
  long(): bigint { return BigInt.asIntN(64, (BigInt(this.next(32)) << 32n) + BigInt(this.next(32))) }
  double(): number { return (this.next(26) * 2 ** 27 + this.next(27)) / 2 ** 53 }
  bit(): boolean { return this.next(1) !== 0 }
}

const PLAIN = /[\w ,:;'"!@#%&=<>/~`\n\t-]/, SIGNS = /[.|*+?()[\]{}^$\\/-]/
/** What stands for many signs, as a set holds it: \d, \w, \s and \p{Upper} and the others like it, which mean plain ASCII in both. */
const MANY: Readonly<Record<string, string>> = { d: '0-9', w: 'a-zA-Z_0-9', s: ' \\t\\n\\x0b\\f\\r' }
const NAMED: Readonly<Record<string, string>> = { Upper: 'A-Z', Lower: 'a-z', Alpha: 'a-zA-Z', Digit: '0-9', Alnum: 'a-zA-Z0-9', Punct: '!-\\/:-@\\[-`{-~', Space: MANY.s }
/** Java's dot: anything but the end of a line, and it has five of those. */
const DOT = '[^\\n\\r\\x85\\u2028\\u2029]'
const safe = (c: string): string => (c === '-' ? '\\x2d' : c === '\n' ? '\\n' : c === '\t' ? '\\t' : SIGNS.test(c) ? `\\${c}` : c)

/**
 * One of Java's patterns as the browser's own, or null where the two might not
 * agree or it's more than this knows: signs, sets, groups, |, and how many of
 * each. `whole`: it's for matches, which wants all of the text to fit. There
 * what comes first in a pattern makes no difference, so it may also look ahead
 * and may fit nothing at all.
 */
export function pattern(p: string, whole = false): RegExp | null {
  let i = 0, ok = true
  const no = (): string => { ok = false; i = p.length; return '' }
  /** After a backslash: many signs, or the one that's meant. */
  const escaped = (): { many: string } | { one: string } | null => {
    const c = p[i + 1] ?? '', named = /^\\p\{(\w+)\}/.exec(p.slice(i))
    if (named) { i += named[0].length; return Object.hasOwn(NAMED, named[1]) ? { many: NAMED[named[1]] } : null }
    i += 2
    return Object.hasOwn(MANY, c) ? { many: MANY[c] } : c === 'n' || c === 't' ? { one: c === 'n' ? '\n' : '\t' } : c !== '' && SIGNS.test(c) ? { one: c } : null
  }
  /** What's between [ and ]. */
  function set(): string {
    let out = '['
    i++
    if (p[i] === '^') { out += '^'; i++ }
    const from = i
    while (i < p.length && p[i] !== ']') {
      const c = p[i]
      if (c === '\\') { const e = escaped(); if (!e) return no(); out += 'many' in e ? e.many : safe(e.one); if (p[i] === '-' && p[i + 1] !== ']') return no(); continue }
      if (c === '-' && (i === from || p[i + 1] === ']')) { out += '\\x2d'; i++; continue }
      const to = p[i + 1] === '-' && p[i + 2] !== ']' ? p[i + 2] : null
      if (to !== null) { if (!/\w/.test(c) || !/\w/.test(to ?? '') || to! < c) return no(); out += `${c}-${to}`; i += 3; if (p[i] === '-' && p[i + 1] !== ']') return no(); continue }
      if (!(PLAIN.test(c) || /[.?*+()|${}]/.test(c)) || c === '-' || (c === '&' && p[i + 1] === '&')) return no()
      out += safe(c); i++
    }
    if (p[i] !== ']' || i === from) return no()
    i++
    return `${out}]`
  }
  /** Ways with | between them, up to the ) or the end. `endless`: something in there has no limit to how often it comes. */
  function ways(deep: number): { s: string; endless: boolean } {
    let out = '', endless = false, start = true
    while (ok && i < p.length && p[i] !== ')') {
      const c = p[i], first = start
      start = false
      if (c === '|') { out += '|'; i++; start = true; continue }
      if (whole && !deep && ((c === '^' && first) || (c === '$' && (i === p.length - 1 || p[i + 1] === '|')))) { out += c; i++; continue }
      let one: string, inside = false, group = false
      if (c === '(') {
        const ahead = /^\(\?[=!]/.exec(p.slice(i))?.[0]
        if ((ahead && !whole) || (!ahead && p.startsWith('(?', i) && !p.startsWith('(?:', i))) { no(); break }
        i += ahead || p.startsWith('(?:', i) ? 3 : 1
        const x = ways(deep + 1)
        if (p[i] !== ')') { no(); break }
        i++
        one = `${ahead ?? '(?:'}${x.s})`; inside = x.endless; group = true
        if (ahead) { out += one; if (/[+*?{]/.test(p[i] ?? '')) no(); continue }
      } else if (c === '\\') {
        const not = /^\\([DWS])/.exec(p.slice(i))?.[1]
        if (not) { i += 2; one = `[^${MANY[not.toLowerCase()]}]` } else { const e = escaped(); if (!e) { no(); break } one = 'many' in e ? `[${e.many}]` : safe(e.one) }
      } else if (c === '[') one = set()
      else if (c === '.') { one = DOT; i++ } else if (PLAIN.test(c)) { one = safe(c); i++ } else { no(); break }
      const often = /^(?:[*+?]|\{(\d{1,3})(?:(,)(\d{0,3}))?\})/.exec(p.slice(i))
      if (often) {
        i += often[0].length
        const most = /^[*+]/.test(often[0]) || (often[2] !== undefined && !often[3])
        // A loop in a loop can take the browser longer than anyone waits, and one that goes round on nothing ends in ways of its own.
        if ((most && inside) || (often[3] && Number(often[3]) < Number(often[1])) || /[+*?{]/.test(p[i] ?? '') || (group && !whole && new RegExp(`^(?:${one})$`).test(''))) { no(); break }
        one += often[0]
        if (most) endless = true
      }
      out += one
      endless ||= inside
    }
    return { s: out, endless }
  }
  const { s } = ways(0)
  if (!ok || i < p.length) return null
  let re: RegExp
  try { re = new RegExp(s) } catch { return null }
  // One that fits nothing at all goes by rules of its own; only "", which takes text apart letter by letter, is known.
  return !whole && p !== '' && re.test('') ? null : re
}
/** What String.split gives: no empty pieces at the end, and the whole text where the pattern isn't in it. */
export function pieces(s: string, re: RegExp): string[] {
  if (re.source === '(?:)') return s === '' ? [''] : [...s]
  if (!re.test(s)) return [s]
  const all = s.split(new RegExp(re.source, 'g'))
  while (all.length && all.at(-1) === '') all.pop()
  return all
}
