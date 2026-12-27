// What every line of "Say it" is held to: enough of each kind, accents and
// marks, nothing said twice here or elsewhere in the app, nothing that its
// lesson hasn't come to yet, and notes that are true of the word they name.

import { describe, expect, it } from 'vitest'
import { TITLES } from '../../ui/lessons/titles.ts'
import { ITALIAN } from '../italian/index.ts'
import { LECTURA } from '../lectura/index.ts'
import { OIDO } from '../listening/es/index.ts'
import { ORECCHIO } from '../listening/it/index.ts'
import { bare } from '../listening/tongues.ts'
import { SKILLS as SPANISH } from '../spanish/index.ts'
import { cells, isWord, unjoin } from '../spanish/words.ts'
import { DILO } from './es.ts'
import { DICO } from './it.ts'
import { firstCapitals, hasCapitals, KINDS, linesOf, prefixOf, read, type Bank, type Item, type Model, type Sound } from './kit.ts'

const BANKS = [['Spanish', DILO], ['Italian', DICO]] as const
const words = (s: string) => s.match(/\p{L}+/gu) ?? []
const flat = (s: string) => bare(s.toLowerCase()).replace(/[^a-z0-9]+/g, ' ').trim()
const course = (b: Bank) => TITLES[b.lang === 'es' ? 'spanish' : 'italian']
const at = (b: Bank, lesson: string) => course(b).findIndex((x) => x.id === lesson)
const models = (b: Bank): { x: Item; m: Model }[] => b.items.flatMap((x) => x.turns.flatMap((t) => t.models.map((m) => ({ x, m }))))
const twice = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i)

