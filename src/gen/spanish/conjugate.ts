// Spanish verbs, made from rules: endings, stem changes, the spelling that keeps
// a sound, and a table for what's truly irregular. Latin American: ustedes is
// the only plural "you", and there's no vosotros or vos.
//
// Checked against forms written by hand before this was, and against the
// models the RAE publishes (docs/spanish.md).

/** Who: yo, tú, él (ella, usted), nosotros, ellos (ellas, ustedes). */
export type Person = 'yo' | 'tú' | 'él' | 'nosotros' | 'ellos'
export const PERSONS: readonly Person[] = ['yo', 'tú', 'él', 'nosotros', 'ellos']
export type Tense = 'pres' | 'pret' | 'imp' | 'fut' | 'cond' | 'subj'
export const TENSES: readonly Tense[] = ['pres', 'pret', 'imp', 'fut', 'cond', 'subj']

const ACUTE: Readonly<Record<string, string>> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }
const BARE: Readonly<Record<string, string>> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }
export const unaccent = (s: string): string => s.replace(/[áéíóú]/g, (c) => BARE[c])

// ---------- which verbs change ----------

/** The last vowel of the stem, when it's stressed. */
const STEM: Readonly<Record<string, string>> = {
  'e>ie': 'acertar cerrar encerrar despertar empezar comenzar pensar recomendar calentar recalentar sentar asentar nevar negar regar fregar plegar desplegar tropezar perder entender atender extender tender ascender descender verter encender defender querer sentir consentir presentir arrepentir preferir referir conferir transferir diferir inferir interferir herir digerir adherir ingerir requerir divertir advertir invertir mentir desmentir sugerir convertir hervir atravesar confesar quebrar apretar enterrar desenterrar gobernar helar manifestar merendar sembrar serrar temblar tentar alentar remendar reventar',
  'o>ue': 'acordar concordar acostar recostar almorzar colgar descolgar contar descontar costar encontrar mostrar probar recordar rogar soñar sonar volar aprobar reprobar comprobar demostrar apostar colar consolar forzar esforzar reforzar renovar rodar soltar tostar tronar volcar avergonzar volver devolver envolver revolver resolver disolver absolver mover remover conmover promover moler doler llover morder poder soler cocer torcer retorcer dormir morir',
  'e>i': 'pedir impedir despedir servir repetir seguir conseguir perseguir proseguir elegir corregir regir vestir desvestir medir reír sonreír freír competir rendir derretir gemir concebir teñir ceñir reñir',
  'u>ue': 'jugar', 'i>ie': 'adquirir inquirir',
}
const changes = new Map(Object.entries(STEM).flatMap(([how, all]) => all.split(' ').map((v) => [v, how.split('>') as [string, string]] as const)))
/** Verbs in -iar and -uar whose i or u takes the stress: envío, continúo. */
const SPLIT = new Set('enviar guiar esquiar confiar desafiar criar fiar vaciar ampliar variar resfriar enfriar fotografiar continuar actuar graduar evaluar situar insinuar efectuar acentuar'.split(' '))
/** Verbs with two vowels together inside the stem that part when the second is stressed: reúno, prohíbo. */
const INNER: Readonly<Record<string, string>> = { reunir: 'reún', prohibir: 'prohíb', aislar: 'aísl', maullar: 'maúll', aullar: 'aúll' }

/**
 * Verbs with an e or an o in the stem that don't change, and a few more that only
 * look as if they might. One that's in none of these lists is refused, so an
 * irregular verb nobody has looked up can't pass for a regular one.
 */
