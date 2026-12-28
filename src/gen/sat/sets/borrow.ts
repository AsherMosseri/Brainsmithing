// Questions a mixed set takes from the rest of the app: the SAT lessons' own,
// grammar's, the ones on short reading passages, and the math skills that the
// test's math has a use for. Each is made by its own subject and only laid out
// again here, so its answer and its reasons are the ones it has there. Nothing
// here works until those subjects are loaded (index.ts).

import { hash32, rng } from '../../../engine/rng.ts'
import type { Step } from '../../mental/types.ts'
import type { Dec } from '../../dec.ts'
import { show } from '../../dec.ts'
import { englishVersion } from '../../english/map.ts'
import { makeEnglish, sentenceKey, sentenceParts } from '../../english/english.ts'
import { frac, fromDec, showFrac, type Frac } from '../../frac.ts'
import { makeMath, mathById } from '../../math/index.ts'
import { storyParts } from '../../math/story.ts'
import type { Problem as MathProblem } from '../../math/types.ts'
import { good, opt, type Option } from '../../plain/kit.ts'
import { numText, type Problem } from '../../plain/problem.ts'
import { allPassages, makeReading, passageVersion } from '../../reading/reading.ts'
import type { Kind as ReadingKind, Passage } from '../../reading/kit.ts'
import { SAT } from '../index.ts'
import { plainVersion } from '../../plain/subjects.ts'
import { apart, fourOf, laid, typed, type Area, type Body, type Item, type Level } from './kit.ts'

// ---------- the SAT lessons ----------

const PLACE: Readonly<Record<string, Area>> = {
  'sat.words': 'craft', 'sat.purpose': 'craft', 'sat.two-texts': 'craft', 'sat.main': 'ideas', 'sat.evidence': 'ideas', 'sat.numbers': 'ideas', 'sat.infer': 'ideas',
  'sat.ends': 'rules', 'sat.inside': 'rules', 'sat.verbs': 'rules', 'sat.pronouns': 'rules', 'sat.transitions': 'shape', 'sat.notes': 'shape',
  'sat.linear': 'algebra', 'sat.systems': 'algebra', 'sat.functions': 'advanced', 'sat.quadratics': 'advanced', 'sat.growth': 'advanced', 'sat.ratios': 'data', 'sat.percents': 'data', 'sat.data': 'data', 'sat.shapes': 'figures',
}
export const areaOf = (lesson: string): Area => PLACE[lesson]
/** The lessons' questions that ask for more than one look, and the few that ask for the most. The rest are a start. */
const HARDER = new Set(['momentous', 'offset', 'qualify', 'more-than', 'first-job', 'stamp', 'drift', 'score', 'plants', 'saguaro-detail', 'face', 'month', 'luck', 'backs', 'small-shell', 'signs', 'navigator', 'shells-verb', 'reached', 'by-the-time', 'blocks', 'like-with-like', 'link', 'old-new', 'medicine', 'meet-owney', 'likeness',
  'never', 'just-one', 'straight-to-it', 'tickets', 'straight-to-sum', 'inside-first', 'halfway', 'top', 'larger-root', 'same-as', 'read-off', 'square-units', 'before', 'of-of', 'of-those', 'fifth-score', 'median-table', 'chance', 'circle-equation', 'bigger-copy'])
const HARDEST = new Set(['there-and-back', 'one-after-another'])
/** Made from so few sentences that each is known by its own name. */
const FEW = new Set(['link'])
/** Typed as whole numbers of dollars and cents, which the test never asks for. */
const NOT_HERE = new Set(['two-years'])
const plainBody = (p: Problem): Body => ({
  ...(p.scene.text ? { text: p.scene.text } : {}), ...(p.scene.rows ? { rows: p.scene.rows } : {}), ...(p.scene.code ? { code: p.scene.code } : {}), ...(p.scene.chart ? { chart: p.scene.chart } : {}),
  ask: p.ask, ...(p.num ? { typed: typed(p.num.value, p.slips.map(([x, why]) => [ofNumber(x as number), why]), p.num.unit) } : { options: p.options }), why: [p.why],
})
/** A slip's number, which has two decimals at most. */
const ofNumber = (x: number): Frac => frac(Math.round(x * 100), 100)