describe.each(BANKS)('%s', (_, bank) => {
  it('has about sixty lines to say back, thirty questions and ten goals', () => {
    expect(bank.of.back.length).toBeGreaterThanOrEqual(58); expect(bank.of.back.length).toBeLessThanOrEqual(66)
    expect(bank.of.answer).toHaveLength(30); expect(bank.of.goal).toHaveLength(10)
  })
  it('has every item once, under a name of its own and a lesson that’s there, in the lessons’ order', () => {
    expect(twice(bank.items.map((x) => x.id))).toEqual([])
    for (const x of bank.items) { expect(x.id.startsWith(`${prefixOf(bank.lang)}${x.kind}.`)).toBe(true); expect(course(bank).find((l) => l.id === x.lesson)?.title, x.id).toBe(x.from) }
    for (const k of KINDS) { const order = bank.of[k].map((x) => at(bank, x.lesson)); expect(order, k).toEqual([...order].sort((a, b) => a - b)) }
  })
  it('keeps an item it has once had: the names are in people’s logs', () => {
    expect(KINDS.map((k) => `${k}: ${bank.of[k].map((x) => x.id.split('.')[3]).sort().join(' ')}`)).toMatchSnapshot()
  })
  it('is the shape its kind says: one line, a question with two or three answers, or an errand in two or three turns', () => {
    for (const x of bank.items) {
      if (x.kind === 'back') { expect(x.turns).toHaveLength(1); expect(x.turns[0]).toMatchObject({ them: null, ask: '', hint: [] }); expect(x.turns[0].models).toHaveLength(1) }
      if (x.kind === 'answer') { expect(x.turns).toHaveLength(1); expect(x.turns[0].them!.say, x.id).toMatch(/\?$/); expect(x.turns[0].models.length, x.id).toBeGreaterThanOrEqual(2); expect(x.turns[0].models.length).toBeLessThanOrEqual(3) }
      if (x.kind !== 'goal') continue
      expect(x.turns.length, x.id).toBeGreaterThanOrEqual(2); expect(x.turns.length).toBeLessThanOrEqual(3); expect(x.title, x.id).not.toBe(''); expect(x.scene, x.id).toMatch(/\.$/)
      x.turns.forEach((t, i) => { expect(t.ask, x.id).toMatch(/\.$/); expect(t.hint.length, `${x.id}: ${t.ask}`).toBeGreaterThan(0); expect(t.models).toHaveLength(1); if (i) expect(t.them, x.id).not.toBeNull() })
    }
  })
  it('has one note for each thing to say, and only one', () => {
    for (const x of bank.items) for (const t of x.turns) expect(t.models.filter((m) => m.note), `${x.id}: ${t.models[0].say}`).toHaveLength(1)
  })
  it('starts short and gets longer', () => {
    const n = bank.of.back.map((x) => x.turns[0].models[0].say.split(' ').length)
    expect(n.filter((x) => x <= 4).length).toBeGreaterThanOrEqual(12); expect(Math.min(...n)).toBeGreaterThanOrEqual(3); expect(Math.max(...n)).toBeLessThanOrEqual(10); expect(n.filter((x) => x >= 7).length).toBeGreaterThanOrEqual(12)
    for (const { m } of models(bank)) expect(m.say.split(' ').length, m.say).toBeLessThanOrEqual(12)
  })
  it('says nothing twice, here or anywhere else in the app', () => {
    const mine = bank.items.flatMap(linesOf).map((l) => flat(l.say))
    expect(twice(mine)).toEqual([])
    const theirs = ` ${flat(JSON.stringify([SPANISH, LECTURA.skills, ITALIAN.skills, OIDO.skills, ORECCHIO.skills]).replace(/[«»¦~()[\]{}<>|]|\\n/g, ' '))} `
    expect(mine.filter((x) => x.split(' ').length > 2 && theirs.includes(` ${x} `))).toEqual([])
  })
  it('writes each line as a sentence, with its marks and its English', () => {
    for (const l of bank.items.flatMap(linesOf)) {
      expect(l.say, l.say).toMatch(/^[¿¡]?\p{Lu}/u); expect(l.say, l.say).toMatch(/[.?!]$/); expect(l.en, l.en).toMatch(/^\p{Lu}/u); expect(l.en, l.en).toMatch(/[.?!]$/)
      // Digits are read in as many ways as there are voices, and a straight mark isn't the app's.
      for (const s of [l.say, l.en]) expect(s, s).not.toMatch(/\d|['"`]| {2}|\s[.,?!]| — |\.\.\./)
    }
  })
  it('names a word of its own line in every note, and what it says is true of how that’s spelled', () => {
    for (const { m } of models(bank)) {
      if (!m.note) continue
      const { on, text } = m.note, first = /`([^`]+)`/.exec(text)?.[1]
      expect(first && m.say.includes(first), `${m.say}: ${text}`).toBe(true)
      expect(SPELLED[bank.lang][on], on).toBeDefined(); expect(first, `${on}: ${text}`).toMatch(SPELLED[bank.lang][on]!)
      expect(text, text).toMatch(/[.”]$/); expect(text.split(/\s+/).length, text).toBeLessThanOrEqual(25); expect(text).not.toMatch(/[‹›#|]| — |score|wrong|mistake|accent/)
      // Nothing that this device's own voice may not do: tunes, or a z that two books read two ways.
      expect(text).not.toMatch(/pitch|tune|\bvoice/)
    }
  })
  it('writes a word out by English sounds alone, with every sound it has and the strong beat where the word has it', () => {
    let n = 0
    for (const { m } of models(bank)) {
      for (const { 1: quoted, index } of (m.note?.text ?? '').matchAll(/“([^”]*?)[.,]?”/g)) {
        // Anything between quotes is a plain English sound or word, words of the line, or a respelling.
        if (ENGLISH.has(quoted) || (m.say.includes(quoted) && quoted.includes(' '))) continue
        const word = [...m.note!.text.slice(0, index).matchAll(/`([^`]+)`/g)].at(-1)![1], heard = heardIn(quoted), real = soundsOf(bank.lang, word)
        n++
        expect(quoted, m.say).not.toMatch(NEVER[bank.lang]); if (/^h/i.test(word)) expect(quoted, m.say).not.toMatch(/^h/i)
        // A word that runs on from the one before it is written with that one.
        if (/^(?:h|link)$/.test(m.note!.on) && heard.length > real.length) { expect(heard.toLowerCase().endsWith(real.toLowerCase()), quoted).toBe(true); expect(soundsOf(bank.lang, m.say).toLowerCase(), quoted).toContain(heard.toLowerCase()) }
        else expect(heard.toLowerCase(), `${word}: ${quoted}`).toBe(real.toLowerCase())
        if (!/\p{Lu}/u.test(quoted)) continue
        // One strong beat, and it's the word's own.
        const beats = quoted.split('-'), loud = beats.findIndex((x) => x === x.toUpperCase())
        expect(beats.filter((x) => x === x.toUpperCase()), quoted).toHaveLength(1); expect(beats.join('').replace(/\p{Lu}/gu, ''), quoted).toBe(beats.filter((_, i) => i !== loud).join(''))
        if (bank.lang === 'es') expect(heard, `${word}: ${quoted}`).toBe(heard.slice(0, heard.length - real.length).toLowerCase() + real)
        // Italian writes an accent on a last beat that's loud, and there only.
        else if (beats.length > 1) expect(loud === beats.length - 1, quoted).toBe(/[àèéìòù]$/.test(word))
      }
    }
    expect(n).toBeGreaterThanOrEqual(30)
    // Every note about the beat has one.
    for (const { m } of models(bank)) if (m.note?.on === 'beat') expect(hasCapitals(m), m.say).toBe(true)
  })
})

