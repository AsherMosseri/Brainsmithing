// What every writing task must be, checked by code written apart from the
// app's: all its parts there, lengths as filed, both examples inside the range
// asked for and doing what their own task's questions ask, wherever code can
// tell, notes that point to words really in the example, and nothing left out
// on purpose. Whether it's worth writing, and written well, is a matter of
// reading: scripts/writing-packets.ts. Tests run this; the app doesn't ship it.

import type { Example, Task } from '../kit.ts'

/** The words each length can ask for. */
export const LENGTHS = { 1: [7, 55], 2: [38, 110], 3: [80, 160], 4: [130, 225], 5: [200, 300] } as const

const GLYPHS = /^[A-Za-z0-9 $%.,:;?!()’‘“”/&#*'-]*$/
const BROKEN = /undefined|null|NaN|\|| {2}| [,;:?!]| \.(?!\d)|,,|\.\.|^\s|\s$|[,;:]\.|[{}[\]~^<>=+]|["`]/
const LEFT_OUT = /\b(diet\w*|calories?|weight loss|obes\w+|skinny|vitamins?|disease[sd]?|cancer|surgery|hospitals?|fever|vomit|beer|wines?|whiske?y|vodka|drunk|alcohol\w*|casinos?|gambl\w*|poker|betting|guns?|rifles?|pistols?|bombs?|swords?|weapons?|bullets?|church(es)?|mosques?|temples?|gods?|bible|priests?|pray(er|ers|ing|ed)?|heaven|hell|elections?|president|senators?|democrats?|republicans?|murder\w*|corpses?|bloody|suicid\w*|girlfriends?|boyfriends?|dating|kiss\w*|crush(es)?|depress\w*|anxi\w*|therap\w*)\b/i
const BRITISH = /\b(colour\w*|flavour\w*|favour\w*|honour\w*|labour\w*|neighbour\w*|harbour\w*|centre[sd]?|theatres?|metres?|kilometres?|litres?|grey|travell(ed|er|ers|ing)|cancell(ed|ing)|organis\w*|realis\w*|recognis\w*|apologis\w*|analyse[sd]?|whilst|amongst|learnt|spelt|programme|ageing|judgement|plough\w*|catalogue|aluminium|storey|tyres?|kerb|maths|practis\w+|cheque|jewellery|pyjamas|mum)\b/i
/** An address, a link or a phone number: a made-up message has none. */
const CONTACT = /@|https?:|www\.|\.(com|org|net|edu)\b|\b\d{3}[-. ]\d{4}\b/i
/** What gives a machine away, and what the app doesn't say. */
const STALE = /—|–|\b(delve|tapestry|testament to|vibrant|bustling|nestled|embark|journey|unlock|elevate|seamless\w*|furthermore|moreover|in today’s world|game.changer|passionate|navigat\w+|foster\w*|resonat\w+|simply|obviously|of course|streaks?|level up)\b|\bnot just\b[^.?!]*\b(but|it’s)\b/i

const words = (s: string): string[] => s.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w) && !/^\d+\.$/.test(w))
const count = (ps: readonly string[]) => ps.reduce((n, p) => n + words(p).length, 0)
const whole = (x: Example) => x.paras.join('\n')
/** Sentence ends: a mark, any closing quotation mark, then a space and a capital, or the end. Good enough for the examples, which this file's author has read. */
const ends = (p: string) => (p.replace(/\b(Mr|Mrs|Ms|Dr)\./g, '$1').match(/[.?!][”)]?(?=\s+[“(]?[A-Z0-9]|$)/g) ?? []).length

