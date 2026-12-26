// The independent check, for the rest of strands g to k: like rules.ts, it reads
// only the printed words. Where the right choice rests on meaning, a second key
// (second-2.ts) names it.

import type { Rule } from './rules.ts'
import { SECOND_2 } from './second-2.ts'

/** "=x" in the key means the whole choice, for one that sits inside another. */
const second = (id: string): Rule => (_b, c, _a, all, text) => {
  const hit = SECOND_2[id].filter(([start]) => text.includes(start))
  if (hit.length !== 1) return [`no single line in the second key (${hit.length}): ${text}`]
  const [, words] = hit[0], is = (o: string) => (words.startsWith('=') ? o === words.slice(1) : o.includes(words))
  if (all.filter(is).length !== 1) return [`the second key doesn’t name one choice: ${words}`]
  return is(c) ? [] : ['*']
}
const set = (s: string) => new Set(s.trim().split(/\s+/))
const low = (s: string) => s.toLowerCase().replace(/[.,;:?“”]/g, '').split(' ').filter(Boolean)

/** Simple past, present with -s, plain, participle, for the verbs these questions use. Typed from memory, not from the frames. */
const VERBS = `
ring rang rung|grow grew grown|cost cost cost|take took taken|have had had|keep kept kept|know knew known|show showed shown|tower towered towered|rain rained rained|find found found|swell swelled swollen
come came come|get got gotten|break broke broken|close closed closed|reach reached reached|dry dried dried|sink sank sunk|lie lay lain|fly flew flown|write wrote written|begin began begun|draw drew drawn
eat ate eaten|see saw seen|go went gone|steal stole stolen|run ran run|wear wore worn|rise rose risen|drive drove driven|shrink shrank shrunk|speak spoke spoken|bite bit bitten|build built built|choose chose chosen
swallow swallowed swallowed|throw threw thrown|sing sang sung|shake shook shaken|weave wove woven|give gave given|hide hid hidden
leave left left|set set set|bring brought brought|empty emptied emptied|fall fell fallen|answer answered answered|freeze froze frozen|laugh laughed laughed|learn learned learned|pay paid paid|promise promised promised
rehearse rehearsed rehearsed|turn turned turned|sell sold sold|send sent sent|become became become`.trim().split(/[|\n]/).map((x) => x.split(' ') as [string, string, string])
const PLAIN = new Set(VERBS.map((v) => v[0])), PASTS = new Set(VERBS.map((v) => v[1])), PARTS = new Set(VERBS.map((v) => v[2]))
const third = (v: string) => (v === 'have' ? 'has' : v === 'go' ? 'goes' : /[^aeiou]y$/.test(v) ? v.replace(/y$/, 'ies') : /(s|sh|ch|x|z)$/.test(v) ? `${v}es` : `${v}s`)
const THIRDS = new Set([...PLAIN].map(third))
/** What a verb phrase is about time: past, now, next, had, has, or broken. */
const timeOf = (c: string): string => {
  const [a, b, d] = c.split(' ')
  if (a === 'will') return b === 'have' && d ? (PARTS.has(d) ? 'by-then' : 'part?') : PLAIN.has(b) ? 'next' : 'will?'
  if (a === 'had' && b) return PARTS.has(b) ? 'had' : 'part?'
  if (/^(has|have)$/.test(a) && b) return PARTS.has(b) ? a : 'part?'
  if (/^(is|are)$/.test(a) && b) return 'being'
  return THIRDS.has(a) ? 'now' : PASTS.has(a) ? 'past' : PLAIN.has(a) ? 'plain' : '?'
}
const MANY = set('twins beavers workers friends trucks rafts students geese cooks raccoons all glaciers speakers songs colors shoes photographs most')

const STATES = set('owns own knows know contains contain belonged belong weighs weigh consists consist deserves deserve')
/** Doing it, or to do it: which form each verb leads to. */
const DOING = set('avoided finished enjoy keep mind considered denied risk suggested postponed'), TO_DO = set('decided plans pretended hope refused vowed promised hesitated managed offered')
const ORDERS = set('cover keep look leave let smooth meet say measure set')
const DID = set('they i we added build ate a')

