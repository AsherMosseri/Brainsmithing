// What the longer reads and the letters are held to: their length and shape,
// questions that rest on a line of the text, choices whose looks give nothing
// away, no grammar from a lesson after a text's own, and Spanish with its marks.

import { describe, expect, it } from 'vitest'
import { TITLES } from '../../ui/lessons/titles.ts'
import { cells, isWord } from '../spanish/words.ts'
import { LEVELS, marked, plainOf, readLetters, readReads, textOf, wordsIn, type Part } from './kit.ts'
import { LETTERS } from './letters.ts'
import { READS } from './reads/index.ts'

const twice = (xs: readonly string[]) => xs.filter((x, i) => xs.indexOf(x) !== i)
const at = (lesson: string) => TITLES.spanish.findIndex((x) => x.id === lesson)
const ticked = (s: string): string[] => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1])
const flat = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
/** Every Spanish line on both pages, and where it is. */
const SPANISH: readonly (readonly [string, string])[] = [
  ...READS.flatMap((r) => [[r.id, r.title] as const, ...r.parts.map((p) => [r.id, textOf(p)] as const), ...r.questions.flatMap((q) => (q.lang === 'es' ? [q.ask, ...q.choices.map((c) => c.text)].map((s) => [r.id, s] as const) : []))]),
  ...LETTERS.flatMap((l) => [...l.parts, ...l.model].map((p) => [l.id, textOf(p)] as const)),
]
const ENGLISH: readonly (readonly [string, string])[] = [
  ...READS.flatMap((r) => [r.about, r.from, ...r.questions.flatMap((q) => [...q.choices.map((c) => c.why), ...(q.lang === 'en' ? [q.ask] : [])])].map((s) => [r.id, s] as const)),
  ...LETTERS.flatMap((l) => [l.title, l.scene, l.why, ...l.todo, ...l.checks, ...l.phrases.map((p) => p.why)].map((s) => [l.id, s] as const)),
]

