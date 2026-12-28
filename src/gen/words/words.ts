// Turning the word bank into questions. The bank is a file of its own (bank/),
// fetched when a session or the word list opens, so nothing here works until
// loadWords() is done.
//
// A word is asked in its own form of the sentence: typed, from its first
// letter and its meaning (a review), or picked out of four (practice).

import { rng } from '../../engine/rng.ts'
import { BLANK } from '../english/blank.ts'
import type { Choice, ChoiceAnswer, Problem, Tier, WordAnswer } from '../mental/types.ts'
import { formIs, formsOf, inflect, partId, type Cloze, type Gap, type Part, type Sense, type Word } from './kit.ts'

type Bank = typeof import('./bank/index.ts')
interface Loaded extends Bank { words: ReadonlyMap<string, Word>; parts: ReadonlyMap<string, Part>; pos: ReadonlyMap<string, { word: string; pos: Word['pos']; mass?: true; means?: string }[]> }
let loaded: Loaded | null = null
let loading: Promise<void> | null = null
/** Fetches the bank once; a failed try can be made again. */
export function loadWords(): Promise<void> {
  loading ??= import('./bank/index.ts').then((m) => {
    const pos = new Map<string, { word: string; pos: Word['pos']; mass?: true; means?: string }[]>()
    for (const w of [...m.WORDS, ...m.EXTRA]) pos.set(w.word, [...(pos.get(w.word) ?? []), w])
    loaded = { ...m, words: new Map(m.WORDS.map((w) => [w.id, w])), parts: new Map(m.PARTS.map((p) => [p.id, p])), pos }
  }, (e: unknown) => { loading = null; throw e })
  return loading
}
export const wordsLoaded = (): boolean => loaded !== null
function bank(): Loaded {
  if (!loaded) throw new Error('the words aren’t loaded yet')
  return loaded
}
/** Every word, in the order they're taught. */
export const allWords = (): readonly Word[] => bank().WORDS
export const allParts = (): readonly Part[] => bank().PARTS
export const findWord = (id: string): Word | undefined => bank().words.get(id)
export const findPart = (id: string): Part | undefined => bank().parts.get(id)
const theWord = (id: string): Word => { const w = findWord(id); if (!w) throw new Error(`no word ${id}`); return w }
const thePart = (id: string): Part => { const p = findPart(id); if (!p) throw new Error(`no word part ${id}`); return p }

/** Bump a word's or part's version when one of its questions changes: a word to one more than `wordVersion` gives it now. */
const VERSIONS: Readonly<Record<string, number>> = { 'vo.ironic': 3 }
/**
 * Most words got new wrong choices at once (decision 500), so a word not named
 * above is at 2, except these, which kept theirs. A word added since starts at 2.
 */
