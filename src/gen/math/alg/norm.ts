// What an expression is worth, exactly. Every value here is a fraction of two
// sums, each a sum of terms like (3/4)·√2·x^2·y^(1/2), with letters standing
// for positive numbers (all but i, whose square is −1). Two such sums are
// equal only when they match term by term (square roots of different
// square-free numbers never cancel), so two expressions are equal exactly when
// cross-multiplying gives the same sum. No floating point, no sampling.

import { dec } from '../../dec.ts'
import { fadd, feq, fmul, fneg, frac, fromDec, type Frac } from '../../frac.ts'
import { bare, type Ex } from './expr.ts'

const ZERO = frac(0), ONE = frac(1)
const isZero = (f: Frac) => f.p === 0n
const isWhole = (f: Frac) => f.q === 1n

/** Letters (and π) to their powers, and primes to a power between 0 and 1: √12 is 2 · 3^(1/2). */
export type Mono = ReadonlyMap<string, Frac>
export interface Term { c: Frac; m: Mono }
/** Terms by their monomial's key; none of them zero. */
export type Poly = ReadonlyMap<string, Term>
export interface Value { num: Poly; den: Poly }

/** Beyond this an answer isn't one a person typed on purpose. */
const LIMIT = { terms: 200, power: 400, sumPower: 12, prime: 1_000_000_000n }
class TooMuch extends Error {}

function keyOf(m: Mono): string {
  if (!m.size) return ''
  if (m.size === 1) for (const [k, e] of m) return `${k}^${e.p}/${e.q}`
  return [...m].map(([k, e]) => `${k}^${e.p}/${e.q}`).sort().join('*')
}
const isPrimeKey = (k: string) => k.startsWith('#')

function poly(terms: Iterable<Term>): Poly {
  const out = new Map<string, Term>()
  for (const t of terms) {
    const k = keyOf(t.m), had = out.get(k), c = had ? fadd(had.c, t.c) : t.c
    if (isZero(c)) out.delete(k)
    else out.set(k, { c, m: t.m })
  }
  if (out.size > LIMIT.terms) throw new TooMuch()
  return out
}
export const constant = (c: Frac): Poly => poly([{ c, m: new Map() }])

function mulTerm(a: Term, b: Term): Term {
  const m = new Map(a.m)
  let c = fmul(a.c, b.c)
  for (const [k, e] of b.m) {
    let s = fadd(m.get(k) ?? ZERO, e)
    // i times i is −1, so its power is 0 or 1.
    if (k === 'i') { if (!isWhole(s)) throw new TooMuch(); const n = ((s.p % 4n) + 4n) % 4n; if (n > 1n) c = fneg(c); s = frac(n % 2n) }
    // A prime's power stays between 0 and 1; whole ones join the number in front.
    // (−1)^n times itself is 1: a letter in the exponent of a negative number stands for a whole one.
    if (k.startsWith('±')) s = frac(((s.p % 2n) + 2n) % 2n)
    if (isPrimeKey(k) && s.p >= s.q) { c = fmul(c, frac(BigInt(k.slice(1)))); s = fadd(s, frac(-1)) }
    if (isZero(s)) m.delete(k)
    else m.set(k, s)
  }
  return { c, m }
}
const padd = (a: Poly, b: Poly): Poly => poly([...a.values(), ...b.values()])
const pneg = (a: Poly): Poly => new Map([...a].map(([k, t]) => [k, { c: fneg(t.c), m: t.m }]))
const UNIT = constant(ONE)
// Most expressions have nothing on the bottom, so most of these products are with 1.
export const pmul = (a: Poly, b: Poly): Poly => (b === UNIT ? a : a === UNIT ? b : poly([...a.values()].flatMap((x) => [...b.values()].flatMap((y) => opened(mulTerm(x, y))))))
const vadd = (a: Value, b: Value): Value => ({ num: padd(pmul(a.num, b.den), pmul(b.num, a.den)), den: pmul(a.den, b.den) })
const vmul = (a: Value, b: Value): Value => ({ num: pmul(a.num, b.num), den: pmul(a.den, b.den) })
const vneg = (a: Value): Value => ({ num: pneg(a.num), den: a.den })
const vinv = (a: Value): Value => { if (!a.num.size) throw new RangeError('divide by zero'); return { num: a.den, den: a.num } }