const REGULAR = new Set('acercar aconsejar arreglar avisar beber borrar celebrar cocinar coger comer comprender conectar conocer contestar conversar correr cortar crecer creer deber dejar desayunar descansar doblar echar enojar enseñar entrar entregar escoger esconder escribir esperar firmar interesar lamentar leer llegar llenar llevar meter molestar nacer necesitar observar ocurrir ofrecer ordenar organizar parecer pegar perdonar poseer prender preparar presentar prestar prometer proteger quedar recibir recoger regalar regresar responder reservar romper sorprender temer terminar toser tocar tomar usar vender voltear vencer convencer obedecer agradecer reconocer aparecer desaparecer pertenecer permanecer merecer establecer ejercer mecer cometer permitir emprender aprender depender cenar deletrear pasear preocupar encantar mandar tirar sumergir pelear desear bromear emplear golpear rodear crear acompañar limpiar cambiar estudiar odiar copiar pronunciar anunciar iniciar apreciar averiguar asistir existir insistir decidir partir subir discutir cumplir sufrir unir dividir compartir vivir añadir exigir dirigir fingir distinguir extinguir extrañar bailar causar pausar aplaudir comprar manejar importar alegrar enterar'.split(' '))
interface Odd {
  /** The yo form, whole. */
  yo?: string
  /** The whole present, when no rule makes it. */
  pres?: readonly string[]
  /** The strong preterite's stem: tuv-, dij-. */
  strong?: string
  pret?: readonly string[]
  imp?: readonly string[]
  /** The stem of the future and the conditional. */
  fut?: string
  subj?: readonly string[]
  tú?: string
  ger?: string
  part?: string
}
const list = (s: string): string[] => s.split(' ')
const ODD: Readonly<Record<string, Odd>> = {
  ser: { pres: list('soy eres es somos son'), pret: list('fui fuiste fue fuimos fueron'), imp: list('era eras era éramos eran'), subj: list('sea seas sea seamos sean'), tú: 'sé' },
  estar: { pres: list('estoy estás está estamos están'), strong: 'estuv', subj: list('esté estés esté estemos estén'), tú: 'está' },
  ir: { pres: list('voy vas va vamos van'), pret: list('fui fuiste fue fuimos fueron'), imp: list('iba ibas iba íbamos iban'), subj: list('vaya vayas vaya vayamos vayan'), tú: 've', ger: 'yendo', part: 'ido' },
  haber: { pres: list('he has ha hemos han'), strong: 'hub', fut: 'habr', subj: list('haya hayas haya hayamos hayan') },
  dar: { yo: 'doy', pret: list('di diste dio dimos dieron'), subj: list('dé des dé demos den') },
  ver: { yo: 'veo', pret: list('vi viste vio vimos vieron'), imp: list('veía veías veía veíamos veían'), part: 'visto' },
  saber: { yo: 'sé', strong: 'sup', fut: 'sabr', subj: list('sepa sepas sepa sepamos sepan') },
  caber: { yo: 'quepo', strong: 'cup', fut: 'cabr' },
  tener: { yo: 'tengo', pres: list('tengo tienes tiene tenemos tienen'), strong: 'tuv', fut: 'tendr', tú: 'ten' },
  venir: { yo: 'vengo', pres: list('vengo vienes viene venimos vienen'), strong: 'vin', fut: 'vendr', tú: 'ven', ger: 'viniendo' },
  poner: { yo: 'pongo', strong: 'pus', fut: 'pondr', tú: 'pon', part: 'puesto' },
  salir: { yo: 'salgo', fut: 'saldr', tú: 'sal' },
  valer: { yo: 'valgo', fut: 'valdr' },
  hacer: { yo: 'hago', strong: 'hic', fut: 'har', tú: 'haz', part: 'hecho' },
  decir: { yo: 'digo', pres: list('digo dices dice decimos dicen'), strong: 'dij', fut: 'dir', tú: 'di', ger: 'diciendo', part: 'dicho' },
  traer: { yo: 'traigo', strong: 'traj' },
  caer: { yo: 'caigo' }, asir: { yo: 'asgo' },
  oír: { yo: 'oigo', pres: list('oigo oyes oye oímos oyen') },
  querer: { strong: 'quis', fut: 'querr' },
  poder: { strong: 'pud', fut: 'podr', ger: 'pudiendo' },
  andar: { strong: 'anduv' },
  oler: { pres: list('huelo hueles huele olemos huelen'), subj: list('huela huelas huela olamos huelan') },
  morir: { part: 'muerto' }, abrir: { part: 'abierto' }, cubrir: { part: 'cubierto' }, escribir: { part: 'escrito' }, romper: { part: 'roto' }, imprimir: { part: 'impreso' },
  volver: { part: 'vuelto' }, resolver: { part: 'resuelto' }, disolver: { part: 'disuelto' }, absolver: { part: 'absuelto' }, freír: { part: 'frito' },
  // The long ones in -decir keep the present and the preterite of decir, and are regular in the future and in the command.
  ...Object.fromEntries(['pre', 'contra', 'des'].map((x) => [`${x}decir`, { yo: `${x}digo`, pres: list('digo dices dice decimos dicen').map((f) => x + f), strong: `${x}dij`, tú: `${x}dice`, ger: `${x}diciendo`, part: `${x}dicho` }])),
  ...Object.fromEntries(['ben', 'mal'].map((x) => [`${x}decir`, { yo: `${x}digo`, pres: list('digo dices dice decimos dicen').map((f) => x + f), strong: `${x}dij`, tú: `${x}dice`, ger: `${x}diciendo`, part: `${x}decido` }])),
  satisfacer: { yo: 'satisfago', strong: 'satisfic', fut: 'satisfar', part: 'satisfecho' },
}
/** Verbs built on another: whatever's irregular in the short one is in the long one. */
const BUILT: Readonly<Record<string, readonly [string, string]>> = Object.fromEntries(([
  ['volver', 'de en re'], ['poner', 'pro com descom recom su dis o ex im pos'], ['tener', 'man con ob de sos entre re abs'], ['hacer', 'des re'], ['traer', 'a con dis ex sus abs'], ['abrir', 're'], ['cubrir', 'des'], ['escribir', 'des in su'], ['venir', 'con pre inter pro'], ['ver', 'pre entre'], ['caer', 're de'], ['salir', 'sobre'], ['valer', 'equi'], 
] as const).flatMap(([base, pre]) => pre.split(' ').map((p) => [p + base, [p, base] as const])))

