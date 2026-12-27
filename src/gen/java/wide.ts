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

const SPACE = '[ \\t\\n\\x0b\\f\\r]', PLAIN = /[\w ,:;'"!@#%&=<>/~`\n\t-]/
/** One of Java's patterns as the browser's own, or null where it's more than letters, signs and simple sets, each of them once or more. */
export function pattern(p: string): RegExp | null {
  let out = '', i = 0
  while (i < p.length) {
    let one: string
    if (p[i] === '\\') {
      const c = p[i + 1] ?? ''
      if (c === 's') one = SPACE
      else if (c === 'S') one = '[^ \\t\\n\\x0b\\f\\r]'
      else if ('dw'.includes(c) && c) one = c === 'd' ? '[0-9]' : '[a-zA-Z_0-9]'
      else if (c === 'D') one = '[^0-9]'
      else if (c === 'W') one = '[^a-zA-Z_0-9]'
      else if (/[.|*+?()[\]{}^$\\-]/.test(c)) one = `\\${c === '-' ? 'x2d' : c}`
      else return null
      i += 2
    } else if (p[i] === '[') {
      const m = /^\[(\^?)((?:[\w ,:;'"!@#%=<>/~`.?*+()|$]|-(?=\w))+)\]/.exec(p.slice(i))
      if (!m || /(^|[^\w])-|-[^\w]|&&/.test(m[2])) return null
      one = m[0]; i += m[0].length
    } else if (PLAIN.test(p[i])) { one = p[i] === '/' ? '\\/' : p[i]; i++ } else return null
    if (p[i] === '+') { one += '+'; i++ } else if (p[i] === '*' || p[i] === '?') { one += p[i]; i++ }
    if (/[+*?]/.test(p[i] ?? '')) return null
    out += one
  }
  let re: RegExp
  try { re = new RegExp(out) } catch { return null }
  // One that matches nothing at all goes by rules of its own; only "", which takes text apart letter by letter, is known.
  return p !== '' && re.test('') ? null : re
}
/** What String.split gives: no empty pieces at the end, and the whole text where the pattern isn't in it. */
export function pieces(s: string, re: RegExp): string[] {
  if (re.source === '(?:)') return s === '' ? [''] : [...s]
  if (!re.test(s)) return [s]
  const all = s.split(new RegExp(re.source, 'g'))
  while (all.length && all.at(-1) === '') all.pop()
  return all
}
