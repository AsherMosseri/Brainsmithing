// Derived state is a pure, versioned fold over the event log in canonical
// order, with corrections applied first. Any two devices holding the same
// events compute the same state.

import type { Stored } from '../sync/events.ts'
import { compareEvents, parseEventId } from '../sync/ids.ts'
import { update, type Estimate } from './elo.ts'
import { newCard, review, type CardState, type Schedulers } from './fsrs.ts'
import { Grade } from './grades.ts'
import { groupOf, isFluency, subjectOf } from './subjects.ts'
import { eloScore, medianMs, rtValid } from './timing.ts'

/** Bump when the fold's meaning changes; snapshots from older versions are discarded. */
export const FOLD_VERSION = 1

export interface SkillState extends Estimate {
  attempts: number
  /** Valid correct times (ms), newest last, at most 20. */
  times: number[]
  lastT: number
}

export interface Derived {
  fv: number
  subjects: Record<string, Estimate>
  skills: Record<string, SkillState>
  cards: Record<string, CardState>
  settings: Record<string, { val: unknown; t: number; w: string }>
  /** Last folded event, for resuming. */
  last: { id: string; t: number } | null
  /** Event ids voided or re-scored by corrections. */
  fixed: Record<string, 'right' | 'void'>
}

export const empty = (): Derived => ({ fv: FOLD_VERSION, subjects: {}, skills: {}, cards: {}, settings: {}, last: null, fixed: {} })

function clone(d: Derived): Derived {
  return structuredClone(d)
}

/** Corrections are applied first: an "I was right" re-scores an attempt; a void drops it. */
function corrections(events: readonly Stored[], prior: Derived['fixed']): Derived['fixed'] {
  const out = { ...prior }
  for (const e of events) if (e.k === 'fx') out[e.ref] = e.fix
  return out
}

function applyAnswer(
  d: Derived, sch: Schedulers, e: Stored & ({ k: 'at' } | { k: 'rv' }),
) {
  const fix = d.fixed[e.id]
  if (fix === 'void') return
  const ok = fix === 'right' ? true : e.ok
  // A re-scored first review becomes Good; a wrong retry was never sent, so it stays unsent.
  const g = fix === 'right' && e.g === Grade.Again ? Grade.Good : e.g
  const skillId = e.skill
  const subj = subjectOf(skillId)
  const s0 = d.subjects[subj] ?? { v: 0, n: 0 }
  const k0 = d.skills[skillId] ?? { v: 0, n: 0, attempts: 0, times: [], lastT: 0 }
  const timed = { ms: e.ms, visible: e.vis === true, hinted: e.hint }
  const fluency = isFluency(skillId)
  const score = eloScore(ok, fluency, timed, medianMs(k0.times))
  const { subj: s1, skill: k1 } = update(s0, k0, e.b, score, {
    c: e.k === 'rv' ? e.c : 0,
    w: e.self ? 0.5 : 1,
    placement: e.blk === 'placement',
  })
  d.subjects[subj] = s1
  const times = ok && fluency && rtValid(timed) ? [...k0.times, e.ms].slice(-20) : k0.times
  d.skills[skillId] = { ...k1, attempts: k0.attempts + 1, times, lastT: e.t }
  if (g !== null) {
    const cardId = e.k === 'rv' ? e.card : skillId
    const now = new Date(e.t)
    const c0 = d.cards[cardId] ?? newCard(sch, cardId, groupOf(cardId), now)
    d.cards[cardId] = review(sch, c0, g, now)
  }
}

/**
 * Fold `events` (any order; they're sorted here) on top of `from`. Every event
 * must be newer than `from.last`; otherwise re-fold from an earlier snapshot
 * (see needsRefold).
 */
export function fold(sch: Schedulers, events: readonly Stored[], from: Derived = empty()): Derived {
  const evs = [...events].sort(compareEvents)
  const d = clone(from)
  d.fixed = corrections(evs, d.fixed)
  for (const e of evs) {
    if (d.last && compareEvents(e, d.last) <= 0) throw new Error(`event ${e.id} is not after ${d.last.id}; re-fold`)
    if (e.k === 'at' || e.k === 'rv') applyAnswer(d, sch, e)
    else if (e.k === 'st') {
      const w = parseEventId(e.id).writer
      const cur = d.settings[e.key]
      if (!cur || e.t > cur.t || (e.t === cur.t && w > cur.w)) d.settings[e.key] = { val: e.val, t: e.t, w }
    }
    d.last = { id: e.id, t: e.t }
  }
  return d
}

/**
 * New events can be folded onto a snapshot only if all of them sort after it
 * and none corrects an event the snapshot already folded.
 */
export function needsRefold(snapshot: Derived, incoming: readonly Stored[]): boolean {
  if (snapshot.fv !== FOLD_VERSION) return true
  const last = snapshot.last
  if (!last) return false
  return incoming.some((e) => compareEvents(e, last) <= 0 || (e.k === 'fx' && !(e.ref in snapshot.fixed) && refBefore(e.ref, last, incoming)))
}

function refBefore(ref: string, last: { id: string; t: number }, incoming: readonly Stored[]): boolean {
  const target = incoming.find((e) => e.id === ref)
  return target ? compareEvents(target, last) <= 0 : true // not in the new batch, so it's already folded
}