// ---------- spelling ----------

/** The stem before e or i, so it still sounds the same: busc- busqu-, lleg- llegu-, empez- empec-, averigu- averigü-. */
const beforeE = (stem: string): string => (/gu$/.test(stem) ? stem.replace(/gu$/, 'gü') : /c$/.test(stem) ? stem.replace(/c$/, 'qu') : /g$/.test(stem) ? `${stem}u` : /z$/.test(stem) ? stem.replace(/z$/, 'c') : stem)
/** The stem of an -er or -ir verb before a or o: escog- escoj-, segu- sig-, convenc- convenz-. */
const beforeA = (stem: string): string => (/qu$/.test(stem) ? stem.replace(/qu$/, 'c') : /gu$/.test(stem) ? stem.replace(/gu$/, 'g') : /g$/.test(stem) ? stem.replace(/g$/, 'j') : /c$/.test(stem) ? stem.replace(/c$/, 'z') : stem)

const lastSwap = (stem: string, from: string, to: string): string => { const i = stem.lastIndexOf(from); return i < 0 ? stem : stem.slice(0, i) + to + stem.slice(i + from.length) }
interface Parts { stem: string; end: 'ar' | 'er' | 'ir' }
function partsOf(verb: string): Parts {
  const end = unaccent(verb).slice(-2) as Parts['end']
  if (!['ar', 'er', 'ir'].includes(end)) throw new Error(`not a verb: ${verb}`)
  return { stem: verb.slice(0, -2), end }
}
/** construir, incluir: a y goes in before a, e and o. Not seguir or distinguir, whose u is only spelling. */
const isUir = (v: string): boolean => /[^gq]uir$/.test(v)
/** conocer, parecer, traducir: conozco. Not hacer or decir, not convencer or cocer or mecer, whose z stands alone. */
const isZc = (v: string): boolean => /[aeou]c[ei]r$/.test(v) && !/(hacer|facer|decir|cocer|mecer)$/.test(v)
const isDucir = (v: string): boolean => /ducir$/.test(v)

