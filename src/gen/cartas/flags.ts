// The three things code can truly see in a few lines of someone's Spanish: a
// question that doesn't open with ¿, a tú and a usted side by side, and a word
// whose accent is missing where that makes no other word. Nothing here says
// that a sentence is wrong. When there's room for doubt, it says nothing.
// docs/cartas.md says why each rule is as narrow as it is.

export interface Flag {
  id: 'opens' | 'you' | 'accents'
  /** What was written, in the writer's own words. */
  quotes: readonly string[]
  /** English, with Spanish between backticks. */
  says: string
}

const bare = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
/** What stands in quotation marks may be somebody else's, or English, or a word being talked about. It's blanked out, and everything else stays where it was. */
const QUOTED = /“[^”]*”|«[^»]*»|"[^"]*"|‘[^’\n]*’|(?<![\p{L}\p{N}])'[^'\n]*'(?!\p{L})/gu
const own = (text: string): string => text.replace(QUOTED, (q) => '·'.repeat(q.length))
/** Whether nothing comes before it in its sentence, so a capital says nothing. */
const first = (text: string, at: number): boolean => !/\p{L}/u.test(text.slice(0, at).split(/[.!?¿¡:\n]/).at(-1)!)
/** A capital in the middle of a sentence, or on a word with another one after it: "Dame Judi", "Union Station". */
const isName = (text: string, w: string, at: number): boolean => w[0] !== w[0].toLowerCase() && (!first(text, at) || /^\s+\p{Lu}/u.test(text.slice(at + w.length)))

// ---------- a question that doesn't open ----------

/** The last few words before each question mark that nothing opened. A ¡ opens one as well, and so does a ¿ some lines up. */
export function unopened(text: string): string[] {
  const out: string[] = [], bared = own(text)
  let asks = false, shouts = false, from = 0
  for (let i = 0; i < text.length; i++) {
    const c = bared[i]
    if (c === '¿') { asks = true; continue }
    if (c === '¡') { shouts = true; continue }
    if (c === '.' || c === '\n') { if (!asks && !shouts) from = i + 1; continue }
    if (c !== '?' && c !== '!') continue
    const start = i
    while (/[?!]/.test(bared[i + 1] ?? '')) i++
    // Only a shout. One inside a question leaves the question open.
    if (!bared.slice(start, i + 1).includes('?')) { if (shouts) shouts = false; else asks = false; if (!asks) from = i + 1; continue }
    const next = bared[i + 1] ?? ' '
    // Doubt in brackets, "(?)", and a web address aren't questions, and don't end one.
    if ((bared[start - 1] === '(' && next === ')') || /[\p{L}\p{N}=]/u.test(next)) continue
    if (!asks && !shouts && /\p{L}/u.test(bared.slice(from, start))) out.push(text.slice(from, start).trim().split(/\s+/).slice(-6).join(' ') + '?')
    asks = shouts = false; from = i + 1
  }
  return out
}

// ---------- tú and usted ----------

const set = (s: string): ReadonlySet<string> => new Set(s.trim().split(/\s+/))
/** Only what can be nothing but tú: no word here is also a noun or somebody else's verb. */
const TU = set(`tú ti contigo tu tus tuyo tuya tuyos tuyas eres estás tienes puedes quieres sabes vienes haces dices necesitas prefieres vives crees has vas
  puedas tengas quieras vengas seas hagas digas podrías tendrías deberías querrías fuiste hiciste dijiste llegaste tuviste pudiste quisiste viniste
  dime dame mándame avísame escríbeme cuéntame llámame espérame perdóname explícame`)
const USTED = set('usted ud vd dígame avíseme mándeme escríbame cuénteme llámeme espéreme perdóneme explíqueme permítame díganos')
/** The first tú and the first usted, where there's one of each. "De tú" and "de usted" are talk about the word itself. */
export function mixes(text: string): [tu: string, usted: string] | null {
  const bared = own(text), ws = [...bared.matchAll(/\p{L}+/gu)], low = ws.map((m) => m[0].toLowerCase())
  let tu = '', usted = ''
  ws.forEach(({ 0: w, index }, i) => {
    const before = low[i - 1] ?? '', is = low[i]
    if (/^(?:tú|usted)$/.test(is) && /^(?:de|el|un)$/.test(before)) return
    if (USTED.has(is)) usted ||= w
    if (is === 'tú' || (TU.has(is) && w !== 'TI' && !isName(bared, w, index)) || (is === 'te' && !isTea(before, low[i + 1] ?? '', bared.slice(index + 2)))) tu ||= w
  })
  return tu && usted ? [tu, usted] : null
}
/** Tea without its accent. The other one has a verb after it, and never a comma or an end. */
const isTea = (before: string, after: string, rest: string): boolean =>
  /^(?:el|un|del|de|mi|su|con|taza|toma|tomar|tomo|beber|prefiero|prefiere)$/.test(before) || /^(?:verde|negro|blanco|rojo|helado|frío|caliente|chai|de|con|sin|y|o)$/.test(after) || !/^\s+\p{L}/u.test(rest)

