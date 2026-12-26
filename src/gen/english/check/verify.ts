// The check every English question must pass: four different choices, one that
// follows the rule and three that don't, each for the reason it's marked with,
// as worked out from the printed words alone (rules.ts); and a sentence that
// reads properly, fits a phone, and keeps to the house style. Tests run it; the
// app doesn't ship it.

import { BLANK, FAULTS, type Lesson } from '../frames/kit.ts'
import { sentenceParts, type EnglishProblem } from '../english.ts'
import { englishSkill } from '../map.ts'
import { MEANING, verdicts } from './rules.ts'

export const SENTENCE_MAX = 170, OPTION_MAX = 120, REASON_MAX = 130, LESSON_WORDS = 80

/** What the app's fonts can show, of what English uses. */
const GLYPHS = /^[A-Za-z0-9 $%.,:;?()’‘“”…—_-]*$/
const BROKEN = /undefined|null|NaN|\|| {2}| [,.;:?]|,,|\.\.|^\s|\s$|[,;:]\./
/** Kept out of sentences: the brief's list of touchy subjects, and words that talk down. */
const LEFT_OUT = /\b(diet|calorie|weight loss|obes|fat|skinny|sick|ill|illness|disease|cancer|hospital|surgery|vomit|beer|wine|whisk|vodka|drunk|alcohol|casino|gambl|poker|betting|lottery|gun|guns|rifle|pistol|bomb|sword|weapon|knife|knives|bullet|church(es)?|mosques?|temples?|god|gods|bible|priest|pray|prayer|president|election|senator|democrat|republican|vote|voted|simply|obviously|of course)\b/i
/** British spellings that slip in. */
const BRITISH = /\b(colou?rful|colour|favou?rite|centre|theatre|metre|litre|grey|travell(ed|er|ing)|organis|realis|analys(e|ed)\b|whilst|amongst|towards|learnt|spelt)/i
const british = (s: string) => { const m = BRITISH.exec(s); return m && !/^(colorful|favorite)$/i.test(m[0]) }

