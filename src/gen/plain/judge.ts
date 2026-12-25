// What's said about an answer. A number is right however it's typed: with its
// dollar sign, its commas, its own unit, or more places than were asked for. An
// answer in another unit or another form is asked for again, and never counted.

import type { Verdict } from '../../subjects/lessons/catalog.ts'
import { rightPicks, TYPED, type Answer, type Problem } from './problem.ts'

const RIGHT: Verdict = { v: 'right', printed: [] }
const miss = (say: string[], near = false): Verdict => ({ v: 'miss', say: say.filter(Boolean), ...(near ? { near: true } : {}) })

export function judge(p: Problem, a: Answer): Verdict {
  switch (p.kind) {
    case 'number': return number(p, a.typed)
    case 'word': return word(p, a.typed)
    case 'order': return order(p, a.picks)
    case 'all': return all(p, a.picks)
    default: { const o = p.options[a.picks[0]]; return o?.right ? RIGHT : miss([p.kind === 'sure' ? '' : o?.why ?? '']) }
  }
}

/** What a unit may be typed as after its number. Any other one is asked about, never counted. */
const SAID: Readonly<Record<string, RegExp>> = {
  $: /^(\$|dollars?|usd|bucks)$/, '%': /^(%|percent|per cent|pct)$/, cents: /^(¢|c|cents?)$/, hours: /^(h|hrs?|hours?)$/, minutes: /^(m|mins?|minutes?)$/, seconds: /^(s|secs?|seconds?)$/,
  ms: /^(ms|msecs?|milliseconds?)$/, years: /^(y|yrs?|years?)$/, months: /^(mos?|months?)$/, bytes: /^(b|bytes?)$/, KB: /^(kb|kilobytes?)$/, MB: /^(m|mb|megabytes?)$/, times: /^(x|×|times?)$/,
}
const isOwn = (word: string, unit: string): boolean => (SAID[unit] ? SAID[unit].test(word) : unit !== '' && (word === unit.toLowerCase() || word === unit.toLowerCase().replace(/s$/, '')))
const THOUSAND = /^(?:k|thousand)\b ?/, MILLION = /^(?:mil|million)\b ?/
/** "hours" is what it's measured in. "sales" is what's counted, and says itself. */
const justTheNumber = (unit: string): string => `Type just the number${unit === '$' ? ', in dollars' : unit === '%' ? ', as a percent' : SAID[unit] && unit !== 'times' ? `, in ${unit === 'ms' ? 'milliseconds' : unit}` : ''}.`

