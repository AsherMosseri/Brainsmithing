// What's Italian on the Italian page, and what's Spanish. Both stand between the
// same marks in its lessons, so a word is taken for Italian unless something says
// Spanish: a letter Italian doesn't have, the word "Spanish" just before it, the
// column it's in, or the list here. What can't be told is left alone.

import type { Lang, Tongue } from '../plain/tongue.ts'

/** Letters and marks that Spanish has and the lessons' Italian doesn't. É is Italian too, but only at the end: "perché". */
const LETTERS = /[ñáíóú¿¡]|é(?=\p{L})/iu
/** The Spanish that turns up with nothing near it to say so. */
const WORDS = new Set(`-ancia -ble -dad abierto ajo bueno conocer cubierto cuerpo derecha derecho diente distancia doctor embarazada es- escribir escuela estar estrella fuego fuerte gasto gato gustan haber hacer hambre harina hay hierba hijo historia hoja hombre hora hospital huevo leche libertad llave llegar lluvia medalla mucho mujer nacido noche nos nosotros nuestro nueve nuevo ocho parientes pedimos perfecto pido posible puente puerta que repetirla saber salir ser subir té tener tirar universidad usted venir verdad viento y`.split(' '))
/** Short pieces of Spanish. */
const LINES = /^(?:el|los|las|ya|hay|he|voy|estoy|tengo|a mi) |^(?:me|te|nos) gustan?\b| le gustan?\b| he /i
/** Letters talked about as letters, prices and times: no language of their own. */
const NEITHER = /^(?:ue|ie|ch|sh|[\d\s.,:€–+-]*)$/i
/** "Spanish `ser`", "Spanish has a `y`", "Spanish says it with `tener`", up to a stop, a comma or a colon. */
const SAID = /\bSpanish\b[^.,:;?!“”]*(?:, in )?$/
const NAMED = /^ (?:is|in) Spanish[.,]/

const spanish = (w: string) => LETTERS.test(w) || LINES.test(w)
const said = (before: string) => SAID.test(before) && !/Italian|there’s/.test(before.slice(before.lastIndexOf('Spanish')))
const plain = (w: string) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
function marked(parts: readonly string[], i: number): Lang | undefined {
  const w = parts[i], before = parts[i - 1], after = parts[i + 1] ?? ''
  if (NEITHER.test(w)) return undefined
  if (spanish(w) || WORDS.has(w.toLowerCase()) || said(before) || NAMED.test(after)) return 'es'
  // "Spanish has `ser` or `estar`", "`té` and `te`": the second goes with the first.
  return i > 2 && /^ (?:or|and|and with) $/.test(before) && marked(parts, i - 2) === 'es' && (said(parts[i - 3]) || plain(parts[i - 2]) === w) ? 'es' : 'it'
}

/** A cell with no marks is Italian if it has a grave accent, starts with an article, is a whole verb or one of the persons, or is a word off a menu or a sign. */
const ITALIAN = [
  /[èìòàù]/i, /^(?:il|lo|la|gli|i|le|un|uno|una|mio|mia) \p{L}|^l’\p{L}|^(?:io|tu|lui, lei|noi|voi|loro)$/u, /^\p{L}+[aei]re$/u,
  /^(?:affittasi|cappuccino|coperto|cornetto|domenica|guasto|lasagne|panino|pizzetta|sabato|saldi|spremuta|uscita)$|^(?:acqua|insalata|pizza|pollo|risotto|spaghetti|vietato) \p{L}+(?: \p{L}+)*$/iu,
]
const ENGLISH = /\b(?:is|to|the|and|where|there|we’re|you’re)\b/i
function bare(c: string): Lang | undefined {
  if (c.includes('`') || ENGLISH.test(c)) return undefined
  return spanish(c) || /^(?:mis?|te|nos) \p{L}+/u.test(c) && !/piac/.test(c) ? 'es' : ITALIAN.some((re) => re.test(c)) ? 'it' : undefined
}

export const ITALIAN_TONGUE: Tongue = {
  marked,
  cell: (rows, row, at) => {
    const c = rows[row][at], headed = rows[0].length > 2 || rows[0][0] === '', head = headed ? (row > 0 ? rows[0][at] : '') : at > 0 ? rows[row][0] : ''
    if (head === 'Spanish') return 'es'
    return head === 'Italian' && headed && !c.includes('`') ? 'it' : bare(c)
  },
  whole: (p) => (p.kind !== 'word' || /English|\d:\d\d|letters|north/.test(p.ask) ? {} : { typed: /the Spanish/.test(p.ask) ? 'es' : 'it' }),
}