// ---------- an accent that's missing ----------

/** As they're written. Without its mark, none of these is a word: "numero" and "practico" are, so número and práctico aren't here, and neither is anything that has two spellings. */
export const ACCENTED: readonly string[] = `
  también después aquí allí ahí así adiós día días mediodía todavía además quizás quizá perdón según algún ningún común detrás atrás recién
  jardín café menú sofá autobús jabón limón ratón millón balcón buzón camión avión corazón razón almacén interés estrés
  opinión reunión región religión unión
  jóvenes exámenes imágenes teléfono teléfonos fácil difícil útil móvil débil árbol césped azúcar
  rápido rápida próximo próxima miércoles sábado sábados francés portugués japonés país países tío tía tíos tías
  energía alegría policía garantía compañía librería panadería cafetería heladería tubería guía
  había habían podía podían quería querían vivía vivían decía conocía salía comía creía veía traía debía sabían tenían venían hacían
  podría podrías podrían podríamos gustaría gustarían debería tendría haría estaría iría vendría querría están
  película películas pájaro pájaros plátano lámpara cámara cámaras batería matemáticas química física básico típico simpático simpática único única éxito
  fácilmente rápidamente únicamente próximamente prácticamente difícilmente últimamente
  mañana señor señora señores español española pequeño pequeña compañero compañera cumpleaños otoño niño niña niños niñas
`.trim().split(/\s+/)
/** What comes before -ción and -sión in the words that people write most. The ending alone isn't enough: "televicion" and "occasion" need more than an accent. */
const CION = `ac adapta afirma alimenta anima aplica aten autoriza can cancela celebra clasifica colabora colec competi complica comunica condi confirma construc contamina
  contribu conversa correc crea decora defini descrip devolu direc distribu dura edi educa elec emo esta excep exhibi expedi explica exposi felicita fic fun genera graba habita
  identifica ilumina ilustra imagina infec informa inscrip inspira institu instruc inten interpreta introduc inunda inven investiga invita lec limita lo men modera motiva
  na narra navega no obliga observa opera op organiza orienta participa peti pobla por posi prepara preposi presenta produc programa prohibi promo pronuncia propor protec publica
  reac recep recomenda redac rela repeti reserva respira revolu satisfac sec selec sensa separa situa solu suscrip tradi traduc transforma ubica utiliza vaca varia vota`
const SION = `agre comi compren conclu confu conver deci depre dimen discu diver divi emi excur explo expre exten impre inclu inva le man mi oca pa pen pose preci preten pri profe
  proce revi se suspen televi ten transmi ver vi`
const WRITTEN: ReadonlyMap<string, string> = new Map([...ACCENTED, ...[...set(CION)].map((x) => `${x}ción`), ...[...set(SION)].map((x) => `${x}sión`)].map((w) => [bare(w), w]))
/** Names that are one of these words without its mark, which a sentence can begin with. */
const NAMES = set('alegria corazon frances iria nina nino salia union vivian')
/** Each word that's missing its mark, as it was typed, and as it's written. */
export function unmarked(text: string): [typed: string, written: string][] {
  const out = new Map<string, [string, string]>(), bared = own(text)
  for (const m of bared.matchAll(/[\p{L}\p{N}\p{M}@#./_:?=&%+~-]+/gu)) {
    const lead = /^[-./:_~]*/.exec(m[0])![0].length, w = m[0].slice(lead).replace(/[-./:?=_~]+$/, ''), at = m.index + lead
    // Part of an address, a tag or a compound, a name, or a word in capitals.
    if (!/^\p{L}+$/u.test(w) || bare(w) !== w) continue
    const low = w.toLowerCase()
    if (w !== low && (isName(bared, w, at) || NAMES.has(low) || w === w.toUpperCase())) continue
    const is = WRITTEN.get(low)
    if (is && !out.has(is)) out.set(is, [w, w === low ? is : is[0].toUpperCase() + is.slice(1)])
  }
  return [...out.values()]
}

const listed = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
export function flagsOf(typed: string): Flag[] {
  // A letter and its accent can be two characters in what's pasted.
  const text = typed.normalize('NFC'), asks = unopened(text), you = mixes(text), marks = unmarked(text)
  return [
    ...(asks.length ? [{ id: 'opens', quotes: asks, says: 'In Spanish a question opens with `¿` too. In quick messages, plenty of people leave it out.' } as const] : []),
    ...(you ? [{ id: 'you', quotes: you, says: `There’s \`${you[0]}\`${/^tú$/i.test(you[0]) ? '' : ', for `tú`,'} and \`${you[1]}\`${/^(?:usted|ud|vd)$/i.test(you[1]) ? '' : ', for `usted`'}. If they’re for the same person, pick one. For two people, both can stay.` } as const] : []),
    ...(marks.length ? [{ id: 'accents', quotes: marks.map(([typed]) => typed), says: `${marks.length > 1 ? 'They’re' : 'It’s'} written ${listed(marks.map(([, is]) => `\`${is}\``))}.` } as const] : []),
  ]
}
