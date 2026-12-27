// Generated rules-and-scoring items for the FTC drive-coach track (strand R).
// Numbers come from the dated config and the scoring engine; the tests re-check
// every generated answer with the independent recount (check.ts) or a
// separately written count. Wording is our own; rule numbers are cited.

import type { Rng } from '../../engine/rng.ts'
import { dec, type Dec } from '../dec.ts'
import type { Answer, Tier } from '../mental/types.ts'
import { BIOBUZZ as G } from '../../subjects/ftc/biobuzz.ts'
import {
  flowerPoints, nectarAllowed, other, pinMajors, rankingPoints, score, type AllianceState, type Color, type Element, type MatchState, type Robot,
} from '../../subjects/ftc/scoring.ts'

export interface FtcProblem {
  gen: string
  tier: Tier
  prompt: string
  answer: Answer
  /** Item difficulty for the ability model (starting guesses, re-fitted offline). */
  b: number
  /** The worked answer, one line each. */
  steps: string[]
  /** What the item was built from, for the independent re-check. */
  params: Record<string, unknown>
  /** Rules, tables and sections it rests on, for Team Update checks; the competition manual unless doc says the judging process guide. */
  src: { rules?: string[]; tables?: string[]; sections?: string[]; doc?: 'JPG' }
}

export interface FtcGenerator {
  /** Skill id, e.g. "ftc.r3". */
  id: string
  /** Bump when output for a fixed seed changes. */
  v: number
  title: string
  gen(r: Rng, tier: Tier): FtcProblem
}

const B: Record<Tier, number> = { 1: -1.5, 2: -0.5, 3: 0.5 }
const num = (n: number | Dec, places = 0): Answer => ({ kind: 'num', value: typeof n === 'number' ? dec(n) : n, places })
const yes = (v: boolean): Answer => ({ kind: 'yesno', value: v })
const Cap = (c: Color) => (c === 'red' ? 'Red' : 'Blue')
const pl = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
/** Field timer as "1:04". */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const P = G.points

// ---------- R1: what's legal when ----------

function r1(r: Rng, tier: Tier): FtcProblem {
  const open = G.timing.nectarOpens
  if (tier === 1) {
    const late = r.bool()
    const t = late ? r.int(5, 40) : r.int(80, 115)
    return {
      gen: 'ftc.r1', tier, b: B[tier], params: { kind: 'flower', t },
      prompt: `TELEOP, field timer ${clock(t)}. May a robot put its alliance’s NECTAR into a FLOWER now?`,
      answer: yes(t <= open),
      steps: [`NECTAR may go into FLOWERS only once the field timer reaches ${clock(open)} (G410).`, t <= open ? `${clock(t)} is after that, so yes.` : `${clock(t)} is before that: each NECTAR would be a MAJOR FOUL.`],
      src: { rules: ['G410'] },
    }
  }
  if (tier === 2) {
    const t = r.bool() ? r.int(open + 1, open + 9) : r.int(open - 9, open - 1)
    const tips = r.int(0, 3), entered = r.int(0, Math.min(tips, 3))
    const ok = t <= open || entered < tips
    return {
      gen: 'ftc.r1', tier, b: B[tier], params: { kind: 'human', t, tips, entered },
      prompt: `TELEOP, field timer ${clock(t)}. Your alliance has ${pl(tips, 'tip')} so far and your human player has entered ${pl(entered, 'NECTAR', 'NECTAR')}. May they enter one more now without a foul?`,
      answer: yes(ok),
      steps: t <= open
        ? [`From ${clock(open)}, the human player may enter all their remaining NECTAR (G426).`, 'So yes.']
        : [`Before ${clock(open)}, the human player may enter one NECTAR per tip of their alliance’s HIVE (G426).`, entered < tips ? `${tips} tips, ${entered} entered: one more is allowed.` : `${tips} tips and ${entered} already entered: another would be a MINOR FOUL.`],
      src: { rules: ['G426'] },
    }
  }
  // Tier 3: who may control the robot in each phase (G401, G403, G404).
  const phase = r.pick(['auto', 'transition', 'after', 'teleop'] as const)
  const autoEnd = G.timing.teleop
  const t = phase === 'teleop' ? r.int(1, G.timing.endgameWhistle - 1) : phase === 'auto' ? r.int(autoEnd + 1, autoEnd + G.timing.auto - 1) : 0
  const prompt = phase === 'auto'
    ? `AUTO, field timer ${clock(t)}. Your robot is about to hit a wall. May your driver grab the gamepad and steer it away?`
    : phase === 'transition'
    ? 'AUTO has just ended and the field is counting down "3-2-1" before TELEOP. May your drivers start driving now?'
    : phase === 'after'
      ? 'The field timer has just reached 0:00 and your robot is half in the LOADING ZONE. May your driver nudge it fully in?'
      : `TELEOP, field timer ${clock(t)}, train whistle already blown. May your robot still drive into the LOADING ZONE to PARK?`
  return {
    gen: 'ftc.r1', tier, b: B[tier], params: { kind: 'phase', phase, t }, prompt,
    answer: yes(phase === 'teleop'),
    steps: phase === 'auto'
      ? ['During AUTO the drive team may not control the robot or touch the driver station (G401).', 'Pressing stop on the Driver Station is allowed at any time (and for safety); steering is not.']
      : phase === 'transition'
      ? [`The ${G.timing.transition}-second transition between AUTO and TELEOP allows no powered movement (G403).`, 'Drivers may pick up their controllers, but wait for TELEOP to start.']
      : phase === 'after'
        ? ['At 0:00 robots must stop and stay still (G404).', 'PARK is judged at the end of the match, and half in already counts ("at least partly").']
        : [`The final ${G.timing.endgameWhistle} seconds are still TELEOP: driving and PARKING are allowed until 0:00 (G404).`],
    src: phase === 'auto' ? { rules: ['G401'] } : phase === 'transition' ? { rules: ['G403'] } : { rules: ['G404'], sections: ['10.5.4'] },
  }
}

