// Every made question of Chemistry, worked out again from what's printed: atoms
// counted by writing each one out, equations balanced by trying numbers, sums
// done in another order. It shares nothing with formula.ts. Test code.

import { type Checkers, type Printed } from '../plain/check/read.ts'

const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
const near = (x: number, places = 0): number => Math.round(x * 10 ** places + 1e-7) / 10 ** places
/** The whole number that comes closest. */
const closest = (miss: (n: number) => number): number => { let n = 0; while (Math.abs(miss(n + 1)) < Math.abs(miss(n)) || n === 0) { n++; if (n > 1e6) throw new Error('none') } return n }

/** Every element by name. */
const EL: Readonly<Record<string, string>> = { hydrogen: 'H', helium: 'He', lithium: 'Li', carbon: 'C', nitrogen: 'N', oxygen: 'O', fluorine: 'F', neon: 'Ne', sodium: 'Na', magnesium: 'Mg', aluminum: 'Al', silicon: 'Si', phosphorus: 'P', sulfur: 'S', chlorine: 'Cl', potassium: 'K', calcium: 'Ca', iron: 'Fe', copper: 'Cu', zinc: 'Zn', silver: 'Ag', gold: 'Au' }
const ION: Readonly<Record<string, string>> = { fluoride: 'F', chloride: 'Cl', bromide: 'Br', oxide: 'O', sulfide: 'S', hydroxide: 'OH', sulfate: 'SO4', phosphate: 'PO4' }
const big = (s: string): string => s.replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080))
const small = (s: string): string => s.replace(/\d/g, (c) => String.fromCharCode(0x2080 + Number(c)))