/** What stands between quotes in a note and is plain English: a sound, or a word that has it. */
const ENGLISH = new Set('o oo uh eh eye the this water onion ni yes jam church million lli go quick kw sk sh w'.split(' '))
/** Spellings that an English reader would say another way. In Italian a j is the soft g, which is just what an English j is. */
const NEVER = { es: /j|v|c(?!h)|gl|gn|[qxziu]|a(?!h)/i, it: /c(?!h)|gl|gn|[qxziu]|a(?!h)/i } as const
/** What an English reader says of a respelling: a letter for each sound, and a capital for the strong vowel. It throws at anything that could be read two ways. */
function heardIn(quoted: string): string {
  const VOWEL: Readonly<Record<string, string>> = { ah: 'a', eh: 'e', e: 'e', ee: 'i', oh: 'o', o: 'o', oo: 'u', ow: 'aw' }, OPEN: Readonly<Record<string, string>> = { ch: 'C', sh: 'S', j: 'J' }
  return quoted.split('-').map((beat) => {
    const m = /^((?:ch|sh|[bdfghjklmnprstvwy])*?)(ah|eh|ee|oh|oo|ow|e|o)([bdfgklmnprst]*)$/.exec(beat.toLowerCase())
    // English says “me,” “to” and “do” with other vowels, and “her” too, so an e or o without its h has a consonant after it, and an e no r.
    if (!m || (/^[eo]$/.test(m[2]) && !m[3]) || (m[2] === 'e' && m[3].startsWith('r'))) throw new Error(`Read two ways: ${quoted}`)
    const v = VOWEL[m[2]]
    return m[1].replace(/ch|sh|j/g, (x) => OPEN[x]).replace(/[CSJ]/g, (x) => ({ C: '1', S: '2', J: '3' })[x]!) + (beat === beat.toUpperCase() ? v[0].toUpperCase() + v.slice(1) : v) + m[3]
  }).join('')
}
/** The same, from how the language spells it. 1, 2 and 3 are ch, sh and the j of “jam.” */
function soundsOf(lang: Bank['lang'], text: string): string {
  return words(text.replace(/’/g, '')).map((w) => {
    const low = w.toLowerCase(), i = lang === 'es' ? loudest(low) : -1
    let s = bare(low)
    // A strong i or u is a beat of its own, so it's marked before the others turn into y and w.
    if (i >= 0) s = s.slice(0, i) + s[i].toUpperCase() + s.slice(i + 1)
    if (lang === 'es') {
      if (/ñ/.test(low)) throw new Error(`No way to write it: ${w}`)
      return s.replace(/ch/gi, '1').replace(/h/g, '').replace(/([qg])u(?=[eiEI])/g, '$1').replace(/c(?=[eiEI])|z/g, 's').replace(/[qc]/g, 'k').replace(/j|g(?=[eiEI])(?<!gu)/g, 'h').replace(/ll/g, 'y').replace(/v/g, 'b')
        .replace(/u(?=[aeioAEIO])/g, 'w').replace(/i(?=[aeouAEOU])/g, 'y').replace(/(?<=[aA])u/g, 'w')
    }
    return s.replace(/sc(?=[ei])/g, '2').replace(/ch/g, 'k').replace(/gh/g, 'G').replace(/^h/, '').replace(/ho$/, 'o').replace(/ci(?=[aou])/g, '1').replace(/gi(?=[aou])/g, '3').replace(/c(?=[ei])/g, '1').replace(/g(?=[ei])/g, '3').replace(/G/g, 'g').replace(/q|c/g, 'k')
      .replace(/u(?=[aeio])/g, 'w').replace(/(?<!r)i(?=[aeou])/g, 'y')
  }).join('')
}
it('hears a respelling the English way, and won’t have one that could be read two ways', () => {
  for (const [quoted, sound] of [['peh-LEE-koo-lah', 'pelIkula'], ['ow-toh-BOOS', 'awtobUs'], ['cheet-TAH', '1ittA'], ['hoo-GAH-bah-mos', 'hugAbamos'], ['pehr-KEH', 'perkE'], ['JOR-noh', '3Orno'], ['dee-rek-SYON', 'direksyOn']] as const) expect(heardIn(quoted), quoted).toBe(sound)
  for (const bad of ['au-to-BUS', 'pe-LI-cu-la', 'cit-TA', 'per-KEH', 'me', 'to', 'SU-bi-to', 'mon-TA-gna', 'qui']) expect(() => heardIn(bad), bad).toThrow('Read two ways')
  // These can be read, and what's read isn't the word.
  expect(heardIn('pehr-CHEH')).not.toBe(soundsOf('it', 'perché')); expect(heardIn('hah-BEE-ah')).not.toBe(soundsOf('es', 'había')); expect(heardIn('joo-GAH-bah-mos')).not.toBe(soundsOf('es', 'jugábamos'))
  for (const [w, sound] of [['jugábamos', 'hugAbamos'], ['había', 'abIa'], ['cuéntame', 'kwEntame'], ['autobús', 'awtobUs'], ['izquierda', 'iskyErda'], ['Muchísimas', 'mu1Isimas'], ['dirección', 'direksyOn']] as const) expect(soundsOf('es', w), w).toBe(sound)
  for (const [w, sound] of [['perché', 'perke'], ['Buongiorno', 'bwon3orno'], ['città', '1itta'], ['l’ho', 'lo'], ['già', '3a'], ['quello', 'kwello']] as const) expect(soundsOf('it', w), w).toBe(sound)
})
it('finds where the capitals first show in a sitting', () => {
  const [plain, drawn] = [DILO.of.back.find((x) => !hasCapitals(x.turns[0].models[0]))!, DILO.of.back.find((x) => hasCapitals(x.turns[0].models[0]))!], late = DILO.of.goal.find((x) => !x.turns[0].models.some(hasCapitals) && x.turns.some((t) => t.models.some(hasCapitals)))!
  expect(firstCapitals([plain, drawn, drawn])).toEqual([1, 0]); expect(firstCapitals([plain])).toBeNull(); expect(firstCapitals([plain, late])![0]).toBe(1); expect(firstCapitals([plain, late])![1]).toBeGreaterThan(0)
})