const KEPT = new Set('lucid mundane negligible analogy stringent comply spurious transient contingent exemplary zenith interlude eminent perspective intact concise compatible premonition instill hypocritical mandatory prodigy panacea accentuate debris impose jargon lament nonchalant scapegoat threadbare plight affinity pompous synopsis abolish amenity susceptible mirage laborious pretense oblivious repertoire warrant sheepish itinerary aspire quaint reminisce refuge solicit smug exorbitant unanimous discretion antidote naive impromptu simultaneous improvise condescending adage proximity forfeit relegate turbulent excerpt yield thorough recluse unravel ploy intervene etiquette aggravate meander metaphor devoid spontaneous morale justify mutual predecessor refine indigenous assert marginal respite flippant faction detract wry colloquial pitfall vicinity longevity solace bleak bestow equilibrium'.split(' '))
/** The word parts that changed with them. */
const CHANGED_PARTS = new Set('able ize ence duc pos ced mot tend clud bio log tele phon path circum contra mal syn uni multi semi micro ten serv sens gen cur plic flu val equ nym hydr ist ism'.split(' '))
/** Words and parts with a question changed after people answered them all fresh (decision 505): one more again. */
const REREAD = new Set('abridge absurd abundant adhere advocate alleviate allude ample apt astute attribute authentic avid belligerent benefactor benign buoyant composure contend contradict covert criterion cryptic culprit curator deliberate desolate deviate dichotomy diminish discredit discreet dissipate dissuade diverse divert eclectic elaborate elucidate empathy emphatic expedite exploit extraneous facilitate feasible finite forthright frugal gullible homogeneous inadvertent inception incessant indignation judicious latent lethargic malleable meager mediate mediocre methodical objective obscure obsolete obtuse p.clud p.ist p.ize p.micro p.path p.sens p.tele p.tend p.uni painstaking qualm query ramification refrain reiterate reluctant replenish resent robust salient salvage sardonic scour scrutinize speculate subordinate subtle sustain tangential tenet threshold turmoil wary yearn'.split(' '))
/** The few changed once more after another fresh reader answered those (decision 506). */
const REREAD_AGAIN = new Set('ascertain avid contend fraught inadvertent incessant obscure p.clud p.sens p.tele refrain subtle'.split(' '))
/** The first hundred parts with a sentence that said what its word means, or a word asked about twice (decisions 566 and 567): one more. All but “-tion” and “-ate”. */
const SAID = new Set('able ad anti auto bene bio ced cept chron circum clud con contra cred cur de dict dis duc en ence equ ex fac fer fin flu fore gen geo grad graph hydr ify in inter ism ist ity ive ize ject loc log mal man ment meter micro mis mit morph mot multi nym ous path pel pend per phil phon photo plic port pos post pre pro quir re rupt scrib sect semi sens sequ serv spect spir sta struct sub super syn tele ten tend therm tract trans tude uni val ven vert vid voc'.split(' '))
export const wordVersion = (id: string): number => VERSIONS[id] ?? ((id.startsWith('vo.p.') ? CHANGED_PARTS.has(id.slice(5)) : !KEPT.has(id.slice(3))) ? 2 : 1) + (REREAD.has(id.slice(3)) ? 1 : 0) + (REREAD_AGAIN.has(id.slice(3)) ? 1 : 0) + (id.startsWith('vo.p.') && SAID.has(id.slice(5)) ? 1 : 0)

/**
 * The questions a word or part can ask, by the end of their item id
 * ("vo.mitigate#t2"): t typed and c chosen, both by sentence; n closest in
 * meaning; s another sense; q an unfamiliar word; f the right form; m what a
 * part means.
 */
export type Ask = `${'t' | 'c' | 'n' | 's' | 'q' | 'f' | 'm'}${number}`
/** A word's sentences: its four with choices, then its two examples (the second first: the first is shown when the word is met). */
const sentences = (w: Word): Gap[] => [...w.clozes, w.examples[1], w.examples[0]]
export const SENTENCES = 6
const range = (n: number, k: string) => Array.from({ length: n }, (_, i) => `${k}${i}` as Ask)
export const typedAsks = (): Ask[] => range(SENTENCES, 't')
/** A word's practice questions. */
export const wordAsks = (id: string): Ask[] => { const w = theWord(id); return ['n0', ...range(w.senses.length, 's'), ...range(w.clozes.length, 'c')] }
export const partAsks = (id: string): Ask[] => { const p = thePart(id); return [...range(p.infer.length, 'q'), ...range(p.forms.length, 'f'), 'm0'] }

/** Easier than a typed word: the choices are there to be weighed. */
const B: Readonly<Record<string, number>> = { t: 0, c: -1, n: -1, s: -1, q: -0.5, f: -0.5, m: -1.5 }

export interface WordProblem extends Omit<Problem, 'answer'> { answer: ChoiceAnswer | WordAnswer }

const defined = (w: { word: string; means: string }) => `“${w.word.charAt(0).toUpperCase()}${w.word.slice(1)}” means ${w.means}.`
export const reasonFor = (id: string): string => defined(theWord(id))

