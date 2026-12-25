// What every fact must be, written apart from the code that asks it: a short
// question with one right choice among clearly different ones of the same kind,
// nothing in the question that gives it away, and a sentence or two on why.
// Whether it's true is a matter of reading: data/trivia/sources.json says where
// each was read. Tests run this; the app doesn't ship it.

import type { Fact } from '../kit.ts'

export const ASK_MAX = 150, CHOICE_MAX = 60, WHY_MAX = 230
const GLYPHS = /^[A-Za-z0-9 $%.,:;?()’“”éèñçöü×°/+#&*@-]*$/
const BROKEN = /undefined|null|NaN|\|| {2}| [,.;:?]|,,|\.\.|^\s|\s$|[,;:]\.|[{}[\]]/
/** Left out of the bank on purpose, whatever's true of them. */
const LEFT_OUT = /\b(diet|dieting|calorie|calories|weight loss|obesity|healthy|healthier|vitamins?|cure[sd]?|disease|cancer|surgery|vomit|beer|wine|whiske?y|vodka|drunk|alcohol|casino|gambl\w*|poker|betting|lottery|guns?|rifles?|cannons?|pistols?|bombs?|swords?|weapons?|bullets?|church(es)?|mosques?|gods?|goddess(es)?|bible|priests?|pray(er)?|elections?|senators?|democrats?|republicans?|votes?|voted|soldiers?|army|wars?|killed|murder\w*|corpses?|bloody|toilets?|poop|simply|obviously|of course)\b/i
/** What stops being true: records, counts that change, and "now". */
const DATED = /\b(currently|nowadays|as of|so far this|this year|last year|recently|latest|world record|the most followed|richest|population of \d)\b/i
const BRITISH = /\b(colou?rful\b(?<!colorful)|colour\w*|favou?rite(?<!favorite)|centre|theatre|metres?|kilometres?|litres?|grey|travell(ed|er|ing)|organis\w*|realis\w*|whilst|amongst|towards|learnt|spelt)\b/i
const LOUD = /!|—|–|\b(amazing|incredible|unbelievable|mind-blowing|awesome|insane|epic)\b/i
const EMPTY = new Set('a an the of in on at to and or is it its it’s was were be by for with from as that this than they their them you your one two three about around once out up not no only what which how why when where who did does do can could would has have had some most more'.split(' '))

/** Questions with a word that only the right choice has too, read one by one. */
const NAMED = new Set(['tr.apron', 'tr.zero-even', 'tr.lesotho', 'tr.twinkle-abc', 'tr.sign-language', 'tr.moon-dark-side', 'tr.jingle-space'])
const words = (s: string) => (s.toLowerCase().match(/[a-z0-9’]+/g) ?? []).filter((w) => !EMPTY.has(w))
/** An amount, a time or a year, in figures or in words: “About 5%”, “A little over a year”, “Never”. */
const amount = (s: string) => /\d/.test(s) || /\b(an? (little|few|third|quarter|second|minute|hour|day|week|month|year|foot|million)|one|two|half|thousands?|millions?|many|much|none|never|nothing|same|midnight|noon|all)\b/i.test(s)

function text(s: string, what: string, max: number): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${what} ${m}: ${s}`)
  if (!GLYPHS.test(s)) say('has a character the fonts lack')
  if (BROKEN.test(s)) say('is malformed')
  if (s.length > max) say(`is ${s.length} characters`)
  for (const [re, why] of [[LEFT_OUT, 'is about something left out'], [DATED, 'dates'], [BRITISH, 'has a British spelling'], [LOUD, 'is loud']] as const) if (re.test(s)) say(`${why} ("${re.exec(s)![0]}")`)
  if ((s.match(/“/g) ?? []).length !== (s.match(/”/g) ?? []).length) say('has an odd quotation mark')
  return errs
}

export function verifyFact(f: Fact): string[] {
  const errs: string[] = [], say = (m: string) => errs.push(`${f.id}: ${m}`), all = [f.right, ...f.wrong]
  if (!/^tr\.[a-z0-9-]+$/.test(f.id)) say('an odd id')
  errs.push(...text(f.ask, `${f.id}: the question`, ASK_MAX), ...text(f.why, `${f.id}: the reason`, WHY_MAX), ...all.flatMap((c) => text(c, `${f.id}: a choice`, CHOICE_MAX)))
  if (!/\?$/.test(f.ask)) say('the question has no question mark')
  if (!/[.”]$/.test(f.why)) say('the reason has no end')
  if (f.why.split(/[.?]”?(?: |$)/).filter(Boolean).length > 3) say('the reason runs on')
  if (f.wrong.length < 1 || f.wrong.length > 3) say(`${all.length} choices`)
  if (new Set(all.map((c) => c.toLowerCase())).size !== all.length) say('two choices alike')
  // Told apart by looks: one choice with a period, a small letter, or a number among words.
  if (all.some((c) => /[.]$/.test(c))) say('a choice ends in a period')
  if (!all.every((c) => /^[A-Za-z]+(-[A-Za-z]+)+$/.test(c)) && new Set(all.map((c) => /^[A-Z0-9$“#&*@]/.test(c))).size > 1) say(`only some choices begin with a capital: ${all.join(' / ')}`)
  if (/\b(how (many|much|long|far|fast|tall|big|wide|old|often|high|deep|thick)|when)\b/i.test(f.ask) && f.wrong.every((c) => amount(c) !== amount(f.right))) say(`the only ${amount(f.right) ? '' : 'one that isn’t an '}amount: ${all.join(' / ')}`)
  if (f.wrong.length === 3 && f.right.length > 12 && f.right.length > 1.5 * Math.max(...f.wrong.map((w) => w.length))) say('the right choice stands out as the longest')
  // The question may name every choice, or none: never the right one alone, nor by a word only it has. The exceptions were read: the word gives nothing away there, or is the trick.
  const asked = new Set(words(f.ask)), only = words(f.right).filter((w) => w.length > 3 && !f.wrong.some((c) => words(c).includes(w)))
  const named = only.filter((w) => asked.has(w))
  if (named.length && !NAMED.has(f.id) && !f.wrong.some((c) => words(c).some((w) => w.length > 3 && asked.has(w)))) say(`the question says “${named[0]}”, and so does only the right choice`)
  return errs
}
