// What the judge of what's typed by ear needs to know of each language: which
// spellings sound the same, which words are small, how numbers are read, and
// which words turn into another one without their accent or a double letter.

export type Lang = 'es' | 'it'
/** A word, or a number however it was written, and which of the words on the line it came from. */
export interface Tok {
  k: string; from: number; to: number; num?: true
  /** Typed in digits. */
  digits?: true
  /** A number said some other way than by counting up to it: minutes to, `para`, and the first of a month. In words, only the same way is what was said. */
  way?: 'less' | 'to' | 'first'
  /** Its last two digits stand apart from the rest: 9 99. `coins` when something there says so: 9.99, 9 con 99. */
  apart?: true
  coins?: true
  /** Heard, and not how it's written: venti otto, alluna. */
  odd?: true
  /** A small word in it was swallowed: meno quarto. */
  loose?: true
  /** The word a number was, when it was one word. */
  as?: string
  /** An apostrophe follows, where a vowel went: mezz'. */
  cut?: true
}
export interface Tongue {
  lang: Lang
  /** How it sounds, roughly: two that come out the same were heard the same. */
  sound: (w: string) => string
  small: ReadonlySet<string>
  /** Words that are themselves and, with an accent or a double letter, another one. Without accents. */
  pairs: ReadonlySet<string>
  /** Words with the same letters by ear and their weight on another beat. */
  close: ReadonlySet<string>
  /** The number that starts at `i`, as digits, how many words it takes, and anything odd about it. */
  number: (ws: readonly string[], i: number) => Num | null
  /** A word that's two run together, a number in one of them. */
  part: (w: string) => readonly [string, string] | null
  /** Halves, quarters, minutes to, and prices, once the numbers are digits. In what one turns into, < is minutes to, > is `para`, a point has coins after it, and ~ is a word swallowed. */
  clock: readonly (readonly [pattern: string, to: (m: string[]) => string[]])[]
  /** What's typed short, and the long ways it may stand for. */
  short: readonly (readonly [RegExp, readonly string[]])[]
}

type Num = readonly [digits: string, words: number, about?: Partial<Tok>]
const ODD: Partial<Tok> = { odd: true }
const set = (s: string): ReadonlySet<string> => new Set(s.trim().split(/\s+/))
/** Without accents, and with n for ñ. */
export const bare = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '')

const two = (n: number) => String(n).padStart(2, '0')
const before = (h: string, m: number): string => `${Number(h) === 1 ? 12 : Number(h) - 1}${two(60 - m)}`

// ---------- Spanish ----------

const soundEs = (w: string): string => bare(w.replace(/gü/g, 'w').replace(/ñ/g, 'N'))
  .replace(/^h?u(?=[aeio])/, 'w').replace(/^[qk]$/, 'ke').replace(/ch/g, 'C').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'G').replace(/c(?=[ei])/g, 's').replace(/g(?=[ei])/g, 'j').replace(/[cq]/g, 'k')
  .replace(/h/g, '').replace(/v/g, 'b').replace(/z/g, 's').replace(/ll/g, 'y').replace(/y$/, 'i').replace(/x(?=[^aeiou])/g, 's').replace(/m(?=[bp])/g, 'n').replace(/G/g, 'g').replace(/([^aeiour\d])\1/g, '$1')