/** A number as it was typed. `round` is how far a "1.2k" may be from the number meant. */
export interface Typed { value: number; places: number; round: number }
/** "$1,234.50", "12.5%", ".5", "40 hours", "1.2k": its number. "other" when something else goes with it: another unit, a second number. Null when there's none to read. */
export function readNumber(typed: string, unit: string): Typed | 'other' | null {
  const m = /^([-−–]?) ?(\$?) ?([-−–]?)((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d*))?|\.(\d+)) ?(.*)$/.exec(typed.trim().toLowerCase().replace(/\s+/g, ' ').replace(/(.)\.$/, '$1'))
  if (!m) return null
  let tail = m[7], by = 1
  // "60k" of kilobytes could be 60 or 60,000.
  if (tail === 'k' && unit === 'KB') return 'other'
  if (tail && !isOwn(tail, unit)) {
    if (THOUSAND.test(tail)) { by = 1000; tail = tail.replace(THOUSAND, '') } else if (MILLION.test(tail) || (tail === 'm' && unit === '$')) { by = 1_000_000; tail = tail === 'm' ? '' : tail.replace(MILLION, '') }
    if (tail && !isOwn(tail, unit)) return /^[\d.,]/.test(tail) ? null : 'other'
  }
  if (m[2] && unit !== '$') return 'other'
  const places = (m[5] ?? m[6] ?? '').length, value = Math.round(Number(m[4].replace(/,/g, '')) * by * 1e9) / 1e9
  return { value: m[1] || m[3] ? -value : value, places, round: by === 1 ? 0 : by * 10 ** -places / 2 }
}
/** Where the question itself leaves room, a whole number needn't be hit exactly. */
const LOOSE = /\b(about|nearest|roughly)\b/i
function number(p: Problem, typed: string): Verdict {
  const { value, unit, places } = p.num!, got = readNumber(typed, unit), step = 10 ** -places
  const again = (say: string): Verdict => ({ v: 'form', say: [say] })
  if (got === null) return again(`That doesn’t read as a number. Type it like ${places ? '12.50' : '12'}.`)
  if (got === 'other') return again(justTheNumber(unit))
  const exact = places === 0 && !LOOSE.test(p.ask), off = Math.abs(got.value - value), whole = Number.isInteger(got.value)
  const near = (x: number) => Math.abs(got.value - x) < (exact && Number.isInteger(x) ? 0 : step / 2) + 1e-9
  if (near(value)) return RIGHT
  // The right size in another form is said, and never counted.
  if ((unit === '%' || unit === 'cents') && Math.abs(got.value * 100 - value) < Math.max(step, got.places > 1 ? 100 * 10 ** -got.places : 0) / 2 + 1e-9) return again(unit === '%' ? 'That’s the right size, as a decimal. Type it as a percent.' : 'That’s in dollars. Type it in cents.')
  const slip = p.slips.find(([x]) => typeof x === 'number' && near(x))
  if (slip) return miss([slip[1]])
  if (got.round && off <= got.round + 1e-9) return again('That’s rounded. Type all of it.')
  if (exact && !whole && off < 1 && unit !== '$') return again('This one comes out as a whole number.')
  if (got.places < places && Math.abs(got.value - value) <= 10 ** -got.places / 2 + 1e-9) return again(unit === '$' ? 'That’s rounded. Go to the cent.' : `That’s rounded. Go to ${places === 1 ? 'one decimal place' : `${places} decimal places`}.`)
  if (off <= step * 1.5 + 1e-9 && Math.abs(value) > 5 * step && places > 0) return again(`That’s off by ${unit === '$' ? 'a cent' : 'the last digit'}. Round once, at the end.`)
  return miss([''])
}