/** Which letter of a Spanish word carries its weight: the one with an accent, or by the rule for what the word ends in. */
function loudest(word: string): number {
  const w = word.toLowerCase(), marked = w.search(/[áéíóú]/)
  if (marked >= 0) return marked
  // Each beat has one strong vowel, or one weak one with no strong one beside it.
  const beats = [...w.matchAll(/(?:[iu](?=[aeo]))?([aeo])(?:[iuy](?![aeo]))?|([iu])/g)].map((x) => x.index + x[0].search(/[aeo]|[iu]$/))
  return beats.at(beats.length > 1 && /[aeiouns]$/.test(w) ? -2 : -1)!
}
it('finds the loud letter of a Spanish word', () => {
  for (const [w, i] of [['hablo', 1], ['habló', 4], ['ciudad', 4], ['tiene', 2], ['pelicula', 5], ['devolverlo', 6], ['autobús', 5], ['biblioteca', 7], ['fue', 2]] as const) expect(loudest(w), w).toBe(i)
})

/** What the spelling of a word has to have for a note of each kind to be about it. */
const SPELLED: Readonly<Record<Bank['lang'], Partial<Record<Sound, RegExp>>>> = {
  es: {
    roll: /^r|rr|[nls]r/i, tap: /(?<=[^nlsr])r(?!r)/i, vowel: /[eo]$|[eo]\b/i, puff: /(?<!s)[ptkc]/i, beat: /[aeiouáéíóú].*[aeiouáéíóú]/i, glide: /[iu][aeiouáéíó]|[aeo][iuy]/i, link: /[aeiou] [aeiou]/i,
    h: /^h|\sh/i, ny: /ñ/i, mute: /[qg]u[eiéí]/i, soft: /[aeiouáéíóúr][bvdg](?=[aeiouáéíóúlr])/i, b: /v/i, j: /j|g[eiéí]/i, s: /z|c[eiéí]/i, y: /ll|y(?=[aeiou])/i,
  },
  it: {
    roll: /^r|rr/i, tap: /(?<=[^r])r(?!r)/i, vowel: /[eo]$/i, puff: /(?<!s)[ptc]/i, beat: /[aeiouàèéìòù].*[aeiouàèéìòù]/i, link: /’/, h: /^h|’h/i, ny: /gn/i,
    mute: /[cg]i[aouàòù]/i, double: /([bcdfglmnprstv])\1|cq/i, hard: /[cg]h|sc[aou]/i, ch: /(?<!s)[cg][eiéì]/i, sh: /sc[ei]/i, ly: /gli/i, kw: /qu/i, z: /s[bdglmnrv]/i,
  },
}

