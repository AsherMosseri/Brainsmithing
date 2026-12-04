// The code checks every written explanation must pass. Kept free of the
// content import so the pipeline can run it on drafts with plain node.

import { eq, show } from '../dec.ts'
import { evaluate } from '../expr.ts'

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
const EXPR_CHARS = /[\d$,.()+\-−×÷\s]/

/** Every "a op b = c" (and chains like "a = b = c") in the text, as [left, right] expression strings. */
export function equations(text: string): [string, string][] {
  const out: [string, string][] = []
  const sides = text.split('=')
  if (sides.length < 2) return out
  const tail = (s: string) => { let i = s.length; while (i > 0 && EXPR_CHARS.test(s[i - 1])) i--; return s.slice(i) }
  const head = (s: string) => { let i = 0; while (i < s.length && EXPR_CHARS.test(s[i])) i++; return s.slice(0, i) }
  for (let k = 0; k < sides.length - 1; k++) {
    const left = tail(sides[k]), right = head(sides[k + 1])
    out.push([left, right])
  }
  return out
}

const clean = (s: string) => s.replace(/\$/g, '').replace(/,(?=\d{3}\b)/g, '').trim().replace(/[.,;:]+$/, '').trim()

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
      const x = evaluate(a), y = evaluate(b)
      if (!eq(x, y)) errs.push(`false equation: ${a} = ${b} (left is ${show(x)})`)
    } catch {
      errs.push(`unreadable equation: "${a} = ${b}"`)
    }
  }
  return errs
}