// ---------- match states, described in words ----------

function robots(r: Rng): [Robot, Robot] {
  const one = (): Robot => ({ leave: r.bool(0.8), autoPark: r.bool(0.3), park: r.bool(0.7) })
  return [one(), one()]
}

function alliance(r: Rng, tier: Tier): AllianceState {
  return {
    robots: robots(r), autoTips: r.int(0, 2), teleTips: r.int(0, tier === 3 ? 7 : 4),
    cell: r.int(0, 5), garden: r.int(0, 6), minor: 0, major: 0,
  }
}

/** "both robots LEAVE", "one robot LEAVES", or null for neither. */
const robotLine = (rb: readonly [Robot, Robot], k: keyof Robot, verb: string, rest = ''): string | null => {
  const n = rb.filter((x) => x[k]).length
  return n === 0 ? null : `${n === 2 ? `both robots ${verb}` : `one robot ${verb}S`}${rest}`
}

function describeAuto(a: AllianceState): string[] {
  return [
    robotLine(a.robots, 'leave', 'LEAVE') ?? 'neither robot LEAVES',
    robotLine(a.robots, 'autoPark', 'PARK'),
    a.autoTips ? pl(a.autoTips, 'tip') : 'no tips',
  ].filter((x): x is string => x !== null)
}

function describeTeleop(a: AllianceState): string[] {
  return [
    a.teleTips ? pl(a.teleTips, 'tip') : 'no tips',
    a.cell ? `${pl(a.cell, 'element')} left in its upward CELL` : null,
    a.garden ? `${pl(a.garden, 'element')} in its GARDEN` : null,
    robotLine(a.robots, 'park', 'PARK', ' at the end') ?? 'neither robot PARKS at the end',
  ].filter((x): x is string => x !== null)
}

/** "both robots LEAVE; 1 tip." */
const listed = (parts: string[]) => `${parts.join('; ')}.`

const NAME: Record<Element, string> = { P: 'POLLEN', R: 'red NECTAR', B: 'blue NECTAR' }
const stackText = (f: readonly Element[]) => f.map((e) => NAME[e]).join(', ')

// ---------- R3: score an alliance ----------