/** n as primes and powers; n is positive. */
function factors(n: bigint): Map<bigint, number> {
  if (n > LIMIT.prime * LIMIT.prime) throw new TooMuch()
  const out = new Map<bigint, number>()
  for (let k = 2n; k * k <= n; k++) {
    if (k > 100_000n) throw new TooMuch()
    while (n % k === 0n) { out.set(k, (out.get(k) ?? 0) + 1); n /= k }
  }
  if (n > 1n) out.set(n, (out.get(n) ?? 0) + 1)
  return out
}

const floorDiv = (p: bigint, q: bigint) => { const d = p / q; return p % q !== 0n && p < 0n ? d - 1n : d }
const ipow = (b: bigint, n: bigint) => { if (n > BigInt(LIMIT.power)) throw new TooMuch(); return b ** n }
const fpow = (f: Frac, n: bigint): Frac => (n >= 0n ? frac(ipow(f.p, n), ipow(f.q, n)) : frac(ipow(f.q, -n), ipow(f.p, -n)))

/** One term to any power. Undefined for an even root of a negative. */
function termPow(t: Term, e: Frac): Term {
  const m = new Map<string, Frac>()
  let c = ONE
  const times = (prime: bigint, power: Frac) => {
    const whole = floorDiv(power.p, power.q), part = fadd(power, frac(-whole))
    c = fmul(c, fpow(frac(prime), whole))
    if (!isZero(part)) m.set(`#${prime}`, part)
  }
  if (isWhole(e)) c = fpow(t.c, e.p)
  else {
    // √(−9) is 3i.
    if (t.c.p < 0n && e.q === 2n) m.set('i', frac(e.p))
    else if (t.c.p < 0n) { if (e.q % 2n === 0n) throw new RangeError('an even root of a negative'); if (e.p % 2n !== 0n) c = frac(-1) }
    const all = new Map<bigint, bigint>()
    for (const [p, n] of factors(t.c.p < 0n ? -t.c.p : t.c.p)) all.set(p, BigInt(n))
    for (const [p, n] of factors(t.c.q)) all.set(p, (all.get(p) ?? 0n) - BigInt(n))
    for (const [p, n] of all) times(p, fmul(frac(n), e))
  }
  let out: Term = m.has('i') ? mulTerm({ c, m: new Map() }, { c: ONE, m }) : { c, m }
  for (const [k, x] of t.m) {
    const y = fmul(x, e)
    if (isPrimeKey(k)) {
      const p = BigInt(k.slice(1)), whole = floorDiv(y.p, y.q), part = fadd(y, frac(-whole))
      out = mulTerm(out, { c: fpow(frac(p), whole), m: isZero(part) ? new Map() : new Map([[k, part]]) })
    } else out = mulTerm(out, { c: ONE, m: new Map([[k, y]]) })
  }
  return out
}

const only = (p: Poly): Term | null => (p.size === 1 ? [...p.values()][0] : null)

// A sum under a root is kept as a name of its own, {x − 3}, to a power between
// 0 and 1. A number to a power with letters in it is one too, and so is the
// natural log of a prime, a letter or a sum: ~2, ~x, ~{x − 3}. No two of these
// can be made from each other, so matching term by term still settles it.

