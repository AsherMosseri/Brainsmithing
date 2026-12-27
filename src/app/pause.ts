// The longest pause in a take, from how loud it was twenty times a second. It says
// nothing unless talking and not talking stand well apart: in a noisy room, or
// from someone who never stopped, any number would be a guess.

import type { Level } from './recorder.ts'

export interface Pause { ms: number; at: number }

/** Talking has to be this much louder than the room, in decibels. */
const APART_DB = 18
/** Shorter than this isn't worth a word. */
export const SHORTEST_MS = 1500
/** A sound shorter than this in the middle of a pause is a chair, and doesn't end it. */
const BLIP_MS = 120
/** A gap this long between two readings is one the browser skipped, so nothing is known about it. */
const SKIPPED_MS = 400

const db = (v: number) => 20 * Math.log10(Math.max(v, 1e-4))

/** The longest stretch without talking that has talking on both sides, and when it began. Null when it can't be told, or there wasn't one. */
export function longestPause(levels: readonly Level[]): Pause | null {
  if (levels.length < 60) return null
  const loud = levels.map((x) => db(x.v)), order = [...loud].sort((a, b) => a - b), at = (p: number) => order[Math.floor(p * (order.length - 1))]
  const room = at(0.05), talk = at(0.8)
  if (talk - room < APART_DB) return null
  if (levels.some((x, i) => i > 0 && x.t - levels[i - 1].t > SKIPPED_MS)) return null
  const line = room + (talk - room) * 0.4
  // Stretches of talking, with the blips left out.
  const spoke: { from: number; to: number }[] = []
  let from: number | null = null
  levels.forEach((x, i) => {
    if (loud[i] >= line) { from ??= x.t; return }
    if (from !== null && x.t - from >= BLIP_MS) spoke.push({ from, to: x.t })
    from = null
  })
  if (from !== null) spoke.push({ from, to: levels.at(-1)!.t })
  let best: Pause | null = null
  for (let i = 1; i < spoke.length; i++) {
    const ms = spoke[i].from - spoke[i - 1].to
    if (ms >= SHORTEST_MS && (!best || ms > best.ms)) best = { ms, at: spoke[i - 1].to }
  }
  return best
}