describe('Spanish', () => {
  /** Words the Spanish page hasn't got, read one by one. */
  const MORE = new Set(`adentro apuntes asiento audífonos ay bolsa borrosa calculadora cancelen cancha cargar comparto correo cuaderno cuchara dirección doscientos enfrente entrenador especial exacto experimentos extra familia favorita gripa hola juegos libre materia mediana montaña montañas muchísimas nevar perfecto pesos pop probadores propio punto quesadilla queso señal sobras talla taquería tipo tráfico volumen zona`.split(' '))
  const lines = DILO.items.flatMap((x) => linesOf(x).map((l) => ({ x, say: l.say })))
  it('has no word that’s misspelled or missing its accent: each is one the Spanish page knows, or on the list here', () => {
    const off = new Set<string>(), used = new Set<string>()
    for (const { say } of lines) for (const m of say.matchAll(/\p{L}+/gu)) {
      const w = m[0].toLowerCase()
      if (w !== m[0] && m.index > 2 && !/[.!?:]\s*[¿¡]?$/.test(say.slice(0, m.index))) continue
      if (!isWord(w)) { if (MORE.has(w)) used.add(w); else off.add(w) }
    }
    expect([...off].sort()).toEqual([]); expect([...MORE].filter((w) => !used.has(w))).toEqual([])
  })
  it('opens every question and shout, and marks what asks', () => {
    for (const { say } of lines) {
      expect(say.split('¿').length, say).toBe(say.split('?').length); expect(say.split('¡').length, say).toBe(say.split('!').length)
      expect(say, say).not.toMatch(/¿(?:\p{L}+ )?(?:que|como|cuando|donde|adonde|quien|cual|cuanto) /iu)
      expect(say, say).not.toMatch(/(?<!\p{L})(?:vosotros|vuestr\p{L}+|os|vos)(?!\p{L})|(?:áis|éis)(?!\p{L})/iu)
    }
  })

  const SER = /\b(?:soy|eres|es|somos|son)\b/i, STRONG = /^(?:tener|estar|poder|poner|saber|hacer|querer|venir|decir|traer)$/, VERB = String.raw`(?!de\b|que\b|más\b|y\b|dos\b)\p{L}+`
  /** The lesson that a line can't do without, wherever its words show one. */
  function takes(say: string): string[] {
    const out: string[] = [], s = say.toLowerCase(), ws = words(s), has = (re: RegExp, id: string) => { if (re.test(s)) out.push(`es.g.${id}`) }
    has(SER, 'ser'); has(/\best(?:oy|ás|á|amos|án)(?!\p{L})/u, 'estar'); has(/(?<!\p{L})hay(?!\p{L})/u, 'hay'); has(/\bgustan?\b/, 'gustar'); has(/\bme (?:encanta|parece|queda|falta|duele)\b|\b(?:te|le) (?:parece|queda)\b|\bnos falta/, 'like-gustar')
    has(/\b(?:voy|vas|va|vamos|van) a \p{L}+r(?!\p{L})/u, 'going-to'); has(/\b(?:tengo|tienes|tiene|hay) que\b/, 'have-to'); has(/\bacabo de\b|\bsigo \p{L}+ndo/u, 'just'); has(/\bestá?\p{L}* \p{L}+ndo\b/u, 'doing'); has(/\bllevas? \p{L}+ años|\bdesde hace\b|\bllevas estudiando/u, 'time-span')
    has(new RegExp(String.raw`(?:^|[¿¡.] ?|\bno )(?:lo|los|las) ${VERB}`, 'u'), 'article'); has(/\b(?:me|te|se) l[oa]s? /, 'double')
    has(/\b(?:me levanto|te levantas|me despierto|nos vemos)\b/, 'routine'); has(/\bme quedo\b|\bme quedé/, 'change-verbs'); has(/\bse me \p{L}+/u, 'slipped')
    has(/\b(?:más|menos) \p{L}+ que\b|\bmás \p{L}+ para ti/u, 'compare'); has(/\bhace \p{L}+ años\b(?<!desde hace un año)/u, 'ago'); has(/(?<!\p{L})(?:he|has|ha|hemos|han) \p{L}+[dt]o(?!\p{L})/u, 'have-done'); has(/\b(?:nunca|nadie)\b/, 'negatives')
    has(/\bpara (?!llevar|comer aquí)|\bpor (?!favor|qué)/u, 'por-para')
    ws.forEach((w, i) => {
      const c = cells(w), only = (...as: string[]) => c.length > 0 && c.every((x) => as.includes(x.as)), again = i > 0 ? ws[i - 1] : ''
      if (only('pret') && !/^(?:el|la|un|una|mi|tu)$/.test(again)) {
        const { verb, who } = c[0]
        out.push(/^(?:ir|ser|dar|ver)$/.test(verb) ? 'es.g.fui' : STRONG.test(verb) ? 'es.g.preterite-strong' : who !== 'yo' && /^(?:dormir|pedir|caer|leer)$/.test(verb) ? 'es.g.preterite-stems' : who === 'yo' && /(?:car|gar|zar)$/.test(verb) ? 'es.g.preterite-spelling' : 'es.g.preterite')
      }
      if (only('imp')) out.push('es.g.imperfect')
      if (only('fut')) out.push('es.g.future')
      if (only('cond')) out.push('es.g.would')
      if (only('subj') && w !== 'entre') out.push('es.g.command-not')
      if (!c.length && !isWord(w) && !MORE.has(w)) return
      const j = c.length ? null : unjoin(w)
      if (j && !/^(?:hola|solo|algo)$/.test(w)) out.push(cells(j.base).some((x) => x.as === 'inf' || x.as === 'ger') ? 'es.g.pronoun-place' : 'es.g.command-pronouns')
    })
    return out
  }
  it('knows what a line takes', () => {
    expect(takes('Me gusta la sopa.')).toContain('es.g.gustar'); expect(takes('Dejé el libro.')).toContain('es.g.preterite'); expect(takes('Nunca he visto eso.')).toContain('es.g.have-done'); expect(takes('Tendré tiempo.')).toContain('es.g.future'); expect(takes('Quiero verlo.')).toContain('es.g.pronoun-place'); expect(takes('Fuimos ayer.')).toContain('es.g.fui'); expect(takes('Vivo cerca.')).toEqual([])
  })
  it('never takes a lesson that comes after its own', () => {
    const off = lines.flatMap(({ x, say }) => takes(say).filter((id) => { expect(at(DILO, id), id).toBeGreaterThanOrEqual(0); return at(DILO, id) > at(DILO, x.lesson) }).map((id) => `${x.lesson}: ${say} (${id})`))
    expect(off).toEqual([])
  })
})

