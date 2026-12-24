// The code checks every written explanation must pass. Kept free of the
// content import so the pipeline can run it on drafts with plain node.

import { evaluateFrac } from '../expr.ts'
import { feq, showFrac } from '../frac.ts'

export interface Explanation {
  id: string
  v: number
  /** At most 120 words, original wording. */
  explanation: string
  /** Optional one line on where the method comes from. */
  origin?: string | null
}

const HYPE = /\b(simply|obviously|of course|magic(al)?|amazing|genius|hack|instantly|effortless(ly)?)\b/i
const NUM = String.raw`\$?\d[\d,]*(?:\.\d+)?`
/** What an expression is made of; "of" counts only after a percent or a number ("15% of 80", "3/4 of 48"). */
const EXPR = String.raw`(?:[\d$,.()+\-−×÷/%\s]|(?<=[%\d]\s)of(?=\s))*`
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

export function lintExplanation(e: Explanation): string[] {
  const errs: string[] = []
  const words = e.explanation.split(/\s+/).filter(Boolean).length
  if (words > 120) errs.push(`${words} words (max 120)`)
  if (words < 30) errs.push(`${words} words (min 30)`)
  if (e.explanation.includes('!')) errs.push('exclamation mark')
  if (HYPE.test(e.explanation)) errs.push(`hype word: ${HYPE.exec(e.explanation)![0]}`)
  if (/\b(he|his|him|himself)\b/i.test(e.explanation)) errs.push('he/his/him')
  if (e.explanation.includes('—')) errs.push('em dash (keep sentences plain)')
  if (/\d\s?-\s?\d/.test(e.explanation)) errs.push('hyphen used as a minus sign; use −')
  if (/\d\s?[x*]\s?\d/.test(e.explanation)) errs.push('x or * used for times; use ×')
  if (e.origin && e.origin.split(/\s+/).length > 25) errs.push('origin line over 25 words')
  for (const [l, r] of equations(e.explanation)) {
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
