// The match-scoring engine for the 2026-27 game. Code-generated scoring
// items are built from it and checked against check.ts, which computes the
// same numbers a different way. The formulas reproduced every field of 3,830
// real alliance-match breakdowns in the research run.

import { BIOBUZZ, type Config } from './biobuzz.ts'

export type Color = 'red' | 'blue'
/** P is POLLEN; R and B are red and blue NECTAR. */
export type Element = 'P' | 'R' | 'B'

export interface Robot {
  /** No longer touching the perimeter wall when AUTO ends. */
  leave: boolean
  /** At least partly in its own LOADING ZONE when AUTO ends. */
  autoPark: boolean
  /** At least partly in its own LOADING ZONE when the match ends. */
  park: boolean
}

export interface AllianceState {
  robots: readonly [Robot, Robot]
  autoTips: number
  teleTips: number
  /** Elements left in this alliance's upward-facing CELL at the end. */
  cell: number
  /** Elements in this alliance's own GARDEN at the end. */
  garden: number
  /** Fouls this alliance committed; their points go to the other alliance. */
  minor: number
  major: number
}

export interface MatchState {
  red: AllianceState
  blue: AllianceState
  /** The four FLOWERS' scoring volumes, each listed bottom to top. */
  flowers: readonly (readonly Element[])[]
}

export interface Breakdown {
  leave: number
  autoPark: number
  autoTips: number
  auto: number
  teleTips: number
  cell: number
  flower: number
  garden: number
  park: number
  teleop: number
  /** Points from the other alliance's fouls. */
  foul: number
  total: number
}

export const NECTAR: Record<Color, Element> = { red: 'R', blue: 'B' }
export const other = (c: Color): Color => (c === 'red' ? 'blue' : 'red')

/** One FLOWER's points for one alliance: the bonus when its NECTAR is lowest, every element at 2 when its NECTAR is highest. */
export function flowerPoints(stack: readonly Element[], color: Color, cfg: Config = BIOBUZZ): number {
  const mine = NECTAR[color]
  const nectar = stack.filter((e) => e !== 'P')
  if (nectar.length === 0) return 0
  let pts = 0
  if (nectar[0] === mine) pts += cfg.points.flowerBonus
  if (nectar[nectar.length - 1] === mine) pts += cfg.points.flowerOwned * stack.length
  return pts
}

export function score(m: MatchState, color: Color, cfg: Config = BIOBUZZ): Breakdown {
  const a = m[color], o = m[other(color)], p = cfg.points
  const leave = a.robots.filter((r) => r.leave).length * p.leave
  const autoPark = a.robots.filter((r) => r.autoPark).length * p.autoPark
  const autoTips = a.autoTips * p.tip
  const teleTips = a.teleTips * p.tip
  const cell = a.cell * p.cell
  const flower = m.flowers.reduce((s, f) => s + flowerPoints(f, color, cfg), 0)
  const garden = a.garden * p.garden
  const park = a.robots.filter((r) => r.park).length * p.park
  const auto = leave + autoPark + autoTips
  const teleop = teleTips + cell + flower + garden + park
  const foul = o.minor * cfg.fouls.minor + o.major * cfg.fouls.major
  return { leave, autoPark, autoTips, auto, teleTips, cell, flower, garden, park, teleop, foul, total: auto + teleop + foul }
}

export interface RankingPoints {
  swarm: boolean
  pollinator1: boolean
  pollinator2: boolean
  /** 3 for a win, 1 for a tie, 0 for a loss. */
  result: number
  total: number
}

/** Qualification ranking points for one alliance (at most 6). */
export function rankingPoints(m: MatchState, color: Color, cfg: Config = BIOBUZZ): RankingPoints {
  const me = score(m, color, cfg), them = score(m, other(color), cfg)
  const a = m[color]
  const swarm = me.leave + me.autoPark + me.park >= cfg.rp.swarm
  const tips = a.autoTips + a.teleTips
  const pollinator1 = tips >= cfg.rp.pollinator1
  const pollinator2 = tips >= cfg.rp.pollinator2
  const result = me.total > them.total ? cfg.rp.win : me.total === them.total ? cfg.rp.tie : 0
  return { swarm, pollinator1, pollinator2, result, total: result + Number(swarm) + Number(pollinator1) + Number(pollinator2) }
}

/**
 * MAJOR FOULS for one pin that lasted `seconds` uncorrected (G421): none up to
 * the 3-count, one when it runs past it, and one more for every further 3
 * seconds past that. This is the rule's wording; how a referee counts at
 * exactly 6, 9, 12... seconds is their call, so items avoid multiples of 3.
 */
export function pinMajors(seconds: number, cfg: Config = BIOBUZZ): number {
  const n = cfg.pinSeconds
  return seconds <= n ? 0 : Math.ceil((seconds - n) / n)
}

/**
 * NECTAR the human player may still enter without a foul (G426): before the
 * field timer reaches 1:00 in TELEOP, one per tip of their own alliance's
 * HIVE (AUTO tips included), less what they've entered; from 1:00, everything
 * left in their supply. `timer` is the TELEOP field timer in seconds.
 */
export function nectarAllowed(timer: number, tips: number, entered: number, cfg: Config = BIOBUZZ): number {
  const left = cfg.nectar.inArea - entered
  if (timer <= cfg.timing.nectarOpens) return Math.max(0, left)
  return Math.max(0, Math.min(left, tips - entered))
}
