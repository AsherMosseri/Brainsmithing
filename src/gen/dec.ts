// Exact decimals for generators and answer checking: value = n / 10^s.
// Never floating point (a wrong answer key in a fast drill does real damage).

export interface Dec {
  readonly n: bigint
  readonly s: number
}

const pow = (s: number) => 10n ** BigInt(s)

export function dec(x: string | number | bigint): Dec {
  if (typeof x === 'bigint') return { n: x, s: 0 }
  if (typeof x === 'number') {
    if (!Number.isInteger(x)) throw new Error(`dec(${x}): pass decimals as strings`)
    return { n: BigInt(x), s: 0 }
  }
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(x.trim())
  if (!m) throw new Error(`dec("${x}")`)
  const frac = m[3] ?? ''
  const n = BigInt(m[2] + frac)
  return norm({ n: m[1] ? -n : n, s: frac.length })
}

/** Strip trailing zeros so equal values compare equal. */
export function norm(d: Dec): Dec {
  let { n, s } = d
  while (s > 0 && n % 10n === 0n) { n /= 10n; s-- }
  return { n, s }
}

function align(a: Dec, b: Dec): [bigint, bigint, number] {
  const s = Math.max(a.s, b.s)
  return [a.n * pow(s - a.s), b.n * pow(s - b.s), s]
}

export const add = (a: Dec, b: Dec): Dec => { const [x, y, s] = align(a, b); return norm({ n: x + y, s }) }
export const sub = (a: Dec, b: Dec): Dec => { const [x, y, s] = align(a, b); return norm({ n: x - y, s }) }
export const mul = (a: Dec, b: Dec): Dec => norm({ n: a.n * b.n, s: a.s + b.s })
export const neg = (a: Dec): Dec => ({ n: -a.n, s: a.s })
/** Exact division when the result terminates in at most 12 places; otherwise throws. */
export function div(a: Dec, b: Dec): Dec {
  if (b.n === 0n) throw new RangeError('divide by zero')
  for (let extra = 0; extra <= 12; extra++) {
    const [x, y] = align(a, b)
    const num = x * pow(extra)
    if (num % y === 0n) return norm({ n: num / y, s: extra })
  }
  throw new RangeError('non-terminating division')
}
export const cmp = (a: Dec, b: Dec): number => { const [x, y] = align(a, b); return x < y ? -1 : x > y ? 1 : 0 }
export const eq = (a: Dec, b: Dec) => cmp(a, b) === 0
export const isInt = (a: Dec) => norm(a).s === 0
export const abs = (a: Dec): Dec => (a.n < 0n ? neg(a) : a)

/** Plain string with exactly `places` decimals (default: as many as needed). */
export function plain(d: Dec, places?: number): string {
  const nd = norm(d)
  const p = places ?? nd.s
  if (p < nd.s) throw new Error(`plain: ${p} places would round`)
  const n = nd.n * pow(p - nd.s)
  const sign = n < 0n ? '-' : ''
  const digits = (n < 0n ? -n : n).toString().padStart(p + 1, '0')
  return p === 0 ? sign + digits : `${sign}${digits.slice(0, -p)}.${digits.slice(-p)}`
}

/** Display form: thousands separators, a real minus sign. */
export function show(d: Dec, places?: number): string {
  const s = plain(d, places)
  const negative = s.startsWith('-')
  const [i, f] = (negative ? s.slice(1) : s).split('.')
  const grouped = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return (negative ? '−' : '') + grouped + (f !== undefined ? '.' + f : '')
}

/** Parse what the learner typed: commas, spaces, a leading $ and either minus sign are fine. */
export function parseTyped(raw: string): Dec | null {
  const s = raw.replace(/[,\s$]/g, '').replace(/[−–]/g, '-')
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null
  const t = s.startsWith('.') ? '0' + s : s.startsWith('-.') ? '-0' + s.slice(1) : s
  return dec(t.endsWith('.') ? t.slice(0, -1) : t)
}