/** The stem where the stress falls on it. */
function stressed(verb: string, { stem }: Parts): string {
  const how = changes.get(verb)
  if (how) return lastSwap(stem, how[0], how[1] === 'ue' && /g$/.test(stem.slice(0, stem.lastIndexOf(how[0]))) ? 'üe' : how[1])
  if (SPLIT.has(verb)) return stem.slice(0, -1) + ACUTE[stem.slice(-1)]
  return INNER[verb] ?? stem
}
/** The stem of an -ir verb that changes, where its ending starts with a stressed i's neighbor: sintió, durmamos, pidiendo. */
function weak(verb: string, { stem, end }: Parts): string {
  const how = changes.get(verb)
  return end === 'ir' && how ? (how[0] === 'e' ? lastSwap(stem, 'e', 'i') : how[0] === 'o' ? lastSwap(stem, 'o', 'u') : stem) : stem
}
/** A stem in a vowel gets a y before -ió, -ieron and -iendo: leyó. One in ñ, ll or -i loses the i: riendo. */
const glide = (stem: string, tail: string): string => (/i$/.test(stem) || /(ñ|ll)$/.test(stem) ? stem + tail.slice(1) : /[aeou]$/.test(stem) && !/[gq]u$/.test(stem) ? `${stem}y${tail.slice(1)}` : stem + tail)
/** An ending in i after a strong vowel takes the accent: leíste, caímos. */
const hiatus = (stem: string, tail: string): string => (/[aeo]$/.test(stem) && /^i/.test(tail) ? stem + ACUTE.i + tail.slice(1) : stem + tail)

// ---------- tenses ----------

const ENDS = {
  pres: { ar: list('o as a amos an'), er: list('o es e emos en'), ir: list('o es e imos en') },
  pret: { ar: list('é aste ó amos aron'), er: list('í iste ió imos ieron'), ir: list('í iste ió imos ieron') },
  imp: { ar: list('aba abas aba ábamos aban'), er: list('ía ías ía íamos ían'), ir: list('ía ías ía íamos ían') },
  fut: list('é ás á emos án'), cond: list('ía ías ía íamos ían'), subjA: list('e es e emos en'), subjE: list('a as a amos an'), strong: list('e iste o imos ieron'),
} as const

function present(verb: string, odd: Odd): string[] {
  if (odd.pres) return [...odd.pres]
  const p = partsOf(verb), s = stressed(verb, p), ends = ENDS.pres[p.end], uir = isUir(verb)
  return ends.map((e, i) => {
    if (i === 0 && odd.yo) return odd.yo
    if (i === 0 && isZc(verb)) return `${p.stem.slice(0, -1)}zco`
    if (i === 3) return hiatus(p.stem, e)
    if (uir) return `${p.stem}y${e}`
    const stem = i === 0 && p.end !== 'ar' ? beforeA(s) : s
    // río, ríes: the changed i stands apart from the ending.
    return /i$/.test(stem) && changes.get(verb)?.[1] === 'i' ? `${stem.slice(0, -1)}í${e}` : stem + e
  })
}
function preterite(verb: string, odd: Odd): string[] {
  if (odd.pret) return [...odd.pret]
  const strong = odd.strong ?? (isDucir(verb) ? `${verb.slice(0, -3)}j` : undefined)
  if (strong) return ENDS.strong.map((e, i) => (i === 2 && /c$/.test(strong) ? `${strong.slice(0, -1)}z${e}` : i === 4 && /j$/.test(strong) ? `${strong}eron` : strong + e))
  const p = partsOf(verb), w = weak(verb, p)
  return ENDS.pret[p.end].map((e, i) => {
    if (p.end === 'ar') return (i === 0 ? beforeE(p.stem) : p.stem) + e
    // rio and frio have one syllable, so no accent; and rieron.
    if (i === 2) return /^[^aeiou]+i$/.test(w) ? `${w}o` : glide(w, e)
    return i === 4 ? glide(w, e) : hiatus(p.stem, e)
  })
}
function imperfect(verb: string, odd: Odd): string[] {
  if (odd.imp) return [...odd.imp]
  const p = partsOf(verb)
  return ENDS.imp[p.end].map((e) => p.stem + e)
}
const futureStem = (verb: string, odd: Odd): string => odd.fut ?? unaccentEnd(verb)
/** oír, reír: the accent of the infinitive goes when something follows it. */
const unaccentEnd = (verb: string): string => verb.replace(/ír$/, 'ir')
function subjunctive(verb: string, odd: Odd): string[] {
  if (odd.subj) return [...odd.subj]
  const p = partsOf(verb), s = stressed(verb, p), yo = present(verb, odd)[0]
  if (p.end === 'ar') return ENDS.subjA.map((e, i) => beforeE(i === 3 ? p.stem : s) + e)
  const ends = ENDS.subjE
  // Irregular in yo: the whole tense is built on it. tenga, conozca, construya.
  if (odd.yo || odd.pres || isZc(verb) || isUir(verb)) return ends.map((e) => yo.replace(/o$/, '') + e)
  return ends.map((e, i) => (i === 3 ? beforeA(weak(verb, p)) : yo.replace(/o$/, '')) + e)
}

