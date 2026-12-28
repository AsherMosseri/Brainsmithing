// The check every word question must pass, written apart from the bank and from
// the code that builds the questions. It reads the printed words: four
// different choices (or one gap to type in), one right, the wrong ones in the
// same form and never near the answer in meaning, and nothing on the screen
// that gives the answer away. Bank-wide checks (repeats, parts, sayings) are at
// the end. Tests run it; the app doesn't ship it.

import { BLANK } from '../../english/blank.ts'
import type { Part, Word } from '../kit.ts'
import type { WordProblem } from '../words.ts'

export const SENTENCE_MAX = 130, MEANS_MAX = 100, OPTION_MAX = 60, NOTE_MAX = 170, ORIGIN_MAX = 140

/** What the app's fonts can show, of what words use. */
const GLYPHS = /^[A-Za-z0-9 $%.,:;?()’“”-]*$/
const BROKEN = /undefined|null|NaN|\|| {2}| [,.;:?]|,,|\.\.|^\s|\s$|[,;:]\.|[{}[\]]/
/** The brief's touchy subjects, and words that talk down. */
const LEFT_OUT = /\b(diet|calorie|weight loss|obes|skinny|sick|ill|illness|disease|cancer|surgery|vomit|beer|wine|whisk|vodka|drunk|alcohol|casino|gambl|poker|betting|lottery|gun|guns|rifle|pistol|bomb|sword|weapon|knives|bullet|church(es)?|mosques?|temples?|god|gods|bible|priest|pray|prayer|president|election|senator|democrat|republican|vote|voted|soldiers?|army|war|suicide|corpse|simply|obviously|of course)\b/i
const BRITISH = /\b(colou?rful|colour|favou?r(ite)?|centre|theatre|metre|litre|grey|travell(ed|er|ing)|organis|realis|analys(e|ed)\b|whilst|amongst|towards|learnt|spelt)/i
const PRONOUN = /\b(he|she|him|his|her|hers|himself|herself)\b/i

export function plain(s: string, what: string, max: number): string[] {
  const errs: string[] = [], british = BRITISH.exec(s)?.[0]
  if (!GLYPHS.test(s)) errs.push(`${what} has a character the fonts lack: ${s}`)
  if (BROKEN.test(s)) errs.push(`${what} is malformed: ${s}`)
  if (s.length > max) errs.push(`${what} is ${s.length} characters: ${s}`)
  if (LEFT_OUT.test(s)) errs.push(`${what} says "${LEFT_OUT.exec(s)![0]}": ${s}`)
  if (british && !/^(colorful|favorite|favor)$/i.test(british) && !/“gray” or “grey”/.test(s)) errs.push(`${what} has a British spelling: ${s}`)
  if (PRONOUN.test(s)) errs.push(`${what} says "${PRONOUN.exec(s)![0]}": ${s}`)
  if ((s.match(/“/g) ?? []).length !== (s.match(/”/g) ?? []).length) errs.push(`${what} has an odd quotation mark: ${s}`)
  return errs
}

// ---------- what the check knows about words ----------

export interface Lexicon { words: ReadonlyMap<string, Word>; pos: (word: string) => readonly string[]; mass: (word: string) => boolean }

