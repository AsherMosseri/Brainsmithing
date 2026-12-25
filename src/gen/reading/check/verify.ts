// What every passage and question must be, written apart from the code that
// reads and asks them: the length its name says, one right choice among four
// clearly different ones, a line in the passage that shows it, reasons that
// quote the passage exactly, and nothing left out on purpose. Whether it's true
// is a matter of reading: data/reading/sources.json says where each was read.
// Tests run this; the app doesn't ship it.

import type { Passage, Question } from '../kit.ts'

export const LENGTHS = { s: [60, 150], m: [300, 650], l: [850, 1400], x: [1600, 2300] } as const
export const ASKED = { s: [1, 2], m: [4, 5], l: [6, 7], x: [7, 8] } as const
export const CHOICE_MAX = 120, WHY_MAX = 230, ASK_MAX = 190

const GLYPHS = /^[A-Za-z0-9 $%.,:;?!()’‘“”éèêñçöüáíóúàâôîïëäß°×÷=+/#&*'-]*$/
const BROKEN = /undefined|null|NaN|\|| {2}| [,;:?!]| \.(?!\d)|,,|(?<!\.)\.\.(?!\.)|^\s|\s$|[,;:]\.|[{}[\]~]/
/** Left out of the bank on purpose, whatever's true of them. */
const LEFT_OUT = /\b(diet|diets|dieting|calories?|weight loss|obesity|skinny|vitamins?|disease[sd]?|cancer|surgery|vomit|beer|wines?|whiske?y|vodka|drunk|alcohol\w*|casinos?|gambl\w*|poker|betting|lotter(y|ies)|lottery|guns?|rifles?|cannons?|pistols?|bombs?|swords?|weapons?|bullets?|church(es)?|mosques?|temples?|gods?|goddess(es)?|bible|priests?|pray(er|ers|ing|ed)?|heaven|hell|elections?|senators?|democrats?|republicans?|murder\w*|corpses?|bloody|suicid\w*|simply|obviously|of course)\b/i
const BRITISH = /\b(colour\w*|flavour\w*|favour\w*|honour\w*|labour\w*|neighbour\w*|harbour\w*|centre[sd]?|theatres?|metres?|kilometres?|litres?|grey|travell(ed|er|ers|ing)|cancell(ed|ing)|organis\w*|realis\w*|recognis\w*|analyse[sd]?|whilst|amongst|towards|learnt|spelt|programme|ageing|judgement|plough\w*|catalogue|aluminium|storey|tyres?|kerb|maths)\b/i
/** What stops being true. */
const DATED = /\b(currently|nowadays|as of 20\d\d|so far this|this year|last year|recently)\b/i
const LOUD = /—|–|\b(amazing|incredible|unbelievable|mind-blowing|awesome|insane)\b/i

const bare = (s: string) => s.replace(/\*/g, '')
const tokens = (s: string) => bare(s).match(/[A-Za-z0-9][A-Za-z0-9’'.,:%-]*/g) ?? []
const texts = (p: Passage) => p.parts.flatMap((x) => (x.kind === 'text' ? [x.text] : []))
/** Every word of the passage, headings and tables too. */
const whole = (p: Passage) => [p.title, ...p.parts.map((x) => (x.kind === 'table' ? x.rows.map((r) => r.join(' ')).join(' ') : x.text))].join(' ')

function text(s: string, what: string, max = Infinity): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${what} ${m}: ${s.length > 160 ? `${s.slice(0, 160)}…` : s}`)
  if (!GLYPHS.test(s)) say(`has a character the fonts may lack (${[...s].find((c) => !GLYPHS.test(c))})`)
  if (BROKEN.test(s)) say(`is malformed (“${BROKEN.exec(s)![0]}”)`)
  if (s.length > max) say(`is ${s.length} characters`)
  for (const [re, why] of [[LEFT_OUT, 'is about something left out'], [BRITISH, 'has a British spelling'], [DATED, 'dates'], [LOUD, 'is loud']] as const) if (re.test(s)) say(`${why} (“${re.exec(s)![0]}”)`)
  if ((s.match(/“/g) ?? []).length < (s.match(/”/g) ?? []).length) say('has an odd quotation mark')
  if ((s.match(/\*/g) ?? []).length % 2) say('has an odd star')
  // An exclamation mark only where somebody says it.
  if (/!/.test(s.replace(/“[^”]*”?/g, ''))) say('exclaims')
  return errs
}

/** Quotations that are the reason's own words, or bring in something that isn't in the passage, read one by one. */
function quotes(s: string): string[] {
  return [...s.matchAll(/“([^”]+)”/g)].map((m) => m[1].replace(/[.,?]$/, ''))
}
const flat = (s: string) => bare(s).toLowerCase().replace(/[“”‘’]/g, '’').replace(/\s+/g, ' ')

export function verifyPassage(p: Passage): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${p.id}: ${m}`)
  if (!/^rg\.[smlx][123]\.[a-z0-9-]+$/.test(p.id) || !p.id.startsWith(`rg.${p.size}${p.band}.`)) say('an odd id')
  const n = texts(p).reduce((t, x) => t + tokens(x).length, 0) + p.parts.reduce((t, x) => t + (x.kind === 'table' ? x.rows.flat().join(' ').split(' ').length : 0), 0)
  const [lo, hi] = LENGTHS[p.size]
  if (n < lo || n > hi) say(`${n} words, not ${lo} to ${hi}`)
  const [few, many] = ASKED[p.size]
  if (p.questions.length < few || p.questions.length > many) say(`${p.questions.length} questions`)
  errs.push(...text(p.title, `${p.id}: the title`, 60))
  if (/[.]$/.test(p.title)) say('the title ends in a period')
  p.parts.forEach((x, i) => {
    if (x.kind === 'table') {
      if (x.rows.length < 3 || new Set(x.rows.map((r) => r.length)).size > 1 || x.rows.flat().some((c) => !c)) say('an uneven table')
      for (const c of x.rows.flat()) errs.push(...text(c, `${p.id}: a cell`, 40))
      if (!x.rows.slice(1).every((r) => /\d/.test(r.at(-1)!))) say('a table without figures')
    } else errs.push(...text(x.text, `${p.id}: ${x.kind === 'text' ? `paragraph ${x.n}` : 'a heading'}`))
    if (x.kind === 'text' && !/[.?!:”*)]$/.test(x.text) && !(p.form === 'letter' && x.text.length < 45)) say(`part ${i + 1} has no end: …${x.text.slice(-40)}`)
  })
  if ((p.form === 'pair') !== (p.parts.filter((x) => x.kind === 'head').length === 2)) say('a pair needs two headed texts, and nothing else has them')
  if ((p.form === 'data') !== p.parts.some((x) => x.kind === 'table')) say('a table, and not filed as data, or the reverse')
  if (p.form === 'pair' && !p.questions.some((q) => q.kind === 'compare')) say('two texts and no question that compares them')
  if (p.form === 'data' && !p.questions.some((q) => q.kind === 'data')) say('a table and no question about it')
  if (new Set(p.questions.map((q) => flat(q.ask))).size !== p.questions.length) say('a question asked twice')
  p.questions.forEach((q, i) => errs.push(...verifyQuestion(p, q).map((e) => `${p.id}#${i} (${q.kind}): ${e}`)))
  return errs
}

