// What the hand-written geometry shares. An item here is written out whole: a
// figure or none, what's told, a question, its answer, and a note for each
// wrong one. Code only picks one, gives its places other letters, turns the
// figure over and mixes the order of what's listed.

import type { Diagram, Figure } from '../../../../diagram/types.ts'
import { judged, judgedSlips, judgedSteps, mixOf, txt, type Claim } from '../disc/kit.ts'
import { skill, type Ask, type Option, type R, type Vals, type Way, type Wrong } from '../geo/kit.ts'
import type { FullMaker } from '../../late.ts'
import type { Tier } from '../parts.ts'

export type { Claim, Diagram, Figure, FullMaker, R, Vals }

/** Words to pick, or words to put right, and what to say about them. */
export type Said = readonly [says: string, why: string]
export interface Item {
  id: string
  at: Tier
  kind: string
  /** What's told before the question, up to three sentences; then numbered lines, if any. */
  tell?: string
  lines?: readonly string[]
  ask: string
  fig?: Diagram
  /** The working, but for its last line. */
  how: readonly string[]
  /** One of these: four choices with the right one first, claims to judge (so many shown), a number, or every number that fits. */
  four?: readonly [Said, Said, Said, Said]
  /** Pictures to pick from in place of words, in the same order. They're called Picture A to D. */
  graphs?: readonly Diagram[]
  judge?: readonly Claim[]
  show?: number
  num?: number
  yes?: boolean
  set?: readonly number[]
  /** What common wrong numbers mean. */
  off?: readonly (readonly [number | string, string])[]
  /** Its letters stay as they are. */
  fixed?: true
  /** Never a lesson's first worked example: it's seen at a glance, or it needs something other than the lesson's idea. */
  plain?: true
  /** Its figure isn't turned over: its words say left, right, up or down. */
  still?: true
}

/** Only these of a kind can be its lesson's first worked example. */
export const led = (items: readonly Item[], kind: string, by: readonly string[]): Item[] => {
  for (const id of by) if (!items.some((x) => x.id === id && x.kind === kind)) throw new Error(`no "${id}" to lead with`)
  return items.map((x) => (x.kind === kind && !by.includes(x.id) ? { ...x, plain: true as const } : x))
}

// ---------- other letters ----------

/** Names that aren't places: the rules, and what follows from congruent triangles. */
const NAMES = new Set(['SSS', 'SAS', 'ASA', 'AAS', 'HL', 'SSA', 'AAA', 'CPCTC'])
const FROM = 'ABCDEFG'
/** Letters in order, with none that reads as a number, or as a rule's name. */
const TO = ['ABCDEFG', 'PQRSTUV', 'JKMNPQR', 'DEFGKMN', 'RSTUVWZ', 'KMNPQRT'] as const
/** Every place's letter changed. An "A" that starts a sentence is a word ("A square"), unless what follows says it's a place ("A and B"). */
const swap = (s: string, to: string): string => s.replace(/(^|[.:?”)] |“)A (?!(?:and|is|or|to|has|goes|was|isn’t|at|stays)\b)(?=[a-z])|(?<![A-Za-z])[A-G]{1,6}(?![A-Za-z])/g, (w, start: string | undefined) => (start !== undefined || NAMES.has(w) ? w : [...w].map((c) => to[FROM.indexOf(c)]).join('')))
function other(d: Diagram, to: string, flip: boolean): Diagram {
  if (d.kind !== 'figure') return d
  const f = (s: string) => swap(s, to), n = (s: string) => (/^[A-G]+$/.test(s) ? [...s].map((c) => to[FROM.indexOf(c)]).join('') : [...s].map((c) => (/[A-G]/.test(c) ? to[FROM.indexOf(c)] : c)).join('')), x = (v: number) => (flip ? -v + 0 : v)
  return {
    ...d, of: f(d.of), at: Object.fromEntries(Object.entries(d.at).map(([k, [a, b]]) => [n(k), [x(a), b]])), sides: d.sides.map(([on, ...r]) => [n(on), ...r]),
    ...(d.angles ? { angles: d.angles.map(([on, ...r]) => [n(on), ...r]) } : {}), ...(d.dots ? { dots: n(d.dots) } : {}), ...(d.tips ? { tips: d.tips.map(n) } : {}), ...(d.circle ? { circle: [n(d.circle[0]), d.circle[1]] } : {}),
    ...(d.swings ? { swings: d.swings.map(([c, r, a, b]) => [n(c), r, ...(flip ? [180 - b, 180 - a] : [a, b])] as [string, number, number, number]) } : {}),
  } as Figure
}