export const lessonItems = (): Item[] => SAT.skills.filter((s) => s.id in PLACE).flatMap((s) => (['choose', 'number'] as const).flatMap((kind) => (s.bank[kind] ?? []).flatMap(([name], i, makers): Item[] => {
  // The reading lessons' numbers to type are lessons in themselves. Every question in that half has four choices.
  const math = ['algebra', 'advanced', 'data', 'figures'].includes(PLACE[s.id])
  if (NOT_HERE.has(name) || (kind === 'number' && !math)) return []
  const same = name in s.cites, level: Level = HARDEST.has(name) ? 3 : HARDER.has(name) ? 2 : 1, problem = (seed: number) => SAT.problem(s.id, kind, i + (seed % 9973) * makers.length)
  const one: Item = { from: `les.${s.id}.${name}`, lesson: s.id, area: PLACE[s.id], level, types: kind === 'number', same, v: plainVersion(s.id), ...(same ? { met: true as const } : {}), make: (seed) => { const p = problem(seed); return { ...plainBody(p), ...(FEW.has(name) ? { mark: `les.${s.id}.${name}.${hash32(p.scene.text!.join(' ')) % 1e6}` } : {}) } } }
  if (kind === 'choose') return [one]
  // The same with four numbers to choose from: its own slips, where a seed has three of them.
  return [one, { ...one, from: `${one.from}.pick`, types: false, make: (seed: number) => {
    for (let k = 0; k < 400; k++) {
      const p = problem(seed + k), options = fourOf(numText(p.num!), p.slips.filter(([x]) => Number.isInteger(x as number) && (x as number) <= mostHere(name, p.scene.text)).map(([x, why]) => [numText(p.num!, x as number, 0), why]))
      if (options) return { ...plainBody(p), typed: undefined, options: laid(options, rng(seed)) }
    }
    throw new Error(`${name}: never three slips`)
  } }].filter((x) => x.types || picks(s.id, name))
})))
/** The same for the lessons' own: no more small shirts than shirts. */
const mostHere = (name: string, text: readonly string[] | undefined): number => (name === 'share' ? Number(/^[\d,]+/.exec(text![0])![0].replace(/,/g, '')) : Infinity)
/** Makers whose slips come in threes often enough. A leg's aren't here: two of its three are longer than the slide. */
const PICKS = new Set(['sat.linear/how-many-times', 'sat.linear/both-sides', 'sat.linear/straight-to-it', 'sat.systems/straight-to-sum', 'sat.systems/drop-y', 'sat.functions/inside-first', 'sat.growth/doubling', 'sat.ratios/share', 'sat.percents/of-of', 'sat.quadratics/halfway', 'sat.quadratics/just-one'])
const picks = (id: string, name: string): boolean => PICKS.has(`${id}/${name}`)

// ---------- grammar ----------

