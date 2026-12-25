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
/** What stands under a name, never what every object has: "constructor" is a word like any other. */
function build(): Map<string, Cell[]> {
  const all = new Map<string, Cell[]>(), put = (form: string, cell: Cell) => { const at = all.get(form); if (at) at.push(cell); else all.set(form, [cell]) }
  for (const verb of verbs.keys()) {
    for (const as of TENSES) forms(verb, as).forEach((f, i) => put(f, { verb, as, who: PERSONS[i] }))
    put(verb, { verb, as: 'inf', who: null }); put(gerund(verb), { verb, as: 'ger', who: null })
    const p = participle(verb)
    for (const f of [p, p.replace(/o$/, 'a'), p.replace(/o$/, 'os'), p.replace(/o$/, 'as')]) put(f, { verb, as: 'part', who: null })
    if (verb === 'haber') put('hay', { verb, as: 'pres', who: 'él' })
    if (verb !== 'haber') put(command(verb, 'tú'), { verb, as: 'tú', who: 'tú' })
  }
  return all
}
/** Every verb form this could be. */
export const cells = (form: string): readonly Cell[] => (index ??= build()).get(form) ?? []

/** The same for a form typed without its accents. */
export function loosely(form: string): readonly Cell[] {
  if (cells(form).length) return cells(form)
  if (!bare) { bare = new Map(); for (const [f, c] of index!) if (fold(f) !== f) bare.set(fold(f), [...bare.get(fold(f)) ?? [], ...c]) }
  return bare.get(fold(form)) ?? []
}