describe('Italian', () => {
  const lines = DICO.items.flatMap((x) => linesOf(x).map((l) => ({ x, say: l.say })))
  /** Words that no Italian lesson here has, read one by one. */
  const MORE = new Set(`aiutarti allenamento altro anch andata andati appunti arte attimo basket basta batteria bella bello benissimo bere buonanotte caduto canto canzoni capito capitolo caricare caricatore carta cerca cerco certo chiedere chitarra chiudono com compiti contanti coreane così cugini dentro dubbio ecco eccole educazione esatto esperimenti fermata finisco finito fisica foglio gentile giacca ginnastica giocato giornata glielo inizia intero invito italiano lago lasagne lentamente lente li lingua lungo magari manca mando margherita matematica materia meglio mensa metropolitana mettermi moltissimo negozi nere ore paga paio palestra pareggiato partita partito peccato piaciuto piccola piccole pioggia poco posto pranzo preferita proprio prossima punto quaderno qual qualche qualcosa quant quasi quello rap rimasti ripetere risotto rumore sbagliato scienze scrivo seconda sentito serie sole solito speciale spremuta stesso storia strumento studi studiamo studiato studio suona suoni suono sveglia sì tanta tanti tessera tiramisù tornare traffico trovare tutta usciamo vacanza vecchia vedo verifica vinto volentieri volo zero`.split(' '))
  it('has no word that isn’t in the app’s other Italian, or on the list here', () => {
    const theirs = new Set(words(JSON.stringify([ITALIAN.skills, ORECCHIO.skills]).toLowerCase())), off = new Set<string>(), used = new Set<string>()
    for (const { say } of lines) for (const w of words(say.toLowerCase())) if (!theirs.has(w)) { if (MORE.has(w)) used.add(w); else off.add(w) }
    expect([...off].sort()).toEqual([]); expect([...MORE].filter((w) => !used.has(w))).toEqual([])
  })
  it('has the accents that Italian writes, and no others', () => {
    for (const { say } of lines) {
      expect(say, say).not.toMatch(/[áíóú¿¡ñ]/); for (const w of words(say.toLowerCase())) expect(w, say).not.toMatch(/[àèéìòù](?!$)|(?<!ch|tr)é$|chè$/)
      expect(say.toLowerCase(), say).not.toMatch(/(?<!\p{L})(?:perche|piu|cosi|gia|citta|puo|venerdi|caffe|po(?!’)|qual’è|un’(?=[^aeiou])|c’e|dov’e|com’e)(?!\p{L})/u)
    }
  })

  const PRESENT = 'abito parlo parla parli studiamo studi studio prendono prende prendi prendiamo capisco suoni suono suona chiudono finisce finisco canto torno mangi mangio dormo vedo inizia scrivo arrivo arriviamo piove costa costano cerco cerca ceniamo paga mando porto gioca conosco'
  const TAKES: readonly (readonly [string, RegExp])[] = [
    ['be-have', /(?<!\p{L})(?:sono|sei(?! e mezza)|è|siamo|siete|ho|hai|ha|abbiamo|hanno)(?!\p{L})/u], ['regular', new RegExp(String.raw`(?<!\p{L})(?:${PRESENT.replace(/ /g, '|')})(?!\p{L})`, 'u')],
    ['going', /(?<!\p{L})(?:vado|vai|andiamo|vanno|faccio|fai|fa|facciamo|vengo|vieni|viene|usciamo)(?!\p{L})/u], ['want', /(?<!\p{L})(?:voglio|vuoi|vuole|posso|puoi|può|devo|deve|dobbiamo|so|sa)(?!\p{L})/u],
    ['ask', /(?:^|[.?!] )(?:e )?(?:che|chi|dove|dov’è|quando|quanto|quanti|quant’è|com’è|come (?!stai|va)|per quando|qual)(?!\p{L}).*\?/u], ['clock', /(?<!\p{L})(?:alle|ore|mezza|un quarto|venerdì|sabato)(?!\p{L})/u], ['cafe', /(?<!\p{L})(?:vorrei|c’è del(?:l[ao]|l’)?)(?!\p{L})/u],
    // After «c’è», ‹della› is “some,” which the café lesson has.
    ['way', /(?<!\p{L}|c’è )(?:al|allo|alla|ai|agli|del|dello|della|dei|dal|dallo|dalla|dai|nel|nello|nella|nei|sul|sulla)(?!\p{L})(?!!)/u], ['like', /piace(?!\p{L})|piacciono/u],
    ['past-have', /(?<!\p{L})(?:ho|hai|ha|abbiamo|hanno) (?:già |ancora )?(?:\p{L}+[aiu]to|fatto|visto|perso|vinto)(?!\p{L})/u], ['past-be', /(?<!\p{L})(?:è|siamo|siete|sono) (?:\p{L}+[aiu]t[oaie]|rimasti)(?!\p{L})/u],
  ]
  /** A piece learned whole, before the lesson that takes it apart. */
  const WHOLE = /^(?:Come stai\?|Ciao, come va\?|E perché no\?|Non c’è male\.)$/
  const takes = (say: string) => TAKES.filter(([, re]) => re.test(say.toLowerCase())).map(([id]) => `it.${id}`)
  it('knows what a line takes', () => {
    expect(takes('Vorrei un caffè.')).toEqual(['it.cafe']); expect(takes('Ho visto Marta.')).toEqual(['it.be-have', 'it.past-have']); expect(takes('È arrivata Marta.')).toEqual(['it.be-have', 'it.past-be']); expect(takes('Dove vai?')).toEqual(['it.going', 'it.ask']); expect(takes('C’è della frutta?')).toEqual(['it.be-have', 'it.cafe']); expect(takes('La porta della scuola.')).toEqual(['it.way'])
  })
  it('never takes a lesson that comes after its own', () => {
    const off = lines.filter(({ say }) => !WHOLE.test(say)).flatMap(({ x, say }) => takes(say).filter((id) => { expect(at(DICO, id), id).toBeGreaterThanOrEqual(0); return at(DICO, id) > at(DICO, x.lesson) }).map((id) => `${x.lesson}: ${say} (${id})`))
    expect(off).toEqual([])
  })
})