/** A wrong choice in the gap's form, and what it means when it's a word the bank teaches. */
function wrongWord(base: string, like: { word: string; pos: Word['pos'] }, form: string): Choice {
  const taught = bank().words.get(`vo.${base}`)
  return { text: base, why: taught && taught.pos === like.pos ? defined(taught) : '', fault: form }
}
/** A choice as the bank writes it, looked up: the word it's a form of. */
function lemma(text: string, pos: Word['pos']): string | undefined {
  for (const [word, all] of bank().pos) if (word.slice(0, 3) === text.slice(0, 3)) for (const x of all) if (x.pos === pos && formsOf(word, pos, x.mass).includes(text)) return word
  return undefined
}

const problem = (id: string, n: number, text: string, ask: string, answer: WordProblem['answer'], b: number): WordProblem => ({
  tech: id, tier: 2 as Tier, decoy: false, params: { sentence: n, ask }, prompt: text ? `${text} ${ask}` : ask, expr: '', answer, b,
})
const choices = (key: string, wrong: Choice[], seed: string): ChoiceAnswer => ({ kind: 'choice', text: key, options: rng(seed).shuffle([{ text: key, why: '' }, ...wrong]) })
const plainWrong = (xs: readonly string[]): Choice[] => xs.map((text) => ({ text, why: '', fault: 'word' }))
const blanked = (g: Gap) => `${g.before}${BLANK}${g.after}`

/** What a typed answer is compared with: the form the sentence takes, the word's other forms, words near it in meaning, and real words a slip away. */
function typedAnswer(w: Word, g: Gap): WordAnswer {
  const tag = formIs(w.word, w.pos, g.form)
  return {
    kind: 'word', text: g.form, forms: formsOf(w.word, w.pos, w.mass),
    near: [...new Set(w.near.flatMap((x) => [x, ...(x.includes(' ') ? [] : [inflect(x, tag)])]))],
    not: [...(bank().TYPOS[w.word] ?? [])],
  }
}
export const typeIt = (w: Pick<Word, 'word' | 'means'>) => `Type the word that fits. It starts with “${w.word[0]}” and means “${w.means}”.`

/** The question an ask makes: the same id, ask and seed always give the same one. */
export function makeWord(id: string, ask: Ask, seed: number): WordProblem {
  const kind = ask[0], n = Number(ask.slice(1)), w = theWord(id), salt = `${id}#${ask}:${seed}`
  if (kind === 't') { const g = sentences(w)[n]; return problem(id, n, blanked(g), typeIt(w), typedAnswer(w, g), B.t) }
  if (kind === 'c') {
    const c = w.clozes[n]
    return problem(id, n, eitherArticle(blanked(c), [c.form, ...c.wrong]), 'Which word fits?', choices(c.form, c.wrong.map((x) => ({ ...wrongWord(lemma(x, w.pos) ?? x, w, 'word'), text: x })), salt), B.c)
  }
  if (kind === 'n') return problem(id, 100, '', `Which is closest in meaning to “${w.word}”?`, choices(w.closest.right, plainWrong(w.closest.wrong), salt), B.n)
  return problem(id, 200 + n, w.senses[n].text, `What does “${w.senses[n].word}” mean here?`, choices(w.senses[n].right, plainWrong(w.senses[n].wrong), salt), B.s)
}

/** "a ____" before choices that take "a" and "an" would give the answer away: "a(n) ____". */
const eitherArticle = (text: string, options: readonly string[]) => (options.some((o) => vowelFirst(o) !== vowelFirst(options[0])) ? text.replace(new RegExp(`\\b([Aa])n? (?=${BLANK})`), '$1(n) ') : text)
const vowelFirst = (w: string) => /^[aeiou]/i.test(w) && !/^(u[bns]i|unani|uto|eu)/i.test(w)

