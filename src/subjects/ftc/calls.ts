// The drive coach's callouts and the timed-calls drill. The team has no
// callout words yet, so this is a starter list for the learner to propose:
// 1-3 words, say who and what, and use field-fixed directions (never "left"
// and "right", which flip between the coach and the drivers).
//
// The drill plays a generated TELEOP: the field timer counts down, things
// happen, and the coach makes the call inside a short window. Recording comes
// first; where speech recognition works, the call's keywords are spotted.

import type { Rng } from '../../engine/rng.ts'
import { BIOBUZZ as G } from './biobuzz.ts'

export interface Callout {
  id: string
  /** What the coach says. */
  say: string
  /** When to say it, in plain words. */
  when: string
  /** Words that count as making this call (lowercase). */
  keys: readonly string[]
}

export const CALLOUTS: readonly Callout[] = [
  { id: 'tip-now', say: 'Tip now', when: 'The CELL is loaded enough to tip the HIVE: launch now.', keys: ['tip'] },
  { id: 'reload', say: 'Reload', when: 'Head back to the LOADING ZONE for more elements.', keys: ['reload', 'load'] },
  { id: 'last-cycle', say: 'Last cycle', when: 'There’s time for exactly one more tip cycle and a PARK.', keys: ['last'] },
  { id: 'park-now', say: 'Park now', when: 'Go to the LOADING ZONE and stay at least partly in it.', keys: ['park'] },
  { id: 'back-off', say: 'Back off', when: 'You’re holding an opponent: separate before the 3-count.', keys: ['back', 'off'] },
  { id: 'defender', say: 'Defender audience side', when: 'An opponent is defending; name where it is from the field (audience side, far side, our wall, their wall).', keys: ['defender'] },
  { id: 'nectar-in', say: 'Nectar in', when: 'Human player: a tip just landed, so one more NECTAR may go in (before 1:00).', keys: ['nectar'] },
  { id: 'one-minute', say: 'One minute', when: 'The field timer hit 1:00: NECTAR may go into FLOWERS, and all remaining NECTAR may be entered.', keys: ['minute'] },
  { id: 'twenty', say: 'Twenty', when: 'The train whistle: 20 seconds left. Finish this cycle or park.', keys: ['twenty', '20'] },
  { id: 'partner-down', say: 'Partner down', when: 'Our partner has stalled or tipped over: switch to the plan for one robot.', keys: ['partner'] },
  { id: 'plan-b', say: 'Plan B', when: 'Switch to the backup plan you agreed before the match.', keys: ['plan', 'b'] },
  { id: 'hold', say: 'Hold', when: 'Stop and wait where you are (traffic, a pin risk, or the partner is in the way).', keys: ['hold'] },
  { id: 'stop', say: 'Stop', when: 'Stop the robot now: safety, or the match has ended.', keys: ['stop'] },
  { id: 'good-tip', say: 'Good tip', when: 'Confirm a tip landed (closes the loop on "Tip now").', keys: ['good'] },
  { id: 'copy', say: 'Copy', when: 'Driver’s reply: heard and doing it.', keys: ['copy'] },
]

const byId = new Map(CALLOUTS.map((c) => [c.id, c]))

export type EventKind = 'loaded' | 'tipped' | 'minute' | 'whistle' | 'lastCycle' | 'defender' | 'pin' | 'partnerDown' | 'end'

export interface DrillEvent {
  /** TELEOP field timer, seconds left, when it happens. */
  at: number
  kind: EventKind
  /** What the coach sees, shown or played as it happens. */
  cue: string
  /** The expected callout's id. */
  call: string
  /** The words to say this time ("Defender far side"). */
  say: string
  /** Seconds allowed to make the call. */
  window: number
}

const WINDOW = 3

/**
 * A TELEOP for the drill. `cycleS` is the robot's real tip cycle (load,
 * drive, launch) and `parkS` the time to drive to the LOADING ZONE; the "last
 * cycle" call comes when exactly one more cycle and a PARK fit.
 */
export function drillTimeline(r: Rng, cycleS: number, parkS = 6): DrillEvent[] {
  const ev: DrillEvent[] = []
  const add = (at: number, kind: EventKind, cue: string, call: string, say = byId.get(call)!.say) => ev.push({ at, kind, cue, call, say, window: WINDOW })
  const teleop = G.timing.teleop
  // The last moment a full cycle plus a park still fits.
  const lastCycleAt = cycleS + parkS
  let t = teleop - r.int(2, 6)
  let tips = 0
  while (t - cycleS > lastCycleAt) {
    t -= cycleS
    add(t + WINDOW, 'loaded', 'The robot has a full load at the HIVE.', 'tip-now')
    add(t, 'tipped', 'The HIVE tips.', tips < G.nectar.inArea && t > G.timing.nectarOpens ? 'nectar-in' : 'good-tip')
    tips++
  }
  add(G.timing.nectarOpens, 'minute', 'The field timer shows 1:00 (the chime).', 'one-minute')
  add(G.timing.endgameWhistle, 'whistle', 'The train whistle.', 'twenty')
  add(lastCycleAt, 'lastCycle', 'Time check: one cycle and a park left.', 'last-cycle')
  add(parkS, 'end', `${parkS} seconds left, robot away from the LOADING ZONE.`, 'park-now')
  // One surprise, somewhere in the middle of the match.
  const s = r.pick(['defender', 'pin', 'partnerDown'] as const)
  const at = r.int(lastCycleAt + 8, teleop - 15)
  if (s === 'defender') {
    const side = r.pick(['audience side', 'far side'])
    add(at, s, `An opponent parks itself between your robot and the HIVE, on the ${side}.`, 'defender', `Defender ${side}`)
  } else if (s === 'pin') add(at, s, 'Your robot is pressing an opponent against the wall; the referee starts counting.', 'back-off')
  else add(at, s, 'Your partner’s robot stops moving.', 'partner-down')
  return dedupe(ev.sort((a, b) => b.at - a.at))
}

/** Two calls can't share a window: keep the earlier-listed one and drop the clash. */
function dedupe(ev: DrillEvent[]): DrillEvent[] {
  const out: DrillEvent[] = []
  for (const e of ev) if (!out.some((o) => Math.abs(o.at - e.at) < WINDOW)) out.push(e)
  return out
}

/** Did a spoken (transcribed) call match? Any of the callout's keywords counts. */
export function heard(call: string, transcript: string): boolean {
  const c = byId.get(call)
  if (!c) return false
  const words = transcript.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/)
  return c.keys.some((k) => words.includes(k))
}