/** Whether a printed word could be this form of this word, worked out by comparing endings, not by building it. */
export function isForm(printed: string, word: string): 'base' | 's' | 'ed' | 'ing' | null {
  const p = printed.toLowerCase()
  if (p === word) return 'base'
  const odd: Record<string, [string, 's' | 'ed']> = { withstood: ['withstand', 'ed'], upheld: ['uphold', 'ed'], forbade: ['forbid', 'ed'], criteria: ['criterion', 's'], hypotheses: ['hypothesis', 's'] }
  if (odd[p]) return odd[p][0] === word ? odd[p][1] : null
  for (const [end, form] of [['s', 's'], ['ed', 'ed'], ['ing', 'ing']] as const) {
    if (!p.endsWith(end)) continue
    const stem = p.slice(0, -end.length)
    const back = [stem, `${stem}e`, ...(end === 's' && stem.endsWith('e') ? [stem.slice(0, -1)] : []), ...(/(ie|i)$/.test(stem) ? [stem.replace(/ie?$/, 'y')] : []), ...(/(.)\1$/.test(stem) ? [stem.slice(0, -1)] : [])]
    // "infered", "deprivees", "compeling" and the like are no word's form.
    if (back.includes(word) && wellMade(p, word, form)) return form
  }
  return null
}
function wellMade(p: string, word: string, form: 's' | 'ed' | 'ing'): boolean {
  if (form === 's') return /[^aeiou]y$/.test(word) ? p.endsWith('ies') : /(s|x|z|sh|[^o]ch)$/.test(word) ? p.endsWith('es') : p === `${word}s`
  if (word.endsWith('e')) return form === 'ed' ? p === `${word}d` : p === `${word.slice(0, -1)}ing`
  if (form === 'ed' && /[^aeiou]y$/.test(word)) return p.endsWith('ied')
  // The last consonant doubles after a short stressed vowel.
  const doubled = p.length === word.length + 1 + form.length
  return doubled === /^(infer|defer|refer|confer|compel|dispel|repel|deter|omit|abet|concur|stem|forbid)$/.test(word)
}
const lemmas = (lex: Lexicon, printed: string): { word: string; form: string }[] => {
  const out: { word: string; form: string }[] = [], p = printed.toLowerCase()
  for (let n = 2; n <= p.length + 1; n++) for (const word of [p.slice(0, n), `${p.slice(0, n)}e`, `${p.slice(0, n)}y`, `${p.slice(0, n)}ion`, `${p.slice(0, n)}is`, p.replace('oo', 'a') + 'd', 'withstand', 'uphold', 'forbid', 'criterion']) {
    if (!lex.pos(word).length || out.some((x) => x.word === word)) continue
    const form = isForm(printed, word)
    if (form) out.push({ word, form })
  }
  return out
}

/** Words that end in "-ing" or "-ed" beside "a": what a sound starts with decides a or an. */
const startsWithVowelSound = (w: string) => /^[aeiou]/i.test(w) && !/^(u[bns]i|unani|uto|eu|one$|once)/i.test(w)
/** Nouns that can be counted or not: "a consensus" and "consensus", "a warm rapport" and "rapport". */
const BOTH = new Set('consensus testimony conjecture animosity rapport camaraderie dissent bias nuance impetus proficiency aptitude precedent surplus hiatus discourse critique correlation implication'.split(' '))
/** What kind of noun the gap wants, from the words just before it: one of something, some of something, or either. */
function wants(before: string): 'one' | 'some' | 'either' {
  const last = before.replace(/’s\b/g, ' the').toLowerCase().match(/[a-z]+(\(n\))?/g)?.slice(-4).reverse() ?? []
  for (const [i, w] of last.entries()) {
    if (/^(a|an|a\(n\)|another|every|each|one)$/.test(w) && (i < 2 || last[1] === 'more' || last[0] === 'year')) return 'one'
    if (/^(the|this|that|my|your|our|their|its|no|any|some|such|what|whose|which|of)$/.test(w)) return 'either'
  }
  return 'some'
}

/** Verbs that never take an object ("the noise procrastinated"), and verbs that go with or without one. The rest need one. */
const NO_OBJECT = new Set('abstain acquiesce adhere allude aspire capitulate cater collaborate comply concur conform congregate consent contend converge culminate deteriorate detract deviate differ dissent diverge dwindle elapse emanate empathize ensue falter flounder flourish fluctuate hesitate interfere intervene languish linger meander object oscillate persevere plummet prevail procrastinate proliferate recoil refrain reminisce retaliate revert speculate stagnate subscribe subside succumb wane waver wonder yearn'.split(' '))
const EITHER_WAY = new Set('advocate assimilate benefit commence compensate concede condense contribute convene decline defer delegate differentiate diminish disperse dissipate elucidate embellish endure erode escalate evolve exaggerate extrapolate hasten improvise impose intensify lament mediate plagiarize ponder probe profit reconcile recover refuse resolve revive solicit stem tarnish unravel venture yield'.split(' '))
/** Verbs a clause with "that" can follow. */
const WITH_THAT = new Set('anticipate ascertain assert conceal concede concur contend deduce exaggerate forbid infer lament object proclaim reiterate resent resolve speculate wonder'.split(' '))
/** Whether a verb's gap needs an object, has none, or can't tell, from the answer and the words around it. */
function objectAfter(word: string, key: string, text: string): 'needed' | 'none' | 'open' {
  const [front, after] = text.split(BLANK)
  if (/^ (that|how|whether|what|why)\b/.test(after)) return 'open'
  if (NO_OBJECT.has(word)) return 'none'
  if (!EITHER_WAY.has(word) || /^ (the|an?|my|your|our|their|its|this|these|those|each|any|no)\b/i.test(after)) return 'needed'
  return key.endsWith('ed') && /\b(was|were|been|is|are|be|being|get|got)( \w+){0,2} $/i.test(front) ? 'needed' : 'open'
}
/** Two words so close that a reader who knows neither fits can cross out both: one is listed as near the other, or they share two near words. */
const same = (lex: Lexicon, a: string, b: string) => {
  const [x, y] = [a, b].map((w) => lex.words.get(`vo.${w}`)?.near ?? [])
  return x.includes(b) || y.includes(a) || x.filter((w) => y.includes(w)).length > 1
}

