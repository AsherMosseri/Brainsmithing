// Generated strategy items (strand S): predicting scores from OPR, calling a
// match favoured or not, OPR by hand on a round robin, the SWARM ranking
// point, and planning tips against the clock with the robot's real cycle time.
// Synthetic numbers here; the live drills feed the same shapes from FTCScout.

import type { Rng } from '../../engine/rng.ts'
import { dec } from '../dec.ts'
import type { Tier } from '../mental/types.ts'
import { BIOBUZZ as G } from '../../subjects/ftc/biobuzz.ts'
import { roundRobinOpr, type AllianceScore } from '../../subjects/ftc/opr.ts'
import { clock, type FtcGenerator, type FtcProblem } from './rules.ts'

const B: Record<Tier, number> = { 1: -1.5, 2: -0.5, 3: 0.5 }
const num = (n: number, places = 0) => ({ kind: 'num' as const, value: dec(places ? n.toFixed(places) : n), places })
const yes = (v: boolean) => ({ kind: 'yesno' as const, value: v })
const pl = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** A match is a toss-up when the predicted margin is within this many points. */
export const TOSS_UP = 15

/** "Favoured", "toss-up" or "underdog" for a predicted margin. */
export function call(margin: number): 'favoured' | 'toss-up' | 'underdog' {
  return margin > TOSS_UP ? 'favoured' : margin < -TOSS_UP ? 'underdog' : 'toss-up'
}

// ---------- S1 / S4: predict and classify ----------

function s1(r: Rng, tier: Tier): FtcProblem {
  const o = () => r.int(4, 70)
  const a = o(), b = o()
  // Opponents within about 30 points of you, so the call takes thought.
  const theirs = Math.max(8, a + b - r.int(-30, 30))
  const c = Math.max(4, Math.min(70, r.int(Math.floor(theirs / 3), Math.ceil((theirs * 2) / 3))))
  const d = Math.max(4, theirs - c)
  if (tier === 1) {
    return {
      gen: 'ftc.s1', tier, b: B[tier], params: { a, b },
      prompt: `Your team’s OPR is ${a} and your partner’s is ${b}.\nWhat score does OPR predict for your alliance (before fouls)?`,
      answer: num(a + b), steps: ['OPR is the points a team adds to its alliance, so an alliance is predicted to score the two OPRs added.', `${a} + ${b} = ${a + b}.`], src: {},
    }
  }
  const us = a + b, them = c + d, m = us - them
  if (tier === 2) {
    return {
      gen: 'ftc.s1', tier, b: B[tier], params: { a, b, c, d },
      prompt: `OPRs: your team ${a}, your partner ${b}; opponents ${c} and ${d}.\nBy how many points does OPR predict you’ll win? (Negative if you’d lose.)`,
      answer: num(m), steps: [`Yours: ${a} + ${b} = ${us}. Theirs: ${c} + ${d} = ${them}.`, `${us} − ${them} = ${m}.`], src: {},
    }
  }
  const k = call(m)
  return {
    gen: 'ftc.s1', tier, b: B[tier], params: { a, b, c, d },
    prompt: `OPRs: your team ${a}, your partner ${b}; opponents ${c} and ${d}. Within ${TOSS_UP} points either way is a toss-up.\nShould you go in expecting to win (favoured)?`,
    answer: yes(k === 'favoured'),
    steps: [`Predicted: ${us} to ${them}, a margin of ${m}.`, k === 'favoured' ? `More than ${TOSS_UP}: favoured. Play your normal game and avoid fouls.` : k === 'underdog' ? `Behind by more than ${TOSS_UP}: an underdog. Plan for the ranking points you can still get (SWARM, tips).` : `Within ${TOSS_UP}: a toss-up. Small things (one tip, a foul) decide it.`],
    src: {},
  }
}

// ---------- S2: OPR by hand on a round robin ----------

