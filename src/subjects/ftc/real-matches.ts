// Calling real matches (skill S4): a played qualification match from the
// team's event on FTCScout, each team's OPR, and the call before the result
// shows: favoured, toss-up or underdog. Then the real score. The OPRs are the
// event's final ones, so they include the match itself: said on screen. Each
// call is an Elo-only attempt (no card); the screen is a Coach drill, so it
// never discards a paused session.

import { call, TOSS_UP } from '../../gen/ftc/strategy.ts'
import type { NewEv } from '../../sync/events.ts'

export const SKILL = 'ftc.s4'
export const GEN = 'ftc.s4@live'

export type Call = ReturnType<typeof call>
export const CALLS: readonly { id: Call; label: string }[] = [
  { id: 'favoured', label: 'Favoured' },
  { id: 'toss-up', label: 'Toss-up' },
  { id: 'underdog', label: 'Underdog' },
]

export interface RealMatch {
  /** The qualification match number (FTCScout's id for a qualification match). */
  id: number
  red: string[]
  blue: string[]
  /** Scores before fouls. */
  redScore: number
  blueScore: number
}

const obj = (x: unknown): Record<string, unknown> | null => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : null)
const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null)

/** Played qualification matches with both alliances and both scores, in match order. */
export function parseMatches(raw: unknown): RealMatch[] {
  if (!Array.isArray(raw)) return []
  const out: RealMatch[] = []
  for (const r of raw) {
    const m = obj(r), sc = obj(m?.scores), id = num(m?.id)
    if (!m || id === null || m.hasBeenPlayed !== true || m.tournamentLevel !== 'Quals' || !sc || !Array.isArray(m.teams)) continue
    const side = (s: 'Red' | 'Blue') => (m.teams as unknown[]).map(obj).filter((t) => t?.alliance === s).map((t) => num(t!.teamNumber))
    const red = side('Red'), blue = side('Blue')
    const rs = num(obj(sc.red)?.totalPointsNp), bs = num(obj(sc.blue)?.totalPointsNp)
    if (!red.length || !blue.length || red.includes(null) || blue.includes(null) || rs === null || bs === null) continue
    out.push({ id, red: red.map(String), blue: blue.map(String), redScore: rs, blueScore: bs })
  }
  return out.sort((a, b) => a.id - b.id)
}

const r1 = (x: number) => Math.round(x * 10) / 10

export interface Question {
  match: RealMatch
  /** The side the call is made for: the learner's team's, else Red. */
  side: 'Red' | 'Blue'
  ours: boolean
  us: { team: string; opr: number }[]
  them: { team: string; opr: number }[]
  usSum: number
  themSum: number
  /** Predicted margin for `side`, from the OPRs as shown (one decimal). */
  margin: number
  answer: Call
}

/** The question for a match, or null if a team in it has no OPR. */
export function question(m: RealMatch, oprs: ReadonlyMap<string, number>, team: string | null): Question | null {
  const ours = team !== null && (m.red.includes(team) || m.blue.includes(team))
  const side = ours && m.blue.includes(team!) ? 'Blue' : 'Red'
  const list = (ts: string[]) => ts.map((t) => ({ team: t, opr: oprs.has(t) ? r1(oprs.get(t)!) : NaN }))
  const us = list(side === 'Red' ? m.red : m.blue), them = list(side === 'Red' ? m.blue : m.red)
  if ([...us, ...them].some((t) => Number.isNaN(t.opr))) return null
  const usSum = r1(us.reduce((s, t) => s + t.opr, 0)), themSum = r1(them.reduce((s, t) => s + t.opr, 0))
  const margin = r1(usSum - themSum)
  return { match: m, side, ours, us, them, usSum, themSum, margin, answer: call(margin) }
}

const one = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
/** One decimal, with a true minus sign. */
export const oneDp = (x: number) => one.format(x).replace('-', '−')
const signed = (x: number) => (x > 0 ? `+${oneDp(x)}` : oneDp(x))
const other = (s: 'Red' | 'Blue') => (s === 'Red' ? 'Blue' : 'Red')

/** Who the call is for, as the question says it. */
export const sideName = (q: Question) => (q.ours ? `Your alliance (${q.side})` : q.side)

/** The working, after the call. */
export function steps(q: Question): string[] {
  const sum = (ts: { opr: number }[], total: number) => `${ts.map((t) => oneDp(t.opr)).join(' + ')} = ${oneDp(total)}`
  const why = q.answer === 'favoured' ? `more than ${TOSS_UP}: favoured` : q.answer === 'underdog' ? `behind by more than ${TOSS_UP}: an underdog` : `within ${TOSS_UP} either way: a toss-up`
  return [
    `${q.side}: ${sum(q.us, q.usSum)}. ${other(q.side)}: ${sum(q.them, q.themSum)}.`,
    `A predicted margin of ${signed(q.margin)} for ${q.side}, ${why}.`,
  ]
}

/** The real result, and whether OPR saw it coming. */
export function result(q: Question): string {
  const m = q.match
  const mine = q.side === 'Red' ? m.redScore : m.blueScore, theirs = q.side === 'Red' ? m.blueScore : m.redScore
  const score = `The real score before fouls: Red ${m.redScore}, Blue ${m.blueScore}.`
  if (mine === theirs) return `${score} A tie.`
  const won = mine > theirs
  const by = Math.abs(mine - theirs)
  const how = q.answer === 'toss-up' ? `A toss-up, and ${q.side} ${won ? 'won' : 'lost'} by ${by}.`
    : (q.answer === 'favoured') === won ? `${q.side} ${won ? 'won' : 'lost'} by ${by}, as OPR said.`
    : `An upset: ${q.side} ${won ? 'won' : 'lost'} by ${by}.`
  return `${score} ${how}`
}

/** The prompt as recorded: the match and the OPRs shown. */
export function promptOf(q: Question): string {
  const list = (ts: { team: string; opr: number }[]) => ts.map((t) => `${t.team} (${oneDp(t.opr)})`).join(' + ')
  return `Qualification match ${q.match.id}: ${q.side} ${list(q.us)} vs ${other(q.side)} ${list(q.them)}. Going in, ${q.side} was`
}

/** The attempt to record: Elo only, never a card. */
export function attemptOf(q: Question, resp: Call, ms: number, code: string): NewEv {
  return {
    k: 'at', skill: SKILL, gen: GEN, seed: q.match.id, tier: 1, prompt: `${code} ${promptOf(q)}`, ans: q.answer, resp, ok: resp === q.answer,
    ms: Math.max(0, Math.round(ms)), b: 0, g: null, blk: 'drill',
  }
}

/** A fresh order for the matches, each once. */
export function shuffled<T>(xs: readonly T[], rand: () => number = Math.random): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
