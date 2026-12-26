// Algebra as written: a small tree for what's on the page, brackets and all,
// read from a plain notation and written back as plain text or TeX. Nothing
// here simplifies: "3x + 5x" stays two terms. norm.ts knows what it's worth.
//
// The notation is what a careful person would type: 3x^2 − 5x + 1, (x + 1)/(x − 2),
// √(2x), 4th root of (x^3), |x − 3| = 7, x = 3 or x = −5. A slash joins only
// what touches it, so (3/4)x and (3x)/4 say which is meant. "2 1/2" is a mixed number.
// Calculus is written in words: limit as x goes to 3 of (x + 1), integral from 0 to 2 of (3x^2) dx.

export type Rel = '=' | '<' | '>' | '≤' | '≥'
export type Sign = '+' | '−' | '±'
/** Between two factors: '' when they just touch (3x). */
export type Times = '' | '×' | '·' | '÷'

export type Ex =
  /** Digits as typed, never negative: "12", "0.75". */
  | { k: 'num'; s: string }
  /** A letter, π, or ? for a missing number. */
  | { k: 'sym'; s: string }
  | { k: 'mixed'; w: string; a: string; b: string }
  /** Two terms or more, or one with a sign in front. */
  | { k: 'sum'; xs: { sign: Sign; x: Ex }[] }
  | { k: 'prod'; xs: Ex[]; ops: Times[] }
  | { k: 'frac'; a: Ex; b: Ex }
  | { k: 'pow'; x: Ex; e: Ex }
  | { k: 'root'; n: number; x: Ex }
  | { k: 'par'; x: Ex }
  /** A point, or a solution with a number for each letter: (3, −2). */
  | { k: 'pair'; xs: Ex[] }
  | { k: 'abs'; x: Ex }
  | { k: 'rel'; xs: Ex[]; ops: Rel[] }
  | { k: 'list'; xs: Ex[]; sep: ',' | 'or' }
  /** A matrix by its rows: [1, 2; 3, 4]. */
  | { k: 'mat'; rows: Ex[][] }
  /** sum from k = 1 to 5 of (3k + 2); its last number can be ∞, written "infinity". */
  | { k: 'sigma'; v: string; from: Ex; to: Ex; x: Ex }
  /** limit as x goes to 3 of (x^2 − 9)/(x − 3), from one side or both. */
  | { k: 'lim'; v: string; to: Ex; side?: 'left' | 'right'; x: Ex }
  /** integral from 1 to 3 of (2x) dx, or with no ends. */
  | { k: 'int'; v: string; ends?: [Ex, Ex]; x: Ex }
  /** d/dx (x^3). */
  | { k: 'deriv'; v: string; x: Ex }
  /** f' in f'(x): the derivative of a function with a name. */
  | { k: 'prime'; x: Ex }
  /** sin x, cos(2x), arctan(1): a trig function of an angle, in radians unless it has a degree sign. sin^2 x is a power of one. */
  | { k: 'trig'; f: Trig; x: Ex }
  /** A vector by its parts: ⟨3, −4⟩. */
  | { k: 'vec'; xs: Ex[] }
  /** A logarithm, with its base: log_2(8). With no base written it's 10, and ln has base e. */
  | { k: 'log'; b: Ex; x: Ex }
  /** Numbers from one end to the other, with one end in it or both: [2, 5). With neither it reads as a point, and with both as a row. */
  | { k: 'span'; xs: [Ex, Ex]; shut: [boolean, boolean] }
  /** Degrees: 60°. */
  | { k: 'deg'; x: Ex }
  /** Sets, named by capital letters: `A and B` is drawn A ∩ B, `A or B` as A ∪ B, `not A` as A′, and {2, 4} by what's in it. */
  | { k: 'sets'; op: 'and' | 'or'; xs: Ex[] }
  | { k: 'not'; x: Ex }
  | { k: 'braces'; xs: Ex[] }
  /** 47 ≡ 5 mod 6: two numbers with the same remainder. */
  | { k: 'mod'; xs: [Ex, Ex]; m: Ex }

export const TRIGS = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'arcsin', 'arccos', 'arctan'] as const
export type Trig = (typeof TRIGS)[number]
const isTrig = (t: string | undefined): t is Trig => (TRIGS as readonly (string | undefined)[]).includes(t)

