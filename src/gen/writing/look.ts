// What code can see in a piece of writing. Facts and "worth a look", never a
// grade: everything here has good exceptions, so each check stays quiet unless
// it's nearly always right (look.test.ts tries them on the examples and on good
// writing chosen to fool them), and none of it is kept.

import { wordCount, type Need, type Task } from './kit.ts'

export interface Look { id: string; /** What was seen, in a sentence or two. */ says: string; /** The words it's about, as written. */ quote?: string }

export const LONG_SENTENCE = 40
/** Sentences in a row that open with the same word before it's mentioned; words that open plenty of good sentences get one more. */
export const SAME_OPENING = 3
const COMMON_OPENINGS = new Set(['the', 'a', 'an', 'i', 'it', 'we', 'you', 'they', 'he', 'she'])

const SHORT_FORMS = /\b(?:mr|mrs|ms|dr|prof|st|jr|sr|vs|etc|approx|e\.g|i\.e|a\.m|p\.m|u\.s)\.$/i
const clip = (s: string, n = 90): string => { const x = s.replace(/\s+/g, ' ').trim(); return x.length <= n ? x : `${x.slice(0, x.lastIndexOf(' ', n)).replace(/[,;:]$/, '')}…` }
export const paragraphs = (text: string): string[] => text.split(/\n+/).map((x) => x.trim()).filter(Boolean)
const isListLine = (p: string) => /^(\d+[.)]|[-•*])\s/.test(p)

