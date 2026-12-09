// Generated judging items (strand J): how Inspire candidates are compared
// (RANK COUNT and RANK SCORE, from the judging process guide) and what awards,
// alliance selection and playoffs are worth in advancement points (the
// competition manual's table). Wording is our own; sources are cited.

import type { Rng } from '../../engine/rng.ts'
import { dec } from '../dec.ts'
import type { Tier } from '../mental/types.ts'
import type { FtcGenerator, FtcProblem } from './rules.ts'

const B: Record<Tier, number> = { 1: -1.5, 2: -0.5, 3: 0.5 }
const num = (n: number) => ({ kind: 'num' as const, value: dec(n), places: 0 })
const yes = (v: boolean) => ({ kind: 'yesno' as const, value: v })

/** The judging lists, by the group that feeds Inspire. */
export const LISTS = {
  think: ['Think'],
  mci: ['Innovate', 'Control', 'Design'],
  ta: ['Connect', 'Reach', 'Sustain'],
} as const
type Group = keyof typeof LISTS
const groupOf = (list: string): Group => (Object.keys(LISTS) as Group[]).find((g) => (LISTS[g] as readonly string[]).includes(list))!

/** "Think 2nd, Innovate 1st". */
const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const shown = (ranks: [string, number][]) => ranks.map(([l, r]) => `${l} ${ordinal(r)}`).join(', ')

/** Ranks on a few lists, drawn so each group is present unless `drop` names one. */
function draw(r: Rng, drop?: Group): [string, number][] {
  const out: [string, number][] = []
  for (const g of Object.keys(LISTS) as Group[]) {
    if (g === drop) continue
    const lists = r.shuffle([...LISTS[g]])
    const k = g === 'think' ? 1 : r.int(1, Math.min(2, lists.length))
    for (const l of lists.slice(0, k)) out.push([l, r.int(1, 5)])
  }
  return r.shuffle(out)
}

const best = (ranks: [string, number][], g: Group) => Math.min(...ranks.filter(([l]) => groupOf(l) === g).map(([, n]) => n))

// ---------- J7: how Inspire is chosen ----------

function j7(r: Rng, tier: Tier): FtcProblem {
  const src = { doc: 'JPG' as const, sections: ['pages 34–36'] }
  if (tier === 1) {
    const ranks = draw(r)
    return {
      gen: 'ftc.j7', tier, b: B[tier], params: { ranks },
      prompt: `Your team is ranked on these judging lists: ${shown(ranks)}.\nWhat is its RANK COUNT?`,
      answer: num(ranks.length),
      steps: ['RANK COUNT is how many of the 7 judging lists a team is ranked on.', `${ranks.length} lists.`], src,
    }
  }
  if (tier === 2) {
    const ranks = draw(r)
    const [t, m, a] = [best(ranks, 'think'), best(ranks, 'mci'), best(ranks, 'ta')]
    return {
      gen: 'ftc.j7', tier, b: B[tier], params: { ranks },
      prompt: `Your team’s judging ranks: ${shown(ranks)}.\nWhat is its RANK SCORE?`,
      answer: num(t + m + a),
      steps: [
        'RANK SCORE adds the best rank in Think, the best in Machine, Creativity and Innovation (Innovate, Control, Design), and the best in Team Attributes (Connect, Reach, Sustain). Lower is better; 3 is perfect.',
        `${t} + ${m} + ${a} = ${t + m + a}.`,
      ], src,
    }
  }
  // Tier 3: is it a candidate at all? It needs a rank in each of the three groups.
  const drop = r.pick([undefined, undefined, 'think', 'mci', 'ta'] as const)
  const ranks = draw(r, drop)
  const names = { think: 'Think', mci: 'Machine, Creativity and Innovation', ta: 'Team Attributes' }
  return {
    gen: 'ftc.j7', tier, b: B[tier], params: { ranks },
    prompt: `Your team’s judging ranks: ${shown(ranks)}.\nIs it an Inspire candidate?`,
    answer: yes(drop === undefined),
    steps: [
      'An Inspire candidate is ranked on the Think list, on at least one Machine, Creativity and Innovation list, and on at least one Team Attributes list.',
      drop === undefined ? 'All three are there, so yes.' : `No ${names[drop]} rank, so no.`,
    ], src,
  }
}

// ---------- J11: advancement points ----------

/** Advancement points (Table 4-1): awards by place, alliance leads, playoff finish. */
export const ADV = {
  inspire: [60, 30, 15],
  award: [12, 6, 3],
  lead: (n: number) => 21 - n,
  playoff: { winners: 40, finalists: 20 },
} as const

function j11(r: Rng, tier: Tier): FtcProblem {
  const src = { tables: ['4-1'] }
  const award = () => {
    const inspire = r.int(1, 4) === 1
    const place = r.int(1, inspire ? 3 : 2)
    const name = inspire ? 'Inspire' : r.pick(['Think', 'Connect', 'Reach', 'Sustain', 'Innovate', 'Control', 'Design'])
    return { text: `${name} ${ordinal(place)} place`, pts: (inspire ? ADV.inspire : ADV.award)[place - 1], inspire, place }
  }
  if (tier === 1) {
    const a = award()
    return {
      gen: 'ftc.j11', tier, b: B[tier], params: { inspire: a.inspire, place: a.place },
      prompt: `Your team wins ${a.text}.\nHow many advancement points is the award worth?`,
      answer: num(a.pts),
      steps: [a.inspire ? 'Inspire is worth 60, 30 and 15 for 1st, 2nd and 3rd.' : 'Any award other than Inspire is worth 12, 6 and 3 for 1st, 2nd and 3rd.', `${a.text}: ${a.pts}.`], src,
    }
  }
  const lead = r.int(1, 6)
  const finish = r.pick(['winners', 'finalists'] as const)
  const sel = ADV.lead(lead) + ADV.playoff[finish]
  if (tier === 2) {
    return {
      gen: 'ftc.j11', tier, b: B[tier], params: { lead, finish },
      prompt: `Your team leads alliance ${lead}, and the alliance finishes the playoffs as ${finish}.\nHow many advancement points from alliance selection and the playoffs?`,
      answer: num(sel),
      steps: [`Leading alliance ${lead}: 21 − ${lead} = ${ADV.lead(lead)}.`, `Playoff ${finish}: ${ADV.playoff[finish]}.`, `${ADV.lead(lead)} + ${ADV.playoff[finish]} = ${sel}.`], src,
    }
  }
  // Tier 3: compare an award with a playoff run.
  const a = award()
  return {
    gen: 'ftc.j11', tier, b: B[tier], params: { lead, finish, inspire: a.inspire, place: a.place },
    prompt: `Team A wins ${a.text} and isn’t picked for the playoffs. Team B leads alliance ${lead} and finishes as ${finish}.\nDoes Team A earn more advancement points than Team B (leaving out qualification rank)?`,
    answer: yes(a.pts > sel),
    steps: [`Team A: ${a.pts}.`, `Team B: (21 − ${lead}) + ${ADV.playoff[finish]} = ${sel}.`, a.pts > sel ? 'A earns more.' : a.pts === sel ? 'The same, so no.' : 'B earns more, so no.'], src,
  }
}

export const JUDGING: readonly FtcGenerator[] = [
  { id: 'ftc.j7', v: 1, title: 'How Inspire is chosen', gen: j7 },
  { id: 'ftc.j11', v: 1, title: 'Advancement points', gen: j11 },
]
