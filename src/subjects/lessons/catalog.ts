// What the lesson pages (Java, Spanish, Money and the others) share: where each skill stands, which
// lesson is next, what's due, what's asked, and what an answer leaves in the
// log. Reviews are scheduled like every other subject's and asked on the skill's
// own page, or a few at a time across subjects (over.ts): no plan reads them.
//
// A skill's life: its lesson, or "I know this" and three typed questions. Either
// one makes its card. A lesson that went badly makes it with a miss, so it's
// back the next day. "I know this" the same day settles that.

import type { Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import { rng, type Rng } from '../../engine/rng.ts'
import type { Input, NewEv } from '../../sync/events.ts'
import { nextOf } from './order.ts'

/** How many typed questions "I know this" asks. */
export const CHECKS = 3

export interface Skilled { id: string; title: string; idea: string; hint: string }
/** One page's subject: its skills, how a question is made and judged, and what each kind of question is worth. `P` is a question, `A` what's been typed or moved. */
export interface Course<K extends string, S extends Skilled, P, A> {
  /** Its name in seeds and on the device: "java". */
  name: string
  skills: readonly S[]
  skillOf: (id: string) => S | undefined
  /** The kinds of question a skill has, and how many shapes one kind comes in: neighboring seeds take them in turn. */
  kindsOf: (s: S) => K[]
  shapes: (s: S, kind: K) => number
  version: (id: string) => number
  problem: (id: string, kind: K, seed: number) => P
  /** The same question without what takes long to work out: enough for its `face`, where dozens are looked through for one that’s new. */
  drawn?: (id: string, kind: K, seed: number) => P
  /** An answer with nothing in it yet, and whether something kept on the device fits the question. */
  blank: (p: P) => A
  fits: (p: P, a: A) => boolean
  ready: (p: P, a: A) => boolean
  judge: (p: P, a: A) => Verdict
  hints: (p: P, hint: string) => string[][]
  /** For the log: the question, its answer, and what was answered. */
  prompt: (p: P) => string
  answer: (p: P) => string
  /** `checked` is false when the answer was asked for before anything was tried. */
  resp: (p: P, a: A, checked: boolean) => string
  /** What a question shows, to tell two of them apart. */
  face: (p: P) => unknown
  /** An answer without what doesn't make it another one: its spaces, its capitals. Without this, any change is a new answer. */
  same?: (a: A, p: P) => string
  /** The chance of a guess being right, for a kind that's a choice. */
  chance?: (p: P) => number | undefined
  /** What a question is about, where two kinds can ask about the same thing: then a lesson takes each once. */
  topic?: (p: P) => string
  /** How hard each kind is to start with (a guess, not measured), and its place in the log. */
  b: Readonly<Record<K, number>>
  tier: Readonly<Record<K, number>>
  /** How often each kind comes up in practice. */
  share: Readonly<Record<K, number>>
  /** A lesson's problems, climbing. */
  climb: (kinds: readonly K[]) => K[]
  /** "I know this": three, each with its step from the first seed, so two of one kind are never one shape. */
  check: (kinds: readonly K[]) => readonly (readonly [K, number])[]
  /** The kind that's written from nothing, or the kinds that are more than a pick: a lesson went well only with one of these done without help. */
  whole: K | readonly K[]
  /** How many questions a sitting of practice has. */
  sitting: number
  /** How many misses a question takes before its answer shows. */
  tries: 1 | 2 | ((p: P) => 1 | 2)
  /** The step of difficulty an answer is logged at, where that's its own and not its kind's: how sure someone said they were. */
  tierOf?: (p: P, resp: string) => number | undefined
}
/**
 * right: done, with what there is to show for it. form: it works, and isn't what
 * was asked for. beyond: more than the page can read. Neither ever counts.
 * slip: let go once in a question. unsure: it may be right, and only whoever
 * wrote it can say, with a model beside it. miss: counts. `near` is a miss with
 * the part the question is about right.
 */
export type Verdict = { v: 'right'; printed: string[] } | { v: 'slip' | 'form' | 'beyond' | 'unsure' | 'miss'; say: string[]; diff?: Diff; near?: boolean }
/** An answer beside the nearest right one, word by word: true where they differ. */
export interface Diff { typed: [string, boolean][]; right: [string, boolean][] }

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

// ---------- questions ----------

export type How = 'lesson' | 'again' | 'review' | 'practice' | 'retry' | 'check'
export interface Ask<K extends string = string> { skill: string; kind: K; seed: number; how: How }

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
  /** Right by their own word, beside a model. */
  own?: true
  /** In "I know this": it may have been right, and the page can't tell, so another was asked in its place. */
  aside?: true
}
const first = (w: Went): boolean => w.misses === 0 && !w.shown
/** Right the first time, slips aside, or marked "I was right". */
export const clean = (w: Went): boolean => first(w) || w.fix === 'right'
/** A first look at a due skill: right is Good, right with a hint or on the second try is Hard, and shown is Again. */
const reviewGrade = (w: Went): Grade => (w.shown ? Grade.Again : w.misses > 0 || w.hinted ? Grade.Hard : Grade.Good)
/** "I was right" on the last question of a lesson that still went badly. */
const lent = (w: Went, ends?: { well: boolean }): boolean => w.fix === 'right' && ends?.well === false
/** The mark that goes in the log beside the answer. "I was right" gives an answer's grade as Good, which isn't this one's to give when it carries a whole lesson's: then it's only noted. */
export const markOf = (w: Went, ends?: { well: boolean }): 'right' | 'report' | undefined => (lent(w, ends) ? 'report' : w.fix)