/** A grammar skill, the lesson it goes with, the tier it's asked at, and how hard that is here. */
const GRAMMAR: readonly (readonly [skill: string, lesson: string, tier: 1 | 2 | 3, level: Level])[] = [
  ['b05', 'ends', 2, 1], ['b06', 'ends', 2, 2], ['b10', 'ends', 3, 2], ['b08', 'ends', 3, 3], ['b09', 'ends', 3, 3], ['b11', 'ends', 3, 3],
  ['c03', 'inside', 2, 1], ['c05', 'inside', 3, 2], ['c06', 'inside', 3, 2], ['c12', 'inside', 3, 2], ['c09', 'inside', 3, 2], ['f04', 'inside', 3, 1], ['c02', 'inside', 3, 3], ['c07', 'inside', 3, 3], ['c08', 'inside', 3, 3], ['c11', 'inside', 3, 3], ['c15', 'inside', 3, 3],
  ['d01', 'verbs', 2, 1], ['d02', 'verbs', 3, 2], ['d03', 'verbs', 3, 2], ['g04', 'verbs', 3, 2], ['g16', 'verbs', 3, 2], ['i01', 'verbs', 3, 2], ['d07', 'verbs', 3, 3], ['d09', 'verbs', 3, 3], ['g05', 'verbs', 3, 3], ['g17', 'verbs', 3, 3], ['g18', 'verbs', 3, 3],
  ['e04', 'pronouns', 2, 1], ['d10', 'pronouns', 3, 1], ['h07', 'pronouns', 3, 2], ['e03', 'pronouns', 3, 3], ['h08', 'pronouns', 3, 3], ['h10', 'pronouns', 3, 3], ['i03', 'pronouns', 3, 3],
  ['k13', 'transitions', 2, 2], ['k13', 'transitions', 3, 3], ['k14', 'transitions', 3, 3],
]
/** One way of asking for every rule, as on the test: which rule it is, is the question. */
export const RIGHT = 'Which choice makes the sentence right?'
const BROKEN = /^ha(?:s|ve) \S+ing\b/
/** A verb to match with its subject. At home two of the choices are broken as well ("has beginning"), so that the numbers come out two and two. The test has whole ones, as here: "begins", and "begin", "are beginning" and "have begun". */
export function wholeVerbs(options: readonly Option[]): Option[] {
  const mine = options.filter((o) => BROKEN.test(o.text)), told = mine.flatMap((o) => /“(has|have)” goes with “(\S+)”, not “(\S+)”/.exec(o.why ?? '') ?? [])
  if (mine.length !== 2 || told.length !== 4) return [...options]
  const [, helper, done, doing] = told, one = helper === 'has', be = done === 'been', rest = mine[0].text.split(' ').slice(2).join(' '), other = options.find((o) => !o.right && !BROKEN.test(o.text))!
  const forms = be ? (one ? ['are', 'were', 'have been'] : ['is', 'was', 'has been']).map((v) => (rest ? `${v} ${rest}` : v)) : one ? [`are ${doing}`, `have ${done}`, `were ${doing}`] : [`is ${doing}`, `has ${done}`, `was ${doing}`]
  const [x, y] = forms.filter((v) => !options.some((o) => o.text === v)), swap = (o: Option) => (o === mine[0] ? opt(x, other.why!) : o === mine[1] ? opt(y, other.why!) : o)
  return options.map(swap)
}
export const grammarItems = (): Item[] => GRAMMAR.map(([skill, lesson, tier, level]): Item => {
  const id = `en.g.${skill}`, area = PLACE[`sat.${lesson}`]
  return {
    from: `gr.${skill}.${tier}`, lesson: `sat.${lesson}`, area, level, types: false, same: false, v: englishVersion(id),
    make: (seed) => {
      const p = makeEnglish(id, seed, tier), s = sentenceParts(p)!, right = p.answer.options.find((o) => o.text === p.answer.text)!
      return { text: [s.text], ask: area === 'rules' && s.text.includes('____') ? RIGHT : s.ask, options: wholeVerbs(p.answer.options.map((o): Option => (o === right ? good(o.text) : opt(o.text, o.why)))), why: [right.why], mark: `gr.${sentenceKey(p)!.replace(/^en\.g\./, '').replace('#', '.')}` }
    },
  }
})

// ---------- short passages ----------

const ASKS: Readonly<Record<ReadingKind, string>> = { word: 'words', structure: 'purpose', compare: 'two-texts', central: 'main', detail: 'main', infer: 'infer', evidence: 'evidence', data: 'numbers' }
const passageBody = (p: Passage): Pick<Body, 'text' | 'rows'> => {
  const rows = p.parts.flatMap((x) => (x.kind === 'table' ? x.rows : []))
  return { text: [`% ${p.title}`, ...p.parts.flatMap((x) => (x.kind === 'text' ? [x.text] : x.kind === 'head' ? [`% ${x.text}`] : []))], ...(rows.length ? { rows } : {}) }
}
export const readingItems = (): Item[] => allPassages().filter((p) => p.size === 's').flatMap((p) => p.questions.map((q, i): Item => ({
  from: `rd.${p.id.slice(3)}.${i}`, lesson: `sat.${ASKS[q.kind]}`, area: PLACE[`sat.${ASKS[q.kind]}`], level: p.band, types: false, same: true, v: passageVersion(p.id), of: p.id,
  make: (seed) => ({ ...passageBody(p), ask: q.ask, options: makeReading(p.id, i, seed).answer.options.map((o) => (o.text === q.right ? good(o.text) : opt(o.text, o.why))), why: [q.why] }),
})))

// ---------- math ----------

