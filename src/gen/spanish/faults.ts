// What one difference between two sentences is: nothing much, a mistake with a
// name, a slip of the keyboard, or something this page can't call. Only a mistake
// it can name for sure is ever one: the last answer is always "I don't know".

import { form, PERSONS, unaccent, type Person, type Tense } from './conjugate.ts'
import type { Problem } from './make.ts'
import { ASKS, cells, CLITICS, fold, isWord, letters, loosely, meaning, named, nounOf, otherWord, samePerson, sound, tokens, unjoin, type Cell } from './words.ts'

export type Off = { v: 'fine'; say?: string } | { v: 'fault' | 'slip'; say: string } | null
/** One step of turning what was typed into what's right. */
export interface Step { t: string | null; r: string | null }

const q = (s: string): string => `\`${s}\``
const fault = (say: string): Off => ({ v: 'fault', say })
const fine = (say?: string): Off => ({ v: 'fine', ...(say ? { say } : {}) })
const list = (s: string): Set<string> => new Set(s.split(' '))

// ---------- the line ----------

/** What the question itself says about a word: its verb, its tense, what the lesson is on. */
export interface Line {
  p: Problem
  skill: string
  /** The words of the point, as they're compared. */
  about: ReadonlySet<string>
  /** The verbs its cue names. */
  verbs: readonly string[]
  past: boolean
  /** Commands are what the lesson is on. */
  telling: boolean
}
const PASTS = /^(preterite|preterite-spelling|preterite-stems|preterite-strong|fui|imperfect|two-pasts|ago|telling|slipped|change-verbs)$/
export function lineOf(p: Problem, about: Iterable<string>): Line {
  const skill = p.skill.replace('es.g.', ''), cue = (p.target?.cue ?? '').replace(/se\b/g, '')
  return {
    p, skill, about: new Set(about), verbs: cue.split(/[^\p{L}]+/u).filter((x) => /[aeiáéí]r$/.test(x)),
    past: PASTS.test(skill) || /\b(yesterday|ago|last|was|were|did|didn’t|went|had)\b|\b\w+ed\b/i.test(p.en), telling: /^command/.test(skill) || told(p),
  }
}
/** Telling somebody to do something, in a lesson on something else: stop yelling, sigue derecho. */
const told = (p: Problem): boolean => (/\((one friend|to [^)]*)\)/.test(p.en) || (!p.en && /\((tú|usted|ustedes)\)/.test(p.ask))) && !p.whole.includes('¿') && (([w]) => [...cells(w), ...cells(unjoin(w)?.base ?? '')])(tokens(p.whole)).some((c) => c.as === 'tú' || c.as === 'subj')
const inPoint = (l: Line, r: string): boolean => l.about.has(r)

// ---------- letters ----------

const bones = (w: string): string => fold(w).replace(/[aeiou]/g, '')
/** A letter or so apart, in a word long enough to tell. */
export const close = (t: string, r: string): boolean => t.length > 3 && letters(fold(t), fold(r)) <= (r.length > 7 ? 2 : 1)

// ---------- naming a form ----------

const both = (c: Cell): boolean => (c.who === 'yo' || c.who === 'él') && (c.as === 'imp' || c.as === 'cond' || c.as === 'subj')
const AS = new Map<string, string>([['imp', 'imperfect'], ['cond', 'conditional'], ['subj', 'subjunctive']])
/** A form's name, as the lesson at hand would put it. */
function called(c: Cell, l: Line, no = false): string {
  if (l.telling && c.as === 'subj' && c.who !== 'nosotros') return c.who === 'ellos' ? 'the command for a group' : c.who === 'tú' ? `what you tell a friend after \`no\`` : 'the usted command'
  if (l.telling && c.as === 'tú') return no ? 'the tú command, and it can’t follow `no`' : 'the tú command'
  if (both(c)) return `the form for yo, él, ella or usted in the ${AS.get(c.as)}`
  return named(c)
}
const at = (w: string): readonly Cell[] => { const c = loosely(w); return c.length ? c : loosely(unjoin(w, true)?.base ?? '') }
/** The reading of the right word that this line has in mind. */
function right(r: string, l: Line, like: readonly Cell[]): Cell | null {
  let all = [...at(r)]
  const keep = (f: (c: Cell) => boolean) => { const x = all.filter(f); if (x.length) all = x }
  keep((c) => l.verbs.includes(c.verb))
  if (!all.some((c) => l.verbs.includes(c.verb))) keep((c) => like.some((x) => x.verb === c.verb))
  keep((c) => (c.as === 'tú') === l.telling)
  // Can I have…? is asked of the other person: ¿me daría…?
  if (/^can (I|we) have\b/i.test(l.p.en)) keep((c) => c.who === 'él')
  if (all.some((c) => c.as === 'pret') && all.some((c) => c.as === 'pres')) keep((c) => c.as === (l.past ? 'pret' : 'pres'))
  return all[0] ?? null
}
/** The reading of a typed word nearest the right one's. */
function typed(t: string, r: Cell, telling = false): Cell | null {
  // Puede is usted long before it's a command, where commands aren't the lesson.
  const any = at(t), plain = any.filter((c) => c.as !== 'tú'), all = telling || r.as === 'tú' || !plain.length ? any : plain, of = all.filter((c) => c.verb === r.verb)
  return of.find((c) => c.as === r.as) ?? (telling ? of.find((c) => c.as === 'tú') : undefined) ?? of.find((c) => c.who === r.who) ?? of[0] ?? all.find((c) => c.as === r.as && c.who === r.who) ?? all[0] ?? null
}