/** Pronouns joined to the end: dímelo is di + me + lo. */
const PRON = '(?:me|te|nos|se|le|les)?(?:lo|la|los|las|le|les|me|te|se|nos)'
export function unjoin(form: string, loose = false): { base: string; pro: string } | null {
  const m = new RegExp(`^(.+?)(${PRON})$`).exec(form)
  if (!m) return null
  for (let cut = m[1].length; cut < form.length - 1; cut++) {
    const base = form.slice(0, cut), pro = form.slice(cut)
    if (!new RegExp(`^${PRON}$`).test(pro)) continue
    for (const b of [base, unaccent(base), `${unaccent(base)}s`, ...[...unaccent(base)].map((c, i, all) => all.slice(0, i).join('') + ({ a: 'á', e: 'é', i: 'í', o: 'ó' }[c] ?? c) + all.slice(i + 1).join(''))]) {
      if (cells(b).some((c) => ['inf', 'ger', 'tú', 'subj'].includes(c.as) || (c.as === 'pres' && c.verb === 'ir')) && (join(b, pro) === form || (loose && fold(join(b, pro)) === fold(form)))) return { base: b, pro }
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
/** What a word is by itself, in English, with its verb where it's a form of one. Null for one the page doesn't have. */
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
/** A gap's cue in English, "two years ago", and not in Spanish, "hablar". */
export const inEnglish = (cue: string): boolean => cue.split(/[^\p{L}]+/u).filter(Boolean).some((w) => !isWord(w))
/** One word of a sentence: what it's under, and what it means there. */
interface Reading { word: string; key: string; en: string; rare: boolean }
const BEFORE_NOUN = /^(el|la|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus|este|esta|ese|esa|otro|otra|buen|gran|primer|último|última|ningún|ninguna|mucho|mucha|tanto|tanta|qué|al|del|a|de|en|por|para|con|sin|hasta|desde)$/
const PRONOUN = /^(me|te|se|nos|lo|le|les)$/
/** A form that's two verbs at once, told apart by the words beside it. */
function whichVerb(w: string, before: string | undefined, after: string | undefined): string | null {
  if (/^fu[ei]/.test(w)) return PRONOUN.test(before ?? '') || /^a?dónde$/.test(before ?? '') || after === undefined || /^(a|al|a?dónde|de|con|por|porque|en)$/.test(after) ? 'ir' : 'ser'
  if (w === 'sé') return 'saber'
  if (w === 'ven') return 'venir'
  if (w === 've') return after === 'a' || after === 'al' || after === 'con' ? 'ir' : 'ver'
  if (/^vist/.test(w)) return PRONOUN.test(before ?? '') && w === 'viste' ? 'vestir' : 'ver'
  if (/^si[eé]nt/.test(w)) return PRONOUN.test(before ?? '') && /^(cerca|atrás|ahí|aquí|allí|en|adelante|junto|al|)$/.test(after ?? '') ? 'sentar' : 'sentir'
  if (w === 'di') return !PRONOUN.test(before ?? '') && (after === undefined || /^(algo|que|qué|lo|tu|la)$/.test(after)) ? 'decir' : 'dar'
  return null
}
/** What each word of a sentence means in it. "Sal temprano" isn't salt, and nobody in Puerto Rico is rich for it. Names are left out. */
export function readings(sentence: string): Reading[] {
  const out: Reading[] = []
  for (const part of sentence.split(/[.?!:]/)) {
    const raw = part.split(/[^\p{L}\p{N}]+/u).filter(Boolean), ws = raw.map((w) => w.toLowerCase())
    const finite = (w: string) => cells(w).some((c) => c.who !== null)
    // A verb for sure: a form that's nothing else, however far along it stands.
    const sure = ws.findIndex((w) => finite(w) && !words.has(w))
    ws.forEach((w, i) => {
      if (i > 0 && raw[i] !== w) return
      const before = ws[i - 1], after = ws[i + 1], own = words.get(w), as = whichVerb(w, before, after)
      if (w === 'hay' && after === 'que') { out.push({ word: w, key: w, en: 'hay que: you have to', rare: false }); return }
      if (w === 'hace' && /^(un|una|unos|unas|cuánto|mucho|poco|\d+|dos|tres|cuatro|cinco|seis|siete|ocho|diez|años|días)$/.test(after ?? '')) { out.push({ word: w, key: w, en: 'ago, or for (with a time)', rare: false }); return }
      const isVerb = finite(w) && !/^(para|nada|mande|hay)$/.test(w) && (PRONOUN.test(before ?? '') || (sure < 0 && raw.length > 1 && !BEFORE_NOUN.test(before ?? '') && ws.findIndex((x) => finite(x) && !BEFORE_NOUN.test(ws[ws.indexOf(x) - 1] ?? '')) === i))
      if (own && !isVerb) { out.push({ word: w, key: w, ...own }); return }
      const all = cells(w), c = all.find((x) => x.verb === as) ?? all[0], e = entry(w)
      // Bored, and not "to bore"; everywhere, and not "you split".
      if (c && !(e && (c.as === 'part' ? !cells(before ?? '').some((x) => x.verb === 'haber') && !/^visto|^hecho/.test(w) : /^(todas|otras|muchas)$/.test(before ?? '')))) { const v = verbs.get(c.verb)!; out.push({ word: w, key: c.verb, en: c.as === 'inf' ? v.en : `${c.verb}: ${v.en}`, rare: v.rare }); return }
      if (e) { out.push({ word: w, key: e.key, ...e.m }); return }
      const j = unjoin(w)
      if (j) { const b = cells(j.base).find((x) => x.verb === whichVerb(j.base, j.pro, undefined)) ?? cells(j.base)[0], v = verbs.get(b.verb)!; out.push({ word: w, key: b.verb, en: `${b.verb} + ${j.pro}: ${v.en}`, rare: v.rare }) }
    })
  }
  return out
}
/** Each word of a sentence once, with what it means there. */
export const glossary = (sentence: string): [string, string][] => [...new Map(readings(sentence).map((r) => [r.word, r.en]))]
/** A word of Spanish, as far as this page goes. */
export const isWord = (w: string): boolean => words.has(w) || cells(w).length > 0 || entry(w) !== null || unjoin(w) !== null
/** The words of a sentence that need their meaning beside it, as "impermeable: raincoat". */
export const rareIn = (sentence: string): string[] => [...new Map(readings(sentence).filter((r) => r.rare).map((r) => [r.key, r.en.replace(/^.*: /, '')]))].map(([k, v]) => `${k}: ${v}`)

// ---------- reading what was typed ----------

const NUMBERS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte']
const TENS = new Map([[30, 'treinta'], [40, 'cuarenta'], [50, 'cincuenta'], [60, 'sesenta'], [70, 'setenta'], [80, 'ochenta'], [90, 'noventa'], [100, 'cien']])
const AFTER = new Map([['00', ''], ['15', ' y cuarto'], ['30', ' y media']])
/** What's no part of a sentence: what can't be seen, pictures, and dashes. */
const NOTHING = /\u00ad|[\u200b-\u200f]|[\u2060-\u2064]|\ufeff|\p{Variation_Selector}|\p{Emoji_Modifier}|\p{Extended_Pictographic}|\p{Regional_Indicator}/gu
/** Letters, spaces and marks put in one form: case, spaces, ¿¡ and what ends a sentence don't matter, and a' is á. */
export const normal = (s: string): string => s.normalize('NFC').replace(NOTHING, '').toLowerCase()
  .replace(/([aeiou])['’´`]/g, (_, v: string) => ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' })[v]!).replace(/n[~˜]/g, 'ñ').replace(/u[:¨]/g, 'ü')
  .replace(/\b(\d{1,2}):(00|15|30)\b/g, (_, h: string, m: string) => `${h}${AFTER.get(m)}`)
  .replace(/[^\p{L}\p{N}\p{M}]/gu, ' ').replace(/\b(\d{1,3})\b/g, (x) => NUMBERS[Number(x)] ?? TENS.get(Number(x)) ?? x).replace(/\s+/g, ' ').trim()
export const tokens = (s: string): string[] => normal(s).split(' ').filter(Boolean)
/** Without its accents. The ñ is a letter of its own, and stays. */
export const fold = (s: string): string => s.replace(/[áéíóúü]/g, (c) => (c === 'ü' ? 'u' : unaccent(c)))
/** Letters to change to make one word the other; 4 when that's far too many. */
export function letters(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 3) return 4
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]))); row = next }
  return row[b.length]
}
/** How it sounds in Latin America, roughly: no h, b and v the same, s and z and a soft c the same, ll and y the same. */
export const sound = (s: string): string => fold(s).replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])/g, 's').replace(/ch/g, 'C').replace(/c/g, 'k').replace(/gu(?=[ei])/g, 'G').replace(/g(?=[ei])/g, 'j').replace(/G/g, 'g').replace(/h/g, '').replace(/v/g, 'b').replace(/z/g, 's').replace(/ll/g, 'y').replace(/y$/, 'i')

// ---------- nouns and what matches them ----------