const tokens = (s: string) => s.toLowerCase().match(/[a-z]+/g) ?? []
/** The beginning a word shares with its relatives: "mitig", "corrob". */
const stem = (w: string) => w.slice(0, Math.max(5, Math.ceil(w.length * 0.6)))

export function verifyWord(p: WordProblem, lex: Lexicon): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${p.tech} "${p.prompt}": ${m}`)
  const ask = String(p.params.ask), text = p.prompt.slice(0, -ask.length).trimEnd(), holes = p.prompt.split(BLANK).length - 1
  const w = lex.words.get(p.tech)
  if (!p.prompt.endsWith(ask)) say('the question isn’t at the end')
  if (!/[.?]$/.test(ask)) say(`asks "${ask}"`)
  if (!Number.isFinite(p.b)) say('b is not finite')
  if (text) {
    errs.push(...plain(text.replace(BLANK, 'something'), `${p.tech}: the sentence`, SENTENCE_MAX))
    if (!/[.?”]$/.test(text)) say('the sentence has no end')
    if (/^[a-z]/.test(text)) say('the sentence has no capital')
  }

  if (p.answer.kind === 'word') {
    const a = p.answer
    if (holes !== 1) say(`${holes} gaps`)
    if (!w) { say('no such word'); return errs }
    if (!isForm(a.text, w.word)) say(`${a.text} is no form of ${w.word}`)
    if (!ask.includes(`“${w.word[0]}”`) || !ask.includes(w.means)) say('the first letter or the meaning is missing')
    if (a.near.some((x) => a.forms.includes(x))) say('a near word is the answer')
    if (a.not.some((x) => a.forms.includes(x))) say('a wrong word is the answer')
    if (gives(`${text} ${ask}`, w.word)) say('the answer shows')
    if (startsWithVowelSound(a.text) !== (/\ban $/i.exec(before(text)) !== null) && /\b(a|an) $/i.test(before(text))) say('a or an')
    return errs
  }

  const { options, text: key } = p.answer, texts = options.map((o) => o.text)
  if (options.length !== 4) say(`${options.length} choices`)
  if (new Set(texts.map((t) => t.toLowerCase())).size !== options.length) say(`two choices alike: ${texts.join(' / ')}`)
  if (texts.filter((t) => t === key).length !== 1) say('the answer isn’t one of the choices')
  for (const t of texts) errs.push(...plain(t, `${p.tech}: a choice`, OPTION_MAX))
  // One wrong choice that's only another cut short ("polished", "polished until it shone") leaves three to weigh, not four.
  for (const x of wrongOf(texts, key)) for (const y of wrongOf(texts, key)) if (x !== y && x.length > 3 && ` ${y} `.includes(` ${x} `)) say(`“${x}” and “${y}” are one choice`)
  if (options.some((o) => o.text === key && o.fault) || options.some((o) => o.text !== key && !o.fault)) say('marked wrong by mistake, or not marked')
  const wrong = wrongOf(texts, key)
  if (/^Which word fits\?$/.test(ask)) {
    if (holes !== 1) say(`${holes} gaps`)
    if (!w) { say('no such word'); return errs }
    const form = isForm(key, w.word)
    if (!form) say(`${key} is no form of ${w.word}`)
    if (gives(text, w.word)) say('the answer shows')
    const near = new Set(w.near.flatMap((x) => [x, ...lemmas(lex, x).map((y) => y.word)]))
    for (const t of wrong) {
      const found = lemmas(lex, t).filter((x) => x.form === form && lex.pos(x.word).includes(w.pos))
      if (!found.length) { say(`${t} isn’t a ${form} ${w.pos} the check knows`); continue }
      for (const { word } of found) {
        if (word === w.word) say(`${t} is the word itself`)
        if (near.has(word) || lex.words.get(`vo.${word}`)?.near.includes(w.word)) say(`${t} is near ${w.word} in meaning`)
        const need = w.pos === 'n' && form === 'base' ? wants(before(text)) : 'either'
        if (!BOTH.has(word) && ((need === 'one' && lex.mass(word)) || (need === 'some' && !lex.mass(word)))) say(`${t} is told apart by whether it can be counted`)
      }
    }
    const bases = wrong.map((t) => lemmas(lex, t).find((x) => x.form === form && lex.pos(x.word).includes(w.pos))?.word ?? t)
    for (const [i, a] of bases.entries()) for (const b of bases.slice(i + 1)) if (same(lex, a, b)) say(`${a} and ${b} mean the same, so neither can be right`)
    if (w.pos === 'v') {
      const need = objectAfter(w.word, key, text)
      for (const x of bases) if (need === 'needed' ? NO_OBJECT.has(x) : need === 'none' && !NO_OBJECT.has(x) && !EITHER_WAY.has(x)) say(`${x} is told apart by whether it takes an object`)
      if (/^ that\b/.test(text.split(BLANK)[1]) && WITH_THAT.has(w.word) && !bases.some((x) => WITH_THAT.has(x))) say('only the answer can go before “that”')
    }
    const art = /\b(an?(\(n\))?) $/i.exec(before(text))?.[1].toLowerCase()
    if (art && art !== 'a(n)') for (const t of texts) if (startsWithVowelSound(t) !== (art === 'an')) say(`"${art} ${t}" gives it away`)
  } else if (/^Which is closest in meaning to “/.test(ask)) {
    if (text) say('a sentence that isn’t used')
    if (w && texts.some((t) => gives(t, w.word))) say('a choice holds the word')
    if (w) for (const t of wrong) if (w.near.includes(t)) say(`${t} is right too`)
  } else {
    const asked = /“([^”]+)”/.exec(ask)?.[1]
    if (/^Which form fits\?$/.test(ask)) {
      if (holes !== 1) say(`${holes} gaps`)
      // "The postponing of the match" is as good as "the postponement of the match".
      if (/(\b(the|its|their|our|your|my)|’s) $/i.test(before(text)) && /^ of\b/.test(text.split(BLANK)[1])) for (const t of wrong) if (/ing$/.test(t)) say(`“the ${t} of” fits too`)
    }
    else if (!asked) say('asks about nothing')
    else if (/mean here\?|most likely mean\?/.test(ask) && !text.toLowerCase().includes(asked.toLowerCase())) say(`“${asked}” isn’t in the sentence`)
    else if (/most likely/.test(ask) && texts.some((t) => tokens(t).some((x) => x.length > 4 && x === asked.toLowerCase()))) say('a choice holds the word')
    // "Crossing a continent" for "transcontinental" is found by its look, unless a wrong choice has the same piece.
    else if (/most likely/.test(ask) && p.tech.startsWith('vo.p.')) for (const { word, head } of echoes(key, asked)) if (!wrong.some((t) => echoes(t, asked).some((x) => x.head === head))) say(`only the right choice, “${key}”, repeats a piece of “${asked}”: ${word}`)
  }
  return errs
}
/** Little words, whose letters turn up in others by chance. */
const LITTLE = new Set('able about away from have into made make more most much once only other over some such than that them then they this under very what when with without your'.split(' '))
/** The words of a choice that share their beginning with a piece of the asked word: "continent" in "transcontinental", "pole" in "circumpolar". Four letters, or the three that "pole" and "game" keep in every form. */
const echoes = (choice: string, asked: string): { word: string; head: string }[] => tokens(choice).filter((t) => t.length > 3 && !LITTLE.has(t))
  .map((word) => ({ word, head: word.replace(/(ing|ed|es|s|e|y)$/, '').slice(0, 4) })).filter(({ head }) => head.length > 2 && asked.toLowerCase().includes(head))
const wrongOf = (texts: readonly string[], key: string) => texts.filter((t) => t !== key)
const before = (text: string) => text.split(BLANK)[0]
/** Whether the text lets the word, or a close relative, show. */
const gives = (text: string, word: string) => tokens(text).some((t) => t.length > 3 && (t === word || (word.length > 5 && t.startsWith(stem(word)))))

// ---------- the bank ----------

/** Everything a word's entry must be, apart from its questions. */
export function verifyEntry(w: Word): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${w.word}: ${m}`)
  errs.push(...plain(w.means, `${w.word}: the meaning`, MEANS_MAX))
  if (w.pos === 'v' ? !w.means.startsWith('to ') : /^to /.test(w.means)) say(`a meaning for another part of speech: ${w.means}`)
  if (/[.]$/.test(w.means) || /^[A-Z]/.test(w.means)) say('the meaning is written as a sentence')
  if (gives(w.means, w.word)) say('the meaning uses the word')
  if (w.note) { errs.push(...plain(w.note, `${w.word}: the note`, NOTE_MAX)); if (!/[.?”]$/.test(w.note)) say('the note has no end') }
  if (w.origin) { errs.push(...plain(w.origin, `${w.word}: the origin`, ORIGIN_MAX)); if (!/[.”]$/.test(w.origin)) say('the origin has no end') }
  if (w.parts.length && w.origin) say('both parts and an origin')
  // The pieces are in the word, in order, and leave little of it out.
  let at = 0, covered = 0
  for (const { piece, means } of w.parts) {
    const bare = piece.toLowerCase().replace(/-/g, ''), i = w.word.indexOf(bare, at)
    if (i < 0) say(`“${piece}” isn’t in it after the part before`)
    else { covered += bare.length; at = i + bare.length }
    if (!means) say(`“${piece}” has no meaning`)
  }
  if (w.parts.length && covered < w.word.length - 3) say(`its parts cover ${covered} of ${w.word.length} letters`)
  if (w.examples.length !== 2 || w.clozes.length < 3) say('too few sentences')
  for (const e of [...w.examples, ...w.clozes]) if (!isForm(e.form, w.word)) say(`${e.form} is no form of it`)
  for (const e of w.examples) errs.push(...plain(`${e.before}${e.form}${e.after}`, `${w.word}: an example`, SENTENCE_MAX))
  if (w.partners.length < 2) say('too few partners')
  if (w.near.length < 1 || w.near.includes(w.word)) say('its near words')
  // Said: as many beats as vowel groups, give or take one, and one in capitals (none in a word of one).
  const beats = w.say.split('-')
  if (!/^[A-Za-z-]+$/.test(w.say)) say(`said ${w.say}`)
  const strong = beats.filter((b) => b === b.toUpperCase()).length
  if (beats.length > 1 ? strong !== 1 : strong !== 0) say(`${strong} strong beats in ${w.say}`)
  return errs
}