// ---------- a form that isn't one ----------

const REGULAR = { pres: { ar: 'o as a amos an', er: 'o es e emos en', ir: 'o es e imos en' }, pret: { ar: 'é aste ó amos aron', er: 'í iste ió imos ieron', ir: 'í iste ió imos ieron' }, imp: { ar: 'aba abas aba ábamos aban', er: 'ía ías ía íamos ían', ir: 'ía ías ía íamos ían' }, subj: { ar: 'e es e emos en', er: 'a as a amos an', ir: 'a as a amos an' } } as const
/** What the verb would be if it were regular. */
function plainly(verb: string, as: Cell['as'], who: Person | null): string {
  const end = unaccent(verb).slice(-2) as 'ar' | 'er' | 'ir', stem = verb.slice(0, -2), i = who ? PERSONS.indexOf(who) : 0
  if (as === 'ger') return stem + (end === 'ar' ? 'ando' : 'iendo')
  if (as === 'part') return stem + (end === 'ar' ? 'ado' : 'ido')
  if (as === 'tú') return stem + (end === 'ar' ? 'a' : 'e')
  if (as === 'fut') return verb + 'é ás á emos án'.split(' ')[i]
  if (as === 'cond') return verb + 'ía ías ía íamos ían'.split(' ')[i]
  return as === 'inf' ? verb : stem + REGULAR[as][end].split(' ')[i]
}
const ALL: readonly Cell['as'][] = ['pres', 'pret', 'imp', 'subj', 'fut', 'cond', 'ger', 'part', 'tú']
/** Traeron: the ending those in j take, on a stem that has none. */
const noI = (t: string, verb: string): boolean => /[ei]r$/.test(unaccent(verb)) && fold(t) === fold(`${verb.slice(0, -2)}eron`)
const asRegular = (t: string, verb: string): boolean => noI(t, verb) || ALL.some((as) => PERSONS.some((who) => fold(plainly(verb, as, who)) === fold(t) || fold(plainly(verb, as, who)) === fold(t).replace(/[ao]s?$/, 'o')))
function misformed(t: string, r: string, c: Cell): Off {
  const f = fold(t), g = fold(r), own = f[0] === g[0] || f[0] === fold(c.verb)[0]
  // The verb's own name, spelled wrong, is only that.
  if (!own || letters(f, g) > 3 || c.as === 'inf') return null
  if (f === `${g}s` && c.as === 'pret' && c.who === 'tú') return fault(`The tú form ends in -ste, with no s after it: ${q(r)}.`)
  if (c.as === 'imp' && /[aá]ba/.test(t) && !/ar$/.test(c.verb)) return fault(`Verbs in -er and -ir take -ía here, not -aba: ${q(r)}.`)
  if (!asRegular(t, c.verb) && bones(t) !== bones(r)) {
    // Trayo, dició: a verb's ending on this verb, and none of its forms. A letter off is only a slip.
    return letters(f, g) > 1 && [fold(c.verb), g].some((x) => f.slice(0, 2) === x.slice(0, 2)) && /(o|as?|es?|[aei]mos|[ae]n|[aei]ste|[eia]?ron|[ae]ndo|[aid]o|i)$/.test(f) ? fault(`${q(t)} isn’t a form of ${q(c.verb)}. Here it’s ${q(r)}.`) : null
  }
  // Llegé, buscé: right to the ear, so it's the spelling that's off.
  if (c.as === 'pret' && c.who === 'yo' && /[cgz]ar$/.test(c.verb) && f === fold(plainly(c.verb, c.as, c.who))) return fault(`It’s spelled ${q(r)}, not ${q(t)}.`)
  return fault(fold(plainly(c.verb, c.as, c.who)) !== g ? `${q(c.verb)} is irregular here: ${q(r)}, not ${q(t)}.` : `Here ${q(c.verb)} is ${q(r)}, not ${q(t)}.`)
}

// ---------- pairs that get traded ----------