const list = (s: string): Set<string> => new Set(s.trim().split(/\s+/))
const HE = list(`día mapa problema tema clima lunes martes miércoles jueves viernes sábado domingo verano invierno mes año minuto momento rato tiempo fin final futuro lado fondo norte sur
hermano hermanito hijo abuelo abuelito tío señor hombre papá padre equipo cuarto dormitorio baño suelo piso clóset refrigerador refri vaso plato libro capítulo lápiz cuento artículo proyecto grado error español inglés gimnasio pasillo salón parque museo cine lago mar océano centro banco restaurante semáforo autobús camión carro coche auto tren taxi avión viaje camino país mundo lugar sitio accidente kilómetro puerto
desayuno almuerzo lonche pan café té jugo refresco azúcar huevo pollo pescado arroz cacahuate cacahuete maní taco sándwich postre pastel helado hielo chocolate sushi zapato suéter pantalón reloj regalo pie ojo diente estómago hueso teléfono celular móvil mensaje video videojuego cargador internet piano concierto fútbol partido juego entrenamiento ejercicio cumpleaños boleto cuidado secreto permiso favor ruido sonido paseo perro gato sol frío calor dinero dólar trabajo nombre miedo dolor sueño color terror cuadro jardín colegio computador ordenador mole examen vecino vegetal`)
const SHE = list(`casa cocina puerta ventana mesa silla cama luz agua llave caja cosa servilleta tijera recámara habitación escuela clase tarea prueba página mochila pregunta respuesta palabra historia primaria ciencia idea biblioteca cafetería ciudad calle esquina cuadra manzana tienda playa farmacia parada bici bicicleta salida vuelta derecha izquierda milla vacación comida cena leche naranja cebolla galleta fruta verdura carne sopa ensalada sal cuenta ropa chamarra chaqueta camisa flor cabeza mano espalda cara salud computadora foto fotografía tele televisión contraseña línea música canción guitarra película peli serie caricatura pelota práctica fiesta noticia suerte energía oportunidad ayuda lluvia nieve madera empresa compañía edad vida sed hambre razón parte lástima pena hora semana noche tarde mañana vez mamá mami madre hermana hermanita hija tía abuela abuelita señora mujer gente persona nevera escuela carta sábana panza barriga`)
/** Without its plural: canciones, luces, papás. */
const single = (w: string): string[] => [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ces$/, 'z'), w.replace(/([aeio])(n|s)es$/, (_, v: string, c: string) => ({ a: 'á', e: 'é', i: 'í', o: 'ó' })[v]! + c)]
/** el or la, for a noun the page knows, and whether there's more than one. */
export function nounOf(w: string): { g: 'm' | 'f'; many: boolean } | null {
  for (const x of single(w)) { const g = HE.has(x) ? 'm' as const : SHE.has(x) ? 'f' as const : null; if (g) return { g, many: x !== w || /^(tijeras|vacaciones)$/.test(w) } }
  return null
}
let things: Set<string> | null = null
/** The same for a word whose accents are off, and only whether it is one: sabados, autobuses. */
export const isThing = (w: string): boolean => nounOf(w) !== null || single(w).some((x) => (things ??= new Set([...HE, ...SHE].map(fold))).has(x))
/** People who may be a man or a woman, and what's said of them. English doesn't tell, so either is right, as long as they match. */
const PEOPLE = list('amigo primo vecino maestro profesor doctor médico jugador niño chico muchacho alumno compañero mesero camarero enfermero junto ambos cansado aburrido listo preparado perdido seguro nervioso contento enojado enfadado molesto preocupado callado solo ocupado dormido alérgico sentado emocionado pequeño chiquito')
const OF_THEM = new Map<string, string>([...PEOPLE].flatMap((x): [string, string][] => { const f = /o$/.test(x) ? x.replace(/o$/, 'a') : `${x}a`; return [[x, f], [/o$/.test(x) ? `${x}s` : `${x}es`, `${f}s`]] }).concat([['todos', 'todas'], ['ellos', 'ellas']]))
const PERSON = list('amigo primo vecino maestro profesor doctor médico jugador niño chico muchacho alumno compañero mesero camarero enfermero')
const isPerson = (w: string): boolean => PERSON.has(w) || PERSON.has(w.replace(/s$/, '')) || PERSON.has(w.replace(/es$/, ''))
/** Somebody whose gender the sentence gives: then what's said of them is one or the other. */
const GIVEN = /(?<!\p{L})(herman[oa]s?|hermanit[oa]|pap[áa]s?|mam[áa]|padres?|madre|abuel[oa]s?|t[íi][oa]s?|hij[oa]s?|señora?|ana|elena|luc[íi]a|valeria|diego|marcos|tom[áa]s|ella|él)(?!\p{L})/u
const ART_F = new Map([['el', 'la'], ['los', 'las'], ['un', 'una'], ['unos', 'unas'], ['al', 'a la'], ['del', 'de la'], ['este', 'esta'], ['estos', 'estas'], ['nuestro', 'nuestra'], ['nuestros', 'nuestras']])
/** The same sentence with a woman or a girl, or several, where the English doesn't say: amigas, juntas, cansada. Null when there's nobody like that in it. */
export function asWomen(ws: readonly string[]): string[] | null {
  if (GIVEN.test(ws.join(' '))) return null
  let any = false
  const out = ws.flatMap((w, i) => {
    // "todos los domingos" are days, not people.
    if (w === 'todos' && /^(los|las)$/.test(ws[i + 1] ?? '')) return [w]
    if (w === 'solo' && i + 1 < ws.length) return [w]
    const f = OF_THEM.get(w)
    if (f) { any = true; return [f] }
    if (ART_F.has(w) && isPerson(ws[i + 1] ?? '') ) return ART_F.get(w)!.split(' ')
    return [w]
  })
  return any ? out : null
}
/** Two forms of one describing word, or of a noun for people. */
export const samePerson = (a: string, b: string): boolean => OF_THEM.get(a) === b || OF_THEM.get(b) === a