/** No capitals, spaces at the ends or marks around it, and no "the" in front. */
export const plainWord = (s: string): string => s.trim().toLowerCase().replace(/[“”"'‘’.!?,;:]/g, '').replace(/^(a|an|the) /, '').replace(/[\s_-]+/g, ' ')
/** A code of 0s and 1s, a hex one, a number that isn't an amount, or capitals and counts like 5W5B: read letter by letter, with no allowance for spelling. */
type Code = 'binary' | 'hex' | 'digits' | 'letters'
function codeOf(p: Problem): Code | null {
  const w = p.words[0]
  if (!/^[A-Z\d ]+$/.test(w)) return null
  return /\bhex\b/i.test(p.ask) && /^[\dA-F ]+$/.test(w) ? 'hex' : /^[01 ]+$/.test(w) ? 'binary' : /^\d+$/.test(w) ? 'digits' : /^[\dA-F ]+$/.test(w) && /\d/.test(w) ? 'hex' : 'letters'
}
/** Without the spaces, commas and dashes someone may put in to read it by, or the mark in front that says which kind it is. */
const bare = (s: string, code: Code): string => s.trim().toLowerCase().replace(code === 'binary' ? /^0b/ : code === 'hex' ? /^(0x|#|u\+)/ : '', '').replace(/[\s,._+-]/g, '')
const LONG = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
/** "Type four digits": then the zeros in front are part of the answer. */
const wide = (p: Problem): boolean => { const n = p.words[0].length; return new RegExp(`\\b(${n}|${LONG[n] ?? n}) (digits|bits|places|outputs)\\b`, 'i').test(p.ask) }
/** What someone typed, as far as it tells one answer from another: the page doesn't count the same one twice. */
export function sameAs(p: Problem, typed: string): string {
  if (p.kind === 'number') { const x = readNumber(typed, p.num!.unit); return x && x !== 'other' && !x.round ? String(x.value) : plain(typed) }
  const code = codeOf(p)
  return code ? bare(typed, code) : plainWord(typed)
}
const plain = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, ' ')
function word(p: Problem, typed: string): Verdict {
  const code = codeOf(p), again = (say: string): Verdict => ({ v: 'form', say: [say] })
  if (!code) {
    const got = plainWord(typed)
    if (p.words.some((w) => got === plainWord(w))) return RIGHT
    const slip = p.slips.find(([x]) => got === plainWord(String(x)))
    if (slip) return miss([slip[1]])
    return p.words.some((w) => plainWord(w).length > 4 && oneOff(got, plainWord(w))) ? { v: 'slip', say: ['Check the spelling.'] } : miss([''])
  }
  const got = bare(typed, code), key = p.words.map((w) => bare(w, code)), short = (s: string) => (code === 'letters' ? s : s.replace(/^0+(?=.)/, ''))
  if (key.includes(got)) return RIGHT
  if (key.some((w) => short(w) === short(got))) return wide(p) ? again(`Type all ${LONG[key[0].length] ?? key[0].length} of them, zeros in front too.`) : RIGHT
  const slip = p.slips.find(([x]) => got === bare(String(x), code))
  if (slip) return miss([slip[1]])
  if (code === 'digits' && /\D/.test(got)) return again('Type just the number.')
  if ((code === 'binary' || code === 'hex') && /[^\da-f]/.test(got)) return again(`Type only the code, like ${p.words[0].replace(/[1-9A-F]/g, '0')}.`)
  const runs = p.words[0]
  if (/^(\d+[A-Z])+$/.test(runs)) {
    if (got === runs.replace(/(\d+)([A-Z])/g, '$2$1').toLowerCase()) return again('Put each count before its letter.')
    if (got === runs.replace(/(?<!\d)1(?=[A-Z])/g, '').toLowerCase()) return again('Write the count even where it’s 1.')
  }
  return miss([''])
}
/** One letter more, less, changed or swapped. */
export function oneOff(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const [x, y] = [a.slice(i), b.slice(i)]
  return x.slice(1) === y || y.slice(1) === x || x.slice(1) === y.slice(1) || (x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
}

function all(p: Problem, picks: readonly number[]): Verdict {
  const extra = picks.filter((i) => !p.options[i].right), left = rightPicks(p).filter((i) => !picks.includes(i))
  if (!extra.length && !left.length) return RIGHT
  const say = (i: number, how: string) => `“${p.options[i].text.replace(/\.$/, '')}” ${how}${p.options[i].why ? ` ${p.options[i].why}` : ''}`
  // Two of each is enough to read: the rest show their marks.
  return miss([...extra.slice(0, 2).map((i) => say(i, 'doesn’t belong.')), ...left.slice(0, 2).map((i) => say(i, 'belongs too.'))], extra.length + left.length === 1 && p.options.length > 3)
}
function order(p: Problem, picks: readonly number[]): Verdict {
  const key = rightPicks(p)
  if (picks.every((x, i) => x === key[i])) return RIGHT
  const first = picks.findIndex((x, i) => x !== key[i]), off = picks.filter((x, i) => x !== key[i]).length
  return miss([`${first ? `The first ${first === 1 ? 'one is' : `${first} are`} right. Then` : 'First'} comes “${p.options[key[first]].text.replace(/\.$/, '')}”.`], off === 2 && picks.length > 3 && picks[first] === key[first + 1])
}
/** A typed answer has a second try in it. Once a choice is marked wrong, there's little left to choose. */
export const triesOf = (p: Problem): 1 | 2 => (TYPED.includes(p.kind) ? 2 : 1)
