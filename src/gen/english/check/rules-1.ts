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
const SMALL = set('a an the as in to with of for since at after even if forty or not whatever until however your its i when despite you my'), NEG = set('not never hardly rarely seldom nobody no')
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
const agrees = (n: 1 | 2, c: string) => [...(sings(c) === n ? [] : [n === 1 ? 'verb-plural' : 'verb-singular']), ...(/^ha(s|ve) \S+ing\b/.test(c) ? ['verb-helper'] : [])]
/** The first noun of a phrase, before anything that hangs off it. */
const noun = (s: string): string => { const w = words(s), i = w.findIndex((x, k) => k > 0 && /^(of|in|on|with|that|who|next|without|nor|or)$/.test(x)); return (i < 0 ? w : w.slice(0, i)).at(-1)! }
const plural = (s: string) => (/s$/.test(s) && !/ss$/.test(s)) || MANY_NOW.has(s)
/** The two possessives, and their look-alikes. */
const owns = (n: 1 | 2, c: string) => (c === (n === 1 ? 'its' : 'their') ? [] : c === 'its' ? ['pronoun-one'] : c === 'their' ? ['pronoun-many'] : ['wrong-form'])

const DOES = set('I we they'), GETS = set('me us them'), SELF = set('myself ourselves themselves')
const pronoun = (want: 'does' | 'gets', c: string) => ((want === 'does' ? DOES : GETS).has(c) ? [] : SELF.has(c) ? ['case-self'] : DOES.has(c) ? ['case-subject'] : GETS.has(c) ? ['case-object'] : ['case-owner'])
const MIRROR: Record<string, string> = { I: 'myself', we: 'ourselves', robot: 'itself', glacier: 'itself', twins: 'themselves', actors: 'themselves', you: 'yourself', help: 'yourselves' }
const PLURALS = set('leaves loaves monkeys stories deer potatoes lenses boxes pianos roofs windows passersby hangers-on sisters-in-law quizzes species journeys echoes aircraft beliefs halves attorneys')
/** What really happened, by the start of each story: the one sentence that says it. Written from the printed stories. */
const TRUE: readonly (readonly [string, string])[] = [
  ['The gate broke', 'and the gate broke'], ['Dana won', 'You won'], ['The soup was', 'the soup was too salty'], ['The glass cracked', 'The glass cracked under'], ['Wen was late', 'Tara had to wait'], ['The robot fell', 'The robot fell'],
  ['The map was', 'the map was wrong'], ['The lamp is', 'The lamp on the table is'], ['The drum is', 'a new drum'], ['The boat sank', 'the dock and sank'], ['The reviewers were', 'The nervous reviewers'], ['The engine was', 'rebuilt the engine'],
  ['The letter is', 'was written in French'], ['The students had', 'The students had'], ['Marta owns', 'Marta’s telescope'], ['The bridge needs', 'which needs paint'], ['The foxes were', 'frightened foxes'], ['The violin is', 'The violin costs'],
  ['The old stove', 'the old stove still'], ['Nadia speaks', 'Nadia speaks'],
]

/** Things that give hints, and people who catch them, by the word before the blank. */
const HINTERS = set('footprints note silence it beak grin title pause scraps sign map only this can careful wobble ad smile contract may speaker'), CATCHERS = set('we reader guest readers room detectives you geologists listeners family astronomers buyers builders critics i')
const SHIFTING = set('biweekly disinterested nonplussed momentarily decimated perused “inflammable” literally sanctioned ironic enormity fulsome presently bemused penultimate moot scan'), SHIFTS = ['next Friday', 'begs the question', 'is comprised of', 'data was']
const PLAIN_WORDS: readonly (readonly [string, string])[] = [
  ['26 times a year', 'every two weeks'], ['no stake', 'impartial'], ['riddle', 'puzzled'], ['plane', 'in a few minutes'], ['hail', 'destroyed most of'], ['contract', 'read every line of'], ['truck', '“flammable”'], ['goalie', 'almost'], ['the 4th', 'Friday the 8th'], ['night market', 'approved'],
  ['rained', 'unlucky'], ['circle', 'assumes its own answer'], ['five states', 'great size'], ['stood up', 'warm and honest'], ['second floor', 'now'], ['programmers', 'is made up of'], ['table twice', 'numbers were'], ['raisin', 'confused'], ['encore', 'next-to-last'], ['historians', 'still open'], ['page two', 'read'],
]
const PHRASES = new Set(['intents and purposes', 'nip it in the bud', 'one and the same', 'free rein', 'whet your appetite', 'nick of time', 'sneak peek', 'beck and call', 'piqued my curiosity', 'wreaked havoc', 'By and large', 'deep-seated', 'bated breath', 'shoo-in', 'toe the line', 'tide us over', 'pored over', 'stock-in-trade', 'dog-eat-dog world', 'case in point', 'first-come, first-served', 'moot point', 'on tenterhooks'])

