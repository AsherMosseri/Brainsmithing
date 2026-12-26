// How the listening lessons are written, and how their lines turn into
// questions. docs/listening.md says what each mark means.

import { rng } from '../../engine/rng.ts'

/** gap: type the missing words. type: type all of it. which: which of these did it say. means: what did it mean. point, first, second: about a talk, the point before the details. */
export type Kind = 'which' | 'means' | 'gap' | 'type' | 'point' | 'first' | 'second'
export const TALK: readonly Kind[] = ['point', 'first', 'second']

/** One sentence the voice says, and what's asked about it. */
export interface Line {
  /** As it's written: what the voice reads. */
  say: string
  /** What stands before the gap, in it, and after it. */
  cut: readonly [string, string, string]
  en: string
  why: string
  /** Sentences it could have been, to tell from it by ear. */
  which: readonly string[]
  /** What it could have meant, and didn't. */
  means: readonly string[]
  /** Other ways to write what's in the gap: 5:45. */
  also: readonly string[]
}
export interface TalkAsk { ask: string; right: string; wrong: readonly string[]; why: string }
/** A message, an announcement, a story: said a sentence at a time. */
export interface Talk { what: string; say: readonly string[]; asks: readonly [TalkAsk, TalkAsk, TalkAsk] }
export interface Skill { id: string; title: string; idea: string; hint: string; examples: readonly (readonly [string, string])[]; lines: readonly Line[]; talks: readonly Talk[] }
export interface Unit { title: string; skills: readonly Skill[] }

export interface Option { text: string; right: boolean }
export interface Problem {
  skill: string; kind: Kind; seed: number
  ask: string
  /** What the voice says, in parts. Never on the screen, nor in what a screen reader is given, until the question is over. */
  say: readonly string[]
  /** The sentence around its gap. Empty for every other kind. */
  cut: readonly string[]
  /** What to type, and other ways to write it. */
  key: string; also: readonly string[]
  options: readonly Option[]
  /** The choices are in the language that's heard. */
  heard: boolean
  /** For a talk: what it is ("A voicemail"), and which one. */
  what: string; talk: number
  en: string; why: string
}

/** ‹word› in a lesson's file is \`word\` on the page: set apart, as a word of the language. */
const ticks = (s: string) => s.replace(/[‹›]/g, '`')
const cells = (s: string) => s.split(' | ').map((x) => x.trim()).filter(Boolean)
/** Splits "a # b" and "a = b" at the last mark. */
const last = (s: string, mark: string): [string, string] => { const i = s.lastIndexOf(mark); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + mark.length).trim()] }

function linesOf(src: string): Line[] {
  const out: { -readonly [K in keyof Line]: Line[K] }[] = []
  for (const l of src.split('\n').map((x) => x.trim()).filter(Boolean)) {
    const it = out.at(-1)
    if (it && /^[wm&] /.test(l)) { it[l[0] === 'w' ? 'which' : l[0] === 'm' ? 'means' : 'also'] = cells(l.slice(2)); continue }
    const [body, why] = last(l, ' # '), [sentence, en] = last(body, ' = '), m = /^(.*)«(.+)»(.*)$/.exec(sentence)
    if (!m || !en || sentence.includes('‹')) throw new Error(`A line needs a gap and its English: ${l}`)
    out.push({ say: m[1] + m[2] + m[3], cut: [m[1], m[2], m[3]], en, why: ticks(why), which: [], means: [], also: [] })
  }
  return out
}
function talksOf(src: string): Talk[] {
  return src.split(/^\s*@ /m).slice(1).map((t) => {
    const [what, ...rest] = t.split('\n').map((x) => x.trim()).filter(Boolean)
    const asks = rest.filter((x) => x.startsWith('? ')).map((x): TalkAsk => { const [body, why] = last(x.slice(2), ' # '), [ask, right, ...wrong] = cells(body); return { ask, right, wrong, why: ticks(why) } })
    if (asks.length !== 3) throw new Error(`Three questions a talk: ${what}`)
    return { what, say: rest.filter((x) => !x.startsWith('? ')), asks: [asks[0], asks[1], asks[2]] }
  })
}
export interface Written { id: string; title: string; idea: string; hint: string; examples: readonly string[]; lines: string; talks?: string }
export const skill = ({ id, title, idea, hint, examples, lines, talks = '' }: Written): Skill => ({ id, title, idea: ticks(idea), hint: ticks(hint), examples: examples.map((x) => last(x, ' = ')), lines: linesOf(lines), talks: talksOf(talks) })

// ---------- questions ----------

/** The lines a kind can ask about. */
const forKind = (s: Skill, k: Kind): readonly Line[] => (k === 'which' ? s.lines.filter((l) => l.which.length) : k === 'means' ? s.lines.filter((l) => l.means.length) : s.lines)
export const kindsOf = (s: Skill): Kind[] => [...(['which', 'means', 'gap', 'type'] as const).filter((k) => forKind(s, k).length), ...(s.talks.length ? TALK : [])]
export const shapes = (s: Skill, k: Kind): number => (TALK.includes(k) ? s.talks.length : forKind(s, k).length)

const ASK: Readonly<Record<'which' | 'means' | 'gap' | 'type', string>> = { which: 'Which of these did it say?', means: 'What did it mean?', gap: 'Type the missing words.', type: 'Type what you hear.' }

export interface Bank { units: readonly Unit[]; skills: readonly Skill[]; skillOf: (id: string) => Skill | undefined; problem: (id: string, kind: Kind, seed: number) => Problem }
export function bankOf(units: readonly Unit[]): Bank {
  const skills = units.flatMap((u) => u.skills), by = new Map(skills.map((s) => [s.id, s]))
  const problem = (id: string, kind: Kind, seed: number): Problem => {
    const s = by.get(id)!, r = rng(`${id}:${kind}:${seed}`)
    const mixed = (right: string, wrong: readonly string[]): Option[] => r.shuffle([{ text: right, right: true }, ...wrong.map((text) => ({ text, right: false }))])
    const base = { skill: id, kind, seed, cut: [], also: [], options: [], heard: false, what: '', talk: -1, en: '' }
    if (TALK.includes(kind)) {
      const talk = seed % s.talks.length, t = s.talks[talk], a = t.asks[TALK.indexOf(kind)]
      return { ...base, ask: a.ask, say: t.say, key: a.right, options: mixed(a.right, a.wrong), what: t.what, talk, why: a.why }
    }
    const all = forKind(s, kind), l = all[seed % all.length], k = kind as 'which' | 'means' | 'gap' | 'type'
    return {
      ...base, ask: ASK[k], say: [l.say], en: l.en, why: l.why,
      ...(k === 'gap' ? { cut: l.cut, key: l.cut[1], also: l.also } : k === 'type' ? { key: l.say, also: l.also.map((x) => l.cut[0] + x + l.cut[2]) } : k === 'which' ? { key: l.say, options: mixed(l.say, l.which), heard: true } : { key: l.en, options: mixed(l.en, l.means) }),
    }
  }
  return { units, skills, skillOf: (id) => by.get(id), problem }
}
