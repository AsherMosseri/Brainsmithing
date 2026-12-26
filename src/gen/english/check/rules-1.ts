// The independent check, for the rest of strands a to f and l: like rules.ts, it
// reads only the printed words.

import { clause, complete, words } from './joins.ts'
import type { Rule } from './rules.ts'
import { FINITE, LEADS, REL, SUB } from './words.ts'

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

const HELPS = set('is are was were has have had can could will would do does did may')
/** Verb forms that are nouns or participles in the sentences read here. */
const NOT_HERE = set('sound made weighed changes')
/** Whether a verb is left for the subject once the clauses inside it have taken theirs. */
function mainVerb(w: string[]): boolean {
  let inside = 0
  for (let i = 1; i < w.length; i++) {
    if (REL.has(w[i]) || SUB.has(w[i])) inside++
    else if (FINITE.has(w[i]) && !NOT_HERE.has(w[i])) { if (!inside) return true; inside--; while (HELPS.has(w[i]) && FINITE.has(w[i + 1])) i++ }
  }
  return false
}

const ONE_THING = set('bus lens moss circus compass canvas glass'), MANY_NOW = set('geese children teeth mice people oxen women deer scissors')
const GROUP = set('team audience jury committee flock')
const sings = (v: string): 1 | 2 => { const a = words(v)[0]; return /^(is|was|has|does)$/.test(a) ? 1 : /^(are|were|have|do)$/.test(a) ? 2 : /[^s]s$/.test(a) ? 1 : 2 }
const agrees = (n: 1 | 2, c: string) => (sings(c) === n ? [] : [n === 1 ? 'verb-plural' : 'verb-singular'])
/** The first noun of a phrase, before anything that hangs off it. */
const noun = (s: string): string => { const w = words(s), i = w.findIndex((x, k) => k > 0 && /^(of|in|on|with|that|who|next|without|nor|or)$/.test(x)); return (i < 0 ? w : w.slice(0, i)).at(-1)! }
const plural = (s: string) => (/s$/.test(s) && !/ss$/.test(s)) || MANY_NOW.has(s)
/** The two possessives, and their look-alikes. */
const owns = (n: 1 | 2, c: string) => (c === (n === 1 ? 'its' : 'their') ? [] : c === 'its' ? ['pronoun-one'] : c === 'their' ? ['pronoun-many'] : ['wrong-form'])

const DOES = set('I we they'), GETS = set('me us them'), SELF = set('myself ourselves themselves')
const pronoun = (want: 'does' | 'gets', c: string) => ((want === 'does' ? DOES : GETS).has(c) ? [] : SELF.has(c) ? ['case-self'] : DOES.has(c) ? ['case-subject'] : GETS.has(c) ? ['case-object'] : ['case-owner'])
const MIRROR: Record<string, string> = { I: 'myself', we: 'ourselves', robot: 'itself', glacier: 'itself', twins: 'themselves', actors: 'themselves', you: 'yourself', help: 'yourselves' }
const PLURALS = set('leaves loaves monkeys stories deer potatoes lenses boxes pianos roofs windows passersby runners-up sisters-in-law quizzes species journeys echoes aircraft beliefs halves attorneys')
/** What really happened, by the start of each story: the one sentence that says it. Written from the printed stories. */
const TRUE: readonly (readonly [string, string])[] = [
  ['The gate broke', 'broke the latch'], ['Dana won', 'You won'], ['The soup was', 'the soup was too salty'], ['The glass cracked', 'The glass cracked under'], ['Wen was late', 'Tara had to wait'], ['The robot fell', 'The robot fell'],
  ['The map was', 'the map was wrong'], ['The lamp is', 'The lamp on the table is'], ['The drum is', 'a new drum'], ['The boat sank', 'the dock and sank'], ['The reviewers were', 'The nervous reviewers'], ['The engine was', 'rebuilt the engine'],
  ['The letter is', 'A French letter'], ['The students had', 'The students had'], ['Marta owns', 'Marta’s telescope'], ['The bridge needs', 'which needs paint'], ['The foxes were', 'frightened foxes'], ['The violin is', 'The violin costs'],
  ['The old stove', 'the old stove still'], ['Nadia speaks', 'Nadia speaks'],
]

