// Spanish as a lesson page sees it: how a question is made, judged and kept, and
// what each kind is worth. The rules it shares with Java are in subjects/lessons.

import { kindsOf, problem, SKILLS, skillOf } from '../../gen/spanish/index.ts'
import { hints, judge } from '../../gen/spanish/judge.ts'
import type { Kind, Skill } from '../../gen/spanish/kit.ts'
import { blankAnswer, promptOf, typedOf, type Answer, type Problem } from '../../gen/spanish/make.ts'
import { spanishVersion } from '../../gen/spanish/spanish.ts'
import { normal, tokens } from '../../gen/spanish/words.ts'
import { catalogOf, type Course } from '../lessons/catalog.ts'
import { sittingsOf, type Sitting as AnySitting } from '../lessons/sitting.ts'

/** A lesson has six questions at most: these go first when there are more kinds than that. */
const CLIMB: readonly Kind[] = ['means', 'form', 'order', 'change', 'fix', 'say', 'say']

export const SPANISH_COURSE: Course<Kind, Skill, Problem, Answer> = {
  name: 'spanish', skills: SKILLS, skillOf, kindsOf, shapes: () => 1, version: spanishVersion, problem, judge, hints,
  blank: blankAnswer,
  fits: (p, a) => typeof a.typed === 'string' && (p.kind !== 'order' || (a.order ?? []).every((i) => i in p.words)) && (a.pick === undefined || a.pick in p.choices),
  ready: (p, a) => (p.kind === 'means' ? a.pick !== undefined : p.kind === 'order' ? a.order?.length === p.words.length : tokens(a.typed).length > 0 && (p.kind !== 'fix' || normal(a.typed) !== normal(p.shown))),
  prompt: promptOf, answer: (p) => p.key, resp: typedOf,
  face: (p) => [p.kind, p.kind === 'form' ? p.shown : p.whole],
  topic: (p) => p.whole,
  // A space, a capital or a period more is the same answer.
  same: (a) => JSON.stringify([normal(a.typed), a.order, a.pick]),
  chance: (p) => (p.kind === 'means' ? 1 / p.choices.length : undefined),
  b: { means: -0.9, form: -0.3, order: -0.5, change: 0.1, fix: 0, say: 0.4 },
  tier: { means: 1, form: 2, order: 3, change: 4, fix: 5, say: 6 },
  share: { say: 4, form: 3, change: 2, fix: 2, order: 1, means: 1 },
  climb: (kinds) => { const all = CLIMB.filter((k) => kinds.includes(k)); return all.length > 6 ? all.filter((k) => k !== 'order') : all },
  // Two whole sentences, and between them one to change or a form to give.
  check: (kinds) => [['say', 0], [kinds.includes('change') ? 'change' : 'form', 0], ['say', 1]],
  whole: 'say', sitting: 10, tries: 1,
}
export type Sitting = AnySitting<Kind, Answer>
export const spanishCatalog = catalogOf(SPANISH_COURSE)
export const spanishSittings = sittingsOf(SPANISH_COURSE)