/** A formula written out one atom at a time: H₂O is H, H, O. */
function atoms(f: string): string[] {
  const s = big(f); let at = 0
  const count = () => { let d = ''; while (s[at] >= '0' && s[at] <= '9') d += s[at++]; return d ? Number(d) : 1 }
  const group = (): string[] => {
    const out: string[] = []
    while (at < s.length && s[at] !== ')') {
      let unit: string[]
      if (s[at] === '(') { at++; unit = group(); at++ } else { let el = s[at++]; if (s[at] >= 'a' && s[at] <= 'z') el += s[at++]; if (!/^[A-Z]/.test(el)) throw new Error(`${f}: ${el}`); unit = [el] }
      for (let n = count(); n > 0; n--) out.push(...unit)
    }
    return out
  }
  return group()
}
const howMany = (f: string, el: string): number => atoms(f).filter((x) => x === el).length
type Term = [number, string]
/** "2 H₂ + O₂ → 2 H₂O" as its two sides. A blank counts as NaN. */
function sides(line: string): [Term[], Term[]] {
  const side = (s: string): Term[] => s.split(' + ').map((t) => { const w = t.trim().split(' '); return w.length > 1 ? [w[0] === '__' ? NaN : Number(w[0]), w[1]] : [1, w[0]] })
  const [l, r] = line.split(' → '); return [side(l), side(r)]
}
const bag = (ts: readonly Term[]): string => ts.flatMap(([n, f]) => Array.from({ length: n }, () => atoms(f)).flat()).sort().join(' ')
const balanced = ([l, r]: [Term[], Term[]]): boolean => bag(l) === bag(r)
const equation = (q: Printed): [Term[], Term[]] => sides(q.all.split('\n').find((l) => l.includes(' → '))!.replace(/^.*?: /, ''))
/** The smallest numbers that balance it, by trying them all. */
const KNOWN = new Map<string, number[]>()
function solve(line: string): number[] {
  const had = KNOWN.get(line); if (had) return had
  const [l, r] = sides(line), all = [...l, ...r].map(([, f]) => f), els = [...new Set(all.flatMap(atoms))], grid = all.map((f, i) => els.map((el) => howMany(f, el) * (i < l.length ? 1 : -1)))
  let best: number[] | null = null
  const go = (ns: number[]) => {
    if (best && ns.reduce((a, b) => a + b, 0) >= best.reduce((a, b) => a + b, 0)) return
    if (ns.length === all.length) { if (els.every((_, e) => ns.reduce((s, n, i) => s + n * grid[i][e], 0) === 0)) best = ns; return }
    for (let n = 1; n <= 7; n++) go([...ns, n])
  }
  go([]); KNOWN.set(line, best!); return best!
}
/** What cancels, by adding one at a time to whichever side is behind. */
function cancels(plus: number, minus: number): [number, number] { let x = 1, y = 1; while (x * plus !== y * minus) { if (x * plus < y * minus) x++; else y++ } return [x, y] }
const put = (a: string, x: number, b: string, y: number): string => small(`${a}${x > 1 ? x : ''}${y > 1 ? (atoms(b).length > 1 ? `(${b})${y}` : `${b}${y}`) : b}`)
/** The number and formula after "of": "6 moles of H₂". */
const moles = (q: Printed): Map<string, number> => new Map([...q.all.matchAll(/(\d+) moles? of ([A-Z(][A-Za-z₀-₉()]*)/g)].map((m) => [m[2], Number(m[1])]))
/** How many whole rounds of a recipe there's enough for. */
const rounds = (l: readonly Term[], have: Map<string, number>): number => { let n = 0; while (l.every(([k, f]) => have.get(f)! >= k * (n + 1))) n++; return n }

const GRID = (q: Printed) => q.code.map((l) => l.split(/ +/).filter(Boolean))
const spot = (g: string[][], el: string): [number, number] => { const y = g.findIndex((r) => r.includes(el)); return [y, g[y].indexOf(el)] }
const METAL = /^(sodium|potassium|magnesium|calcium|lithium)/i
/** Typed in again from the pages in data/lessons/chemistry.json. */
const SOURNESS: Readonly<Record<string, number>> = { 'Lemon juice': 2.3, 'Apple juice': 3.7, Tomatoes: 4.6, Milk: 6.5, Seawater: 8.1, 'An antacid': 10, 'Laundry bleach': 12.6 }
/** "Magnesium ions are 2+": the number with that sign. */
const plus = (s: string) => Number(/(\d)\+/.exec(s)![1]), minus = (s: string) => Number(/(\d)−/.exec(s)![1])
const PREFIXES = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa']
function fromName(name: string): string {
  return name.split(' ').map((w) => {
    // The end of a count is dropped before "oxide": monoxide, tetroxide.
    const n = PREFIXES.findIndex((p) => p && (w.startsWith(p) || w === `${p.slice(0, -1)}oxide`)), root = n > 0 ? w.slice(w.endsWith('oxide') ? -5 : PREFIXES[n].length) : w
    const el = EL[root] ?? { oxide: 'O', chloride: 'Cl', fluoride: 'F', sulfide: 'S' }[root]
    if (!el) throw new Error(w)
    return `${el}${n > 1 ? small(String(n)) : ''}`
  }).join('')
}
const alkane = (q: Printed): string => /C[₀-₉]*H[₀-₉]+/.exec(q.all)![0]
const last = (q: Printed): number => q.nums.at(-1)!

export const CHECK_CHEMISTRY: Checkers = {
  'sci.chem.phases/warm': ({ nums: [, , , m, from, to] }) => { let tenths = 0; for (let d = from; d < to; d++) tenths += 42 * m; return near(tenths / 10) },
  'sci.chem.phases/dry': ({ nums: [m, , each, p] }) => closest((t) => t * 60 * p - m * each),
  'sci.chem.phases/altitude': ({ nums }) => { let f = 212; for (let h = 0; h < last({ nums } as Printed); h += 500) f--; return f },
  'sci.chem.atoms/neutrons': ({ nums: [z, a] }) => { let n = 0; while (z + n < a) n++; return n },
  'sci.chem.atoms/average': ({ nums: [p, a, b] }) => b - (b - a) * p / 100,
  'sci.chem.atoms/model': ({ nums: [mm] }) => mm / 1000 * 50_000,
  'sci.chem.atoms/name': (q) => { const [, z, n] = /has (\d+) protons and (\d+)/.exec(q.all)!, r = q.rows.find((x) => x[1] === z)!; return `${r[0].toLowerCase()}-${Number(z) + Number(n)}` },
  'sci.chem.table/outer': (q) => spot(GRID(q), /does (\w+) have/.exec(q.all)![1])[1] + 1,
  'sci.chem.table/between': (q) => { const [, x, y] = /weighs ([\d.]+) units, and one of \w+ weighs ([\d.]+)\./.exec(q.all)!; return near((Number(x) * 10 + Number(y) * 10) / 20, 1) },
  'sci.chem.table/alike': (q) => { const g = GRID(q), at = spot(g, /electrons as (\w+)\?/.exec(q.all)![1])[1]; return q.options.filter((o) => spot(g, o)[1] === at) },
  'sci.chem.table/bigger': (q) => { const g = GRID(q), [a, b] = q.options, [ya, xa] = spot(g, a), [yb, xb] = spot(g, b); if (ya !== yb && xa !== xb) throw new Error('neither a row nor a column'); return ya === yb ? (xa < xb ? a : b) : ya > yb ? a : b },
  'sci.chem.ions/electrons': (q) => { const m = /ion [A-Z][a-z]?([²³]?)([⁺⁻])/.exec(q.all)!, c = { '': 1, '²': 2, '³': 3 }[m[1] as '']; return m[2] === '⁺' ? q.nums[0] - c : q.nums[0] + c },
  'sci.chem.ions/charge': ({ nums: [p, e] }) => (p > e ? `${p - e}+` : `${e - p}-`),
  'sci.chem.ions/full': ({ nums: [n] }) => (n < 8 - n ? `${n}+` : `${8 - n}-`),
  'sci.chem.bonds/bonds': ({ nums: [n] }) => { let k = 0; while (n + k < 8) k++; return k },
  'sci.chem.bonds/chain': ({ nums: [n] }) => { let free = 0; for (let c = 1; c <= n; c++) free += 4 - (c > 1 ? 1 : 0) - (c < n ? 1 : 0); return free },
  'sci.chem.bonds/which': (q) => one(q, METAL.test(q.all) ? /handed/ : /shared/),
  'sci.chem.solids/probe': (q) => one(q, /melted|salt water|copper|foil|graphite/.test(q.all) ? /^Yes/ : /^No/),
  'sci.chem.solids/karat': (q) => near(Number(/weighs ([\d.]+)/.exec(q.all)![1]) / 24 * q.nums[0], 1),
  'sci.chem.solids/mix': ({ nums: [tin, kg] }) => kg - kg * tin / 100,
  'sci.chem.water/freeze': ({ nums: [ml] }) => closest((v) => v * 0.92 - ml),
  'sci.chem.water/copper': (q) => { const [, j, m] = /put ([\d,]+) joules into ([\d,]+) grams/.exec(q.all)!, n = (s: string) => Number(s.replace(/,/g, '')); return closest((d) => d * n(m) * 0.4 - n(j)) },
  'sci.chem.water/berg': ({ nums: [v] }) => v - v / 10 * 9,
  'sci.chem.dissolving/bottom': ({ nums: [, , m, v] }) => { let left = m; for (let x = 0; x < v; x += 100) left -= 36; return left },
  'sci.chem.dissolving/candy': ({ nums }) => { const v = nums[5]; return 487 * v / 100 - 179 * v / 100 },
  'sci.chem.dissolving/sea': ({ nums: [each, l] }) => each * l,
  'sci.chem.formulas/atoms': (q) => { const m = /^(?:(\d+) )?(\S+) \(/.exec(q.all)!, el = EL[/How many (\w+) atoms/.exec(q.all)![1]]; return bag([[Number(m[1] ?? 1), m[2]]]).split(' ').filter((x) => x === el).length },
  'sci.chem.formulas/all': (q) => atoms(/^(\S+) \(/.exec(q.all)![1]).length,
  'sci.chem.formulas/named': (q) => fromName(/formula of ([a-z ]+)\./.exec(q.all)![1]),
  'sci.chem.names/formula': (q) => { const [, a, b] = /formula of (\w+) (\w+)\./.exec(q.all)!, [x, y] = cancels(plus(q.all), minus(q.all)); return put(EL[a], x, ION[b], y) },
  'sci.chem.names/group': (q) => { const [, a, b] = /formula of (\w+) (\w+)\./.exec(q.all)!, [x, y] = cancels(plus(q.all), minus(q.all)); return put(EL[a], x, ION[b], y) },
  'sci.chem.names/roman': (q) => { const [, a, n, b] = /formula of (\w+)\((I+)\) (\w+)\./.exec(q.all)!, [x, y] = cancels(n.length, minus(q.all)); return put(EL[a], x, ION[b], y) },
  'sci.chem.names/back': (q) => { const all = atoms(/the formula (\S+)\./.exec(q.all)![1]), o = all.filter((x) => x === 'O').length; return 2 * o / (all.length - o) },
  'sci.chem.names/pieces': (q) => { const p = plus(q.all), m = minus(q.all), n = Number(/It has (\d+)/.exec(q.all)![1]); let k = 0, left = n * p; while (left > 0) { left -= m; k++ } return k },
  'sci.chem.balance/blank': (q) => { const [l, r] = equation(q), fill = (ts: Term[], n: number): Term[] => ts.map(([k, f]) => [Number.isNaN(k) ? n : k, f]); for (let n = 1; n < 12; n++) if (balanced([fill(l, n), fill(r, n)])) return n; throw new Error('none') },
  'sci.chem.balance/count': (q) => { const [l] = equation(q), el = EL[/How many (\w+) atoms/.exec(q.all)![1]]; return bag(l).split(' ').filter((x) => x === el).length },
  'sci.chem.balance/balance': (q) => solve(q.all.split('\n')[0].replace(/__ /g, '')).join(' '),
  'sci.chem.balance/which': (q) => q.options.filter((o) => balanced(sides(o))),
  'sci.chem.types/pattern': (q) => { const [l, r] = equation(q), lone = (ts: Term[]) => ts.filter(([, f]) => new Set(atoms(f)).size === 1).length; return one(q, r.length === 1 ? /join/ : l.length === 1 ? /breaks/ : lone(l) === 1 && lone(r) === 1 ? /place/ : /swap/) },
  'sci.chem.types/hidden': (q) => {
    const [l, r] = q.all.split('\n')[0].split(' → '), left = bag(sides(`${l} → H₂`)[0]).split(' '), known = r.replace(/ ?\+? ?__$/, '')
    if (known) for (const x of bag(sides(`${known} → H₂`)[0]).split(' ')) left.splice(left.indexOf(x), 1)
    const found = ['AgCl', 'NaCl', 'BaSO4', 'CaCO3', 'KBr', 'FeSO4', 'MgCl2', 'ZnCl2', 'CaO', 'Ca(OH)2', 'Na2CO3'].filter((f) => atoms(f).sort().join(' ') === left.join(' '))
    if (found.length !== 1) throw new Error(left.join(' ')); return small(found[0])
  },
  'sci.chem.types/gas': ({ nums: [m, g] }) => near((m * 10 - g * 10) / 10, 1),
  'sci.chem.types/gain': ({ nums: [m, all] }) => near(all - m, 1),
  'sci.chem.mole/weigh': (q) => { const f = /mole of (\S+) \(/.exec(q.all)![1], w = new Map(q.rows.map(([n, x]) => [EL[n.toLowerCase()], Number(x)])); return atoms(f).reduce((s, el) => s + w.get(el)!, 0) },
  'sci.chem.mole/to-moles': ({ nums: [m, g] }) => { let n = 0; while (n * m < g) n += 0.5; return n },
  'sci.chem.mole/to-grams': ({ nums: [m, n] }) => m * n,
  'sci.chem.mole/share': (q) => { const [, all, part] = /weighs ([\d.]+) grams, and ([\d.]+) of/.exec(q.all)!; return near(100 / (Number(all) / Number(part))) },
  'sci.chem.mole/more': (q) => { const [, a, b] = q.rows; if (a[2] !== b[2]) throw new Error('not the same weight'); return one(q, new RegExp(`^The ${(Number(a[1]) < Number(b[1]) ? a : b)[0].toLowerCase()}$`)) },
  'sci.chem.recipes/need': (q) => { const [l, r] = equation(q), [, want, n, have] = /moles of (\S+) go with (\d+) moles of (\S+)\?/.exec(q.all)!, of = (f: string) => [...l, ...r].find((t) => t[1] === f)![0]; return Number(n) / of(have) * of(want) },
  'sci.chem.recipes/limit': (q) => { const [l, r] = equation(q), want = /How many moles of (\S+) do/.exec(q.all)![1]; return rounds(l, moles(q)) * r.find((t) => t[1] === want)![0] },
  'sci.chem.recipes/grams': (q) => {
    const [l, r] = equation(q), m = /How many grams of (\S+) come from ([\d,.]+) grams of (\S+),/.exec(q.all)!, of = (ts: Term[], f: string) => ts.find((t) => t[1] === f)![0], w = (f: string) => q.row(`A mole of ${f}`)[0]
    return Number(m[2].replace(/,/g, '')) * (of(r, m[1]) * w(m[1])) / (of(l, m[3]) * w(m[3]))
  },
  'sci.chem.recipes/first': (q) => { const [l] = equation(q), have = moles(q), n = rounds(l, have), out = l.filter(([k, f]) => have.get(f)! - n * k < k && have.get(f)! - n * k === 0).map(([, f]) => f); if (out.length === 2) return one(q, /together/); if (out.length !== 1) throw new Error('none runs out evenly'); return out[0] },
  'sci.chem.strength/molar': ({ nums: [n, v] }) => n / v,
  'sci.chem.strength/becomes': ({ nums: [v, c, to] }) => near(v * c / to, 2),
  'sci.chem.strength/add': ({ nums: [c, v, want] }) => v * c / want - v,
  'sci.chem.strength/scoop': ({ nums: [each, v, c] }) => near(each * v * c, 1),
  'sci.chem.strength/now': (q) => {
    let stuff = 1, water = 1
    if (/wider/.test(q.all)) { /* the same */ } else if (/second jug/.test(q.all)) { stuff = 2; water = 2 } else if (/half away, then fill/.test(q.all)) { stuff = 0.5; water = 1 } else if (/pour half/.test(q.all)) { stuff = 0.5; water = 0.5 } else if (/again/.test(q.all)) water = 2; else if (/half the water is gone/.test(q.all)) water = 0.5; else throw new Error(q.all)
    return one(q, stuff === water ? /^Just/ : stuff < water ? /^Half/ : /^Twice/)
  },
  'sci.chem.gases/squeeze': ({ nums: [v, p, to] }) => near(v * p / to),
  'sci.chem.gases/kelvin': ({ nums: [c] }) => c + 273,
  'sci.chem.gases/warm': ({ nums: [from, p, to] }) => p / (from + 273) * (to + 273),
  'sci.chem.gases/double': (q) => { const [a, b] = q.nums, by = (b + 273) / (a + 273); if (b !== 2 * a) throw new Error('not twice'); return one(q, by > 1 && by < 1.5 ? /nowhere near/ : /^$/) },
  'sci.chem.acids/times': ({ nums: [a, b] }) => { let k = 1; for (let p = a; p < b; p++) k *= 10; return k },
  'sci.chem.acids/thin': ({ nums: [a, by] }) => { let ph = a, x = by; while (x > 1) { x /= 10; ph++ } return ph },
  'sci.chem.acids/cancel': (q) => { const n = Number(/(\d+) moles/.exec(q.all)![1]); return n + n },
  'sci.chem.acids/sour': (q) => [...q.options].sort((a, b) => SOURNESS[a] - SOURNESS[b]).join(' → '),
  'sci.chem.energy/net': (q) => { const line = /It breaks (.*), and makes (.*?)\. To/.exec(q.all)!, sum = (s: string) => s.split(' and ').reduce((t, x) => { const [n, b] = x.split(' '); return t + Number(n) * Number(q.rows.find((r) => r[0] === b)![1]) }, 0); return sum(line[2]) - sum(line[1]) },
  'sci.chem.energy/gap': (q) => { const [a, b] = q.nums; if (/left over/.test(q.all) !== b > a) throw new Error('heat goes the other way'); return Math.abs(b - a) },
  'sci.chem.energy/feel': (q) => one(q, q.row('Breaking')[0] < q.row('Making')[0] ? /warmer/ : /colder/),
  'sci.chem.speed/cut': ({ nums: [n] }) => { let faces = 0; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) faces += 6; return faces },
  'sci.chem.speed/tens': ({ nums: [step, from, t, to] }) => { let left = t; for (let c = from; c < to; c += step) left /= 2; return left },
  'sci.chem.speed/rate': ({ nums: [ml, s] }) => ml / s,
  'sci.chem.rust/heavier': (q) => { const m = Number(/A ([\d,]+)-gram/.exec(q.all)![1].replace(/,/g, '')); return m + m / 7 * 3 },
  'sci.chem.rust/swap': ({ nums: [gives, takes, n] }) => { let e = n * gives, k = 0; while (e >= takes) { e -= takes; k++ } if (e) throw new Error('some left'); return k },
  'sci.chem.rust/dip': (q) => { const list = q.code[0].split(', '), [, x, y] = /strip of (\w+) goes into water with dissolved (\w+) ions/.exec(q.all)!; return one(q, list.indexOf(x) < list.indexOf(y) ? /coat of/ : /stays/) },
  'sci.chem.batteries/gap': (q) => { const v = q.rows.map((r) => (r[1].startsWith('−') ? -1 : 1) * Number(r[1].replace('−', ''))); return near(Math.max(...v) - Math.min(...v), 2) },
  'sci.chem.batteries/row': (q) => { const want = Number(/about ([\d.]+) volts\?/.exec(q.all)![1]); let n = 0; while (n * 1.5 < want) n++; return n },
  'sci.chem.batteries/hours': (q) => { const [, each] = /draws (\d+)/.exec(q.all)!; let left = q.nums[0], h = 0; while (left > 0) { left -= Number(each); h++ } return h },
  'sci.chem.batteries/gives': (q) => { const v = (r: readonly string[]) => (r[1].startsWith('−') ? -1 : 1) * Number(r[1].replace('−', '')), [a, b] = q.rows; return v(a) < v(b) ? a[0] : b[0] },
  'sci.chem.soap/class': (q) => { const [, ml, mg] = /test (\d+) mL of tap water and find ([\d.]+)/.exec(q.all)!, per = near(Number(mg) / Number(ml) * 1000, 3); return per > 180 ? 'very hard' : per > 120 ? 'hard' : per > 60 ? 'moderately hard' : 'soft' },
  'sci.chem.soap/liter': ({ nums: [ml, mg] }) => near(mg / ml * 1000, 3),
  'sci.chem.soap/pipes': ({ nums: [l, mg, d] }) => { let g = 0; for (let i = 0; i < d; i++) g += l * mg; return g / 1000 },
  'sci.chem.cooking/celsius': (q) => { const f = Number(/says (\d+)/.exec(q.all)![1]); let c = 0; while (c * 9 / 5 + 32 < f) c++; return c },
  'sci.chem.cooking/puff': (q) => near(Number(/has ([\d.]+) grams/.exec(q.all)![1]) / 84 * 44, 1),
  'sci.chem.cooking/lose': ({ nums: [g, p] }) => near(g - g * p / 100, 2),
  'sci.chem.fuels/co2': (q) => { const c = Number(/with (\d+) grams/.exec(q.all)![1]); return near(c + c / 12 * 32, 2) },
  'sci.chem.fuels/trip': ({ nums: [mpg, , miles] }) => { let pounds = 0; for (let m = 0; m < miles; m += mpg) pounds += 20; return pounds },
  'sci.chem.fuels/water': (q) => howMany(alkane(q), 'H') / 2 * Number(/come from (\d+)/.exec(q.all)![1]),
  'sci.chem.fuels/oxygen': (q) => { const f = alkane(q), c = howMany(f, 'C'), h = howMany(f, 'H'); for (let o = 1; o < 60; o++) if (o * 2 === c * 2 + h / 2) return o * Number(/to burn (\d+)/.exec(q.all)![1]); throw new Error('none') },
}