/** The sums that have a name, and the exponents. */
const SUMS = new Map<string, Poly>(), EXPONENTS = new Map<string, Mono>()
const one = (k: string, e = ONE): Mono => new Map([[k, e]])
const isSumKey = (k: string) => k.startsWith('{')
/** A sum as a number times one whose terms share nothing, by its name. */
function named(p: Poly): { c: Frac; key: string } {
  const all = [...p.values()], up = all.reduce((g, t) => gcd(g, t.c.p), 0n), down = all.reduce((l, t) => (l / gcd(l, t.c.q)) * t.c.q, 1n), c = frac(up, down)
  const rest = poly(all.map((t) => ({ c: fmul(t.c, frac(down, up)), m: t.m }))), key = `{${[...rest].map(([k, t]) => `${t.c.p}/${t.c.q} ${k}`).sort().join(' + ')}}`
  if (SUMS.size > 5000) SUMS.clear()
  SUMS.set(key, rest)
  return { c, key }
}
const gcd = (a: bigint, b: bigint): bigint => (b ? gcd(b, a % b) : a < 0n ? -a : a)
/** A term with √(x − 3)·√(x − 3) in it is a sum again. */
function opened(t: Term): Term[] {
  for (const [k, e] of t.m) {
    if (!isSumKey(k) || e.p < e.q) continue
    const m = new Map(t.m), left = fadd(e, frac(-1))
    if (isZero(left)) m.delete(k); else m.set(k, left)
    return [...SUMS.get(k)!.values()].flatMap((u) => opened(mulTerm({ c: t.c, m }, u)))
  }
  return [t]
}
const ofPoly = (num: Poly): Value => ({ num, den: UNIT })
/** What one sum is of another when it's only a number times it. */
function multiple(a: Poly, b: Poly): Frac | null {
  if (a.size !== b.size) return null
  let k: Frac | null = null
  for (const [n, t] of a) { const u = b.get(n), q = u && fmul(t.c, frac(u.c.q, u.c.p)); if (!q || (k && !feq(k, q))) return null; k = q }
  return k
}
/** The natural log of a term's or a sum's value. */
function lnPoly(p: Poly): Poly {
  if (!p.size) throw new RangeError('the log of 0')
  const t = only(p), { c, key } = t ? { c: t.c, key: '' } : named(p), out: Term[] = key ? [{ c: ONE, m: one(`~${key}`) }] : []
  if (c.p <= 0n) throw new RangeError('the log of a negative')
  for (const [n, sign] of [[c.p, 1], [c.q, -1]] as const) for (const [q, k] of factors(n)) out.push({ c: frac(k * sign), m: one(`~${q}`) })
  for (const [k, e] of t?.m ?? []) out.push(k === 'e' ? { c: e, m: new Map() } : k.startsWith('^') ? { c: e, m: EXPONENTS.get(k)! } : { c: e, m: one(`~${isPrimeKey(k) ? k.slice(1) : k}`) })
  return poly(out)
}
/** The natural log of an expression, taken apart as it's written: a product's is a sum, a power's a product. */
function lnOf(x: Ex): Value {
  const y = bare(x)
  switch (y.k) {
    case 'pow': return vmul(work(y.e), lnOf(y.x))
    case 'root': return vmul(lnOf(y.x), { num: constant(frac(1, y.n)), den: UNIT })
    case 'frac': return vadd(lnOf(y.a), vneg(lnOf(y.b)))
    case 'prod': { const v = asNumber(work(y)); if (!v) return y.xs.slice(1).reduce((s, t, i) => vadd(s, y.ops[i] === '÷' ? vneg(lnOf(t)) : lnOf(t)), lnOf(y.xs[0])) }
  }
  const v = work(y)
  return vadd(ofPoly(lnPoly(v.num)), vneg(ofPoly(lnPoly(v.den))))
}
/** e to a power that isn't a plain number. */
function exp(v: Value): Value {
  const d = only(v.den)
  if (!d) throw new TooMuch()
  const under = termPow(d, frac(-1))
  let out: Term = { c: ONE, m: new Map() }
  for (const raw of v.num.values()) {
    const { c, m } = mulTerm(raw, under), [[k, e] = ['', ZERO]] = m
    if (!m.size) { out = mulTerm(out, { c: ONE, m: one('e', c) }); continue }
    if (m.size === 1 && k.startsWith('~') && !k.startsWith('~~') && feq(e, ONE)) { const n = k.slice(1); out = mulTerm(out, /^\d/.test(n) ? termPow({ c: frac(BigInt(n)), m: new Map() }, c) : { c: ONE, m: one(n, c) }); continue }
    const key = `^${keyOf(m)}`
    if (EXPONENTS.size > 5000) EXPONENTS.clear()
    EXPONENTS.set(key, m)
    out = mulTerm(out, { c: ONE, m: one(key, c) })
  }
  return ofPoly(poly(opened(out)))
}
const num = (p: bigint, q: bigint): Ex => ({ k: 'frac', a: { k: 'num', s: `${p}` }, b: { k: 'num', s: `${q}` } })
/** −1 to a power with letters in it: (−1)^(n − 1) is −(−1)^n. */
function signs(e: Value): Value {
  const d = only(e.den)
  let out: Term = { c: ONE, m: new Map() }
  for (const raw of e.num.values()) {
    const { c, m } = d ? mulTerm(raw, termPow(d, frac(-1))) : raw
    if (!d || !isWhole(c)) throw new TooMuch()
    if (c.p % 2n !== 0n) out = mulTerm(out, m.size ? { c: ONE, m: one(`±${keyOf(m)}`) } : { c: frac(-1), m: new Map() })
  }
  return ofPoly(poly([out]))
}
/** A number or a letter to a power with letters or logs in it. */
function raised(x: Ex, e: Value): Value {
  const below = asNumber(work(x))
  if (below && below.p < 0n) return vmul(signs(e), raised(num(-below.p, below.q), e))
  const l = lnOf(x), k = l.den.size === 1 ? multiple(e.den, l.num) : null
  // 2^(log_2(7)): the log's bottom is the log of what's raised.
  return exp(k ? { num: e.num, den: pmul(constant(k), l.den) } : vmul(e, l))
}

