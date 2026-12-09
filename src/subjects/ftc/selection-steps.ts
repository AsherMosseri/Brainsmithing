// Alliance selection one decision at a time, for the interactive mock
// selection: the screen asks the learner when it's their team's turn and lets
// the computer captains answer the rest. Same rules and order as runSelection
// in selection.ts (13.7.1), written as a state machine instead of a loop with
// callbacks; the tests run both under the same policies and compare.

import { allianceCount, type Alliance, type SelectionLog, type SelectionPolicy, type Team } from './selection.ts'

export type Need =
  /** A lead chooses whom to invite, from the teams it may invite. */
  | { kind: 'invite'; allianceNo: number; lead: string; options: readonly Team[] }
  /** An invited team accepts or declines. */
  | { kind: 'accept'; allianceNo: number; lead: string; team: string }
  | { kind: 'done' }

export interface Steps {
  /** What has to be decided next. */
  need(): Need
  /** The current lead's invitation (null: it invites no one, and its alliance has no pick). */
  invite(team: string | null): void
  /** The invited team's answer. */
  answer(accept: boolean): void
  readonly alliances: readonly Alliance[]
  readonly log: readonly SelectionLog[]
  /** The current leads, in alliance order (they change when a lead is picked). */
  leads(): readonly string[]
}

export function selectionSteps(teams: readonly Team[]): Steps {
  const ranked = [...teams].sort((a, b) => a.rank - b.rank)
  const n = allianceCount(ranked.length)
  const leads = ranked.slice(0, n).map((t) => t.id)
  const declined = new Set<string>()
  const taken = new Set<string>(leads)
  const alliances: Alliance[] = []
  const log: SelectionLog[] = []
  let i = 0
  let invited: string | null = null

  const finished = () => !(i < leads.length && alliances.length < n)
  // Anyone not yet on an alliance and not a past decliner, lower leads included.
  const options = () => ranked.filter((t) => t.id !== leads[i] && !declined.has(t.id) && (!taken.has(t.id) || leads.indexOf(t.id) > i))
  const close = (pick: string | null) => { alliances.push({ lead: leads[i], pick }); i++; invited = null }

  const need = (): Need => {
    for (;;) {
      if (finished()) return { kind: 'done' }
      if (invited !== null) return { kind: 'accept', allianceNo: i + 1, lead: leads[i], team: invited }
      const opts = options()
      if (opts.length > 0) return { kind: 'invite', allianceNo: i + 1, lead: leads[i], options: opts }
      close(null)
    }
  }

  return {
    need,
    invite(team) {
      const now = need()
      if (now.kind !== 'invite') throw new Error(`no invitation is due (${now.kind})`)
      if (team === null) { close(null); return }
      if (!now.options.some((t) => t.id === team)) throw new Error(`${now.lead} may not invite ${team}`)
      invited = team
    },
    answer(accept) {
      const now = need()
      if (now.kind !== 'accept') throw new Error(`no answer is due (${now.kind})`)
      log.push({ allianceNo: now.allianceNo, lead: now.lead, invited: now.team, accepted: accept })
      if (!accept) { declined.add(now.team); invited = null; return }
      const pick = now.team
      taken.add(pick)
      const li = leads.indexOf(pick)
      if (li > i) {
        // A lead was picked: everyone below moves up, and the best unselected team becomes the newest lead.
        leads.splice(li, 1)
        const next = ranked.find((t) => !taken.has(t.id))
        if (next) { leads.push(next.id); taken.add(next.id) }
      }
      close(pick)
    },
    alliances,
    log,
    leads: () => leads.slice(),
  }
}

/** Runs every decision through a policy: the same result as runSelection. */
export function runSteps(teams: readonly Team[], policy: SelectionPolicy): { alliances: Alliance[]; log: SelectionLog[] } {
  const s = selectionSteps(teams)
  for (let need = s.need(); need.kind !== 'done'; need = s.need()) {
    if (need.kind === 'invite') s.invite(policy.invite(need.lead, need.allianceNo, need.options))
    else s.answer(policy.accept(need.team, need.lead, need.allianceNo))
  }
  return { alliances: [...s.alliances], log: [...s.log] }
}

export type LearnerNeed = Extract<Need, { kind: 'invite' } | { kind: 'accept' }> | { kind: 'done' }

/**
 * The mock selection: the computer captains (a policy) decide for every team
 * but the learner's, and `need()` stops only at the learner's decisions. The
 * policy also sees the learner's decisions, so bookkeeping it keeps (who is
 * already gone) stays right; what it would have chosen is ignored.
 */
export function withLearner(teams: readonly Team[], policy: SelectionPolicy, me: string | null) {
  const s = selectionSteps(teams)
  const need = (): LearnerNeed => {
    for (;;) {
      const n = s.need()
      if (n.kind === 'done') return n
      if (n.kind === 'invite') {
        if (n.lead === me) return n
        s.invite(policy.invite(n.lead, n.allianceNo, n.options))
      } else {
        if (n.team === me) return n
        s.answer(policy.accept(n.team, n.lead, n.allianceNo))
      }
    }
  }
  return {
    need,
    invite(team: string) {
      const n = need()
      if (n.kind !== 'invite') throw new Error(`no invitation is due (${n.kind})`)
      policy.invite(n.lead, n.allianceNo, n.options)
      s.invite(team)
    },
    answer(accept: boolean) {
      const n = need()
      if (n.kind !== 'accept') throw new Error(`no answer is due (${n.kind})`)
      policy.accept(n.team, n.lead, n.allianceNo)
      s.answer(accept)
    },
    get alliances() { return s.alliances },
    get log() { return s.log },
    leads: () => s.leads(),
  }
}

/** 1-based place of `team` by strength among `options` (ties share the better place). */
export function strengthPlace(team: string, options: readonly Team[], strength: ReadonlyMap<string, number>): number {
  const s = (id: string) => strength.get(id) ?? 0
  return 1 + options.filter((t) => s(t.id) > s(team)).length
}