function r3(r: Rng, tier: Tier): FtcProblem {
  const color: Color = r.bool() ? 'red' : 'blue'
  const a = alliance(r, tier)
  const o: AllianceState = { ...alliance(r, tier), minor: tier === 3 ? r.int(0, 2) : 0, major: tier === 3 ? r.int(0, 1) : 0 }
  const flower: Element[] = tier === 3 && r.bool(0.6) ? r.shuffle([NECTAR_OF[color], ...Array.from({ length: r.int(1, 3) }, () => 'P' as const)]) : []
  if (tier === 1) { a.teleTips = 0; a.cell = 0; a.garden = 0; a.robots = [{ ...a.robots[0], park: false }, { ...a.robots[1], park: false }] }
  const m: MatchState = { [color]: a, [other(color)]: o, flowers: [flower, [], [], []] } as unknown as MatchState
  const s = score(m, color)
  const lines = [`${Cap(color)} in AUTO: ${listed(describeAuto(a))}`]
  if (tier > 1) lines.push(`${Cap(color)} in TELEOP: ${listed(describeTeleop(a))}`)
  if (flower.length) lines.push(`One FLOWER holds, bottom to top: ${stackText(flower)}. The other FLOWERS are empty.`)
  else if (tier > 1) lines.push('No FLOWER points.')
  if (tier === 3) lines.push(o.minor || o.major ? `${Cap(other(color))} commits ${[o.minor ? pl(o.minor, 'MINOR FOUL') : '', o.major ? pl(o.major, 'MAJOR FOUL') : ''].filter(Boolean).join(' and ')}.` : `${Cap(other(color))} commits no fouls.`)
  const ask = tier === 1 ? `What are ${color}'s AUTO points?` : `What is ${color}'s score?`
  const steps = [`AUTO: LEAVE ${s.leave} + PARK ${s.autoPark} + tips ${s.autoTips} = ${s.auto}.`]
  if (tier > 1) steps.push(`TELEOP: tips ${s.teleTips} + CELL ${s.cell} + FLOWER ${s.flower} + GARDEN ${s.garden} + PARK ${s.park} = ${s.teleop}.`)
  if (tier === 3) steps.push(`Fouls by ${other(color)}: ${s.foul} points to ${color}.`)
  if (tier > 1) steps.push(`Total: ${s.total}.`)
  return {
    gen: 'ftc.r3', tier, b: B[tier], prompt: `${lines.join('\n')}\n${ask}`,
    answer: num(tier === 1 ? s.auto : s.total), steps, params: { color, m }, src: { tables: ['10-2', '10-4'], sections: ['10.5.4'] },
  }
}

const NECTAR_OF: Record<Color, Element> = { red: 'R', blue: 'B' }

// ---------- R4: FLOWER points ----------

function stack(r: Rng, colors: readonly Element[]): Element[] {
  const n = r.int(Math.max(1, colors.length), 5)
  const out: Element[] = [...colors]
  while (out.length < n) out.push('P')
  return r.shuffle(out)
}

function r4(r: Rng, tier: Tier): FtcProblem {
  const ask: Color = r.bool() ? 'red' : 'blue'
  const one = r.pick(['R', 'B'] as const)
  const flowers = tier === 1 ? [stack(r, [one])]
    : tier === 2 ? [stack(r, r.shuffle(['R', 'B'] as const))]
      : [stack(r, r.shuffle(['R', 'B'] as const)), stack(r, [r.pick(['R', 'B'] as const), ...(r.bool() ? [r.pick(['R', 'B'] as const)] : [])])]
  const pts = flowers.map((f) => flowerPoints(f, ask))
  const total = pts.reduce((a, b) => a + b, 0)
  const desc = flowers.map((f, i) => `${flowers.length > 1 ? `FLOWER ${i + 1}` : 'A FLOWER'} holds, bottom to top: ${stackText(f)}.`)
  const steps = flowers.map((f, i) => {
    const nectar = f.filter((e) => e !== 'P')
    const low = nectar[0], high = nectar.at(-1)!
    const col = (e: Element) => (e === 'R' ? 'red' : 'blue')
    const parts = [low === NECTAR_OF[ask] ? `Lowest NECTAR is ${ask}: +${P.flowerBonus}.` : `Lowest NECTAR is ${col(low)}: no bonus for ${ask}.`,
      high === NECTAR_OF[ask] ? `Highest is ${ask}, so ${ask} owns it: ${f.length} elements × ${P.flowerOwned} = ${f.length * P.flowerOwned}.` : `Highest is ${col(high)}, so ${col(high)} owns it.`]
    return `${flowers.length > 1 ? `FLOWER ${i + 1}: ` : ''}${parts.join(' ')} ${pts[i]} for ${ask}.`
  })
  if (flowers.length > 1) steps.push(`Together: ${total}.`)
  return {
    gen: 'ftc.r4', tier, b: B[tier], prompt: `${desc.join('\n')}\nHow many FLOWER points does ${ask} get?`,
    answer: num(total), steps, params: { ask, flowers }, src: { tables: ['10-2'], sections: ['10.5.2'] },
  }
}

