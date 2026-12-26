// The independent check of a question: from the printed sentence and choices,
// which choices follow the rule being asked about, and what's wrong with the
// others. It reads what the learner reads and shares no code or data with the
// frames (frames/), so a slip in a frame, its key or a stated reason shows up.

import { RULES_1 } from './rules-1.ts'
import { RULES_2 } from './rules-2.ts'
import { clause, complete, joinFaults, words } from './joins.ts'
import { DOERS, REASON, RESULT, SECOND, SURPRISE, TRIGGER, TURN } from './second-key.ts'
import { BE, FINITE, LEADS, MANY, ONE_S } from './words.ts'

export type Rule = (before: string, choice: string, after: string, all: readonly string[], text: string, ask?: string) => string[]
/** Stands for "wrong, for a reason of meaning that only a reader can name". */
export const MEANING = '*'

const PREP = new Set('of in to from through on for along inside above with at by under around beyond behind near between beside'.split(' '))
const STOP = new Set([...PREP, 'that', 'who', 'which', 'nobody', 'woven', 'you', 'built'])
/** One or many, for a noun or a pronoun. */
const number = (w: string): 1 | 2 => (w === 'one' || w === 'deal' ? 1 : MANY.has(w) ? 2 : ONE_S.has(w) || /[su]s$/.test(w) ? 1 : /s$/.test(w) ? 2 : 1)
/** The noun a phrase is about: the last word before anything that hangs off it. */
const head = (np: string): string => {
  const w = words(np.replace(/,.*?,/g, ' ').replace(/,.*$/, '')), from = w.findIndex((x, i) => i > 0 && STOP.has(x))
  return (from < 0 ? w : w.slice(0, from)).at(-1) ?? ''
}
const verbNumber = (v: string): 1 | 2 => { const a = v.split(' ')[0]; return BE[a] ?? (/[^s]s$/.test(a) ? 1 : 2) }
/** "Has" and "have" lead to "grown" or "been", never to "growing" or "being". */
const helped = (choice: string) => (/^ha(s|ve) \S+ing\b/.test(choice) ? ['verb-helper'] : [])
const agree = (n: 1 | 2, choice: string) => [...(verbNumber(choice) === n ? [] : [n === 1 ? 'verb-plural' : 'verb-singular']), ...helped(choice)]
const marks = (s: string) => s.replace(/[^,;:]/g, '')

const joined: Rule = (b, c, a) => [...joinFaults(b, c, a)]

const IRREGULAR: Record<string, [past: string, part: string]> = {
  freeze: ['froze', 'frozen'], begin: ['began', 'begun'], throw: ['threw', 'thrown'], fly: ['flew', 'flown'], ring: ['rang', 'rung'], write: ['wrote', 'written'], break: ['broke', 'broken'], fall: ['fell', 'fallen'],
  swim: ['swam', 'swum'], hide: ['hid', 'hidden'], draw: ['drew', 'drawn'], blow: ['blew', 'blown'], sing: ['sang', 'sung'], ride: ['rode', 'ridden'], choose: ['chose', 'chosen'], steal: ['stole', 'stolen'], drive: ['drove', 'driven'], go: ['went', 'gone'], see: ['saw', 'seen'],
}
const PASTS = new Set(Object.values(IRREGULAR).map((x) => x[0])), PARTS = new Set(Object.values(IRREGULAR).map((x) => x[1]))
const OTHER_PAST = new Set('dove ran broke lost were caught found cut struck sent met left made sank'.split(' '))
const isPast = (w: string) => /ed$/.test(w) || PASTS.has(w) || OTHER_PAST.has(w)

const NAMES = new Set('Lake Superior Lincoln Memorial Portuguese Friday Antarctica San Francisco Pacific Ocean Main Street French Japanese Colorado River Princeton University Rocky Mountains Mars'.split(' '))
const TITLES = /^(astronaut|mathematician|inventor|painter|aviator|chemist|naturalist|primatologist|trumpeter)$/i

