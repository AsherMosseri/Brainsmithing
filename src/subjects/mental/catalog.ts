// Mental math as the engine sees it: skills, their graph, and each
// technique's status for the planner. statusOf, mastered and beingLearned read
// any subject's skill, so math uses them too.

import { pref } from '../../engine/elo.ts'
import type { Derived } from '../../engine/fold.ts'
import { Grade } from '../../engine/grades.ts'
import { buildGraph, type Edge } from '../../engine/graph.ts'
import { subjectOf } from '../../engine/subjects.ts'
import { TECHNIQUES } from '../../gen/mental/index.ts'

export const SUBJECT = 'mm'

/** Decoy items are logged under one skill: spotting when no trick is needed. */
export const DECOY_SKILL = 'mm.decoy'

/**
 * Mental-math prerequisite edges are partial: a trick exercises its
 * prerequisites without fully reviewing them (my call; tunable).
 */
export const EDGE_W = 0.35

export const SKILLS: readonly { id: string; prereqs: Edge[] }[] = TECHNIQUES.map((t) => ({
  id: t.id,
  prereqs: t.prereqs.map((id) => ({ id, w: EDGE_W })),
}))

export const GRAPH = buildGraph(SKILLS)

/** Curriculum order (Benjamin's), strand by strand. */
export const ORDER: readonly string[] = TECHNIQUES.map((t) => t.id)

/**
 * The first session's check covers strand A only, so it stays about 30
 * problems however many strands there are. Later strands are checked by the
 * warm-up's probes, a trick at a time (decision 95).
 */
export const BASELINE: readonly string[] = TECHNIQUES.filter((t) => t.strand === 'A').map((t) => t.id)

export type Status = 'new' | 'setback' | 'lesson' | 'learning' | 'known'

/** The Pref a trick needs to count as mastered. */
export const MASTER_PREF = 0.85

/** Passed (or carded), then two later reviews on different days both Good, and Pref at least 0.85. */
export function mastered(d: Derived, id: string): boolean {
  const after = passedDay(d, id) ?? -Infinity
  const h = (d.hist[id] ?? []).filter((x) => x.day > after).slice(-2)
  if (h.length < 2 || h.some((x) => x.g !== Grade.Good)) return false
  return pref(d.subjects[subjectOf(id)]?.v ?? 0, d.skills[id]?.v ?? 0) >= MASTER_PREF
}

/**
 * Worth a practice block: a trick still being learned, or a solid one that has
 * been practised and whose Pref is under the mastery bar. Otherwise practice
 * is repetition with nothing to gain (decision 49).
 */
export function practiceTargets(d: Derived, today: number): string[] {
  const th = d.subjects[SUBJECT]?.v ?? 0
  return ORDER.filter((id) => {
    const s = statusOf(d, id, today)
    return s === 'learning' || (s === 'known' && d.skills[id] !== undefined && pref(th, d.skills[id].v) < MASTER_PREF)
  })
}

export const needsPractice = (d: Derived, today: number) => practiceTargets(d, today).length > 0

/**
 * Being learned: taught (not placed), and not yet back Good on a later day
 * after passing its lesson. The 2-at-once cap on new tricks counts these.
 * (Counting until mastered stalled intake for a month per trick in the
 * six-week simulation: decision 48.)
 */
export function beingLearned(d: Derived, id: string, today: number): boolean {
  const m = d.marks[id]
  if (!m || m.placed !== undefined || m.started === undefined) return false
  const passed = passedDay(d, id)
  if (passed === undefined) return true
  if (statusOf(d, id, today) === 'known') return false
  if (m.backGood !== undefined) return false
  return !(d.hist[id] ?? []).some((x) => x.day > passed && x.g === Grade.Good)
}

/**
 * The day a trick passed its lesson, or for a card without that mark its first
 * graded day on record. A lesson's last gate answer creates the card and the
 * `passed` mark is a second write, so an app closed between the two leaves a
 * card without the mark (a started trick gets a card no other way); a placed
 * trick's card starts at the missed twin.
 */
function passedDay(d: Derived, id: string): number | undefined {
  return d.marks[id]?.passed ?? (d.cards[id] ? d.hist[id]?.[0]?.day : undefined)
}

/**
 * new: never taught or placed. lesson: lesson started, gate not yet passed.
 * setback: two gate failures today. learning: has a card, not yet mastered.
 * known: placed by a probe, or mastered.
 */
export function statusOf(d: Derived, id: string, today: number): Status {
  const m = d.marks[id] ?? {}
  // Two gate failures today are a setback even if the app closed before its mark.
  if (m.setback === today || (m.gateFails?.day === today && m.gateFails.n >= 2)) return 'setback'
  if (d.cards[id]) return mastered(d, id) ? 'known' : 'learning'
  if (m.placed !== undefined) return 'known'
  if (m.started !== undefined) return 'lesson'
  return 'new'
}

/** Probed: the placement check (baseline or probe) has seen it. */
export const probed = (d: Derived, id: string) => d.skills[id] !== undefined || d.marks[id] !== undefined
