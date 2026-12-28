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
/** What someone else said isn't the writer's own. */
const QUOTED = /“[^”]*”|«[^»]*»|"[^"]*"/g

// ---------- a question that doesn't open ----------

/** The last few words before each question mark that nothing opened. A ¡ opens one as well, and so does a ¿ some lines up. */
export function unopened(text: string): string[] {
  const out: string[] = []
  let open = false, from = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '¿' || c === '¡') { open = true; continue }
    if (c === '.' || c === '\n') { if (!open) from = i + 1; continue }
    if (c !== '?' && c !== '!') continue
    const start = i
    while (/[?!]/.test(text[i + 1] ?? '')) i++
    // Only a shout.
    if (!text.slice(start, i + 1).includes('?')) { open = false; from = i + 1; continue }
    // Doubt in brackets, "(?)", and a web address aren't questions.
    const said = text.slice(from, start).trim(), next = text[i + 1] ?? ' '
    if (!open && /\p{L}/u.test(said) && !(text[start - 1] === '(' && next === ')') && !/[\p{L}\p{N}=]/u.test(next)) out.push(said.split(/\s+/).slice(-6).join(' ') + '?')
    open = false; from = i + 1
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
  const ws = [...text.replace(QUOTED, ' ').matchAll(/\p{L}+/gu)].map((m) => m[0]), low = ws.map((w) => w.toLowerCase())
  let tu = '', usted = ''
  low.forEach((w, i) => {
    const before = low[i - 1] ?? ''
    if (/^(?:tú|usted)$/.test(w) && /^(?:de|el|un)$/.test(before)) return
    // "Un te" is tea without its accent.
    if (TU.has(w) || (w === 'te' && !/^(?:el|un|del|de|mi|su|con|taza|toma|tomar|tomo|beber)$/.test(before))) tu ||= ws[i]
    if (USTED.has(w)) usted ||= ws[i]
  })
  return tu && usted ? [tu, usted] : null
}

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
const WRITTEN: ReadonlyMap<string, string> = new Map(ACCENTED.map((w) => [bare(w), w]))
/** Each word that's missing its mark, as it was typed, and as it's written. */
export function unmarked(text: string): [typed: string, written: string][] {
  const out = new Map<string, [string, string]>()
  for (const m of text.matchAll(/[\p{L}@./_-]+/gu)) {
    const w = m[0].replace(/^[-./]+|[-./]+$/g, '')
    // Part of an address or a compound, a name, or a word in capitals.
    if (!/^\p{L}+$/u.test(w) || bare(w) !== w) continue
    const first = !/\p{L}/u.test(text.slice(0, m.index).split(/[.!?¿¡:\n]/).at(-1)!), low = w.toLowerCase()
    if (w !== low && (!first || w === w.toUpperCase())) continue
    // Every word that ends in -ción or -sión has its accent there. A capital could be a name: Concepcion.
    const is = WRITTEN.get(low) ?? (w === low && /^\p{L}{2,}[cs]ion$/u.test(w) && !w.endsWith('ssion') ? `${w.slice(0, -3)}ión` : undefined)
    if (is && !out.has(is)) out.set(is, [w, w === low ? is : is[0].toUpperCase() + is.slice(1)])
  }
  return [...out.values()]
}

const listed = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
export function flagsOf(text: string): Flag[] {
  const asks = unopened(text), you = mixes(text), marks = unmarked(text)
  return [
    ...(asks.length ? [{ id: 'opens', quotes: asks, says: 'In Spanish a question opens with `¿` too. In quick messages, plenty of people leave it out.' } as const] : []),
    ...(you ? [{ id: 'you', quotes: you, says: `\`${you[0]}\` goes with \`tú\`, and \`${you[1]}\` with \`usted\`. If they’re for the same person, pick one. For two people, both can stay.` } as const] : []),
    ...(marks.length ? [{ id: 'accents', quotes: marks.map(([typed]) => typed), says: `${marks.length > 1 ? 'They’re' : 'It’s'} written ${listed(marks.map(([, is]) => `\`${is}\``))}.` } as const] : []),
  ]
}
