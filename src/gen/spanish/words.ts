// What the page knows about single words: every form of its verbs, what words
// mean, which words are one word under two names, and which ones only an accent
// tells apart.

import { command, forms, gerund, join, participle, PERSONS, TENSES, unaccent, type Person, type Tense } from './conjugate.ts'
import { VERBS, WORDS } from './lexicon.ts'

// ---------- what words mean ----------

interface Meaning { en: string; /** Past the first thousand or so, so it's shown beside the question. */ rare: boolean }
const table = (s: string): Map<string, Meaning> => new Map(s.trim().split(/\s*[\n;]\s*/).filter(Boolean).map((x) => { const [es, en] = x.split('='), rare = es.startsWith('*'); return [rare ? es.slice(1) : es, { en, rare }] }))
const words = table(WORDS), verbs = table(VERBS)
export const verbList = (): string[] => [...verbs.keys()]

// ---------- forms of verbs ----------

export type Cell = { verb: string; as: Tense | 'inf' | 'ger' | 'part' | 'tú' ; who: Person | null }
let index: Map<string, Cell[]> | null = null, bare: Map<string, Cell[]> | null = null
function build(): Map<string, Cell[]> {
  const all = new Map<string, Cell[]>(), put = (form: string, cell: Cell) => { const at = all.get(form); if (at) at.push(cell); else all.set(form, [cell]) }
  for (const verb of verbs.keys()) {
    for (const as of TENSES) forms(verb, as).forEach((f, i) => put(f, { verb, as, who: PERSONS[i] }))
    put(verb, { verb, as: 'inf', who: null }); put(gerund(verb), { verb, as: 'ger', who: null })
    const p = participle(verb)
    for (const f of [p, p.replace(/o$/, 'a'), p.replace(/o$/, 'os'), p.replace(/o$/, 'as')]) put(f, { verb, as: 'part', who: null })
    if (verb !== 'haber') put(command(verb, 'tú'), { verb, as: 'tú', who: 'tú' })
  }
  return all
}
/** Every verb form this could be. */
export const cells = (form: string): readonly Cell[] => (index ??= build()).get(form) ?? []

/** The same for a form typed without its accents. */
function loosely(form: string): readonly Cell[] {
  if (cells(form).length) return cells(form)
  if (!bare) { bare = new Map(); for (const [f, c] of index!) if (fold(f) !== f) bare.set(fold(f), [...bare.get(fold(f)) ?? [], ...c]) }
  return bare.get(fold(form)) ?? []
}

/** Pronouns joined to the end: dímelo is di + me + lo. */
const PRON = '(?:me|te|nos|se|le|les)?(?:lo|la|los|las|le|les|me|te|se|nos)'
export function unjoin(form: string): { base: string; pro: string } | null {
  const m = new RegExp(`^(.+?)(${PRON})$`).exec(form)
  if (!m) return null
  for (let cut = m[1].length; cut < form.length - 1; cut++) {
    const base = form.slice(0, cut), pro = form.slice(cut)
    if (!new RegExp(`^${PRON}$`).test(pro)) continue
    for (const b of [base, unaccent(base), `${unaccent(base)}s`, ...[...unaccent(base)].map((c, i, all) => all.slice(0, i).join('') + ({ a: 'á', e: 'é', i: 'í', o: 'ó' }[c] ?? c) + all.slice(i + 1).join(''))]) {
      if (cells(b).some((c) => ['inf', 'ger', 'tú', 'subj'].includes(c.as) || (c.as === 'pres' && c.verb === 'ir')) && join(b, pro) === form) return { base: b, pro }
    }
  }
  return null
}

/** The entry a word is under: itself, or without its plural or its feminine. */
function entry(w: string): { key: string; m: Meaning } | null {
  const tries = [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/a$/, 'o'), w.replace(/as$/, 'o'), w.replace(/ces$/, 'z'), w.replace(/a$/, ''), w.replace(/ones$/, 'ón'), w.replace(/eses$/, 'és'), w.replace(/ñoles$/, 'ñol'), w.replace(/ita$/, 'ito')]
  for (const key of tries) { const m = words.get(key); if (m) return { key, m } }
  return null
}
/** What a word is, in English, with its verb where it's a form of one. Null for one the page doesn't have. */
export function meaning(word: string): string | null {
  const w = word.toLowerCase(), e = words.get(w)
  if (e) return e.en
  const c = cells(w)[0]
  if (c) { const en = verbs.get(c.verb)!.en; return c.as === 'inf' ? en : `${c.verb}: ${en}` }
  const j = unjoin(w)
  if (j) { const b = cells(j.base)[0]; return `${b.verb} + ${j.pro}: ${verbs.get(b.verb)!.en}` }
  const x = entry(w)
  return x ? x.m.en : null
}
/** A word of Spanish, as far as this page goes. */
export const isWord = (w: string): boolean => words.has(w) || cells(w).length > 0 || entry(w) !== null || unjoin(w) !== null
/** The words of a sentence that need their meaning beside it, as "impermeable: raincoat". */
export function rareIn(sentence: string): string[] {
  const out = new Map<string, string>()
  for (const w of tokens(sentence)) {
    const e = entry(w)
    if (words.has(w) || (e && !cells(w).length)) { if (e!.m.rare) out.set(e!.key, e!.m.en); continue }
    const j = cells(w).length ? null : unjoin(w), c = cells(w)[0] ?? (j && cells(j.base)[0])
    if (c && verbs.get(c.verb)!.rare) out.set(c.verb, verbs.get(c.verb)!.en)
  }
  return [...out].map(([k, v]) => `${k}: ${v}`)
}

