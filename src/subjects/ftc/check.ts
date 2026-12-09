// An independent recount of a match, for checking generated scoring items.
// It shares only the config with scoring.ts: it walks each FLOWER from the top
// for the owner and from the bottom for the bonus, and adds robot points per
// robot rather than per achievement.

import { BIOBUZZ, type Config } from './biobuzz.ts'
import type { Color, MatchState } from './scoring.ts'

export function recount(m: MatchState, color: Color, cfg: Config = BIOBUZZ): number {
  const mine = color === 'red' ? 'R' : 'B'
  const opp = color === 'red' ? m.blue : m.red
  const a = m[color]
  let total = 0
  for (const r of a.robots) {
    if (r.leave) total += cfg.points.leave
    if (r.autoPark) total += cfg.points.autoPark
    if (r.park) total += cfg.points.park
  }
  total += (a.autoTips + a.teleTips) * cfg.points.tip
  total += a.cell * cfg.points.cell + a.garden * cfg.points.garden
  for (const f of m.flowers) {
    let top: string | null = null
    for (let i = f.length - 1; i >= 0 && top === null; i--) if (f[i] !== 'P') top = f[i]
    let bottom: string | null = null
    for (let i = 0; i < f.length && bottom === null; i++) if (f[i] !== 'P') bottom = f[i]
    if (top === mine) total += f.length * cfg.points.flowerOwned
    if (bottom === mine) total += cfg.points.flowerBonus
  }
  total += opp.minor * cfg.fouls.minor + opp.major * cfg.fouls.major
  return total
}

/** The pin count, second by second: a MAJOR at each moment the uncorrected pin has run another 3 seconds past the first 3. */
export function recountPin(seconds: number, cfg: Config = BIOBUZZ): number {
  let majors = 0
  // Whole seconds: the first MAJOR in second 4, then seconds 7, 10, 13...
  for (let t = cfg.pinSeconds + 1; t <= Math.ceil(seconds); t++) if ((t - cfg.pinSeconds - 1) % cfg.pinSeconds === 0) majors++
  return majors
}
