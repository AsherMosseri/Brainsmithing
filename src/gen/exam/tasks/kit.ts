// How a longer question in parts is written: a source or none, three to seven
// lettered parts worth a point each, and for each part what earns its point, one
// answer that would, and the usual near misses with what they lack.

import type { Diagram } from '../../../diagram/types.ts'
import type { Atlas, Scene } from '../../plain/kit.ts'

export interface Near { said: string; lacks: string }
export interface Part { ask: string; earns: string; one: string; near: readonly Near[] }
export interface Task {
  /** Its own name, which is in the log and in what's kept on the device: never renamed. */
  id: string
  title: string
  /** What it stands on, by names in data/lessons/exam.json. "own" is made up here. */
  facts: readonly string[]
  /** What to read first. With no source, only what the question is about. */
  scene: Scene
  /** More to read, under the table or the map. */
  after: readonly string[]
  /** Where a real source's numbers or words come from, in a line. */
  from?: string
  parts: readonly Part[]
}
export interface TaskGroup { title: string; of: readonly Task[] }

/** The letter of a part: A to G. */
export const letter = (i: number): string => 'ABCDEFG'[i]
/** What the log calls one. Not under "src.", where the lessons are. */
export const logName = (t: Pick<Task, 'id'>): string => `part.${t.id}`

/**
 *   What's happening. A line starting | is a row of a table. What comes after
 *   the table stands under it, and so does all but the first line where there's a map.
 *   from: where it's from
 *   ? a part
 *   = what earns its point
 *   . one answer that would
 *   ~ a near miss :: what it lacks
 */
export function task(w: { id: string; title: string; facts: string; chart?: Diagram; atlas?: Atlas; text: string }): Task {
  const lines = w.text.split('\n').map((l) => l.trim()).filter(Boolean), first = lines.findIndex((l) => l.startsWith('? ')), top = lines.slice(0, first), parts: { ask: string; earns: string; one: string; near: Near[] }[] = []
  for (const l of lines.slice(first)) {
    const sign = l.slice(0, 2), says = l.slice(2).trim(), now = parts.at(-1)
    if (sign === '? ') parts.push({ ask: says, earns: '', one: '', near: [] })
    else if (sign === '= ' && now) now.earns = says
    else if (sign === '. ' && now) now.one = says
    else if (sign === '~ ' && now) { const [said, lacks] = says.split(' :: '); now.near.push({ said, lacks }) } else throw new Error(`can’t read in ${w.id}: ${l}`)
  }
  const from = top.find((l) => l.startsWith('from: '))?.slice(6), told = top.filter((l) => !l.startsWith('from: ')), isRow = (l: string) => l.startsWith('|')
  const rows = told.filter(isRow).map((l) => l.replace(/^\|/, '').split('|').map((c) => c.trim())), under = w.atlas ? 1 : rows.length ? told.findIndex(isRow) : told.length
  return {
    id: w.id, title: w.title, facts: w.facts.split(' '), parts, ...(from ? { from } : {}), after: told.slice(under).filter((l) => !isRow(l)),
    scene: { text: told.slice(0, under), ...(rows.length ? { rows } : {}), ...(w.chart ? { chart: w.chart } : {}), ...(w.atlas ? { atlas: w.atlas } : {}) },
  }
}