describe('the longer reads', () => {
  it('are sixteen, of thirteen kinds, from the present to the subjunctive, each under a name of its own', () => {
    expect(READS).toHaveLength(16); expect(new Set(READS.map((r) => r.kind)).size).toBe(13)
    expect(LEVELS.map((n) => READS.filter((r) => r.level === n).length)).toEqual([6, 6, 4])
    expect(READS.map((r) => r.level)).toEqual([...READS.map((r) => r.level)].sort())
    expect(twice([...READS, ...LETTERS].map((x) => x.id))).toEqual([]); expect(twice(READS.map((r) => r.title))).toEqual([])
    // The names are in people's logs and on their devices.
    expect([READS, LETTERS].map((xs) => xs.map((x) => x.id.split('.')[2]).join(' '))).toEqual([
      'alberca gato sopa cine paraguas reloj piano partido librero buzo maleta luz consejo trompeta agua ernesto',
      'familia planes tarea tienda club perdon biblioteca refugio llave plantas sorpresa perro',
    ])
  })
  it('have 150 to 250 words, in short pieces', () => {
    for (const r of READS) {
      const n = wordsIn(plainOf(r.parts))
      expect(n, r.id).toBeGreaterThanOrEqual(150); expect(n, r.id).toBeLessThanOrEqual(250); expect(r.parts.length, r.id).toBeGreaterThanOrEqual(9)
      for (const p of r.parts) expect(wordsIn(textOf(p)), textOf(p)).toBeLessThanOrEqual(45)
      expect(r.about, r.id).toMatch(/^\p{Lu}.*[^.]$/u); expect(r.from, r.id).toMatch(/\.$/)
    }
  })
  it('tell what a few harder words mean, once each, and never one that a question asks about', () => {
    for (const r of READS) {
      const ws = r.parts.flatMap((p) => p.ink.filter((x) => x.means))
      expect(ws.length, r.id).toBeGreaterThanOrEqual(4); expect(ws.length, r.id).toBeLessThanOrEqual(16)
      expect(twice(ws.map((x) => x.text)), r.id).toEqual([])
      for (const w of ws) { expect(w.means, w.text).toMatch(/^[a-z][a-z ,()'’-]*$/i); expect(w.text.split(' ').length, w.text).toBeLessThanOrEqual(4) }
      for (const q of r.questions) if (/quiere decir “|What’s a `|What does `|¿Qué son “/.test(q.ask)) for (const w of ws) expect(ticked(q.ask).concat([...q.ask.matchAll(/“([^”]+)”/g)].map((m) => m[1])), `${r.id}: ${q.ask}`).not.toContain(w.text)
    }
  })
  it('take no grammar from a lesson after their own', () => {
    /** What a form can only be, and the lesson it's in. A command has the subjunctive's form, and its lesson comes first. */
    const FROM = { pret: 'es.g.preterite', imp: 'es.g.imperfect', fut: 'es.g.future', cond: 'es.g.would', subj: 'es.g.command-not' } as const
    for (const r of READS) {
      const own = at(r.lesson)
      expect(own, `${r.id}: ${r.lesson}`).toBeGreaterThanOrEqual(0)
      for (const w of plainOf(r.parts).toLowerCase().match(/\p{L}+/gu) ?? []) {
        const as = new Set(cells(w).map((c) => c.as)), [only] = as
        if (as.size === 1 && only in FROM && !/^(?:entre|para|nada|cerca|sobre|baja)$/.test(w)) expect(at(FROM[only as keyof typeof FROM]), `${r.id}: ${w} (${only})`).toBeLessThanOrEqual(own)
      }
      if (r.level === 1) expect(own, r.id).toBeLessThan(at('es.g.preterite'))
    }
    expect(at('es.g.preterite')).toBeGreaterThan(0)
  })
})

describe('their questions', () => {
  const all = READS.flatMap((r) => r.questions.map((q) => ({ r, q })))
  it('are four to a text, in English for the first six and in Spanish after', () => {
    for (const r of READS) { expect(r.questions, r.id).toHaveLength(4); expect(new Set(r.questions.map((q) => q.lang)), r.id).toEqual(new Set([r.level === 1 ? 'en' : 'es'])) }
  })
  it('each rest on a line that’s in one part of the text, and nowhere else', () => {
    for (const { r, q } of all) {
      const holds = r.parts.filter((p) => textOf(p).includes(q.line))
      expect(holds, `${r.id}: ${q.line}`).toHaveLength(1)
      const ink = marked(holds[0].ink, q.line)
      expect(ink.map((x) => x.text).join('')).toBe(textOf(holds[0])); expect(ink.filter((x) => x.on).map((x) => x.text).join(''), `${r.id}: a word is cut in two by “${q.line}”`).toBe(q.line)
    }
  })
  it('have one right choice of three, and a reason for each that quotes the text', () => {
    for (const { r, q } of all) {
      const text = flat(plainOf(r.parts)), where = `${r.id}: ${q.ask}`
      expect(q.choices, where).toHaveLength(3); expect(q.choices.filter((c) => c.ok), where).toHaveLength(1); expect(twice(q.choices.map((c) => c.text)), where).toEqual([])
      expect(q.ask, where).toMatch(/\?$/)
      for (const c of q.choices) {
        expect(wordsIn(c.why), c.why).toBeGreaterThanOrEqual(6); expect(wordsIn(c.why), c.why).toBeLessThanOrEqual(45); expect(c.why, c.why).toMatch(/[.?!][`”]?$/)
        expect(ticked(c.why).some((t) => text.includes(flat(t)) || (t.length > 5 && text.includes(flat(t).slice(0, 5)))), `${where} ${c.why}`).toBe(true)
      }
    }
  })
  it('give nothing away by their length', () => {
    const n = (s: string) => s.length, right = all.map(({ q }) => ({ me: n(q.choices.find((c) => c.ok)!.text), rest: q.choices.filter((c) => !c.ok).map((c) => n(c.text)) }))
    const longest = right.filter((x) => x.me > Math.max(...x.rest) * 1.15).length / right.length, shortest = right.filter((x) => x.me < Math.min(...x.rest) / 1.15).length / right.length
    expect(longest).toBeLessThan(0.38); expect(shortest).toBeLessThan(0.38)
    for (const { r, q } of all) { const ends = new Set(q.choices.map((c) => /[.?!]$/.test(c.text))); expect(ends.size, `${r.id}: ${q.ask}`).toBe(1) }
  })
})

describe('the letters', () => {
  it('are twelve, by email, message and note, to tú, usted and ustedes', () => {
    expect(LETTERS).toHaveLength(12); expect(new Set(LETTERS.map((l) => l.by))).toEqual(new Set(['email', 'message', 'note'])); expect(new Set(LETTERS.map((l) => l.you))).toEqual(new Set(['tú', 'usted', 'ustedes']))
    expect(LETTERS.map((l) => l.level)).toEqual([...LETTERS.map((l) => l.level)].sort())
    expect(LETTERS.filter((l) => l.you === 'tú').length).toBeGreaterThanOrEqual(3); expect(LETTERS.filter((l) => l.you === 'usted').length).toBeGreaterThanOrEqual(3)
  })
  it('ask for two or three things, and each has something to look for afterward', () => {
    for (const l of LETTERS) {
      expect(l.todo.length, l.id).toBeGreaterThanOrEqual(2); expect(l.todo.length, l.id).toBeLessThanOrEqual(3); expect(l.checks, l.id).toHaveLength(l.todo.length + 1)
      for (const t of l.todo) expect(t, l.id).toMatch(/^\p{Lu}.*\.$/u)
      for (const c of l.checks) expect(c, l.id).toMatch(/^(?:Is|Are|Does|Would|Could) .*\?/)
      expect(l.scene, l.id).toMatch(/\byour?\b/i); expect(l.why, l.id).toMatch(/`/)
    }
  })
  it('have one answer about as long as they are, with three of its phrases explained', () => {
    for (const l of LETTERS) {
      const model = plainOf(l.model), n = wordsIn(model)
      expect(n, l.id).toBeGreaterThanOrEqual(40); expect(n, l.id).toBeLessThanOrEqual(80); expect(l.phrases, l.id).toHaveLength(3)
      for (const p of l.phrases) for (const piece of p.es.split(/…|, /)) if (piece.trim().length > 1) expect(flat(model), `${l.id}: ${p.es}`).toContain(flat(piece))
    }
  })
  it('have an answer that uses their “you”, and no other', () => {
    for (const l of LETTERS) {
      const ws = plainOf(l.model).toLowerCase().match(/\p{L}+/gu) ?? [], tu = ws.filter((w) => /^(?:tú|te|ti|tu|tus|contigo)$/.test(w))
      if (l.you === 'tú') expect(tu.length, l.id).toBeGreaterThan(0); else expect(tu, l.id).toEqual([])
      if (l.you === 'tú') expect(ws, l.id).not.toContain('usted')
    }
  })
})

describe('the Spanish', () => {
  /** Words the Spanish page hasn't got, read one by one. A name isn't here: it has its capital inside a sentence. */
  const MORE = new Set(`abrazo abril acaso aceite acercó acerque acompañar administración admitió adulto aeropuerto agregar agujero ajo alberca ale aleta aletas alumnos amparo anillo animal animales aplausos armar asustes atención atentamente avisos ay b batería beto boda bolsa bomberos bosque brazo broma buzo buzón c caben cabra cabía calcetines calcetín caldo calentar campo candado canela cansa cartel celebró charco cientos cinta cliente club cocodrilo columna completa común correo cortinas costumbres cualquier cuarenta cuatrocientas cubeta cubetas cucharadas cuida cuidé curioso cámara d dani debajo delante demás desarmamos descubrimos descubrió descubrí despertador detrás detuvo devolución diferentes directora discutían disfrute dueños dura duran durar edificio elevador embargo empataron encima enfrente entrenador entrevista equivoca equivocados equivoque ernesto escalera escoba especial esposo estación estantes estimada estimado estimados estrellas exactamente exagero experimento familia favorita favorito fideo fideos flotaba formal fotografiar fotografía fuego funciona función fábrica globos gol goles golf gorda gordo gorra gotea gramos gris guantes heladería hilda hola hombro honesto huéspedes interés jarra juguete junte justo júpiter kilos ladra ladridos laguna letras librero licuar limpieza limón litro llena llene llorar lámpara maleta mancha mango mantequilla mapache marisol mayo medianoche mercado metal mitad mojado moverlos moverse mueve máquina músico nariz natación normal normalmente nota notas nubes número números objeto ochenta oficina olla orden oscuras oscuridad palomitas palos panadería papel paquetes par paraguas pasos pateó patio pato pedazo peligro perfecta perfecto periódico pesa pez pieza piezas pijama pila plano planta plantas plomero plástico portero porterías presentación programa propongo préstamos punto puro queja queso quinto quité raqueta rara raro realidad recepción reconocer redondo refugio regaba reglas remedios resbaloso reservar respiración reunión revés rey riego riegue rincón robot rogelio rosa ruedas salta saludos salvavidas sam sano según serio servicio sesenta siguiente sistema sobró sombra sospecha sospeche soñaste tardamos tardar tardé teatro teclas tela terco teresa tiburón tierra tipos toalla toallas tomate tomates tornillos tortuga trompeta tubo títere títeres unicornios urgente veintidós venta veterinaria vidrio villa violín volcanes árbitro única únicos`.split(' '))
  it('has no word that’s misspelled or missing its accent: each is one the Spanish page knows, or on the list here', () => {
    const off = new Set<string>(), used = new Set<string>()
    for (const [, say] of SPANISH) for (const m of say.matchAll(/\p{L}+/gu)) {
      const w = m[0].toLowerCase()
      if (w !== m[0] && m.index > 1 && !/[.!?:“]\s*[¿¡“]*$/.test(say.slice(0, m.index))) continue
      if (!isWord(w)) { if (MORE.has(w)) used.add(w); else off.add(w) }
    }
    expect([...off].sort()).toEqual([]); expect([...MORE].filter((w) => !used.has(w))).toEqual([])
  })
  it('opens every question and shout, marks what asks, and is Latin American', () => {
    for (const [id, s] of SPANISH) {
      const where = `${id}: ${s}`
      expect(s.split('¿').length, where).toBe(s.split('?').length); expect(s.split('¡').length, where).toBe(s.split('!').length); expect(s.split('“').length, where).toBe(s.split('”').length)
      expect(s, where).not.toMatch(/¿(?:(?:a|de|en|por|para|con|y) )?(?:que|como|cuando|donde|adonde|quien|cual|cuanto) /iu)
      expect(s, where).not.toMatch(/(?<!\p{L})(?:vosotros|vuestr\p{L}+|os|vos|coger|cogí|ordenador|coche)(?!\p{L})|(?:áis|(?<!diecis)éis)(?!\p{L})/iu)
      expect(s, where).not.toMatch(/['"`]| {2}|\s[.,?!:;]| — |\.\.\.|[{}=|]/)
    }
  })
  it('has its stops after a closing quotation mark, and also after “¿…?”, as Spanish has them, and a line of its own after a greeting', () => {
    const off = /[.,]”|”(?=$|\s+[¿¡“\p{Lu}])/u
    for (const s of ['“Hola.” ¿Quién?', '“Hola”, dijo. “¿Quién es?”', '“¿Quién es?” ¿Qué quiere?', '“Hola,” dijo.']) expect(s).toMatch(off)
    for (const s of ['“Hola”. ¿Quién?', '“¿Quién es?”, dijo. “¿Y tú?”.', '¿Qué es “hola”?', 'el “alto” del cuarto']) expect(s).not.toMatch(off)
    for (const [id, s] of SPANISH) { expect(s, `${id}: ${s}`).not.toMatch(off); expect(s, `${id}: ${s}`).not.toMatch(/^(?:querid|estimad|hola|buen|vecin)[^.:?!]*: /iu) }
  })
  it('is all in backticks inside the English, which has its own marks', () => {
    for (const [id, s] of ENGLISH) {
      expect(s.split('`').length % 2, `${id}: ${s}`).toBe(1); expect(s, `${id}: ${s}`).not.toMatch(/['"]| {2}|\s[.,?!]| — |\.\.\.|[{}|~]/)
      const bare = s.replace(/`[^`]*`/g, '').replace(/Inés|Ramón|Tomás|Lucía|Los Búhos|señora|Cárdenas|Núñez|Julián/g, '')
      expect(bare, `${id}: ${s}`).not.toMatch(/[¿¡ñáéíóú]/)
    }
  })
})

describe('the format', () => {
  it('says so when a line is written wrong', () => {
    expect(() => readReads('Hola.')).toThrow('before any text'); expect(() => readReads('@ x|1|sign|es.g.ser|X|Y\n? What?\n+ no reason')).toThrow('a reason'); expect(() => readReads('@ x|1|sign|es.g.ser|X')).toThrow('6 cells')
    expect(() => readLetters('@ x|9|email|tú|X')).toThrow('a level')
  })
  it('keeps a word that tells its meaning whole when a line across it is marked', () => {
    const [r] = readReads('@ x|1|sign|es.g.ser|X|Y\nUn {gato=cat} gris duerme.'), [p] = r.parts as [Part]
    expect(marked(p.ink, 'gato gris')).toEqual([{ text: 'Un ', on: false }, { text: 'gato', means: 'cat', on: true }, { text: ' gris', on: true }, { text: ' duerme.', on: false }])
    expect(marked(p.ink, undefined).every((x) => !x.on)).toBe(true)
  })
})
