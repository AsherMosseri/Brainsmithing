// The English check: what the learner already knows, two questions a cluster at most.
// A cluster is a handful of related skills (data/english/skills.json). It opens
// with a standard question. A right answer leads to a hard one on the cluster's
// last skill, a miss to an easy one on its first. Both right places the two
// skills and whatever they build on; both wrong marks the whole cluster as a
// gap; anything else stays open, and those lessons begin with two questions
// that can place them. "I haven't learned this" to the first question ends the
// cluster there, as a gap: that's no guess, and needs no second question.
// Clusters added later are asked about when they come, and the old ones aren't
// asked again. Everything is worked out from the answers in the fold
// (Derived.checks), so any device gets the same result.
//
// One right choice in four is luck, so one right answer places nothing.

import type { CheckAnswer, Derived } from '../../engine/fold.ts'
import type { Tier } from '../../gen/mental/types.ts'
import { CLUSTERS } from '../../gen/english/map.ts'
import { clusterOf, ENGLISH, ENGLISH_GRAPH, ENGLISH_ORDER, levelOf } from './catalog.ts'

/** Questions in one part, and in a whole cluster. Twelve, so that the whole check is four parts. */
export const PER_PART = 12, PER_CLUSTER = 2

/** Everything a skill builds on, or only what's in its own cluster. */
function under(id: string, own: boolean): string[] {
  const out = new Set<string>()
  const walk = (x: string) => { for (const e of ENGLISH_GRAPH.prereqs.get(x) ?? []) if ((!own || clusterOf(e.id) === clusterOf(id)) && !out.has(e.id)) { out.add(e.id); walk(e.id) } }
  walk(id)
  return [...out]
}
const BELOW = new Map(ENGLISH_ORDER.map((id) => [id, under(id, false)]))
const UNDER = new Map(ENGLISH_ORDER.map((id) => [id, under(id, true)]))

export interface Cluster { id: string; skills: string[]; /** Asked first; asked after a right answer; asked after a miss. */ first: string; hard: string; easy: string }
export const CHECKED: readonly Cluster[] = CLUSTERS.map((id) => {
  const skills = ENGLISH_ORDER.filter((x) => clusterOf(x) === id)
  const byReach = [...skills].sort((a, b) => UNDER.get(b)!.length - UNDER.get(a)!.length || levelOf(b) - levelOf(a))
  const hard = byReach[0], easy = [...skills].sort((a, b) => UNDER.get(a)!.length - UNDER.get(b)!.length || levelOf(a) - levelOf(b))[0]
  // The first question covers what the hard one doesn't, where something is left.
  const rest = byReach.filter((x) => x !== hard && !UNDER.get(hard)!.includes(x))
  return { id, skills, hard, easy, first: rest[0] ?? byReach[1] ?? hard }
})

/** A mark on "en.commas" and so on: that cluster's questions are done. */
export const clusterMark = (cluster: string) => `${ENGLISH}.${cluster}`
export const checkedCluster = (d: Derived, cluster: string) => d.marks[clusterMark(cluster)]?.placed !== undefined

const answersIn = (d: Derived, cluster: string): CheckAnswer[] => (d.checks[ENGLISH] ?? []).filter((a) => ENGLISH_GRAPH.prereqs.has(a.skill) && clusterOf(a.skill) === cluster)

export interface Question { skill: string; tier: Tier }
/** A cluster's next question, or null when it has had both. */
function nextIn(d: Derived, c: Cluster): Question | null {
  const [one, two] = answersIn(d, c.id)
  if (!one) return { skill: c.first, tier: 2 }
  if (two || one.never) return null
  return one.ok ? { skill: c.hard, tier: 3 } : { skill: c.easy, tier: 1 }
}

const open = (d: Derived) => CHECKED.filter((c) => !checkedCluster(d, c.id))
/** The next question, or null when every cluster has had its two. Never the same cluster twice in a row while another is waiting. */
export function nextQuestion(d: Derived): Question | null {
  const left = open(d).filter((c) => nextIn(d, c) !== null), last = d.checks[ENGLISH]?.at(-1)?.skill
  const c = left.find((x) => last === undefined || !x.skills.includes(last)) ?? left[0]
  return c ? nextIn(d, c) : null
}
/** Questions still to ask, at most. */
export const questionsLeft = (d: Derived): number => open(d).reduce((n, c) => n + (nextIn(d, c) === null ? 0 : PER_CLUSTER - answersIn(d, c.id).length), 0)

export const checkOpen = (d: Derived): boolean => open(d).length > 0
/** Clusters that joined the check when the last 94 skills did. */
const ADDED: ReadonlySet<string> = new Set(['reference', 'voice', 'placement', 'logic', 'build', 'diction', 'register', 'words2', 'anatomy'])
/** Whether the open check is only for topics added since an earlier one was finished: no lesson begins before that. */
export const checkIsLater = (d: Derived): boolean => checkOpen(d) && ENGLISH_ORDER.some((id) => d.marks[id]?.started !== undefined)
/** Whether any question of the open check has been answered. */
export const checkBegun = (d: Derived): boolean => { const later = checkIsLater(d); return (d.checks[ENGLISH] ?? []).some((a) => !later || (ENGLISH_GRAPH.prereqs.has(a.skill) && ADDED.has(clusterOf(a.skill)))) }
/** Questions of the check answered on a study day; a day has at most one part. */
export const checkedOn = (d: Derived, day: number): boolean => (d.checks[ENGLISH] ?? []).some((a) => a.day === day)

/**
 * What the finished clusters say: the skills found known, and those clusters'
 * marks. Two right answers speak for everything the two skills build on. In
 * another cluster that counts once its own questions have been asked, unless
 * they were missed, so an old answer can still place something new under it.
 */
export function outcome(d: Derived): { known: string[]; clusters: string[] } | null {
  const done = open(d).filter((c) => nextIn(d, c) === null)
  if (!done.length) return null
  const known = new Set<string>(), asked = (c: string) => done.some((x) => x.id === c) || checkedCluster(d, c)
  const missed = new Set((d.checks[ENGLISH] ?? []).filter((a) => !a.ok).map((a) => a.skill))
  for (const c of CHECKED) {
    const a = answersIn(d, c.id)
    if (a.length < PER_CLUSTER || !a.every((x) => x.ok)) continue
    for (const { skill } of a) for (const id of [skill, ...BELOW.get(skill)!]) {
      const there = clusterOf(id), m = d.marks[id]
      if (m?.placed === undefined && m?.started === undefined && !d.cards[id] && (there === c.id || (asked(there) && !isGap(d, id) && !missed.has(id)))) known.add(id)
    }
  }
  return { known: ENGLISH_ORDER.filter((id) => known.has(id)), clusters: done.map((c) => clusterMark(c.id)) }
}

/** Its cluster's questions were missed, both of them or the one that was said to be new. */
export function isGap(d: Derived, id: string): boolean {
  const a = answersIn(d, clusterOf(id))
  return a.every((x) => !x.ok) && (a.length >= PER_CLUSTER || (a.length > 0 && a[0].never === true))
}
/** Not ruled out by the check: its lesson opens with two questions, which can place it. */
export const unsure = (d: Derived, id: string): boolean => !isGap(d, id) && !answersIn(d, clusterOf(id)).some((a) => a.skill === id && !a.ok)