// ---------- one word under two names ----------

/** Same thing, same gender: any of them will do for any other. */
const SAME = `carro coche auto;celular cel móvil teléfono;camión autobús bus;película peli;lentes anteojos;refrigerador refri;papas patatas;jugo zumo;playera camiseta;alberca piscina;chamarra chaqueta;boleto billete;boletos billetes
departamento apartamento;enojado enfadado molesto;enojada enfadada molesta;enojados enfadados molestos;enojadas enfadadas molestas;bonito lindo;bonita linda;bonitos lindos;bonitas lindas;maestro profesor profe;maestra profesora;maestros profesores;maestras profesoras
mamá madre mami;papá padre;papás padres;chico muchacho;chica muchacha;chicos muchachos;chicas muchachas;computadora compu;pastel torta;banqueta acera;rápido rápidamente;despacio lentamente lento;autopista carretera;nunca jamás;solo sólo solamente únicamente;abuelita abuela;abuelito abuelo;foto fotografía;fotos fotografías;súper supermercado;listo preparado;lista preparada;listos preparados;listas preparadas;quizás quizá;entonces pues;mesero camarero;mesera camarera;ahora ahorita;cerca cerquita
todavía aún;luego después;suelo piso;lugar sitio;ruido sonido;mar océano;bici bicicleta;estudiantes alumnos;gimnasio gym;allí ahí allá;aquí acá;picante picosa picoso;méxico méjico;fútbol futbol;video vídeo;chistoso gracioso`
/** Same thing, other gender: with its article changed too. The first is the one the rest turn into. */
const OTHER: ReadonlyMap<string, readonly [string, 'm' | 'f']> = new Map(Object.entries({
  habitación: ['cuarto', 'f'], recámara: ['cuarto', 'f'], dormitorio: ['cuarto', 'm'], colegio: ['escuela', 'm'], cole: ['escuela', 'm'], ordenador: ['computadora', 'm'], computador: ['computadora', 'm'], nevera: ['refrigerador', 'f'], prueba: ['examen', 'f'], panza: ['estómago', 'f'], barriga: ['estómago', 'f'],
}))
const FEM = new Set(['escuela', 'computadora'])
const TO_M = new Map(Object.entries({ la: 'el', una: 'un', esta: 'este', nuestra: 'nuestro', nueva: 'nuevo' }))
const TO_F = new Map(Object.entries({ el: 'la', un: 'una', este: 'esta', nuestro: 'nuestra', al: 'a la', del: 'de la', nuevo: 'nueva' }))
/** Verbs that mean the same here, form for form. The last part is when: what the English, or the sentence, has to have in it. */
const VERB_PAIRS: readonly (readonly [string, string, RegExp?])[] = [
  ['conducir', 'manejar'], ['charlar', 'hablar', /\btalk/i], ['conversar', 'hablar', /\btalk/i], ['platicar', 'hablar', /\btalk/i], ['charlar', 'platicar'], ['conversar', 'platicar'], ['enfadar', 'enojar'], ['comenzar', 'empezar'], ['iniciar', 'empezar'], ['responder', 'contestar'], ['elegir', 'escoger'], ['encender', 'prender'], ['enseñar', 'mostrar'], ['girar', 'doblar'], ['voltear', 'doblar'], ['quebrar', 'romper'], ['hallar', 'encontrar'], ['oír', 'escuchar'], ['duchar', 'bañar'], ['enviar', 'mandar'], ['deletrear', 'escribir'],
  ['devolver', 'regresar', /\b(return|give .*back)\b/i], ['volver', 'regresar', /\b(go|went|gone|come|came|going) back\b|\bgo home\b/i],
  ['ordenar', 'pedir', /\border/i], ['mirar', 'ver', /\b(watch|movie|show|cartoon|game|tv)/i], ['lavar', 'cepillar', /\bteeth\b/i], ['hablar', 'llamar', /\bcall(s|ed)?\b/i], ['marcar', 'llamar', /\bcall(s|ed)?\b/i], ['meter', 'poner', /\bput\b.*\b(in|into)\b/i], ['acabar', 'terminar', /\b(finish|ran out|run out)/i],
]
/** Longer names for one thing, tried in this order on what's between two spaces. Written without accents. */
const PHRASES: readonly (readonly [RegExp, string])[] = ([
  ['mis amig[oa]s y yo', 'nosotros'], ['mi amiga lucia', 'lucía'],
  ['a que horas', 'a qué hora'], ['(tu|mi|su) cumple(?! años)', '$1 cumpleaños'],
  ['telefono celular', 'celular'], ['por favor', ''], ['(una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?: y)? treinta', '$1 y media'], ['(una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?: y)? quince', '$1 y cuarto'],
  ['(en|a|de) la casa', '$1 casa'], ['adonde', 'a dónde'],
  ['ayer (?:en|por) la noche', 'anoche'], ['(?:en|por|de) las? (mañana|tarde|noche)s?', 'en la $1'], ['hoy en la (mañana|tarde|noche)', 'esta $1'],
  ['cada (lunes|martes|miercoles|jueves|viernes)', 'los $1'], ['cada (sabado|domingo)', 'los $1s'], ['todos los (lunes|martes|miercoles|jueves|viernes|sabados|domingos)', 'los $1'], ['cada (mañana|tarde|noche|semana)', 'todas las $1s'], ['cada (dia|año|verano|invierno)', 'todos los $1s'], ['cada mes', 'todos los meses'],
  ['fin(?:es)? de semana', 'fin'], ['hace cuanto(?: tiempo)?(?: que)?', 'hace cuánto que'], ['cuanto(?: tiempo)? hace que', 'hace cuánto que'], ['salon de clases?', 'salón'], ['a menudo', 'seguido'], ['me fascina(n?)', 'me encanta$1'], ['no hay de que', 'de nada'], ['por supuesto', 'claro'],
  ['mucho tiempo', 'mucho'], ['muchas gracias', 'gracias'], ['(?:mas tarde|al rato|mas al rato|mas luego)', 'luego'], ['(?:de nuevo|nuevamente)', 'otra vez'], ['(?:por|en el) internet', 'en línea'], ['online', 'en línea'],
  ['(?:sobre|encima de|arriba de) la mesa', 'en la mesa'], ['(?:tal vez|quizas?)', 'quizás'], ['tan pronto como', 'en cuanto'], ['los (?:dibujos animados|dibujitos)', 'las caricaturas'], ['(?:dibujos animados|dibujitos)', 'caricaturas'],
  ['me quede dormid[oa]', 'me dormí'], ['te quedaste dormid[oa]', 'te dormiste'], ['se quedo dormid[oa]', 'se durmió'], ['nos quedamos dormid[oa]s', 'nos dormimos'], ['se quedaron dormid[oa]s', 'se durmieron'],
  ['de vuelta(?= a | en )', 'doble'], ['da vuelta(?= a | en )', 'dobla'], ['den vuelta(?= a | en )', 'doblen'], ['(mi|tu|su) herman(o|a) (?:menor|pequeñ[oa]|chiquit[oa]|mas chic[oa]|chic[oa])', '$1 hermanit$2'],
  ['(?:a|al|a los|a las) (?:cacahuates?|cacahuetes?|mani|manies)', 'a los cacahuates'], ['(?:me gustaria|quisiera|querria)(?! que )', 'quisiera'], ['(?:pienso|opino) que', 'creo que'], ['(?:piensas|opinas) que', 'crees que'], ['(?<!vamos )a ver(?= que )', 'vamos a ver'],
  ['al peru', 'a perú'], ['del peru', 'de perú'], ['el peru', 'perú'], ['vaso con agua', 'vaso de agua'],
] as const).map(([a, b]) => [new RegExp(` ${a} `, 'gu'), ` ${b} `])
/** The same, where a word can be either: only when the English asks for it. */
const PHRASES_IF: readonly (readonly [RegExp, RegExp, string])[] = ([
  [/\bgame\b/i, 'el juego', 'el partido'], [/\bhome\b/i, '(a|en|de) (?:mi|tu|su|nuestra) casa', '$1 casa'], [/\bgood place\b/i, 'lugar bueno', 'buen lugar'], [/\bmatch\b/i, 'el juego', 'el partido'],
] as const).map(([en, a, b]) => [en, new RegExp(` ${a} `, 'gu'), ` ${b} `])