function verifyQuestion(p: Passage, q: Question): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(m), all = [q.right, ...q.wrong.map((w) => w.text)], read = flat(whole(p))
  errs.push(...text(q.ask, 'the question', ASK_MAX), ...text(q.why, 'the reason', WHY_MAX), ...text(q.evidence, 'the line'))
  for (const c of all) errs.push(...text(c, 'a choice', q.kind === 'evidence' ? 260 : CHOICE_MAX))
  for (const w of q.wrong) { errs.push(...text(w.why, 'what’s wrong', WHY_MAX)); if (!/[.”?]$/.test(w.why)) say(`a reason has no end: ${w.why}`) }
  if (!/[.”?]$/.test(q.why)) say('the reason has no end')
  // A question, or the start of a sentence that each choice finishes.
  if (!/\?”?$/.test(q.ask) && /[.!,:;]$/.test(q.ask)) say(`asks nothing: ${q.ask}`)
  if (q.wrong.length !== 3) say(`${all.length} choices`)
  if (new Set(all.map((c) => flat(c).replace(/[^a-z0-9 ]/g, ''))).size !== all.length) say('two choices alike')
  // The line that shows the answer is really there, in one paragraph, once.
  const found = texts(p).filter((t) => t.includes(q.evidence)).length
  if (found !== 1) say(`the line is in ${found} paragraphs: ${q.evidence}`)
  if (q.evidence.split(' ').length < 3) say(`too short a line: ${q.evidence}`)
  if (q.kind === 'word') {
    if (!q.word) say('no word to mark')
    else if (!texts(p).some((t) => t.toLowerCase().includes(q.word!.toLowerCase()))) say(`“${q.word}” isn’t in the passage`)
  } else if (q.word) say('a word marked for no reason')
  if (q.kind === 'evidence') for (const c of all) if (!texts(p).some((t) => t.includes(c))) say(`a choice isn’t a line of the passage: ${c}`)
  if (q.kind === 'evidence' && !q.right.includes(q.evidence) && !q.evidence.includes(q.right)) say('the line and the right choice differ')
  // Whatever the question or a reason puts in quotation marks is in the passage, word for word.
  for (const s of [q.ask, q.why, ...q.wrong.map((w) => w.why)]) for (const x of quotes(s)) for (const bit of x.split(/\.\.\. ?/)) if (!read.includes(flat(bit).trim()) && !OWN_WORDS.has(x)) say(`quotes what isn’t there: “${x}”`)
  // Told apart by looks: one much longer, or the only one with a capital, a period or a figure.
  if (q.kind !== 'evidence') {
    const long = Math.max(...q.wrong.map((w) => w.text.length)), short = Math.min(...q.wrong.map((w) => w.text.length))
    if (q.right.length > 30 && q.right.length > 1.35 * long) say(`the right choice stands out as the longest (${q.right.length} to ${long})`)
    if (q.right.length > 20 && q.right.length * 1.5 < short) say('the right choice stands out as the shortest')
    for (const [re, what] of [[/^[A-Z0-9“.]/, 'begin with a capital'], [/[.]$/, 'end with a period']] as const) if (new Set(all.map((c) => re.test(c))).size > 1) say(`only some choices ${what}`)
    const opens = (c: string) => c.split(' ')[0].toLowerCase()
    if (/^(to|by|as|because)$/.test(opens(q.right)) !== q.wrong.every((w) => /^(to|by|as|because)$/.test(opens(w.text)))) say('the choices aren’t of one shape')
  }
  return errs
}
/** Quotation marks around words that aren’t the passage’s: a word’s other uses, and what a question supposes. Each was read. */
const OWN_WORDS: ReadonlySet<string> = new Set([])
