// What's typed by ear, right and wrong: what counts as heard, what's only
// spelling, what's asked about, and what each slip is called.

import { describe, expect, it } from 'vitest'
import { earPage } from '../../subjects/listening/course.ts'
import { OIDO } from './es/index.ts'
import { ORECCHIO } from './it/index.ts'
import type { Problem } from './kit.ts'
import { bare, TONGUES, toks, wordIt } from './tongues.ts'

const PAGES = { es: earPage('spanish-by-ear', OIDO, 'es'), it: earPage('italian-by-ear', ORECCHIO, 'it') }
type Lang = keyof typeof PAGES
const whole = (say: string, also: readonly string[] = []): Problem => ({ skill: '', kind: 'type', seed: 0, ask: '', say: [say], cut: [], key: say, also, options: [], heard: false, what: '', talk: -1, en: '', why: '' })
const gap = (line: string, also: readonly string[] = []): Problem => { const [, a, b, c] = /^(.*)«(.+)»(.*)$/.exec(line)!; return { ...whole(a + b + c, also), kind: 'gap', cut: [a, b, c], key: b } }
const at = (lang: Lang, p: Problem, typed: string) => PAGES[lang].course.judge(p, { typed })
const es = (say: string, typed: string) => at('es', whole(say), typed), it_ = (say: string, typed: string) => at('it', whole(say), typed)
const key = (s: string, lang: Lang) => toks(s, TONGUES[lang]).map((t) => bare(t.k)).join(' ')

describe('heard, however it’s written', () => {
  it.each([
    ['¿Qué hora es en Lima?', 'que hora es en lima'], ['Hay que pedir permiso primero.', 'ay que pedir permiso primero'], ['Lo hice en cinco minutos.', 'lo ise en 5 minutos'],
    ['Mi vecina toca el piano muy bien.', 'mi besina toka el piano mui vien'], ['Llegó el jueves.', 'yegó el juebes'], ['Pon los huevos aquí.', 'pon los uevos aqui'], ['Lo que quiero es dormir.', 'lo q quiero es dormir'], ['Lo que quiero es dormir.', 'lo k kiero es dormir'], ['Mañana cenamos.', 'manana senamos'],
    ['Somos cinco en mi familia.', 'Somos 5 em mi familia'.replace('em', 'en')], ['¿Quieres agua o jugo?', 'quieres agua o jugo'], ['El señor Gil es amable.', 'el sr. Gil es amable'],
    ['Tú sabes que él viene.', 'tu sabes que el viene'], ['Está al fondo.', 'está al fondo!!'],
  ])('%s = %s', (say, typed) => { expect(es(say, typed)).toMatchObject({ v: 'right' }) })
  it.each([
    ['Chi viene a cena?', 'ki viene a cena'], ['L’acqua è fredda.', "l'acqua e fredda"], ['L’acqua è fredda.', 'lacqua è freda'], ['Il bagno è in fondo.', 'il baño è in fondo'], ['Hanno un cane.', 'anno un cane'],
    ['Mio figlio ha tre anni.', 'mio filio a 3 anni'], ['La città è grande.', "la citta' è grande"], ['Compro i biglietti.', 'compro i bigletti'.replace('gle', 'glie')], ['Perché non vieni?', 'perchè non vieni'], ['Abbiamo mezz’ora di pausa.', 'abbiamo mezza ora di pausa'], ['Abbiamo mezz’ora di pausa.', 'abbiamo 1/2 ora di pausa'],
  ])('%s = %s', (say, typed) => { expect(it_(say, typed)).toMatchObject({ v: 'right' }) })
  it('shows how it’s written when that’s different, and says nothing when it isn’t', () => {
    expect(es('Hay que pedir permiso.', 'ay que pedir permiso')).toEqual({ v: 'right', printed: ['Heard right. It’s written `Hay`.'] })
    expect(es('Hay que pedir permiso.', 'hay que pedir permiso')).toEqual({ v: 'right', printed: [] })
    expect(es('¿Qué pasó?', 'que pasó')).toEqual({ v: 'right', printed: ['Heard right. It’s written `Qué`.'] })
  })
  it('takes a gap with the words around it, and an apostrophe it stands behind', () => {
    const p = gap('Te espero «en la entrada» del cine.')
    for (const x of ['en la entrada', 'espero en la entrada', 'en la entrada del cine', 'Te espero en la entrada del cine.']) expect(at('es', p, x), x).toMatchObject({ v: 'right' })
    expect(at('it', gap('Dov’è l’«uscita»?'), 'l’uscita')).toMatchObject({ v: 'right' }); expect(at('it', gap('Dov’è l’«uscita»?'), 'uscita')).toMatchObject({ v: 'right' })
  })
})

