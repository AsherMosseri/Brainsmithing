// The code checks every written explanation must pass. Kept free of the
// content import so the pipeline can run it on drafts with plain node.

import { evaluateFrac } from '../expr.ts'
import { feq, showFrac } from '../frac.ts'

/** A problem one of the trick's own generators makes (examples.ts): `seed` finds it, and `prompt` says which it is. */
export interface TrickExample { tier: 1 | 2 | 3; seed: number; prompt: string }

/** A trick's page: short steps, one idea at a time, then examples, then what to watch for. Never one long paragraph. */
export interface Explanation {
  id: string
  v: number
  /** What to do, one short step at a time, original wording. */
  steps: string[]
  /** The steps are separate rules ("for 4, look at the last two digits"), not an order to follow. */
  rules?: boolean
  /** One or two worked examples that need the trick. A mixed round has none. */
  examples: TrickExample[]
  /** What the first steps leave for later, each part folded to its title until it’s wanted: the odd months, then January and February. */
  later?: { title: string; lines: string[]; example?: TrickExample }[]
  /** Up to three short lines: a slip to watch for, or when to leave the trick alone. */
  notes: string[]
  /** Optional one line on where the method comes from. */
  origin?: string | null
}

const HYPE = /\b(simply|obviously|of course|magic(al)?|amazing|genius|hack|instantly|effortless(ly)?)\b/i
const NUM = String.raw`\$?\d[\d,]*(?:\.\d+)?`
/** What an expression is made of, powers written small ("40²") included; "of" counts only after a percent or a number ("15% of 80", "3/4 of 48"). */
const EXPR = String.raw`(?:[\d$,.()+\-−×÷/%\s⁻⁰¹²³⁴-⁹]|(?<=[%\d]\s)of(?=\s))*`
const TAIL = new RegExp(EXPR + '$'), HEAD = new RegExp('^' + EXPR)

/** Every "a op b = c" (and chains like "a = b = c") in the text, as [left, right] expression strings. */
export function equations(text: string): [string, string][] {
  const out: [string, string][] = []
  const sides = text.split('=')
  if (sides.length < 2) return out
  // A comma or full stop before a space ends the part of the sentence the equation is in.
  const tail = (s: string) => TAIL.exec(s)![0].split(/[.,](?=\s+\S)/).at(-1)!
  const head = (s: string) => HEAD.exec(s)![0].split(/[.,](?=\s+\S)/)[0]
  for (let k = 0; k < sides.length - 1; k++) {
    const left = tail(sides[k]), right = head(sides[k + 1])
    out.push([left, right])
  }
  return out
}

/** One side of an equation, ready to evaluate: no $ or thousands commas, nor the sentence's own punctuation around it. */
export const clean = (s: string) => s.replace(/\$/g, '').replace(/(?<=\d),(?=\d{3}\b)/g, '').replace(/^[\s.,;:]+|[\s.,;:]+$/g, '')

const wordsIn = (s: string) => s.split(/\s+/).filter(Boolean).length
/** Longest step or note, and longest page before its examples, in words: past these a phone shows a wall of text. */
export const LINE_WORDS = 24, PAGE_WORDS = 85

export function lintExplanation(e: Explanation): string[] {
  const errs: string[] = []
  const later = e.later ?? [], lines = [...e.steps, ...later.flatMap((x) => x.lines), ...e.notes]
  const examples = [...e.examples, ...later.flatMap((x) => x.example ?? [])]
  if (e.steps.length < 2 || e.steps.length > (e.rules ? 5 : 4)) errs.push(`${e.steps.length} steps (2 to 4, or 5 rules)`)
  if (e.notes.length > 3) errs.push(`${e.notes.length} notes (max 3)`)
  if (e.examples.length > 2) errs.push(`${e.examples.length} examples (max 2)`)
  if (later.length > 2) errs.push(`${later.length} parts for later (max 2)`)
  for (const x of later) if (x.lines.length < 1 || x.lines.length > 3 || wordsIn(x.title) > 6) errs.push(`“${x.title}”: 1 to 3 lines, under a title of 6 words at most`)
  if (examples.length && examples.every((x) => x.tier === 1)) errs.push('every example is from the easiest tier')
  const total = lines.reduce((n, l) => n + wordsIn(l), 0)
  if (total > PAGE_WORDS) errs.push(`${total} words (max ${PAGE_WORDS})`)
  if (e.origin && wordsIn(e.origin) > 25) errs.push('origin line over 25 words')
  for (const line of lines) errs.push(...lintLine(line))
  return errs
}

function lintLine(text: string): string[] {
  const errs: string[] = []
  if (wordsIn(text) > LINE_WORDS) errs.push(`${wordsIn(text)} words in one line (max ${LINE_WORDS}): "${text}"`)
  if (!/^[A-Z0-9$].*\.$/.test(text)) errs.push(`not a sentence: "${text}"`)
  if (text.includes('!')) errs.push('exclamation mark')
  if (HYPE.test(text)) errs.push(`hype word: ${HYPE.exec(text)![0]}`)
  if (/\b(he|his|him|himself)\b/i.test(text)) errs.push('he/his/him')
  if (text.includes('—')) errs.push('em dash (keep sentences plain)')
  if (/\d\s?-\s?\d/.test(text)) errs.push('hyphen used as a minus sign; use −')
  if (/\d\s?[x*]\s?\d/.test(text)) errs.push('x or * used for times; use ×')
  for (const [l, r] of equations(text)) {
    const a = clean(l), b = clean(r)
    if (!new RegExp(NUM).test(a) || !new RegExp(NUM).test(b)) { errs.push(`equation without numbers: "${l.trim()} = ${r.trim()}"`); continue }
    try {
      const x = evaluateFrac(a), y = evaluateFrac(b)
      if (!feq(x, y)) errs.push(`false equation: ${a} = ${b} (left is ${showFrac(x)})`)
    } catch {
      errs.push(`unreadable equation: "${a} = ${b}"`)
    }
  }
  return errs
}