function vpow(a: Value, e: Frac): Value {
  if (!a.num.size) { if (e.p <= 0n) throw new RangeError('0 to that power'); return a }
  const top = only(a.num), bottom = only(a.den)
  if (e.p < 0n && [top, bottom].some((t) => t && [...t.m.keys()].some(isSumKey))) return vinv(vpow(a, fneg(e)))
  if (top && bottom) return { num: poly(opened(termPow(top, e))), den: poly(opened(termPow(bottom, e))) }
  if (!isWhole(e)) {
    if (e.p < 0n) return vinv(vpow(a, fneg(e)))
    const root = (p: Poly): Poly => { const t = only(p); if (t) return poly(opened(termPow(t, e))); const { c, key } = named(p); return poly(opened(mulTerm(termPow({ c, m: new Map() }, e), { c: ONE, m: one(key, e) }))) }
    return { num: root(a.num), den: root(a.den) }
  }
  const n = e.p < 0n ? -e.p : e.p
  if (n > BigInt(LIMIT.sumPower)) throw new TooMuch()
  let out: Value = { num: UNIT, den: UNIT }
  for (let i = 0n; i < n; i++) out = vmul(out, a)
  return e.p < 0n ? vinv(out) : out
}

/** A value that's a plain number, or null. */
export function asNumber(v: Value): Frac | null {
  if (!v.num.size) return ZERO
  return multiple(v.num, v.den)
}

/** |a + bi|, how far a complex number is from 0: √(a² + b²). */
function length(v: Value): Value {
  if ([...v.den.values()].some((t) => t.m.has('i'))) throw new TooMuch()
  const parts = [false, true].map((i) => poly([...v.num.values()].filter((t) => t.m.has('i') === i).map((t) => (i ? mulTerm(t, { c: frac(-1), m: new Map([['i', ONE]]) }) : t))))
  const all: Value = { num: padd(pmul(parts[0], parts[0]), pmul(parts[1], parts[1])), den: pmul(v.den, v.den) }
  if (!asNumber(all)) throw new TooMuch()
  return vpow(all, frac(1, 2))
}
/** The sine of a number of degrees that has an exact one: every multiple of 30 and of 45. */
function sine(deg: bigint): Value {
  const at = ((deg % 360n) + 360n) % 360n, turn = at > 180n ? at - 180n : at, near = turn > 90n ? 180n - turn : turn
  const under = ({ 0: 0, 30: 1, 45: 2, 60: 3, 90: 4 } as Record<string, number>)[`${near}`]
  if (under === undefined) throw new TooMuch()
  return vmul(vpow({ num: constant(frac(under)), den: UNIT }, frac(1, 2)), { num: constant(frac(at > 180n ? -1 : 1, 2)), den: UNIT })
}