const FORM_ASK = 'Which form fits?'
export function makePart(id: string, ask: Ask, seed: number): WordProblem {
  const kind = ask[0], n = Number(ask.slice(1)), p = thePart(id), salt = `${id}#${ask}:${seed}`
  if (kind === 'q') { const x = p.infer[n]; return problem(id, n, x.text, `What does “${x.word}” most likely mean?`, choices(x.right, plainWrong(x.wrong), salt), B.q) }
  if (kind === 'f') { const c = p.forms[n]; return problem(id, 100 + n, blanked(c), FORM_ASK, choices(c.form, plainWrong(c.wrong), salt), B.f) }
  const some = p.family.slice(0, 3).map((f) => `“${f.word}”`)
  return problem(id, 200, '', `What does “${p.shown}” mean in ${some[0]}, ${some[1]}, and ${some[2]}?`, choices(p.means, plainWrong(otherMeanings(p, salt)), salt), B.m)
}
const said = (s: string) => new Set(s.split(/[ ,]+/))
/** How many parts there were each time some were added. A part's questions draw on the ones it came with and before, so adding parts doesn't change them. */
const PART_SETS = [60, 100, 150]
/** A part's look-alike, whose meaning is always one of the wrong choices: the two are easy to mix up. From the 101st part on. */
const TWINS: Readonly<Record<string, string>> = { into: 'in', hyper: 'hypo', hypo: 'hyper', ante: 'anti', intra: 'inter', ped: 'paed', paed: 'ped', ver: 'vert', bi: 'bio', loqu: 'loc' }
/** Parts so near in meaning, in other words, that neither is a fair wrong choice for the other. From the 101st part on. */
const NEAR_PARTS: readonly (readonly string[])[] = [
  'extra ex', 'extra in', 'extra an', 'extra dis', 'ab ex', 'ab in', 'ab an', 'intra into', 'intra en', 'ambi bi', 'para con', 'para syn', 'para ad', 'homo con', 'homo syn',
  'ver cred', 'viv anim', 'anim spir', 'anim mot', 'fus flu', 'tort vert', 'tort volv', 'tort plic', 'loqu voc', 'loqu log', 'loqu phon', 'cogn log', 'mut vert', 'mut morph',
  'her ten', 'arch duc', 'crat duc', 'reg duc', 'reg leg', 'reg jur', 'crat leg', 'crat jur', 'solv frag', 'solv rupt', 'solv sect', 'frag sect',
].map((x) => x.split(' '))
/** Three other parts' meanings, of the same kind, none sharing a word with this one or with each other. */
function otherMeanings(p: Part, salt: string): string[] {
  const all = allParts(), size = PART_SETS.find((n) => all.indexOf(p) < n) ?? all.length, key = p.id.slice(5), late = size > 100
  const twin = late && TWINS[key] ? thePart(partId(TWINS[key])).means : undefined, out: string[] = twin ? [twin] : []
  for (const x of rng(`${salt}:others`).shuffle(all.slice(0, size).filter((q) => q.kind === p.kind && q.id !== p.id))) {
    if (out.length === 3) break
    if (late && NEAR_PARTS.some((g) => g.includes(key) && g.includes(x.id.slice(5)))) continue
    if ([p.means, ...out].every((m) => ![...said(m)].some((w) => w.length > 2 && !SMALL.has(w) && said(x.means).has(w)))) out.push(x.means)
  }
  return out
}
const SMALL = new Set(['the', 'for'])

/** The part of speech a form question's gap takes, from the ending of its answer. */
const formKind = (form: string): string => (/ly$/.test(form) ? 'an adverb, a word for how something is done' : /ify$/.test(form) ? 'a verb, a word for doing something' : /(ble|ive|ic|al)$/.test(form) ? 'an adjective, a word that describes' : 'a noun, the name of a thing, an act, or a quality')
/** Why the answer is right, in a sentence or two. */
export function whyWord(id: string, ask: Ask): string[] {
  const n = Number(ask.slice(1))
  if (!id.startsWith('vo.p.')) { const w = theWord(id); return ask[0] === 's' ? [`Here it means “${w.senses[n].right}”.`] : [defined(w)] }
  const p = thePart(id)
  if (ask[0] === 'f') return [`The gap needs ${formKind(p.forms[n].form)}.`]
  return [`The ${p.kind} “${p.shown}” means “${p.means}”.`]
}

/** Marks a sentence as asked, beside the other prompts a session keeps: it doesn't come back the same day. */
export const wordKey = (p: Pick<Problem, 'tech' | 'params'>): string => `${p.tech}#${p.params.sentence}`

