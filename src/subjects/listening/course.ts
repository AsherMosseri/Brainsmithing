// Spanish by ear and Italian by ear as a lesson page sees them: how a question
// is made, judged and kept, and what each kind is worth. One recipe for both.
// The rules they share with the other pages are in subjects/lessons.

import { anything, judge, listen, type Heard } from '../../gen/listening/judge.ts'
import { kindsOf, shapes, TALK, type Bank, type Kind, type Problem, type Skill } from '../../gen/listening/kit.ts'
import { earVersion } from '../../gen/listening/listening.ts'
import { bare, plain, TONGUES, toks, type Lang } from '../../gen/listening/tongues.ts'
import { catalogOf, type Course } from '../lessons/catalog.ts'
import { sittingsOf, type Sitting as AnySitting } from '../lessons/sitting.ts'

/** What's been typed or picked, and whether the voice has said it yet: nothing can be checked before that. */
export interface Answer { typed: string; pick?: number; heard?: true | undefined }
export const TYPED: readonly Kind[] = ['gap', 'type']
/** The longest answer a box takes. */
export const LONGEST = 200

/** By ear alone first, then a piece to write, and the whole of it last. A talk is asked about three times over, the point before the details. */
export const climb = (kinds: readonly Kind[]): Kind[] => {
  const all: readonly Kind[] = kinds.includes('point') ? ['gap', ...TALK, ...TALK] : ['which', 'gap', 'means', 'gap', 'type', 'type']
  return all.filter((k) => kinds.includes(k))
}

/** Every word the lessons themselves say, without accents: one of these typed for another is no slip of the finger. */
const wordsOf = (bank: Bank, lang: Lang): ReadonlySet<string> => new Set(bank.skills.flatMap((s) => [...s.examples.map((x) => x[0]), ...s.lines.flatMap((l) => [l.say, ...l.which]), ...s.talks.flatMap((t) => t.say)]).flatMap((x) => toks(x, TONGUES[lang]).map((t) => bare(t.k))))

function earCourse(name: string, bank: Bank, lang: Lang, known: () => ReadonlySet<string>): Course<Kind, Skill, Problem, Answer> {
  const picked = (p: Problem, a: Answer) => p.options[a.pick ?? -1]?.text ?? ''
  return {
    name, skills: bank.skills, skillOf: bank.skillOf, kindsOf, shapes, version: earVersion, problem: bank.problem, judge: (p, a) => judge(p, a, lang, known()),
    blank: () => ({ typed: '' }),
    fits: (p, a) => typeof a.typed === 'string' && (a.pick === undefined || a.pick in p.options),
    ready: (p, a) => a.heard === true && (p.options.length ? a.pick !== undefined : anything(a.typed)),
    hints: (_, hint) => [[hint]],
    prompt: (p) => `${p.ask} [heard] ${p.say.join(' ')}`.slice(0, 400), answer: (p) => p.key, resp: (p, a, checked) => (p.options.length ? picked(p, a) : checked ? a.typed : a.typed && `${a.typed} (not checked)`),
    face: (p) => [p.kind, p.say, p.ask], topic: (p) => (p.talk < 0 ? p.say[0] : `${p.talk} ${p.kind}`),
    // A space, a capital or a mark more is the same answer, and hearing it again doesn't change it.
    same: (a) => JSON.stringify([plain(a.typed).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), a.pick]),
    chance: (p) => (p.options.length ? 1 / p.options.length : undefined),
    b: { which: -0.6, means: -0.5, gap: -0.1, type: 0.4, point: -0.4, first: -0.1, second: 0 },
    tier: { which: 1, means: 2, gap: 3, type: 4, point: 5, first: 6, second: 7 },
    share: { which: 1, means: 2, gap: 2, type: 3, point: 3, first: 2, second: 2 },
    climb, check: (kinds) => (kinds.includes('point') ? [['point', 0], ['first', 0], ['second', 0]] : [['gap', 0], ['type', 0], ['type', 1]]),
    whole: ['gap', 'type', ...TALK], sitting: 10, tries: (p) => (p.options.length ? 1 : 2),
  }
}
export type Sitting = AnySitting<Kind, Answer>
export function earPage(name: string, bank: Bank, lang: Lang) {
  // Only once something's been typed.
  let all: ReadonlySet<string> | null = null
  const known = () => (all ??= wordsOf(bank, lang)), course = earCourse(name, bank, lang, known)
  return { bank, lang, course, cat: catalogOf(course), sit: sittingsOf(course), beside: (p: Problem, typed: string): Heard => listen(p, typed, lang, known()) }
}
export type EarPage = ReturnType<typeof earPage>