/** The accents of what a phrase keeps, which are looked for without them. */
const ACCENTED = new Map([['dias', 'días'], ['sabados', 'sábados'], ['miercoles', 'miércoles']])
/** Replaces in a sentence whether or not its accents were typed, and leaves the accents of the rest. */
function replaced(ws: string[], [re, to]: readonly [RegExp, string]): string[] {
  const plain = ` ${ws.join(' ')} `, bare = fold(plain)
  if (!bare.trim() || bare.search(re) < 0) return ws
  let out = '', at = 0
  for (const m of bare.matchAll(re)) {
    if (m.index < at) continue
    const put = to.replace(/\$(\d)/g, (_, n: string) => m[Number(n)] ?? '').replace(/\p{L}+/gu, (w) => ACCENTED.get(w) ?? w)
    out += plain.slice(at, m.index) + put.replace(/ $/, ''); at = m.index + m[0].length - 1
  }
  return (out + plain.slice(at)).trim().split(/\s+/).filter(Boolean)
}

const PERHAPS = [/ a lo mejor /gu, ' quizás '] as const
/** Where a subjunctive stands after `a lo mejor`, which never takes one; 0 when none does. */
export function perhaps(ws: readonly string[]): number {
  const i = ws.findIndex((w, k) => w === 'a' && ws[k + 1] === 'lo' && ws[k + 2] === 'mejor')
  if (i < 0) return 0
  const k = ws.findIndex((w, n) => n > i + 2 && !NOT_VERBS.has(w) && cells(w).some((c) => c.who !== null))
  return k > 0 && cells(ws[k]).every((c) => c.as === 'subj') ? k : 0
}

