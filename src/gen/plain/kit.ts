// How a skill of a plain subject, Money and the rest, is written. The
// written questions are lines a person can read down a page and check; the ones
// with numbers are made by code. problem.ts turns both into questions.

import type { Diagram } from '../../diagram/types.ts'
import type { Rng } from '../../engine/rng.ts'

/**
 * choose: one of four. predict: one of two to four, then what happens. wrong:
 * the line that's off. sure: true or false, and how sure. all: every one that
 * holds. order: put steps in order. word: a word or a short code to type.
 * number: a number to type.
 */
export type Kind = 'choose' | 'predict' | 'wrong' | 'sure' | 'all' | 'order' | 'word' | 'number'
export const KINDS: readonly Kind[] = ['choose', 'predict', 'wrong', 'sure', 'all', 'order', 'word', 'number']

/**
 * A map with a place marked on it, or with letters or numbers on a few, or
 * flags to look at (ui/maps). `said` is what it shows in words, for a screen
 * reader, the log and a reader on paper: enough to answer by, without the
 * answer. `tall` is the map's height for a width of 1.
 */
export type Atlas =
  | { t: 'map'; region: string; tall: number; mark?: string; tags?: readonly (readonly [place: string, label: string])[]; said: string }
  | { t: 'flags'; show: readonly (readonly [flag: string, label: string])[]; said: string }
/** What's on screen above the question: a situation in words, a map or flags, rows of a slip or a card, lines of code, a chart. */
export interface Scene {
  text?: readonly string[]
  /** Rows of two or more cells. */
  rows?: readonly (readonly string[])[]
  code?: readonly string[]
  chart?: Diagram
  atlas?: Atlas
}
/** A choice, and what's said to someone who takes it by mistake, or leaves it out. */
export interface Option { text: string; right: boolean; why?: string }
/** How a typed number is read: "$" goes in front, "%" and words after. `places` is how many decimals the answer has. */
export interface Num { value: number; unit: string; places: number }

/** One question as it's written or made. */
export interface Draft {
  scene?: Scene
  ask: string
  /** choose, predict, all: the options. wrong: the lines, in their order. sure: the claim is `ask`, and `truth` says. */
  options?: readonly Option[]
  truth?: boolean
  steps?: readonly string[]
  /** word: every way to type it, the shown one first. */
  words?: readonly string[]
  num?: Num
  /** Wrong answers someone would really type, with why each is wrong. */
  slips?: readonly (readonly [number | string, string])[]
  /** One or two plain lines, once it's over. */
  why: string
  /** predict: what happens. */
  then?: string
  /** A second hint: where to look. */
  look?: string
}
/** A name, which is never changed once it has shipped, and how to make the question. */
export type Maker = readonly [name: string, make: (r: Rng) => Draft]

export interface Skill {
  /** "mo.sales-tax": it's in the log, so never renamed. */
  id: string
  title: string
  /** One short idea, 80 words at most. Code is between backticks. */
  idea: string
  /** The idea in a sentence, for the first hint. */
  hint: string
  /** A worked example: its scene, then what to see in it, a line each. */
  example: { scene: Scene; notes: readonly string[] }
  bank: Readonly<Partial<Record<Kind, readonly Maker[]>>>
  /** The facts it stands on, by their names in data/lessons. */
  facts: readonly string[]
  /** The facts under each written question, by its name. "own" is one made up here that rests on nothing but itself. */
  cites: Readonly<Record<string, readonly string[]>>
}
export interface Unit { title: string; skills: readonly Skill[] }

// ---------- reading what's written ----------

interface Read { kind: Kind; name: string; facts: string[]; draft: Draft }
const cut = (s: string, at: string): [string, string | undefined] => { const i = s.indexOf(at); return i < 0 ? [s.trim(), undefined] : [s.slice(0, i).trim(), s.slice(i + at.length).trim()] }

function sceneOf(lines: readonly string[]): Scene {
  // Every line is one of the three. A sentence may open with a word in backticks: only a backtick alone, or with a space after it, is code.
  const isRow = (l: string) => l.startsWith('|'), isCode = (l: string) => l === '`' || l.startsWith('` ')
  const rows = lines.filter(isRow), code = lines.filter(isCode), text = lines.filter((l) => !isRow(l) && !isCode(l))
  return {
    ...(text.length ? { text } : {}), ...(code.length ? { code: code.map((l) => l.slice(2)) } : {}),
    ...(rows.length ? { rows: rows.map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())) } : {}),
  }
}
/**
 * One written question:
 *
 *   @choose name fact fact
 *   What's happening. A line starting | is a row of a table, one starting ` is code.
 *   ? What's asked
 *   = right            (word: the answer; number: "12.50 $"; sure: true or false)
 *   & another way to type the word
 *   - wrong ~ why it's wrong
 *   + a step, in its right place
 *   < what happens, for predict
 *   ^ a second hint
 *   > why
 */