type Way = 'types' | 'picks' | 'both'
/** A math skill, the lesson it goes with, its tier, how hard that is here, and whether it's typed, picked or either. */
const MATHS: readonly (readonly [skill: string, lesson: string, tier: 2 | 3, level: Level, way: Way])[] = [
  ['7.03', 'linear', 2, 2, 'types'], ['7.05', 'linear', 3, 1, 'picks'], ['8.04', 'linear', 3, 1, 'types'], ['8.08', 'linear', 3, 2, 'picks'], ['8.09', 'linear', 3, 3, 'picks'], ['8.12', 'linear', 2, 1, 'picks'], ['8.11', 'linear', 3, 2, 'both'],
  ['9.04', 'systems', 2, 2, 'both'], ['9.05', 'systems', 3, 3, 'both'], ['9.06', 'systems', 2, 3, 'picks'],
  ['11.05', 'quadratics', 3, 3, 'types'], ['11.06', 'quadratics', 3, 3, 'picks'], ['11.08', 'quadratics', 2, 1, 'picks'], ['11.08', 'quadratics', 3, 2, 'picks'], ['11.09', 'quadratics', 3, 3, 'types'], ['11.11', 'quadratics', 2, 3, 'both'],
  ['12.06', 'functions', 2, 3, 'picks'], ['12.06', 'functions', 3, 3, 'types'], ['13.01', 'growth', 3, 2, 'picks'],
  ['2.20', 'percents', 3, 2, 'types'], ['22.08', 'data', 2, 2, 'both'], ['22.08', 'data', 3, 3, 'types'], ['22.10', 'data', 2, 2, 'both'], ['22.10', 'data', 3, 2, 'both'], ['22.15', 'data', 3, 3, 'types'], ['22.17', 'data', 3, 3, 'both'], ['23.08', 'data', 2, 2, 'types'],
  ['17.04', 'shapes', 3, 2, 'types'], ['17.05', 'shapes', 3, 2, 'both'], ['17.13', 'shapes', 3, 2, 'both'], ['18.10', 'shapes', 3, 3, 'both'], ['19.08', 'shapes', 2, 2, 'picks'], ['19.08', 'shapes', 3, 3, 'picks'], ['20.02', 'shapes', 2, 1, 'picks'], ['20.02', 'shapes', 3, 3, 'both'], ['20.07', 'shapes', 3, 3, 'types'],
]
/** Any form will do here, so a question doesn't name one. What it's called on its own page stays. */
export const anyForm = (s: string): string => s.replace(/ Answer as a (?:fraction in lowest terms|decimal)\./g, '').replace(/,? (?:as|in) (?:a )?(?:fraction in lowest terms|decimal)(?=[?.])/g, '').replace(/ If it has none, say undefined\./, '')
/** “Write it” asks for work that four choices have done. With choices, a question asks which. */
export const whichOne = (s: string): string => s
  .replace(/ (?:Answer as \(x, y\)|Write it in slope-intercept form)\.$/, '')
  .replace(/^What line goes through /, 'Which line goes through ')
  .replace(/^What equation, starting with y =, gives /, 'Which equation gives ')
  .replace(/^Write the line through (.+?) (parallel|perpendicular) to (.+), in slope-intercept form\.$/, 'Which line goes through $1 and is $2 to $3?')
  .replace(/ Write its equation as .+\.$/, ' Which is its equation?')
  .replace(/^What inequality does this graph show\? Write it .+\.$/, 'Which inequality does this graph show?')
  .replace(/ What’s the other\? Write it .+\.$/, ' Which is the other?')
  .replace(/^Write (.+) in (standard form|factored form|the form .+)\.$/, 'Which is $1 in $2?')
  .replace(/^Solve (`[^`]+`) for (\w)\.$/, 'Which is $1 solved for $2?')
  .replace(/^Solve (`[^`]+`)\.$/, 'Which gives every x that fits $1?')
  .replace(/^At what point do the edges of (.+?) meet\?$/, 'At what point do the boundary lines of $1 meet?')
/** Whether an answer to this story could be this much, going by what's printed. A wrong choice that couldn't rules itself out: 119 of 44 plants, half a van, a taco for more than the whole order. */
export function couldBe(story: string, ask: string): (x: number) => boolean {
  const N = (s: string) => Number(s.replace(/,/g, '')), all = /(\d[\d,]*) (?:tickets|shots|vehicles|plants|hours|coins|files|pounds|liters|heads|questions|boxes)\b/.exec(story)
  if (/^How many (?:adult tickets|of the|vans|goats|questions|big boxes)/.test(ask) && all) return (x) => x <= N(all[1]) && Number.isInteger(x)
  if (/^How many (?:hours did|pounds of|liters of)/.test(ask) && all) return (x) => x <= N(all[1])
  if (/before the digits are swapped/.test(ask)) return (x) => x > 9 && x < 100
  if (/ (?:is one|is an adult|is a pound|does one|are in a|is one gem) /.test(`${ask} `)) { const sums = [...story.matchAll(/(?:cost|for|pays|carry|hold|take|worth) \$?(\d[\d,]*)(?! (?:big|small|scales?|songs?|gems?|stars?|glue|paint|pounds? of))/g)].map((m) => N(m[1])); return (x) => x < Math.min(...sums) }
  // A sine is one side over the longest, so it’s never over 1.
  if (/What is (?:sin|cos) [A-Z]\b/.test(ask)) return (x) => x > 0 && x < 1
  return () => true
}
/** What's typed has a value, and no kind of rounding asked for. */
function valueOf(p: MathProblem): Frac | null {
  const a = p.answer
  if (a.kind === 'num') return a.cut || a.raw || /nearest|\b3\.14\b/.test(p.prompt) ? null : fromDec(a.value)
  if (a.kind === 'frac') return a.value
  if (a.kind === 'math' && a.form === 'slope') { const m = /^(−?)(\d+)(?:\/(\d+))?$/.exec(a.text); return m ? frac(Number(m[2]) * (m[1] ? -1 : 1), Number(m[3] ?? 1)) : null }
  return null
}
const steps = (all: readonly Step[]): string[] => all.map((s) => s.text)
/** A number among choices: whole or a short decimal where the right one is, and a fraction where that's one. */
function asChoice(x: Frac, like: Frac): string | null {
  if (x.q === 1n) return showFrac(x)
  if (like.q !== 1n) return x.q <= 60n ? showFrac(x) : null
  return 100n % x.q === 0n ? show(decimal(x)) : null
}
const decimal = (x: Frac): Dec => ({ n: x.p * (100n / x.q), s: 2 })
const mathText = (p: MathProblem, picks: boolean): Pick<Body, 'text' | 'ask'> => { const told = storyParts(p), as = (s: string) => (picks ? whichOne(anyForm(s)) : anyForm(s)); return told ? { text: [told.story], ask: as(told.ask) } : { ask: as(p.math ?? p.prompt) } }

