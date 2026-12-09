// Live event data from FTCScout's public REST API (no key; it allows calls
// from any site). Read-only and cached briefly, since its own cache headers
// allow 2 minutes. Shapes are checked loosely: anything unexpected is skipped,
// never thrown into a drill. The team number comes from settings, never code.

import type { AllianceScore } from './opr.ts'
import type { Team } from './selection.ts'

export const SCOUT = 'https://api.ftcscout.org/rest/v1'
const TTL_MS = 2 * 60_000

type Fetcher = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>

const cache = new Map<string, { at: number; data: unknown }>()

/** GET a path under the API, cached for 2 minutes. */
export async function scoutGet(path: string, now = Date.now(), get: Fetcher = (u) => fetch(u)): Promise<unknown> {
  const hit = cache.get(path)
  if (hit && now - hit.at < TTL_MS) return hit.data
  const res = await get(`${SCOUT}${path}`)
  if (!res.ok) throw new Error(`FTCScout ${res.status} for ${path}`)
  const data = await res.json()
  cache.set(path, { at: now, data })
  return data
}

export function clearScoutCache(): void { cache.clear() }

const obj = (x: unknown): Record<string, unknown> | null => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : null)
const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null)
const str = (x: unknown): string | null => (typeof x === 'string' ? x : null)

export interface ScoutEvent {
  code: string
  name: string
  type: string
  start: string
  end: string
  remote: boolean
  hybrid: boolean
}

export function parseEvents(raw: unknown): ScoutEvent[] {
  if (!Array.isArray(raw)) return []
  const out: ScoutEvent[] = []
  for (const r of raw) {
    const o = obj(r)
    const code = str(o?.code), name = str(o?.name), start = str(o?.start), end = str(o?.end)
    if (!o || !code || !name || !start || !end) continue
    out.push({ code, name, type: str(o.type) ?? '', start, end, remote: o.remote === true, hybrid: o.hybrid === true })
  }
  return out.sort((a, b) => a.start.localeCompare(b.start) || a.code.localeCompare(b.code))
}

export interface ScoutTeamStats {
  team: string
  rank: number
  /** Ranking score (average RP). */
  rp: number
  wins: number
  losses: number
  ties: number
  played: number
  /** OPR on points without fouls. */
  opr: number
  /** Average alliance score without fouls in this team's matches. */
  avg: number
  /** OPR on tips, and on LEAVE + PARK points (for SWARM). */
  oprTips: number
  oprSwarm: number
}

export function parseTeams(raw: unknown): ScoutTeamStats[] {
  if (!Array.isArray(raw)) return []
  const out: ScoutTeamStats[] = []
  for (const r of raw) {
    const o = obj(r), s = obj(o?.stats), opr = obj(s?.opr), avg = obj(s?.avg)
    const n = num(o?.teamNumber), rank = num(s?.rank)
    if (n === null || rank === null || !opr || !avg) continue
    const v = (x: unknown) => num(x) ?? 0
    out.push({
      team: String(n), rank, rp: v(s?.rp), wins: v(s?.wins), losses: v(s?.losses), ties: v(s?.ties), played: v(s?.qualMatchesPlayed),
      opr: v(opr.totalPointsNp), avg: v(avg.totalPointsNp), oprTips: v(opr.tips),
      oprSwarm: v(opr.autoLeavePoints) + v(opr.autoParkPoints) + v(opr.dcParkPoints),
    })
  }
  return out.sort((a, b) => a.rank - b.rank)
}

/**
 * Played qualification matches as alliance scores without fouls (for OPR by
 * hand or by fit). Every scheduled team counts, surrogates and robots that
 * never took the field included: that is how FTCScout fits its OPR, so the
 * drill's numbers match the site exactly (checked on a real event).
 */
export function parseAllianceScores(raw: unknown): AllianceScore[] {
  if (!Array.isArray(raw)) return []
  const out: AllianceScore[] = []
  for (const r of raw) {
    const m = obj(r), sc = obj(m?.scores)
    if (!m || m.hasBeenPlayed !== true || m.tournamentLevel !== 'Quals' || !sc || !Array.isArray(m.teams)) continue
    for (const side of ['Red', 'Blue'] as const) {
      const pts = num(obj(sc[side.toLowerCase()])?.totalPointsNp)
      const teams = (m.teams as unknown[]).map(obj).filter((t) => t && t.alliance === side).map((t) => String(num(t!.teamNumber)))
      if (pts === null || teams.length === 0 || teams.includes('null')) continue
      out.push({ teams, score: pts })
    }
  }
  return out
}

export const asSelectionTeams = (stats: readonly ScoutTeamStats[]): Team[] => stats.map((s) => ({ id: s.team, rank: s.rank }))
export const strengths = (stats: readonly ScoutTeamStats[]): Map<string, number> => new Map(stats.map((s) => [s.team, s.opr]))

export const eventsPath = (season: number, region: string) => `/events/search/${season}?region=${encodeURIComponent(region)}`
export const teamsPath = (season: number, code: string) => `/events/${season}/${encodeURIComponent(code)}/teams`
export const matchesPath = (season: number, code: string) => `/events/${season}/${encodeURIComponent(code)}/matches`
