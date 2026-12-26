// Every made question of Biology, worked out again from what's printed: by
// counting, by trying each case, or from a list typed apart. Test code.

import { type Checkers, type Printed } from '../plain/check/read.ts'

const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has} in ${q.options.join(' / ')}`); return all[0] }
const times = (a: number, b: number): number => { let s = 0; for (let i = 0; i < b; i++) s += a; return s }
/** How many times b comes out of a, by taking it off. */
const into = (a: number, b: number): number => { let n = 0; while (a >= b - 1e-9) { a -= b; n++ } if (Math.abs(a) > 1e-6) throw new Error('left over'); return n }
const has = (q: Printed, re: RegExp): RegExpExecArray => { const m = re.exec(q.all); if (!m) throw new Error(`no ${re} in ${q.all}`); return m }

/** What's true of each thing to sort, by a few letters of it, kept apart from the lists the questions are made from. */
function sort(q: Printed, asked: readonly (readonly [RegExp, RegExp])[]): string[] {
  const hit = asked.filter(([ask]) => ask.test(q.all))
  if (hit.length !== 1) throw new Error(`${hit.length} readings of ${q.all}`)
  return q.options.filter((o) => hit[0][1].test(o))
}

// ---------- the code, typed again: each amino acid with its codons ----------

const ACIDS: Readonly<Record<string, string>> = {
  A: 'GCU GCC GCA GCG', R: 'CGU CGC CGA CGG AGA AGG', N: 'AAU AAC', D: 'GAU GAC', C: 'UGU UGC', Q: 'CAA CAG', E: 'GAA GAG', G: 'GGU GGC GGA GGG', H: 'CAU CAC', I: 'AUU AUC AUA', L: 'UUA UUG CUU CUC CUA CUG',
  K: 'AAA AAG', M: 'AUG', F: 'UUU UUC', P: 'CCU CCC CCA CCG', S: 'UCU UCC UCA UCG AGU AGC', T: 'ACU ACC ACA ACG', W: 'UGG', Y: 'UAU UAC', V: 'GUU GUC GUA GUG', '': 'UAA UAG UGA',
}
const meaning = (codon: string): string => { const m = Object.entries(ACIDS).filter(([, c]) => c.split(' ').includes(codon)); if (m.length !== 1) throw new Error(codon); return m[0][0] }
/** Read off the table on the screen, which has to agree with the one above. */
function reads(q: Printed, rna: string): string {
  let out = ''
  for (let i = 0; i + 3 <= rna.length; i += 3) {
    const codon = rna.slice(i, i + 3), row = q.rows.find((r) => r[0] === codon)
    if (!row || row[1] !== meaning(codon) || (row[2] === 'stop') !== (row[1] === '')) throw new Error(`the table is off at ${codon}`)
    if (row[2] === 'stop') return out
    out += row[1]
  }
  return out
}
const swap = (s: string, from: string, to: string): string => [...s.replace(/ /g, '')].map((x) => to[from.indexOf(x)]).join('')

// ---------- crosses, by counting pairs ----------

/** The share of pairs, in percent, that pass, taking one from each side. */
function pairs(a: string, b: string, ok: (two: string) => boolean): number { let n = 0, all = 0; for (const x of a) for (const y of b) { all++; if (ok(x + y)) n++ } return n * 100 / all }
/** "In cats, D gives a dark coat and hides d": which letter shows, and what it looks like. */
function trait(q: Printed) { const [, strong, shows, hidden, hides] = has(q, /, (\w) gives (.+?) and hides (\w), which gives (.+?)\./); return { strong, shows, hidden, hides } }
const wants = (q: Printed, t: ReturnType<typeof trait>) => { const asks = q.all.split('\n').at(-1)!, plain = (s: string) => s.replace(/ peas$/, ''); if (asks.includes(plain(t.shows)) === asks.includes(plain(t.hides))) throw new Error(asks); return asks.includes(plain(t.shows)) ? (two: string) => two.includes(t.strong) : (two: string) => !two.includes(t.strong) }
const blood = (q: Printed): [string, string] => { const m = [...q.all.matchAll(/has (?:two (\w) copies|one (\w) copy and one (\w) copy)/g)].map((x) => (x[1] ? x[1] + x[1] : x[2] + x[3])); if (m.length !== 2) throw new Error(q.all); return [m[0], m[1]] }
const type = (two: string): string => { const s = [...new Set(two.replace(/O/g, ''))].sort().join(''); return s || 'O' }
const GENOTYPES: Readonly<Record<string, readonly string[]>> = { A: ['AA', 'AO'], B: ['BB', 'BO'], AB: ['AB'], O: ['OO'] }

// ---------- cats ----------

function cats(q: Printed): { son: string[]; daughter: string[] } {
  const m = /mother is (orange and black|all orange|black)/.exec(q.all)![1], mum = { 'orange and black': 'Ob', 'all orange': 'OO', black: 'bb' }[m]!, dad = /father is orange/.test(q.all) ? 'O' : 'b'
  const look = (xs: string) => (/O/.test(xs) && /b/.test(xs) ? 'orange and black' : /O/.test(xs) ? 'all orange' : 'black')
  return { son: [...mum].map(look), daughter: [...mum].map((x) => look(x + dad)) }
}

// ---------- a drawn tree, read as lines on a page ----------

/** From each name, back along its line: the forks it goes through, the nearest first. */
function forks(code: readonly string[]): Map<string, string[]> {
  const at = (r: number, c: number) => code[r]?.[c] ?? ' ', out = new Map<string, string[]>()
  code.forEach((line, row) => {
    const m = /([A-Z][a-z]+)$/.exec(line); if (!m) return
    let r = row, c = m.index - 2
    const path: string[] = []
    for (;;) {
      while (c >= 0 && at(r, c) === '─') c--
      if (c < 0) break
      const step = at(r, c) === '┌' ? 1 : at(r, c) === '└' ? -1 : 0
      if (!step) throw new Error(`lost at ${r},${c} in\n${code.join('\n')}`)
      do r += step; while (at(r, c) === '│')
      if (at(r, c) !== '┤') throw new Error(`no fork at ${r},${c} in\n${code.join('\n')}`)
      path.push(`${r},${c}`); c--
    }
    out.set(m[1].toLowerCase(), path)
  })
  return out
}
const meet = (t: Map<string, string[]>, a: string, b: string): string => t.get(a)!.find((f) => t.get(b)!.includes(f))!

const yes = (q: Printed, name: string): boolean => q.rows.find((r) => r[0] === name)![2] === 'yes'

export const CHECK_BIOLOGY: Checkers = {
  'sci.bio.fair-test/pots': (q) => {
    const [head, ...rows] = q.rows, col = head.findIndex((h) => h.toLowerCase() === has(q, /to see what (\w+) does/)[1])
    return one(q, new RegExp(`^(${q.options.filter((o) => { const [a, b] = o.match(/\d/g)!.map((n) => rows.find((r) => r[0] === n)!); return a.slice(1).every((v, i) => (v !== b[i + 1]) === (i + 1 === col)) }).join('|')})$`))
  },
  'sci.bio.fair-test/same': (q) => q.options.filter((o) => !/^(How much salt goes|How long the ice|How long each group sleeps|How many words|Which flour|How tall|Which color|Which wheels|How far)/.test(o)),
  'sci.bio.fair-test/extra': (q) => { const f = q.row('With plant'), u = q.row('Without'); return f.reduce((s, x, i) => s + x - u[i], 0) / f.length },
  'sci.bio.fair-test/points': (q) => { const n = q.nums[0]; return q.row('Soaked')[0] * 100 / n - q.row('Dry')[0] * 100 / n },
  'sci.bio.theory/what-why': (q) => sort(q, [[/only say what/, /Ice|look more|speed up|Moon|Bread|days get/], [/say why/, /germs|gas is|plates|ancestors|Traits travel/]]),
  'sci.bio.theory/name': (q) => { const s = q.all; const [m, ...more] = ([[/“My phone|“My bread|“These birds/, 'hypothesis'], [/spring twice|Squeeze a gas/, 'law'], [/^Germs cause|^Everything is made of atoms|^All living things/, 'theory']] as const).filter(([re]) => re.test(s)); if (!m || more.length) throw new Error(s); return m[1] },
  'sci.bio.theory/foretell': (q) => { const n = Number(has(q, /Out of ([\d,]+)/)[1].replace(',', '')); return into(n, 4) },
  'sci.bio.molecules/which': (q) => sort(q, [[/are carbohydrates/, /sugar$|starch|cellulose/], [/are proteins/, /enzyme|Hemoglobin|Gelatin/], [/are lipids/, /oil|fat|layers/], [/are nucleic/, /DNA|RNA|gene is made/]]),
  'sci.bio.molecules/atoms': (q) => {
    const f = has(q, / is ([A-Z₀-₉]+)\./)[1], of = has(q, /How many (\w+) atoms/)[1][0].toUpperCase(), k = /in one molecule/.test(q.all) ? 1 : Number(has(q, /in (\d+) molecules/)[1])
    return times(Number([...(new RegExp(`${of}([₀-₉]*)`).exec(f)![1])].map((d) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).join('') || 1), k)
  },
  'sci.bio.molecules/chains': (q) => { const kinds = Number(has(q, /There are (\d+) kinds/)[1]), n = Number(has(q, /chains of (\d+)/)[1]); let all = 1; for (let i = 0; i < n; i++) all = times(all, kinds); return all },
  'sci.bio.molecules/links': (q) => { let n = Number(has(q, /when (\d+)/)[1]), w = 0; while (n > 1) { n--; w++ } return w },
  'sci.bio.enzymes/back': (q) => one(q, Number(has(q, /You keep it at (\d+)/)[1]) > 60 ? /hardly/ : /as before/),
  'sci.bio.enzymes/turns': (q) => { const per = Number(has(q, /handles ([\d,]+)/)[1].replace(',', '')), min = Number(has(q, /in (\d+) minutes/)[1]); let n = 0; for (let s = 0; s < min * 60; s++) n += per; return n },
  'sci.bio.enzymes/best': (q) => { let best = q.rows[1]; for (const r of q.rows.slice(1)) if (Number(r[1]) > Number(best[1])) best = r; return Number(/\d+/.exec(best[0])![0]) },

  'sci.bio.cells/who-has': (q) => sort(q, [[/cell of a leaf/, /^(?!.*loose)/], [/of your skin/, /nucleus$|Mito|Ribo|membrane/], [/bacterium/, /wall|Ribo|membrane|loose/]]),
  'sci.bio.cells/ratio': (q) => { const s = q.nums[0]; let faces = 0, inside = 0; for (let x = 0; x < s; x++) for (let y = 0; y < s; y++) { faces += 6; inside += s } return faces / inside },
  'sci.bio.cells/cut': (q) => { const s = q.nums[0]; let n = 0; for (let x = 0; x < s; x++) for (let y = 0; y < s; y++) for (let z = 0; z < s; z++) n += 6; return n },
  'sci.bio.cells/across': (q) => into(q.row('An animal')[0], q.row('A bacterium')[0]),
  'sci.bio.membranes/salt': (q) => { const x = Number(has(q, /(?:with |in )([\d.]+)% salt(?: water)?\.$/m)[1]); return one(q, x === 0.9 ? /same/ : x < 0.9 ? /swells/ : /shrinks/) },
  'sci.bio.membranes/pump': (q) => { const n = Number(has(q, /spends ([\d,]+) ATP/)[1].replace(',', '')); let na = 0, k = 0; for (let i = 0; i < n; i++) { na += 3; k += 2 } return /sodium ions leave/.test(q.all) ? na : /potassium ions come/.test(q.all) ? k : na - k },
  'sci.bio.membranes/even': (q) => { let [a, b] = q.nums; while (a > b) { a--; b++ } return a },
  'sci.bio.loop/which': (q) => sort(q, [[/photosynthesis/, /in carbon|off oxygen|light|chloro|noon/], [/respiration/, /in oxygen|off carbon|night|muscles|noon/]]),
  'sci.bio.loop/count': (q) => times(Number(has(q, /builds (\d+)/)[1]), 6),
  'sci.bio.loop/day': (q) => { const make = q.row('Oxygen the')[0], use = q.row('Oxygen it')[0], light = q.row('Light')[0]; let n = 0; for (let h = 0; h < 24; h++) n += (h < light ? make : 0) - use; return n },
  'sci.bio.loop/atp': (q) => into(times(32, Number(has(q, /from (\d+) glucoses/)[1])), 2),
  'sci.bio.division/double': (q) => { let n = Number(has(q, /start with (\d+)/)[1]); const h = Number(has(q, /after (\d+) hour/)[1]); for (let m = 20; m <= h * 60; m += 20) n += n; return n },
  'sci.bio.division/jar': (q) => { const d = Number(has(q, /every (\d+)/)[1]); let at = Number(has(q, /After (\d+)/)[1]), full = 8; const want = /half/.test(q.all) ? 4 : /quarter/.test(q.all) ? 2 : 1; while (full > want) { full /= 2; at -= d } return at },
  'sci.bio.division/sets': (q) => { const n = q.nums[0]; return /sperm have/.test(q.all) ? into(n, 2) : /worth of DNA/.test(q.all) ? n + n : n },

  'sci.bio.dna/partner': (q) => swap(q.code[0], 'ACGT', 'TGCA'),
  'sci.bio.dna/share': (q) => { const [, p, x] = has(q, /(\d+)% of all the letters are (\w)/), y = has(q, /percent are (\w)/)[1], mate = 'TGCA'['ACGT'.indexOf(x)]; return y === mate ? Number(p) : (100 - Number(p) - Number(p)) / 2 },
  'sci.bio.dna/copies': (q) => { let n = 1; for (let i = 0; i < Number(has(q, /after (\d+) rounds/)[1]); i++) n += n; return n },
  'sci.bio.protein/copy': (q) => swap(q.code[0], 'ACGT', 'UGCA'),
  'sci.bio.protein/read': (q) => reads(q, q.code[0]),
  'sci.bio.protein/both': (q) => reads(q, swap(q.code[0], 'ACGT', 'UGCA')),
  'sci.bio.protein/long': (q) => { let n = 3; for (let i = 0; i < q.nums[0]; i++) n += 3; return n },
  'sci.bio.mutation/swap': (q) => { const [, a, b] = has(q, /codon (\w{3}) to (\w{3})/); if ([...a].filter((x, i) => x !== b[i]).length !== 1) throw new Error('not one swap'); const x = reads(q, a), y = reads(q, b); return one(q, y === '' ? /stops/ : x === y ? /Nothing/ : /different/) },
  'sci.bio.mutation/frame': (q) => { let n = q.nums[0]; while (n > 2) n -= 3; return one(q, n === 0 ? /just as before/ : /out of step/) },
  'sci.bio.mutation/lost': (q) => { const [before, after] = q.code.map((l) => l.split(/ +/)[1]); if (![...before].some((_, i) => before.slice(0, i) + before.slice(i + 1) === after)) throw new Error('not one letter less'); return reads(q, after) },
  'sci.bio.mutation/slips': (q) => { const all = q.row('Letters')[0] * 1e9, [, a] = q.row('Wrong'), [, b] = q.row('Not caught'); return all / a / b },
  'sci.bio.punnett/percent': (q) => { const [, a, b] = has(q, /One parent is (\w\w) and the other is (\w\w)/), t = trait(q); return pairs(a, b, wants(q, t)) },
  'sci.bio.punnett/expect': (q) => { const [, a, b, n] = has(q, /You cross (\w\w) with (\w\w), and get ([\d,]+)/), t = trait(q); return pairs(a, b, wants(q, t)) * Number(n.replace(',', '')) / 100 },
  'sci.bio.punnett/two-genes': (q) => {
    const [, r1, y1, r2, y2] = has(q, /cross (Rr)(Yy) with (Rr)(Yy|yy)/), ask = q.all.split('\n').at(-1)!; let n = 0
    for (const a of r1) for (const b of r2) for (const c of y1) for (const d of y2) if ((/R/.test(a + b) === /smooth/.test(ask)) && (/Y/.test(c + d) === /yellow/.test(ask))) n++
    return n
  },
  'sci.bio.punnett/parents': (q) => { const [s, h] = q.rows.map((r) => Number(r[1].replace(',', ''))), part = h / (s + h); return one(q, part === 0 ? /has two \w, and the other/ : part < 0.36 && part > 0.17 ? /Both have one/ : part > 0.4 && part < 0.6 ? /^One has one of each/ : /none/) },
  'sci.bio.blends/horses': (q) => { const C: Record<string, string> = { chestnut: 'nn', palomino: 'Cn', cremello: 'CC' }, [, a, b] = has(q, /A (\w+) mare and a (\w+) stallion/), want = C[has(q, /the foal is (\w+)/)[1]]; return pairs(C[a], C[b], (x) => [...x].sort().join('') === want) },
  'sci.bio.blends/blood-odds': (q) => { const [a, b] = blood(q), t = has(q, /has type (\w+)\?/)[1]; return pairs(a, b, (x) => type(x) === t) },
  'sci.bio.blends/blood': (q) => { const [a, b] = blood(q); return q.options.filter((o) => pairs(a, b, (x) => `Type ${type(x)}` === o) > 0) },
  'sci.bio.blends/who-parents': (q) => { const kid = has(q, /has type (\w+) blood/)[1]; return q.options.filter((o) => { const [, m, f] = /with (\w+), one with (\w+)/.exec(o)!; return GENOTYPES[m].some((a) => GENOTYPES[f].some((b) => pairs(a, b, (x) => type(x) === kid) > 0)) }) },
  'sci.bio.x-linked/kittens': (q) => { const [, who, want] = has(q, /of their (sons|daughters) would you expect to be (.+)\?/), all = cats(q)[who === 'sons' ? 'son' : 'daughter']; return all.filter((c) => c === want).length * 100 / all.length },
  'sci.bio.x-linked/color': (q) => {
    const mum = /two normal/.test(q.all) ? 'NN' : /mother sees color well/.test(q.all) ? 'Nc' : 'cc', dad = /father is color blind/.test(q.all) ? 'c' : 'N', ask = q.all.split('\n').at(-1)!
    return /sons are/.test(ask) ? pairs(mum, 'Y', (x) => /c/.test(x)) : pairs(mum, dad, (x) => (/daughters are/.test(ask) ? x === 'cc' : /N/.test(x) && /c/.test(x)))
  },
  'sci.bio.x-linked/can-be': (q) => { const k = cats(q); return q.options.filter((o) => { const [, look, who] = /^An? (.+) (son|daughter)$/.exec(o)!; return k[who as 'son'].includes(look) }) },
  'sci.bio.pedigrees/carriers': (q) => { const folk = q.rows.slice(1), kin = (name: string) => [...folk.filter((r) => r[1].split(' and ').includes(name)).map((r) => r[0]), ...folk.find((r) => r[0] === name)![1].split(' and ').filter((x) => folk.some((r) => r[0] === x))]; return q.options.filter((o) => kin(o).some((x) => yes(q, x))) },
  'sci.bio.pedigrees/pattern': (q) => {
    // Try each way of handing it down, with every pair of copies the parents could have, and see which can give this family.
    const [a, b, ...kids] = q.rows.slice(1).map((r) => r[2] === 'yes'), ways = ['NN', 'Nt', 'tt']
    const can = (shows: (two: string) => boolean) => ways.some((x) => ways.some((y) => shows(x) === a && shows(y) === b && kids.every((k) => pairs(x, y, (z) => shows([...z].sort().join('')) === k) > 0)))
    const rec = can((x) => x === 'tt'), dom = can((x) => x.includes('t'))
    return one(q, rec && dom ? /can’t tell/ : rec ? /recessive/ : /dominant/)
  },
  'sci.bio.pedigrees/next': (q) => { const C = (s: string) => (/has no copy/.test(s) ? 'NN' : /carries one/.test(s) ? 'Nt' : 'tt'), [, a, b] = has(q, /One parent (.+?), and the other (.+?)\./), carry = /next child carries/.test(q.all); return pairs(C(a), C(b), (x) => (x.match(/t/g) ?? []).length === (carry ? 1 : 2)) },

  'sci.bio.selection/beetles': (q) => { const [g, gp] = q.row('Green'), [b, bp] = q.row('Brown'), left = b * bp; return left * 100 / (left + g * gp) },
  'sci.bio.selection/survivors': (q) => { const [, all, per] = has(q, /There are ([\d,]+) bacteria in a flask, and 1 in ([\d,]+)/).map((x) => Number(x.replace(/,/g, ''))); let n = into(all, per); for (let i = 0; i < Number(has(q, /after (\d+) doublings/)[1]); i++) n += n; return n },
  'sci.bio.selection/next': (q) => one(q, /saves seed only|owls|A drug kills|keeps only big/.test(q.all) ? /Yes/ : /No/),
  'sci.bio.evidence/differ': (q) => { let n = 0; for (let i = 0; i < q.code[0].length; i++) if (q.code[0][i] !== q.code[1][i]) n++; return n },
  'sci.bio.evidence/clock': (q) => { const per = Number(has(q, /apart by (\d+)/)[1]), gap = Number(has(q, /differ by ([\d,]+)/)[1].replace(',', '')); return into(gap, per) },
  'sci.bio.evidence/closest': (q) => { const [a, ...rest] = q.rows, gaps = rest.map((r) => [...r[1]].filter((x, i) => x !== a[1][i]).length), least = [...gaps].sort((x, y) => x - y); if (least[0] === least[1]) throw new Error('a tie'); return rest[gaps.indexOf(least[0])][0] },
  'sci.bio.tree/closer': (q) => { const t = forks(q.code), [, x, y, z] = has(q, /related to the (\w+): the (\w+) or the (\w+)\?/), a = meet(t, x, y), b = meet(t, x, z), far = (f: string) => t.get(x)!.indexOf(f); return one(q, a === b ? /Neither/ : new RegExp(`^${far(a) < far(b) ? y : z}$`, 'i')) },
  'sci.bio.tree/share': (q) => { const t = forks(q.code), [, x, y] = has(q, /where the (\w+) and the (\w+) meet/), f = meet(t, x, y); return [...t.values()].filter((p) => p.includes(f)).length },

  'sci.bio.energy/up': (q) => { const steps = has(q, /chain goes (.+?)\./)[1].split(', then ').length - 1; let e = Number(has(q, /holds? ([\d,]+) units/)[1].replace(',', '')); for (let i = 0; i < steps; i++) e *= 0.1; return Math.round(e * 1000) / 1000 },
  'sci.bio.energy/down': (q) => { const steps = has(q, /chain goes (.+?)\./)[1].split(', then ').length - 1; let e = Number(has(q, /need ([\d,]+) units/)[1].replace(',', '')); for (let i = 0; i < steps; i++) e = times(e, 10); return e },
  'sci.bio.energy/passed': (q) => { const [plants] = q.row('Energy in'), [built] = q.row('Energy built'); return into(built, plants / 100) },
  'sci.bio.energy/around': (q) => sort(q, [[/go around/, /carbon|nitrogen|water|phosphorus/], [/through once/, /light|warmth|energy a/]]),
  'sci.bio.populations/mark': (q) => { const [, m] = has(q, /catch (\d+) fish/), [, c, back] = has(q, /they catch (\d+), and (\d+) of/); let n = 0; while (n * Number(back) < Number(m) * Number(c)) n++; return n },
  'sci.bio.populations/change': (q) => q.row('Deer')[0] + q.row('Born')[0] - q.row('Died')[0] + q.row('Moved in')[0] - q.row('Moved away')[0],
  'sci.bio.populations/double': (q) => { let n = Number(has(q, /^(\d+) rabbits/)[1]); for (let i = 0; i < Number(has(q, /after (\d+) years/)[1]); i++) n += n; return n },
  'sci.bio.populations/settle': (q) => { const last = q.rows.slice(-3).map((r) => Number(r[1].replace(',', ''))), mean = last.reduce((a, b) => a + b) / 3; let n = 0; while (Math.abs(n + 100 - mean) < Math.abs(n - mean)) n += 100; return n },
  'sci.bio.people/build-up': (q) => { const by = Number(has(q, /it’s (\d+) times/)[1]), who = has(q, /how much is in (.+)\?/)[1], n = [/plants/, /tiny animals/, /small fish/, /big fish/, /bird/].findIndex((re) => re.test(who)); let v = Number(has(q, /plants have (\d+)/)[1]); for (let i = 0; i < n; i++) v = times(v, by); return v },
  'sci.bio.people/co2': (q) => { const [ppm] = q.row('In 20'); let p = 0; while (280 * (100 + p + 0.5) / 100 <= ppm) p++; return p },
  'sci.bio.people/whose': (q) => sort(q, [[/buried for millions/, /coal|gasoline|natural gas|jet fuel/], [/not long ago/, /Breathing|rotting|campfire|cow/]]),

  'sci.bio.heart/route': (q) => {
    const next: readonly (readonly [RegExp, RegExp])[] = [[/leg/, /right atrium/], [/right atrium/, /right ventricle/], [/right ventricle/, /^The lungs$/], [/^(the|The) lungs$/, /left atrium/], [/left atrium/, /left ventricle/], [/left ventricle/, /leg/]]
    let at = has(q, /cell is in (.+?)\./)[1]
    const out: string[] = []
    for (let i = 0; i < 5; i++) { const [, to] = next.find(([from]) => from.test(at))!; at = one(q, to); out.push(at) }
    return out.join(' → ')
  },
  'sci.bio.heart/where': (q) => sort(q, [[/full load/, /from the lungs|left|to the body|to the arm/], [/short of oxygen/, /from the leg|right|heart to the lungs/]]),
  'sci.bio.heart/output': (q) => times(q.row('Blood')[0], q.row('Beats')[0]) / 1000,
  'sci.bio.heart/pulse': (q) => { const [, n, s] = has(q, /count (\d+) beats in (\d+) seconds/).map(Number); return n / s * 60 },
  'sci.bio.heart/day': (q) => { let n = 0; for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m++) n += q.nums[0]; return n },
  'sci.bio.nerves/fix': (q) => { const hit = ([[/warm day|getting hotter/, /sweats/], [/drop\.|colder/, /shiver/], [/a lot of sugar|climbing/, /insulin/], [/getting low/, /glucagon/]] as const).filter(([re]) => re.test(q.all)); if (hit.length !== 1) throw new Error(q.all); return one(q, hit[0][1]) },
  'sci.bio.nerves/trip': (q) => { const [, cm, v] = has(q, /runs (\d+) cm along a nerve, at (\d+) meters/).map(Number); let ms = 0, gone = 0; while (gone < cm - 1e-9) { gone += v / 10; ms++ } return ms },
  'sci.bio.nerves/react': (q) => q.rows.reduce((s, r) => s + Number(/\d+/.exec(r[1])![0]), 0),
  'sci.bio.nerves/which': (q) => sort(q, [[/of nerves/, /hot pan|ball|Blinking|finger/], [/of hormones/, /taller|sugar|voice/]]),
  'sci.bio.immune/which': (q) => sort(q, [[/treats every germ/, /Skin|Mucus|Acid|swallow|cut/], [/one that learns/, /Antibodies|Memory|multiply|chickenpox/]]),
  'sci.bio.immune/threshold': (q) => { const n = Number(has(q, /passes it to (\d+) others/)[1]); let p = 0; while (n * (100 - p) > 100 + 1e-9) p++; return p },
  'sci.bio.immune/reach': (q) => { const [n] = q.row('Passed'), [p] = q.row('Immune'); return n - n * p / 100 },
  'sci.bio.immune/rounds': (q) => { let sick = 1; const n = Number(has(q, /passes it to (\d+) others/)[1]); for (let i = 0; i < Number(has(q, /in round (\d+)/)[1]); i++) sick = times(sick, n); return sick },
}
