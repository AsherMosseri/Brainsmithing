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
  'en.g.g10': (b, c, a) => {
    const w = c.split(' '), last = w.at(-1)!, passive = /^ (on the way )?by /.test(a) || /^ from a kite/.test(a)
    if (w[0] === 'has' && w[1] !== 'been') return ['passive-bare']
    if (w.length === 1) return passive ? ['passive-bare'] : PASTS.has(c) ? [] : ['no-verb']
    if (!passive) return ['active-be']
    return /ing$/.test(last) ? ['passive-ing'] : PARTS.has(last) ? [] : ['passive-form']
  },
  'en.g.g12': (_b, c, _a, all, _text, ask) => {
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
    const w = low(c)
    if (/^(had|would|were|was|did|didn’t|could|saw|needed)$/.test(w[0])) return ['asked-order']
    if (w.some((x) => /^(we|us|our|ours)$/.test(x))) return ['report-person']
    if (/\b(tomorrow|today|yesterday|last night|now|here|next year)\b/.test(c) && !/\bthe next\b/.test(c)) return ['report-time']
    if (/\byour\b/.test(c) || w.some((x) => /^(are|is|have|has|will|can|cannot|see|need|expect|don’t)$/.test(x))) return ['report-tense']
    return []
  },
  ...Object.fromEntries(Object.keys(SECOND_2).map((id) => [id, second(id)])),
}