// ---------- R5: CELL, GARDEN and PARK at the end ----------

function r5(r: Rng, tier: Tier): FtcProblem {
  const cell = r.int(0, 6), garden = r.int(1, 8)
  const parks = tier === 1 ? 0 : r.int(0, 2)
  const foreign = tier === 3 ? r.int(1, 3) : 0
  const c: Color = r.bool() ? 'red' : 'blue'
  const lines = [`When the match ends, ${c}'s upward CELL holds ${pl(cell, 'element')} and ${c}'s GARDEN holds ${pl(garden + foreign, 'element')}`]
  if (foreign) lines[0] += `, ${foreign} of them ${other(c)} NECTAR that ${other(c)} put there`
  lines[0] += '.'
  if (tier > 1) lines.push(parks === 0 ? `Neither ${c} robot is in its LOADING ZONE.` : parks === 1 ? `One ${c} robot is partly in its LOADING ZONE.` : `Both ${c} robots are in their LOADING ZONE.`)
  const total = cell * P.cell + (garden + foreign) * P.garden + parks * P.park
  const steps = [`CELL: ${cell} × ${P.cell} = ${cell * P.cell}.`, `GARDEN: every element in your own GARDEN counts for you, whoever put it there: ${garden + foreign} × ${P.garden} = ${garden + foreign}.`]
  if (tier > 1) steps.push(`PARK: ${parks} × ${P.park} = ${parks * P.park} ("at least partly in" counts).`)
  steps.push(`Total: ${total}.`)
  return {
    gen: 'ftc.r5', tier, b: B[tier], prompt: `${lines.join('\n')}\nHow many points do these give ${c}?`,
    answer: num(total), steps, params: { cell, garden: garden + foreign, parks }, src: { tables: ['10-2'], sections: ['10.5.3', '10.5.4'] },
  }
}

// ---------- R6: ranking points ----------

function r6(r: Rng, tier: Tier): FtcProblem {
  const c: Color = r.bool() ? 'red' : 'blue'
  const a = alliance(r, 3), o = alliance(r, 3)
  if (tier === 1) { a.robots = [{ leave: false, autoPark: false, park: false }, { leave: true, autoPark: false, park: false }]; a.autoTips = 0; a.teleTips = r.int(0, 3) }
  if (tier === 2) { a.teleTips = Math.min(a.teleTips, 3 - a.autoTips) }
  const m = { [c]: a, [other(c)]: o, flowers: [[], [], [], []] } as unknown as MatchState
  const me = score(m, c), them = score(m, other(c)), rp = rankingPoints(m, c)
  const lp = me.leave + me.autoPark + me.park
  const tips = a.autoTips + a.teleTips
  const pol = Number(rp.pollinator1) + Number(rp.pollinator2)
  const prompt = [`Final score: ${c} ${me.total}, ${other(c)} ${them.total}.`,
    `${Cap(c)} scored ${lp} points from LEAVE and PARK (AUTO and end of match together) and made ${pl(tips, 'tip')} in all.`,
    `How many ranking points does ${c} earn?`].join('\n')
  const steps = [
    `Result: ${me.total > them.total ? `a win, ${G.rp.win}` : me.total === them.total ? `a tie, ${G.rp.tie}` : 'a loss, 0'}.`,
    `SWARM needs ${G.rp.swarm} from LEAVE and PARK: ${lp}, so ${rp.swarm ? '+1' : 'no'}.`,
    `POLLINATOR needs ${G.rp.pollinator1} tips for one RP and ${G.rp.pollinator2} for a second: ${pl(tips, 'tip')}, so ${pol ? `+${pol}` : 'none'}.`,
    `Total: ${rp.total}.`,
  ]
  return { gen: 'ftc.r6', tier, b: B[tier], prompt, answer: num(rp.total), steps, params: { c, m }, src: { tables: ['10-2', '10-3'], sections: ['10.5.4'] } }
}

