// On a phone, a question with a picture, and a few others, is taller than the
// room its keypad leaves, so there the keypad stays at the bottom of the screen, over the page
// (.docked in base.css). What's being written then has to stay clear of it,
// and the picture it's about has to show with it.

import type { MathForm } from '../gen/math/alg/types.ts'
import { storyParts } from '../gen/math/story.ts'
import type { ServedProblem } from '../subjects/items.ts'

const GAP = 8

/** Answers whose question or pad is taller than most: matrices, logs, fractions with x in them, intervals and complex numbers, and the ones with a row of keys or a button of their own over the usual pad: trigonometry, vectors, limits, derivatives and antiderivatives. */
const TALL: ReadonlySet<MathForm> = new Set(['matrix', 'complex', 'one-log', 'logs', 'log-base', 'log-solutions', 'log-eq', 'power-eq', 'rational', 'quotient', 'span', 'between', 'exact-value', 'trig', 'wave', 'vector', 'polar', 'limit', 'rule', 'antiderivative'])
/** Drawn algebra has about 26 characters a line there, and a third line is one too many. */
const LONG = 52
/** A matrix in the question's algebra: two rows or more, with a semicolon between them. */
const MATRIX = /`[^`]*\[[^`\]]*;[^`]*`/

/** Answered on the app's own keypad. */
export const onKeypad = (a: ServedProblem['answer']): boolean => ['num', 'frac', 'mixed', 'math', 'span', 'near'].includes(a.kind)

/**
 * Whether a question asked on a keypad leaves it too little room at 320 px,
 * where the last row of keys would fall below the bar. A picture does, and a
 * story, a matrix, and algebra in three lines or more. A length of time has a longer question and a line on
 * how to type it, and an estimate a line on what's close enough.
 */
export function needsRoom(p: Pick<ServedProblem, 'answer' | 'diagram' | 'params' | 'prompt' | 'math'>): boolean {
  const a = p.answer
  if (!onKeypad(a)) return false
  return p.diagram !== undefined || a.kind === 'span' || a.kind === 'near' || (a.kind === 'math' && TALL.has(a.form)) || (p.math !== undefined && (p.prompt.length > LONG || MATRIX.test(p.math))) || storyParts(p) !== null
}

/**
 * How far to scroll so that a box from `top` to `bottom` shows between the
 * screen's top edge and the keypad's, `floor`. One too tall for that shows
 * from its top. `above` is where the picture starts, when the box goes with
 * one: if there's room for everything from there, all of it shows, wherever
 * the page was scrolled to.
 */
export function scrollFor(top: number, bottom: number, floor: number, above = top): number {
  const from = bottom - above <= floor - GAP ? Math.min(above, top) : top
  if (bottom > floor - GAP) return Math.max(0, Math.min(bottom - floor + GAP, from - GAP))
  return from < GAP ? from - GAP : 0
}

/** Scrolls just enough to bring `el` out from behind the keypad, where it's docked, with `picture` above it if both fit. */
export function clearOfPad(el: Element | null | undefined, picture?: Element | null): void {
  const pad = el?.closest('.docked')?.querySelector('.keypad')
  if (!el || !pad || getComputedStyle(pad).position !== 'sticky') return
  const box = el.getBoundingClientRect(), by = scrollFor(box.top, box.bottom, pad.getBoundingClientRect().top, picture?.getBoundingClientRect().top)
  if (by) window.scrollBy(0, by)
}