let same: Map<string, string> | null = null
function synonyms(): Map<string, string> {
  const m = new Map<string, string>()
  for (const g of SAME.split(/[;\n]/)) { const [one, ...rest] = g.trim().split(' '); for (const w of rest) m.set(fold(w), one) }
  return m
}
const all = (v: string): string[] => [v, gerund(v), participle(v), participle(v).replace(/o$/, 'a'), participle(v).replace(/o$/, 'os'), participle(v).replace(/o$/, 'as'), command(v, 'tú'), ...TENSES.flatMap((t) => [...forms(v, t)])]
const pairs = VERB_PAIRS.map(([from, to, when]) => ({ from, to, when, map: null as Map<string, string> | null }))
function mapOf(p: (typeof pairs)[number]): Map<string, string> {
  if (!p.map) { p.map = new Map(); const a = all(p.from), b = all(p.to); a.forEach((w, i) => { if (!p.map!.has(w)) p.map!.set(w, b[i]) }) }
  return p.map
}
/** One name for a verb that has two: oigo is escucho. Pronouns joined on come along. */
function sameVerb(w: string, en: string): string {
  for (const p of pairs) {
    if (p.when && !p.when.test(en)) continue
    const m = mapOf(p), hit = m.get(w)
    if (hit) return hit
    if (!CLITIC_END.test(w)) continue
    const j = unjoin(w), b = j && m.get(j.base)
    if (b) return join(b, j.pro)
  }
  return w
}
const CLITIC_END = /(me|te|se|nos|l[aeo]s?)$/
const one = (w: string): string => { same ??= synonyms(); return same.get(fold(w)) ?? w }

/** Subject pronouns the verb already says. */
const SAID: ReadonlyMap<string, Person> = new Map([['yo', 'yo'], ['tú', 'tú'], ['nosotros', 'nosotros'], ['nosotras', 'nosotros'], ['usted', 'él'], ['ustedes', 'ellos'], ['él', 'él'], ['ella', 'él'], ['ellos', 'ellos'], ['ellas', 'ellos']])
/** The ones that say more than the verb does, and the English that goes with each. */
const NAMED: ReadonlyMap<string, RegExp> = new Map([['él', /\bhe\b/i], ['ella', /\bshe\b/i], ['ellos', /\bthey\b/i], ['ellas', /\bthey\b/i]])
const LIGHT = list('no ya también tampoco nunca siempre casi solo me te se lo la los las le les nos todavía aún ni ayer hoy mañana anoche')
export const ASKS = /^(qué|quién|quiénes|cómo|dónde|adónde|cuándo|cuál|cuáles|cuánt[oa]s?)$/
const PREP = list('a de en con por para sin sobre entre hacia hasta desde según')
const isAs = (w: string, who: Person): boolean => loosely(w).some((c) => c.who === who) || CLITIC_END.test(w) && loosely(unjoin(w)?.base ?? '').some((c) => c.who === who)
const finite = (w: string): boolean => !NOT_VERBS.has(w) && loosely(w).some((c) => c.who !== null)
/** Little words that are also a form of some verb: como, para, nada. */
const NOT_VERBS = list('como para entre nada sobre una uno este esta casa clase sí si mañana tarde medio media vez mesa cada tan')
/** Is the pronoun at `i` one the verb near it repeats? yo in "yo quiero", and not in "yo me gusta". */
function repeated(ws: readonly string[], i: number, en: string): boolean {
  const w = ws[i], who = SAID.get(w)
  if (!who || (NAMED.has(w) && !NAMED.get(w)!.test(en)) || PREP.has(ws[i - 1] ?? '')) return false
  let k = i + 1
  while (k < ws.length && LIGHT.has(ws[k])) k++
  // "Qué él está diciendo" isn't said: after a question word the verb comes first.
  if (ASKS.test(ws[i - 1] ?? '') && finite(ws[k] ?? '')) return false
  const topic = k
  while (k < ws.length && (PREP.has(ws[k]) || ASKS.test(ws[k]) || LIGHT.has(ws[k]))) k++
  if (k < ws.length && finite(ws[k]) && (k === topic || ws.slice(topic, k).some((x) => ASKS.test(x)))) return isAs(ws[k], who)
  // After the verb, or at the very end of what it's said in.
  if (i > 0 && isAs(ws[i - 1], who)) return true
  return (i === ws.length - 1 || /^(si|cuando|porque|aunque)$/.test(ws[i + 1])) && ws.slice(0, i).some((x) => finite(x) && isAs(x, who))
}

/** "A mí" and the like say again what the little pronoun says: me gusta, a mí me gusta. Taken out where that pronoun is there, and the English has the same person. */
const TOO: readonly (readonly [RegExp, RegExp, RegExp])[] = [[/ a él(?= )/g, /^(le|se)$/, /\b(him|he|his)\b|^$/i], [/ a ella(?= )/g, /^(le|se)$/, /\b(her|she)\b|^$/i], [/ a ell[oa]s(?= )/g, /^(les|se)$/, /\b(them|they)\b/i], [/ a m[ií](?= (?:no |ya |tampoco |también |se )?me )| a mí(?= )/g, /^me$/, /\b(me|I|[Mm]y)\b|^$/], [/ a t[ií](?= )/g, /^te$/, /\byour?\b|^$/i], [/ a usted(?= )/g, /^(le|se)$/, /\byour?\b/i], [/ a nosotr[oa]s(?= )/g, /^nos$/, /\b(us|we|our)\b|^$/i]]
const holds = (ws: readonly string[], it: RegExp): boolean => ws.some((w) => it.test(w) || (CLITIC_END.test(w) && w.length > 4 && [...(unjoin(w)?.pro.match(/me|te|se|nos|l[aeo]s?/g) ?? [])].some((x) => it.test(x))))

// ---------- pronouns, before or joined ----------