/** Skills where capital letters are the choice. */
const CASED = new Set(['en.g.c16', 'en.g.c17', 'en.g.c20'])
/** Skills whose choices quote words from the middle of the sentence. */
const QUOTES = new Set(['en.g.a03', 'en.g.a05', 'en.g.a06'])
/** Words that open sentences and aren't part of any name here: a capital on one in the middle of a sentence is a slip in the code that joined the pieces. */
const OPENERS = new Set('a an the this that these those my our your his her its their some any every each all both many most few several no nobody everyone somebody someone anyone one two three four five six seven eight nine ten twelve it they we you he she there here who which what whose when while where why how because although though if unless until since after before as and but or nor so yet in on at by for from with without under behind between inside during not only either neither'.split(' '))
/** Capitals the code got wrong: one on an ordinary word in mid-sentence, or none where a sentence starts. */
export function capitals(s: string): string[] {
  const errs: string[] = [], all = s.split(' ')
  all.forEach((x, i) => {
    const word = /^“?([A-Za-z’]+)/.exec(x)?.[1], prev = all[i - 1] ?? ''
    if (!word) return
    const starts = i === 0 || (/[.?]”?$/.test(prev) && !/^([ap]\.m|[(“]qtd)\.$/.test(prev))
    if (starts && !prev.endsWith('”') && /^[a-z]/.test(word)) errs.push(`a sentence starts with a small letter: ${s}`)
    if (!starts && !x.startsWith('“') && /^[A-Z]/.test(word) && OPENERS.has(word.toLowerCase())) errs.push(`“${word}” has a capital in the middle of a sentence: ${s}`)
  })
  return errs
}

export function plain(s: string, what: string, max: number): string[] {
  const errs: string[] = []
  if (!GLYPHS.test(s)) errs.push(`${what} has a character the fonts lack: ${s}`)
  if (BROKEN.test(s)) errs.push(`${what} is malformed: ${s}`)
  if (s.length > max) errs.push(`${what} is ${s.length} characters`)
  if (LEFT_OUT.test(s)) errs.push(`${what} says "${LEFT_OUT.exec(s)![0]}": ${s}`)
  if (british(s)) errs.push(`${what} has a British spelling: ${s}`)
  return errs
}

/** `loose` collects the wrong choices only a reader can rule out (by meaning, not by form). */
export function verifyEnglish(p: EnglishProblem, loose?: Set<string>): string[] {
  const errs: string[] = [], id = p.tech, at = `${id} T${p.tier} "${p.prompt}"`, say = (m: string) => errs.push(`${at}: ${m}`)
  const { options, text: key } = p.answer, texts = options.map((o) => o.text)
  if (!englishSkill.has(id)) say('no such skill')
  if (!Number.isFinite(p.b)) say('b is not finite')
  if (options.length !== 4) say(`${options.length} choices`)
  const same = (t: string) => (CASED.has(id) ? t : t.toLowerCase())
  if (new Set(texts.map(same)).size !== options.length) say(`two choices alike: ${texts.join(' / ')}`)
  if (texts.filter((t) => t === key).length !== 1) say('the answer isn’t one of the choices')

  // The words on the screen.
  const parts = sentenceParts(p)
  if (!parts) { say('no question'); return errs }
  if (!/^(Which|What) [^?]*\?$/.test(parts.ask)) say(`asks "${parts.ask}"`)
  if (parts.text && parts.text !== p.prompt.slice(0, -parts.ask.length - 1)) say('the sentence and the question don’t make up the prompt')
  const holes = parts.text.split(BLANK).length - 1
  if (holes > (/^Which pair fits the two blanks\?$/.test(parts.ask) ? 2 : 1)) say(`${holes} blanks`)
  for (const m of plain(parts.text.replaceAll(BLANK, 'x').replace(/x(?=[A-Za-z])|(?<=[A-Za-z])x/g, ''), 'the sentence', SENTENCE_MAX).filter((m) => !m.includes('malformed') || !holes)) say(m)
  for (const o of options) {
    for (const m of plain(o.text.trim(), 'a choice', OPTION_MAX).filter((m) => !m.includes('malformed') || o.text === key)) say(m)
    for (const m of plain(o.why, 'a reason', REASON_MAX)) say(m)
    if (!/^[A-Z“‘].*[.”]$/.test(o.why)) say(`a reason that isn’t a sentence: ${o.why}`)
    if ((o.text === key) !== (o.fault === undefined)) say(`marked wrong by mistake, or not marked: ${o.text}`)
    if (o.fault && !(o.fault in FAULTS)) say(`no such fault: ${o.fault}`)
    if (o.skill && (o.skill === id || !englishSkill.has(o.skill))) say(`sends the learner to ${o.skill}`)
  }

  if (!CASED.has(id)) for (const o of options) {
    const fill = holes > 1 ? o.text.split(' … ') : [o.text]
    for (const s of holes ? [parts.text.split(BLANK).reduce((a, b, i) => a + fill[i - 1] + b)] : [parts.text, QUOTES.has(id) ? '' : o.text]) if (s) for (const m of capitals(s)) say(m)
  }

  // Which choices follow the rule, worked out again from those words.
  errs.push(...disputed(p))
  const found = verdicts(id, p.prompt, texts)
  options.forEach((o, i) => {
    if (o.text === key) { if (found[i].length) say(`the answer [${key}] breaks a rule: ${found[i].join(', ')}`) } else if (!found[i].length) say(`[${o.text}] is right too`)
    else if (!found[i].includes(o.fault!)) { if (found[i].includes(MEANING)) loose?.add(`${id} ${p.params.sentence} ${o.fault}`); else say(`[${o.text}] is marked ${o.fault}, but it's ${found[i].join(', ')}`) }
  })
  return errs
}

/**
 * Usages careful writers differ on. None may be what a question turns on: "none
 * is" or "none are", a split infinitive, a sentence opening with "and", "but"
 * or "because", "they" for one person, or "who" where some would want "whom".
 */
export function disputed(p: EnglishProblem): string[] {
  const errs: string[] = [], { options, text: key } = p.answer, texts = options.map((o) => o.text)
  // k15 asks which of four is a real slip, and says why the other three aren't: rules-2.ts holds each of those to a usage on this list.
  if (p.tech === 'en.g.k15') return errs
  const only = (re: RegExp) => new Set(texts.map((t) => re.test(t))).size > 1
  if (/\bnone (of|is|are|was|were|has|have)\b/i.test(p.prompt) || /\bnone\b[^.]*____/i.test(p.prompt)) errs.push('“none” with a verb')
  if (only(/\bto [a-z]+ly [a-z]+/)) errs.push('a split infinitive')
  if (options.some((o) => o.text !== key && /(^|[.?] )(And|But|So|Or|Yet) /.test(o.text))) errs.push('a sentence opening with a joining word, marked wrong')
  if (/\b(everyone|everybody|anyone|anybody|someone|somebody|nobody|no one|a person|a student)\b/i.test(p.prompt)) {
    const bare = new Set(texts.map((t) => t.replace(/\b(he or she|him or her|his or her|they|them|their|theirs|he|him|his|she|her|hers)\b/gi, '#')))
    if (bare.size < options.length) errs.push('“they” or “he” for one person')
  }
  // "To whom" and "who painted" are settled. "Who did they ask" isn't, so a question with both words needs a preposition right before the gap, or a verb right after it.
  if (only(/\bwhom\b/i) && only(/\bwho\b/i) && !/\b(to|for|with|from|of|by|at) ____/i.test(p.prompt) && key === 'whom') errs.push('“who” or “whom”')
  if (key === 'who' && /____ (did|do|does|was|were|is|are|had|has|have|can|will|should) (the|a|an|you|we|they|your|my|our|[A-Z])/.test(p.prompt)) errs.push('“who” for “whom”')
  return errs.map((m) => `${p.tech} "${p.prompt}": turns on ${m}`)
}
const count = (s: string) => s.split(/\s+/).filter(Boolean).length
/** A lesson: 80 words at most with its two examples, and two different ones. */
export function verifyLesson(id: string, l: Lesson): string[] {
  const all = [l.idea, ...l.pair.flat()], n = count(all.join(' '))
  const errs = all.flatMap((s) => plain(s, 'the lesson', 420))
  if (n > LESSON_WORDS) errs.push(`${n} words`)
  if (l.pair.length !== 2 || l.pair[0][0] === l.pair[1][0]) errs.push('needs two different examples')
  if (/\b(never|always|must|the rule)\b/i.test(l.idea)) errs.push(`laid down as a rule: ${l.idea}`)
  return errs.map((m) => `${id}: ${m}`)
}
