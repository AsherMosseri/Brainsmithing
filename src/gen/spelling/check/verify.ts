// What every spelling word must be, written apart from the bank: it shows the
// trouble its family is about, its sentence and meaning never show it or a
// close relative, "a" or "an" gives nothing away, and everything is plain and
// short. Tests run it; the app doesn't ship it.

import { plain } from '../../words/check/verify.ts'
import type { Family, Spelling } from '../kit.ts'

export const SENTENCE_MAX = 90, MEANS_MAX = 60, IDEA_MAX = 210
const VOWEL = '[aeiou]'
/** Each family's pattern: what every word in it shows. */
export const PATTERNS: Readonly<Record<string, { is: RegExp }>> = {
  double: { is: new RegExp(`${VOWEL}([^aeiou])\\1(ed|ing|ence|able)$`) },
  // One consonant, where a doubled one is the mistake.
  single: { is: new RegExp(`(?:^|[^aeiou])?${VOWEL}+([^aeiouwxy])(ed|ing)$`) },
  twins: { is: /([a-z])\1/ },
  iecei: { is: /ie|ei/ },
  silent: { is: /^kn|^wr|bt|sl|mn|sc|rh|mb|st|^ps|ndk|^wh|gn/ },
  ableible: { is: /(able|ible)$/ },
  anceence: { is: /(ance|ence|ant|ent)$/ },
  schwa: { is: /.*/ },
  agent: { is: /(er|or|ar)$/ },
  shun: { is: /(tion|sion|cian)$/ },
  prefix: { is: /^(mis|dis|un|ir|il|im|inter|co|with)/ },
  silente: { is: /(ing|ment|ly|th|ous|dom|able)$/ },
  ytoi: { is: /(i(ness|ful|ly|ed|ous)|ying|iness)$/ },
  plurals: { is: /(oes|ves|ies|eys|ia)$/ },
  phgh: { is: /ph|gh|ch/ },
  borrowed: { is: /(que|et|eur|eau|tte|gue|zvous|cello|tti|cuu|gua|gui|cht|nre|enir)/ },
  careful: { is: /.*/ },
  soft: { is: /c[eiyk]|g[eiy]|sc|gg/ },
}
/** Common mistakes the two loosest families are about: each word must have one that differs from it. */
export const MISTAKES: Readonly<Record<string, string>> = {
  separate: 'seperate', definite: 'definate', category: 'catagory', desperate: 'desparate', grammar: 'grammer', calendar: 'calender', familiar: 'familar', similar: 'similer', vegetable: 'vegtable', temperature: 'temprature',
  restaurant: 'restarant', laboratory: 'labratory', literature: 'litrature', privilege: 'privelege', benefit: 'benifit', peninsula: 'penninsula', comparison: 'comparision',
  February: 'Febuary', Wednesday: 'Wensday', surprise: 'suprise', probably: 'probly', environment: 'enviroment', arctic: 'artic', quantity: 'quanity', athlete: 'athelete', jewelry: 'jewlery', nuclear: 'nucular', persuade: 'pursuade',
  strength: 'strenth', twelfth: 'twelth', eighth: 'eigth', recognize: 'reconize', especially: 'expecially', accidentally: 'accidently',
}

const tokens = (s: string): string[] => s.toLowerCase().match(/[a-z]+/g) ?? []
/** The beginning a word shares with its relatives. */
const stem = (w: string) => w.slice(0, Math.max(4, Math.ceil(w.length * 0.6)))
const shows = (s: string, word: string) => tokens(s).filter((t) => t.length > 3 && (t === word || t.startsWith(stem(word))))

export function verifySpelling(w: Spelling): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${w.word}: ${m}`), key = w.family.slice('sp.f.'.length), p = PATTERNS[key], word = w.word.toLowerCase()
  if (!/^[A-Z]?[a-z]{4,}$/.test(w.word)) say('not a plain word')
  if (!p) say(`no pattern for ${key}`)
  else if (!p.is.test(word)) say(`doesn’t show “${key}”`)
  if (p?.is.source === '.*' && (!MISTAKES[w.word] || MISTAKES[w.word] === w.word)) say('no common mistake is known')
  const sentence = `${w.before}${w.word}${w.after}`
  errs.push(...plain(sentence, `${w.word}: the sentence`, SENTENCE_MAX), ...plain(w.means, `${w.word}: the meaning`, MEANS_MAX))
  if (!/^[A-Z“]/.test(sentence) || !/[.?]”?$/.test(sentence)) say(`not a whole sentence: ${sentence}`)
  if (/^[A-Z](?!-)/.test(w.means) || /[.]$/.test(w.means)) say(`the meaning is written as a sentence: ${w.means}`)
  for (const [where, s] of [['sentence', `${w.before} ${w.after}`], ['meaning', w.means]] as const) if (shows(s, word).length) say(`the ${where} shows it: ${shows(s, word).join(' ')}`)
  const art = /\b(an?) $/i.exec(w.before)?.[1].toLowerCase()
  if (art && /^([aeio]|u(?!ni))/.test(word) !== (art === 'an')) say(`“${art}” before it`)
  if (w.also.some((x) => x === w.word || !/^[a-z-]+$/.test(x))) say('an odd second spelling')
  return errs
}

export function verifyFamily(f: Family): string[] {
  const errs = [...plain(f.title, `${f.id}: the title`, 40), ...plain(f.idea, `${f.id}: the idea`, IDEA_MAX)]
  if (!/[.]$/.test(f.idea)) errs.push(`${f.id}: the idea has no end`)
  for (const w of f.words) if (tokens(f.idea).includes(w.word.toLowerCase())) errs.push(`${f.id}: the idea shows ${w.word}`)
  if (f.words.length < 10) errs.push(`${f.id}: ${f.words.length} words`)
  return errs
}