/** Small words that can't stand for each other, with why. */
const PAIRS = new Map<string, string>()
for (const [pair, why] of [
  ['muy mucho|muy mucha|muy muchos|muy muchas', '`muy` goes with a description, `mucho` with a thing or a verb'], ['tan tanto|tan tanta|tan tantos|tan tantas', '`tan` goes with a description, `tanto` with a thing or a verb'],
  ['buen bueno|mal malo|primer primero|gran grande|ningún ninguno|algún alguno|un uno|tercer tercero', ''], ['bien bueno|bien buena|bien buen|bien buenos|bien buenas', '`bien` is how; `bueno` is what something is like'], ['mal mala', ''],
  ['nada algo', 'after `no` it’s `nada`'], ['nadie alguien', 'after `no` it’s `nadie`'], ['también tampoco', 'after a no it’s `tampoco`'], ['pero sino', '`sino` is “but instead”, after a no'],
  ['me mi', '`mi` is my, `me` is me'], ['te tu', '`tu` is your, `te` is you'], ['yo mí', 'after a preposition it’s `mí`'], ['tú ti|tu ti|te ti', 'after a preposition it’s `ti`'], ['me mí|yo me', ''], ['tú te', ''], ['nosotros nos', '`nos` is us, before the verb'],
  ['nada nadie', '`nada` is nothing, `nadie` is nobody'], ['quién qué', '`quién` is who, `qué` is what'], ['cuándo cuánto|cuándo dónde|dónde cuánto|cómo dónde|cómo cuándo', ''],
] as const) for (const x of pair.split('|')) PAIRS.set(x, why)
const pair = (a: string, b: string): string | undefined => PAIRS.get(`${a} ${b}`) ?? PAIRS.get(`${b} ${a}`)

const LO = list('lo la los las'), LE = list('le les'), MINE = new Map([['mi', 'my'], ['mis', 'my'], ['tu', 'your'], ['tus', 'your'], ['su', 'his|her|their|its|your'], ['sus', 'his|her|their|its|your']])
const WHOSE = new Map([['me', 'me or myself'], ['te', 'you, a friend'], ['nos', 'us'], ['le', 'him, her or usted'], ['les', 'them'], ['se', 'himself, herself or themselves']])
const DETS: readonly ReadonlySet<string>[] = ['el la los las', 'un una unos unas uno', 'este esta estos estas esto', 'ese esa esos esas eso', 'mucho mucha muchos muchas', 'todo toda todos todas', 'otro otra otros otras', 'nuestro nuestra nuestros nuestras', 'primer primera primero', 'al', 'del', 'nuevo nueva', 'ningún ninguna', 'blanco blanca'].map(list)
/** Verbs whose thing does the pleasing or the hurting: they can't go without me, te, le. */
export const PLEASES = /^(gust|encant|import|interes|falt|due?l)/
/** Verb pairs a lesson is about: elsewhere either may do. */
const LESSONS = new Map([
  ['know', [['saber', 'conocer', '`saber` is facts and how to do things; `conocer` is people and places']]],
  ['ask', [['hacer', 'preguntar', 'in Spanish you make a question, `hacer una pregunta`'], ['traer', 'llevar', '`traer` is toward where the speaker is; `llevar` is away from there'], ['ir', 'venir', '`venir` is toward where the speaker is; `ir` is away from there'], ['traer', 'tomar', ''], ['llevar', 'tomar', '`tomar` is taking hold of something, or drinking it']]],
  ['hay', [['haber', 'estar', '`hay` brings something up; `estar` says where a known thing is'], ['haber', 'ser', '`hay` is “there is”; `es` is “it is”'], ['haber', 'tener', '`hay` is “there is”; `tiene` is “it has”']]],
  ['have-done', [['haber', 'tener', 'with the -do form it’s `haber`'], ['haber', 'ser', 'with the -do form it’s `haber`']]],
] as [string, [string, string, string][]][])
const BE = '`ser` is what something is; `estar` is where it is and how it is right now'
const ASKING = '`pedir` asks for something; `preguntar` asks a question', KNOWING = '`saber` is facts and how to do things; `conocer` is people and places'
/** Lessons with spelling in what they teach: h, c and qu, a y between vowels. */
const SPELLED = /^(preterite-spelling|preterite-stems|accents|hay|have-done)$/
const HOUR = /^(una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)$/
const MOVES = /^(ir|venir|llegar|salir|regresar|volver|entrar)$/