const PLAIN_CHAIN = list('querer poder deber necesitar soler saber')
const WITH: ReadonlyMap<string, readonly [string, ReadonlySet<string>]> = new Map([['a', ['a', list('ir volver empezar comenzar aprender')]], ['de', ['de', list('acabar dejar terminar tratar')]], ['que', ['que', list('tener')]]])
export const CLITICS = list('me te se nos lo la los las le les')
const isVerb = (w: string, as: 'inf' | 'ger' | 'part'): boolean => loosely(w).some((c) => c.as === as)
const split = (pro: string): string[] => pro.match(/^(me|te|se|nos|les?|los?|las?)(l[aeo]s?|me|te|nos)?$/)?.slice(1).filter(Boolean) ?? [pro]
/** Where the group of verbs that starts at `i` ends (one past it), with the pronouns joined to any of them. */
export function chain(ws: readonly string[], i: number): { end: number; bare: string[]; pros: string[] } {
  const bare = [ws[i]], pros: string[] = []
  let k = i, verbs = new Set(loosely(ws[i]).map((c) => c.verb))
  for (;;) {
    const next = ws[k + 1]
    if (next === undefined) break
    const link = WITH.get(next), take = link && [...verbs].some((v) => link[1].has(v)) ? 2 : 1, w = ws[k + take]
    if (w === undefined) break
    const wants: readonly ('inf' | 'ger' | 'part')[] = take === 2 ? ['inf'] : [...([...verbs].some((v) => PLAIN_CHAIN.has(v)) ? ['inf' as const] : []), ...([...verbs].some((v) => /^(estar|seguir|ir|andar)$/.test(v)) ? ['ger' as const] : []), ...(verbs.has('haber') ? ['part' as const] : [])]
    const j = wants.some((a) => isVerb(w, a)) ? null : CLITIC_END.test(w) ? unjoin(w, true) : null, base = j ? j.base : w
    if (!wants.some((a) => isVerb(base, a))) break
    if (j) pros.push(...split(j.pro))
    if (take === 2) bare.push(next)
    bare.push(base); k += take
    verbs = new Set(loosely(base).map((c) => c.verb))
  }
  return { end: k + 1, bare, pros }
}
/** Pronouns that can stand in either place, all put before the first verb: quiero verlo is lo quiero ver. */
function climbed(ws: string[]): string[] {
  const out: string[] = []
  for (let i = 0; i < ws.length;) {
    if (!finite(ws[i])) { out.push(ws[i++]); continue }
    const { end, bare, pros } = chain(ws, i)
    if (pros.length && !CLITICS.has(ws[i - 1] ?? '')) out.push(...pros, ...bare); else out.push(...ws.slice(i, end))
    i = end
  }
  return out
}

/** "No llego nunca" is "nunca llego". */
function never(ws: string[]): string[] {
  const at = ws.findIndex((w, i) => /^(nunca|jamás|tampoco)$/.test(w) && i > 1), no = at < 0 ? -1 : ws.lastIndexOf('no', at)
  if (no < 0 || ws.slice(no, at).some((w) => /^(que|si|cuando|porque|pero|y)$/.test(w))) return ws
  return [...ws.slice(0, no), ws[at], ...ws.slice(no + 1, at), ...ws.slice(at + 1)]
}

/** "Que mañana llueva" is "que llueva mañana". */
function timeLast(ws: string[]): string[] {
  const i = ws.findIndex((w, k) => w === 'que' && /^(ayer|anoche|hoy|mañana|ahora)$/.test(ws[k + 1] ?? '') && ws.slice(k + 2, k + 6).some((x) => finite(x)))
  if (i < 0 || ws.slice(i + 2).some((w) => /^(que|si|cuando|porque|pero|y|a|en)$/.test(w))) return ws
  return [...ws.slice(0, i + 1), ...ws.slice(i + 2), ws[i + 1]]
}

/** "Todo el mundo está aburrido" is "todos están aburridos". */
function everyone(ws: string[]): string[] {
  const i = ws.findIndex((w, k) => w === 'todo' && (ws[k + 1] === 'mundo' || (ws[k + 1] === 'el' && ws[k + 2] === 'mundo')))
  if (i < 0) return ws
  const rest = ws.slice(i + (ws[i + 1] === 'el' ? 3 : 2)), k = rest.findIndex((w) => finite(w) && !CLITICS.has(w)), c = k < 0 ? undefined : loosely(rest[k]).find((x) => x.who === 'él')
  if (!c || c.who === null) return ws
  rest[k] = forms(c.verb, c.as as Tense)[PERSONS.indexOf('ellos')]
  const after = chain(rest, k).end
  if (/[ao]s$/.test(rest[after] ?? '') && !nounOf(rest[after])) return ws
  if (/[ao]$/.test(rest[after] ?? '') && !nounOf(rest[after])) rest[after] += 's'
  return [...ws.slice(0, i), 'todos', ...rest]
}

