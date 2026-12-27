// "Go over a few": a short sitting of questions from finished lessons that are
// due, mixed across the lesson subjects. Each subject has a sitting of its own in
// it (sitting.ts), so tries, hints, what's asked again and what the log hears are
// just as on its own page. Here is only which skills, in what order, and whose
// turn it is. None of it is kept on the device: each answer is in the log once
// it's gone on from, and what wasn't asked is still due.

import type { Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday } from '../../engine/fsrs.ts'
import { rng, type Rng } from '../../engine/rng.ts'
import type { NewEv } from '../../sync/events.ts'
import { clean, type Skilled } from './catalog.ts'
import type { Sitting, Sittings } from './sitting.ts'

/** How many questions a sitting has. One that's missed is asked again another way, as on its own page. */
export const FEW = 8

/** A subject by its name in seeds and on the device, and the skills to ask, the longest due first. */
export interface Chosen<N extends string> { page: N; ids: string[] }

/**
 * Which skills: a turn for each subject with something due, the longest due
 * first, and round again until there are enough. A card is made by finishing a
 * lesson, so nothing new can be in it.
 */
export function pickFew<N extends string>(d: Derived, today: number, pages: readonly { screen: N; prefix: string }[], name: string, few = FEW): Chosen<N>[] {
  const r = rng(`over:pick:${name}`), since = (id: string) => d.cards[id].dueDay
  const due = Object.keys(d.cards).filter((id) => isDue(d.cards[id], today) && !reviewedToday(d.cards[id], today)).sort((a, b) => since(a) - since(b) || (a < b ? -1 : 1))
  // Shuffled first, so subjects due on the same day don't always come in the list's order.
  const all = r.shuffle([...pages]).map(({ screen, prefix }) => ({ page: screen, ids: due.filter((id) => id.startsWith(prefix)) })).filter((x) => x.ids.length).sort((a, b) => since(a.ids[0]) - since(b.ids[0]))
  const n = all.map(() => 0)
  for (let left = few, more = true; left > 0 && more;) {
    more = false
    for (let i = 0; i < all.length && left > 0; i++) if (n[i] < all[i].ids.length) { n[i]++; left--; more = true }
  }
  return all.map((x, i) => ({ page: x.page, ids: x.ids.slice(0, n[i]) })).filter((x) => x.ids.length)
}

/** Whose turn it is, turn by turn: never the same subject twice in a row while there's another way. */
export function mix<N extends string>(of: readonly Chosen<N>[], r: Rng): N[] {
  const left = new Map(of.map((x) => [x.page, x.ids.length])), order: N[] = []
  for (;;) {
    const some = [...left].filter(([, n]) => n > 0), others = some.filter(([page]) => page !== order.at(-1)), from = others.length ? others : some
    if (!from.length) return order
    // The one with the most still to come, or it would be left with a row of its own at the end.
    const most = Math.max(...from.map(([, n]) => n)), page = r.pick(from.filter(([, n]) => n === most))[0]
    order.push(page)
    left.set(page, left.get(page)! - 1)
  }
}

/** One more turn for the subject at `at`: as late as it can be without two in a row, else last. */
export function oneMore<N extends string>(order: readonly N[], at: number): N[] {
  const page = order[at]
  for (let i = order.length; i > at + 1; i--) if (order[i - 1] !== page && order[i] !== page) return [...order.slice(0, i), page, ...order.slice(i)]
  return [...order, page]
}

type AnySitting = Sitting<string, unknown>
export type AnySittings = Sittings<string, Skilled, unknown, unknown>
/** Each subject's rules, for the subjects in this sitting. */
export type Sits<N extends string> = Readonly<Partial<Record<N, Pick<AnySittings, 'startReview' | 'comesBack' | 'next'>>>>
export interface Mixed<N extends string> {
  /** Whose turn each question is, and which turn it is now. */
  order: readonly N[]
  at: number
  /** Each subject's own sitting. */
  of: Readonly<Partial<Record<N, AnySitting>>>
}

export function begin<N extends string>(few: readonly Chosen<N>[], sits: Sits<N>, name: string): Mixed<N> {
  return { order: mix(few, rng(`over:mix:${name}`)), at: 0, of: Object.fromEntries(few.map((x) => [x.page, sits[x.page]!.startReview(x.ids, name)])) as Mixed<N>['of'] }
}
export const isOver = (m: Mixed<string>): boolean => m.at >= m.order.length
export const pageNow = <N extends string>(m: Mixed<N>): N => m.order[m.at]
/** The sitting whose question is on screen. */
export const sitNow = <N extends string>(m: Mixed<N>): AnySitting => m.of[pageNow(m)]!
export const change = <N extends string>(m: Mixed<N>, s: AnySitting): Mixed<N> => ({ ...m, of: { ...m.of, [pageNow(m)]: s } })
/** Nothing comes after this one. */
export const isLast = <N extends string>(m: Mixed<N>, sits: Sits<N>): boolean => m.at + 1 === m.order.length && !sits[pageNow(m)]!.comesBack(sitNow(m))

/** Keeps the answer and goes on, by the subject's own rules. */
export function next<N extends string>(m: Mixed<N>, sits: Sits<N>, d: Derived, today: number): { m: Mixed<N>; events: NewEv[]; fix?: 'right' | 'report' } {
  const sit = sits[pageNow(m)]!, s = sitNow(m), back = sit.comesBack(s), { s: to, ...out } = sit.next(s, d, today)
  return { m: { ...change(m, to), order: back ? oneMore(m.order, m.at) : m.order, at: m.at + 1 }, ...out }
}
/** Without what's left of these subjects, the one on screen too: they can't be answered now, and stay due. */
export const without = <N extends string>(m: Mixed<N>, pages: readonly N[]): Mixed<N> => ({ ...m, order: m.order.filter((x, i) => i < m.at || !pages.includes(x)) })
/** The lessons whose questions were missed, each once. */
export const missed = <N extends string>(m: Mixed<N>): { page: N; skill: string }[] => [...new Set(m.order)].flatMap((page) => {
  const s = m.of[page]!
  return [...new Set(s.went.flatMap((w, i) => (clean(w) ? [] : [s.asks[i].skill])))].map((skill) => ({ page, skill }))
})