const isInf = (w: string | undefined): boolean => w !== undefined && at(w).some((c) => c.as === 'inf')
const verbOf = (w: string | undefined, ...of: string[]): boolean => w !== undefined && at(w).some((c) => of.includes(c.verb))
const finite = (w: string | undefined): boolean => w !== undefined && cells(w).some((c) => c.who !== null)
/** The thing "it" stands for is said on the screen, or it's a whole idea. Tickets are boletos or entradas, and a cake is a pastel or a torta. */
const known = (l: Line): boolean => /\((the tickets|the cake)\)/.test(l.p.en) ? false : !/\b(it|them)\b/i.test(l.p.en) || /[(?]/.test(l.p.en) || /\b(know|believe|do|did|tell|told|doing) (it|that)\b|\bbelieve it\b/i.test(l.p.en)

/** A word where there should be another. `ts` and `rs` are the two sentences, `i` and `j` where the two words stand in them. */
export function instead(ts: readonly string[], i: number, rs: readonly string[], j: number, l: Line): Off {
  const t = ts[i], r = rs[j], after = rs[j + 1], before = rs[j - 1], point = inPoint(l, r), { target } = l.p
  if (t === r) return fine()
  if (fold(t) === fold(r)) return accent(t, r, l, before)
  if (t.replace(/n/g, 'ñ') === r.replace(/n/g, 'ñ') || fold(t).replace(/ñ/g, 'n') === fold(r).replace(/ñ/g, 'n')) return /^anos?$/.test(fold(t)) ? fault('The ñ is a letter of its own: `año` is year, and `ano` is another word.') : fine(`The ñ is a letter of its own: ${q(r)}.`)
  // Sounds the same: written another way.
  if (sound(t) === sound(r) && r.length > 1 || (sound(t) === sound(r) && /^(ha|he|a|e)$/.test(t))) return point && (isWord(t) || SPELLED.test(l.skill)) ? fault(`It sounds the same, and it’s written ${q(r)}.`) : fine(`It’s spelled ${q(r)}.`)
  if (target && target.wrong && tokens(target.wrong).join(' ') === t && tokens(target.right).join(' ') === r && !at(r).length) { const why = pair(t, r); return fault(why ? `Here it’s ${q(r)}, not ${q(t)}: ${why}.` : `Here it’s ${q(r)}, not ${q(t)}.`) }

  // ---------- small words ----------
  if (CLITICS.has(t) && CLITICS.has(r) && !nounOf(after ?? '')) {
    if (r === 'se' && LE.has(t) && LO.has(after ?? '')) return fault(`${q('le')} and ${q('les')} turn into ${q('se')} before ${q(after!)}: ${q(`se ${after}`)}.`)
    if (t === 'le' && r === 'les') return fine('Many people say `le` here. With more than one person, the careful form is `les`.')
    // Se los dije, for telling them: half of the Americas puts the s of les there.
    if (/^l[oa]$/.test(r) && t === `${r}s` && before === 'se' && /\b(them|us|parents|friends|cousins|kids)\b/i.test(l.p.en)) return fine(`Many people say ${q(`se ${t}`)} to mean them. The careful form is ${q(`se ${r}`)}.`)
    // Them is more than one, and it is just one, whatever they are.
    if (LO.has(t) && LO.has(r) && (/s$/.test(r) !== /s$/.test(t)) && (/s$/.test(r) ? /\bthem\b/i : /\bit\b/i).test(l.p.en)) return fault(/s$/.test(r) ? `There’s more than one, so it’s ${q(r)}.` : `It’s just one, so it’s ${q(r)}.`)
    if (LO.has(t) && LO.has(r)) return known(l) || point ? fault(`${q(t)} is for ${({ lo: 'one thing that takes el', la: 'one that takes la', los: 'several', las: 'several that take la' })[t]}. Here it’s ${q(r)}.`) : null
    if (LO.has(t) && LE.has(r)) return fault(`Here it’s ${q(r)}, not ${q(t)}: ${q('lo')} and ${q('la')} are the thing itself, ${q('le')} is who it’s to or for.`)
    if (LE.has(t) && LO.has(r)) return point || /\b(it|the)\b/i.test(l.p.en) || /thing|other place|Tell a friend/.test(l.p.ask) ? fault(`Here it’s ${q(r)}, not ${q(t)}: ${q('le')} is who it’s to or for, ${q(r)} is the thing or the person itself.`) : null
    return fault(`${q(t)} goes with ${WHOSE.get(t) ?? 'something else'}. Here it’s ${q(r)}.`)
  }
  // Que isn't a preposition: más alto que yo.
  const two = pair(t, r), why = two && /^(yo|tú|algo|alguien|también)$/.test(r) && /^(mí|ti|nada|nadie|tampoco)$/.test(t) ? (/^(que|como)$/.test(before ?? '') && /^(yo|tú)$/.test(r) ? `after ${q(before)} it’s ${q(r)}` : '') : two
  if (why !== undefined) return fault(why ? `Here it’s ${q(r)}, not ${q(t)}: ${why}.` : `Here it’s ${q(r)}, not ${q(t)}.`)
  if (/^(esto|eso)$/.test(t) && /^(este|esta|ese|esa)$/.test(r) && nounOf(after ?? '')) return fault(`Before a thing’s name it’s ${q(r)}: ${q(`${r} ${after}`)}.`)
  if (/^(ese|esa|este|esta)$/.test(t) && /^(eso|esto)$/.test(r) && t[2] === r[2]) return l.about.size && !/^(eso)$/.test(r) ? null : fault(`With no name after it, “that” is ${q(r)}.`)
  const family = DETS.find((d) => d.has(t) && d.has(r))
  if (family || (/^(el|la|los|las)$/.test(t) && /^(al|del)$/.test(r))) {
    const n = [after, rs[j + 2]].find((w) => w !== undefined && nounOf(w))
    if (n && ts.includes(n)) return fault(`Here it’s ${q(r)}, with ${q(n)}.`)
    if (!family) return null
  }
  if (MINE.has(t) && MINE.has(r)) {
    if (MINE.get(t) === MINE.get(r)) return fault(`It has to match ${q(after ?? '')}: ${q(r)}.`)
    return new RegExp(`\\b(${MINE.get(r)})\\b`, 'i').test(l.p.en) && !new RegExp(`\\b(${MINE.get(t)})\\b`, 'i').test(l.p.en) ? fault(`${q(t)} is ${MINE.get(t)!.split('|').slice(0, 3).join(', ')}. Here it’s ${q(r)}.`) : null
  }
  if (r === 'a' && isInf(after) && verbOf(before, 'ir', 'empezar', 'volver', 'aprender')) return fault(`After ${q(before!)} it’s ${q('a')}: ${q(`${before} a ${after}`)}.`)
  if (r === 'de' && isInf(after) && verbOf(before, 'acabar', 'dejar', 'terminar')) return fault(`After ${q(before!)} it’s ${q('de')}: ${q(`${before} de ${after}`)}.`)
  if (r === 'que' && isInf(after) && verbOf(before, 'tener')) return fault(`Having to is ${q('tener que')}, always with ${q('que')}.`)
  if (r === 'a' && t === 'en' && [before, rs[j - 2]].some((w) => at(w ?? '').some((c) => MOVES.test(c.verb)))) return fault(`Going somewhere takes ${q('a')}, not ${q('en')}.`)
  if (r === 'en' && t === 'a' && [before, rs[j - 2]].some((w) => verbOf(w, 'estar', 'quedar', 'vivir', 'ser'))) return fault(`Being somewhere takes ${q('en')}, not ${q('a')}.`)
  if (r === 'de' && after === 'acuerdo') return fault('It’s always `de acuerdo`.')
  if (r === 'las' && t === 'los' && HOUR.test(after ?? '')) return fault('Hours take `las`: `las diez`.')
  if (r === 'como' && t === 'que' && rs.slice(0, j).some((w) => /^tant?/.test(w))) return fault(`After ${q(rs.find((w) => /^tant?/.test(w))!)}, “as” is ${q('como')}.`)
  if (r === 'que' && t === 'como' && rs.slice(0, j).some((w) => /^(más|menos|mejor|peor|mayor|menor)$/.test(w))) return fault('After `más` and `menos`, “than” is `que`.')
  if (r === 'los' && t === 'en' && /^(lunes|martes|miércoles|jueves|viernes|sábados?|domingos?)$/.test(after ?? '') || (r === 'el' && t === 'en' && /^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)$/.test(after ?? ''))) return fault(`“On” a day is ${q(r)}: ${q(`${r} ${after}`)}.`)
  if (/^(por|para)$/.test(t) && /^(por|para)$/.test(r)) return point || l.skill === 'por-para' ? fault('Here it’s ' + q(r) + ', not ' + q(t) + ': `para` looks ahead to a goal, a person or a deadline; `por` looks at the cause, the way or the swap.') : null

  // ---------- verbs ----------
  // La pregunta, tengo preguntas: a thing, though it looks like a verb this line hasn't got.
  const byTheir = nounOf(r) !== null && (/^(el|la|los|las|un|una|mi|tu|su)$/.test(before ?? '') || (nounOf(t) !== null && !at(r).some((c) => l.verbs.includes(c.verb))))
  if (!byTheir) { const v = verbs(ts, i, rs, j, l); if (v !== undefined) return v }
  else if (isWord(t) && meaning(t) && meaning(r) && fold(t).slice(0, 4) === fold(r).slice(0, 4) && !nounOf(t)) return fault(`${q(t)} is ${meaning(t)}. Here it’s ${q(r)}, ${meaning(r)}.`)

  // ---------- a word in another gender or number ----------
  const n = nounOf(t), m = nounOf(r)
  if (stem(t) === stem(r) && t.length > 2 && r.length > 2 && (byTheir || !finite(r))) {
    if (samePerson(t, r)) return fault(`It has to match: ${q(r)}, not ${q(t)}.`)
    if (n && m) return n.many !== m.many && n.g === m.g ? fault(m.many ? `There’s more than one: ${q(r)}.` : `Here it’s just one: ${q(r)}.`) : fault(`${q(t)} is ${(meaning(t) ?? 'another word').split(',')[0]}. Here it’s ${q(r)}.`)
    if (isWord(t) || /[aeo]s?$/.test(t)) return fault(/es?$/.test(r) && /[ao]s?$/.test(t) ? `${q(r)} ends the same way for el and for la.` : `It has to match: ${q(r)}, not ${q(t)}.`)
  }
  // ---------- not Spanish, or not quite ----------
  if (!isWord(t)) {
    if (tokens(l.p.en).some((x) => x === t || (t.length > 3 && x.startsWith(t))) && !tokens(l.p.whole).includes(t)) return fault(`${q(t)} is English. Here it’s ${q(r)}.`)
    if (close(t, r)) return point ? fault(`It’s spelled ${q(r)}, not ${q(t)}.`) : { v: 'slip', say: `Check the spelling of ${q(t)}.` }
  }
  return null
}
const stem = (w: string): string => fold(w).replace(/(es|s)$/, '').replace(/[aoe]$/, '').replace(/z$/, 'c')