function text(s: string, what: string, o: { max?: number; said?: boolean; rough?: boolean } = {}): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${what} ${m}: ${s.length > 140 ? `${s.slice(0, 140)}…` : s}`)
  if (!s) return [`${what} is missing`]
  if (!GLYPHS.test(s)) say(`has a character that’s out of place (${[...s].find((c) => !GLYPHS.test(c))})`)
  if (BROKEN.test(s)) say(`is malformed (“${BROKEN.exec(s)![0]}”)`)
  if (o.max && s.length > o.max) say(`is ${s.length} characters`)
  if ((s.match(/“/g) ?? []).length !== (s.match(/”/g) ?? []).length) say('has an odd quotation mark')
  for (const [re, why] of [[LEFT_OUT, 'is about something left out'], [BRITISH, 'has a British spelling'], [CONTACT, 'has an address or a number to call']] as const) if (re.test(s)) say(`${why} (“${re.exec(s)![0]}”)`)
  if (!o.rough) {
    if (STALE.test(s)) say(`sounds canned (“${STALE.exec(s)![0]}”)`)
    if (/!/.test(s.replace(/“[^”]*”/g, ''))) say('exclaims')
  }
  return errs
}

const DAY = /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d|\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|\btoday\b|\btomorrow\b|\btonight\b|\bthe \d+th\b|\b\d{1,2}:\d\d\b/
const NEEDED = {
  ask: (s: string) => s.includes('?') || /\bplease\b/i.test(s) || /I’d like|vote yes|asking (you|for)/.test(s),
  when: (s: string) => DAY.test(s), number: (s: string) => /\$?\d/.test(s), thanks: (s: string) => /\b[Tt]hank/.test(s), sorry: (s: string) => /\b[Ss]orry\b/.test(s),
} as const

/** A task's own questions that code can answer, and what each example has to show. Every one is asked by at least one task (writing.test.ts). */
export const ANSWERABLE: readonly { ask: RegExp; test: (x: Example, m: RegExpExecArray) => boolean }[] = [
  { ask: /^Is it one sentence\?$/, test: (x) => x.paras.length === 1 && ends(x.paras[0]) === 1 },
  { ask: /^Is it one or two sentences\?$/, test: (x) => ends(x.paras.join(' ')) <= 2 },
  { ask: /between three and six sentences/, test: (x) => { const n = ends(x.paras.join(' ')); return n >= 3 && n <= 6 } },
  { ask: /(?:(\d+) words or fewer|under (\d+) words)/, test: (x, m) => count(x.paras) <= Number(m[1] ?? m[2]) },
  { ask: /a greeting, and your name at the end/, test: (x) => words(x.paras[0]).length <= 6 && x.paras[0].endsWith(',') && /^[A-Z]/.test(x.paras.at(-1)!) && !/[.?!]$/.test(x.paras.at(-1)!) && words(x.paras.at(-1)!).length <= 5 },
  { ask: /number 19 still there/, test: (x) => /\b19 students\b/.test(whole(x)) },
  { ask: /“sorry” in it once or twice/, test: (x) => { const n = (whole(x).match(/\bsorry\b/gi) ?? []).length; return n === 1 || n === 2 } },
  { ask: /start with “It”/, test: (x) => { const all = x.paras.join(' ').split(/(?<=[.?!])\s/); return all.filter((s) => /^It\b/.test(s)).length * 2 < all.length } },
  { ask: /day still there/, test: (x) => /Friday/.test(whole(x)) },
  { ask: /day, the start and the end all there/, test: (x) => /Saturday/.test(whole(x)) && /2:00/.test(whole(x)) && /5:00/.test(whole(x)) },
  { ask: /order number and the date/, test: (x) => /20418/.test(whole(x)) && /March 3\b/.test(whole(x)) },
  { ask: /take out “I believe”/, test: (x) => !/I believe|in my opinion/i.test(whole(x)) },
  { ask: /use the 82 percent/, test: (x) => /82 percent/.test(whole(x)) && !/78/.test(whole(x)) },
  { ask: /where the 240 percent comes from/, test: (x) => /240 percent/.test(whole(x)) && /commissioner/.test(whole(x)) },
  { ask: /a number from the notes/, test: (x) => /75 percent|25 times/.test(whole(x)) },
  { ask: /leave the numbers out/, test: (x) => !/\d/.test(whole(x)) },
  { ask: /keep only one or two numbers/, test: (x) => (whole(x).replace(/\b19\d\d\b|1950s/g, '').match(/\$?\d+/g) ?? []).length <= 2 },
  { ask: /request and the price in the first paragraph/, test: (x) => /\$120/.test(x.paras[1]) },
  { ask: /Is the price there/, test: (x) => /\$90/.test(whole(x)) },
  { ask: /what to vote for, and what it costs/, test: (x) => /\$900/.test(whole(x)) },
  { ask: /cut the parking lot/, test: (x) => !/parking/.test(whole(x)) },
  { ask: /Is the cost there, next to something/, test: (x) => /\$6,000/.test(whole(x)) },
  { ask: /place and the time\?$/, test: (x) => /side entrance/.test(whole(x)) && /4:45/.test(whole(x)) },
  { ask: /leave out who had the nozzle/, test: (x) => !/Theo|Priya/.test(whole(x)) },
  { ask: /Does the first sentence say you’ll be late/, test: (x) => /late|won’t get/.test(x.paras[0].split(/[.?!] /)[0]) && /tomorrow/.test(x.paras[0].split(/[.?!] /)[0]) },
  { ask: /exact day you’ll turn it in/, test: (x) => /Saturday|Friday/.test(whole(x)) },
  { ask: /say sorry once at most/, test: (x) => (whole(x).match(/\bsorry\b/gi) ?? []).length <= 1 },
  { ask: /leave the office out/, test: (x) => !/office/.test(whole(x)) },
  { ask: /Does somebody speak\?/, test: (x) => /“/.test(whole(x)) },
  { ask: /number for time and one for money/, test: (x) => /\$|dollar/.test(whole(x)) && /hour|Saturdays|minutes/.test(whole(x)) },
  { ask: /exact wording of the sign there, in quotation marks/, test: (x) => /“S(ECOND WIND|econd Wind)/.test(whole(x)) },
  { ask: /size in feet or inches/, test: (x) => /\b(feet|inches)\b/.test(whole(x)) },
  { ask: /keep the music stand/, test: (x) => /music stand/.test(whole(x)) },
  { ask: /fewer than three words like/, test: (x) => (whole(x).match(/\b(amazing|kind|great|wonderful|helpful)\b/gi) ?? []).length < 3 },
  { ask: /keep its name and its use out/, test: (x) => !new RegExp(x.way.replace(/^An? /, ''), 'i').test(whole(x)) },
]

/** The longest run of words two texts share. */
export function shared(a: string, b: string): number {
  const ws = (s: string) => words(s.toLowerCase().replace(/[^a-z0-9\s]/g, ''))
  const x = ws(a), y = ws(b)
  let best = 0, row = new Array<number>(y.length + 1).fill(0)
  for (const w of x) {
    const next = new Array<number>(y.length + 1).fill(0)
    y.forEach((v, j) => { if (v === w) best = Math.max(best, next[j + 1] = row[j] + 1) })
    row = next
  }
  return best
}

export function verifyTask(t: Task): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${t.id}: ${m}`), add = (xs: string[]) => errs.push(...xs.map((e) => `${t.id}: ${e}`))
  if (!/^wr\.[1-5]\.[a-z]+\.[a-z0-9-]+$/.test(t.id)) say('an odd id')
  const [lo, hi] = t.words, [least, most] = LENGTHS[t.size]
  if (lo < least || hi > most || hi < lo * 1.35) say(`asks for ${lo} to ${hi} words, not within ${least} to ${most}`)
  add(text(t.title, 'the title', { max: 46 }))
  if (/\.$/.test(t.title)) say('the title ends in a period')
  add(text(t.to, 'who it’s for', { max: 130 }))
  if (!/\.”?$/.test(t.to)) say('who it’s for has no end')
  if (!t.ask.length || t.ask.length > 3) say(`${t.ask.length} paragraphs of instructions`)
  for (const p of t.ask) { add(text(p, 'the task', { max: 330 })); if (!/[.?]”?$/.test(p)) say(`the task has no end: ${p}`) }
  for (const s of t.sources) {
    add(text(s.title, 'a source’s title', { max: 46 }))
    if (!s.paras.length) say('an empty source')
    for (const p of s.paras) { add(text(p, 'a source', { rough: true })); if (s.kind !== 'draft' && !/[.?!”]$/.test(p) && !/ shop$/.test(p)) say(`a source has no end: ${p.slice(-40)}`) }
  }
  if (t.include.length < 2 || t.include.length > 5) say(`${t.include.length} things to include`)
  for (const x of t.include) { add(text(x, 'a thing to include', { max: 110 })); if (/\.$/.test(x)) say(`a thing to include ends in a period: ${x}`) }
  add(text(t.teach.idea, 'the idea', { max: 260 }))
  add(text(t.teach.before, 'the before', { max: 170, rough: true })); add(text(t.teach.after, 'the after', { max: 170 }))
  if (t.teach.before === t.teach.after) say('before and after are the same')
  if (t.checks.length < 4 || t.checks.length > 6) say(`${t.checks.length} questions`)
  for (const q of t.checks) { add(text(q, 'a question', { max: 130 })); if (!/\?/.test(q) || !/[.?]$/.test(q)) say(`not a question: ${q}`) }
  if (new Set(t.checks).size !== t.checks.length) say('a question twice')
  if (t.letter && !t.real) say('a letter that isn’t marked as a real message')
  if ((t.sentences?.[1] === 1) !== t.checks.includes('Is it one sentence?')) say('one sentence asked for, and not in the questions, or the reverse')
  if (t.letter && t.size > 1 && !t.checks.some((q) => q.includes('a greeting'))) say('a letter with no question about its greeting')
  if (t.own && !t.checks.some((q) => /own words/.test(q))) say('a summary with no question about its words')

  if (t.examples.length !== 2) say(`${t.examples.length} examples`)
  t.examples.forEach((x, i) => {
    const at = `example ${i + 1}`, n = count(x.paras), all = whole(x), note = (m: string) => say(`${at}: ${m}`)
    if (n < lo || n > hi) note(`${n} words, not ${lo} to ${hi}`)
    add(text(x.way, `${at}’s heading`, { max: 50 }))
    for (const p of x.paras) add(text(p, at))
    if (x.notes.length < 2 || x.notes.length > 3) note(`${x.notes.length} notes`)
    let from = -1
    for (const { line, why } of x.notes) {
      const found = x.paras.filter((p) => p.includes(line)).length
      if (line === '7.' ? !x.paras.some((p) => p.startsWith('7. ')) : found !== 1) note(`a note points to words in ${found} paragraphs: ${line}`)
      add(text(why, `${at}’s note`, { max: 150 }))
      if (!/[.?]”?$/.test(why)) note(`a note has no end: ${why}`)
      if (line.length < 60 || !all.includes(line)) from = Math.max(from, all.indexOf(line))
    }
    for (const need of t.needs) if (!NEEDED[need](all)) note(`shows no “${need}”`)
    if (t.sentences) { const k = x.paras.reduce((a, p) => a + ends(p), 0); if (k < t.sentences[0] || k > t.sentences[1]) note(`${k} sentences`) }
    if (t.own && shared(all, t.sources.flatMap((s) => s.paras).join(' ')) >= 7) note('copies its source')
    for (const q of t.checks) for (const { ask, test } of ANSWERABLE) { const m = ask.exec(q); if (m && !test(x, m)) note(`doesn’t pass “${q}”`) }
  })
  if (t.examples.length === 2) {
    const [a, b] = t.examples.map(whole)
    if (shared(a, b) >= 9) say(`the examples share ${shared(a, b)} words in a row`)
    // The first words after a greeting.
    const opens = t.examples.map((x) => words((t.letter ? x.paras[1] : x.paras[0]).toLowerCase()).slice(0, 2).join(' '))
    if (opens[0] === opens[1]) say(`both examples open with “${opens[0]}”`)
  }
  return errs
}