/** Works from a verb's own table, or the one it's built on with its beginning put in front. */
function built<T>(verb: string, make: (verb: string, odd: Odd) => T, join: (pre: string, x: T) => T): T {
  const b = BUILT[verb]
  if (!b) sure(verb)
  return b ? join(b[0], make(b[1], ODD[b[1]] ?? {})) : make(verb, Object.hasOwn(ODD, verb) ? ODD[verb] : {})
}
/** Throws for a verb that may well be irregular and that no list here has. */
function sure(verb: string): void {
  if (Object.hasOwn(ODD, verb) || changes.has(verb) || SPLIT.has(verb) || REGULAR.has(verb) || Object.hasOwn(INNER, verb)) return
  const { stem, end } = partsOf(verb), last = /[aeiouáéíóúü](?=[^aeiouáéíóúü]*$)/.exec(stem.replace(/([gq])u$/, '$1'))?.[0]
  if (/^[eoéó]$/.test(last ?? '') || /(venir|tener|poner|[hf]acer|decir|traer|caer|ver|volver|salir|valer|querer|poder|[sc]aber|andar|solver|cubrir|primir)$/.test(verb) || (end === 'ar' && /[iu]$/.test(stem) && !/[gq]u$/.test(stem)) || /[aeo][iu][^aeiou]+$/.test(stem) || /[^gqcd]uir$/.test(verb) && !/[tnrl]uir$/.test(verb)) throw new Error(`not a verb this knows how to conjugate: ${verb}`)
}
/** A form of one syllable takes an accent once something stands in front of it: ves, prevés; vio, previó; pon, propón. */
const lengthened = (pre: string, f: string): string => (/[áéíóú]/.test(f) || !/[aeiouns]$/.test(f) || nuclei(f).length > 1 ? pre + f : pre + f.slice(0, nuclei(f)[0]) + ACUTE[f[nuclei(f)[0]]] + f.slice(nuclei(f)[0] + 1))
const front = (pre: string, x: string[]): string[] => x.map((f) => lengthened(pre, f))
const memo = new Map<string, readonly string[]>()
/** All five forms of a tense. */
export function forms(verb: string, tense: Tense): readonly string[] {
  const key = `${verb} ${tense}`
  let x = memo.get(key)
  if (!x) memo.set(key, x = built(verb, tense === 'pres' ? present : tense === 'pret' ? preterite : tense === 'imp' ? imperfect : tense === 'subj' ? subjunctive : (v, o) => ENDS[tense].map((e) => futureStem(v, o) + e), front))
  return x
}
export const form = (verb: string, tense: Tense, who: Person): string => forms(verb, tense)[PERSONS.indexOf(who)]