const plainName = (t: string): string => at(t).find((c) => c.as === 'inf')?.verb ?? ''
/** Undefined when neither is a verb here. */
function verbs(ts: readonly string[], i: number, rs: readonly string[], j: number, l: Line): Off | undefined {
  const t = ts[i], r = rs[j]
  if (!at(r).length) return undefined
  const a = cells(t).length ? null : unjoin(t, true), b = cells(r).length ? null : unjoin(r, true)
  if (a && b && fold(a.base) === fold(b.base)) return /^l[ao]s?$/.test(a.pro) && /^l[ao]s?$/.test(b.pro) || a.pro.replace(/l[ao]s?$/, '') === b.pro.replace(/l[ao]s?$/, '') && a.pro.length === b.pro.length ? (known(l) ? fault(`Here it’s ${q(r)}, not ${q(t)}.`) : null) : fault(`The pronouns joined on are ${q(b.pro)} here: ${q(r)}.`)
  // Ir a dormir for irme a dormir: only where the pronoun is what the line is about.
  if (b && !a && fold(b.base) === fold(t)) return !inPointOf(l, r) && !inPoint(l, r) && /^(ir|dormir|reír|salir|quedar)$/.test(plainName(t)) ? null : fault(`${q(b.pro)} is missing at the end: ${q(r)}.`)
  const R = right(r, l, at(t))
  if (!R) return undefined
  if (!at(t).length) {
    if (isWord(t)) return null
    return misformed(a ? a.base : t, b ? b.base : r, R) ?? undefined
  }
  if (a && b && a.pro !== b.pro) return null
  const T = typed(t, R, l.telling)!, no = ts[i - 1] === 'no' || (CLITICS.has(ts[i - 1] ?? '') && ts.slice(0, i).includes('no'))
  if (T.verb === R.verb) {
    // abierto and abierta: a description like any other. After haber it never changes.
    if (T.as === 'part' && R.as === 'part') return verbOf(rs[j - 1], 'haber') ? fault(`After ${q('haber')} the -do form never changes: ${q(r)}.`) : undefined
    if (T.as === R.as && T.who === R.who) return null
    const asks = /^(can|could|would|will) (you|I)\b/i.test(l.p.en), tense = (x: Cell, ...as: Cell['as'][]) => as.includes(x.as)
    if (T.who === R.who || T.who === null || R.who === null) {
      // Asking a little more politely, or saying it as a plan: that may do as well.
      if (asks && tense(T, 'cond', 'pres', 'fut') && tense(R, 'cond', 'pres') && !inPointOf(l, r)) return fine()
      // Tienes que for tendrías que: stronger, and hardly a mistake.
      if (tense(T, 'pres') && tense(R, 'cond') && l.skill !== 'would') return null
      if (tense(T, 'pres') && tense(R, 'fut') || (tense(T, 'fut') && tense(R, 'pres'))) return null
      if ((tense(T, 'pret') && tense(R, 'imp')) || (tense(T, 'imp') && tense(R, 'pret'))) { if ((!PASTS.test(l.skill) || l.skill === 'telling') && !inPointOf(l, r)) return null }
      if (T.as === 'part' && R.as === 'ger' && /^(dormir|sentar)$/.test(R.verb)) return null
      if (T.as === 'inf' && R.as === 'inf') return null
    }
    // One or several: a friend, usted and a group all ask in their own form.
    const what = called(T, l, no && R.as === 'subj'), here = called(R, l)
    return fault(what === here ? `Here it’s ${q(r)}, not ${q(t)}.` : `${q(t)} is ${what}. Here it’s ${here}: ${q(r)}.`)
  }
  const pairOf = (x: string, y: string): boolean => (T.verb === x && R.verb === y) || (T.verb === y && R.verb === x), alike = at(t).some((x) => at(r).some((y) => x.verb === T.verb && y.verb === R.verb && x.as === y.as && x.who === y.who))
  if (pairOf('ser', 'estar') && alike) return fault(`Here it’s ${q(r)}, not ${q(t)}: ${BE}.`)
  if (pairOf('pedir', 'preguntar') && alike) return fault(`Here it’s ${q(r)}, not ${q(t)}: ${ASKING}.`)
  if (pairOf('saber', 'conocer') && alike && (R.verb === 'saber' ? isInf(rs[j + 1]) : rs[j + 1] === 'a' || /^(un|una|la|esta)$/.test(rs[j + 1] ?? '') && /^(buen|restaurante|lugar|ciudad)$/.test(rs[j + 2] ?? ''))) return fault(`Here it’s ${q(r)}, not ${q(t)}: ${KNOWING}.`)
  if (R.verb === 'haber' && T.verb === 'tener' && at(rs[j + 1] ?? '').some((c) => c.as === 'part')) return fault(`With the -do form it’s ${q('haber')}: ${q(`${r} ${rs[j + 1]}`)}.`)
  if (R.verb === 'tener' && /^(ser|estar)$/.test(T.verb) && alike && /^(hambre|sed|sueño|razón|frío|calor|miedo|cuidado|prisa|\p{L}+ años)$/u.test([rs[j + 1], rs[j + 2] === 'años' ? 'años' : ''].join(' ').trim())) return fault(`In Spanish you have it: ${q(r)}, not ${q(t)}.`)
  if (inPointOf(l, r)) {
    const known = LESSONS.get(l.skill)?.find(([x, y]) => pairOf(x, y))
    // Tengo un problema says it too, another way.
    if (known && l.skill === 'hay' && T.verb === 'tener' && T.who !== 'él') return null
    if (known) return fault(known[2] ? `Here it’s ${q(r)}, not ${q(t)}: ${known[2]}.` : `Here it’s ${q(r)}, not ${q(t)}.`)
    // sientan is from sentar and sienten from sentir: the ending has them traded.
    if (alike && t[0] === r[0] && letters(fold(t), fold(r)) <= 2 && l.verbs.includes(R.verb)) return fault(`${q(t)} comes from ${q(T.verb)}, ${meaning(T.verb)}. Here it’s ${q(r)}, from ${q(R.verb)}.`)
    const near = at(t).find((x) => letters(fold(x.verb), fold(R.verb)) <= 1)
    if (near && l.verbs.includes(R.verb) && letters(fold(t), fold(r)) <= 2) return fault(`${q(t)} comes from ${q(near.verb)}, ${meaning(near.verb)}. Here it’s ${q(r)}, from ${q(R.verb)}.`)
  }
  return null
}
const inPointOf = (l: Line, r: string): boolean => l.about.has(r) || l.about.has(unjoin(r, true)?.base ?? r)