const LATIN: Record<string, 1 | 2> = {
  criterion: 1, bacterium: 1, phenomenon: 1, fungus: 1, hypothesis: 1, crisis: 1, axis: 1, analysis: 1, thesis: 1, oasis: 1, physics: 1, news: 1, mathematics: 1, gymnastics: 1, economics: 1,
  criteria: 2, bacteria: 2, phenomena: 2, fungi: 2, hypotheses: 2, crises: 2, axes: 2, analyses: 2, theses: 2, oases: 2,
}
const ONE_OWNER = /\b(one|this|that|every new|a|an|last|each)$/i, OWNERS = /\b(both|two|three|four|five|six|several|thousands of)( front)?$/i
const S_NAMES = new Set('boss witness actress platypus bus'.split(' ')), PLURALS = new Set('children geese people women mice teeth oxen'.split(' '))

const LIE = /^(half|by|under|on|face|in|\.)/
const LIE_FORMS: Record<string, Record<string, string>> = {
  lie: { now: 'lies', past: 'lay', part: 'lain', ing: 'lying', base: 'lie' }, lay: { now: 'lays', past: 'laid', part: 'laid', ing: 'laying', base: 'lay' },
  rise: { now: 'rises', past: 'rose', part: 'risen', ing: 'rising', base: 'rise' }, raise: { now: 'raises', past: 'raised', part: 'raised', ing: 'raising', base: 'raise' },
}

const second = (id: string): Rule => (_b, c, _a, _all, text) => {
  const hit = SECOND[id].filter(([start]) => text.includes(start))
  if (hit.length !== 1) return [`no single line in the second key (${hit.length})`]
  return hit[0][1] === c ? [] : [MEANING]
}
const has = (list: readonly string[], text: string) => list.some((x) => text.includes(x))

/** Which of two look-alikes a blank needs, from the words on each side of it. */
function lookalike(left: string, right: string, options: ReadonlySet<string>): string | null {
  const l = words(left), prev = l.at(-1) ?? '', prev2 = l.at(-2) ?? '', next = words(right)[0] ?? '', end = /^\s*[.?,]/.test(right)
  const any = (...x: string[]) => x.some((o) => options.has(o))
  if (any('hear', 'here')) return /^(can|you’ll)$/.test(prev) || prev2 === 'can' && prev === 'you' || prev === 'divers' ? 'hear' : /^(from|cold|is)$/.test(prev) ? 'here' : 'hear'
  if (any('whether', 'weather')) return /^(the)$/.test(prev) ? 'weather' : 'whether'
  if (any('we’re', 'were', 'where')) return /^(not|close|sleeping)$/.test(next) && !/^(gloves|others)$/.test(prev) ? 'we’re' : /^(gloves|bells|others|roads)$/.test(prev) ? 'were' : 'where'
  if (any('to', 'too', 'two')) {
    if (/^(hot|narrow|wide|lazy|dark)$/.test(next) || (end && prev === 'table')) return 'too'
    return /^(more|keys|cats|trucks|boats|of)$/.test(next) ? 'two' : 'to'
  }
  if (any('than', 'then')) return /^(better|faster|stronger|wider|steeper|often)$/.test(prev) || has(['rather', 'add more', 'faster'], left.slice(-24)) ? 'than' : 'then'
  if (any('lose', 'loose')) return /^(you’ll|rather|can’t)$/.test(prev) ? 'lose' : 'loose'
  if (any('accept', 'except')) return /^(will|to|would|judges)$/.test(prev) ? 'accept' : 'except'
  if (any('affect', 'effect', 'affects')) return /^(the|an|no|that|calming|sound|first|its|last|more)$/.test(prev) ? 'effect' : 'affect'
  if (any('principal', 'principle')) return /^(of the school)/.test(right.trim()) || /^(idea|dancer|treasure|reason)$/.test(next) ? 'principal' : 'principle'
  if (any('complement', 'compliment')) return /^(to|each|a)$/.test(next) && prev !== 'highest' ? 'complement' : 'compliment'
  if (any('stationary', 'stationery')) return /^(while|bicycle|cow)$/.test(next) ? 'stationary' : 'stationery'
  if (any('cite', 'site', 'sight')) return /^(please|should|that|to)$/.test(prev) ? 'cite' : /^(strange|lonely)$/.test(prev) || next === 'of' && prev === 'the' && words(right)[1] === 'land' || next === 'worth' ? 'sight' : 'site'
  return null
}
const pairOf: Rule = (_b, c, _a, all, text) => {
  const [b, m, a] = text.split('____'), [x, y] = c.toLowerCase().split(' … ')
  const col = (i: number) => new Set(all.map((o) => o.toLowerCase().split(' … ')[i]))
  const strip = (w: string) => w.replace(/^affects$/, 'affect')
  const X = lookalike(b, m, col(0)), Y = lookalike(`${b} ${x} ${m}`, a, col(1))
  return strip(x) === X && strip(y) === Y ? [] : ['mixup']
}

