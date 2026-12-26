// Every made question of Italian, worked out again from what's printed: by a
// rule of spelling or of endings where there is one, and from a list typed a
// second time where there isn't. The lessons keep their forms by hand; here
// they're built. Test code.

import type { Checkers, Printed } from '../plain/check/read.ts'

/** The words between backticks, in the row that starts so, or all of them. */
const marked = (s: string): string[] => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1])
const cell = (q: Printed, starts: string): string => { const r = q.rows.find((x) => x[0].startsWith(starts)); if (!r) throw new Error(`no row ${starts}`); return r[1] }
const it = (q: Printed, starts: string): string => marked(cell(q, starts))[0]
const pickOne = (q: Printed, yes: boolean): string => { const o = q.options.filter((x) => (yes ? /^Yes/ : /^No/).test(x)); if (o.length !== 1) throw new Error('options'); return o[0] }

// ---------- spelling ----------

const SOFT = /^[ei]/
const LETTERS: Readonly<Record<string, readonly [string, string]>> = { 'k, ': ['ch', 'c'], 'ch,': ['c', 'ci'], 'a h': ['gh', 'g'], 'j, ': ['g', 'gi'], 'sk,': ['sch', 'sc'], 'sh,': ['sc', 'sci'] }
/** Spanish into Italian, by the rules the lessons teach. */
const front = (s: string): string => s.replace(/^h(?=[aeiou])/, 'f').replace(/^es(?=[^aeiou])/, 's')
/** The ue or ie before two consonants is one vowel. */
function middle(s: string): string {
  const w = s.replace(/^h(?=ue)/, ''), m = /(ue|ie)([^aeiou]+)/.exec(w)
  if (!m) throw new Error(s)
  return w.replace(m[1], m[2].length > 1 ? m[1][1] === 'e' && m[1][0] === 'u' ? 'o' : 'e' : m[1] === 'ue' ? 'uo' : 'ie')
}

// ---------- the article ----------

const lo = (w: string): boolean => /^(s[^aeiou]|z|gn|ps|pn|x|y)/.test(w)
const vowel = (w: string): boolean => /^[aeiouàèéìòù]/.test(w)
const the = (w: string, fem: boolean, many: boolean): string => (many ? (fem ? 'le' : lo(w) || vowel(w) ? 'gli' : 'i') : vowel(w) ? 'l’' : fem ? 'la' : lo(w) ? 'lo' : 'il')
/** A small word with the article: the l doubles before a vowel, and in turns into ne. */
const joined = (small: string, art: string): string => { const base = ({ a: 'a', da: 'da', di: 'de', in: 'ne', su: 'su' } as Record<string, string>)[small]; if (!base) throw new Error(small); return art === 'il' ? `${base}l` : art.startsWith('l') ? `${base}l${art}` : `${base}${art}` }
const plural = (w: string, fem: boolean): string => (/[àèéìòù]$/.test(w) ? w : fem && w.endsWith('a') ? `${/[cg]a$/.test(w) ? `${w.slice(0, -1)}h` : w.slice(0, -1)}e` : `${w.slice(0, -1)}i`)

// ---------- verbs ----------

const person = (who: string): number => ({ io: 0, tu: 1, noi: 3, voi: 4, loro: 5 } as Record<string, number>)[who] ?? (/^(i|gli|le) /.test(who) ? 5 : 2)
const ISC = /^(cap|fin|prefer)ire$/
/** A regular verb in the present, from its ending. */
function present(v: string, n: number): string {
  const stem = v.slice(0, -3), c = v.slice(-3, -2), s = ISC.test(v) && n !== 3 && n !== 4 ? `${stem}isc` : stem
  return s + ['o', 'i', c === 'a' ? 'a' : 'e', 'iamo', `${c}te`, c === 'a' ? 'ano' : 'ono'][n]
}
/** The odd ones, typed a second time: the stems of io, tu, lui, and the whole of loro. Noi and voi mostly go by the whole verb. */
const ODD: Readonly<Record<string, string>> = {
  essere: 'sono|sei|è|siamo|siete|sono', avere: 'ho|hai|ha|abbiamo|avete|hanno', andare: 'vado|vai|va|andiamo|andate|vanno', fare: 'faccio|fai|fa|facciamo|fate|fanno', venire: 'vengo|vieni|viene|veniamo|venite|vengono',
  volere: 'voglio|vuoi|vuole|vogliamo|volete|vogliono', potere: 'posso|puoi|può|possiamo|potete|possono', dovere: 'devo|devi|deve|dobbiamo|dovete|devono', sapere: 'so|sai|sa|sappiamo|sapete|sanno',
}
const odd = (v: string, n: number): string => { const all = ODD[v]?.split('|'); if (!all) throw new Error(v); return all[n] }