/** A word with an accent off, or one too many. */
export function accent(t: string, r: string, l: Line, before?: string): Off {
  if (t === r) return fine()
  const lost = /[áéíóú]/.test(r), it = `It’s ${q(r)}, ${lost ? 'with its' : 'without an'} accent.`
  const strict = l.p.accents || (l.p.kind === 'fix' && l.p.target?.wrong && fold(l.p.target.wrong) === fold(l.p.target.right.toLowerCase()) && l.about.has(r))
  if (!otherWord(t, r)) return strict ? fault(it) : fine(lost ? `One accent to watch: ${q(r)}.` : `No accent here: ${q(r)}.`)
  // A question word, and a few more, that nobody would take for the other one.
  if (!strict && lost && (ASKS.test(r) || /^(más|papás?|dé|tú)$/.test(r) || (r === 'mí' && /^(a|para|de|sin|por)$/.test(before ?? '')))) return fine(`One accent to watch: ${q(r)}.`)
  const R = right(r, l, at(t)), T = R && typed(t, R, l.telling)
  if (R && T && R.verb === T.verb && (R.as !== T.as || R.who !== T.who)) return fault(`${q(r)} is ${called(R, l)}. ${lost ? 'Without that accent' : 'With an accent'}, ${q(t)} is ${called(T, l)}.`)
  if (ASKS.test(r)) return fault(`Where there’s a question, the word for it takes an accent: ${q(r)}.`)
  if (ASKS.test(t)) return fault(`There’s no question here, so it’s ${q(r)}, without an accent.`)
  return fault(`The accent makes these two words: it’s ${q(r)}, not ${q(t)}.`)
}