// ---------- R7: ranking score and tiebreakers ----------

function r7(r: Rng, tier: Tier): FtcProblem {
  if (tier < 3) {
    const n = r.int(4, 6)
    const rps = Array.from({ length: n }, () => r.int(0, 6))
    const sur = tier === 2 ? r.int(0, n - 1) : -1
    const counted = rps.filter((_, i) => i !== sur)
    const sum = counted.reduce((a, b) => a + b, 0)
    // Keep to averages with at most 2 decimal places, so the typed answer is exact.
    if ((sum * 100) % counted.length !== 0) return r7(r, tier)
    const value = dec((sum / counted.length).toFixed(2))
    const shown = rps.map((x, i) => (i === sur ? `${x} (a surrogate match)` : String(x))).join(', ')
    return {
      gen: 'ftc.r7', tier, b: B[tier],
      prompt: `A team’s ranking points in its qualification matches: ${shown}.\nWhat is its ranking score?`,
      answer: num(value, 2),
      steps: [`Ranking score is the average ranking points per match${sur >= 0 ? ', leaving out surrogate matches' : ''} (Table 13-1).`, `${counted.join(' + ')} = ${sum}; ${sum} ÷ ${counted.length} = ${(sum / counted.length).toString()}.`],
      params: { rps, sur }, src: { tables: ['13-1'], sections: ['13.6.3'] },
    }
  }
  // Tier 3: equal ranking scores; the tiebreakers decide.
  const rs = (r.int(8, 20) / 4).toFixed(2)
  const npA = r.int(40, 90), sameNp = r.bool(0.5)
  const npB = sameNp ? npA : npA + r.pick([-7, -3, 2, 5])
  const tipsA = r.int(1, 5), tipsB = sameNp ? tipsA + r.pick([-1, 1]) : r.int(1, 5)
  const aAbove = npA !== npB ? npA > npB : tipsA > tipsB
  return {
    gen: 'ftc.r7', tier, b: B[tier],
    prompt: [`Teams A and B both have a ranking score of ${rs}.`, `A averages ${npA} match points without foul points and ${pl(tipsA, 'tip')}; B averages ${npB} and ${pl(tipsB, 'tip')}.`, 'Does A rank above B?'].join('\n'),
    answer: yes(aAbove),
    steps: ['Ties on ranking score go to the higher average match points without fouls, then more average tips, then AUTO points (Table 13-1).',
      npA !== npB ? `${npA} vs ${npB}: ${aAbove ? 'A' : 'B'} is higher, so ${aAbove ? 'yes' : 'no'}.` : `Points tie at ${npA}; tips ${tipsA} vs ${tipsB}: ${aAbove ? 'yes' : 'no'}.`],
    params: { npA, npB, tipsA, tipsB }, src: { tables: ['13-1'] },
  }
}

// ---------- R8: NECTAR the human player may enter ----------

