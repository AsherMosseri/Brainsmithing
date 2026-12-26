// The independent check, for the rest of strands a to f and l: like rules.ts, it
// reads only the printed words.

import { clause, words } from './joins.ts'
import type { Rule } from './rules.ts'

const marks = (s: string) => s.replace(/[^,;:]/g, '')
const set = (s: string) => new Set(s.trim().split(/\s+/))
const MONTH = /^(January|February|March|April|May|June|July|August|September|October|November|December)\b/
/** Second describing words that name a kind, a material or a color, so they belong to the noun; and numbers, which stack in front of anything. */
const KIND = set('flour brown school delivery wool french iron grandfather green railroad'), NUMBER = set('two three')
/** Where a run of words like "ten miles long" ends when no noun follows. */
const TAIL = set('long old hand high day date')
const SMALL = set('a an the as in to with of for since at after even or not whatever until however your its i when despite you my'), NEG = set('not never hardly rarely seldom nobody no')
const FORMS: readonly [RegExp, string][] = [
  [/\b(chapter|poem|song|story|article|episode called|essay|called) (The Locked Gate|Nine Crows|Paper Boats|The Last Bus|Why Bridges Hum|The Wrong Key|On Losing Umbrellas|Kites)\b/, 'Quotation marks'],
  [/^The last chapter, /, 'Quotation marks'],
  [/\b(novel|film|magazine|play|album|podcast|newspaper|opera|painted) (The Clay Harbor|Night Ferry|Deep Water|The Lost Umbrella|Blue Hour|Small Hours|The Valley Record|The Glass Well|The Starry Night)\b/, 'Italics'],
  [/\b(Eiffel Tower|Harbor Lights Festival|Declaration of Independence|Magna Carta|Industrial Revolution|Brooklyn Bridge)\b/, 'Neither, just capitals'],
]
const CONTRACTED = set('won’t couldn’t don’t they’ll o’clock let’s isn’t you’ve doesn’t shouldn’t weren’t they’d hasn’t who’d wouldn’t can’t we’d there’s didn’t aren’t')

export const RULES_1: Readonly<Record<string, Rule>> = {
  'en.g.c06': (_b, c) => {
    const m = marks(c)
    if (words(c).length === 2) return m === '' ? [] : m === ',' ? ['object-comma'] : ['object-mark']
    return m === ',,' ? [] : m === ',' ? ['one-comma'] : m === ';,' ? ['half-semi'] : ['no marks']
  },
  'en.g.c09': (b, c) => {
    const opened = b.includes('(') ? ')' : (b.match(/—/g) ?? []).length % 2 ? '—' : b.includes(',') ? ',' : '?', closed = /[),—]/.exec(c)?.[0]
    return closed === opened ? [] : closed ? ['mark-mismatch'] : ['mark-open']
  },
  'en.g.c10': (b, c, a) => {
    const s = b + c + a, inner = /\(([^)]*)/.exec(s)?.[1] ?? '', out: string[] = []
    if (!s.includes(')')) return ['paren-open']
    if (/, \(/.test(s)) out.push('paren-comma')
    if (/^[A-Z]/.test(inner) && words(inner).length > 1) {
      if (!/[.?] \(/.test(s)) out.push('paren-run')
      if (/\)\.$/.test(s)) out.push('paren-out')
    } else if (/\.\)$/.test(s)) out.push('paren-in')
    if (a && !s.includes('), ')) out.push('no-comma')
    return out
  },
  'en.g.c11': (_b, c) => {
    const dashes = (c.match(/—/g) ?? []).length, inner = c.replace(/^[^,—]+(, |—)/, '').replace(/(, |—)\S+$/, '')
    if (dashes === 2) return []
    if (dashes === 1) return / /.test(c.slice(c.indexOf('—'))) && /, \S+$/.test(c) ? ['mark-mismatch'] : ['mark-open']
    return inner.includes(',') ? ['dash-blur'] : clause(inner) ? ['dash-whole'] : ['commas would do']
  },
  'en.g.c13': (_b, c) => {
    const [a, b] = words(c), stack = NUMBER.has(a) || KIND.has(b), out: string[] = []
    if (c.split(' ')[1].endsWith(',')) out.push('adj-last')
    if (/^\S+,/.test(c) === stack) out.push(stack ? 'adj-stack' : 'adj-open')
    return out
  },
  'en.g.c14': (_b, c) => {
    if (c.endsWith('?')) return /, \S+ \S+\?$/.test(c) ? [] : /;/.test(c) ? ['half-semi'] : /\. /.test(c) ? ['tag-cut'] : ['tag-bare']
    const m = marks(c)
    if (MONTH.test(c) && /^\S+ \d{4}\b|^\S+, \d{4}\b/.test(c)) return m === '' ? [] : /^\S+,/.test(c) ? ['month-year'] : ['extra-comma']
    return m === ',,' ? [] : m === ',' ? ['one-comma'] : ['add-on']
  },
  'en.g.c15': (b, c) => {
    // Only one of them: a name, "only", "left" or "largest".
    const single = b === '' || /\b(only|left|largest) $/.test(b), m = marks(c)
    if (single) return m === ',,' ? [] : m === ',' ? ['one-comma'] : ['extra-open']
    return m === '' ? [] : /^\S+,/.test(c) ? ['extra-fenced'] : ['subject-comma']
  },
  'en.g.c17': (_b, c, _a, _all, text) => {
    const want = FORMS.find(([re]) => re.test(text.replace(/ is called /, ' called ')))?.[1]
    if (c === want) return []
    if (c === 'Both') return ['title-both']
    if (want === 'Neither, just capitals') return ['title-name']
    return [c === 'Italics' ? 'title-whole' : c === 'Quotation marks' ? 'title-part' : 'title-plain']
  },
  'en.g.c18': (_b, c, _a, _all, text) => {
    const said = /“(.*)”/.exec(text)![1], got = c.slice(1, -1)
    if (!got.includes('…')) return said.includes(got) ? ['nothing cut'] : ['cut-hidden']
    const bits = got.split('…').map((x) => x.trim()).filter(Boolean)
    let from = 0
    for (const x of bits) { const i = said.indexOf(x, from); if (i < 0) return ['not the writer’s words']; from = i + x.length }
    const negative = words(said).find((x) => NEG.has(x))!
    if (!words(got).includes(negative)) return ['cut-sense']
    return SMALL.has(words(bits[0]).at(-1)!) && words(bits[0]).at(-1) !== negative ? ['cut-broken'] : bits[0].endsWith('not') && bits[0].includes(',') ? ['cut-broken'] : []
  },
  'en.g.c19': (_b, c) => {
    const w = c.split(/[ -]/), ties = c.replace(/[^ -]/g, ''), last = ties.at(-1) === '-', rest = ties.slice(0, -1), any = ties.includes('-')
    if (TAIL.has(w.at(-1)!)) return any ? ['hyphen-loose'] : []
    if (/ly$/.test(w[0])) return ties.startsWith('-') ? ['hyphen-ly'] : last ? ['hyphen-noun'] : []
    return last ? ['hyphen-noun'] : !any ? ['hyphen-missing'] : rest.includes(' ') ? ['hyphen-part'] : []
  },
  'en.g.c21': (b, c, a) => {
    // "Let us" opens a sentence and the verb "let" doesn't, here.
    if (/^let/i.test(c) && b) return c === 'lets' && /^ (you|the) /.test(a) ? [] : c.includes('’') ? ['apos-false'] : ['verb-plural']
    return CONTRACTED.has(c.toLowerCase()) ? [] : [c.includes('’') ? 'apos-place' : 'apos-none']
  },
}
