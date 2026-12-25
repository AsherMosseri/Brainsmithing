// Questions out of a skill's sentences: which sentence, which kind, what's on
// screen, and every answer that's right.

import { rng } from '../../engine/rng.ts'
import { form, participle, PERSONS, type Person } from './conjugate.ts'
import { KINDS, type Drill, type Kind, type Skill } from './kit.ts'
import { rareIn, tokens } from './words.ts'
import { rightOrder } from './ways.ts'
import { expand, pretty, targetOf, targets, tidy, withTarget } from './pattern.ts'

export interface Problem {
  skill: string
  kind: Kind
  seed: number
  /** What to do, with any Spanish between backticks. */
  ask: string
  /** What it says in English, where that's given. */
  en: string
  /** Shown under the question: the sentence with its gap as ___, the one to change or fix, or the one to read. */
  shown: string
  /** Beside the gap: the verb, or the choice. */
  cue: string
  /** To put in order: the words, mixed. */
  words: string[]
  /** To choose from. */
  choices: string[]
  /** The answer as it's shown. */
  key: string
  /** Every right answer, plainly written. For a gap, what goes in it. */
  answers: string[]
  /** Right as well, but not the form the lesson is after. */
  others: string[]
  /** The whole sentence, with the answer in it. */
  whole: string
  /** What the line is about, and the slip to expect there. */
  target: { right: string; wrong: string | null; cue: string } | null
  why: string
  /** Words past the first thousand, with their meanings. */
  rare: string[]
  /** An accent always counts. */
  accents: boolean
}
/** What's been typed, chosen, or put in place. */
export interface Answer { typed: string; order?: number[]; pick?: number }

// ---------- a skill's sentences ----------

interface Said { en: string; es: string; also?: string; why: string }
interface Changed { ask: string; from: string; es: string; also?: string; why: string }
const why = (s: string): [string, string] => { const i = s.lastIndexOf(' # '); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 3).trim()] }
const cut = (s: string, by: string): string[] => s.split(by).map((x) => x.trim())
function said(line: string): Said {
  const [body, because] = why(line), i = body.indexOf(' = ')
  if (i < 0) throw new Error(`no English: ${line}`)
  const [es, also] = cut(body.slice(i + 3), ' ~ ')
  return { en: body.slice(0, i).trim(), es, ...(also ? { also } : {}), why: because }
}

const NAMES: Readonly<Record<Person, readonly (readonly [string, string, string])[]>> = {
  yo: [['I', '(yo)', 'me']], tú: [['You', '(tú)', 'you']], él: [['My brother', 'mi hermano', 'my brother'], ['My friend Lucía', 'mi amiga Lucía', 'my friend Lucía']], nosotros: [['We', '(nosotros)', 'us']], ellos: [['My friends', 'mis amigos', 'my friends'], ['They', '(ellos)', 'them']],
}
const SELF: Readonly<Record<Person, string>> = { yo: 'me', tú: 'te', él: 'se', nosotros: 'nos', ellos: 'se' }
export const english = (en: string, who: Person): string => en.replace(/(\p{L}+)\|(\p{L}+)(?:\|(\p{L}+))?/gu, (_, a: string, b: string, c?: string) => (c === undefined ? (who === 'él' ? b : a) : who === 'yo' ? a : who === 'él' ? c : b))
interface Cellular extends Said { from: { who: Person; name: number }; verb: string }
/** Each verb of a drill with each person. */
function drilled(d: Drill, skill: string): Cellular[] {
  const all = d.verbs.flatMap((line) => {
    const [verb, rest, en] = cut(line, ' | '), self = /se$/.test(verb), bare = self ? verb.slice(0, -2) : verb
    return (d.who ?? PERSONS).flatMap((who) => NAMES[who].map(([name, es], n): Cellular => {
      const f = d.tense === 'have' ? `${form('haber', 'pres', who)} ${participle(bare)}` : form(bare, d.tense, who)
      const told = `${self ? `${SELF[who]} ` : ''}«${f}¦${verb}»`, sentence = `${es} ${rest.includes('___') ? rest.replace('___', told) : `${told} ${rest}`}`
      return { en: `${d.when ? `${d.when[1][0].toUpperCase()}${d.when[1].slice(1)}, ${name === 'I' ? name : name[0].toLowerCase() + name.slice(1)}` : name} ${english(en, who)}.`, es: d.when ? `{${d.when[0]}} ${sentence}` : sentence, why: d.why ?? '', from: { who, name: n }, verb: line }
    }))
  })
  return rng(`${skill}:drill`).shuffle(all)
}
const lists = new WeakMap<Skill, { said: Said[]; drill: Cellular[] }>()
function listsOf(s: Skill) {
  let x = lists.get(s)
  if (!x) lists.set(s, x = { said: s.lines.map(said), drill: s.drill ? drilled(s.drill, s.id) : [] })
  return x
}
/** The sentence at a seed: a written one and a drilled one in turn. */
const turn = <A, B>(seed: number, a: readonly A[], b: readonly B[]): A | B => (!b.length ? a[seed % a.length] : !a.length ? b[seed % b.length] : seed % 2 ? b[(seed >> 1) % b.length] : a[(seed >> 1) % a.length])

