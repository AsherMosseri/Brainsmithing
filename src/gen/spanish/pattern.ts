// How one line of Spanish holds every natural way to say it. A sentence is
// written once, with its choices marked, and everything it stands for is built
// from the parts:
//
//   [carro nuevo|nuevo carro]   either; the first is the one that's shown
//   (él)                        there or not; shown without
//   {ayer}                      can stand here, at the front, or at the end
//   <me lo|va a|dar>            pronouns in front, or joined on: va a dármelo
//   <|va a|dar|me lo>           the same, shown joined
//   «tengo¦tener¦tieno»         what the line is about: the cue beside a blank, and a likely mistake

import { join } from './conjugate.ts'

type Node = string | { any: Node[][] } | { move: Node[] } | { target: Node[]; cue: string; wrong: string | null }
export interface Target { right: string; cue: string; wrong: string | null }

const CLOSE: Readonly<Record<string, string>> = { '[': ']', '(': ')', '{': '}', '<': '>', '«': '»' }
/** Splits at `sep` outside any brackets. */
function split(s: string, sep: string): string[] {
  const out = ['']
  let depth = 0
  for (const c of s) {
    if (CLOSE[c]) depth++; else if (Object.values(CLOSE).includes(c)) depth--
    if (c === sep && depth === 0) out.push(''); else out[out.length - 1] += c
  }
  if (depth !== 0) throw new Error(`brackets don’t match: ${s}`)
  return out
}
function parse(s: string): Node[] {
  const out: Node[] = []
  let text = ''
  for (let i = 0; i < s.length; i++) {
    const open = s[i]
    if (!CLOSE[open]) { text += open; continue }
    if (text) { out.push(text); text = '' }
    let depth = 1, j = i + 1
    for (; j < s.length && depth; j++) { if (CLOSE[s[j]]) depth++; else if (Object.values(CLOSE).includes(s[j])) depth-- }
    if (depth) throw new Error(`brackets don’t match: ${s}`)
    const inner = s.slice(i + 1, j - 1)
    if (open === '[') out.push({ any: split(inner, '|').map(parse) })
    else if (open === '(') out.push({ any: [[], ...split(inner, '|').map(parse)] })
    else if (open === '{') out.push({ move: parse(inner) })
    else if (open === '«') { const [right, cue = '', wrong] = split(inner, '¦'); out.push({ target: parse(right), cue, wrong: wrong ?? null }) }
    else {
      const [before, verb, last, after] = split(inner, '|'), pro = before || after, middle = parse(verb)
      const apart: Node[] = [`${pro} `, ...middle, ` ${last}`], joined: Node[] = [...middle, ` ${join(last, pro)}`]
      out.push({ any: before ? [apart, joined] : [joined, apart] })
    }
    i = j - 1
  }
  if (text) out.push(text)
  return out
}

/** Everything a list of parts can be, the shown one first. FRONT and END hold what moved. */
interface Way { front: string; at: string; end: string }
function ways(nodes: readonly Node[]): Way[] {
  let all: Way[] = [{ front: '', at: '', end: '' }]
  for (const n of nodes) {
    const next: Way[] = typeof n === 'string' ? [{ front: '', at: n, end: '' }]
      : 'any' in n ? n.any.flatMap(ways)
        : 'target' in n ? ways(n.target)
          : ways(n.move).flatMap((w) => [w, { front: `${w.at} `, at: '', end: '' }, { front: '', at: '', end: ` ${w.at}` }])
    all = all.flatMap((a) => next.map((b) => ({ front: b.front + a.front, at: a.at + b.at, end: a.end + b.end })))
  }
  return all
}
/** Spaces and marks put right: one space, and none before a comma. */
export const tidy = (s: string): string => s.replace(/\s+/g, ' ').replace(/ ([,.?!])/g, '$1').replace(/([¿¡]) /g, '$1').trim().replace(/,+(?=[?!]|$)/, '').replace(/^([¿¡]?),\s*/, '$1').replace(/^por favor (?=\p{L})/u, 'por favor, ').replace(/(\p{L}) por favor(?=[.?!]?$)/u, '$1, por favor')
/** What moved to the front or the end of a question goes inside its marks. */
function whole({ front, at, end }: Way): string {
  const m = /^\s*([¿¡])([^?!]*)([?!])\s*$/.exec(at)
  return tidy(m && (front || end) ? `${m[1]}${front} ${m[2]} ${end}${m[3]}` : `${front} ${at} ${end}`)
}
/** A sentence as it's shown: a capital, and a period if it has no other end. */
export const pretty = (s: string): string => { const x = tidy(s), y = x.replace(/(^|[.?!] )([¿¡]?)(\p{Ll})/gu, (_, a: string, b: string, c: string) => a + b + c.toUpperCase()); return /[.?!]$/.test(y) ? y : `${y}.` }

/** Every way to say it, plainly written, the shown one first. */
export function expand(pattern: string): string[] {
  return [...new Set(ways(parse(pattern.replaceAll('(ellos)', '[|ellos|ellas]'))).map(whole))]
}
const first = (nodes: readonly Node[], target: (t: string, n: { cue: string; wrong: string | null }) => string): string => nodes.map((n) => (typeof n === 'string' ? n : 'any' in n ? first(n.any[0], target) : 'move' in n ? first(n.move, target) : target(ways(n.target)[0].at, n))).join('')
/** What a line is about, if it's marked. */
export function targetOf(pattern: string): Target | null {
  let t: Target | null = null
  first(parse(pattern), (right, n) => { t = { right, cue: n.cue, wrong: n.wrong }; return right })
  return t
}
/** The shown sentence with something else where the target is. */
export const withTarget = (pattern: string, put: (right: string) => string): string => tidy(first(parse(pattern), (right) => put(right)))
/** The forms the target can take. */
export function targets(pattern: string): string[] {
  const m = /«([^»]*)»/.exec(pattern)
  return m ? [...new Set(ways(parse(split(m[1], '¦')[0])).map((w) => w.at.trim()))] : []
}