// ---------- numbers and days ----------

const LOW = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove']
const TEN: readonly (readonly [string, number])[] = [['vent', 20], ['trent', 30], ['quarant', 40], ['cinquant', 50], ['sessant', 60], ['settant', 70], ['ottant', 80], ['novant', 90]]
/** Reads a number in words. */
function read(w: string): number {
  if (LOW.includes(w)) return LOW.indexOf(w)
  const t = TEN.find(([s]) => w.startsWith(s))
  if (!t) throw new Error(w)
  const rest = w.slice(t[0].length), u = rest.replace(/^[ia](?=$|[^o])/, '').replace('tré', 'tre'), n = u === '' ? 0 : LOW.indexOf(u)
  if (n < 0 || ((n === 1 || n === 8) !== /^[uo]/.test(rest))) throw new Error(w)
  return t[1] + n
}
/** Writes one, by looking for the only spelling that reads back. */
const write = (n: number): string => { const t = TEN.find(([, v]) => v === n - (n % 10)); if (n < 20) return LOW[n]; const u = n % 10; return `${t![0]}${u === 1 || u === 8 ? '' : n < 30 ? 'i' : 'a'}${u === 0 ? '' : u === 3 ? 'tré' : LOW[u]}` }
const WEEK = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'], ENGLISH = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const show = (mins: number): string => { const m = ((mins % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }
const toMins = (s: string): number => { const [h, m] = s.split(':').map(Number); return h * 60 + m }
const cents = (s: string): number => { const m = /(\d+),(\d\d) €/.exec(s); if (!m) throw new Error(s); return Number(m[1]) * 100 + Number(m[2]) }

/** Typed a second time, by someone looking at the word alone. */
const MEANS: Readonly<Record<string, string>> = { burro: 'butter', topo: 'mouse', aceto: 'vinegar', gamba: 'leg', spalla: 'shoulder', tovaglia: 'tablecloth', officina: 'garage', caldo: 'hot', largo: 'wide', osso: 'bone', salire: 'to go up', guardare: 'to watch', seta: 'silk', tenda: 'curtain', vaso: 'vase' }
const TRUSTED = /^(casa|luna|vino|mano|libro|nave|arte|rosa|famoso|cantare)$/
/** From tu to Lei: a verb, or a small word, at a time. */
const POLITE: Readonly<Record<string, string>> = { stai: 'sta', ti: 'si', chiami: 'chiama', Parli: 'Parla', abiti: 'abita', prendi: 'prende', Hai: 'Ha', Vuoi: 'Vuole', tu: 'Lei' }
/** One step from you in a family: whose, then who. */
const KIN: Readonly<Record<string, string>> = { 'padre madre': 'nonno', 'madre padre': 'nonna', 'fratello madre': 'zio', 'sorella padre': 'zia', 'figlio zio': 'cugino', 'figlia zia': 'cugina', 'marito nonna': 'nonno', 'moglie nonno': 'nonna' }
const FEM = /^(madre|sorella|figlia|sorelle|casa|scarpe|macchina)$/, MORE = /^(fratelli|sorelle|cugini|nonni|amici|scarpe)$/, RELATIVE = /^(padre|madre|fratello|sorella|figlia|cugino)$/
const ODD_PAST: Readonly<Record<string, string>> = { fare: 'fatto', dire: 'detto', scrivere: 'scritto', leggere: 'letto', vedere: 'visto', aprire: 'aperto', rompere: 'rotto', cuocere: 'cotto', coprire: 'coperto' }
const sentence = (q: Printed): string => marked(q.all.split('\n')[0])[0]

