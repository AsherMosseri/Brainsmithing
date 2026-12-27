// Java as a lesson page sees it: how a question is made, judged and kept, and
// what each kind is worth. The rules it shares with Spanish are in subjects/lessons.

import { hints, judge } from '../../gen/java/judge.ts'
import { answerText, drawn, kindsOf, problem, SKILLS, skillOf } from '../../gen/java/index.ts'
import { javaVersion } from '../../gen/java/java.ts'
import type { Kind, Skill } from '../../gen/java/kit.ts'
import { filled, type Answer, type Problem } from '../../gen/java/program.ts'
import type { Course } from '../lessons/catalog.ts'

export const JAVA_COURSE: Course<Kind, Skill, Problem, Answer> = {
  name: 'java', skills: SKILLS, skillOf, kindsOf, shapes: (s, kind) => s.make[kind]!.length, version: javaVersion, problem, drawn, judge, hints,
  blank: (p) => ({ typed: p.kind === 'says' ? [''] : p.key.map(() => ''), ...(p.kind === 'order' ? { order: p.start } : {}) }),
  fits: (p, a) => a.typed.length === (p.kind === 'says' ? 1 : p.key.length) && (p.kind !== 'order' || a.order?.length === p.lines.length),
  /** Something to check has been typed. */
  ready: (p, a) => (p.kind === 'fix' ? a.edit !== undefined && (a.edit.text.trim() !== '' || p.draft.drop === true) && a.edit.text !== filled(p, { typed: [] })[a.edit.line] : a.typed.every((t) => t.trim() !== '')),
  prompt: (p) => p.draft.ask, answer: answerText,
  resp: (p, a) => (p.kind === 'fix' ? a.edit?.text.trim() ?? '' : p.kind === 'order' ? filled(p, a).join('\n') : a.typed.join(' … ')),
  face: (p) => [p.draft.ask, p.lines, p.key],
  b: { blank: -0.7, order: -0.4, write: 0.2, fix: 0, says: 0.1 },
  tier: { blank: 1, order: 2, write: 3, fix: 4, says: 5 },
  // Writing it from nothing comes up the most.
  share: { write: 4, fix: 2, blank: 2, order: 1, says: 1 },
  // Two blanks, the lines to order, one to write, one to fix, what it prints where there's a trap, and one more to write.
  climb: (kinds) => ['blank', 'order', 'write', 'fix', ...(kinds.includes('says') ? ['says' as const] : ['blank' as const]), 'write'],
  check: () => [['write', 0], ['fix', 0], ['write', 1]],
  whole: 'write', sitting: 8, tries: 2,
}

/** What's asked among other subjects: a gap, lines to order, what it prints. Whole lines to write or fix are for the Java page, which has the time and the keys for them. */
const SHORT: readonly Kind[] = ['blank', 'order', 'says']
export const JAVA_SHORT: typeof JAVA_COURSE = { ...JAVA_COURSE, kindsOf: (s) => kindsOf(s).filter((k) => SHORT.includes(k)) }