export const RULES: Readonly<Record<string, Rule>> = {
  'en.g.b02': joined, 'en.g.b03': joined, 'en.g.b05': joined, 'en.g.b06': joined, 'en.g.b08': joined, 'en.g.b09': joined, 'en.g.b10': joined, 'en.g.c04': joined,
  'en.g.b12': (_b, c) => {
    const w = words(c), aux = /^(did|does|do|was|had|were|would)$/, direct = /^(where|why|when|how|who|what)$/.test(w[0])
    const at = w.findIndex((x) => /^(where|why|when|how|who|what|which)$/.test(x)), next = /^(far|long|way)$/.test(w[at + 1]) ? w[at + 2] : w[at + 1]
    if (direct) return [...(c.endsWith('?') ? [] : ['ask-mark']), ...(aux.test(next) ? [] : ['ask-order'])]
    return [...(c.endsWith('.') ? [] : ['asked-mark']), ...(aux.test(next) ? ['asked-order'] : [])]
  },
  'en.g.c01': (_b, c, _a, all) => {
    const out: string[] = [], body = c.replace(/ and,?$/, '')
    if (c.includes(';')) out.push('list-semi')
    if (c.endsWith('and,')) out.push('list-end')
    if (/^\S+,/.test(c)) out.push('object-comma')
    // More than two items when some choice puts a mark between words that are neither the verb nor next to "and".
    const series = all.some((o) => /^\S+ [^,;]+[,;] (?!and)/.test(o)), inner = body.replace(/^\S+ /, '')
    if (series && !out.includes('list-semi') && !/^[^,]+, [^,]+,?$/.test(inner)) out.push('list-comma')
    if (!series && /,$/.test(inner)) out.push('pair-comma')
    return out
  },
  'en.g.c02': (_b, c, a) => {
    if (!/^ [^,]+, /.test(a)) return [...(c.includes(';') ? ['list-semi'] : []), ...(!c.includes(';') && marks(c) !== ',,' ? ['list-comma'] : [])]
    if (!c.includes(';')) return ['list-flat']
    return marks(c) === ',;,;' ? [] : /^[^,;]+;/.test(c) ? ['list-inside'] : ['list-mixed']
  },
  'en.g.c03': (b, c, a) => {
    const inverted = /^\S+[,;]? (stood|was|lies|hung|were|begins|hangs)\b/.test(c)
    if (inverted) return [...(/^\S+, /.test(c) ? ['extra-comma'] : []), ...(/^\S+; /.test(c) ? ['half-semi'] : []), ...(/ \S+, /.test(c) ? ['subject-comma'] : [])]
    const plain = c.replace(/[.;,]/, '')
    return [...joinFaults(b, c, a), ...(c === plain && !complete(b + c.slice(0, c.indexOf(' '))) ? ['no-comma'] : [])]
  },
  'en.g.c05': (_b, c) => {
    const n = words(c).length, m = marks(c)
    if (n === 2) return m === '' ? [] : m === ',' ? ['subject-comma'] : ['subject-mark']
    return m === ',,' ? [] : m === ',' ? ['one-comma'] : m.includes(';') ? ['half-semi'] : ['no marks']
  },
  'en.g.c07': (_b, c, a) => {
    // A comma after the clause, with the main verb following it, means the clause was set off.
    const extra = a.includes(',')
    if (extra) return c.includes(' that ') ? ['that-extra'] : c.includes(', which') ? [] : ['one-comma']
    return c.includes(';') ? ['half-semi'] : c.includes(',') ? ['extra-fenced'] : c.includes(' that ') ? [] : ['?']
  },
  'en.g.c08': (_b, c) => {
    const m = marks(c), title = TITLES.test(words(c)[0])
    if (title) return m === '' ? [] : /^\S+,/.test(c) ? ['name-fenced'] : ['subject-comma']
    return m === ',,' ? [] : m === '' ? ['name-open'] : ['one-comma']
  },
  'en.g.c12': (b, c, a) => {
    const at = c.indexOf(' '), left = b + c.slice(0, at).replace(/[,;:.]$/, ''), mark = /[,;:.]$/.exec(c.slice(0, at))?.[0] ?? '', right = c.slice(at + 1) + a
    if (complete(left)) return mark === ':' ? [] : mark === ';' ? (clause(right) ? [] : ['half-semi']) : mark === '.' ? (clause(right) ? [] : ['cut-after']) : ['soft-list']
    if (!LEADS.has(words(left).at(-1)!)) return ['can’t tell where the list starts']
    return mark === '' ? [] : mark === ':' ? ['bad-colon'] : mark === ';' ? ['half-semi'] : ['extra-comma']
  },
  'en.g.c16': (b, c, a) => {
    const s = b + c + a, asks = /“(Is|Who|Can|How|Has|Why)\b/.test(s), out: string[] = []
    if (/”,/.test(s)) out.push('quote-out')
    if (/”\?/.test(s)) out.push('quote-ask')
    if (/\?,”/.test(s)) out.push('quote-two')
    if (/\.” [A-Z]/.test(s)) out.push('quote-cut')
    if (/[a-z]” |[a-z] “/.test(s)) out.push('quote-bare')
    if (asks && /,”/.test(s) && !/\?,”/.test(s)) out.push('quote-unasked')
    if (/“[a-z]/.test(s)) out.push('quote-low')
    if (/; “/.test(s)) out.push('quote-semi')
    return out
  },
  'en.g.c20': (_b, c) => {
    const w = c.split(' '), out: string[] = []
    w.forEach((x, i) => {
      const up = x.charAt(0).toUpperCase() + x.slice(1), name = NAMES.has(up) && (up !== 'River' || w[i - 1]?.toLowerCase() === 'colorado') && (up !== 'Lake' || w[i + 1]?.toLowerCase() === 'superior')
      if (name && x !== up) out.push('cap-missing')
      if (!name && x === up) out.push('cap-extra')
    })
    return out
  },
  'en.g.d02': (b, c) => agree(number(head(b)), c),
  'en.g.d03': (b, c) => agree(number(head(b)), c),
  'en.g.d04': (b, c) => agree(/\b(or|nor)\b/.test(b) ? number(head(b.split(/\b(?:or|nor)\b/).at(-1)!)) : / and /.test(b) ? 2 : 1, c),
  'en.g.d05': (b, c) => {
    const s = b.toLowerCase()
    const n = /^(each|every|one|nobody|someone)/.test(s) ? 1 : /^(both|many|a few|several|few)\b/.test(s) ? 2 : number(head(s.replace(/^(some|most|all|half) of (the |this |these )?/, '')))
    return agree(n, c)
  },
  'en.g.d07': (_b, c, a) => agree(number(head(a)), c),
  'en.g.d08': (b, c) => {
    const [noun, ...v] = c.toLowerCase().split(' '), n = LATIN[noun]
    if (n === undefined) return ['false-plural']
    const want = /(three|these|both|several|two|many|those) $/i.test(b) ? 2 : 1
    return [...(n !== want ? ['noun-number'] : []), ...agree(n, v.join(' '))]
  },
  'en.g.d10': (b, c, a) => {
    const w = words(b), object = /\b(fold|soak) $/.test(b), noun = object ? w.find((x) => /^(blankets|bulbs)$/.test(x))! : head(w.slice(0, w.findIndex((x, i) => i > 1 && /^(lost|repaired|dropped|folds|grows|have|open|guard|is|will|gets|has|cleans|begins|still|complete|can|nearest)$/.test(x))).join(' '))
    const n = number(noun), own = !object && !/^( like| at|\.)/.test(a)
    const form = own ? { its: 1, their: 2 }[c] : object ? { it: 1, them: 2 }[c] : { itself: 1, themselves: 2, themself: 1 }[c]
    return form === n ? [] : form ? [n === 1 ? 'pronoun-many' : 'pronoun-one'] : ['wrong-form', 'no-word']
  },
  'en.g.d13': (b, c) => ((/\byou\b/i.test(b) ? 'you' : /\bwe\b/i.test(b) ? 'we' : 'they') === c ? [] : ['person-shift']),
  'en.g.e01': (b, c, a) => {
    const w = words(b), prev = w.at(-1)!, next = words(a), noun = prev !== 'and', verb = noun ? next.slice(1, 3) : next.slice(0, 1)
    const acts = !/\b(except|between)\b/.test(b) && !/^(let|gave|to)$/.test(prev) && verb.some((x) => FINITE.has(x) || x === 'painted' || x === 'share' || x === 'cleared')
    return c === (noun ? (acts ? 'we' : 'us') : acts ? 'I' : 'me') ? [] : [/sel/.test(c) ? 'case-self' : /mine|ours/.test(c) ? 'case-owner' : acts ? 'case-object' : 'case-subject']
  },
  'en.g.e03': (b, c, a) => {
    const prev = words(b).at(-1)!, w = words(a), noun = /^(desk|bike|shoe|inventions)$/.test(w[0]) || (w[0] === 'first' && w[1] === 'building')
    const want = /^(with|to|from|of)$/.test(prev) ? 'whom' : noun ? 'whose' : /ing$|^been$/.test(w[0]) || (w[0] === 'never' && w[1] === 'been') ? 'who’s' : 'who'
    return c === want ? [] : want === 'whose' ? ['who-owns'] : [{ whom: 'who-object', whose: 'who-owner', 'who’s': 'who-is', who: 'who-subject' }[c]!]
  },
  'en.g.e04': (_b, c, a, all) => {
    const w = words(a)[0], owned = /^(wings|minute|tickets|own|dams|name|eyes|prize|ticket)$/.test(w), place = /^ (before noon|and back)/.test(a)
    const set = all.includes('its') ? ['its', 'it’s'] : all.includes('their') ? ['their', 'they’re'] : ['your', 'you’re']
    return c === (place ? 'there' : owned ? set[0] : set[1]) ? [] : [/^(its’|your’s)$/.test(c) ? 'no-word' : 'wrong-form']
  },
  ...Object.fromEntries(['en.g.f02', 'en.g.f03', 'en.g.f04'].map((id): [string, Rule] => [id, (b, c, a) => {
    const next = words(a)[0], owned = !/^(hung|were|in|are|and|about|open)$/.test(next), lead = b.trim()
    const stem = c.replace(/’s?$/, ''), s = /’s$/.test(c), bare = /’$/.test(c)
    const real = PLURALS.has(stem) || (/s$/.test(stem) && !S_NAMES.has(stem))
    if (s && real && !PLURALS.has(stem)) return ['no-word']
    if (bare && PLURALS.has(stem.replace(/s$/, ''))) return ['owner-form']
    const owner = !s && !bare ? 0 : real ? 2 : 1
    if (!owned) return owner ? ['false-owner'] : real ? [] : ['one-only']
    if (!owner) return ['no-owner']
    const many = OWNERS.test(lead) ? 2 : ONE_OWNER.test(lead) ? 1 : 0
    return many === 0 ? ['can’t tell how many'] : owner === many ? [] : [many === 1 ? 'owner-many' : 'owner-one']
  }])),
  'en.g.g01': (b, c) => {
    const helper = /\b(has|have|had)( never)? $/.test(b), v = c.split(' ').at(-1)!
    if (c.startsWith('had ')) return PASTS.has(v) ? ['form-past'] : []
    if (helper) return PARTS.has(c) ? [] : PASTS.has(c) ? ['form-past'] : c in IRREGULAR ? ['form-base'] : ['form-false']
    return PASTS.has(c) ? [] : PARTS.has(c) ? ['form-part'] : ['form-false']
  },
  'en.g.g06': (b, c) => {
    const past = words(b).some(isPast)
    if (/^(had|was|were|will|is|are) /.test(c)) return ['tense-shift']
    return isPast(c) === past ? [] : ['tense-shift']
  },
  'en.g.g07': second('en.g.g07'),
  'en.g.g14': (b, c, a) => {
    if (/ will /.test(b + a)) return /^(will|would|had) /.test(c) ? ['if-real'] : []
    return /^had /.test(c) ? [] : / of /.test(c) ? ['if-of'] : /^would/.test(c) ? ['if-would'] : ['if-time']
  },
  'en.g.g16': (b, c) => (c !== 'sing' && /^to |ing$/.test(c) ? ['verb-left-out'] : /^which /.test(c) ? ['joiner-left-over'] : !/[^e]ed$|s$/.test(c) && !OTHER_PAST.has(c) && !PASTS.has(c) && !/^(won|kept|came)$/.test(c) ? (number(head(b)) === 1 ? ['verb-plural'] : ['?']) : /ed$/.test(c) || FINITE.has(c) ? [] : ['not a known verb']),
  'en.g.g20': (b, c, a) => {
    const next = a.trim(), rising = Object.values(LIE_FORMS.rise).includes(c) || Object.values(LIE_FORMS.raise).includes(c)
    const does = !LIE.test(next) && !/^(an inch|steeply|from|six feet|to its feet)/.test(next)
    const verb = rising ? (does ? 'raise' : 'rise') : does ? 'lay' : 'lie', other = { lie: 'lay', lay: 'lie', rise: 'raise', raise: 'rise' }[verb]!
    const prev = words(b).at(-1)!, form = /^(had|have)$/.test(prev) ? 'part' : /^(are|was|were|is)$/.test(prev) ? 'ing' : /^(please|you|to)$/.test(prev) ? 'base' : /today|after the bridge|slow heat/.test(a) ? 'now' : 'past'
    if (LIE_FORMS[verb][form] === c) return []
    return [...(Object.values(LIE_FORMS[verb]).includes(c) ? ['lie-form'] : []), ...(Object.values(LIE_FORMS[other]).includes(c) ? [{ lie: 'lie-lay', lay: 'lay-lie', rise: 'rise-raise', raise: 'raise-rise' }[verb]!] : [])]
  },
  'en.g.h01': (b, c) => {
    const link = /^(smells|looks|feels|tastes|seemed|look|remains|sounds|grew)$/.test(words(b).at(-1)!), [r, d] = c.split(' '), ly = /ly$/.test(d)
    return [...(ly && link ? ['adv-for-adj'] : !ly && !link ? ['adj-for-adv'] : []), ...(r === 'real' ? ['adj-real'] : [])]
  },
  'en.g.h03': (_b, c, _a, _all, text) => {
    const [, m, a] = text.split('____'), [x, y] = c.split(' … '), out: string[] = []
    for (const [word, rest] of [[x, m], [y, a]]) {
      const noun = words(rest)[0], count = /s$/.test(noun) && noun !== 'grass'
      if (count && word === 'less') out.push('count-less')
      if (!count && word === 'fewer') out.push('mass-fewer')
    }
    return out
  },
  'en.g.h07': (_b, c) => (words(c).slice(0, 3).some((x, i) => DOERS.has(x) && (i === 0 || words(c)[0] === 'the')) && !/^(the crowd|the city|the whole)/.test(c) ? [] : ['dangler']),
  'en.g.h10': (b, c) => {
    if (/^compared/.test(c)) return ['double-compare']
    const which = /^(that|those) of /.exec(c)?.[1]
    if (!which) return ['like-unlike']
    return (which === 'those' ? 2 : 1) === number(head(b.replace(/^[^,]*, /, ''))) ? [] : ['those-that']
  },
  'en.g.i01': (b, c) => {
    const form = (w: string) => (w === 'to' ? 'to' : /ing$/.test(w) ? 'ing' : isPast(w) || w === 'named' ? 'did' : 'now')
    const item = b.replace(/, and $/, '').split(', ').at(-1)!
    return form(words(item)[0]) === form(words(c)[0]) ? [] : ['not-parallel']
  },
  'en.g.i02': (b, c, a, all, text) => {
    const want = { both: 'and', either: 'or', neither: 'nor', only: 'but also' }[(/\b(both|either|neither|only)\b/i.exec(b)?.[1] ?? '').toLowerCase()]!
    if (!c.startsWith(`${want} `)) return ['pair-word']
    return second('en.g.i02')(b, c, a, all, text).map((x) => (x === MEANING ? 'pair-uneven' : x))
  },
  'en.g.j01': (_b, c, _a, _all, text) => {
    const want = has(RESULT, text) ? 'so' : has(TURN, text) ? 'but' : '?', m = /(,?) (so|but|or)(,?) /.exec(c)
    if (!m) return ['splice']
    return [...(m[2] !== want ? ['wrong-link'] : []), ...(m[3] ? ['late-comma'] : [])]
  },
  'en.g.j03': (_b, c, _a, _all, text) => {
    const want = has(REASON, text) ? 'Because' : has(SURPRISE, text) ? 'Although' : has(TRIGGER, text) ? 'When' : '?', w = c.split(' ')[0]
    if (!/^(Because|Although|When|Unless)$/.test(w)) return ['splice']
    return [...(w !== want ? ['wrong-link'] : []), ...(/, (but|so) /.test(c) ? ['double-link'] : []), ...(/\. /.test(c) ? ['cut-before'] : [])]
  },
  'en.g.j04': (_b, c) => {
    if (/^(Who|Which) /.test(c)) return ['which-cut']
    const m = /^(.+?), (who|which|it|they) (.+)$/.exec(c)
    if (!m) return ['?']
    if (/^(who|which)$/.test(m[2])) return /, /.test(m[3]) ? [] : ['one-comma']
    return /, /.test(m[3]) ? ['double-subject'] : ['splice']
  },
  'en.g.j05': (_b, c) => (/, (it|she|he) /.test(c) ? ['splice'] : /, (is|was) .+, /.test(c) ? ['double-link'] : (c.match(/, /g) ?? []).length === 2 ? [] : ['name-cut']),
  'en.g.j06': (_b, c, _a, _all, text) => {
    if (!/^\S+ing /.test(c)) return /, (it|they) /.test(c) ? ['splice'] : ['?']
    if (/\. /.test(c)) return ['cut-before']
    if (/, and /.test(c)) return ['extra-joiner']
    const doer = text.split(' ').slice(0, 2).join(' ').toLowerCase()
    return c.toLowerCase().includes(`, ${doer} `) ? [] : ['dangler']
  },
  'en.g.k01': second('en.g.k01'), 'en.g.k02': second('en.g.k02'),
  'en.g.l01': pairOf, 'en.g.l02': pairOf, 'en.g.l03': pairOf, 'en.g.l05': pairOf,
  'en.g.l04': (b, c, a) => {
    if (/^ to /.test(a)) return c === (/\b(is|was|were|button)\b/.test(b) ? 'supposed' : 'used') ? [] : / of$/.test(c) ? ['have-of'] : /^(suppose|use)$/.test(c) ? ['usual-d'] : ['wrong-form']
    const [, helper, part] = c.split(' ')
    if (helper === 'of') return ['have-of']
    if (helper === 'had') return ['have-had']
    return /ed$/.test(part) || /^(known|flown|seen|written|taken|left|begun|been)$/.test(part) ? [] : ['have-form']
  },
  ...RULES_1,
  ...RULES_2,
}

/** What's wrong with each choice; an empty list is a choice that follows the rule. */
export function verdicts(id: string, prompt: string, options: readonly string[]): string[][] {
  const rule = RULES[id]
  if (!rule) return options.map(() => ['no rule for this skill'])
  const text = prompt.replace(/ ?Which [^?]*\?$/, ''), at = text.indexOf('____')
  const [before, after] = at < 0 ? [text, ''] : [text.slice(0, at), text.slice(at + 4)]
  return options.map((o) => rule(before, o, after, options, text, prompt.slice(text.length).trim()))
}