describe('numbers, as digits or in words', () => {
  it.each([
    ['es', 'sesenta y dos', '62'], ['es', 'doscientas doce', '212'], ['es', 'dos mil once', '2011'], ['es', 'dos mil', '2.000'], ['es', 'mil doscientos', '1,200'], ['es', 'veintitrés', '23'], ['es', 'quinientas', '500'], ['es', 'ciento cuarenta', '140'], ['es', 'cien', '100'],
    ['es', 'cinco cinco cinco, cero uno, veintitrés', '555-0123'], ['es', 'cinco cinco cinco, cero uno, veintitrés', '5550123'], ['es', 'cinco cinco cinco, cero uno, veintitrés', '(555) 01 23'], ['es', 'siete siete uno nueve', '7719'],
    ['es', 'a las siete y cuarto', 'a las 7:15'], ['es', 'a las ocho y media', 'a las 8:30'], ['es', 'a las ocho y media', 'a las ocho y treinta'], ['es', 'a la una y diez', 'a la 1:10'], ['es', 'a las nueve menos diez', 'a las 8:50'], ['es', 'un cuarto para las seis', 'las 5:45'], ['es', 'las dos y cinco', 'las 2:05'], ['es', 'a las cuatro', 'a las 4:00'],
    ['es', 'veintidós con cincuenta', '22.50'], ['es', 'nueve con noventa y nueve', '9,99'], ['es', 'el primero de agosto', 'el 1 de agosto'], ['es', 'el primero de agosto', 'el 1º de agosto'],
    ['it', 'sessantadue', '62'], ['it', 'sessantatré', '63'], ['it', 'ventotto', '28'], ['it', 'novemila', '9.000'], ['it', 'duecentododici', '212'], ['it', 'diciannovemila', '19000'],
    ['it', 'alle nove e mezza', 'alle 9:30'], ['it', 'alle nove e mezza', 'alle nove e mezzo'], ['it', 'le due e un quarto', 'le 2.15'], ['it', 'alle sette meno un quarto', 'alle 6:45'], ['it', 'all’una', "all'1"], ['it', 'dalle nove alle tredici', 'dalle 9 alle 13'],
    ['it', 'quattro euro e cinquanta', '4,50 euro'], ['it', 'il primo agosto', 'il 1° agosto'],
  ] as const)('%s: %s = %s', (lang, a, b) => { expect(key(a, lang)).toBe(key(b, lang)) })
  it('knows a dollar sign, a euro sign, and am and pm for the words they stand for', () => {
    expect(es('Son ochenta y cinco pesos.', 'son $85')).toMatchObject({ v: 'right' }); expect(it_('Il biglietto costa dodici euro.', 'il biglietto costa 12 €')).toMatchObject({ v: 'right' }); expect(it_('Sono quattro euro e cinquanta.', 'sono €4,50')).toMatchObject({ v: 'right' })
    expect(es('Llega a las cuatro de la tarde.', 'llega a las 4 p.m.')).toMatchObject({ v: 'right' }); expect(es('Llega a las cuatro de la mañana.', 'llega a las 4 pm')).toMatchObject({ v: 'miss' })
  })
  it('and never takes one number for another', () => {
    for (const [a, b] of [['Son sesenta.', 'son setenta'], ['Son las dos y diez.', 'son las 12:10'], ['Vivo en el tres cero dos.', 'vivo en el 312'], ['Son catorce.', 'son 40'], ['Falta un cuarto para las seis.', 'falta un cuarto para las siete']]) expect(es(a, b), b).toMatchObject({ v: 'miss' })
    for (const [a, b] of [['Costa sessanta euro.', 'costa settanta euro'], ['Sono le due e un quarto.', 'sono le 2:45']]) expect(it_(a, b), b).toMatchObject({ v: 'miss' })
  })
  it('makes the Italian words as they’re written', () => { expect([1, 3, 21, 28, 33, 61, 88, 100, 108, 212, 480, 999].map(wordIt)).toEqual(['uno', 'tre', 'ventuno', 'ventotto', 'trentatre', 'sessantuno', 'ottantotto', 'cento', 'centootto', 'duecentododici', 'quattrocentoottanta', 'novecentonovantanove']) })
})