/** A sentence's words as they're compared, and beside each the word it was before it got one name with others. */
export interface Words { ws: string[]; as: string[] }
const canons = new Map<string, Words>()
/** A sentence as it's compared: one name for each thing, no subject pronoun the verb already says, and pronouns before the first verb. `en` is what it's meant to say, which settles a few words. */
export const canon = (s: string, en = ''): string[] => compared(s, en).ws
export function compared(s: string, en = ''): Words {
  const key = `${en}|${s}`, had = canons.get(key)
  if (had) return had
  let ws = tokens(s)
  // A lo mejor is tal vez only before the plain verb: a lo mejor llueva isn’t said.
  if (!perhaps(ws)) ws = replaced(ws, PERHAPS)
  for (const x of PHRASES) ws = replaced(ws, x)
  for (const [when, ...x] of PHRASES_IF) if (when.test(en)) ws = replaced(ws, x)
  ws = everyone(ws)
  for (const [it, small, who] of TOO) if (who.test(en) && holds(ws, small)) ws = ` ${ws.join(' ')} `.replace(it, '').trim().split(' ')
  ws = ws.filter((_, i) => !repeated(ws, i, en))
  ws = timeLast(never(climbed(ws)))
  const out: string[] = [], as: string[] = []
  for (const w of ws) {
    const o = OTHER.get(w)
    // me molesta is a verb, not somebody who's annoyed.
    if (/^molest[oa]s?$/.test(w) && CLITICS.has(out.at(-1) ?? '')) { out.push(w); as.push(w) }
    else if (o) {
      const [to] = o, turn = FEM.has(to) ? TO_F : TO_M, before = out.at(-1) ?? '', other = FEM.has(to) ? TO_M : TO_F
      // "el habitación" isn't "el cuarto": with the wrong article it stays as it is.
      if (other.has(before) && !turn.has(before)) { out.push(w); as.push(w); continue }
      if (turn.has(before)) { const x = turn.get(before)!.split(' '); out.splice(-1, 1, ...x); if (x.length > 1) as.splice(-1, 1, ...x) }
      out.push(to); as.push(w)
    } else { const x = one(w); out.push(x === w && !NOT_VERBS.has(w) ? sameVerb(w, en) : x); as.push(w) }
  }
  if (canons.size > 5000) canons.clear()
  const x = { ws: out, as }
  canons.set(key, x)
  return x
}

/** The same thing said in another tense that will do for it here: estoy leyendo and leo, he visto and vi, voy a salir and saldré, solía ver and veía. */
export function loosened(ws: readonly string[]): { ws: string[]; was: Set<'ger' | 'have' | 'going' | 'used'> } {
  const out: string[] = [], was = new Set<'ger' | 'have' | 'going' | 'used'>()
  for (let i = 0; i < ws.length; i++) {
    const c = cells(ws[i]), a = ws[i + 1] ?? '', b = ws[i + 2] ?? ''
    const now = c.find((x) => x.verb === 'estar' && (x.as === 'pres' || x.as === 'imp')), g = now && cells(a).find((x) => x.as === 'ger' && x.verb !== 'ir')
    if (now && g) { out.push(formAs(g.verb, now)); was.add('ger'); i++; continue }
    const has = c.find((x) => x.verb === 'haber' && x.as === 'pres'), p = has && a.endsWith('o') && cells(a).find((x) => x.as === 'part')
    if (has && p) { out.push(formAs(p.verb, { ...has, as: 'pret' })); was.add('have'); i++; continue }
    const goes = c.find((x) => x.verb === 'ir' && x.as === 'pres'), to = goes && a === 'a' && cells(b).find((x) => x.as === 'inf')
    if (goes && to) { out.push(formAs(to.verb, { ...goes, as: 'fut' })); was.add('going'); i += 2; continue }
    const used = c.find((x) => x.verb === 'soler' && x.as === 'imp'), it = used && cells(a).find((x) => x.as === 'inf')
    if (used && it) { out.push(formAs(it.verb, used)); was.add('used'); i++; continue }
    out.push(ws[i])
  }
  return { ws: out, was }
}
/** A request in its plain form: me traerías, me puedes traer and me podrías traer are me traes. `how` is what it was asked with. */
export function plainly(ws: readonly string[], command = false): { ws: string[]; how: 'cond' | 'can' | 'could' | null } {
  let how: 'cond' | 'can' | 'could' | null = null
  const out: string[] = []
  for (let i = 0; i < ws.length; i++) {
    const c: Cell[] = how ? [] : loosely(ws[i]).filter((x) => x.who === 'tú' || x.who === 'él' || x.who === 'ellos')
    const can = c.find((x) => x.verb === 'poder' && (x.as === 'pres' || x.as === 'cond')), to = can && cells(ws[i + 1] ?? '').find((x) => x.as === 'inf')
    if (can && to) { how = can.as === 'cond' ? 'could' : 'can'; out.push(formAs(to.verb, { ...can, as: 'pres' })); i++; continue }
    const would = c.find((x) => x.as === 'cond' && !/^(poder|querer|gustar|ser|estar|haber|deber)$/.test(x.verb))
    if (would) { how = 'cond'; out.push(formAs(would.verb, { ...would, as: 'pres' })); continue }
    if (command && !NOT_VERBS.has(ws[i])) {
      const own = cells(ws[i]), j = own.length ? null : unjoin(ws[i], true), told = (own.length ? own : cells(j?.base ?? '')).filter((x) => x.as === 'tú' || (x.as === 'subj' && (x.who === 'él' || x.who === 'ellos'))).sort((x, y) => Number(y.as === 'tú') - Number(x.as === 'tú'))[0]
      if (told) { out.push(...(j ? split(j.pro) : []), formAs(told.verb, { ...told, as: 'pres' })); continue }
    }
    out.push(ws[i])
  }
  return { ws: out, how }
}
const formAs = (verb: string, c: Cell): string => forms(verb, c.as as Tense)[PERSONS.indexOf(c.who!)]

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