/** Each word's job, by the start of its sentence. Written from the printed sentences. */
const WORD_JOBS: readonly (readonly [start: string, job: string])[] = [
  ['The light over', 'names'], ['At dusk', 'happens'], ['Pack a', 'describes'], ['Please close', 'happens'], ['The close finish', 'describes'], ['Stand close', 'tells'], ['Nobody on', 'describes'], ['The train moved', 'tells'], ['The water in', 'names'], ['They water', 'happens'], ['One bird', 'tells'],
  ['A long wait', 'names'], ['The last page', 'describes'], ['These batteries', 'happens'], ['The tired', 'tells'], ['Paint is', 'describes'], ['The crew will', 'happens'], ['Come back', 'tells'], ['Someone taped', 'names'], ['Experts', 'happens'], ['The detective', 'names'], ['The deep', 'describes'], ['Two divers', 'tells'],
]
const SAYS_JOB: Record<string, string> = { names: 'It names', happens: 'It’s what', describes: 'It describes', tells: 'It tells' }
/** What a question asks about, between the quotation marks. */
const asked = (text: string) => /What (?:does|is|kind of phrase is) “(.*?)”/.exec(text)![1]
const PREPOSITION = set('after to under until with at from since between along on behind by beyond except during for before as')
const CENTER: readonly (readonly [string, string])[] = [
  ['The drawer', 'drawer sticks'], ['The cat that', 'cat lives'], ['Behind the', 'actors stood'], ['The smell', 'smell fills'], ['My favorite', 'part is'], ['The keys', 'keys open'], ['A clown', 'clown waved'], ['When the', 'dancers freeze'], ['There are', 'boats are'], ['The child', 'child leads'],
  ['The scientist', 'scientist visits'], ['The tiles', 'tiles crack'], ['Near the', 'crow sits'], ['The letters', 'letters fill'], ['Painting', 'painting took'], ['The bridge', 'bridge crosses'], ['Because', 'twins stayed'], ['Not one', 'one matches'], ['The river', 'river reached'], ['Only a', 'few heard'],
]
const MAIN: readonly (readonly [string, string])[] = [
  ['The cracked bell', 'rings'], ['Running water', 'cuts'], ['The boat', 'leaks'], ['To win', 'needs'], ['Dancing', 'woke'], ['The frozen', 'cracked'], ['A singing', 'danced'], ['The broken', 'stopped'], ['The plan', 'failed'], ['Fallen', 'covered'],
  ['The song', 'woke'], ['The ship', 'reached'], ['Anyone', 'needs'], ['The clerk', 'drew'], ['Climbing', 'takes'], ['The recipe', 'fills'], ['Left alone', 'chewed'], ['The statue', 'smiles'], ['The rule', 'stands'], ['A door', 'hides'], ['Having', 'followed'],
]
const INNER = set('feed stops found chose mailed was sell met calls remembers'), FROM_VERB = set('cracked built win frozen broken move fallen parked written calm battered see dried left found buried painted look lost')
const only = (list: readonly (readonly [string, string])[], text: string) => { const hit = list.filter(([x]) => text.startsWith(x)); return hit.length === 1 ? hit[0][1] : `${hit.length} lines` }
/** Which kind each choice says it is, by its first letters, against what the words work out to. */
const kind = (want: RegExp, c: string) => (want.test(c) ? [] : ['job'])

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
    if (!complete(left) && !/^(Look|Keep) /.test(left)) return ['the first part isn’t complete']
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
    // The second dash comes right before the verb, the last word of each choice.
    if (dashes === 2) return /—\S+$/.test(c) ? [] : ['dash-place']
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
    // Only one of them: a name, or a person's chin. "Any", "no" and "the one" can't do without what follows. After anything else, commas could go either way.
    const single = b === '' || (b === 'My ' && c.startsWith('chin')), m = marks(c)
    if (!single && !/^(Any|No) $/.test(b) && !(/^Of [^,]+, the $/.test(b) && /^ones?\b/.test(c))) return ['either could be meant']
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
    if (want) return c === want ? [] : /^(my self|theirself|theirselves|\S+selfs|youself)$/.test(c) ? ['no-word'] : /sel(f|ves)$/.test(c) ? ['self-number'] : /^(my|mine|ours|its|yours)$/.test(c) ? ['case-owner'] : ['self-needed']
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
  // “This” and “that”, alone or with a noun, and nouns that could cover everything in the sentence before.
  'en.g.e08': (_b, c) => (/^(this|that|it)\b|^(the|their) (new )?(addition|method|policy|difference|surprise|edit|improvement|reaction|plan|effect|change|effort|revision)$/i.test(c) ? ['ref-vague'] : []),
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
    const things = words(a).slice(0, 2), apart = things.some((t) => /^(signatures|shoes|soups|dogs|portraits|reports|fences|styles)$/.test(t))
    return /’s$/.test(x) === apart ? [] : [apart ? 'own-together' : 'own-apart']
  },
  'en.g.l06': (_b, c, _a, _all, text) => {
    const [b, m] = text.split('____'), said = c.split(' … ')
    const right = [b, m].every((before, i) => {
      const w = words(before), x = w.at(-1) === 'to' ? w.at(-2)! : w.at(-1) === 'can' && w.at(-2) !== 'pitch' ? w.at(-2)! : w.at(-1)!
      return /^impl/.test(said[i]) ? HINTERS.has(x) && !CATCHERS.has(x) : CATCHERS.has(x)
    })
    return right ? [] : ['mixup']
  },
  'en.g.l07': (b, c, a) => {
    if (/^(more|most) /.test(c)) return ['far-double']
    if (/^far(er|est)$/.test(c)) return ['no-word']
    const more = /^ (notice|to say|questions|work|confused|doubts|round|details)\b/.test(a) || /repairs $/.test(b), most = /\b(the|The|seats) $/.test(b)
    const want = more ? 'further' : most ? 'farthest' : 'farther'
    return c === want ? [] : [/est$/.test(c) ? 'far-most' : most ? 'far-two' : more ? 'far-more' : '?']
  },
  'en.g.l08': (_b, c, a) => {
    const said = c.split(' … ').map((x) => /^(ensure|assure|reassure|insure|secure)(?=[sd]?$)/.exec(x)?.[1] ?? '?')
    const want = a.split('____').map((x) => (/^ (us|me|you|both teams|the (twins|group|passengers|judges)) that /.test(x) ? 'assure' : /^[^,]* (against|for two million) |^ a (house|hotel) /.test(x) ? 'insure' : 'ensure'))
    if (said.length !== want.length) return ['not one word a blank']
    const off = want.map((x, i) => said[i] !== x), k = want.findIndex((x, i) => off[i] && x !== 'ensure')
    if (!off.includes(true)) return []
    // Some writers use the other two for “ensure”, so no wrong choice may rest on that alone.
    if (k < 0) return ['only “ensure” is replaced']
    if (off.length > 1 && !off.includes(false)) return ['mixup']
    return [said[k] === 'secure' ? 'sure-safe' : said[k] === 'insure' ? 'sure-money' : said[k] === 'ensure' ? (want[k] === 'assure' ? 'sure-tell' : 'sure-policy') : 'sure-who']
  },
  'en.g.l09': (_b, c, _a, _all, text) => {
    if (SHIFTING.has(c) || SHIFTS.includes(c)) return ['shifting']
    const hit = PLAIN_WORDS.filter(([x]) => text.includes(x))
    return hit.length !== 1 ? [`no single line (${hit.length})`] : hit[0][1] === c ? [] : ['no-fit']
  },
  'en.g.l10': (_b, c) => (PHRASES.has(c) ? [] : ['misheard']),
  'en.g.a01': (_b, c, _a, _all, text) => (c.startsWith(SAYS_JOB[only(WORD_JOBS, text)] ?? '#') ? [] : ['job']),
  'en.g.a02': (_b, c, _a, _all, text) => {
    const x = asked(text), low = x.toLowerCase(), before = text.slice(0, text.indexOf(x)).trim(), says = text.split(' What does ')[0]
    if (/sel(f|ves)$/.test(low)) return kind(/^It points back/, c)
    if (/^(somebody|everything|few|anyone)$/.test(low)) return kind(/^It leaves out/, c)
    if (/^(they|them|us)$/.test(low)) return kind(/^It stands for/, c)
    if (/^(who|which|what|whom)$/.test(low) && !before && says.endsWith('?')) return kind(/^It asks/, c)
    return kind(/^(this|these|that)$/.test(low) && (!before || /\b(Is|like)$/.test(before)) ? /^It points something/ : /^It ties/, c)
  },
  'en.g.a03': (_b, c) => {
    const w = words(c)
    if (!PREPOSITION.has(w[0])) return ['prep-none']
    if (w[0] === 'to' && !/^(the|a|an)$/.test(w[1])) return ['prep-verb']
    if (/^(the|a|white|old|second)$/.test(w.at(-1)!)) return ['prep-short']
    return w.some((x) => /^(came|rang|ended|open|closed|lifted|leaves)$/.test(x)) ? ['prep-clause'] : []
  },
  'en.g.a04': (_b, c, _a, _all, text) => {
    const x = asked(text), i = text.search(new RegExp(`\\b${x}\\b`)), low = x.toLowerCase(), after = text.slice(i + x.length).split(/[,.]/)[0]
    if (/^(both|either|neither|nor|not only)$/.test(low)) return kind(/half of a matched pair/, c)
    if (/^(but|or)$/.test(low)) return kind(/two equal parts/, c)
    if (/^(so|yet|for)$/.test(low)) return kind(text.slice(0, i).endsWith(', ') ? /two equal parts/ : /isn’t a joining/, c)
    return kind(low === 'while' || low === 'because' || words(after).some((w) => FINITE.has(w)) ? /lean on another/ : /isn’t a joining/, c)
  },
  'en.g.a05': (_b, c, _a, _all, text) => {
    const [x, y] = words(c.replace('…', ' ')), [s, v] = only(CENTER, text).split(' ')
    return x === s && y === v ? [] : [y === v ? 'center-near' : INNER.has(y) ? 'center-inner' : 'center-form']
  },
  'en.g.a06': (_b, c, _a, _all, text) => {
    const x = words(c)[0]
    return x === only(MAIN, text) ? [] : [INNER.has(x) && !/found buried/.test(text) ? 'center-inner' : /ing$/.test(x) || FROM_VERB.has(x) ? 'verbal' : 'not-verb']
  },
  'en.g.a07': (_b, c, _a, _all, text) => {
    const x = asked(text), w = words(x)
    if (/^(covered|walking)$/.test(w[0]) || !w.some((y) => FINITE.has(y))) return kind(/^A phrase/, c)
    if (SUB.has(w[0]) || REL.has(w[0])) return kind(/^A clause that leans/, c)
    return kind(/; |, (and|but) /.test(x) ? /^Two clauses/ : /^One clause/, c)
  },
  'en.g.a08': (_b, c, _a, _all, text) => {
    const s = text.replace(/ What kind .*$/, ''), two = [...s.matchAll(/(; |, (?:and|but|so|yet) (?:then )?)/g)].some((m) => clause(s.slice(m.index + m[0].length)))
    const w = s.toLowerCase().split(' '), lean = w.some((x, i) => (SUB.has(x) || REL.has(x)) && words(w.slice(i + 1).join(' ').split(',')[0]).some((y) => FINITE.has(y)))
    return kind(two && lean ? /^Compound-complex/ : two ? /^Compound:/ : lean ? /^Complex/ : /^Simple/, c)
  },
  'en.g.a09': (_b, c, _a, _all, text) => {
    const x = asked(text), s = text.toLowerCase(), w = words(x), first = s.indexOf(x) === 0
    if (w[0] === 'to' && w[1] !== 'the') return kind(/^Infinitive/, c)
    if (PREPOSITION.has(w[0])) return kind(/^Prepositional/, c)
    if (w[0] === 'a') return kind(/^Appositive/, c)
    if (/ing$/.test(w[0])) return kind(first && s.startsWith(`${x},`) ? /^Participial/ : /^Gerund/, c)
    return kind(/^(frightened|tied)$/.test(w[0]) ? /^Participial/ : /^Absolute/, c)
  },
  'en.g.a10': (_b, c, _a, _all, text) => {
    const x = asked(text), low = text.toLowerCase(), i = low.indexOf(x), prev = low.slice(0, i).trim().split(' ').at(-1)!, w = words(x)[0]
    if (!/^(what|that|because|who|whoever|when|if|where|which)$/.test(w)) return kind(/main clause/, c)
    if (/^(because|if)$/.test(w) || (i === 0 && low[x.length] === ',')) return kind(/^It tells/, c)
    return kind(i === 0 || /^(knows|heard|asked|is)$/.test(prev) ? /^It stands/ : /^It describes/, c)
  },
}