const SEASON = /^(verano|invierno|perú|estados|méxico)$/
/** A word that isn't there. `j` is its place in the right sentence. */
export function missing(ts: readonly string[], rs: readonly string[], j: number, l: Line): Off {
  const r = rs[j], after = rs[j + 1], before = rs[j - 1], gone = fault(`${q(r)} is missing${after ? ` before ${q(after)}` : ' at the end'}.`), point = inPoint(l, r)
  if (r === 'no' && after === undefined) return null
  if (r === 'no') return ts.some((w) => /^(nunca|nada|nadie|ningún|ninguna|tampoco)$/.test(w)) ? fault('When `nada`, `nadie` or `nunca` comes after the verb, `no` goes before it.') : fault('Without `no`, it says the opposite.')
  if (r === 'a') return point || !SEASON.test(after ?? '') ? gone : null
  if (r === 'de') return /^(que|cómo)$/.test(after ?? '') ? null : gone
  if (r === 'que') return after === 'sí' || (after === 'no' && before === 'ojalá') ? null : gone
  if (r === 'en') return gone
  if (/^(con|sin|al|del)$/.test(r)) return gone
  if (r === 'las' && HOUR.test(after ?? '')) return fault(`Hours take ${q('las')}: ${q(`las ${after}`)}.`)
  if (/^(por|para)$/.test(r)) return point ? gone : null
  if (/^(el|la|los|las)$/.test(r) && nounOf(after ?? '')) {
    if (SEASON.test(after!)) return fine()
    const start = j === 0 && finite(rs[j + 2]), day = /^(lunes|martes|miércoles|jueves|viernes|sábados?|domingos?)$/.test(after!)
    return point || l.skill === 'article' || start || day || PLEASES.test(fold(before ?? '')) || /^(a|de|en|con|por|para)$/.test(before ?? '') ? gone : null
  }
  if (/^(un|una)$/.test(r)) return point && l.skill !== 'gender' ? gone : null
  if (CLITICS.has(r)) {
    const verb = rs.slice(j + 1).find((w) => finite(w)) ?? ''
    if (LO.has(r)) return verbOf(verb, 'saber', 'decir') ? null : point ? gone : null
    if (PLEASES.test(fold(verb))) return fault(`${q(r)} is missing before ${q(verb)}: it says who.`)
    if (LE.has(r)) return null
    if (/^(preocup|levant|acuest|acost|sient|sent|bañ|vist|ducha)/.test(verb)) return fault(`${q(r)} is missing before ${q(verb)}. Without it, it’s done to somebody else.`)
    return point || /^(routine|change-verbs|slipped)$/.test(l.skill) ? (verbOf(verb, 'despertar') ? null : fault(`${q(r)} is missing before ${q(verb || after || '')}.`)) : null
  }
  return null
}

