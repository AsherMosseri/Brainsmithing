// What's said about an answer. A number is right however it's typed: with its
// dollar sign, its commas, or more places than were asked for.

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

/** "$1,234.50", "12.5%", ".5", "40 hours": its number, or null. Words after it are let go. */
export function readNumber(typed: string): number | null {
  const m = /^([-−–]?)\s*\$?\s*([-−–]?)((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)\s*(?:%|[a-z][a-z .%/]*)?\.?$/i.exec(typed.trim().replace(/\s+/g, ' '))
  if (!m) return null
  const v = Number(m[3].replace(/,/g, ''))
  return Number.isFinite(v) ? (m[1] || m[2] ? -v : v) : null
}
function number(p: Problem, typed: string): Verdict {
  const { value, unit, places } = p.num!, got = readNumber(typed), step = 10 ** -places
  if (got === null) return { v: 'form', say: [`That doesn’t read as a number. Type it like ${places ? '12.50' : '12'}.`] }
  const off = Math.abs(got - value), near = (x: number) => Math.abs(got - x) < step / 2 + 1e-9
  if (off < step / 2 + 1e-9) return RIGHT
  const slip = p.slips.find(([x]) => typeof x === 'number' && near(x))
  if (slip) return miss([slip[1]])
  if (unit === '%' && Math.abs(got * 100 - value) < step / 2 + 1e-9) return { v: 'form', say: ['That’s the right size, as a decimal. Type it as a percent.'] }
  if (off <= step * 1.5 + 1e-9 && Math.abs(value) > 5 * step && places > 0) return { v: 'form', say: [`That’s off by ${unit === '$' ? 'a cent' : 'the last digit'}. Round once, at the end.`] }
  return miss([''])
}

/** No capitals, spaces at the ends or marks around it, and no "the" in front. */
export const plainWord = (s: string): string => s.trim().toLowerCase().replace(/[“”"'‘’.!?,;:]/g, '').replace(/^(a|an|the) /, '').replace(/[\s_-]+/g, ' ')
/** Digits of 0 and 1, or of hex, whatever's in front of them. */
const code = (s: string): string => s.trim().toLowerCase().replace(/^(0[bx]|#|u\+)/, '').replace(/[\s,_]/g, '').replace(/^0+(?=[\da-f])/, '')
const isCode = (s: string): boolean => /^[\dA-F ]+$/.test(s)
function word(p: Problem, typed: string): Verdict {
  const same = (a: string, b: string) => (isCode(p.words[0]) ? code(a) === code(b) : plainWord(a) === plainWord(b))
  if (p.words.some((w) => same(typed, w))) return RIGHT
  const slip = p.slips.find(([x]) => same(typed, String(x)))
  if (slip) return miss([slip[1]])
  if (isCode(p.words[0]) && /[^\da-f\s,_#x]/i.test(typed)) return { v: 'form', say: [`Type only the code, like ${p.words[0].replace(/[1-9A-F]/g, '0')}.`] }
  const got = plainWord(typed)
  if (!isCode(p.words[0]) && p.words.some((w) => plainWord(w).length > 4 && oneOff(got, plainWord(w)))) return { v: 'slip', say: ['Check the spelling.'] }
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