/** A paragraph's sentences. An end mark closes one with a space after it, but never after "Mr." or an initial, and what's said goes on past its quotation mark or its dots when a small letter follows. */
export function sentencesOf(para: string): string[] {
  const out: string[] = [], text = para.replace(/^(\d+[.)]|[-•*])\s+/, '')
  let from = 0
  for (const m of text.matchAll(/[.?!…]+["”’')\]]*(?=\s)/gu)) {
    const next = text.slice(m.index + m[0].length).trimStart()
    if (!/^["“‘'(]?[\p{Lu}\p{N}]/u.test(next) && (m[0].length > 1 || m[0] === '…' || !/^\p{Ll}/u.test(next))) continue
    const upTo = text.slice(from, m.index + m[0].length), dot = text.slice(from, m.index + 1)
    if (SHORT_FORMS.test(dot) || /(^|\s)\p{Lu}\.$/u.test(dot)) continue
    out.push(upTo.trim())
    from = m.index + m[0].length
  }
  const rest = text.slice(from).trim()
  if (rest) out.push(rest)
  return out
}

// ---------- a letter's parts ----------

const GREETING = /^(dear|hi|hello|hey|good (morning|afternoon|evening)|greetings|to whom)\b/i
/** "Nadia, Cole,": names alone on the first line. */
const NAMES_ONLY = /^\p{Lu}[\p{L}'’.-]*(?:[ ,]+(?:and )?\p{Lu}[\p{L}'’.-]*)*,$/u
export const hasGreeting = (text: string): boolean => { const first = paragraphs(text)[0] ?? ''; return GREETING.test(first) || NAMES_ONLY.test(first) || /^\p{Lu}[\p{L}'’.-]+(?: \p{Lu}[\p{L}'’.-]+){0,2}[,:] /u.test(first) }
/** A name to end on: a short last line without a sentence's end mark, or "Thanks, Sam" on one line. */
export const hasSignOff = (text: string): boolean => {
  const ps = paragraphs(text), last = ps.at(-1) ?? ''
  if (ps.length < 2) return false
  return (wordCount(last) <= 6 && /^[^.?!]*$/.test(last) && /\p{Lu}/u.test(last)) || /^\p{Lu}[\p{L}'’-]*\.?(?: \p{Lu}[\p{L}'’-]*\.?){0,2}$/u.test(last) || /\b(thanks|thank you|sincerely|best|regards|yours|cheers)[^.?!]{0,30},\s+\p{Lu}[\p{L}'’. -]+$/iu.test(last)
}
/** The lines of a letter that aren't sentences. */
function bodyOf(text: string, letter: boolean): string[] {
  const ps = paragraphs(text)
  if (!letter) return ps
  const start = ps.length > 1 && (GREETING.test(ps[0]) || NAMES_ONLY.test(ps[0])) && wordCount(ps[0]) <= 8 ? 1 : 0
  let end = ps.length
  while (end > start + 1 && wordCount(ps[end - 1]) <= 8 && !/[.?!]$/.test(ps[end - 1])) end--
  return ps.slice(start, end)
}

// ---------- things a message needs ----------

const MONTH = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?'
const FOUND: Readonly<Record<Need, RegExp>> = {
  ask: /\?|\bplease\b|\b(could|would|can|may|will) (you|i|we|somebody|someone)\b|\bi(?:['’]d| would) (?:like|love|appreciate)\b|\blet me know\b|\bi(?:['’]m| am) (?:asking|hoping|writing to ask)\b/i,
  when: new RegExp(`\\b(?:mon|tues|wednes|thurs|fri|satur|sun)days?\\b|\\b(?:today|tonight|tomorrow|noon|midnight)\\b|\\b(?:${MONTH})\\.? \\d{1,2}\\b|\\bthe \\d{1,2}(?:st|nd|rd|th)\\b|\\b\\d{1,2}(?::\\d\\d| ?[ap]\\.?m)\\b|\\b\\d{1,2}/\\d{1,2}\\b|\\b(?:at|by|until|before|after) (?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\\b|\\b(?:next|this) (?:week|weekend|month)\\b`, 'i'),
  number: /\d/,
  thanks: /\b(thanks|thank|grateful|appreciate)/i,
  sorry: /\b(sorry|apologi[sz]e|apology)\b/i,
}
export const hasNeed = (need: Need, text: string): boolean => FOUND[need].test(text)
const MISSING: Readonly<Record<Need, string>> = {
  ask: 'No question or request stood out. Worth a look, if the reader has something to do.',
  when: 'No day, date or time turned up. Worth a look, if the reader needs one.',
  number: 'There are no figures in it. The task gives you some that could help.',
  thanks: 'The word “thank” isn’t in it. That’s fine if you’ve said it another way.',
  sorry: 'The word “sorry” isn’t in it. That’s fine if you’ve said it another way.',
}

// ---------- the sentences ----------

/** Long phrases that nearly always have a shorter twin. */
const WORDY: readonly (readonly [RegExp, string])[] = [
  [/\b(?:due to|owing to|in view of|in light of|because of|despite|in spite of) the fact that\b/i, 'because” or “although'],
  [/\bin order to\b/i, 'to'], [/\bat (?:this|that) point in time\b/i, 'now” or “then'], [/\bat the present time\b/i, 'now'],
  [/\bin the event that\b/i, 'if'], [/\bfor the purpose of\b/i, 'for” or “to'], [/\buntil such time as\b/i, 'until'],
  [/\bthe reason (?:why )?(?:is|was) because\b/i, 'because'], [/\bin (?:my|our) (?:own )?personal opinion\b/i, 'I think'], [/\beach and every\b/i, 'every'],
  [/\bha(?:s|ve) the ability to\b/i, 'can'], [/\bmake use of\b/i, 'use'], [/\bis (?:currently )?in the process of\b/i, 'is'],
  [/\bit (?:is|should be) (?:important|worth) (?:to note|noting) that\b/i, ''], [/\bneedless to say\b/i, ''], [/\bfor all intents and purposes\b/i, ''],
  [/\ba (?:large|great|high) number of\b/i, 'many'], [/\bin close proximity to\b/i, 'near'],
]
/** Small words that are never doubled on purpose. "Had had," "that that" and "turned in in May" can all be right, so they're left alone. */
const DOUBLED = /(?<![\p{L}'’-])(the|a|an|and|of|to|for|with|at|by|from|as|are|be|or|but|if|this|we|my|your|our|their|they|not|have|will|would|can|i)\s+\1(?![\p{L}'’-])/iu

const opening = (s: string): string => (/^["“‘'(]*([\p{L}\p{N}][\p{L}\p{N}'’]*)/u.exec(s)?.[1] ?? '').toLowerCase()

function longest(body: readonly string[]): Look[] {
  const found = body.filter((p) => !isListLine(p)).flatMap(sentencesOf).map((s) => ({ s, n: wordCount(s) })).filter((x) => x.n > LONG_SENTENCE).sort((a, b) => b.n - a.n)
  return found.slice(0, 2).map(({ s, n }) => ({ id: 'long', says: `One sentence is ${n} words long. Read it aloud, and see whether it wants to be two.`, quote: clip(s) }))
}
function repeated(body: readonly string[]): Look[] {
  for (const p of body) {
    const ss = sentencesOf(p), opens = ss.map(opening)
    for (let i = 0, run = 1; i < ss.length; i++, run++) {
      if (i && opens[i] !== opens[i - 1]) run = 1
      const w = opens[i], limit = COMMON_OPENINGS.has(w) ? SAME_OPENING + 1 : SAME_OPENING
      if (!w || run !== limit) continue
      let all = run
      while (opens[i + all - run + 1] === w) all++
      const shown = /^["“‘'(]*([\p{L}\p{N}][\p{L}\p{N}'’]*)/u.exec(ss[i])![1]
      return [{ id: 'openings', says: `${all === 3 ? 'Three' : all === 4 ? 'Four' : all} sentences in a row start with “${shown}.” That can be a good effect. If it wasn’t on purpose, it’s worth a look.`, quote: clip(ss[i - run + 1]) }]
    }
  }
  return []
}
function wordy(body: readonly string[], text: string): Look[] {
  // What somebody says, in quotation marks, is theirs.
  const own = body.map((p) => p.replace(/“[^”]*”|"[^"]*"/g, ' ')).join('\n')
  return WORDY.flatMap(([re, short]): Look[] => {
    const m = re.exec(own)
    return m && text.includes(m[0]) ? [{ id: 'wordy', says: short ? `“${short[0].toUpperCase()}${short.slice(1)}” might do the same job as this.` : 'The sentence may not need this at all.', quote: m[0] }] : []
  }).slice(0, 3)
}
function doubled(text: string): Look[] {
  const m = DOUBLED.exec(text)
  return m ? [{ id: 'doubled', says: 'A word may be there twice.', quote: clip(text.slice(Math.max(0, text.lastIndexOf(' ', Math.max(0, m.index - 12))), m.index + m[0].length + 14), 60) }] : []
}
function unfinished(body: readonly string[]): Look[] {
  const p = body.find((x) => !isListLine(x) && wordCount(x) >= 7 && /[\p{L}\p{N}]["”’')]*$/u.test(x))
  return p ? [{ id: 'end', says: 'This one stops without a period or a question mark.', quote: `…${p.slice(p.indexOf(' ', Math.max(0, p.length - 45)) + 1)}` }] : []
}

// ---------- copying ----------

export const COPIED = 8
const plainWords = (s: string): string[] => s.toLowerCase().replace(/[’']/g, '').match(/[\p{L}\p{N}]+/gu) ?? []
/** The longest run of words taken from a text word for word, outside quotation marks, when it's eight or more. */
export function copiedRun(text: string, sources: readonly string[]): string | null {
  const from = ` ${sources.map((s) => plainWords(s).join(' ')).join(' | ')} `
  let best: string[] = []
  for (const piece of text.replace(/“[^”]*”|"[^"]*"/g, '\n').split('\n')) {
    const ws = plainWords(piece)
    for (let i = 0; i + Math.max(COPIED, best.length + 1) <= ws.length; i++) {
      let n = Math.max(COPIED, best.length + 1)
      while (i + n <= ws.length && from.includes(` ${ws.slice(i, i + n).join(' ')} `)) { best = ws.slice(i, i + n); n++ }
    }
  }
  return best.length ? best.join(' ') : null
}

// ---------- all of it ----------

/** How the length compares with what was asked, as a fact. */
export function lengthSays(t: Pick<Task, 'words'>, text: string): string {
  const n = wordCount(text), [lo, hi] = t.words, w = `${n.toLocaleString('en-US')} ${n === 1 ? 'word' : 'words'}`
  return n < lo ? `${w}. The task asks for ${lo} to ${hi}, so there’s room for more.` : n > hi ? `${w}. The task asks for ${lo} to ${hi}, so something could go.` : `${w}, inside the ${lo} to ${hi} the task asks for.`
}

/** Everything worth a look in a piece, in the order to read it. Empty when nothing stood out. */
export function lookOver(t: Pick<Task, 'letter' | 'needs' | 'sentences' | 'own' | 'sources'>, text: string): Look[] {
  const body = bodyOf(text, t.letter), out: Look[] = []
  if (t.letter && !hasGreeting(text)) out.push({ id: 'greeting', says: 'No greeting turned up on the first line, like “Dear” or “Hello.”' })
  if (t.letter && !hasSignOff(text)) out.push({ id: 'signoff', says: 'No name turned up at the end. A reader who doesn’t know you will look for one.' })
  for (const need of t.needs) if (!hasNeed(need, text)) out.push({ id: need, says: MISSING[need] })
  if (t.sentences) {
    const n = body.flatMap(sentencesOf).length, [lo, hi] = t.sentences
    if (n < lo || n > hi) out.push({ id: 'sentences', says: `This reads as ${n} ${n === 1 ? 'sentence' : 'sentences'}. The task asks for ${lo === hi ? (lo === 1 ? 'one' : lo) : `${lo} to ${hi}`}.` })
  }
  if (t.own) {
    const run = copiedRun(text, t.sources.flatMap((s) => s.paras))
    if (run) out.push({ id: 'copied', says: 'These words are in the same order as in the text. Try saying it your own way, or put quotation marks around it.', quote: clip(run) })
  }
  return [...out, ...longest(body), ...repeated(body), ...wordy(body, text), ...doubled(text), ...unfinished(body)]
}