const heard = (all: readonly (readonly [string, number])[]): ReadonlyMap<string, number> => new Map(all.map(([w, n]) => [soundEs(w), n]))
/** By their sound, so “nuebe” is a nine too. */
const ONES_ES = heard([['cero', 0], ['uno', 1], ['dos', 2], ['tres', 3], ['cuatro', 4], ['cinco', 5], ['seis', 6], ['siete', 7], ['ocho', 8], ['nueve', 9], ['diez', 10], ['once', 11], ['doce', 12], ['trece', 13], ['catorce', 14], ['quince', 15], ['dieciseis', 16], ['diecisiete', 17], ['dieciocho', 18], ['diecinueve', 19], ['veintiuno', 21], ['veintiun', 21], ['veintiuna', 21], ['veintidos', 22], ['veintitres', 23], ['veinticuatro', 24], ['veinticinco', 25], ['veintiseis', 26], ['veintisiete', 27], ['veintiocho', 28], ['veintinueve', 29]])
const TENS_ES = heard([['veinte', 20], ['treinta', 30], ['cuarenta', 40], ['cincuenta', 50], ['sesenta', 60], ['setenta', 70], ['ochenta', 80], ['noventa', 90]])
/** ochentainueve: one word for ochenta y nueve, rarer and just as good. By sound, from 31 to 99. */
const JOINED_ES: ReadonlyMap<string, number> = new Map([...TENS_ES].filter(([, n]) => n > 20).flatMap(([t, n]) => [...ONES_ES, ['un', 1] as const, ['una', 1] as const].filter(([, u]) => u > 0 && u < 10).flatMap(([w, u]) => ['i', 'y'].map((and): [string, number] => [t + and + w, n + u]))))
const HUNDREDS_ES = heard([['ciento', 100], ['doscient', 200], ['trescient', 300], ['cuatrocient', 400], ['quinient', 500], ['seiscient', 600], ['setecient', 700], ['ochocient', 800], ['novecient', 900]])
function under1000(ws: readonly string[], i: number): readonly [number, number, boolean] | null {
  let n = 0, at = i, odd = false
  const unit = (w: string | undefined): number | undefined => { const v = w === 'un' || w === 'una' ? 1 : ONES_ES.get(w ?? ''); return v !== undefined && v > 0 && v < 10 ? v : undefined }
  const times = [2, 3, 4, 6, 8].find((x) => x === unit(ws[at])), h = HUNDREDS_ES.get(ws[at]?.replace(/(?<=ient)[oa]s$/, '') ?? '')
  // Two words for one: tres cientos, cien cuarenta, and diez y seis, unless it's the hour and its minutes.
  if (times && /^sient[oa]s$/.test(ws[at + 1] ?? '')) { n = times * 100; at += 2; odd = true }
  else if (ws[at] === 'sien') { n = 100; at++; if (!TENS_ES.has(ws[at]) && !ONES_ES.get(ws[at])) return [100, 1, false]; odd = true }
  else if (h) { n = h; at++ }
  const six = ws[at] === 'dies' && ws[at + 1] === 'i' && !/^las?$/.test(ws[at - 1] ?? '') ? unit(ws[at + 2]) : undefined
  if (six && six > 5) return [n + 10 + six, at + 3 - i, true]
  const whole = JOINED_ES.get(ws[at] ?? '')
  if (whole) return [n + whole, at + 1 - i, true]
  const t = TENS_ES.get(ws[at] ?? '')
  if (t) {
    n += t; at++
    const joined = ws[at] === 'i' ? unit(ws[at + 1]) : undefined, next = joined === undefined ? unit(ws[at]) : undefined
    if (joined !== undefined) { n += joined; at += 2; odd ||= t === 20 } else if (next !== undefined && t >= 30) { n += next; at++ }
  } else {
    const u = ONES_ES.get(ws[at] ?? '')
    if (u !== undefined && !(n && u === 0)) { n += u; at++ }
  }
  return at === i ? null : [n, at - i, odd]
}
function numberEs(all: readonly string[], i: number): Num | null {
  // Only as far as a number can go.
  const ws = all.map((x, k) => (k < i - 1 || k > i + 8 ? '' : soundEs(x))), w = ws[i]
  if (/^\d+$/.test(w)) return ws[i + 1] === 'mil' ? [String(Number(w) * 1000), 2] : [w, 1]
  if (w === 'una' && ws[i - 1] === 'la') return ['1', 1]
  if (w === 'primero' && ws[i + 1] === 'de') return ['1', 1, { way: 'first' }]
  const a = w === 'mil' ? [1, 0, false] as const : under1000(ws, i)
  if (!a) return null
  if (ws[i + a[1]] !== 'mil') return [String(a[0]), a[1], a[2] ? ODD : undefined]
  const rest = under1000(ws, i + a[1] + 1)
  return [String(a[0] * 1000 + (rest?.[0] ?? 0)), a[1] + 1 + (rest?.[1] ?? 0), a[2] || rest?.[2] ? ODD : undefined]
}
const MONEY_ES = '(pesos|dolares|soles)'