export const gerund = (verb: string): string => built(verb, (v, odd) => {
  if (odd.ger) return odd.ger
  const p = partsOf(v)
  return p.end === 'ar' ? `${p.stem}ando` : glide(weak(v, p), 'iendo')
}, (pre, x) => pre + x)
export const participle = (verb: string): string => built(verb, (v, odd) => {
  if (odd.part) return odd.part
  const p = partsOf(v)
  return p.end === 'ar' ? `${p.stem}ado` : hiatus(p.stem, 'ido')
}, (pre, x) => pre + x)

// ---------- commands, and pronouns joined on ----------

export type Told = 'tú' | 'usted' | 'ustedes' | 'nosotros'
const AS: Readonly<Record<Told, Person>> = { tú: 'tú', usted: 'él', ustedes: 'ellos', nosotros: 'nosotros' }

const vowel = /[aeiouáéíóúü]/
/** Where each syllable's strongest vowel is. */
function nuclei(word: string): number[] {
  const at: number[] = []
  for (let i = 0; i < word.length; i++) {
    if (!vowel.test(word[i]) || (word[i] === 'u' && /[gq]/.test(word[i - 1] ?? '') && /[eiéí]/.test(word[i + 1] ?? ''))) continue
    let end = i
    while (end + 1 < word.length && vowel.test(word[end + 1]) && !(strong(word[end]) && strong(word[end + 1]))) end++
    let best = i
    for (let k = i; k <= end; k++) if (/[áéíóú]/.test(word[k]) || (strong(word[k]) && !strong(word[best]))) best = k
    // Two weak vowels: the second carries it.
    if (!strong(word[best]) && end > i) best = end
    at.push(best)
    i = end
  }
  return at
}
/** a, e, o and a stressed í or ú stand in a syllable of their own. */
const strong = (c: string): boolean => /[aeoáéóíú]/.test(c)
/** Which vowel is said the loudest. */
function stressOf(word: string): number {
  const marked = word.search(/[áéíóú]/)
  if (marked >= 0) return marked
  const n = nuclei(word)
  return /[aeiouns]$/.test(word) && n.length > 1 ? n.at(-2)! : n.at(-1)!
}
/** Joins pronouns to a command, an infinitive or an -ndo form, with the accent that keeps the stress where it was: di + me + lo is dímelo. */
export function join(base: string, pronouns: string): string {
  const tail = pronouns.replace(/\s+/g, '')
  if (!tail) return base
  const at = stressOf(base)
  // -mos loses its s before nos and se: vámonos.
  const cut = /mos$/.test(base) && /^(nos|se)/.test(tail) ? base.slice(0, -1) : base
  const word = unaccent(cut) + tail
  // Written without an accent, it would be stressed by the usual rule. If that's the right place, none is needed, unless the accent parts two vowels, as in oírlo.
  const parts = /[íú]/.test(cut[at] ?? '') && (/[aeo]/.test(cut[at - 1] ?? '') || /[aeo]/.test(cut[at + 1] ?? ''))
  if (!parts && stressOf(word) === at) return word
  return word.slice(0, at) + (ACUTE[word[at]] ?? word[at]) + word.slice(at + 1)
}
/** "Do it": the form alone, or with pronouns joined. */
export function command(verb: string, told: Told, pronouns = ''): string {
  if (told === 'tú') {
    const b = BUILT[verb], own = (b ? ODD[b[1]] : ODD[verb])?.tú
    return join(own ? (b ? lengthened(b[0], own) : own) : form(verb, 'pres', 'él'), pronouns)
  }
  // The one "let's" that isn't in the subjunctive.
  return join(told === 'nosotros' && verb === 'ir' ? 'vamos' : form(verb, 'subj', AS[told]), pronouns)
}
/** "Don't": no, the pronouns, and the subjunctive. */
export const dont = (verb: string, told: Told, pronouns = ''): string => ['no', pronouns, form(verb, 'subj', AS[told])].filter(Boolean).join(' ')