// ---------- a skill from its items ----------

const lined = (tell: string, lines: readonly string[], ask: string): string => [tell, ...lines.map((l, i) => `(${i + 1}) ${l}`), ask].filter(Boolean).join(' ')

export function handmade(id: string, when: string, idea: string, all: readonly Item[]): FullMaker {
  const by = new Map(all.map((x) => [x.id, x]))
  if (by.size !== all.length) throw new Error(`${id} has two items with one name`)
  const of = (v: Vals): Item => by.get(txt(v, 'it'))!, say = (v: Vals) => (s: string) => (txt(v, 'to') ? swap(s, txt(v, 'to')) : s)
  const kinds = [...new Set(all.map((x) => x.kind))]
  const made = skill(id, when, idea, kinds.map((kind): Way => {
    const here = all.filter((x) => x.kind === kind)
    return {
      // The more items a kind has, the more often it comes.
      kind, told: true, tight: true, at: [1, 2, 3].map((t) => here.filter((x) => x.at === t).length) as [number, number, number],
      same: (v) => [txt(v, 'it')],
      make(r, tier): Ask {
        const x = r.pick(here.filter((y) => y.at === tier)), to = x.fixed ? '' : r.pick(TO), f = (s: string) => (to ? swap(s, to) : s), flip = !x.still && r.bool()
        const v = { it: x.id, to } as unknown as Record<string, number>, fig = x.fig ? { fig: other(x.fig, to || FROM, flip) } : {}, tell = f(x.tell ?? ''), ask = f(x.ask)
        if (x.judge) {
          const cs = mixOf(r, x.judge, Math.min(x.show ?? 4, x.judge.length)).map(([a, ok, why]): Claim => [f(a), ok, f(why)]), j = judged(tell, cs, ask, v)
          return { ...j, q: j.q.trim(), form: 'set', ...fig }
        }
        const q = lined(tell, (x.lines ?? []).map(f), ask)
        if (x.four) { const [right, ...wrong] = x.four.map(([text, why], i): Option => (x.graphs ? { graph: x.graphs[i], why } : { text: f(text), why: f(why) })); return { q, v, right, wrong, ...(x.graphs ? { called: 'Picture' } : {}), ...fig } }
        if (x.set) return { q: `${q} List every one.`, v, text: x.set.join(', '), form: 'set', ...fig }
        return x.yes === undefined ? { q, v, num: x.num!, ...fig } : { q, v, yes: x.yes, ...fig }
      },
      steps(v, p) {
        const x = of(v), f = say(v), how = x.how.map(f)
        if (x.judge) return [...how, ...judgedSteps(v)]
        const last = p.answer.kind === 'choice' ? p.answer.text : x.yes !== undefined ? (x.yes ? 'yes' : 'no') : x.set ? `\`${x.set.join(', ')}\`` : String(x.num)
        return [...how, `So: ${last}`]
      },
      slips(v): Wrong[] { const x = of(v), f = say(v); return x.judge ? judgedSlips(v) : (x.off ?? []).map(([a, note]): Wrong => [a, f(note)]) },
    }
  }))
  return { ...made, leads: (p) => !of(p.params as unknown as Vals).plain }
}