const verbOf = (line: string): string => line.split(' | ')[0].replace(/se$/, '')
const TOLD: Readonly<Record<Person, string>> = { yo: 'yourself (I)', tú: 'the friend you’re talking to (tú)', él: '', nosotros: 'you and your friends (we)', ellos: '' }
/** The same thing about someone else. */
function moved(s: Skill, c: Cellular): Changed {
  const all = listsOf(s).drill.filter((x) => x.verb === c.verb && x.from.who !== c.from.who), to = all[rng(`${s.id}:${c.es}`).int(0, all.length - 1)]
  const name = NAMES[to.from.who][to.from.name][1]
  // Dormimos is now and it's yesterday: where only the verb would say, the question does.
  const either = s.drill!.tense === 'pres' && c.from.who === 'nosotros' && form(verbOf(c.verb), 'pres', 'nosotros') === form(verbOf(c.verb), 'pret', 'nosotros')
  return { ask: `Say the same about ${TOLD[to.from.who] || `\`${name === '(ellos)' ? 'ellos' : name}\``}${either ? ', in the present' : ''}.`, from: withTarget(shownWith(c), (r) => r), es: to.es, why: to.why }
}
/** A drilled sentence whose person is only in its pronoun shows it, where the verb alone wouldn't say: él, ellos. */
const shownWith = (c: Cellular): string => c.es.replace('(ellos)', 'ellos')

export const kindsOf = (s: Skill): Kind[] => KINDS.filter((k) => amount(s, k) > 0)
/** How many different ones a kind has. */
export function amount(s: Skill, kind: Kind): number {
  const x = listsOf(s), marked = x.said.filter((l) => targetOf(l.es))
  switch (kind) {
    case 'means': return s.means?.length ?? 0
    case 'form': return marked.filter((l) => targetOf(l.es)!.cue).length + x.drill.length
    case 'order': return x.said.filter(orderable).length
    case 'change': return (s.change?.length ?? 0) + x.drill.length
    case 'fix': return marked.filter((l) => targetOf(l.es)!.wrong !== null).length
    case 'say': return x.said.length + x.drill.length
  }
}
const modelOf = (es: string): string => pretty(withTarget(es, (r) => r))
const orderable = (l: Said): boolean => { const n = tokens(modelOf(l.es)).length; return n >= 4 && n <= 10 }

// ---------- one question ----------

/** The words of a sentence as they go on buttons: no capital but a name's, and no marks. */
const buttons = (es: string): string[] => withTarget(es, (r) => r).replace(/[¿?¡!.,]/g, ' ').split(/\s+/).filter(Boolean)

const memo = new Map<string, Problem>()
export function makeProblem(s: Skill, kind: Kind, seed: number): Problem {
  const key = `${s.id}:${kind}:${seed}`, had = memo.get(key)
  if (had) return had
  const p = build(s, kind, seed)
  if (memo.size > 400) memo.clear()
  memo.set(key, p)
  return p
}
function build(s: Skill, kind: Kind, seed: number): Problem {
  const x = listsOf(s), base = { skill: s.id, kind, seed, cue: '', en: '', shown: '', words: [], choices: [], others: [], accents: s.accents === true }
  if (kind === 'means') {
    const [body, because] = why(s.means![seed % s.means!.length]), [ask, shown, right, ...wrong] = cut(body, ' | ')
    return { ...base, ask, shown, choices: rng(`${s.id}:${seed}:means`).shuffle([right, ...wrong]), key: right, answers: [right], whole: shown, target: null, why: because, rare: rareIn(shown) }
  }
  if (kind === 'change') {
    const own = (s.change ?? []).map((line): Changed => { const [body, because] = why(line), [main, also] = cut(body, ' ~ '), [ask, from, es] = cut(main, ' | '); return { ask, from, es, ...(also ? { also } : {}), why: because } })
    const at = turn<Changed, Cellular>(seed, own, x.drill), c = 'ask' in at ? at : moved(s, at)
    return { ...base, ask: c.ask, shown: pretty(c.from), key: modelOf(c.es), answers: expand(c.es), others: c.also ? expand(c.also) : [], whole: modelOf(c.es), target: marked(c.es), why: c.why, rare: rareIn(modelOf(c.es)) }
  }
  if (kind === 'say') {
    const l = turn<Said, Cellular>(seed, x.said, x.drill)
    return { ...base, ask: 'Say it in Spanish.', en: l.en, key: modelOf(l.es), answers: expand(l.es), others: 'also' in l && l.also ? expand(l.also) : [], whole: modelOf(l.es), target: marked(l.es), why: l.why, rare: rareIn(modelOf(l.es)) }
  }
  if (kind === 'order') {
    const all = x.said.filter(orderable), l = all[seed % all.length], right = buttons(l.es), r = rng(`${s.id}:${seed}:order`)
    const p: Problem = { ...base, ask: 'Put the words in order.', en: l.en, key: modelOf(l.es), answers: expand(l.es), whole: modelOf(l.es), target: marked(l.es), why: l.why, rare: rareIn(modelOf(l.es)) }
    // Never in an order that's already right.
    let mixed = r.shuffle(right)
    for (let i = 0; i < 40 && rightOrder(p, mixed.join(' ')); i++) mixed = r.shuffle(right)
    return { ...p, words: mixed }
  }
  const lines = x.said.filter((l) => { const t = targetOf(l.es); return t && (kind === 'form' ? t.cue : t.wrong !== null) })
  if (kind === 'form') {
    const l = turn<Said, Cellular>(seed, lines, x.drill), t = targetOf(l.es)!
    return { ...base, ask: 'Fill in the blank.', en: l.en, shown: pretty(withTarget(l.es, () => '___')), cue: t.cue, key: t.right, answers: targets(l.es), others: 'also' in l && l.also ? expand(l.also) : [], whole: modelOf(l.es), target: marked(l.es), why: l.why, rare: rareIn(modelOf(l.es)) }
  }
  const l = lines[seed % lines.length], t = targetOf(l.es)!
  return { ...base, ask: 'One thing is off. Change it so it says what the English says.', en: l.en, shown: pretty(withTarget(l.es, () => t.wrong!)), key: modelOf(l.es), answers: expand(l.es), others: l.also ? expand(l.also) : [], whole: modelOf(l.es), target: marked(l.es), why: l.why, rare: rareIn(modelOf(l.es)) }
}
const marked = (es: string): Problem['target'] => { const t = targetOf(es); return t && { right: tidy(t.right), wrong: t.wrong, cue: t.cue } }

/** What the answer comes to in words, for the judge and the log. */
export const typedOf = (p: Problem, a: Answer): string => (p.kind === 'order' ? (a.order ?? []).map((i) => p.words[i]).join(' ') : p.kind === 'means' ? p.choices[a.pick ?? -1] ?? '' : a.typed.trim())
export const blankAnswer = (p: Problem): Answer => (p.kind === 'fix' ? { typed: p.shown } : p.kind === 'order' ? { typed: '', order: [] } : { typed: '' })
export const keyAnswer = (p: Problem): Answer => {
  if (p.kind === 'means') return { typed: '', pick: p.choices.indexOf(p.key) }
  if (p.kind !== 'order') return { typed: p.key }
  const left = p.words.map((_, i) => i)
  return { typed: '', order: tokens(p.key).map((w) => left.splice(left.findIndex((i) => tokens(p.words[i])[0] === w), 1)[0]) }
}
/** For a screen reader, the log and packets: the whole question in a line or two. */
export function promptOf(p: Problem): string {
  const plain = p.ask.replace(/`/g, '')
  if (p.kind === 'say') return `Say it in Spanish: ${p.en}`
  if (p.kind === 'form') return `${p.shown.replace('___', p.cue === '—' ? '___' : `___ (${p.cue})`)} ${p.en}`
  if (p.kind === 'order') return `Put in order: ${p.words.join(' / ')}. ${p.en}`
  return `${plain} ${p.shown}${p.en ? ` ${p.en}` : ''}`
}