describe('numbers, near what was said', () => {
  const v = (lang: Lang, say: string, typed: string) => at(lang, whole(say), typed).v
  it('keeps the coins apart from the bills, however the two are joined', () => {
    for (const x of ['9.99', '9,99', '9 99', '9 con 99', '9 y 99', '$9.99', 'nueve con noventa y nueve', 'nuebe con nobenta y nuebe']) expect(v('es', 'Cuesta nueve con noventa y nueve.', `cuesta ${x}`), x).toBe('right')
    for (const x of ['999', 'novecientos noventa y nueve', '99.9', '9.90']) expect(v('es', 'Cuesta nueve con noventa y nueve.', `cuesta ${x}`), x).toBe('miss')
    for (const x of ['22.5', '22,5', '22.50']) expect(v('es', 'Cuesta veintidós con cincuenta.', `cuesta ${x}`), x).toBe('right')
    for (const x of ['2250', 'dos mil doscientos cincuenta', '22.05']) expect(v('es', 'Cuesta veintidós con cincuenta.', `cuesta ${x}`), x).toBe('miss')
    expect(v('es', 'Son trescientos cincuenta.', 'son 3.50')).toBe('miss'); expect(v('es', 'Son doce pesos.', 'son $12.00')).toBe('right')
    for (const x of ['2 euro 40', '2,40 euro', '2 euro e 40', '€2.4']) expect(v('it', 'Sono due euro e quaranta.', `sono ${x}`), x).toBe('right')
    expect(v('it', 'Sono due euro e quaranta.', 'sono 240 euro')).toBe('miss')
  })
  it('takes a number written in pieces, and shows how it’s written', () => {
    for (const [lang, say, typed] of [
      ['es', 'Son trescientos cincuenta.', 'son tres cientos cincuenta'], ['es', 'Son mil doscientos.', 'son mil dos cientos'], ['es', 'Son dieciséis puntos.', 'son diez y seis puntos'], ['es', 'Es el ciento cuarenta.', 'es el cien cuarenta'],
      ['it', 'Sono ventotto.', 'sono venti otto'], ['it', 'Sono ventotto.', 'sono vent’otto'], ['it', 'Sono sessantadue.', 'sono sessanta due'], ['it', 'Sono centoventi.', 'sono cento venti'], ['it', 'È la stanza duecentododici.', 'è la stanza due cento dodici'], ['it', 'Sono novemila.', 'sono nove mila'],
    ] as const) expect(at(lang, whole(say), typed), typed).toEqual({ v: 'right', printed: [expect.stringMatching(/^Heard right\. It’s written `/) as unknown] })
    for (const x of ['9mila', '9 mila', '9.000']) expect(v('it', 'Sono novemila.', `sono ${x}`), x).toBe('right')
    // One word for 31 to 99, as some write it.
    for (const [n, x] of [['ochenta y nueve', 'ochentainueve'], ['sesenta y dos', 'sesentaidós'], ['treinta y un', 'treintaiún'], ['trescientos cuarenta y seis', 'trescientos cuarentaiséis'], ['noventa y nueve', 'nobentaynuebe']]) expect(es(`Leí ${n} libros.`, `leí ${x} libros`), x).toEqual({ v: 'right', printed: [`Heard right. It’s written \`${n}\`.`] })
    expect(v('es', 'Leí ochenta y nueve libros.', 'leí ochentaiocho libros')).toBe('miss')
    // The hour and its minutes stay two numbers, and cinco cientos isn’t quinientos.
    expect(v('es', 'Es a las diez y seis.', 'es a las 10:06')).toBe('right'); expect(v('es', 'Es a las diez y seis.', 'es a las 16')).toBe('miss'); expect(v('es', 'Son quinientos.', 'son cinco cientos')).toBe('miss'); expect(v('es', 'Son cien.', 'son cien')).toBe('right')
    expect(v('it', 'Sono le sei e venti.', 'sono le sei venti')).toBe('right')
  })
  it('takes the hour in digits any way, and in words only as it was said', () => {
    for (const [lang, say, yes, no] of [
      ['es', 'Son diez para las nueve.', 'son las 8:50', 'son las ocho y cincuenta'], ['es', 'Son diez para las nueve.', 'son 10 para las 9', 'son las nueve menos diez'],
      ['it', 'Chiude alle sette meno un quarto.', 'chiude alle 6:45', 'chiude alle sei e quarantacinque'], ['it', 'Chiude alle sette meno un quarto.', 'chiude alle 7 meno 1/4', 'chiude alle sette e un quarto'],
    ] as const) { expect(v(lang, say, yes), yes).toBe('right'); expect(v(lang, say, no), no).toBe('miss') }
    const p = gap('Il treno parte «alle diciotto e dieci».', ['alle 6:10'])
    for (const x of ['alle 18:10', 'alle 18.10', 'alle 6:10']) expect(at('it', p, x), x).toMatchObject({ v: 'right' })
    expect(at('it', p, 'alle sei e dieci')).toMatchObject({ v: 'miss' })
    for (const x of ['1', '1ro', '1ero', '1º']) expect(v('es', 'Es el primero de agosto.', `es el ${x} de agosto`), x).toBe('right')
    expect(v('es', 'Es el primero de agosto.', 'es el uno de agosto')).toBe('miss'); expect(v('it', 'Partiamo il primo agosto.', 'partiamo il uno agosto')).toBe('miss')
  })
  it('reads 1 for a or an, and a fraction for a quarter', () => {
    for (const [lang, say, typed] of [['it', 'Ho un fratello.', 'ho 1 fratello'], ['it', 'Hai una penna?', 'hai 1 penna'], ['es', 'Tengo un examen.', 'tengo 1 examen'], ['it', 'Sono le due e un quarto.', 'sono le 2 e 1/4'], ['es', 'Falta un cuarto para las seis.', 'falta 1/4 para las 6']] as const) expect(v(lang, say, typed), typed).toBe('right')
    expect(v('es', 'Tengo un examen.', 'tengo 2 examen')).toBe('miss')
  })
  it('asks about sete and sette, either way round, and never takes one for the other', () => {
    expect(v('it', 'Ho sete, vorrei dell’acqua.', 'ho sette, vorrei dell’acqua')).toBe('form'); expect(v('it', 'Ho sete, vorrei dell’acqua.', 'ho 7 vorrei dell’acqua')).toBe('miss'); expect(v('it', 'Torno tra sette giorni.', 'torno tra sete giorni')).toBe('form')
    expect(v('it', 'Ho sete, vorrei dell’acqua.', 'ho sete vorrei dell acqua')).toBe('right'); expect(v('it', 'Torno tra sette giorni.', 'torno tra 7 giorni')).toBe('right')
  })
  it('reads a number that has lost its last vowel, and all’una as one word', () => {
    for (const x of ['80 anni', 'ottant’anni', 'ottantanni', 'ottant anni', 'ottanta anni']) expect(v('it', 'Mio nonno ha ottant’anni.', `mio nonno ha ${x}`), x).toBe('right')
    expect(v('it', 'Mio nonno ha ottant’anni.', 'mio nonno ha settant’anni')).toBe('miss')
    const p = gap('Ci vediamo «all’una» davanti al bar.')
    expect(at('it', p, 'alluna')).toMatchObject({ v: 'right' }); for (const x of ['alla una', 'alle 1']) expect(at('it', p, x), x).toMatchObject({ v: 'slip' }); expect(at('it', p, 'alle undici')).toMatchObject({ v: 'miss' })
  })
})

describe('asked about, and never counted', () => {
  it('a verb whose accent is what’s heard, typed without it', () => {
    const v = es('Llegó antes que nadie.', 'llego antes que nadie')
    expect(v.v).toBe('form'); expect(v).not.toHaveProperty('diff'); expect(JSON.stringify(v)).not.toContain('llegó')
    // An accent that isn't there was heard as another word.
    expect(es('Llego antes que nadie.', 'llegó antes que nadie')).toMatchObject({ v: 'miss', say: ['An ending is off.'] })
    expect(es('Llego antes que nadie.', 'llego antes que nadie')).toMatchObject({ v: 'right' })
    // However the rest of it is spelled.
    expect(es('Llegó antes que nadie.', 'yego antes que nadie')).toMatchObject({ v: 'form' }); expect(es('Llegó antes que nadie.', 'yegó antes que nadie')).toMatchObject({ v: 'right' }); expect(es('Llego antes que nadie.', 'yegó antes que nadie')).toMatchObject({ v: 'miss' })
  })
  it('a double letter that makes another word, either way round', () => {
    expect(it_('Abito al nono piano.', 'abito al nonno piano')).toMatchObject({ v: 'form' }); expect(it_('Ho i capelli corti.', 'ho i cappelli corti')).toMatchObject({ v: 'form' })
    expect(it_('Abito al nono piano.', 'abito al nono piano')).toMatchObject({ v: 'right' })
    // Where it makes none, it's spelling.
    expect(it_('Una ragazza chiede aiuto.', 'una ragaza chiede aiutto')).toMatchObject({ v: 'right' })
  })
  it('the same sounds with the words cut elsewhere, or a small one swallowed: let go once', () => {
    for (const [a, b] of [['Los otros ya se fueron.', 'lo sotros ya se fueron'], ['¿Quién va a ir contigo?', 'quien va ir contigo'], ['Veo a Ana.', 'veo ana'], ['No me he enterado de nada.', 'no me enterado de nada'], ['A lo mejor llueve.', 'alomejor llueve']]) expect(es(a, b), b).toMatchObject({ v: 'slip' })
    for (const x of ['alado del', 'allado del', 'al ladodel']) expect(es('Está al lado del perro.', `está ${x} perro`), x).toMatchObject({ v: 'slip' })
    // Or a vowel said that the apostrophe left out, or meno un quarto without its un.
    for (const [a, b] of [['Dov’è l’uscita?', 'dov’è la uscita'], ['L’amico di Paolo è qui.', 'lo amico di paolo è qui'], ['Sono le sette meno un quarto.', 'sono le sette meno quarto'], ['Sono le due e un quarto.', 'sono le due e quarto']]) expect(it_(a, b), b).toMatchObject({ v: 'slip' })
    expect(PAGES.es.beside(whole('¿Quién va a ir contigo?'), 'quien va ir contigo').slips).toMatchObject([{ kind: 'joined' }])
  })
  it('ahí for hay, and the other way: another word, let go once', () => {
    expect(es('Hay que pedir permiso.', 'ahí que pedir permiso')).toMatchObject({ v: 'slip', say: ['`ahí` sounds close, and it’s another word. Hear it again: which part is strong?'] }); expect(es('Ya no vivimos ahí.', 'ya no vivimos hay')).toMatchObject({ v: 'slip' })
    expect(es('Ya no vivimos ahí.', 'ya no vivimos ahi')).toMatchObject({ v: 'right' })
  })
  it('one letter off in a word that isn’t one', () => {
    expect(es('La biblioteca cierra hoy.', 'la bibloteca cierra hoy')).toEqual({ v: 'slip', say: ['Check the spelling of `bibloteca`.'], diff: expect.anything() as unknown })
  })
  it('but a hard c or g made soft, or a soft one hard, is another sound: a miss', () => {
    for (const [a, b] of [['Il ghiaccio è nel bicchiere.', 'il giaccio è nel bicchiere'], ['La chiave è sul tavolo.', 'la ciave è sul tavolo'], ['Gli spaghetti sono pronti.', 'gli spagetti sono pronti'], ['Mi fa male la schiena.', 'mi fa male la sciena'], ['A giugno finisce la scuola.', 'a gugno finisce la scuola']]) expect(it_(a, b), b).toMatchObject({ v: 'miss', say: ['A word is off or missing.'] })
    expect(it_('C’è una luce in cucina.', 'c’è una luce in cucna')).toMatchObject({ v: 'slip' })
  })
})

describe('what a slip is called', () => {
  const kinds = (lang: Lang, say: string, typed: string) => PAGES[lang].beside(whole(say), typed).slips.map((x) => `${x.kind}: ${x.at}`)
  it.each([
    ['es', 'Lo vi en la tienda.', 'le vi en la tienda', ['small: Lo']], ['es', 'Creo que es tarde.', 'creo es tarde', ['small: que']], ['es', 'Mi abuela contaba historias.', 'mi abuela contará historias', ['ending: contaba']], ['es', 'Comen arroz.', 'come arroz', ['ending: Comen']],
    ['es', 'Tiene sesenta y dos años.', 'tiene setenta y dos años', ['number: sesenta y dos']], ['es', 'Dejé el paraguas en casa.', 'dejé el en casa', ['word: paraguas']], ['es', 'Pasa por el puente.', 'pasa por la fuente', ['small: el', 'word: puente']],
    ['it', 'Gli amici sono qui.', 'le amiche sono qui', ['small: Gli', 'ending: amici']], ['it', 'Il gatto dorme sul divano.', 'il gatto dorme nel divano', ['small: sul']], ['it', 'Parlano troppo.', 'parla troppo', ['ending: Parlano']],
  ] as const)('%s: %s, typed as %s', (lang, say, typed, want) => { expect(kinds(lang, say, typed)).toEqual(want) })
  it('marks what’s off in both, and nothing else', () => {
    const { diff } = PAGES.es.beside(whole('Le dije la verdad a mi papá.'), 'le dijo la verdad mi papa')
    expect(diff.typed.filter((x) => x[1]).map((x) => x[0])).toEqual(['dijo']); expect(diff.right.filter((x) => x[1]).map((x) => x[0])).toEqual(['dije', 'a'])
  })
  it('says after a miss what kind it was, and not the word', () => {
    const v = es('Lo vi en la tienda.', 'le vi en la tierra')
    expect(v).toMatchObject({ v: 'miss', say: ['A small word is off or missing.', 'A word is off or missing.'] })
  })
})