export const NO_SOLUTION = 'no solution', ALL_REALS = 'all real numbers', EVERY_POINT = 'every point on the line', UNDEFINED = 'undefined', NO_LIMIT = 'does not exist'
/** Answers with a button of their own, in place of anything typed. */
export const WORD_ANSWERS: ReadonlySet<string> = new Set([NO_SOLUTION, ALL_REALS, EVERY_POINT, UNDEFINED, NO_LIMIT])

// ---------- reading ----------

const ORDINAL = /^(square|cube|\d+(?:st|nd|rd|th)) root of(?= )/
const SIGMA = /^sum from ([a-z]) = (\S+) to (\S+) of(?= )/
const LIMIT = /^limit (?:from the (left|right) )?as ([a-z]) goes to (\S+) of(?= )/, INTEGRAL = /^integral (?:from (\S+) to (\S+) )?of(?= )/
const TOKEN = /^(?:d\/d[a-z]\b|and\b|not\b(?= ?[A-Z(n]|$)|mod\b|(?:(?:arc)?(?:sin|cos|tan)|csc|sec|cot)(?![a-zA-Z])|log(?![a-z])|ln(?![a-z])|infinity\b|∞|_|\d{1,3}(?:,\d{3})+(?!\d)(?:\.\d+)?|\d+(?:\.\d+)?|or\b|[a-zA-Zπθ?]|<=|>=|[-−+±×*·÷/^²³√()|=<>≤≥≡,;°[\]{}⟨⟩'])/
const SAME: Record<string, string> = { infinity: '∞', '-': '−', '*': '×', '<=': '≤', '>=': '≥' }
const RELS = new Set(['=', '<', '>', '≤', '≥'])

/** A token, and whether a space came before it (only a mixed number needs to know). */
interface Tok { t: string; gap: boolean }

function tokens(src: string): Tok[] {
  const out: Tok[] = []
  let s = src.replace(/\u00a0/g, ' ')
  while (s) {
    const gap = /^ /.test(s)
    s = s.trimStart()
    if (!s) break
    const root = ORDINAL.exec(s)
    if (root) {
      const n = root[1] === 'square' ? 2 : root[1] === 'cube' ? 3 : Number.parseInt(root[1], 10)
      out.push({ t: `root${n}`, gap })
      s = s.slice(root[0].length)
      continue
    }
    const series = SIGMA.exec(s) ?? LIMIT.exec(s) ?? INTEGRAL.exec(s)
    if (series) { out.push({ t: series[0], gap }); s = s.slice(series[0].length); continue }
    const m = TOKEN.exec(s)
    if (!m) throw new Error(`can't read "${src}" at "${s}"`)
    out.push({ t: SAME[m[0]] ?? m[0], gap })
    s = s.slice(m[0].length)
  }
  return out
}

/** The tree for a line of the notation; throws when it isn't finished or doesn't make sense. */
export function parse(src: string): Ex {
  const toks = tokens(src)
  let i = 0, bars = 0
  const peek = () => toks[i]?.t
  const take = () => toks[i++]?.t
  const need = (t: string) => { if (take() !== t) throw new Error(`missing ${t} in "${src}"`) }
  const isNum = (t: string | undefined) => t !== undefined && /^\d/.test(t)
  const whole = (t: string | undefined) => t !== undefined && /^\d+$/.test(t)

  const atom = (): Ex => {
    const t = take()
    if (t === undefined) throw new Error(`"${src}" isn't finished`)
    if (isNum(t)) {
      if (whole(t) && toks[i]?.gap && whole(peek()) && toks[i + 1]?.t === '/' && whole(toks[i + 2]?.t)) {
        const a = take()!
        take()
        return { k: 'mixed', w: t, a, b: take()! }
      }
      return { k: 'num', s: t.replace(/,/g, '') }
    }
    if (/^[a-zA-Zπθ?∞]$/.test(t)) return { k: 'sym', s: t }
    if (t === 'not') return { k: 'not', x: atom() }
    if (t === '{') { const xs = [sum()]; while (peek() === ',') { take(); xs.push(sum()) } need('}'); return { k: 'braces', xs } }
    if (t === '(') {
      const saved = bars, xs = [(bars = 0, joined())]
      while (peek() === ',') { take(); xs.push(sum()) }
      bars = saved
      if (peek() === ']' && xs.length === 2) { take(); return { k: 'span', xs: [xs[0], xs[1]], shut: [false, true] } }
      need(')')
      return xs.length > 1 ? { k: 'pair', xs } : { k: 'par', x: xs[0] }
    }
    if (t === '⟨') { const xs = [sum()]; while (peek() === ',') { take(); xs.push(sum()) } need('⟩'); return { k: 'vec', xs } }
    if (t === '|') { bars++; const x = sum(); bars--; need('|'); return { k: 'abs', x } }
    if (t === '[') {
      const saved = bars, rows: Ex[][] = [[(bars = 0, sum())]]
      while (peek() === ',' || peek() === ';') { if (take() === ';') rows.push([]); rows.at(-1)!.push(sum()) }
      bars = saved
      if (peek() === ')' && rows.length === 1 && rows[0].length === 2) { take(); return { k: 'span', xs: [rows[0][0], rows[0][1]], shut: [true, false] } }
      need(']')
      if (rows.some((r) => r.length !== rows[0].length)) throw new Error(`rows of different lengths in "${src}"`)
      return { k: 'mat', rows }
    }
    const series = SIGMA.exec(`${t} `), end = (x: string): Ex => (x === 'infinity' ? { k: 'sym', s: '∞' } : parse(x)), limit = LIMIT.exec(`${t} `), integral = INTEGRAL.exec(`${t} `)
    if (limit) return { k: 'lim', v: limit[2], to: end(limit[3]), ...(limit[1] ? { side: limit[1] as 'left' | 'right' } : {}), x: product() }
    if (integral) { const x = bareOnce(atom()); need('d'); return { k: 'int', v: take() ?? '', ...(integral[1] ? { ends: [end(integral[1]), end(integral[2])] as [Ex, Ex] } : {}), x } }
    if (t.startsWith('d/d')) return { k: 'deriv', v: t[3], x: bareOnce(atom()) }
    if (series) { return { k: 'sigma', v: series[1], from: end(series[2]), to: end(series[3]), x: product() } }
    if (isTrig(t)) {
      // sin^2 x is (sin x)^2, and sin^(−1) x is arcsin x.
      const sup = peek(), e = sup === '²' || sup === '³' ? (take(), num(sup === '²' ? 2 : 3)) : sup === '^' ? (take(), bareOnce(peek() === '−' ? (take(), { k: 'sum', xs: [{ sign: '−', x: atom() }] }) : atom())) : null
      const back = e !== null && write(e) === '−1', x = peek() === '(' ? atom() : angle(), f: Ex = { k: 'trig', f: (back && !/^(arc|csc|sec|cot)/.test(t) ? `arc${t}` : t) as Trig, x: bareOnce(x) }
      return e && !back ? { k: 'pow', x: f, e } : f
    }
    if (t === 'log' || t === 'ln') {
      const b: Ex = t === 'ln' ? sym('e') : peek() === '_' ? (take(), bareOnce(atom())) : num(10)
      return { k: 'log', b, x: bareOnce(peek() === '(' ? atom() : power()) }
    }
    if (t === '√' || t.startsWith('root')) { const x = atom(); return { k: 'root', n: t === '√' ? 2 : Number(t.slice(4)), x: bareOnce(x) } }
    throw new Error(`unexpected ${t} in "${src}"`)
  }
  /** What a trig function with no parentheses takes: one letter or number, and what a number or π is right in front of. sin 2πx is sin(2πx). */
  const angle = (): Ex => {
    const xs = [power()]
    for (let y = xs[0]; (y.k === 'num' || (y.k === 'sym' && y.s === 'π')) && /^[a-zA-Zπθ]$/.test(peek() ?? ''); y = xs.at(-1)!) xs.push(power())
    return xs.length === 1 ? xs[0] : { k: 'prod', xs, ops: xs.slice(1).map((): Times => '') }
  }
  const power = (): Ex => {
    let x = atom()
    for (;;) {
      const t = peek()
      if (t === '°') { take(); x = { k: 'deg', x }; continue }
      if (t === "'") { take(); x = { k: 'prime', x }; continue }
      if (t === '²' || t === '³') { take(); x = { k: 'pow', x, e: num(t === '²' ? 2 : 3) } } else if (t === '^') {
        take()
        if (peek() === '−') { take(); x = { k: 'pow', x, e: { k: 'sum', xs: [{ sign: '−', x: atom() }] } } } else x = { k: 'pow', x, e: bareOnce(atom()) }
      } else return x
    }
  }
  const factor = (): Ex => {
    let x = power()
    while (peek() === '/') { take(); x = { k: 'frac', a: bareOnce(x), b: bareOnce(power()) } }
    return x
  }
  const starts = (t: string | undefined) => t !== undefined && (/^(\d|[a-zA-Zπθ?∞]$|√|\(|\[|⟨|root|log$|ln$|sum from|limit |integral |d\/d)/.test(t) || isTrig(t) || (t === '|' && bars === 0))
  const product = (): Ex => {
    const xs = [factor()], ops: Times[] = []
    for (;;) {
      const t = peek()
      if (t === '×' || t === '·' || t === '÷') { take(); ops.push(t); xs.push(factor()) } else if (starts(t)) { ops.push(''); xs.push(factor()) } else break
    }
    return xs.length === 1 ? xs[0] : { k: 'prod', xs, ops }
  }
  const isSign = (t: string | undefined): t is Sign => t === '+' || t === '−' || t === '±'
  const sum = (): Ex => {
    const xs: { sign: Sign; x: Ex }[] = [], lead = peek(), signed = isSign(lead)
    if (signed) take()
    xs.push({ sign: signed ? lead : '+', x: product() })
    for (let t = peek(); isSign(t); t = peek()) { take(); xs.push({ sign: t, x: product() }) }
    return xs.length === 1 && xs[0].sign === '+' ? xs[0].x : { k: 'sum', xs }
  }
  /** Sets with "and" or "or" between them. Between anything else, "or" parts one answer from the next. */
  const joined = (): Ex => {
    let x = sum()
    for (let op = peek(); setLike(x) && (op === 'and' || op === 'or'); op = peek()) { take(); const y = sum(); x = { k: 'sets', op, xs: x.k === 'sets' && x.op === op ? [...x.xs, y] : [x, y] } }
    return x
  }
  const relation = (): Ex => {
    const xs = [joined()], ops: Rel[] = []
    if (peek() === '≡') { take(); const y = sum(); need('mod'); return { k: 'mod', xs: [xs[0], y], m: sum() } }
    while (RELS.has(peek() ?? '')) { ops.push(take() as Rel); xs.push(sum()) }
    return ops.length ? { k: 'rel', xs, ops } : xs[0]
  }
  const xs = [relation()]
  const sep = peek() === 'or' ? 'or' : ','
  while (peek() === sep) { take(); xs.push(relation()) }
  if (i !== toks.length) throw new Error(`"${src}" goes on after it should end`)
  return xs.length === 1 ? xs[0] : { k: 'list', xs, sep }
}

export const tryParse = (src: string): Ex | null => { try { return parse(src) } catch { return null } }

const setLike = (x: Ex): boolean => (x.k === 'sym' && /^[A-Z]$/.test(x.s)) || x.k === 'sets' || x.k === 'not' || (x.k === 'par' && setLike(x.x))
const bareOnce = (x: Ex): Ex => (x.k === 'par' ? x.x : x)
/** Without the brackets around the whole of it. */
export const bare = (x: Ex): Ex => (x.k === 'par' ? bare(x.x) : x)
export const num = (n: number | bigint | string): Ex => ({ k: 'num', s: String(n) })
export const sym = (s: string): Ex => ({ k: 'sym', s })

// ---------- writing ----------

const simple = (x: Ex) => x.k === 'num' || x.k === 'sym'
/** Holds together beside a slash without brackets: x^2/3, √5/2. */
const tight = (x: Ex) => simple(x) || x.k === 'log' || (x.k === 'pow' && (simple(x.x) || x.x.k === 'par')) || (x.k === 'root' && x.n === 2)
/** sin^2 x: a trig function to a whole power. */
const trigPower = (x: Ex): x is Ex & { k: 'pow'; x: Ex & { k: 'trig' } } => x.k === 'pow' && x.x.k === 'trig' && x.e.k === 'num'
const trigged = (x: Ex) => x.k === 'trig' || trigPower(x)
const wrap = (x: Ex, ok: boolean) => (ok ? write(x) : `(${write(x)})`)

/** The same notation back, with brackets wherever leaving them out would change the meaning. */
export function write(x: Ex): string {
  switch (x.k) {
    case 'num': return x.s
    case 'sym': return x.s === '∞' ? 'infinity' : x.s
    case 'mat': return `[${x.rows.map((r) => r.map(write).join(', ')).join('; ')}]`
    case 'sigma': return `sum from ${x.v} = ${write(x.from)} to ${write(x.to)} of ${wrap(x.x, x.x.k !== 'sum')}`
    case 'lim': return `limit ${x.side ? `from the ${x.side} ` : ''}as ${x.v} goes to ${write(x.to)} of ${wrap(x.x, x.x.k !== 'sum')}`
    case 'int': return `integral ${x.ends ? `from ${write(x.ends[0])} to ${write(x.ends[1])} ` : ''}of (${write(x.x)}) d${x.v}`
    case 'deriv': return `d/d${x.v} (${write(x.x)})`
    case 'prime': return `${wrap(x.x, simple(x.x))}'`
    case 'trig': return x.f + argument(x.x)
    case 'vec': return `⟨${x.xs.map(write).join(', ')}⟩`
    case 'deg': return `${wrap(x.x, simple(x.x))}°`
    case 'log': return `${logName(x.b, (b) => `_${wrap(b, simple(b))}`)}(${write(x.x)})`
    case 'span': return `${x.shut[0] ? '[' : '('}${x.xs.map(write).join(', ')}${x.shut[1] ? ']' : ')'}`
    case 'sets': return x.xs.map((y) => wrap(y, y.k !== 'sets')).join(` ${x.op} `)
    case 'not': return `not ${wrap(x.x, simple(x.x) || x.x.k === 'par')}`
    case 'braces': return `{${x.xs.map(write).join(', ')}}`
    case 'mod': return `${write(x.xs[0])} ≡ ${write(x.xs[1])} mod ${write(x.m)}`
    case 'mixed': return `${x.w} ${x.a}/${x.b}`
    case 'par': return `(${write(x.x)})`
    case 'pair': return `(${x.xs.map(write).join(', ')})`
    case 'abs': return `|${write(x.x)}|`
    case 'frac': return `${wrap(x.a, tight(x.a))}/${wrap(x.b, tight(x.b))}`
    case 'pow': return trigPower(x) ? `${x.x.f}^${write(x.e)}${argument(x.x.x)}` : `${wrap(x.x, simple(x.x) || x.x.k === 'par' || x.x.k === 'abs')}^${wrap(x.e, simple(x.e))}`
    case 'root': return x.n === 2 ? `√${wrap(x.x, simple(x.x))}` : `${x.n === 3 ? 'cube' : ordinal(x.n)} root of (${write(x.x)})`
    case 'sum': return x.xs.map(({ sign, x: t }, i) => `${i ? ` ${sign} ` : sign === '+' ? '' : sign}${wrap(t, t.k !== 'sum' && t.k !== 'rel')}`).join('')
    case 'prod': return x.xs.map((f, i) => {
      const touching = x.ops[i] === '' || x.ops[i - 1] === ''
      const text = wrap(f, f.k !== 'sum' && f.k !== 'prod' && f.k !== 'mixed' && !(f.k === 'frac' && touching))
      return `${i ? (x.ops[i - 1] === '' ? (trigged(f) || trigged(x.xs[i - 1]) ? ' ' : '') : ` ${x.ops[i - 1]} `) : ''}${text}`
    }).join('')
    case 'rel': return x.xs.map((s, i) => `${i ? ` ${x.ops[i - 1]} ` : ''}${write(s)}`).join('')
    case 'list': return x.xs.map(write).join(x.sep === 'or' ? ' or ' : ', ')
  }
}
/** What a trig function is of: " x", " 30°", "(2x)". A number or π alone keeps its parentheses, so that it doesn't take in what comes after. */
const lone = (x: Ex) => x.k === 'deg' || (x.k === 'sym' && x.s !== 'π')
const argument = (x: Ex): string => (lone(x) ? ` ${write(x)}` : `(${write(x)})`)
/** ln, log, or log with its base. */
const logName = (b: Ex, base: (b: Ex) => string): string => (b.k === 'sym' && b.s === 'e' ? 'ln' : b.k === 'num' && b.s === '10' ? 'log' : `log${base(b)}`)
const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : 'th'}`

/** 12000 as 12,000; the digits after a point stay as they are. */
const grouped = (s: string, comma: string) => { const [w, part] = s.split('.'); return w.replace(/\B(?=(\d{3})+(?!\d))/g, comma) + (part === undefined ? '' : `.${part}`) }
/** For reading as text: small 2s and 3s raised, other powers left as x^5 (the fonts have no higher ones), commas in long numbers, and words where the fonts have no sign. */
export const pretty = (s: string): string => s.replace(/[{}]/g, '').replace(/ ≡ /g, ' is the same as ').replace(/\b(?=limit (?:as|from the) |integral (?:from|of) )/g, 'the ').replace(/'/g, '’').replace(/\^([23])(?![\d.])/g, (_, n: string) => (n === '2' ? '²' : '³')).replace(/\d+(\.\d+)?/g, (n) => grouped(n, ','))

const REL_TEX: Record<Rel, string> = { '=': '=', '<': '<', '>': '>', '≤': '\\le ', '≥': '\\ge ' }
const TIMES_TEX: Record<Times, string> = { '': '', '×': '\\times ', '·': '\\cdot ', '÷': '\\div ' }
const SIGN_TEX: Record<Sign, string> = { '+': '+', '−': '-', '±': '\\pm ' }
/** Taller than a line of text, so its brackets grow. */
const tall = (x: Ex): boolean => x.k === 'frac' || x.k === 'mixed'
  || ('x' in x && typeof x.x === 'object' && tall(x.x as Ex)) || (x.k === 'sum' && x.xs.some((t) => tall(t.x))) || ((x.k === 'prod' || x.k === 'rel') && x.xs.some(tall))
const fence = (x: Ex, l: string, r: string, small: boolean) => (tall(x) ? `\\left${l}${tex(x, small)}\\right${r}` : `${l}${tex(x, small)}${r}`)
const texWrap = (x: Ex, ok: boolean, small: boolean) => (ok ? tex(x, small) : fence(x, '(', ')', small))
const numTex = (s: string) => grouped(s, '{,}')
/** Brackets the notation needs around a fraction and the page doesn't: (1/2)x is shown as ½x. Kept after a number, where 2(1/2) would look like a mixed one. */
const shown = (xs: readonly Ex[], i: number): Ex => { const x = xs[i]; return x.k === 'par' && x.x.k === 'frac' && (i === 0 || !/[\d]$/.test(write(xs[i - 1]))) ? x.x : x }
const symTex = (s: string) => (s === 'π' ? '\\pi ' : s === 'θ' ? '\\theta ' : s === '∞' ? '\\infty ' : s)

/** Written as an interval: "or" between two of these is drawn as ∪. */
const stretched = (x: Ex): boolean => x.k === 'span' || (x.k === 'pair' && x.xs.length === 2) || (x.k === 'mat' && x.rows.length === 1 && x.rows[0].length === 2)
/** TeX for KaTeX. `small` is inside a fraction or a power, where fractions shrink. */
export function tex(x: Ex, small = false): string {
  const f = small ? '\\frac' : '\\dfrac'
  switch (x.k) {
    case 'num': return numTex(x.s)
    case 'sym': return symTex(x.s)
    case 'mat': return `\\begin{bmatrix}${x.rows.map((r) => r.map((t) => tex(t, true)).join('&')).join('\\\\')}\\end{bmatrix}`
    case 'sigma': return `{\\displaystyle\\sum_{${x.v}=${tex(x.from, true)}}^{${tex(x.to, true)}}}${texWrap(x.x, x.x.k !== 'sum', small)}`
    case 'lim': return `{\\displaystyle\\lim_{${x.v}\\to ${tex(x.to, true)}${x.side ? `^{${x.side === 'left' ? '-' : '+'}}` : ''}}}${texWrap(x.x, x.x.k !== 'sum', small)}`
    case 'int': return `{\\displaystyle\\int${x.ends ? `_{${tex(x.ends[0], true)}}^{${tex(x.ends[1], true)}}` : ''}}${texWrap(x.x, x.x.k !== 'sum', small)}\\,d${x.v}`
    case 'deriv': return `${f}{d}{d${x.v}}${fence(x.x, '(', ')', small)}`
    case 'prime': return `${texWrap(x.x, simple(x.x), small)}'`
    case 'trig': return `\\${x.f} ${texWrap(x.x, lone(x.x), small)}`
    case 'vec': return `${x.xs.some(tall) ? '\\left' : ''}\\langle ${x.xs.map((t) => tex(t, small)).join(',\\,')}${x.xs.some(tall) ? '\\right' : ''}\\rangle `
    case 'log': return `\\${logName(x.b, (b) => `_{${tex(b, true)}}`)}${fence(x.x, '(', ')', small)}`
    case 'span': return `${x.shut[0] ? '[' : '('}${x.xs.map((t) => tex(t, small)).join(',\\,')}${x.shut[1] ? ']' : ')'}`
    case 'deg': return `${texWrap(x.x, simple(x.x), small)}^{\\circ}`
    case 'sets': return x.xs.map((y) => texWrap(y, y.k !== 'sets', small)).join(x.op === 'and' ? '\\cap ' : '\\cup ')
    case 'not': return `${texWrap(x.x, simple(x.x) || x.x.k === 'par', small)}'`
    case 'braces': return `\\{${x.xs.map((y) => tex(y, small)).join(',\\,')}\\}`
    case 'mod': return `${tex(x.xs[0], small)}\\equiv ${tex(x.xs[1], small)}\\pmod{${tex(x.m, small)}}`
    case 'mixed': return `${x.w}${f}{${x.a}}{${x.b}}`
    case 'par': return fence(x.x, '(', ')', small)
    case 'pair': return `${x.xs.some(tall) ? '\\left(' : '('}${x.xs.map((t) => tex(t, small)).join(',\\,')}${x.xs.some(tall) ? '\\right)' : ')'}`
    case 'abs': return fence(x.x, '|', '|', small)
    case 'frac': return `${f}{${tex(x.a, true)}}{${tex(x.b, true)}}`
    case 'pow': return trigPower(x) ? `\\${x.x.f}^{${tex(x.e, true)}} ${texWrap(x.x.x, lone(x.x.x), small)}` : `${texWrap(x.x, simple(x.x) || x.x.k === 'par' || x.x.k === 'abs', small)}^{${tex(x.e, true)}}`
    case 'root': return `\\sqrt${x.n === 2 ? '' : `[${x.n}]`}{${tex(x.x, small)}}`
    case 'sum': return x.xs.map(({ sign, x: t }, i) => `${i || sign !== '+' ? SIGN_TEX[sign] : ''}${texWrap(t, t.k !== 'sum' && t.k !== 'rel', small)}`).join('')
    case 'prod': return x.xs.map((_, i) => shown(x.xs, i)).map((t, i) => `${i ? TIMES_TEX[x.ops[i - 1]] : ''}${texWrap(t, t.k !== 'sum' && t.k !== 'prod' && t.k !== 'mixed', small)}`).join('')
    case 'rel': return x.xs.map((s, i) => `${i ? REL_TEX[x.ops[i - 1]] : ''}${tex(s, small)}`).join('')
    case 'list': return x.xs.map((t) => tex(t, small)).join(x.sep === 'or' ? (x.xs.every(stretched) ? '\\cup\\allowbreak ' : '\\text{ or }\\allowbreak ') : ',\\;\\allowbreak ')
  }
}

// ---------- sentences with math in them ----------

/**
 * A sentence with its math in backticks: "Factor `x^2 + 5x + 6`." Prompts,
 * worked lines and notes that need it are written this way. A backtick can't
 * be in any other text the app has, so plain sentences pass through untouched.
 */
export type Markup = string
export type Piece = { text: string } | { math: string }
export const pieces = (s: Markup): Piece[] => s.split('`').map((t, i): Piece => (i % 2 ? { math: t } : { text: t })).filter((p) => ('text' in p ? p.text : p.math) !== '')
export const hasMath = (s: Markup): boolean => s.includes('`')
/** The sentence as plain text: what's logged, checked, shown while the display font loads, and read if it can't. */
export const plainText = (s: Markup): string => (hasMath(s) ? pieces(s).map((p) => ('text' in p ? p.text : pretty(p.math))).join('') : s)
