// The FTC drive-coach track as the planner sees it: which cards are due or
// new, whether today gets a deep dive, and what a dive practises. Generated
// skills are Elo-only practice (dives); the cards are the FSRS part (decision
// 78). Rules and numbers come from the dated config, never from here.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday } from '../../engine/fsrs.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import { RULES, type FtcGenerator } from '../../gen/ftc/rules.ts'
import { STRATEGY } from '../../gen/ftc/strategy.ts'
import { JUDGING } from '../../gen/ftc/judging.ts'
import { CARDS, type Card } from './cards.ts'
import { STALE } from './stale.ts'

export const FTC = 'ftc'

export const GENERATORS: readonly FtcGenerator[] = [...RULES, ...STRATEGY, ...JUDGING]
export const genById: ReadonlyMap<string, FtcGenerator> = new Map(GENERATORS.map((g) => [g.id, g]))
/** Generators not held back by a Team Update (see stale.ts). */
export const liveGenerators = (stale: ReadonlySet<string> = STALE): FtcGenerator[] => GENERATORS.filter((g) => !stale.has(g.id))
export const cardById: ReadonlyMap<string, Card> = new Map(CARDS.map((c) => [c.id, c]))

/** Skills practised only on the Coach screen (timed calls, mock selection): a paused session ignores them. */
export const DRILL_SKILLS: ReadonlySet<string> = new Set(['ftc.c2', 'ftc.s4', 'ftc.s10'])

/** Plain names for the skills cards review, in our own words (the track's skill map). */
export const SKILL_NAMES: Readonly<Record<string, string>> = {
  'ftc.r1': 'Match timeline and cues',
  'ftc.r2': 'Point values',
  'ftc.r6': 'Ranking points',
  'ftc.r8': 'NECTAR count',
  'ftc.r9': 'Fouls and pins',
  'ftc.r11': 'Coach rules',
  'ftc.r12': 'Before the match',
  'ftc.r13': 'AUTO and the transition',
  'ftc.r17': 'The Question Box',
  'ftc.r20': 'Defined terms',
  'ftc.j1': 'Award criteria',
  'ftc.j3': 'Portfolio rules',
  'ftc.j4': 'The judging interview',
  'ftc.j8': 'What judges set aside',
  // Coach-screen drills
  'ftc.c2': 'Timed calls',
  'ftc.s4': 'Calling real matches',
}

export const titleFtc = (id: string): string | undefined =>
  genById.get(id)?.title ?? (cardById.has(id) ? SKILL_NAMES[cardById.get(id)!.skill] ?? 'FTC card' : SKILL_NAMES[id])

/** Seconds per card including feedback, and per dive item (reading takes longer than mental math). */
export const CARD_S = 15
export const TEACH_S = 20
export const DIVE_ITEM_S = 45

/** A dive needs at least this many minutes to be worth starting. */
export const MIN_DIVE_MINUTES = 3
export const PREP_DAYS = 7

/** The next event's study day, from the Coach screen's date (YYYY-MM-DD), or null. */
export function nextEventDay(d: Derived): number | null {
  const v = d.settings['ftc.next']?.val
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null
  const [y, m, day] = v.split('-').map(Number)
  return studyDay(new Date(y, m - 1, day, 12))
}

/** In the 7 days before an event: three dives that week instead of two. */
export function inPrep(d: Derived, today: number): boolean {
  const next = nextEventDay(d)
  return next !== null && next > today && next - today <= PREP_DAYS
}

/** Due FTC cards, oldest due first. One held back by a Team Update waits (still due) until it's re-checked. */
export function dueCards(d: Derived, today: number, stale: ReadonlySet<string> = STALE): string[] {
  return CARDS.map((c) => c.id).filter((id) => {
    const c = d.cards[id]
    return c !== undefined && isDue(c, today) && !reviewedToday(c, today) && !stale.has(id)
  }).sort((a, b) => d.cards[a].dueDay - d.cards[b].dueDay)
}

/**
 * The order new cards are taught: what Asher does at the field first (the
 * Driver Hub routine, AUTO, coach rules), then the numbers, with award
 * criteria and the interview rules early enough for the judging interview,
 * taking one card from each topic in turn so a day's pair isn't two of the same.
 */