function work(x: Ex): Value {
  const of = (f: Frac): Value => ({ num: constant(f), den: UNIT })
  switch (x.k) {
    case 'num': return of(fromDec(dec(x.s)))
    case 'mixed': return of(fadd(frac(BigInt(x.w)), frac(BigInt(x.a), BigInt(x.b))))
    case 'sym': if (x.s === '?') throw new TooMuch(); return { num: poly([{ c: ONE, m: new Map([[x.s, ONE]]) }]), den: UNIT }
    case 'par': return work(x.x)
    case 'sum': return x.xs.reduce<Value>((v, t) => { if (t.sign === '±') throw new TooMuch(); const y = work(t.x); return vadd(v, t.sign === '−' ? vneg(y) : y) }, of(ZERO))
    case 'prod': return x.xs.slice(1).reduce((v, t, i) => vmul(v, x.ops[i] === '÷' ? vinv(work(t)) : work(t)), work(x.xs[0]))
    case 'frac': return vmul(work(x.a), vinv(work(x.b)))
    case 'root': return vpow(work(x.x), frac(1, x.n))
    case 'pow': { const v = work(x.e), e = asNumber(v); return e ? vpow(work(x.x), e) : raised(x.x, v) }
    case 'log': { const v = vmul(lnOf(x.x), vinv(lnOf(x.b))), n = asNumber(v); return n ? of(n) : v }
    case 'abs': { const v = work(x.x), n = asNumber(v); if (!n) return length(v); return n.p < 0n ? vneg(v) : v }
    case 'sigma': {
      const [a, b] = [x.from, x.to].map((e) => asNumber(work(e))?.p)
      if (a === undefined || b === undefined || b - a > 200n) throw new TooMuch()
      let v = of(ZERO)
      for (let n = a; n <= b; n++) v = vadd(v, work(put(x.x, x.v, { k: 'num', s: `${n}` })))
      return v
    }
    case 'trig': {
      const at = x.x.k === 'deg' ? asNumber(work(x.x.x)) : null
      if (!at || !isWhole(at)) throw new TooMuch()
      return sine(x.f === 'cos' ? at.p + 90n : at.p)
    }
    case 'deg': case 'mat': case 'rel': case 'list': case 'pair': case 'span': case 'sets': case 'not': case 'braces': case 'mod': throw new TooMuch()
  }
}

/** The exact value, or null when it has none (a division by zero, an even root of a negative) or isn't a plain expression. */
export function norm(x: Ex): Value | null {
  try { return work(x) } catch { return null }
}

export const same = (a: Value, b: Value): boolean => {
  const l = pmul(a.num, b.den), r = pmul(b.num, a.den)
  return l.size === r.size && [...l].every(([k, t]) => { const u = r.get(k); return u !== undefined && feq(t.c, u.c) })
}
/** Whether two expressions are equal for every value of their letters. Null when either has no exact value. */
export function equal(a: Ex, b: Ex): boolean | null {
  const x = norm(a), y = norm(b)
  if (!x || !y) return null
  try { return same(x, y) } catch { return null }
}

/** As one sum with a plain number under it, terms in no special order; null for anything with a letter or root on the bottom. */
export function asSum(x: Ex): Poly | null {
  const v = norm(x)
  if (!v) return null
  const d = only(v.den)
  if (!d || d.m.size) return null
  return poly([...v.num.values()].map((t) => ({ c: fmul(t.c, frac(d.c.q, d.c.p)), m: t.m })))
}

/** Put in place of a letter. */
export function put(x: Ex, letter: string, by: Ex): Ex {
  const go = (y: Ex): Ex => put(y, letter, by)
  switch (x.k) {
    case 'num': case 'mixed': return x
    case 'sym': return x.s === letter ? { k: 'par', x: bare(by) } : x
    case 'sum': return { ...x, xs: x.xs.map((t) => ({ ...t, x: go(t.x) })) }
    case 'prod': case 'rel': case 'list': case 'pair': case 'span': case 'sets': case 'braces': case 'mod': return { ...x, xs: x.xs.map(go) } as Ex
    case 'frac': return { ...x, a: go(x.a), b: go(x.b) }
    case 'pow': return { ...x, x: go(x.x), e: go(x.e) }
    case 'root': case 'par': case 'abs': case 'trig': case 'deg': case 'not': return { ...x, x: go(x.x) }
    case 'log': return { ...x, b: go(x.b), x: go(x.x) }
    case 'mat': return { ...x, rows: x.rows.map((r) => r.map(go)) }
    case 'sigma': return { ...x, from: go(x.from), to: go(x.to), x: x.v === letter ? x.x : go(x.x) }
  }
}
export { feq, ZERO, ONE, isZero }