it('says so when a line is written wrong', () => {
  expect(() => read('es', 'back', '@ es.g.ser Ser\n[x] Sin traducción.')).toThrow('needs its English'); expect(() => read('es', 'back', 'nothing')).toThrow('What')
  const [y] = read('it', 'goal', '@ it.cafe At the table\n[x] A name | A place.\n? Ask. | uno\na Uno. = One.\n> Sì. = Yes.\n> E poi? = And then?\n? Tell them. | due\na Due. = Two.')
  expect(y.turns[0].reply).toEqual({ say: 'Sì.', en: 'Yes.' }); expect(y.turns[1].them!.say).toBe('E poi?'); expect(y.turns[1].reply).toBeUndefined(); expect(linesOf(y).map((l) => l.say)).toEqual(['Uno.', 'Sì.', 'E poi?', 'Due.'])
  const [x] = read('it', 'goal', '@ it.cafe At the table\n[x] A name | A place.\n? Ask. | uno | due\na Uno. = One. # puff: The p of ‹uno›.')
  expect(x).toMatchObject({ id: 'sayit.it.goal.x', lesson: 'it.cafe', from: 'At the table', title: 'A name', scene: 'A place.' }); expect(x.turns).toEqual([{ them: null, ask: 'Ask.', hint: ['uno', 'due'], models: [{ say: 'Uno.', en: 'One.', note: { on: 'puff', text: 'The p of `uno`.' } }] }])
})
