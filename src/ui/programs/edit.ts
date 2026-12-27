// What the keys do in the editor, without a page: each works out what to type
// where, and where the cursor goes. Editor.tsx puts it in the box.

import { closing } from '../lessons/field.ts'
import { lineBreak } from '../java/typing.ts'

/** The text, and what's selected in it. */
export interface Held { value: string; from: number; to: number }
/** Put `text` in place of what's from `at[0]` to `at[1]`, then select `sel`. */
export interface Edit { at: readonly [number, number]; text: string; sel: readonly [number, number] }
const STEP = '  '

const lineStart = (v: string, at: number): number => v.lastIndexOf('\n', at - 1) + 1
const lineEnd = (v: string, at: number): number => { const i = v.indexOf('\n', at); return i < 0 ? v.length : i }
/** The text with what's in quotes and in comments blanked out, so a { in there counts for nothing. */
export const bare = (v: string): string => v.replace(/"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/g, (m) => m.replace(/[^\n]/g, ' '))
/** How many { are left open. */
const open = (v: string): number => { let n = 0; for (const c of bare(v)) if (c === '{') n++; else if (c === '}') n--; return n }

/** Enter: a new line as far in as this one, two further after a {. A { with no partner gets its } below. */
export function enter({ value: v, from, to }: Held): Edit {
  const head = v.slice(0, from), tail = v.slice(to), brk = lineBreak(v, from), after = /^[ \t]*/.exec(tail)![0].length, next = tail[after]
  // From just behind the { to where the text goes on, there's nothing but the new lines.
  if (/\{\s*$/.test(v.slice(lineStart(v, from), from))) {
    const outer = brk.slice(0, -STEP.length)
    if (next === '}') return { at: [from, to + after], text: brk + outer, sel: [from + brk.length, from + brk.length] }
    if ((next === undefined || next === '\n') && open(head + tail) > 0) return { at: [from, to + after], text: `${brk}${outer}}`, sel: [from + brk.length, from + brk.length] }
  }
  return { at: [from, to], text: brk, sel: [from + brk.length, from + brk.length] }
}
/** A } typed at the start of a line steps back out. Where every { has its } already, and the next one is just below, it goes past that one, or there'd be one too many. Null where it's just a }. */
export function brace({ value, from, to }: Held): Edit | null {
  const start = lineStart(value, from), below = /^[ \t]*\n([ \t]*\})/.exec(value.slice(to))
  if (from === to && below && !value.slice(start, from).trim() && open(value) === 0) return { at: [start, to + below[0].length], text: below[1], sel: [start + below[1].length, start + below[1].length] }
  const back = from === to ? closing(value, from) : null
  return back && { at: back, text: '}', sel: [back[0] + 1, back[0] + 1] }
}
/** Backspace in the space before a line takes a whole step. Null where it takes one sign, as ever. */
export function backspace({ value, from, to }: Held): Edit | null {
  const before = value.slice(lineStart(value, from), from)
  return from === to && /^(?: {2})+$/.test(before) ? { at: [from - 2, from], text: '', sel: [from - 2, from - 2] } : null
}
/** The lines that are touched by what's selected. A selection that ends at the start of a line leaves that one out. */
const span = ({ value, from, to }: Held): [number, number] => [lineStart(value, from), lineEnd(value, to > from && value[to - 1] === '\n' ? to - 1 : to)]
/** Tab: two spaces where the cursor is, or every selected line two further in. */
export function stepIn(x: Held): Edit {
  if (!x.value.slice(x.from, x.to).includes('\n')) return { at: [x.from, x.to], text: STEP, sel: [x.from + 2, x.from + 2] }
  const [a, b] = span(x), text = x.value.slice(a, b).split('\n').map((l) => (l ? STEP + l : l)).join('\n')
  return { at: [a, b], text, sel: [a, a + text.length] }
}
/** Shift and Tab: the line, or every selected one, two back out. Null where there's nothing to take away. */
export function stepOut(x: Held): Edit | null {
  const [a, b] = span(x), was = x.value.slice(a, b), text = was.split('\n').map((l) => l.replace(/^ {1,2}/, '')).join('\n')
  if (text === was) return null
  const many = was.includes('\n'), first = was.length - was.trimStart().length ? Math.min(2, /^ */.exec(was)![0].length) : 0
  return { at: [a, b], text, sel: many ? [a, a + text.length] : [Math.max(a, x.from - first), Math.max(a, x.to - first)] }
}
/** What was pasted, with its line ends and its tabs as they are here. */
export const pasted = (s: string): string => s.replace(/\r\n?/g, '\n').replace(/\t/g, STEP).replace(/\u00a0/g, ' ')
/** Where a line starts and ends, from 1. */
export function lineAt(value: string, n: number): [number, number] {
  const ls = value.split('\n'), k = Math.min(Math.max(n, 1), ls.length) - 1, from = ls.slice(0, k).reduce((a, l) => a + l.length + 1, 0), first = /^ */.exec(ls[k])![0].length
  return [from + first, from + ls[k].length]
}

// ---------- undo ----------

/** Letters typed one after another go back together, up to this long a pause. */
const PAUSE = 1000, MOST = 300
/** Every state the text has been in, so that undo works the same with the app's own keys, after "Start over", and in every browser. */
export class History {
  private past: { x: Held; t: number; run: boolean }[]
  private at = 0
  constructor(value: string) { this.past = [{ x: { value, from: value.length, to: value.length }, t: 0, run: false }] }
  /** The text is now this. Taking in the same text again only moves the cursor. */
  take(x: Held, now: number): void {
    const top = this.past[this.at]
    if (x.value === top.x.value) { top.x = x; return }
    // One sign more, at the end of a run of them, and not a new line.
    const one = x.value.length === top.x.value.length + 1 && x.from === x.to && x.from === top.x.to + 1 && x.value[x.from - 1] !== '\n'
    this.past.length = this.at + 1
    if (one && top.run && now - top.t < PAUSE) { this.past[this.at] = { x, t: now, run: true }; return }
    this.past.push({ x, t: now, run: one })
    if (this.past.length > MOST) this.past.shift()
    this.at = this.past.length - 1
  }
  get can(): { undo: boolean; redo: boolean } { return { undo: this.at > 0, redo: this.at < this.past.length - 1 } }
  undo(): Held | null { return this.at > 0 ? this.past[--this.at].x : null }
  redo(): Held | null { return this.at < this.past.length - 1 ? this.past[++this.at].x : null }
}