const ES: Tongue = {
  lang: 'es', sound: soundEs, number: numberEs, part: () => null, close: set('hay ay ahí'),
  small: set('a al de del en y e o u el la los las lo le les me te se nos un una unos unas que con por para si no ya su sus mi mis tu tus es he ha han hay'),
  // Verbs whose weight tells who or when, and a few words an accent or a ñ makes another one.
  pairs: set(`trabajo llego llegue compro cante canto dejo deje gano gane entro entre bajo baje preparo prepare hablo hable espero espere firmo firme doblo doble cierro cerro
    termino termine paso pase tomo tome miro mire busco paro pare uso use pago pague saco saque toco toque cambio cambie llevo lleve pregunto pregunte ayudo ayude lavo lave
    esta estas papa ano una pena cana sueno llamo llame mando mande quedo quede olvido olvide aviso avise enseno ensene
    camino camine viajo viaje enojo enoje entere presto preste contesto conteste canso canse acabo acabe invito invite evito evite jugo estudio estudie cancelo cancele apago apague callo calle lloro llore asomo asome gusto guste saludo salude bebe`),
  clock: [
    ['# y media', ([h]) => [`#${h}30`]], ['# y cuarto', ([h]) => [`#${h}15`]], ['# menos cuarto', ([h]) => [`#${before(h, 15)}<`]], ['# menos #', ([h, m]) => [`#${before(h, Number(m))}<`]],
    ['(?:un )?cuarto para (las|la) #', ([, h]) => [Number(h) === 1 ? 'las' : Number(h) === 2 ? 'la' : 'las', `#${before(h, 15)}>`]], ['# para (las|la) #', ([m, , h]) => [Number(h) === 2 ? 'la' : 'las', `#${before(h, Number(m))}>`]],
    [`# ${MONEY_ES} (?:con|y) #`, ([a, money, b]) => [`#${a}.${two(Number(b))}`, money]], ['# (?:con|punto|coma) #', ([a, b]) => [`#${a}.${two(Number(b))}`]], ['# y #', ([a, b]) => [`#${a}${two(Number(b))}`]],
  ],
  short: [[/\$ ?(\d[\d.,]*)/, ['$1 pesos', '$1 dólares', '$1']], [/\bam\b/, ['de la mañana', '']], [/\bpm\b/, ['de la tarde', 'de la noche', '']], [/\bsra\b/, ['señora']], [/\bsr\b/, ['señor']], [/\bdra\b/, ['doctora']], [/\bdr\b/, ['doctor']], [/\bkms?\b/, ['kilómetros']], [/\bdepto\b/, ['departamento']], [/#/, ['número']], [/(?<![\d/])1\/4(?![\d/])|¼/, ['cuarto']], [/(?<![\d/])1\/2(?![\d/])|½/, ['media']]],
}

// ---------- Italian ----------

const soundIt = (w: string): string => bare(w.replace(/ñ/g, 'N')).replace(/([a-z])\1+/g, '$1')
  .replace(/ch(?=[eiy])/g, 'k').replace(/gh(?=[ei])/g, 'G').replace(/sci(?=[aou])/g, 'S').replace(/sc(?=[ei])/g, 'S').replace(/sh/g, 'S').replace(/gl?i(?=[aeou])/g, (x) => (x === 'gi' ? 'J' : 'L')).replace(/gli/g, 'Li').replace(/gni?(?=[aeou])/g, 'N').replace(/gn/g, 'N')
  .replace(/ci(?=[aou])/g, 'C').replace(/c(?=[ei])/g, 'C').replace(/g(?=[ei])/g, 'J').replace(/li(?=[aeou])/g, 'L').replace(/ni(?=[aeou])/g, 'N').replace(/c?qu|[ck]u(?=[aeio])/g, 'kw').replace(/[cq]/g, 'k').replace(/G/g, 'g').replace(/h/g, '').replace(/ts/g, 'z').replace(/y/g, 'i')

const ONES_IT = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove']
const TENS_IT = ['', '', 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta']
/** 0 to 999 as one word. */
export function wordIt(n: number): string {
  if (n < 20) return ONES_IT[n]
  if (n < 100) { const t = TENS_IT[Math.floor(n / 10)], u = n % 10; return u === 0 ? t : (u === 1 || u === 8 ? t.slice(0, -1) : t) + ONES_IT[u] }
  const h = Math.floor(n / 100), rest = n % 100
  return `${h === 1 ? '' : ONES_IT[h]}cento${rest ? wordIt(rest) : ''}`
}
let words: Map<string, number> | null = null
/** A double letter more or less is only spelling: setanta. */
const soft = (w: string) => w.replace(/([a-z])\1/g, '$1')
const readIt = (w: string): number | undefined => (words ??= new Map(Array.from({ length: 1000 }, (_, n) => [soft(wordIt(n)), n]))).get(soft(w))
function inIt(w: string): number | undefined {
  const n = readIt(w)
  // Unless the letter makes another word: sete is thirst.
  return n !== undefined && PAIRS_IT.has(w) && wordIt(n) !== w ? undefined : n
}
/** The number that goes with years once its last vowel does: ottant'anni. */
const yearsIt = (w: string): number | undefined => (w.length < 3 ? undefined : ['a', 'i', 'o', 'e'].map((v) => inIt(w + v)).find((n) => n !== undefined))
/** alluna and ottantanni: one word by ear. */
function partIt(w: string): readonly [string, string] | null {
  const m = /^(all?|dall?)(una)$/.exec(w) ?? /^(.+)(ann?i)$/.exec(w)
  return m && (m[2] === 'una' || yearsIt(m[1]) !== undefined) ? [m[1], m[2]] : null
}
function numberIt(ws: readonly string[], i: number): Num | null {
  const w = ws[i], thousand = (k: number) => ws[k] === 'mila'
  if (/^\d+$/.test(w)) return thousand(i + 1) ? [String(Number(w) * 1000), 2] : [w, 1]
  if (w === 'una' && /^(d?all?[ae]?|l[ae]?)$/.test(ws[i - 1] ?? '')) return ['1', 1]
  if (w === 'primo' && /^(gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic)/.test(ws[i + 1] ?? '')) return ['1', 1, { way: 'first' }]
  if (/^ann?i$/.test(ws[i + 1] ?? '') && inIt(w) === undefined) { const n = yearsIt(w); if (n !== undefined) return [String(n), 1] }
  // After le or alle it's the hour, whatever its letters.
  const one = /^(d?all?e|le)$/.test(ws[i - 1] ?? '') ? readIt(w) : inIt(w) ?? (/^(ott?o|uno)$/.test(ws[i + 1] ?? '') ? yearsIt(w) : undefined)
  if (one !== undefined) {
    // Written apart: cento venti, due cento dodici, nove mila.
    let n = one, at = i + 1
    const more = () => {
      const b = inIt(ws[at] ?? '')
      if (!b) return false
      const next = b === 100 && n > 1 && n < 10 ? n * 100 : (n > 0 && n % 100 === 0 && b < 100) || (n % 100 >= 20 && n % 10 === 0 && b < 10) ? n + b : 0
      if (next) { n = next; at++ }
      return next > 0
    }
    while (more());
    if (n > 1 && thousand(at)) { const rest = at + 1 < ws.length ? numberIt(ws, at + 1) : null, k = rest && Number(rest[0]) < 1000 && !/^\d/.test(ws[at + 1]) ? rest : null; return [String(n * 1000 + Number(k?.[0] ?? 0)), at + 1 + (k?.[1] ?? 0) - i, ODD] }
    return at === i + 1 ? [String(one), 1, { as: w }] : [String(n), at - i, ODD]
  }
  const m = /^(.*?)(?:mila|mille)(.*)$/.exec(soft(w).replace('mile', 'mille'))
  if (!m) return null
  const a = m[1] ? readIt(m[1]) : 1, b = m[2] ? readIt(m[2]) : 0
  return a === undefined || b === undefined ? null : [String(a * 1000 + b), 1]
}
const PAIRS_IT = set('nono nonno caro carro sete sette capelli cappelli capello cappello casa cassa note notte sono sonno pena penna copia coppia pala palla polo pollo rosa rossa ala alla dona donna')
const IT: Tongue = {
  lang: 'it', sound: soundIt, number: numberIt, part: partIt, close: new Set(),
  small: set('a ad e ed o il lo la l i gli le un uno una di da in con su per tra fra al allo alla all ai agli alle del dello della dell dei degli delle nel nello nella nell nei negli nelle dal dallo dalla dall dai dagli dalle sul sullo sulla sull sui sugli sulle mi ti si ci vi ne li che chi non ho hai ha hanno è c'),
  pairs: PAIRS_IT,
  clock: [
    ['# e mezz?[ao]', ([h]) => [`#${h}30`]], ['# e un quarto', ([h]) => [`#${h}15`]], ['# e quarto', ([h]) => [`#${h}15~`]], ['# meno un quarto', ([h]) => [`#${before(h, 15)}<`]], ['# meno quarto', ([h]) => [`#${before(h, 15)}<~`]], ['# meno #', ([h, m]) => [`#${before(h, Number(m))}<`]],
    ['# (euro) (?:e )?#', ([a, money, b]) => [`#${a}.${two(Number(b))}`, money]], ['# virgola #', ([a, b]) => [`#${a}.${two(Number(b))}`]], ['# e #', ([a, b]) => [`#${a}${two(Number(b))}`]],
  ],
  short: [[/(\d[\d.,]*) ?€|€ ?(\d[\d.,]*)/, ['$1$2 euro']], [/\bam\b/, ['di mattina', '']], [/\bpm\b/, ['del pomeriggio', 'di sera', '']], [/(?<![\d/])1\/4(?![\d/])|¼/, ['un quarto']], [/(?<![\d/])1\/2(?![\d/])|½/, ['mezza']]],
}
export const TONGUES: Readonly<Record<Lang, Tongue>> = { es: ES, it: IT }

// ---------- a line as words ----------

const NOTHING = /\u00ad|[\u200b-\u200f]|[\u2060-\u2064]|\ufeff|\p{Extended_Pictographic}|\p{Variation_Selector}/gu
/** Capitals, marks and spaces put one way, and digits as they'd be read: 8:30 and 1,200. */
export const plain = (s: string): string => s.normalize('NFC').replace(NOTHING, '').toLowerCase().replace(/[’`´]/g, "'")
  .replace(/\b([ap])\. ?m\b\.?/g, '$1m').replace(/(?<=\d)[ºª°]/g, '').replace(/\b1(?:er|e?r?[oa])\b/g, '1').replace(/(\d)[.,](\d{3})(?!\d)/g, '$1$2').replace(/\b(\d{1,2}):00\b/g, '$1').replace(/\b0(\d):/g, '$1:').replace(/(\d)([a-z])/g, '$1 $2').trim()

/** The words on a line as they're set, for marking them. */
export const wordsOn = (s: string): string[] => s.trim().split(/\s+/).filter(Boolean)
/** The line as words to compare, its numbers as digits whichever way they were written. */
export function toks(line: string, T: Tongue): Tok[] {
  let all: Tok[] = wordsOn(line).flatMap((w, i) => plain(w).split(/\s+/).flatMap((x): Tok[] => {
    const at = { from: i, to: i }, price = /^\D*(\d+)[.,](\d\d?)\D*$/.exec(x)
    // 9.99 and 22,5: what's after the point is coins, and .00 is none.
    if (price) return [{ k: price[1] + (Number(price[2]) ? price[2].padEnd(2, '0') : ''), ...at, num: true, digits: true, ...(Number(price[2]) ? { apart: true, coins: true } : {}) }]
    return [...x.matchAll(/([\p{L}\p{N}\p{M}]+)('(?=\p{L}))?/gu)].flatMap((m): Tok[] => {
      const two = T.part(bare(m[1]))
      return two ? two.map((k, j) => ({ k, ...at, ...(j ? {} : { odd: true, cut: true }) })) : [{ k: m[1], ...at, ...(m[2] ? { cut: true } : {}) }]
    })
  }))
  const ws = all.map((t) => (/\d/.test(t.k) ? t.k : bare(t.k))), read: Tok[] = []
  for (let i = 0; i < all.length;) {
    const n = all[i].num ? null : T.number(ws, i)
    if (n) { read.push({ k: n[0], from: all[i].from, to: all[i + n[1] - 1].to, num: true, ...(/^\d/.test(all[i].k) ? { digits: true } : {}), ...n[2] }); i += n[1] } else read.push(all[i++])
  }
  all = read
  for (const [pattern, to] of T.clock) {
    // Each number is # and its digits, so a pattern's # takes one whole number.
    const re = new RegExp(`(?<= )${pattern.replace(/#/g, '#(\\d+)')}(?= )`)
    for (let more = 0; more < 9; more++) {
      const text = ` ${all.map((t) => (t.num ? `#${t.k}` : bare(t.k))).join(' ')} `, m = re.exec(text)
      if (!m) break
      const at = text.slice(0, m.index).split(' ').length - 2, len = m[0].split(' ').length, from = all[at].from, end = all[at + len - 1].to
      all.splice(at, len, ...to(m.slice(1)).map((k): Tok => {
        const n = /^#(\d+)(\.\d+)?([<>]?)(~?)$/.exec(k)
        return n ? { k: n[1] + (n[2]?.slice(1) ?? ''), from, to: end, num: true, apart: true, ...(n[2] ? { coins: true } : {}), ...(n[3] ? { way: n[3] === '<' ? 'less' : 'to' } : {}), ...(n[4] ? { loose: true } : {}) } : { k, from, to: end }
      }))
    }
  }
  // Numbers one after another are one: 555 0123, and cinco cinco cinco.
  return all.reduce<Tok[]>((out, t, i) => {
    const p = out.at(-1)
    if (!p?.num || !t.num) { out.push(t); return out }
    const apart = t.k.length === 2 || (t.k.length > 2 ? t.apart : all[i - 1].k.length === 1)
    out[out.length - 1] = { k: p.k + t.k, from: p.from, to: t.to, num: true, ...(p.digits && t.digits ? { digits: true } : {}), ...(apart ? { apart: true } : {}), ...(p.odd || t.odd ? { odd: true } : {}) }
    return out
  }, [])
}
/** What was typed, and if there's anything short in it, that written out each way it could be meant. */
export function waysToRead(line: string, T: Tongue): string[] {
  let ways = [line]
  for (const [re, tos] of T.short) ways = ways.flatMap((w) => { const x = plain(w); return re.test(x) ? tos.map((to) => x.replace(re, ` ${to} `)) : [w] })
  return ways.slice(0, 24)
}