function s2(r: Rng, tier: Tier): FtcProblem {
  const names = ['A', 'B', 'C', 'D']
  const truth = names.map(() => r.int(5, 50))
  const noise = tier === 3 ? () => r.int(-3, 3) : () => 0
  const pairs = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]]
  const rows: AllianceScore[] = pairs.map(([x, y]) => ({ teams: [names[x], names[y]], score: truth[x] + truth[y] + noise() }))
  const who = tier === 1 ? 'A' : r.pick(names)
  const total = rows.reduce((s, x) => s + x.score, 0)
  const mine = rows.filter((x) => x.teams.includes(who))
  const ans = roundRobinOpr(rows, who)
  // Keep answers to halves (the shortcut divides by 2 and by 3).
  if (!Number.isInteger(ans * 2) || total % 3 !== 0) return s2(r, tier)
  const lines = [`Four teams each played once with each other team. Alliance scores without fouls:`, ...[0, 2, 4].map((i) => `${rows[i].teams.join(' + ')} ${rows[i].score}, ${rows[i + 1].teams.join(' + ')} ${rows[i + 1].score}`), `What is ${who}'s OPR?`]
  return {
    gen: 'ftc.s2', tier, b: B[tier], prompt: lines.join('\n'), answer: num(ans, Number.isInteger(ans) ? 0 : 1),
    steps: [
      `Every team plays in 3 alliances, so all 6 scores add up to 3 times the four OPRs: ${total} ÷ 3 = ${total / 3}.`,
      `${who}'s 3 alliances add up to 2 × ${who} + all four: ${mine.map((x) => x.score).join(' + ')} = ${mine.reduce((s, x) => s + x.score, 0)}.`,
      `${who} = (${mine.reduce((s, x) => s + x.score, 0)} − ${total / 3}) ÷ 2 = ${ans}.`,
      ...(tier === 3 ? ['Real scores are noisy, so this is the best fit, not an exact value: one bad match moves it.'] : []),
    ],
    params: { rows, who }, src: {},
  }
}

// ---------- S5: can we get SWARM? ----------

function s5(r: Rng, tier: Tier): FtcProblem {
  const P = G.points
  const ours = { leave: r.bool(0.9), autoPark: r.bool(0.4), park: r.bool(0.8) }
  const partner = { leave: r.bool(0.7), autoPark: tier === 3 && r.bool(0.3), park: tier > 1 && r.bool(0.4) }
  const pts = (x: typeof ours) => (x.leave ? P.leave : 0) + (x.autoPark ? P.autoPark : 0) + (x.park ? P.park : 0)
  const have = pts(ours) + pts(partner)
  const need = Math.max(0, G.rp.swarm - have)
  // Mostly ask when something is still missing.
  if (need === 0 && r.bool(0.7)) return s5(r, tier)
  const desc = (x: typeof ours) => {
    const parts = [x.leave ? 'LEAVES' : 'doesn’t LEAVE', x.autoPark ? 'PARKS in AUTO' : 'doesn’t PARK in AUTO', x.park ? 'PARKS at the end' : 'doesn’t PARK at the end']
    return `${parts.slice(0, 2).join(', ')} and ${parts[2]}`
  }
  return {
    gen: 'ftc.s5', tier, b: B[tier], params: { ours, partner },
    prompt: `Your robot reliably ${desc(ours)}. Your partner’s robot usually ${desc(partner)}.\nHow many more LEAVE or PARK points does the alliance need for SWARM?`,
    answer: { kind: 'num', value: dec(need), places: 0 },
    steps: [`SWARM needs ${G.rp.swarm} from LEAVE and PARK (AUTO and the end together).`, `You: ${pts(ours)}. Partner: ${pts(partner)}. Together ${have}.`,
      need === 0 ? 'Already there: protect it (park on time).' : `${G.rp.swarm} − ${have} = ${need}: ${need <= P.park ? `one more PARK (${P.park}) does it` : need <= P.park + P.leave ? `a partner LEAVE (${P.leave}) and a PARK (${P.park})` : 'more than one extra achievement'}; agree who does it before the match.`],
    src: { tables: ['10-2', '10-3'], sections: ['10.5.4'] },
  }
}

// ---------- S6: tips against the clock ----------

function s6(r: Rng, tier: Tier): FtcProblem {
  const cycle = r.int(10, 25), park = r.int(4, 8)
  if (tier === 1) {
    const n = Math.floor((G.timing.teleop - park) / cycle)
    return {
      gen: 'ftc.s6', tier, b: B[tier], params: { cycle, park, t: G.timing.teleop },
      prompt: `Your robot’s tip cycle (load, drive, launch) takes ${cycle} s and getting to the LOADING ZONE to PARK takes ${park} s.\nHow many tips can you plan in a full TELEOP (${clock(G.timing.teleop)})?`,
      answer: num(n), steps: [`Leave ${park} s to PARK: ${G.timing.teleop} − ${park} = ${G.timing.teleop - park} s for cycles.`, `${G.timing.teleop - park} ÷ ${cycle} = ${((G.timing.teleop - park) / cycle).toFixed(1)}, so ${n} full cycles.`], src: {},
    }
  }
  const t = r.int(25, 100)
  const left = Math.max(0, Math.floor((t - park) / cycle))
  if (tier === 2) {
    return {
      gen: 'ftc.s6', tier, b: B[tier], params: { cycle, park, t },
      prompt: `Field timer ${clock(t)} in TELEOP, robot just back at the LOADING ZONE. Cycle ${cycle} s, PARK ${park} s.\nHow many more tips fit before you must PARK?`,
      answer: num(left), steps: [`${t} − ${park} = ${t - park} s for cycles; ${t - park} ÷ ${cycle} → ${left}.`], src: {},
    }
  }
  const done = r.int(0, 4)
  const reach = done + left >= G.rp.pollinator1
  return {
    gen: 'ftc.s6', tier, b: B[tier], params: { cycle, park, t, done },
    prompt: `Your alliance has ${pl(done, 'tip')} so far. Field timer ${clock(t)}, cycle ${cycle} s, PARK ${park} s, and your partner can’t tip.\nCan you still reach the first POLLINATOR ranking point (${G.rp.pollinator1} tips) and PARK?`,
    answer: yes(reach),
    steps: [`Tips that still fit: (${t} − ${park}) ÷ ${cycle} → ${left}.`, `${done} + ${left} = ${done + left} ${reach ? '≥' : '<'} ${G.rp.pollinator1}: ${reach ? 'yes, go for it' : 'no; bank the PARK and SWARM instead'}.`],
    src: { tables: ['10-3'] },
  }
}