function readOne(block: string): Read {
  const [head, ...rest] = block.split('\n').map((l) => l.trim()).filter(Boolean), [kind, name, ...facts] = head.split(/\s+/) as [Kind, string, ...string[]]
  const got = (sign: string) => rest.filter((l) => l.startsWith(`${sign} `)).map((l) => l.slice(2).trim()), one = (sign: string) => got(sign).join(' ') || undefined
  const scene = sceneOf(rest.filter((l) => !/^[?=&\-+<^>] /.test(l))), ask = one('?')
  if (!KINDS.includes(kind) || !name || !ask) throw new Error(`can’t read: ${head}`)
  const options = rest.filter((l) => /^[=-] /.test(l)).map((l): Option => { const [text, why] = cut(l.slice(2), ' ~ '); return { text, right: l.startsWith('='), ...(why ? { why } : {}) } })
  const right = options.filter((o) => o.right).map((o) => o.text), wrong = options.filter((o) => !o.right)
  const slips = wrong.map((o) => [kind === 'number' ? Number(o.text) : o.text, o.why ?? ''] as const)
  const base = { ...(Object.keys(scene).length ? { scene } : {}), ask, why: one('>') ?? '', ...(one('<') ? { then: one('<') } : {}), ...(one('^') ? { look: one('^') } : {}) }
  const own = (): Partial<Draft> => {
    if (kind === 'sure') return { truth: right[0] === 'true' }
    if (kind === 'order') return { steps: got('+') }
    if (kind === 'word') return { words: [right[0], ...got('&')], slips }
    if (kind === 'number') { const [n, unit = ''] = cut(right[0], ' '); return { num: { value: Number(n), unit, places: n.split('.')[1]?.length ?? 0 }, slips } }
    return { options }
  }
  return { kind, name, facts, draft: { ...base, ...own() } }
}

export interface Written {
  id: string; title: string; idea: string; hint: string
  facts: string
  /** A scene, then `> ` lines. */
  example: string
  /** A graph for the example, under its words and over its notes. */
  chart?: Diagram
  /** Written questions, one after another. */
  items?: string
  /** Made ones. */
  make?: Partial<Record<Kind, readonly Maker[]>>
}
export function skill(w: Written): Skill {
  const lines = w.example.split('\n').map((l) => l.trim()).filter(Boolean), read = (w.items ?? '').split(/^\s*@/m).slice(1).map(readOne)
  const bank: Partial<Record<Kind, Maker[]>> = {}
  for (const k of KINDS) {
    const all = [...(w.make?.[k] ?? []), ...read.filter((x) => x.kind === k).map((x): Maker => [x.name, () => x.draft])]
    if (all.length) bank[k] = all
  }
  return {
    id: w.id, title: w.title, idea: w.idea, hint: w.hint, facts: w.facts.split(' ').filter(Boolean), bank,
    example: { scene: { ...sceneOf(lines.filter((l) => !l.startsWith('> '))), ...(w.chart ? { chart: w.chart } : {}) }, notes: lines.filter((l) => l.startsWith('> ')).map((l) => l.slice(2)) },
    cites: Object.fromEntries(read.map((x) => [x.name, x.facts])),
  }
}

// ---------- small helps for makers ----------

/** Money: "$1,234.50", and "$12" where there are no cents. `whole` keeps the cents off. */
export const usd = (n: number, cents?: boolean): string => { const v = Math.round(n * 100) / 100, two = cents ?? !Number.isInteger(v); return `${v < 0 ? '−' : ''}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: two ? 2 : 0, maximumFractionDigits: two ? 2 : 0 })}` }
export const num = (n: number): string => n.toLocaleString('en-US', { maximumFractionDigits: 6 }).replace('-', '−')
/** To the cent, halves up, with none of a computer's fuzz. */
export const cent = (n: number): number => Math.round(n * 100 + 1e-7) / 100
export const dollars = (value: number, places = Number.isInteger(cent(value)) ? 0 : 2): Num => ({ value: places ? cent(value) : Math.round(value + 1e-9), unit: '$', places })
export const count = (value: number, unit = '', places = 0): Num => ({ value, unit, places })
export const opt = (text: string, why?: string): Option => ({ text, right: false, ...(why ? { why } : {}) })
export const good = (text: string, why?: string): Option => ({ text, right: true, ...(why ? { why } : {}) })