export const INTRO_PRIORITY = ['ftc.r12', 'ftc.r13', 'ftc.r11', 'ftc.r2', 'ftc.r1', 'ftc.r6', 'ftc.j1', 'ftc.j4', 'ftc.r20', 'ftc.r17', 'ftc.j3', 'ftc.j8', 'ftc.r8', 'ftc.r9'] as const
export const INTRO_ORDER: readonly Card[] = (() => {
  const rank = (skill: string) => { const i = (INTRO_PRIORITY as readonly string[]).indexOf(skill); return i === -1 ? INTRO_PRIORITY.length : i }
  const groups = [...new Set(CARDS.map((c) => c.skill))].sort((a, b) => rank(a) - rank(b)).map((sk) => CARDS.filter((c) => c.skill === sk))
  const out: Card[] = []
  for (let i = 0; out.length < CARDS.length; i++) for (const g of groups) if (g[i]) out.push(g[i])
  return out
})()

/** Cards whose first review was today (taught and recalled this study day). */
export function startedToday(d: Derived, today: number): number {
  return CARDS.filter((c) => { const h = d.hist[c.id]; return h?.length === 1 && h[0].day === today }).length
}

/**
 * New cards for today: 2 and 1 on alternate days (1.5 a day) while any card
 * is still to start (decision 84), less any already started today.
 */
export function newCards(d: Derived, today: number, stale: ReadonlySet<string> = STALE): Card[] {
  const quota = today % 2 === 0 ? 2 : 1
  const n = Math.max(0, quota - startedToday(d, today))
  return INTRO_ORDER.filter((c) => d.cards[c.id] === undefined && !stale.has(c.id)).slice(0, n)
}

/**
 * Whether today gets an FTC dive: 2 a week (3 in the week before an event),
 * doubled in 30-minute sessions, never two days running at 3 or fewer a week,
 * and at most one a day.
 */
export function diveToday(d: Derived, today: number, len: 10 | 20 | 30): boolean {
  const dives = d.marks[FTC]?.dives ?? []
  if (dives.includes(today)) return false
  const want = (inPrep(d, today) ? 3 : 2) * (len === 30 ? 2 : 1)
  if (dives.filter((x) => x > today - 7 && x < today).length >= want) return false
  return want > 3 || !dives.includes(today - 1)
}

/** The weakest practised skill, then the longest unseen. */
export function weakestSkill(d: Derived, ids: readonly string[]): string | undefined {
  return [...ids].sort((a, b) => d.skills[a].v - d.skills[b].v || d.skills[a].lastT - d.skills[b].lastT)[0]
}

/**
 * A dive. It centres on the first skill never practised (two while fewer than
 * 3 are known), with a worked example before each new one, or else on the
 * weakest: 3 in a row each. Then a mixed round over the other skills
 * practised so far, never more than 2 of one in a row.
 */
export function diveSlots(d: Derived, r: Rng, n = 12, stale: ReadonlySet<string> = STALE): Slot[] {
  const live = liveGenerators(stale)
  if (!live.length) return []
  const seen = live.filter((g) => d.skills[g.id] !== undefined).map((g) => g.id)
  const unseen = live.filter((g) => d.skills[g.id] === undefined).map((g) => g.id)
  const focus = unseen.length ? unseen.slice(0, seen.length < 3 ? 2 : 1) : [weakestSkill(d, seen)!]
  const head = focus.flatMap((tech): Slot[] => {
    const isNew = unseen.includes(tech)
    return [
      ...(isNew ? [{ tech, role: 'explain', tier: 1 } as Slot] : []),
      ...Array.from({ length: 3 }, (_, i): Slot => ({ tech, role: 'practice', blocked: true, ...(isNew && i === 0 ? { tier: 1 as const } : {}) })),
    ]
  })
  const pool = r.shuffle(seen.filter((id) => !focus.includes(id)))
  const mixed: Slot[] = []
  for (let i = 0; pool.length && mixed.length < n - head.length; i++) {
    const tech = pool[i % pool.length]
    if (pool.length > 1 && mixed.length >= 2 && mixed.slice(-2).every((x) => x.tech === tech)) continue
    mixed.push({ tech, role: 'practice' })
  }
  return [...head, ...mixed]
}