// ---------- S7: the endgame, one more tip or PARK ----------
// FLOWER attempts are left out while the robot can't place NECTAR.

function s7(r: Rng, tier: Tier): FtcProblem {
  const cycle = r.int(10, 25), park = r.int(4, 8)
  const P = G.points
  if (tier === 1) {
    const t = r.int(Math.max(park + 2, cycle - 6), cycle + park + 8)
    const both = cycle + park <= t
    return {
      gen: 'ftc.s7', tier, b: B[tier], params: { t, cycle, park },
      prompt: `Field timer ${clock(t)}, robot loaded at the LOADING ZONE. A tip takes ${cycle} s and getting back to PARK takes ${park} s.\nIs there time for one more tip and a PARK?`,
      answer: yes(both), steps: [`${cycle} + ${park} = ${cycle + park} s needed, ${t} s left: ${both ? 'yes, go' : 'no'}.`], src: { tables: ['10-2'] },
    }
  }
  const q = r.int(2, 9)
  const ev = (P.tip * q) / 10
  if (tier === 2) {
    return {
      gen: 'ftc.s7', tier, b: B[tier], params: { q },
      prompt: `There’s time for one tip try or a PARK, not both. Your tips land about ${q} times in 10.\nOn average, how many points is the tip try worth? (PARK is a sure ${P.park}.)`,
      answer: num(ev, Number.isInteger(ev) ? 0 : 1),
      steps: [`${P.tip} points × ${q}/10 = ${ev}.`, ev > P.park ? `More than PARK’s ${P.park}: on points alone, try the tip.` : `No better than PARK’s ${P.park}: PARK.`],
      src: { tables: ['10-2'] },
    }
  }
  // Tier 3: the SWARM ranking point is at stake.
  const have = r.pick([8, 11, 13, 16])
  const completes = have < G.rp.swarm && have + P.park >= G.rp.swarm
  const doPark = completes || ev <= P.park
  return {
    gen: 'ftc.s7', tier, b: B[tier], params: { q, have },
    prompt: `Qualification match. Time for one tip try or a PARK, not both. Tips land about ${q} times in 10. Your alliance has ${have} LEAVE and PARK points so far (SWARM needs ${G.rp.swarm}), and one more tip can’t reach a POLLINATOR ranking point.\nShould you PARK?`,
    answer: yes(doPark),
    steps: [
      `The tip try is worth ${ev} points on average; PARK is ${P.park}${completes ? ` and takes the alliance to ${have + P.park}, which earns SWARM` : have >= G.rp.swarm ? ', and SWARM is already earned' : `, but ${have} + ${P.park} still falls short of SWARM`}.`,
      completes ? 'Rankings sort by ranking score first and points only break ties (Table 13-1), so the sure ranking point wins: PARK.' : doPark ? 'No ranking point turns on it, and PARK is worth as much or more: PARK.' : 'No ranking point turns on it, and the tip try is worth more: go for the tip.',
    ],
    src: { tables: ['10-2', '10-3', '13-1'] },
  }
}

export const STRATEGY: readonly FtcGenerator[] = [
  { id: 'ftc.s1', v: 1, title: 'Predict a match from OPR', gen: s1 },
  { id: 'ftc.s2', v: 1, title: 'OPR by hand', gen: s2 },
  { id: 'ftc.s5', v: 1, title: 'Can we get SWARM?', gen: s5 },
  { id: 'ftc.s6', v: 1, title: 'Tips against the clock', gen: s6 },
  { id: 'ftc.s7', v: 1, title: 'Endgame: one more tip or PARK', gen: s7 },
]
