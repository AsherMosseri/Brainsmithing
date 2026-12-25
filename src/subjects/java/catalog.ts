// Java as its own page sees it: where each skill stands, which lesson is next,
// what's due, and what an answer leaves in the log. Reviews are scheduled like
// every other subject's and asked only here: no plan reads them.
//
// A skill's life: its lesson, or "I know this" and three typed questions. Either
// one makes its card. A lesson that went badly makes it with a miss, so it's
// back the next day. "I know this" the same day settles that.

import type { Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { rng, type Rng } from '../../engine/rng.ts'
import { answerText, kindsOf, problem, SKILLS, skillOf } from '../../gen/java/index.ts'
import { javaVersion } from '../../gen/java/java.ts'
import type { Kind, Skill } from '../../gen/java/kit.ts'
import type { Problem } from '../../gen/java/program.ts'
import type { Input, NewEv } from '../../sync/events.ts'

/** How many questions a sitting of practice has. */
export const SITTING = 8
/** How many typed questions "I know this" asks. */
export const CHECKS = 3

/** How hard each format is to start with. Guesses, not measured (docs/java.md). */
const KIND_B: Readonly<Record<Kind, number>> = { blank: -0.7, order: -0.4, write: 0.2, fix: 0, says: 0.1 }
const TIER: Readonly<Record<Kind, number>> = { blank: 1, order: 2, write: 3, fix: 4, says: 5 }

// ---------- where a skill stands ----------

export type Standing = 'new' | 'learning' | 'known'
/** How its card last went. "I know this" passed since then, or on the same day, counts as right. */
const lastWent = (d: Derived, id: string): Grade | undefined => { const h = d.hist[id]?.at(-1); return h && (d.marks[id]?.placed ?? -1) >= h.day ? Grade.Good : h?.g }
/** Known: checked out by "I know this", or remembered on a later day than its lesson. A miss puts it back to learning until it's right again. */
export function standing(d: Derived, id: string): Standing {
  const m = d.marks[id], card = d.cards[id]
  if (!card) return m?.started === undefined ? 'new' : 'learning'
  const shaky = lastWent(d, id) === Grade.Again
  return !shaky && (m?.placed !== undefined || m?.backGood !== undefined) ? 'known' : 'learning'
}
/** The lesson to offer: one that's been started and not finished, else the first not started, in the units' order. */
export function nextLesson(d: Derived): Skill | null {
  const open = SKILLS.filter((s) => !d.cards[s.id])
  return open.find((s) => d.marks[s.id]?.started !== undefined) ?? open[0] ?? null
}

const carded = (d: Derived): string[] => SKILLS.map((s) => s.id).filter((id) => d.cards[id])
/** Skills to review, the longest due first. */
export const dueJava = (d: Derived, today: number): string[] => carded(d)
  .filter((id) => isDue(d.cards[id], today) && !reviewedToday(d.cards[id], today))
  .sort((a, b) => d.cards[a].dueDay - d.cards[b].dueDay || (a < b ? -1 : 1))
/** Skills that aren't due and went wrong the last time, or needed a hint or a second try. */
export const shakyJava = (d: Derived, today: number): string[] => {
  const due = new Set(dueJava(d, today))
  return carded(d).filter((id) => !due.has(id) && (lastWent(d, id) ?? Grade.Good) !== Grade.Good)
}

// ---------- questions ----------

export type How = 'lesson' | 'again' | 'review' | 'practice' | 'retry' | 'check'
export interface Ask { skill: string; kind: Kind; seed: number; how: How }

/** How often each format comes up in practice: writing it from nothing the most. */
const SHARE: Readonly<Record<Kind, number>> = { write: 4, fix: 2, blank: 2, order: 1, says: 1 }
function drawKind(r: Rng, s: Skill, not?: Kind): Kind {
  const bag = kindsOf(s).filter((k) => k !== not).flatMap((k) => Array.from({ length: SHARE[k] }, () => k))
  return r.pick(bag)
}
const drawSeed = (r: Rng): number => r.int(0, 999_999)
/** What a question shows, to tell two of them apart. */
const face = (a: Pick<Ask, 'skill' | 'kind' | 'seed'>): string => { const p = problem(a.skill, a.kind, a.seed); return JSON.stringify([a.kind, p.draft.ask, p.lines, p.key]) }

/** A lesson's problems, climbing: two blanks, the lines to order, one to write, one to fix, what it prints where there's a trap, and one more to write. */
export function lessonAsks(id: string, name: string): Ask[] {
  const s = skillOf(id)!, r = rng(`java:lesson:${id}:${name}`), base = drawSeed(r), kinds = kindsOf(s)
  const climb: Kind[] = ['blank', 'order', 'write', 'fix', ...(kinds.includes('says') ? ['says' as const] : ['blank' as const]), 'write']
  // Neighboring seeds take the makers in turn, so the second of a format is never the first over again.
  const seen: Partial<Record<Kind, number>> = {}
  return climb.filter((k) => kinds.includes(k)).map((kind) => { const n = seen[kind] ?? 0; seen[kind] = n + 1; return { skill: id, kind, seed: base + n, how: 'lesson' } })
}
/** "I know this": typed ones only, in the formats that ask for the most. */
export function checkAsks(id: string, name: string): Ask[] {
  const r = rng(`java:check:${id}:${name}`), base = drawSeed(r)
  // The two to write are neighbors, so they're never the same shape.
  return ([['write', 0], ['fix', 0], ['write', 1]] as const).slice(0, CHECKS).map(([kind, n]) => ({ skill: id, kind, seed: base + n, how: 'check' }))
}
/** A sitting: what's due, then what's shaky, then what's still being learned, then the rest, longest ago first. */
export function practiceAsks(d: Derived, today: number, name: string): Ask[] {
  const r = rng(`java:practice:${name}`), due = dueJava(d, today), shaky = shakyJava(d, today)
  const last = (id: string) => d.skills[id]?.lastT ?? 0
  const rest = carded(d).filter((id) => !due.includes(id) && !shaky.includes(id)).sort((a, b) => Number(standing(d, a) === 'known') - Number(standing(d, b) === 'known') || last(a) - last(b))
  const once: Ask[] = [...due.map((skill) => ({ skill, how: 'review' as const })), ...[...shaky, ...rest].map((skill) => ({ skill, how: 'practice' as const }))]
    .slice(0, SITTING).map(({ skill, how }) => ({ skill, how, kind: drawKind(r, skillOf(skill)!), seed: drawSeed(r) }))
  // With few skills so far, each comes round once more in another format.
  const more = once.slice(0, SITTING - once.length).map((a): Ask => ({ skill: a.skill, how: 'practice', kind: drawKind(r, skillOf(a.skill)!, a.kind), seed: drawSeed(r) }))
  return [...once, ...more]
}
/**
 * One missed, asked again with other numbers: the same shape in a lesson, and
 * whichever format comes up in practice. Never one that `asked` has already;
 * where a shape has no other numbers, another shape or another format.
 */
export function anotherOf(a: Ask, name: string, asked: readonly Ask[]): Ask {
  const r = rng(`java:again:${a.skill}:${a.seed}:${name}`), s = skillOf(a.skill)!, had = new Set(asked.filter((x) => x.skill === a.skill).map(face))
  const fresh = (kind: Kind, seeds: number[]): Ask | undefined => {
    const seed = seeds.find((n) => !had.has(face({ skill: a.skill, kind, seed: n })))
    return seed === undefined ? undefined : { skill: a.skill, kind, seed, how: a.how === 'lesson' ? 'again' : 'retry' }
  }
  const kind = a.how === 'lesson' ? a.kind : drawKind(r, s), from = a.how === 'lesson' ? a.seed : drawSeed(r), shapes = s.make[kind]!.length
  const others = r.shuffle(kindsOf(s).filter((k) => k !== kind))
  const run = (step: number, n: number) => Array.from({ length: n }, (_, i) => from + (i + 1) * step)
  return fresh(kind, run(shapes, 24)) ?? fresh(kind, run(1, 24)) ?? others.map((k) => fresh(k, run(1, 24))).find((x) => x !== undefined) ?? { skill: a.skill, kind, seed: from + 1, how: a.how === 'lesson' ? 'again' : 'retry' }
}

// ---------- the log ----------

export interface Went {
  /** Tries that missed before it was right, or before the answer was shown. */
  misses: number
  shown: boolean
  hinted: boolean
  resp: string
  ms: number
  vis: boolean
  inp: Input
  /** Marked "I was right" or reported, once it was over. */
  fix?: 'right' | 'report'
}
const first = (w: Went): boolean => w.misses === 0 && !w.shown
/** Right the first time, slips aside, or marked "I was right". */
export const clean = (w: Went): boolean => first(w) || w.fix === 'right'

/** A first look at a due skill: right is Good, right with a hint or on the second try is Hard, and shown is Again. */
const reviewGrade = (w: Went): Grade => (w.shown ? Grade.Again : w.misses > 0 || w.hinted ? Grade.Hard : Grade.Good)

/**
 * What one answer leaves in the log. `ends` is how a lesson or a check came out, on its last question.
 *
 * `g` goes to the scheduler. A due skill's first question is its review. One
 * that isn't due sends nothing when it's right, and Again when the answer had to
 * be shown, so it's back sooner. "I know this" passed on the day of a miss
 * settles it, as a retry does.
 */
export function answerEvents(d: Derived, a: Ask, p: Problem, w: Went, today: number, ends?: { well: boolean }): NewEv[] {
  const card = d.cards[a.skill], fresh = !card || !reviewedToday(card, today), open = !card || (isDue(card, today) && fresh), missedToday = d.lastAgain[a.skill] === today
  const g = ends ? (a.how === 'check' ? (ends.well && (open || missedToday) ? Grade.Good : null) : open ? (ends.well ? Grade.Good : Grade.Again) : null)
    : a.how === 'review' ? (open && card ? reviewGrade(w) : null)
      : a.how === 'practice' ? (card && fresh && w.shown && w.fix !== 'right' ? Grade.Again : null)
        : a.how === 'retry' ? (first(w) && missedToday ? Grade.Good : null) : null
  // The last answer of a lesson carries the lesson's grade. Marked right after all, it's kept as right, so the mark can't turn a lesson that went badly into a good one.
  const ok = first(w) || lent(w, ends)
  const blk = a.how === 'review' || a.how === 'practice' || a.how === 'retry' ? a.how : 'lesson'
  return [
    {
      k: 'at', skill: a.skill, gen: `${a.skill}@${javaVersion(a.skill)}`, seed: a.seed, tier: TIER[a.kind], prompt: p.draft.ask, ans: answerText(p), resp: w.resp.slice(0, 400),
      ok, ms: Math.round(w.ms), b: KIND_B[a.kind], g, vis: w.vis, ...(w.hinted ? { hint: true } : {}), blk, inp: w.inp,
    },
    ...(ends && a.how === 'check' ? (ends.well ? [{ k: 'mk', skill: a.skill, mark: 'placed' } as const] : []) : ends ? [{ k: 'mk', skill: a.skill, mark: 'passed' } as const] : []),
  ]
}

/** "I was right" on the last question of a lesson that still went badly. */
const lent = (w: Went, ends?: { well: boolean }): boolean => w.fix === 'right' && ends?.well === false
/** The mark that goes in the log beside the answer. "I was right" gives an answer's grade as Good, which isn't this one's to give when it carries a whole lesson's: then it's only noted. */
export const markOf = (w: Went, ends?: { well: boolean }): 'right' | 'report' | undefined => (lent(w, ends) ? 'report' : w.fix)

/** A lesson went well when at most two of its problems were missed at first, and at least one whole line was written without help. */
export const wentWell = (asks: readonly Ask[], went: readonly (Went | undefined)[]): boolean =>
  asks.filter((a, i) => a.how === 'lesson' && went[i] && !clean(went[i])).length <= 2 && asks.some((a, i) => a.kind === 'write' && went[i] !== undefined && clean(went[i]) && !went[i].hinted)