export const RULES_2: Readonly<Record<string, Rule>> = {
  'en.g.g02': (b, c, a) => {
    const s = `${b}____${a}`, t = timeOf(c)
    if (t === 'will?') return ['will-form']
    const clause = /\b(when the|until the|as soon as the|if the|before the|by the time the) [a-z ]*$/i.test(b) && /will|we’ll|i’ll|don’t|need/i.test(s)
    const want = clause ? 'now' : /yesterday|ago|last week|in 1950|in 1911/i.test(s) ? 'past' : /moment|these days|as of today|to this day|water today/i.test(s) ? 'now' : /in fifty|judging|from now|promise/i.test(s) ? 'next' : '?'
    if (t === want || (t === 'plain' && want === 'past' && PASTS.has(c))) return []
    return [t === 'past' ? 'time-past' : t === 'next' ? (clause ? 'will-twice' : 'time-next') : 'time-now']
  },
  'en.g.g03': (b, c, a) => {
    const [x, y] = c.split(' '), s = `${b} ${a}`, one = !low(b).some((z) => MANY.has(z)) || /tray|tide|telescope/.test(b)
    if (STATES.has(x)) return /[^s]s$|ed$/.test(x) ? [] : ['verb-plural']
    if (!y) return ['ing-bare']
    if (/^(own|know|contain|belong|weigh|consist|deserv)ing$/.test(y)) return ['state-ing']
    const past = /when (we|the)|dropped|whole time|at the time/i.test(s) && !/until the/i.test(s)
    if (/^(was|were)$/.test(x) !== past) return [past ? 'time-now' : 'time-past']
    return /^(was|is)$/.test(x) === one ? [] : [one ? 'verb-plural' : 'verb-singular']
  },
  'en.g.g04': (b, c, a) => {
    const t = timeOf(c), s = `${b} ${a}`
    if (t === 'part?') return ['form-past']
    const want = /by the time|when the curtain|in 1870/i.test(s) ? 'had' : /by the end|in another/i.test(s) ? 'by-then' : low(b.replace(/ (above|of the three|that everyone|of a ticket|in this).*/, '')).some((z) => MANY.has(z)) ? 'have' : 'has'
    if (t === want) return []
    return [/^(has|have)$/.test(t) && /^(has|have)$/.test(want) ? (want === 'has' ? 'verb-plural' : 'verb-singular') : 'tense-clue']
  },
  'en.g.g05': (b, c, a) => {
    const t = timeOf(c), s = `${b} ${a}`
    const back = /^(when|by the time)|by then/i.test(b) && /earlier|long before|by then|by the time|years before|nights before|year before|for weeks/i.test(s)
    return t === (back ? 'had' : 'past') ? [] : [back && t === 'past' ? 'order-lost' : !back && t === 'had' ? 'had-extra' : 'tense-clue']
  },
  'en.g.g08': (b, c, a) => {
    const s = `${b} ${a}`, w = c.split(' ')
    const life = /\b(1616|age of eighteen|for a living|1860|locked chest|whaling)\b/.test(s), book = !life && /\b(play|book|island|poem|story|novel|essay|poet)\b/i.test(s)
    if (life) return w.length === 1 && !/[^s]s$/.test(c) ? [] : w[0] === 'has' ? ['tense-clue'] : w[0] === 'will' ? ['time-next'] : ['life-now']
    if (w.length === 1 && /s$/.test(c)) return []
    return [w[0] === 'will' ? 'time-next' : book ? 'book-past' : 'fact-past']
  },
  'en.g.g10': (_b, c, a) => {
    const w = c.split(' '), last = w.at(-1)!, passive = /^ (on the way )?by /.test(a) || /^ from a kite/.test(a)
    if (w[0] === 'has' && w[1] !== 'been') return ['passive-bare']
    if (w.length === 1) return passive ? ['passive-bare'] : PASTS.has(c) ? [] : ['no-verb']
    if (!passive) return ['active-be']
    return /ing$/.test(last) ? ['passive-ing'] : PARTS.has(last) ? [] : ['passive-form']
  },
  'en.g.g12': (_b, c, _a, all, _text, ask = '') => {
    const mood = (s: string) => (/\?$/.test(s) ? 'asks' : /\bwould\b|\bwish\b/.test(s) ? 'pictures' : /^((?:Before|At|When|For|On|In|If|After|Near|Unless)\b[^,]*, )?(always )?(Close|Fold|Let|Play|Run|Pull|Turn|Keep|Hold|Tell|test|wind|clear|leave|point|keep|drop|loosen|reply)\b/.test(s) ? 'tells' : 'states')
    if (new Set(all.map(mood)).size !== 4) return [`two in one mood: ${all.join(' / ')}`]
    const want = /indicative|states/.test(ask) ? 'states' : /imperative|tells/.test(ask) ? 'tells' : /interrogative|asks/.test(ask) ? 'asks' : /subjunctive|pictures/.test(ask) ? 'pictures' : '?'
    return mood(c) === want ? [] : ['mood-other']
  },
  'en.g.g13': (b, c, a) => {
    const s = `${b} ${a}`
    if (/\bthat (every|each|the) /.test(b)) return /^(wear|be|sign|arrive|leave|read|return)$/.test(c) ? [] : ['demand-form']
    if (/has already|we left|went down|they saw/.test(s)) return c === 'was' ? [] : [c === 'were' ? 'were-real' : c === 'be' ? 'demand-form' : 'if-would']
    return c === 'were' ? [] : [c === 'would be' ? 'if-would' : 'were-lost']
  },
  'en.g.g15': (b, c) => {
    const order = /^(Rinse|Unplug|Turn|Write|Hold|Before the paste|If the alarm|Choose|To test|Read)/.test(b), w = low(c)
    if (order) return ORDERS.has(w[0]) ? [] : ['mood-shift']
    if (/^(hang|open|work|fix|add|find|lend|write|eat)$/.test(w[0])) return ['mood-shift']
    const passive = /\b(was|were|is|are|be|been|got|gets) (\w+ed|hung|found|lent|written|built|eaten)\b/.test(c) || /\bworked out\b/.test(c) && /was|be/.test(c)
    return passive ? ['voice-shift'] : DID.has(w[0]) ? [] : ['?']
  },
  'en.g.g17': (b, c) => {
    if (c.startsWith('and ')) return ['joiner-left-over']
    if (/[^s]ing$/.test(c) || c === 'singing') return ['verb-left-out']
    const many = /^(The (bats|children|bells|ruts|instruments)|Two|Birds|Eels)\b/.test(b)
    return (/s$/.test(c) ? !many : many) ? [] : [many ? 'verb-singular' : 'verb-plural']
  },
  'en.g.g18': (b, c, a) => {
    if (/^(it|they) /.test(c)) return ['double-subject']
    if (/^(and|which|who) /.test(c)) return ['joiner-left-over']
    const later = /\b(reached|is|crossed|belongs|has|think|have|turns|was|may)\b/.test(a.replace(/ to have\b/, ''))
    if (!later) return /ing$/.test(c) ? ['verb-left-out'] : []
    if (/ /.test(c)) return ['two-mains']
    const done = /^(The (letter|fence|carpet|name)|A boat|Stars|Butter)/.test(b)
    if (done) return /ing$/.test(c) ? ['describe-active'] : []
    return /ing$/.test(c) ? [] : ['two-mains']
  },
  'en.g.g19': (b, c) => {
    const verb = low(b).at(-1)!, ing = /ing$/.test(c) && c !== 'sing' && c !== 'to sing', to = c.startsWith('to ')
    if (!DOING.has(verb) && !TO_DO.has(verb)) return [`unknown verb ${verb}`]
    return ing && !to ? (DOING.has(verb) ? [] : ['verb-pattern']) : to && !ing ? (TO_DO.has(verb) ? [] : ['verb-pattern']) : ['verb-pattern']
  },
  'en.g.g21': (_b, c) => {
    const w = low(c.replace(/(they|we) didn’t \w+/, '$1 didn’t'))
    if (/^(had|would|were|was|did|didn’t|could|saw|needed)$/.test(w[0])) return ['asked-order']
    if (w.some((x) => /^(we|us|our|ours)$/.test(x))) return ['report-person']
    if (/\b(tomorrow|today|yesterday|last night|now|here|next year)\b/.test(c) && !/\bthe next\b/.test(c)) return ['report-time']
    if (/\byour\b/.test(c) || w.some((x) => /^(are|is|have|has|will|can|cannot|see|need|expect|don’t)$/.test(x))) return ['report-tense']
    return []
  },
  'en.g.h02': (b, c, a) => {
    const w = c.split(' '), last = w.at(-1)!, two = /\bthan\b|two brothers|of the two|between the|pumpkin and the dog|twins/i.test(`${b} ${a}`)
    const er = /er$|^worse$/.test(last), est = /est$|^worst$/.test(last), helped = /^(more|most)$/.test(w[0])
    if (helped && (er || est)) return ['degree-twice']
    if (/^(gooder|badder|carefuller|famouser|usefuller|dangerouser|comfortabler|patienter)$/.test(c)) return ['degree-form']
    if (!helped && !er && !est) return ['degree-none']
    const says = er || w[0] === 'more' ? 2 : 3
    return says === (two ? 2 : 3) ? [] : [two ? 'degree-many' : 'degree-two']
  },
  'en.g.h04': (_b, c) => {
    const RANK = ['lovely strange ugly beautiful awful silly', 'big tiny small huge little long', 'old new ancient', 'green yellow orange red white black blue pink', 'Italian Japanese French Mexican', 'wooden silver glass leather stone plastic wool bronze']
    const at = c.split(' ').map((x) => RANK.findIndex((r) => r.split(' ').includes(x)))
    return at.includes(-1) || at.some((x, i) => i > 0 && x <= at[i - 1]) ? ['word-order'] : []
  },
  'en.g.h06': (_b, c, _a, _all, text) => {
    const want = /^Nobody but/.test(text) ? /^Only / : /nothing else\.$/.test(text) ? /^\S.* only the / : /just one/.test(text) ? / the only / : /at no other time|nowhere else/.test(text) ? /^(?!.* the only ).* only (?!the )/ : /^$/
    return want.test(c) ? [] : ['only-place']
  },
  'en.g.h08': (_b, c, _a, _all, text) => {
    const WHO: [RegExp, RegExp][] = [[/age of six/, /^Noor/], [/beginner/, /^you/], [/Slow but/, /^the turtle/], [/asleep/, /^the dog/], [/one shoe/, /^the runner/], [/As the captain/, /^Lena/], [/puppy/, /^Biscuit/], [/tired to talk/, /^the hikers/], [/top shelf/, /^the clerk/], [/my sister/, /^I /],
      [/eclipse/, /^the twins/], [/former sailor/, /^the judge /], [/small boat/, /^the scientists/], [/castle/, /^the oak/], [/cool place/, /^the cheese/], [/years at sea/, /^the explorer /], [/Once painted/, /^the boat/], [/exact/, /^the baker /], [/Full of holes/, /^the boat/], [/losing the mural/, /^the students/]]
    const hit = WHO.filter(([o]) => o.test(text))
    return hit.length !== 1 ? ['no line for this opener'] : hit[0][1].test(c) ? [] : ['dangler']
  },
  'en.g.i05': (_b, c, a) => {
    const leads = /^(By|When|If|Because|Since|With|From|In|According|Even though|Due|About|As for|While|After|Although|For)\b/.test(c)
    return a.startsWith(',') ? (leads ? [] : ['plan-opener']) : leads ? ['plan-subject'] : []
  },
  'en.g.i06': (b, c, a) => {
    const PARTNER: Record<string, string> = { capable: 'of', depends: 'on', afraid: 'of', belongs: 'to', famous: 'for', interested: 'in', full: 'of', similar: 'to', proud: 'of', waiting: 'for', responsible: 'for', consists: 'of', insisted: 'on', familiar: 'with', drawer: 'from', accused: 'of', exception: 'to', comply: 'with', specializes: 'in', succeeded: 'in', apologized: 'for' }
    void a
    return c === (PARTNER[low(b).at(-1)!] ?? '?') ? [] : ['wrong-partner']
  },
  'en.g.i07': (b, c, a) => {
    const n = low(`${b} ${c} ${a}`).filter((x) => /n’t$|^(not|no|nobody|nothing|never|none|nowhere|neither|nor|hardly|barely|scarcely|without)$/.test(x)).length
    return n === 1 ? [] : n > 1 ? ['double-no'] : ['no negative at all']
  },
  'en.g.i08': (_b, c, _a, _all, text) => {
    const tail = low(text).at(-1)!
    if (/, and /.test(c)) return ['point-level']
    const main = /^(Although|Even though|Though) /.test(c) ? c.slice(c.indexOf(', ') + 2) : c.split(', even though')[0]
    return low(main).join(' ').endsWith(tail) ? [] : ['point-buried']
  },
  'en.g.j02': (_b, c, _a, _all, text) => {
    // "The key was old. It was under the mat. It opens nothing.": the detail has to come right before its noun, and the phrase right after.
    const m = /^(\S+) ([a-z]+) (?:was|is|are) ([a-z]+)\. \S+ (?:was|is|are) (.+?)\. (?:It|They) (.+)\.$/.exec(text)
    if (!m) return ['can’t read the sentences']
    if (/, (it|they) /.test(c)) return ['double-subject']
    if (c === `${m[1]} ${m[3]} ${m[2]} ${m[4]} ${m[5]}.`) return []
    return c.startsWith(`${m[1]} ${m[2]} ${m[4]} ${m[3]} `) ? ['detail-late'] : ['detail-moved']
  },
  'en.g.j07': (_b, c) => (/\. /.test(c) ? ['cut-after'] : /, and /.test(c) ? ['and-half'] : / (was|were) /.test(c.slice(c.indexOf(', '))) ? ['splice'] : []),
  'en.g.j08': (_b, c) => {
    if (/ it, /.test(c)) return ['splice']
    if (/, /.test(c)) return ['noun-cut']
    if (/\bit (that|what|how|why)\b|\bthat (why|where|when|whose|how|which|whether|because)\b|whether if|\b(wrong|found|return|weighs) it\b|\bit down why\b/.test(c)) return ['noun-extra']
    if (/\b(why|what|where|when|how|deep|much|road|hat|ask|proved|suspects|say|realize|that) (does|did|do|is|was|had|are|will) (the|that|they|eels|a)\b/i.test(c)) return ['asked-order']
    return []
  },
  'en.g.j12': (_b, c, _a, _all, text) => {
    // The one spot where a comma and a joining word stand between two sentences.
    const word = /“(.+)”/.exec(c)![1], at = text.indexOf(`${word}, `), next = at < 0 ? '' : text.slice(at + word.length + 2)
    return at >= 0 && /^(and|but|so) /.test(next) && !/^so that/.test(next) ? [] : ['bad-split']
  },
  'en.g.j14': (_b, c, _a, _all, text) => {
    const want = /skip/.test(text) ? 'quiet' : /sit up/.test(text) ? 'loud' : 'promise', dashes = c.split('—').length - 1
    if (/; /.test(c)) return ['half-semi']
    if (/: .*: /.test(c) || /\b(needs|are|is|was|with|by): /.test(c)) return ['bad-colon']
    if (dashes === 1) return ['mark-odd']
    const is = dashes === 2 ? 'loud' : c.includes('(') ? 'quiet' : 'promise'
    return is === want ? [] : [is === 'loud' ? 'mark-loud' : 'mark-quiet']
  },
  'en.g.k15': (_b, c) => {
    // Here the choices to pass over are the ones good writers use. Each has to hold one of those usages, and the answer has to hold a slip that nobody defends.
    const SLIP = /^Me and|lost it’s|drums was|\bof won\b|^Theres|robot don’t|down there fence|play have|^We seen|more easier|you and I,|^Running for the train, my|grew good|results was|have went|miss you’re|Sam and I\b|over the street, my|panda laid|had ran/
    const FINE = /\bto (finally|quickly|always|really|safely|carefully|just|nearly|never|slowly) [a-z]+|\b(with|in|about|for|of|against|from|to|under)[.?]$|^(And|But|So|Because|Hopefully|None)\b|\btheir\b|\bthey\b|\bover (a|\$|ninety|an)\b|different than|^(Since|While)\b|\bdata is\b|^Who\b/i
    if (SLIP.test(c)) return []
    return FINE.test(c) ? ['fine-usage'] : ['neither a slip nor a usage people argue about']
  },
  ...Object.fromEntries(Object.keys(SECOND_2).map((id) => [id, second(id)])),
}
