// Money, Clear thinking and How computers work as a lesson page sees them. One
// recipe for the three: what differs is their questions. The rules they share
// with Java and Spanish are in subjects/lessons.

import { judge, plainWord, readNumber, triesOf } from '../../gen/plain/judge.ts'
import { KINDS, type Kind, type Skill } from '../../gen/plain/kit.ts'
import { plainVersion } from '../../gen/plain/subjects.ts'
import { blank, fits, keyText, kindsOf, ready, respText, SURE, TYPED, type Answer, type Bank, type Problem } from '../../gen/plain/problem.ts'
import { catalogOf, type Course } from '../lessons/catalog.ts'
import { sittingsOf, type Sitting as AnySitting } from '../lessons/sitting.ts'

/** What asks for the most first, for "I know this". */
const HARD: readonly Kind[] = ['number', 'word', 'order', 'all', 'wrong', 'sure', 'predict', 'choose']
/** Six where there's enough to ask: each kind once, then the ones that ask for more a second time. A pick out of four comes once. */
export function climb(kinds: readonly Kind[]): Kind[] {
  const base = KINDS.filter((k) => kinds.includes(k)), some = base.length > 6 ? base.filter((k) => k !== 'choose').slice(-6) : base, more = [...some]
  for (const k of [...some].reverse().filter((k) => k !== 'choose')) if (more.length < 6) more.push(k)
  return more.sort((a, b) => KINDS.indexOf(a) - KINDS.indexOf(b))
}
/** Three of three kinds, or fewer kinds a second time. */
function check(kinds: readonly Kind[]): (readonly [Kind, number])[] {
  const best = HARD.filter((k) => kinds.includes(k))
  return [...best.filter((k) => k !== 'choose').map((k) => [k, 0] as const), ...best.map((k) => [k, 1] as const)].slice(0, 3)
}
/** Where an answer with "how sure" goes in the log: 11 for 50%, up to 16 for 99%. */
export const SURE_TIER = 11

export function plainCourse(name: string, bank: Bank): Course<Kind, Skill, Problem, Answer> {
  return {
    name, skills: bank.skills, skillOf: bank.skillOf, kindsOf, shapes: (s, k) => s.bank[k]!.length, version: plainVersion, problem: bank.problem, judge, blank, fits, ready,
    hints: (p, hint) => [[hint], ...(p.look ? [[p.look]] : [])],
    prompt: (p) => [...(p.scene.text ?? []), p.ask].join(' ').slice(0, 400), answer: (p) => keyText(p).slice(0, 400), resp: respText,
    face, topic: (p) => JSON.stringify(face(p)),
    same: (a) => JSON.stringify([readNumber(a.typed) ?? plainWord(a.typed), a.picks, a.sure]),
    chance: (p) => (p.kind === 'all' || p.kind === 'order' || TYPED.includes(p.kind) ? undefined : 1 / p.options.length),
    b: { choose: -0.6, predict: -0.5, wrong: -0.2, sure: 0, all: 0.1, order: 0, word: 0.1, number: 0.1 },
    tier: { choose: 1, predict: 2, wrong: 3, sure: 4, all: 5, order: 6, word: 7, number: 8 },
    tierOf: (p, resp) => { const at = p.kind === 'sure' ? SURE.indexOf(Number(/(\d+)%$/.exec(resp)?.[1])) : -1; return at < 0 ? undefined : SURE_TIER + at },
    share: { number: 4, word: 2, order: 2, all: 2, wrong: 2, sure: 2, predict: 1, choose: 1 },
    climb, check, whole: ['number', 'word', 'order', 'all', 'wrong'], sitting: 10, tries: triesOf,
  }
}
const face = (p: Problem): unknown => [p.kind, p.scene, p.ask, p.options.map((o) => o.text).sort()]

export type Sitting = AnySitting<Kind, Answer>
export const plainPage = (name: string, bank: Bank) => { const course = plainCourse(name, bank); return { bank, course, cat: catalogOf(course), sit: sittingsOf(course) } }
export type PlainPage = ReturnType<typeof plainPage>