export const mathId = (from: string): string => `ma.s${from.split('.').slice(1, 3).join('.')}`
/** A skill's problem at this seed, or at the first after it that will do. */
export function mathProblem(id: string, tier: 2 | 3, picks: boolean, seed: number): { p: MathProblem; at: number; body: Body } {
  const g = mathById.get(id)!
  for (let at = seed; at < seed + 400; at++) {
    const p = makeMath(g, at, tier), body = picks ? picked(p, g) : typing(p, g)
    if (body) return { p, at, body: { ...mathText(p, picks), ...(p.diagram ? { chart: p.diagram } : {}), ...body, why: steps(g.steps(p)), drawn: true } as Body }
  }
  throw new Error(`${id}: nothing fits`)
}
type Maths = NonNullable<ReturnType<typeof mathById.get>>
function typing(p: MathProblem, g: Maths): Partial<Body> | null {
  const v = valueOf(p)
  if (!v || String(v.p < 0n ? -v.p : v.p).length > 5) return null
  const slips = g.slips?.(p) ?? [], more = p.answer.kind === 'math' ? [] : slips
  return { typed: typed(v, more.map((s) => [s.value, s.note])) }
}
function picked(p: MathProblem, g: Maths): Partial<Body> | null {
  const a = p.answer, r = rng(`sat.set.pick:${g.id}:${p.prompt}`)
  if (a.kind === 'choice') return a.options.some((o) => o.graph) || a.options.length !== 4 ? null : { options: a.options.map((o) => (o.text === a.text ? good(o.text) : opt(o.text, o.why))) }
  if (a.kind === 'math') {
    if (/no solution|every point|undefined/i.test(a.text)) return null
    const T = (s: string) => `\`${s}\``, bad = (g.mistakes?.(p) ?? []).filter((m) => m.text !== a.text && !/no solution|all real|every point|undefined/i.test(m.text) && !p.prompt.replace(/\^2/g, '²').includes(m.text.replace(/\^2/g, '²')))
    const options = fourOf(T(a.text), bad.map((m) => [T(m.text), m.note]))
    return options && { options: r.shuffle(options) }
  }
  const v = valueOf(p)
  if (!v) return null
  const told = storyParts(p), could = couldBe(told?.story ?? '', told?.ask ?? p.prompt)
  const text = asChoice(v, v), all = apart(v, (g.slips?.(p) ?? []).map((s) => [s.value, s.note] as const)).filter(([x]) => !(x.p <= 0n && v.p > 0n && !/−/.test(p.prompt)) && could(Number(x.p) / Number(x.q))).flatMap(([x, why]) => { const t = asChoice(x, v); return t ? [[t, why] as const] : [] })
  const options = text ? fourOf(text, all) : null
  return options && { options: laid(options, r) }
}
export const mathItems = (): Item[] => MATHS.flatMap(([skill, lesson, tier, level, way]) => (way === 'both' ? (['types', 'picks'] as const) : [way]).map((w): Item => {
  const id = `ma.s${skill}`
  return { from: `ma.${skill}.${tier}.${w}`, lesson: `sat.${lesson}`, area: PLACE[`sat.${lesson}`], level, types: w === 'types', same: false, v: mathById.get(id)!.v, make: (seed) => mathProblem(id, tier, w === 'picks', seed).body }
}))