function r8(r: Rng, tier: Tier): FtcProblem {
  const open = G.timing.nectarOpens
  const t = tier === 3 && r.bool() ? r.int(10, open - 1) : r.int(open + 1, 115)
  const tips = r.int(tier === 1 ? 1 : 0, tier === 1 ? 3 : 7)
  const entered = tier === 1 ? 0 : r.int(0, Math.min(tips, G.nectar.inArea))
  const allowed = nectarAllowed(t, tips, entered)
  return {
    gen: 'ftc.r8', tier, b: B[tier],
    prompt: `TELEOP, field timer ${clock(t)}. Your alliance has ${pl(tips, 'tip')} (AUTO included) and your human player has entered ${pl(entered, 'NECTAR', 'NECTAR')} of their ${G.nectar.inArea}.\nHow many more may they enter right now without a foul?`,
    answer: num(allowed),
    steps: t <= open
      ? [`From ${clock(open)} the human player may enter all their remaining NECTAR (G426).`, `${G.nectar.inArea} − ${entered} = ${allowed}.`]
      : [`Before ${clock(open)}: one NECTAR per tip of their HIVE (G426), out of the ${G.nectar.inArea} they hold.`, `${pl(tips, 'tip')} − ${entered} entered = ${tips - entered}${tips - entered > G.nectar.inArea - entered ? `, but only ${G.nectar.inArea - entered} are left, so ${allowed}` : ''}.`, 'Each one over is a MINOR FOUL.'],
    params: { t, tips, entered }, src: { rules: ['G426'] },
  }
}

// ---------- R9: pin fouls ----------

/** Pin lengths that aren't whole multiples of 3 seconds, where the rule's wording leaves no doubt. */
function pinLength(r: Rng, lo: number, hi: number): number {
  let s = r.int(lo, hi)
  while (s % G.pinSeconds === 0) s = r.int(lo, hi)
  return s
}

function r9(r: Rng, tier: Tier): FtcProblem {
  const len = pinLength(r, 2, tier === 1 ? 20 : 17)
  const against = r.pick(['against the perimeter wall', 'against the HIVE', 'against a FLOWER wall', 'in a corner'])
  const start = r.int(len + 5, 115)
  const majors = pinMajors(len)
  const rule = `A pin may last ${G.pinSeconds} seconds; past that it’s a MAJOR FOUL, and another for every further ${G.pinSeconds} seconds it isn’t corrected (G421).`
  if (tier === 1) {
    return {
      gen: 'ftc.r9', tier, b: B[tier], prompt: `Your robot pins an opponent ${against} for ${len} seconds before backing off.\nHow many MAJOR FOULS is that?`,
      answer: num(majors), steps: [rule, `${len} s → ${majors}.`], params: { len }, src: { rules: ['G421'] },
    }
  }
  const minors = tier === 3 ? r.int(1, 2) : 0
  const pts = majors * G.fouls.major + minors * G.fouls.minor
  return {
    gen: 'ftc.r9', tier, b: B[tier],
    prompt: `In TELEOP your robot pins an opponent ${against} from field timer ${clock(start)} to ${clock(start - len)}${minors ? `, and your human player is called for ${pl(minors, 'MINOR FOUL')}` : ''}.\nHow many points does the other alliance get from your fouls?`,
    answer: num(pts),
    steps: [`The timer counts down: ${clock(start)} − ${clock(start - len)} = ${len} seconds.`, rule, `${majors} MAJOR × ${G.fouls.major} = ${majors * G.fouls.major}${minors ? `; ${minors} MINOR × ${G.fouls.minor} = ${minors * G.fouls.minor}` : ''}.`, `Total: ${pts}.`],
    params: { len, minors }, src: { rules: ['G421'], tables: ['10-4'] },
  }
}

export const RULES: readonly FtcGenerator[] = [
  { id: 'ftc.r1', v: 1, title: 'What’s legal when', gen: r1 },
  { id: 'ftc.r3', v: 1, title: 'Score an alliance', gen: r3 },
  { id: 'ftc.r4', v: 1, title: 'FLOWER points', gen: r4 },
  { id: 'ftc.r5', v: 1, title: 'CELL, GARDEN and PARK', gen: r5 },
  { id: 'ftc.r6', v: 1, title: 'Ranking points', gen: r6 },
  { id: 'ftc.r7', v: 1, title: 'Ranking score and tiebreakers', gen: r7 },
  { id: 'ftc.r8', v: 1, title: 'NECTAR the human player may enter', gen: r8 },
  { id: 'ftc.r9', v: 1, title: 'Pin fouls', gen: r9 },
]