export const RULES_1: Readonly<Record<string, Rule>> = {
  'en.g.b01': (_b, c) => {
    const w = words(c)
    if (SUB.has(w[0])) return ['frag-leans']
    if (/^(hold|watch)$/.test(w[0])) return []
    if (w[0] === 'to' || /^(covered|painted|carved|tired|broken)$/.test(w[0])) return ['frag-phrase']
    return mainVerb(w) ? [] : /ing$/.test(w[0]) && w[0] !== 'nothing' ? ['frag-phrase'] : ['frag-verb']
  },
  'en.g.b04': (b, c) => {
    const w = words(c)
    if (w[0] === 'and') return ['still-inside']
    if (REL.has(w[0])) return ['joiner-left-over']
    if (/^(the|a|an) /i.test(b) && mainVerb(words(b))) return ['the subject has its verb already']
    return w[0] !== 'being' && w.some((x) => FINITE.has(x) || /ed$/.test(x)) ? [] : ['verb-left-out']
  },
  'en.g.b07': (_b, c) => {
    const w = words(c)
    if (SUB.has(w[0])) return /, (so|but) /.test(c) ? ['extra-joiner'] : /\. ./.test(c) ? ['cut-before'] : / ?, /.test(c) ? [] : ['no-comma']
    if (/ (so|but), /.test(c)) return ['late-comma']
    if (/, (therefore|however), /.test(c)) return ['adverb-splice']
    const [x, y] = c.split(/; |\. (?=.)/)
    if (y) return clause(x) && clause(y) ? [] : ['half-semi']
    return /, (so|but) /.test(c) ? [] : c.includes(', ') ? ['splice'] : ['fused']
  },
  'en.g.b11': (b, c, a) => {
    const [, last, mark, next] = /^(\S+?)(—and, |, |; |: |\. | |—)(\S+)$/.exec(c)!, left = b + last, right = next + a, two = clause(right)
    if (LEADS.has(last)) return { ' ': [], '—': ['dash-early'], ': ': ['bad-colon'], '; ': ['half-semi'] }[mark] ?? ['?']
    if (!complete(left) && !/^(Look|Mind) /.test(left)) return ['the first part isn’t complete']
    if (mark === '—') return []
    if (mark === '—and, ') return ['late-comma']
    return two ? { ', ': ['splice'], ' ': ['fused'] }[mark] ?? [] : { '; ': ['half-semi'], '. ': ['cut-after'], ' ': ['dash-run'] }[mark] ?? []
  },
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
  'en.g.d01': (b, c) => {
    const w = words(b), head = noun(b)
    return agrees(/ing$/.test(w[0]) || /^this /i.test(b) || ONE_THING.has(head) ? 1 : /^(both|several|these|two)$/.test(w[0]) || MANY_NOW.has(head) ? 2 : 1, c)
  },
  'en.g.d06': (b, c) => {
    if (/^“|^The (United Nations|Netherlands) /.test(b) || /\b(dollars|miles|minutes|weeks|degrees|pounds)\b/i.test(b)) return agrees(1, c)
    return agrees(GROUP.has(noun(b.replace(/^A /, 'the '))) || !plural(noun(b)) ? 1 : 2, c)
  },
  'en.g.d09': (b, c) => agrees(/^More than one|\bthe only one\b|^The (total )?number/.test(b) ? 1 : 2, c),
  'en.g.d11': (b, c) => owns(plural(noun(b.replace(/^Every summer /, '').replace(/ (changed|moved|painted|gave|lends|turned|carry|sold|mailed|gives|fined|forgives|shares|holds|corrected|tune|share|wore)\b.*/, '').replace(/,.*/, ''))) ? 2 : 1, c),
  'en.g.d12': (b, c) => {
    if (/^(everyone|somebody|anyone|nobody)\b/i.test(b)) return c === 'their' ? [] : c === 'its' ? ['pronoun-one'] : ['wrong-form']
    if (/^(each|every|one of|not one)\b/i.test(b)) return owns(1, c)
    if (/^(both|several|few)\b/i.test(b)) return owns(2, c)
    const near = / n?or (.*)$/.exec(b)?.[1]
    return owns(near ? (plural(words(near)[1]) ? 2 : 1) : / and /.test(b) ? 2 : 1, c)
  },
  'en.g.e02': (b, c, a) => {
    if (/\b(than|as) $/.test(b)) return pronoun(/^ (do|am|are|can|had|did)\b/.test(a) ? 'does' : 'gets', c)
    // After "it is": "who" and a verb want the subject form, and nothing here offers the other.
    const want = / who /.test(a) ? DOES : GETS
    return want.has(c) ? [] : SELF.has(c) ? ['case-self'] : DOES.has(c) || GETS.has(c) ? ['both forms are offered'] : ['case-owner']
  },
  'en.g.e05': (b, c, a) => {
    const last = b.split(', ').at(-1)!, w = last.split(' '), beside = /\b(and|or|for|between the two of) $/.test(b)
    const from = w.find((x) => x in MIRROR) ?? '', want = beside ? null : MIRROR[from] ?? MIRROR[w[0].toLowerCase()]
    if (want) return c === want ? [] : /^(my self|theirselves|\S+selfs|youself)$/.test(c) ? ['no-word'] : /sel(f|ves)$/.test(c) ? ['self-number'] : /^(mine|ours|its|yours)$/.test(c) ? ['case-owner'] : ['self-needed']
    return pronoun(/ and $/.test(b) && /^ (found|will|argued|wrote)\b/.test(a) ? 'does' : 'gets', c)
  },
  'en.g.e06': (b, c, a) => {
    const n = words(b).at(-1)!, next = words(a)[0], own = /^(the|we|readers|two)$/.test(next), person = /^(baker|diver|child|mason|people)$/.test(n), place = /^(room|hill|valley|shelf)$/.test(n), time = /^(day|hour|week)$/.test(n)
    // Its own subject and nothing missing: "learned", "bought" and "told" still want an object.
    const whole = own && !/^ (we learned|the twins bought|the old sailor told)/.test(a), want = whole ? (place ? 'where' : time ? 'when' : '?') : person ? 'who' : 'that'
    if (c === want) return []
    return [c === 'what' ? 'what-rel' : c === 'who' ? 'who-for-thing' : c === 'where' ? 'where-rel' : person ? 'which-for-who' : 'which-bare']
  },
  'en.g.e07': (_b, c, _a, _all, text) => {
    if (/\b(it|they|them|their|its)\b/i.test(c)) return ['ref-two']
    const hit = TRUE.filter(([x]) => text.startsWith(x))
    return hit.length !== 1 ? ['no single story'] : c.includes(hit[0][1]) ? [] : ['ref-wrong']
  },
  'en.g.e08': (_b, c) => (/^(this|that|it|which|all of|what|do\S*|a thing)\b/i.test(c) ? ['ref-vague'] : []),
  'en.g.e09': (b, c) => {
    const l = c.toLowerCase(), people = /\b(watched|caught|heard|found|spotted|filmed|saw|shows|drew) $/.test(b), owner = /^(their|our|my|your)$|’s$/.test(l), plain = /^(them|us|me|you)$|^the (crew|river)$/.test(l)
    if (people ? plain : owner) return []
    return [owner ? 'ing-owner' : plain ? 'ing-object' : l === 'there' ? 'wrong-form' : /^(i|we|they)$/.test(l) ? 'case-subject' : /’re$| is$/.test(l) ? 'ing-verb' : /^the /.test(l) ? 'no-owner' : 'own-alone']
  },
  'en.g.f01': (_b, c) => (PLURALS.has(c) ? [] : c.includes('’') ? ['false-owner'] : c === 'lens' ? ['one-only'] : ['plural-form']),
  'en.g.f05': (_b, c, a) => {
    const [x, y] = c.split(' and ')
    if (/^(my|your|mine|yours|I’s|you’s)$/.test(y)) return /’s$/.test(y) ? ['own-no-word'] : /^(mine|yours)$/.test(y) ? ['own-alone'] : /’s$/.test(x) ? [] : ['own-name']
    if (!/’s$/.test(y)) return [/’s$/.test(x) ? 'own-half' : 'no-owner']
    const things = words(a).slice(0, 2), apart = things.some((t) => /^(handwritings|shoes|soups|dogs|portraits|reports|fences|styles)$/.test(t))
    return /’s$/.test(x) === apart ? [] : [apart ? 'own-together' : 'own-apart']
  },
}