/** A word too many. */
export function extra(ts: readonly string[], i: number, rs: readonly string[], l: Line): Off {
  const t = ts[i], after = ts[i + 1], before = ts[i - 1], out = fault(`${q(t)} doesn’t go here.`)
  if (/^(ya|sí)$/.test(t) && after !== 'no' && !l.p.accents) return fine()
  if (/^(usted|ustedes)$/.test(t) && !ASKS.test(before ?? '')) return fine()
  if (/^(mi|tu|su|nuestra|la)$/.test(t) && after === 'casa' && rs.some((w, k) => w === 'casa' && /^(a|en|de)$/.test(rs[k - 1] ?? '')) && !/\bhouse\b/i.test(l.p.en)) return fine()
  if (/^(unos|unas)$/.test(t) && nounOf(after ?? '')?.many) return fine()
  if (t === 'el' && SEASON.test(after ?? '')) return fine()
  if (/^(en|que)$/.test(t) && ASKS.test(after ?? '') && (t === 'en' ? /^dónde$/.test(after!) : verbOf(before, 'preguntar'))) return fine()
  if (t === 'no') return ts.some((w) => /^(nunca|nadie|nada|tampoco)$/.test(w)) ? fault(`${q(ts.find((w) => /^(nunca|nadie|nada|tampoco)$/.test(w))!)} before the verb already says no, so there’s no ${q('no')}.`) : /\?$/.test(l.p.en) ? null : fault('With `no`, it says the opposite.')
  if (t === 'a' && isInf(after) && (verbOf(before, 'querer', 'poder', 'saber', 'deber', 'necesitar', 'gustar', 'preferir') || before === 'que' || before === 'de')) return fault(`Nothing goes between ${q(before!)} and ${q(after!)}.`)
  if (t === 'a' && l.p.kind !== 'means') {
    const n = ts.slice(i + 1, i + 5).find((w) => nounOf(w)), people = /^(amig|prim|herman|maestr|vecin|mam|pap|abuel|equipo|gente|niñ|hij|t[íi][oa]|perr|gat|señor|person|jugador|chic|muchach)/
    if (n && !people.test(n) && verbOf(before, 'querer', 'conocer', 'buscar', 'ver', 'tener', 'esperar', 'necesitar', 'comprar', 'perder', 'encontrar')) return fault(`A thing takes no ${q('a')} here.`)
  }
  if (/^(por|para)$/.test(t) && verbOf(before, 'buscar', 'pedir')) return fault(`${q(before!)} has the “for” in it already, so nothing goes before ${q(after ?? '')}.`)
  if (t === 'que' && verbOf(before, 'deber', 'poder', 'querer') && isInf(after)) return fault(`${q(before!)} takes no ${q('que')}: the plain verb comes right after it.`)
  if (/^(más|muy)$/.test(t) && /^(mejor|peor|mayor|menor)(es)?$/.test(after ?? '')) return fault(`${q(after!)} already has the “more” in it.`)
  if (t === 'más' && /^tant?/.test(before ?? '')) return fault(`${q(before!)} and ${q('más')} don’t go together.`)
  if (/^(un|una)$/.test(t) && /^otr/.test(after ?? '')) return fault(`${q(after!)} takes no ${q(t)} in front.`)
  if (/^(el|la|los|las)$/.test(t) && verbOf(before, 'haber') && l.skill === 'hay') return fault('After `hay` there’s no `el` or `la`.')
  if (t === 'en' && /^(el|los)$/.test(after ?? '') && /^(lunes|martes|miércoles|jueves|viernes|sábados?|domingos?)$/.test(ts[i + 2] ?? '')) return fault(`“On” a day takes no ${q('en')}: ${q(`${after} ${ts[i + 2]}`)}.`)
  if (t === 'cómo' && verbOf(before, 'saber') && isInf(after) && l.p.kind === 'fix' && l.p.target?.wrong?.includes('cómo')) return out
  return null
}

/** The usted form of a tú form. */
export const usted = (c: Cell): string | null => (c.who !== 'tú' ? null : c.as === 'tú' ? form(c.verb, 'subj', 'él') : form(c.verb, c.as as Tense, 'él'))