export const CHECK_ITALIAN: Checkers = {
  'it.c-g/gap': (q) => { const two = LETTERS[cell(q, 'First sound').slice(0, 3)]; if (!two) throw new Error(cell(q, 'First sound')); return SOFT.test(it(q, 'Then').slice(1)) ? two[0] : two[1] },
  'it.gn-gli/n-tilde': (q) => it(q, 'Spanish').replace('ñ', 'gn').replace('í', 'i'),
  'it.gn-gli/jota': (q) => front(it(q, 'Spanish')).replace(/j|ll/, 'gli'),
  'it.double/ct': (q) => it(q, 'Spanish').replace('ct', 'tt'),
  'it.stress/count': (q) => q.rows.filter(([, s]) => { const all = s.split('-'); return all.at(-1) === all.at(-1)!.toUpperCase() }).length,
  'it.stress/same-beat': (q) => { const all = it(q, 'Spanish').split('-'), i = all.findIndex((s) => /[áéíóú]/.test(s)); return i < 0 ? (/[aeiouns]$/.test(all.at(-1)!) ? all.length - 1 : all.length) : i + 1 },

  'it.endings/zione': (q) => it(q, 'Spanish').replace(/ción$/, 'zione'),
  'it.endings/ta': (q) => it(q, 'Spanish').replace(/i?e?dad$|tad$/, (m) => (m === 'tad' ? 'tà' : m === 'iedad' ? 'ietà' : m === 'idad' ? 'ità' : 'età')),
  'it.endings/more': (q) => it(q, 'Spanish').replace(/cia$/, 'za').replace(/ble$/, 'bile'),
  'it.starts/old-start': (q) => `${cell(q, 'English cousin').slice(0, 2).replace('cl', 'ch').replace(/[lh]$/, (x) => (x === 'h' ? 'h' : ''))}i`,
  'it.starts/front': (q) => front(it(q, 'Spanish')),
  'it.insides/ue-ie': (q) => middle(it(q, 'Spanish')),
  'it.insides/ch': (q) => front(it(q, 'Spanish')).replace('ch', 'tt'),
  'it.false-friends/means': (q) => MEANS[marked(q.all).at(-1)!],
  'it.false-friends/same': (q) => q.options.filter((o) => TRUSTED.test(marked(o)[0])),

  'it.hello/switch': (q) => { const s = it(q, 'To a friend'); return s === 'Scusa!' ? 'Scusi!' : s === 'Aspetta!' ? 'Aspetti!' : s.split(' ').map((w) => { const bare = w.replace(/[?!]/, ''); return w.replace(bare, POLITE[bare] ?? bare) }).join(' ') },
  'it.article/the': (q) => the(it(q, 'The word'), cell(q, 'It’s') === 'feminine', false),
  'it.article/a-an': (q) => (lo(it(q, 'The word')) ? 'uno' : 'un'),
  'it.plural/more': (q) => { const fem = cell(q, 'One').endsWith('feminine'), w = plural(it(q, 'One').replace(/^(il|lo|la) |^l’/, ''), fem); return `${the(w, fem, true)} ${w}` },
  'it.plural/match': (q) => {
    const [art] = it(q, 'The words').split(' '), many = /^(i|gli|le)$/.test(art), fem = art === 'la' || art === 'le', adj = marked(q.all.split('\n').at(-1)!)[0]
    const one = fem && adj.endsWith('o') ? `${adj.slice(0, -1)}a` : adj
    return many ? plural(one, fem) : one
  },
  'it.family/mine': (q) => {
    const w = it(q, 'The word'), who = /“(\w+) /.exec(q.all.split('\n').at(-1)!)![1], fem = FEM.test(w), many = MORE.test(w)
    const root = { my: 'mi', your: 'tu', our: 'nostr' }[who]!, own = many && !fem ? (who === 'my' ? 'miei' : who === 'your' ? 'tuoi' : 'nostri') : `${root}${fem ? (many ? 'e' : 'a') : 'o'}`
    return `${RELATIVE.test(w) ? '' : `${the(own, fem, many)} `}${own} ${w}`
  },
  'it.family/who': (q) => { const m = /^\w+ (\w+) di mi[oa] (\w+) è mi[oa] ___/.exec(sentence(q))!, who = KIN[`${m[1]} ${m[2]}`]; if (/mia ___/.test(q.all) !== who.endsWith('a')) throw new Error(who); return who },

  'it.be-have/which': (q) => odd(/tengo|hungry|thirsty|sleepy|hurry|right|16|dog/.test(cell(q, 'It means')) ? 'avere' : 'essere', person(it(q, 'Who'))),
  'it.regular/form': (q) => present(it(q, 'The verb'), person(it(q, 'Who'))),
  'it.regular/who': (q) => { const v = it(q, 'The verb'), hit = ['io', 'tu', 'noi', 'voi', 'loro'].filter((w) => present(v, person(w)) === it(q, 'Someone')); if (hit.length !== 1) throw new Error(hit.join()); return hit[0] },
  'it.going/form': (q) => odd(marked(q.all.split('\n').at(-1)!)[0], person(it(q, 'Who'))),
  'it.want/form': (q) => odd(marked(q.all.split('\n').at(-1)!)[0], person(it(q, 'Who'))),
  'it.want/know': (q) => (/^(how|where|what|that) /.test(cell(q, 'What’s known')) ? 'so' : 'conosco'),

  'it.ask/word': (q) => {
    const a = it(q, 'Answer'), ask = it(q, 'Question'), en = cell(q, 'English')
    if (a.startsWith('Perché')) return 'perché'
    if (/^(Alle|Domani)/.test(a)) return 'quando'
    if (/^(A |Sul )/.test(a)) return 'dove'
    if (/^Il \d/.test(a)) return 'quale'
    if (/^(I miei|La mia)/.test(a)) return 'chi'
    if (/^Un /.test(a)) return 'che cosa'
    if (/^(Due|Uno|Tre)/.test(a)) return en.startsWith('How much') ? 'quanto' : ask.includes('elle ') ? 'quante' : 'quanti'
    return 'come'
  },
  'it.clock/write': ({ nums: [n] }) => { const w = write(n); if (read(w) !== n) throw new Error(w); return w },
  'it.clock/read': (q) => read(it(q, 'The number')),
  'it.clock/time': (q) => {
    const m = /^(?:Sono le|È) (l’una|\w+)(?: (e|meno) ([\w ]+))?\.$/.exec(sentence(q))
    if (!m) throw new Error(sentence(q))
    const h = m[1] === 'l’una' ? 1 : read(m[1]), by = !m[3] ? 0 : m[3] === 'un quarto' ? 15 : m[3] === 'mezza' ? 30 : read(m[3]), t = h * 60 + (m[2] === 'meno' ? -by : by)
    return show(t < 60 ? t + 720 : t)
  },
  'it.clock/evening': (q) => { const m = /alle (\S+?)(?: e (\w+))?\.$/.exec(sentence(q))!; let h = read(m[1]); if (h > 12) h -= 12; return show(h * 60 + (m[2] ? read(m[2]) : 0)) },
  'it.clock/day': (q) => { const [when, , day] = sentence(q).replace('.', '').split(' '); let i = WEEK.indexOf(day); if (i < 0) throw new Error(day); for (const step of when === 'Ieri' ? [1] : when === 'Domani' ? [6] : [6, 6]) i = (i + step) % 7; return WEEK[i] },

  'it.cafe/bar': (q) => {
    const m = /^Vorrei (due|tre|quattro) (\S+) e una? (\S+), per favore\.$/.exec(sentence(q))!, price = (w: string) => { const r = q.rows.filter(([n]) => n === w || plural(n, n.endsWith('a')) === w); if (r.length !== 1) throw new Error(w); return cents(r[0][1]) }
    let sum = price(m[3]); for (let i = 0; i < read(m[1]); i++) sum += price(m[2]); return sum / 100
  },
  'it.cafe/table': (q) => { const [a, b, c, d] = q.rows, [x, y] = [...d[1].matchAll(/\d+/g)].map(Number); let sum = 0; for (let i = 0; i < x; i++) sum += cents(a[1]) + cents(c[1]); for (let i = 0; i < y; i++) sum += cents(b[1]) + cents(c[1]); return sum / 100 },
  'it.cafe/some': (q) => { const w = it(q, 'Sentence').replace('Vorrei ___ ', ''), g = q.rows[2][1]; return joined('di', the(w, g.startsWith('feminine'), g.includes('more'))) },
  'it.way/join': (q) => { const [small, art] = it(q, 'To join').split(' + '), w = it(q, 'Sentence').split('___ ')[1]; if (![false, true].some((f) => [false, true].some((m) => the(w, f, m) === art))) throw new Error(`${art} ${w}`); return joined(small, art) },
  'it.way/turns': (q) => {
    // Walked on a map: a step ahead is a pair, and a turn swaps it.
    let [x, y] = ({ north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0] } as Record<string, number[]>)[/walking (\w+)/.exec(q.all)![1]]
    for (const s of sentence(q).split(', poi ')) if (/destra/.test(s)) [x, y] = [y, -x]; else if (/sinistra/.test(s)) [x, y] = [-y, x]; else if (/indietro/.test(s)) [x, y] = [-x, -y]; else if (!/dritto/.test(s)) throw new Error(s)
    return y > 0 ? 'north' : y < 0 ? 'south' : x > 0 ? 'east' : 'west'
  },

  'it.like/one-many': (q) => (/___ (i|gli|le|questi|queste) /.test(it(q, 'Sentence')) ? 'piacciono' : 'piace'),
  'it.like/who': (q) => ({ I: 'mi', You: 'ti', We: 'ci' })[cell(q, 'English').split(' ')[0]]!,
  'it.past-have/regular': (q) => it(q, 'The verb').replace(/(.)re$/, (_, v: string) => `${v === 'e' ? 'u' : v}to`),
  'it.past-have/own-form': (q) => ODD_PAST[it(q, 'The verb')],
  'it.past-be/ending': (q) => {
    const s = it(q, 'Sentence'), [first, second] = s.toLowerCase().split(' '), many = s.includes(' sono '), fem = first === 'la' || first === 'mia' || first === 'le', v = it(q, 'The verb')
    if (many !== /^(i|gli|le)$/.test(first)) throw new Error(`${first} ${second}`)
    return `${v === 'venire' ? 'venut' : v.replace(/re$/, 't')}${fem ? (many ? 'e' : 'a') : many ? 'i' : 'o'}`
  },
  'it.past-be/helper': (q) => { const rest = it(q, 'Sentence').replace('___ ', '').split(' ')[0]; return odd(rest.endsWith('i') ? 'essere' : 'avere', person(it(q, 'Who'))) },

  'it.read/open': (q) => {
    const [, day, time] = /It’s (\w+), and it’s (\d+:\d+)/.exec(q.all)!, i = ENGLISH.indexOf(day), row = q.rows[i < 5 ? 0 : i - 4][1], now = toMins(time)
    return pickOne(q, [...row.matchAll(/(\d+:\d+)–(\d+:\d+)/g)].some(([, a, b]) => now >= toMins(a) && now < toMins(b)))
  },
  'it.read/late': (q) => { const m = /alle (\d+:\d+), .* di (\w+) minuti/.exec(sentence(q))!; let t = toMins(m[1]); for (let k = read(m[2]); k > 0; k--) t++; return show(t) },
}