// ---------- reading what was typed ----------

const NUMBERS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte']
/** Letters, spaces and marks put in one form: case, spaces, ¿¡ and what ends a sentence don't matter, and a' is á. */
export const normal = (s: string): string => s.normalize('NFC').toLowerCase()
  .replace(/([aeiou])['’´`]/g, (_, v: string) => ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' })[v]!).replace(/n[~˜]/g, 'ñ').replace(/u[:¨]/g, 'ü')
  .replace(/[¿?¡!.,;:"“”«»()…'’-]/g, ' ').replace(/\b(\d{1,2})\b/g, (x) => NUMBERS[Number(x)] ?? x).replace(/\s+/g, ' ').trim()
export const tokens = (s: string): string[] => normal(s).split(' ').filter(Boolean)
/** Without its accents. The ñ is a letter of its own, and stays. */
export const fold = (s: string): string => s.replace(/[áéíóúü]/g, (c) => (c === 'ü' ? 'u' : unaccent(c)))

// ---------- one word under two names ----------

/** Same thing, same gender: any of them will do for any other. */
const SAME = `carro coche auto;celular cel móvil teléfono;camión autobús bus;película peli;lentes anteojos;refrigerador refri;papas patatas;jugo zumo;playera camiseta;alberca piscina;chamarra chaqueta;boleto billete;boletos billetes
departamento apartamento;enojado enfadado molesto;enojada enfadada molesta;enojados enfadados molestos;enojadas enfadadas molestas;bonito lindo;bonita linda;bonitos lindos;bonitas lindas;maestro profesor;maestra profesora;maestros profesores;maestras profesoras
mamá madre;papá padre;papás padres;chico muchacho;chica muchacha;chicos muchachos;chicas muchachas;computadora compu;pastel torta;banqueta acera;rápido rápidamente;autopista carretera;nunca jamás;solo sólo solamente únicamente;abuelita abuela;abuelito abuelo;foto fotografía;fotos fotografías;súper supermercado;listo preparado;lista preparada;listos preparados;listas preparadas;quizás quizá;entonces pues;mesero camarero;mesera camarera;ahora ahorita;cerca cerquita`
/** Same thing, other gender: with its article changed too. The first is the one the rest turn into. */
const OTHER: Readonly<Record<string, readonly [string, 'm' | 'f']>> = {
  habitación: ['cuarto', 'f'], recámara: ['cuarto', 'f'], dormitorio: ['cuarto', 'm'], colegio: ['escuela', 'm'], cole: ['escuela', 'm'], ordenador: ['computadora', 'm'], computador: ['computadora', 'm'], nevera: ['refrigerador', 'f'], examen: ['examen', 'm'], prueba: ['examen', 'f'],
}
const FEM = new Set(['escuela', 'computadora'])
const TO_M: Readonly<Record<string, string>> = { la: 'el', una: 'un', esta: 'este', nuestra: 'nuestro', nueva: 'nuevo' }
const TO_F: Readonly<Record<string, string>> = { el: 'la', un: 'una', este: 'esta', nuestro: 'nuestra', al: 'a la', del: 'de la', nuevo: 'nueva' }
/** Verbs that mean the same here, form for form. */
const VERB_PAIRS = 'conducir=manejar charlar=platicar conversar=platicar enfadar=enojar regresar=volver comenzar=empezar responder=contestar elegir=escoger encender=prender enseñar=mostrar'
const PHRASES: readonly (readonly [string, string])[] = [['teléfono celular', 'celular'], ['en la casa', 'en casa'], ['a la casa', 'a casa'], ['de la casa', 'de casa'], ['por la noche', 'en la noche'], ['por la mañana', 'en la mañana'], ['por la tarde', 'en la tarde'], ['fin de semana', 'fin'], ['salón de clases', 'salón'], ['a menudo', 'seguido'], ['me fascina', 'me encanta'], ['no hay de qué', 'de nada'], ['por supuesto', 'claro']]

let same: Map<string, string> | null = null
function synonyms(): Map<string, string> {
  const m = new Map<string, string>()
  for (const g of SAME.split(/[;\n]/)) { const [one, ...rest] = g.trim().split(' '); for (const w of rest) m.set(fold(w), one) }
  for (const pair of VERB_PAIRS.split(' ')) {
    const [from, to] = pair.split('=')
    const all = (v: string) => [v, gerund(v), participle(v), command(v, 'tú'), ...TENSES.flatMap((t) => [...forms(v, t)]), ...['me', 'te', 'se', 'nos', 'lo', 'la'].flatMap((p) => [join(v, p), join(gerund(v), p)])]
    const a = all(from), b = all(to)
    // Keyed with its accents: hablo and habló are two words.
    a.forEach((w, i) => m.set(`=${w}`, b[i]))
  }
  return m
}
const one = (w: string): string => { same ??= synonyms(); return same.get(`=${w}`) ?? same.get(fold(w)) ?? w }

/** Subject pronouns the verb already says. */
const SAID: Readonly<Record<string, Person>> = { yo: 'yo', tú: 'tú', nosotros: 'nosotros', nosotras: 'nosotros' }
const LIGHT = new Set('no ya también tampoco nunca siempre casi solo me te se lo la los las le les nos todavía aún ni'.split(' '))
const isAs = (w: string, who: Person): boolean => loosely(w).some((c) => c.who === who && c.as !== 'tú')
/** Is the pronoun at `i` one the verb next to it repeats? yo in "yo quiero", and not in "yo me gusta". */
function repeated(ws: readonly string[], i: number): boolean {
  const who = SAID[ws[i]]
  if (!who) return false
  let k = i + 1
  while (k < ws.length && LIGHT.has(ws[k])) k++
  if (k < ws.length && loosely(ws[k]).some((c) => c.who !== null)) return isAs(ws[k], who)
  return i > 0 && isAs(ws[i - 1], who)
}
/** A sentence as it's compared: one name for each thing, and no subject pronoun the verb already says. */
export function canon(s: string): string[] {
  let ws = tokens(s)
  ws = ws.filter((_, i) => !repeated(ws, i))
  const out: string[] = []
  for (const w of ws) {
    const o = OTHER[w]
    if (o && o[0] !== w) {
      const [to] = o, turn = FEM.has(to) ? TO_F : TO_M, before = out.at(-1) ?? '', other = FEM.has(to) ? TO_M : TO_F
      // "el habitación" isn't "el cuarto": with the wrong article it stays as it is.
      if (other[before] && !turn[before]) { out.push(w); continue }
      if (turn[before]) out.splice(-1, 1, ...turn[before].split(' '))
      out.push(to)
    } else out.push(one(w))
  }
  let text = ` ${out.join(' ')} `
  for (const [a, b] of PHRASES) text = text.replaceAll(` ${a} `, ` ${b} `)
  return text.trim().split(' ').filter(Boolean)
}

// ---------- what an accent changes ----------

const PAIRS = new Set('tú tu él el mí mi sí si té te sé se dé de más mas qué que cómo como dónde donde cuándo cuando quién quien cuál cual cuánto cuanto cuánta cuánta papá papa está esta éste este ésta aún aun año ano sábana sabana público publicó'.split(' '))
const SAME_WORD = new Set(['sólo', 'solo', 'éste', 'este', 'ésta', 'guión', 'guion'])
/** Whether `typed`, which has the same letters as `right`, is a word of its own. */
export function otherWord(typed: string, right: string): boolean {
  if (typed === right || (SAME_WORD.has(typed) && SAME_WORD.has(right))) return false
  if (words.get(right)?.en === '(a name)') return false
  return PAIRS.has(typed) || cells(typed).length > 0 || words.has(typed)
}

// ---------- saying what a form is ----------

const WHO: Readonly<Record<Person, string>> = { yo: 'yo', tú: 'tú', él: 'él, ella or usted', nosotros: 'nosotros', ellos: 'ellos, ellas or ustedes' }
const AS: Readonly<Record<Cell['as'], string>> = { pres: 'present', pret: 'preterite', imp: 'imperfect', fut: 'future', cond: 'conditional', subj: 'subjunctive', inf: 'infinitive', ger: '-ndo form', part: 'participle', tú: 'tú command' }
/** "yo in the preterite", or "the infinitive". */
export const named = (c: Cell): string => (c.as === 'tú' ? 'the tú command' : c.who ? `${WHO[c.who]} in the ${AS[c.as]}` : `the ${AS[c.as]}`)