/** The same word in another form: "recede" and "receding", "geology" and "geologist". */
const kin = (a: string, b: string) => { const x = a.toLowerCase().replace(/[ey]$/, ''), y = b.toLowerCase().replace(/(ed|ing|es|s|e|y)$/, ''); return y.startsWith(x) || x.startsWith(y) }

/** Everything a word part's entry must be. */
export function verifyPart(p: Part): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${p.shown}: ${m}`)
  errs.push(...plain(p.means, `${p.shown}: the meaning`, 60))
  if (p.note) errs.push(...plain(p.note, `${p.shown}: the note`, NOTE_MAX))
  if (p.family.length < 4) say(`${p.family.length} family words`)
  const spelled = p.shown.split(', ').map((x) => x.replace(/-/g, ''))
  const has = (w: string) => spelled.some((s) => (p.kind === 'prefix' ? w.toLowerCase().startsWith(s) : w.toLowerCase().includes(s)))
  for (const f of p.family) { if (!has(f.word)) say(`${f.word} doesn’t have it`); errs.push(...plain(f.means, `${p.shown}: ${f.word}`, 60)) }
  for (const q of p.infer) if (p.family.some((f) => kin(f.word, q.word))) say(`${q.word} is asked about and given`)
  // "What does “morph” mean in “morph”?" answers itself.
  for (const f of p.family) if (spelled.includes(f.word.toLowerCase())) say(`${f.word} is an example of itself`)
  if (p.infer.length < 2 || !p.forms.length) say('too few questions')
  return errs
}

/** A sentence, bare, for finding repeats. */
export const bare = (s: string) => tokens(s).join(' ')