// ---------- a typed word ----------

/** Straight quotes, capitals, and a stray period or space don't count. */
const tidy = (s: string) => s.trim().toLowerCase().replace(/[’`]/g, '\'').replace(/^["'“]+|["'”.,]+$/g, '').replace(/\s+/g, ' ')

/** Letters added, dropped, changed, or swapped with a neighbor. */
export function slips(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
  }
  return d[a.length][b.length]
}
/** How many slips are still a typo: none in a word under five letters, two from ten up. */
export const allowed = (word: string): number => (word.length < 5 ? 0 : word.length < 10 ? 1 : 2)

/**
 * What a typed word is: right; the right word misspelled, or in another of its
 * forms, both of which count as right and are said; near the word in meaning,
 * or built from it ("mitigation" for "mitigate"), neither of which is scored;
 * or a different word.
 */
export type WordVerdict = 'right' | 'spelling' | 'form' | 'kin' | 'near' | 'wrong'
export function judgeWord(a: WordAnswer, typed: string): WordVerdict {
  const t = tidy(typed), key = a.text.toLowerCase()
  if (t === key) return 'right'
  if (a.forms.includes(t)) return 'form'
  if (a.near.includes(t)) return 'near'
  if (a.not.includes(t) && isKin(t, key)) return 'kin'
  if (!t || a.not.includes(t) || (loaded && isTaught(t, a))) return 'wrong'
  if (slips(t, key) <= allowed(key)) return 'spelling'
  return a.forms.some((f) => slips(t, f) <= allowed(f)) ? 'spelling' : 'wrong'
}
/** The endings a word's relatives differ by, and look-alikes that differ by one and aren't relatives in meaning. */
const ENDINGS = new Set(['', 'e', 't', 'y', 'al', 'ally', 'ance', 'ant', 'ate', 'ately', 'ation', 'ations', 'ative', 'ator', 'ators', 'ce', 'ces', 'cy', 'cies', 'ence', 'ent', 'er', 'ers', 'ic', 'ically', 'ily', 'iness', 'ion', 'ions', 'ism', 'ist', 'ists', 'ity', 'ive', 'ly', 'ment', 'ness', 'or', 'ors', 'ous', 'ously', 's'])
const STRANGERS = new Set(['vigilante', 'subsidy', 'rational', 'rationals', 'rationally', 'rationalism', 'rationalist', 'transit', 'expedition', 'expeditions', 'relict', 'relicts', 'monotones', 'revert', 'reverts', 'revers', 'definite', 'pragmatics', 'induct', 'inducts', 'advocation', 'benefaction', 'contender', 'provision', 'provisions', 'integrals', 'convent', 'impost', 'warranty', 'asses', 'diver', 'divers', 'moral', 'morals', 'cursor', 'cursors', 'revers'])
function isKin(t: string, key: string): boolean {
  let i = 0
  while (i < t.length && t[i] === key[i]) i++
  return i >= 5 && ENDINGS.has(t.slice(i)) && ENDINGS.has(key.slice(i)) && !STRANGERS.has(t)
}
/** Another word of the bank, in any form: "adverse" is no misspelling of "averse". */
const isTaught = (t: string, a: WordAnswer): boolean => meaningOf(t, a.forms[0]) !== null
/** What a typed word means, when it's one the bank teaches (and not `except`). */
export function meaningOf(typed: string, except?: string): string | null {
  const t = tidy(typed)
  const w = loaded?.WORDS.find((x) => x.word !== except && x.word.slice(0, 3) === t.slice(0, 3) && formsOf(x.word, x.pos, x.mass).includes(t))
  return w ? defined(w) : null
}
/** What to say about a typed answer beside the verdict, or null. */
export function wordNote(a: WordAnswer, typed: string): string | null {
  switch (judgeWord(a, typed)) {
    case 'spelling': return `It’s spelled “${a.text}”.`
    case 'form': return `This sentence takes “${a.text}”.`
    case 'wrong': return meaningOf(typed, a.forms[0])
    default: return null
  }
}

export type { Cloze, Part, Sense, Word }