const drawSeed = (r: Rng): number => r.int(0, 999_999)

export type Catalog<K extends string, S extends Skilled, P> = ReturnType<typeof catalogOf<K, S, P, never>>
export function catalogOf<K extends string, S extends Skilled, P, A>(c: Course<K, S, P, A>) {
  const { skills, skillOf, kindsOf } = c, wholes: readonly K[] = typeof c.whole === 'string' ? [c.whole] : c.whole
  type Mine = Ask<K>

  const nextLesson = (d: Derived): S | null => nextOf(skills, d)
  const carded = (d: Derived): string[] => skills.map((s) => s.id).filter((id) => d.cards[id])
  /** Skills to review, the longest due first. */
  const due = (d: Derived, today: number): string[] => carded(d)
    .filter((id) => isDue(d.cards[id], today) && !reviewedToday(d.cards[id], today))
    .sort((a, b) => d.cards[a].dueDay - d.cards[b].dueDay || (a < b ? -1 : 1))
  /** Skills that aren't due and went wrong the last time, or needed a hint or a second try. */
  const shaky = (d: Derived, today: number): string[] => {
    const now = new Set(due(d, today))
    return carded(d).filter((id) => !now.has(id) && (lastWent(d, id) ?? Grade.Good) !== Grade.Good)
  }

  function drawKind(r: Rng, s: S, not?: K): K {
    const bag = kindsOf(s).filter((k) => k !== not).flatMap((k) => Array.from({ length: c.share[k] }, () => k))
    return r.pick(bag)
  }
  /** The first seed from `seed` on whose question isn't about something in `had`, and adds it there. */
  function apart(skill: string, kind: K, seed: number, had: Set<string>): number {
    if (!c.topic) return seed
    const about = (n: number) => c.topic!(c.problem(skill, kind, n))
    let n = seed
    for (let i = 0; i < 60 && had.has(about(n)); i++) n++
    if (had.has(about(n))) n = seed
    had.add(about(n))
    return n
  }
  const face = (a: Pick<Mine, 'skill' | 'kind' | 'seed'>): string => JSON.stringify([a.kind, c.face((c.drawn ?? c.problem)(a.skill, a.kind, a.seed))])

  /** A lesson's problems, climbing. */
  function lessonAsks(id: string, name: string): Mine[] {
    const r = rng(`${c.name}:lesson:${id}:${name}`), base = drawSeed(r), kinds = kindsOf(skillOf(id)!)
    // Neighboring seeds take the shapes in turn, so the second of a kind is never the first over again.
    const seen: Partial<Record<K, number>> = {}, had = new Set<string>()
    return c.climb(kinds).filter((k) => kinds.includes(k)).map((kind) => { const n = seen[kind] ?? 0; seen[kind] = n + 1; return { skill: id, kind, seed: apart(id, kind, base + n, had), how: 'lesson' } })
  }
  /** "I know this": typed ones only, in the kinds that ask for the most. */
  function checkAsks(id: string, name: string): Mine[] {
    const r = rng(`${c.name}:check:${id}:${name}`), base = drawSeed(r), had = new Set<string>()
    return c.check(kindsOf(skillOf(id)!)).slice(0, CHECKS).map(([kind, n]) => ({ skill: id, kind, seed: apart(id, kind, base + n, had), how: 'check' }))
  }
  /** A sitting: what's due, then what's shaky, then what's still being learned, then the rest, longest ago first. */
  function practiceAsks(d: Derived, today: number, name: string): Mine[] {
    const r = rng(`${c.name}:practice:${name}`), now = due(d, today), weak = shaky(d, today)
    const last = (id: string) => d.skills[id]?.lastT ?? 0
    const rest = carded(d).filter((id) => !now.includes(id) && !weak.includes(id)).sort((a, b) => Number(standing(d, a) === 'known') - Number(standing(d, b) === 'known') || last(a) - last(b))
    const once: Mine[] = [...now.map((skill) => ({ skill, how: 'review' as const })), ...[...weak, ...rest].map((skill) => ({ skill, how: 'practice' as const }))]
      .slice(0, c.sitting).map(({ skill, how }) => ({ skill, how, kind: drawKind(r, skillOf(skill)!), seed: drawSeed(r) }))
    // With few skills so far, each comes round once more in another format.
    const more = once.slice(0, c.sitting - once.length).map((a): Mine => ({ skill: a.skill, how: 'practice', kind: drawKind(r, skillOf(a.skill)!, a.kind), seed: drawSeed(r) }))
    return [...once, ...more]
  }
  /** One question on each of these due skills, for a sitting across subjects (over.ts), never two about the same thing. */
  function reviewAsks(ids: readonly string[], name: string): Mine[] {
    const r = rng(`${c.name}:over:${name}`), had = new Set<string>()
    return ids.map((skill) => { const kind = drawKind(r, skillOf(skill)!); return { skill, kind, seed: apart(skill, kind, drawSeed(r), had), how: 'review' } })
  }
  /**
   * One missed, asked again: the same kind in a lesson, and whichever kind comes
   * up in practice. Never one that `asked` has already; where a kind has no
   * other, another shape or another kind.
   */
  function anotherOf(a: Mine, name: string, asked: readonly Mine[]): Mine {
    const r = rng(`${c.name}:again:${a.skill}:${a.seed}:${name}`), s = skillOf(a.skill)!, had = new Set(asked.filter((x) => x.skill === a.skill).map(face))
    const about = new Set(c.topic ? asked.filter((x) => x.skill === a.skill).map((x) => c.topic!(c.problem(x.skill, x.kind, x.seed))) : [])
    const fresh = (kind: K, seeds: number[]): Mine | undefined => {
      const isNew = (n: number) => !had.has(face({ skill: a.skill, kind, seed: n }))
      const seed = (c.topic && seeds.find((n) => isNew(n) && !about.has(c.topic!(c.problem(a.skill, kind, n))))) ?? seeds.find(isNew)
      return seed === undefined ? undefined : { skill: a.skill, kind, seed, how: a.how === 'lesson' ? 'again' : 'retry' }
    }
    const kind = a.how === 'lesson' ? a.kind : drawKind(r, s), from = a.how === 'lesson' ? a.seed : drawSeed(r), shapes = c.shapes(s, kind)
    const others = r.shuffle(kindsOf(s).filter((k) => k !== kind))
    const run = (step: number, n: number) => Array.from({ length: n }, (_, i) => from + (i + 1) * step)
    return fresh(kind, run(shapes, 24)) ?? fresh(kind, run(1, 24)) ?? others.map((k) => fresh(k, run(1, 24))).find((x) => x !== undefined) ?? { skill: a.skill, kind, seed: from + 1, how: a.how === 'lesson' ? 'again' : 'retry' }
  }

  /** One more for "I know this", in the place of one the page couldn't tell about: typed too, and never a sentence it has asked already, while there's another. */
  function insteadOf(a: Mine, name: string, asked: readonly Mine[]): Mine {
    const r = rng(`${c.name}:instead:${a.skill}:${a.seed}:${name}`), about = (x: Pick<Mine, 'skill' | 'kind' | 'seed'>) => { const p = c.problem(x.skill, x.kind, x.seed); return c.topic ? c.topic(p) : face(x) }
    const had = new Set(asked.map(about)), kinds = [...new Set([a.kind, ...c.check(kindsOf(skillOf(a.skill)!)).map(([kind]) => kind)])], from = drawSeed(r)
    const all = kinds.flatMap((kind) => Array.from({ length: 60 }, (_, i) => ({ skill: a.skill, kind, seed: from + i, how: 'check' as const })))
    return all.find((x) => !had.has(about(x))) ?? all[0]
  }

  // ---------- the log ----------

  /**
   * What one answer leaves in the log. `ends` is how a lesson or a check came out, on its last question.
   *
   * `g` goes to the scheduler. A due skill's first question is its review. One
   * that isn't due sends nothing when it's right, and Again when the answer had to
   * be shown, so it's back sooner. "I know this" passed on the day of a miss
   * settles it, as a retry does.
   */
  function answerEvents(d: Derived, a: Mine, p: P, w: Went, today: number, ends?: { well: boolean }): NewEv[] {
    const card = d.cards[a.skill], fresh = !card || !reviewedToday(card, today), open = !card || (isDue(card, today) && fresh), missedToday = d.lastAgain[a.skill] === today
    const g = ends ? (a.how === 'check' ? (ends.well && (open || missedToday) ? Grade.Good : null) : open ? (ends.well ? Grade.Good : Grade.Again) : null)
      : a.how === 'review' ? (open && card ? reviewGrade(w) : null)
        : a.how === 'practice' ? (card && fresh && w.shown && w.fix !== 'right' ? Grade.Again : null)
          : a.how === 'retry' ? (first(w) && missedToday ? w.own ? Grade.Hard : Grade.Good : null) : null
    // The last answer of a lesson carries the lesson's grade. Marked right after all, it's kept as right, so the mark can't turn a lesson that went badly into a good one.
    const ok = first(w) || lent(w, ends)
    const blk = a.how === 'review' || a.how === 'practice' || a.how === 'retry' ? a.how : 'lesson'
    return [
      {
        k: 'at', skill: a.skill, gen: `${a.skill}@${c.version(a.skill)}`, seed: a.seed, tier: c.tierOf?.(p, w.resp) ?? c.tier[a.kind], prompt: c.prompt(p), ans: c.answer(p), resp: w.resp.slice(0, 400),
        ok, ms: Math.round(w.ms), b: c.b[a.kind], ...(c.chance?.(p) ? { c: c.chance(p) } : {}), g, vis: w.vis, ...(w.hinted ? { hint: true } : {}), blk, inp: w.inp,
      },
      ...(ends && a.how === 'check' ? (ends.well ? [{ k: 'mk', skill: a.skill, mark: 'placed' } as const] : []) : ends ? [{ k: 'mk', skill: a.skill, mark: 'passed' } as const] : []),
    ]
  }
  /** A lesson went well when at most two of its problems were missed at first, and at least one was written whole without help. */
  const wentWell = (asks: readonly Mine[], went: readonly (Went | undefined)[]): boolean =>
    asks.filter((a, i) => a.how === 'lesson' && went[i] && !clean(went[i])).length <= 2 && asks.some((a, i) => wholes.includes(a.kind) && went[i] !== undefined && clean(went[i]) && !went[i].hinted)

  return { nextLesson, due, shaky, lessonAsks, checkAsks, practiceAsks, reviewAsks, anotherOf, insteadOf, answerEvents, wentWell }
}
