// Where one sentence stops and the next begins, worked out from the printed
// words alone: is each side a sentence, and what stands between them?

import { ADV, FINITE, LEADS, LINK, PARTICIPLE, REL, SUB } from './words.ts'

export const words = (s: string): string[] => s.toLowerCase().replace(/[.,;:?!“”()]/g, ' ').split(/\s+/).filter(Boolean)
const phraseStart = (w: string[]) => (/ing$/.test(w[0]) && !/^(nothing|something|everything|lightning|spring|king|string|evening|morning|building)$/.test(w[0])) || w[0] === 'to' || PARTICIPLE.has(w[0]) || (w[0] === 'even' && w[1] === 'though')

/** Whether the words could stand as a sentence: a subject, and a verb that isn't inside a clause about something else. */
export function clause(s: string): boolean {
  const t = s.trim().replace(/[.?!]$/, ''), w = words(t)
  if (w.length < 2 || LINK.has(w[0]) || REL.has(w[0]) || (FINITE.has(w[0]) && !/^(sound|leaves|call|stores|cook)$/.test(w[0]))) return false
  if (SUB.has(w[0]) || phraseStart(w)) {
    // An opener needs a comma, and then a sentence.
    const cuts = [...t.matchAll(/, /g)].map((m) => m.index + 2)
    return cuts.some((i) => { const rest = t.slice(i); return !SUB.has(words(rest)[0]) && !phraseStart(words(rest)) && clause(rest) })
  }
  let inside = 0
  for (let i = 0; i < w.length; i++) {
    if (i > 0 && (REL.has(w[i]) || SUB.has(w[i]))) inside++
    else if (i > 0 && FINITE.has(w[i])) { if (inside > 0) { inside--; while (FINITE.has(w[i + 1])) i++ } else return true }
  }
  return false
}
/** A sentence that isn't still leading somewhere: "The colors are" and "such as" are. */
export const complete = (s: string): boolean => clause(s) && !LEADS.has(words(s).at(-1)!)

const last = (s: string) => words(s).at(-1) ?? ''
const first = (s: string) => words(s)[0] ?? ''

/** Everything wrong with how `choice` joins what comes before and after it. */
export function joinFaults(before: string, choice: string, after: string): Set<string> {
  const out = new Set<string>()
  // Only the sentence the blank is in: an earlier one is over.
  const from = before.lastIndexOf('. ')
  const head = from < 0 ? before : before.slice(from + 2)
  for (const m of choice.matchAll(/ /g)) {
    const left = head + choice.slice(0, m.index), right = choice.slice(m.index + 1) + after
    const mark = /[,;:.]$/.exec(left)?.[0] ?? '', L = left.replace(/[,;:.]$/, ''), a = last(L), b = first(right), rest = right.replace(/^\S+ /, '')
    const strong = clause(L), joined = LINK.has(b) || SUB.has(b) || REL.has(b) || ADV.has(b) || b === 'even'
    if ((LINK.has(a) || ADV.has(a)) && mark === ',' && LINK.has(a)) out.add('late-comma')
    if (SUB.has(a) && mark === ',') out.add('extra-comma')
    if (LINK.has(a) || SUB.has(a) || ADV.has(a)) continue
    if (mark === ',' && !joined && complete(L) && clause(right)) out.add('splice')
    if (mark === '' && !joined && complete(L) && clause(right)) out.add('fused')
    if (mark === '.' && !clause(right.replace(/^(However|Therefore|Instead),? /, ''))) out.add('cut-after')
    if (mark === '.' && !strong) out.add('cut-before').add('adverb-cut')
    if (mark === ';' && (!complete(L) || !clause(ADV.has(b) ? rest : right))) { out.add('half-semi').add('verb-pair-semi'); if (ADV.has(b)) out.add('adverb-cut') }
    if (mark === ':' && !complete(L)) out.add('bad-colon')
    if (mark === ':' && LINK.has(b)) out.add('colon-link')
    if (mark === ',' && LINK.has(b)) {
      if (!strong) out.add('extra-joiner')
      else if (/^\S+,/.test(right) === false && !clause(rest)) out.add('verb-pair').add('and-phrase')
    }
    if (ADV.has(b)) {
      const fenced = /^\S+, /.test(right)
      if (mark === ',' && strong && clause(rest)) out.add(fenced ? 'adverb-splice' : 'splice')
      if (mark === ',' && !strong && !fenced) out.add('one-comma')
      if (mark === '' && strong && clause(rest)) out.add('fused')
    }
  }
  if (/ (\S+),$/.exec(choice)?.[1] && SUB.has(last(choice.slice(0, -1)))) out.add('extra-comma')
  return out
}
