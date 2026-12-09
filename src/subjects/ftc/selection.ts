// Alliance selection as the manual runs it (13.7.1, T701-T702, Table 13-2),
// for the mock-selection drill. The top-ranked teams lead alliances; in order,
// each lead invites one team. A team that declines can't be invited again but
// can still lead. A lead that accepts another lead's invitation leaves the
// leads, everyone below moves up, and the best unselected team becomes the
// newest lead.

export interface Team {
  id: string
  /** Qualification rank, 1 is first. */
  rank: number
}

export interface Alliance {
  lead: string
  pick: string | null
}

/** Playoff alliances for the number of teams that played qualification matches (Table 13-2). */
export function allianceCount(teams: number): number {
  if (teams < 4) return 0
  if (teams <= 10) return 2
  if (teams <= 20) return 4
  if (teams <= 40) return 6
  return 8
}

export interface SelectionPolicy {
  /** The team this lead invites, from those it may invite; null if it gives up (no one left it wants). */
  invite(lead: string, allianceNo: number, options: readonly Team[]): string | null
  /** Whether the invited team accepts. */
  accept(team: string, lead: string, allianceNo: number): boolean
}

export interface SelectionLog {
  allianceNo: number
  lead: string
  invited: string
  accepted: boolean
}

export function runSelection(teams: readonly Team[], policy: SelectionPolicy): { alliances: Alliance[]; log: SelectionLog[] } {
  const ranked = [...teams].sort((a, b) => a.rank - b.rank)
  const n = allianceCount(ranked.length)
  const leads = ranked.slice(0, n).map((t) => t.id)
  const declined = new Set<string>()
  const taken = new Set<string>(leads)
  const alliances: Alliance[] = []
  const log: SelectionLog[] = []
  for (let i = 0; i < leads.length && alliances.length < n; i++) {
    const lead = leads[i]
    let pick: string | null = null
    for (;;) {
      // Anyone not yet on an alliance and not a past decliner, lower leads included.
      const options = ranked.filter((t) => t.id !== lead && !declined.has(t.id) && (!taken.has(t.id) || leads.indexOf(t.id) > i))
      if (options.length === 0) break
      const inv = policy.invite(lead, i + 1, options)
      if (inv === null) break
      if (!options.some((t) => t.id === inv)) throw new Error(`${lead} may not invite ${inv}`)
      const ok = policy.accept(inv, lead, i + 1)
      log.push({ allianceNo: i + 1, lead, invited: inv, accepted: ok })
      if (!ok) { declined.add(inv); continue }
      pick = inv
      taken.add(inv)
      const li = leads.indexOf(inv)
      if (li > i) {
        // A lead was picked: everyone below moves up, and the best unselected team becomes the newest lead.
        leads.splice(li, 1)
        const next = ranked.find((t) => !taken.has(t.id))
        if (next) { leads.push(next.id); taken.add(next.id) }
      }
      break
    }
    alliances.push({ lead, pick })
  }
  return { alliances, log }
}

/**
 * How the drill's computer captains behave: invite the strongest team they
 * may invite (by expected points, e.g. OPR), and as an invited lead accept only
 * if joining beats leading their own alliance with the best team left. Plain
 * and predictable, so the learner can reason about what the others will do.
 */
export function strongestFirst(strength: ReadonlyMap<string, number>, teams: readonly Team[]): SelectionPolicy {
  const s = (id: string) => strength.get(id) ?? 0
  const ranked = [...teams].sort((a, b) => a.rank - b.rank)
  const leads = new Set(ranked.slice(0, allianceCount(ranked.length)).map((t) => t.id))
  const gone = new Set<string>()
  return {
    invite(lead, _no, options) {
      gone.add(lead)
      const best = [...options].sort((a, b) => s(b.id) - s(a.id) || a.rank - b.rank)[0]
      return best ? best.id : null
    },
    accept(team, lead) {
      if (!leads.has(team)) { gone.add(team); return true }
      const left = ranked.filter((t) => t.id !== team && t.id !== lead && !gone.has(t.id) && !leads.has(t.id)).map((t) => s(t.id))
      const own = s(team) + Math.max(0, ...left)
      const ok = s(lead) + s(team) > own
      if (ok) gone.add(team)
      return ok
    },
  }
}
