// A problem, ready to show and to run: its lines, its blanks, and the whole
// program around whatever was typed.

import { rng } from '../../engine/rng.ts'
import type { Code, Draft, Kind, Skill } from './kit.ts'

/** Part of a line: text, or a blank by its number. */
export type Piece = string | { hole: number }
export interface Problem {
  skill: string
  kind: Kind
  seed: number
  draft: Draft
  /** What's asked, with its code words still between backticks. In `draft` they're plain. */
  asks: string
  /** The code as it's shown, a line at a time. In a problem to fix, with its bug. */
  lines: Piece[][]
  /** What goes in each blank, by the key. */
  key: string[]
  /** To fix: which line, and what it should be. */
  bug: { line: number; right: string } | null
  /** To order: the line that's shown in each place at first. */
  start: number[]
}
/** What's been typed or moved. */
export interface Answer {
  /** The blanks, or for a "says" problem the printed line. */
  typed: string[]
  /** To order: which line is in each place. */
  order?: number[]
  /** To fix: the line changed, and what it now says. */
  edit?: { line: number; text: string }
}

const MARK = /«([^»]*)»/g
/** Stands for a line break inside a mark, while the lines are taken apart. */
const BREAK = '\v'

export function makeProblem(skill: Skill, kind: Kind, seed: number): Problem {
  const makers = skill.make[kind]
  if (!makers?.length) throw new Error(`${skill.id} has no ${kind}`)
  const r = rng(`${skill.id}:${kind}:${seed}`)
  // The makers take turns, so two seeds in a row are never the same shape where there's more than one.
  const made = makers[seed % makers.length](r), draft = { ...made, ask: made.ask.replace(/`/g, '') }
  const lines: Piece[][] = [], key: string[] = []
  let bug: Problem['bug'] = null
  draft.code.replace(/^\n|\s+$/g, '').replace(MARK, (m) => m.replace(/\n/g, BREAK)).split('\n').forEach((line, n) => {
    if (kind === 'fix') {
      const m = /«([^»¦]*)¦([^»]*)»/.exec(line)
      if (m) bug = { line: n, right: line.replace(m[0], () => m[1]) }
      lines.push([m ? line.replace(m[0], () => m[2]) : line])
      return
    }
    const row: Piece[] = []
    let at = 0
    for (const m of line.matchAll(MARK)) {
      if (m.index > at) row.push(line.slice(at, m.index))
      row.push({ hole: key.length })
      // Several lines start where the first one does, so what's typed needs no more than its own steps in.
      key.push(m[1].split(BREAK).map((l, i) => (i ? l.replace(new RegExp(`^ {0,${m.index}}`), '') : l)).join('\n'))
      at = m.index + m[0].length
    }
    if (at < line.length || !row.length) row.push(line.slice(at))
    lines.push(row)
  })
  let start = lines.map((_, i) => i)
  if (kind === 'order') while (start.every((x, i) => textOf(lines[x]) === textOf(lines[i]))) start = r.shuffle(start)
  return { skill: skill.id, kind, seed, draft, asks: made.ask, lines, key, bug, start }
}
/** Several lines to write, in one box. */
export const isLong = (p: Problem): boolean => p.key.some((k) => k.includes('\n'))
/** A line's text with its blanks as a sign. */
export const textOf = (row: readonly Piece[], blank = '□'): string => row.map((x) => (typeof x === 'string' ? x : blank)).join('')

export const keyAnswer = (p: Problem): Answer => ({
  typed: p.key, ...(p.kind === 'order' ? { order: p.lines.map((_, i) => i) } : {}), ...(p.bug ? { edit: { line: p.bug.line, text: p.bug.right } } : {}),
})

/** The visible lines with an answer in them. */
export function filled(p: Problem, a: Answer): string[] {
  const put = (row: readonly Piece[]) => row.map((x, i) => {
    if (typeof x === 'string') return x
    const typed = a.typed[x.hole] ?? '', next = row[i + 1]
    // A semicolon typed where the line already has one isn't a second one.
    if (typeof next === 'string' && /^\s*;/.test(next)) return typed.replace(/[;\s]+$/, '')
    // Several lines go in as far as the first one.
    const by = row[i - 1]
    return typeof by === 'string' && !by.trim() ? typed.replace(/\n(?=[^\n])/g, `\n${by}`) : typed
  }).join('')
  if (p.kind === 'order') return (a.order ?? p.start).map((i) => put(p.lines[i]))
  return p.lines.map((row, i) => (a.edit?.line === i ? a.edit.text : put(row)))
}

/** The whole program, and where the visible lines are in it. */
export interface Whole { src: string; cases: number; from: number; to: number }
export function whole(c: Code, code: string): Whole {
  const given = c.given ?? '', cases = c.cases ?? [''], throws = c.robot ? ' throws InterruptedException' : ''
  const go = (body: string) => `static void go(${given})${throws} {\n${body}\n}`
  // Text is handed over as an object of its own, so == never passes for equals by luck.
  const fresh = (x: string) => splitArgs(x).map((v) => (/^("|new )/.test(v) ? v.replace(/"(?:[^"\\]|\\.)*"/g, 'new String($&)') : v)).join(', ')
  const calls = cases.map((x, i) => `static void case${i}()${throws} { go(${fresh(x)}); }`).join('\n')
  const [open, close] = c.inside ? [`${c.inside[0]}\n`, `\n${c.inside[1]}`] : ['', '']
  const [top, end] = !c.level || c.level === 'body' ? [`class Main {\n${calls}\nstatic void go(${given})${throws} {\n`, `\n${c.run ?? ''}\n}\n}`]
    : c.level === 'method' ? ['class Main {\n', `\n${calls}\n${go(c.run ?? '')}\n}`]
      : ['', `\nclass Main {\n${calls}\n${go(c.run ?? '')}\n}`]
  const before = top + open
  return { src: before + code + close + end + [c.beside, ...(c.parts ?? []).map((x) => x.code)].filter(Boolean).map((x) => `\n${x}`).join(''), cases: cases.length, from: before.length, to: before.length + code.length }
}
export const programOf = (p: Problem, a: Answer): Whole => whole(p.draft, filled(p, a).join('\n'))

/** The inputs of one run, in words: "score = 3, open = true". Empty when there are none. */
export function inputs(c: Code, i: number): string {
  if (c.says) return c.says[i] ?? ''
  const names = (c.given ?? '').split(',').map((s) => s.trim().split(/\s+/).at(-1)!).filter(Boolean), values = splitArgs(c.cases?.[i] ?? '')
  return names.map((n, k) => `${n} = ${(values[k] ?? '').replace(/^new \w+(?:\[\])+ /, '').replace(/^new ArrayList<>\((?:Arrays\.asList\((.*)\))?\)$/, (_, xs?: string) => `[${xs ?? ''}]`)}`).join(', ')
}
/** The code out of sight that uses a method or a class and prints what came of it, for a screen to show once there's something to say. Not the made-up robot's. */
export const usedBy = (c: Code): string[] => (c.run && (c.level ?? 'body') !== 'body' && !c.robot ? c.run.split('\n') : [])
/** The commas between values, not the ones inside quotes or braces. */
export function splitArgs(s: string): string[] {
  const out: string[] = []
  let depth = 0, quoted = '', cur = ''
  for (const c of s) {
    if (quoted) { if (c === quoted) quoted = '' } else if (c === '"' || c === "'") quoted = c
    else if ('({['.includes(c)) depth++
    else if (')}]'.includes(c)) depth--
    if (c === ',' && !depth && !quoted) { out.push(cur.trim()); cur = '' } else cur += c
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}
