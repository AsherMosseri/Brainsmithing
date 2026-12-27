// The clues in words. Each is one short sentence about people, by name or by
// what they did ("whoever adopted the rabbit"), with a few ways to say most of
// them. Hints use the same words.

import type { Clue, GridPuzzle, Ref } from './clue.ts'
import { SETTINGS, type InOrder, type Item, type Setting, type Things } from './settings.ts'

/** What the words need from a puzzle. */
export type Told = Pick<GridPuzzle, 'setting' | 'people' | 'lists' | 'ordered'>

const settingById = new Map(SETTINGS.map((s) => [s.id, s]))
export const settingOf = (p: Pick<Told, 'setting'>): Setting => settingById.get(p.setting)!
/** Every list a setting has: its two, then the one in order. */
export const allLists = (s: Setting): readonly Things[] => [...s.things, s.order]
/** The puzzle's list by its place on the board, from 1: 0 is the people. */
export const listOf = (p: Told, list: number): Things => allLists(settingOf(p))[p.lists[list - 1].of]
const itemOf = (p: Told, [list, i]: Ref): Item => listOf(p, list).items[p.lists[list - 1].items[i]]

export const titleOf = (p: Told, list: number) => (list === 0 ? 'People' : listOf(p, list).title)
/** On the board: "Amara", "rabbit". */
export const labelOf = (p: Told, r: Ref) => (r[0] === 0 ? p.people[r[1]] : itemOf(p, r).label)
/** In full, for a screen reader: "Wednesday" where the board says "Wed". */
export const spokenOf = (p: Told, r: Ref) => (r[0] === 0 ? p.people[r[1]] : itemOf(p, r).say.replace(/^the /, ''))

/** "10, 20 or 40 points": what they count is said once. */
export function told(p: Told, rs: readonly Ref[], word: 'or' | 'and' = 'or'): string {
  const xs = rs.map((r) => (r[0] === 0 ? p.people[r[1]] : itemOf(p, r).say)), of = /^\d+ (\D+)$/.exec(xs[0])?.[1]
  const short = of && xs.length > 1 && xs.every((x) => x.endsWith(` ${of}`)) ? xs.map((x, i) => (i < xs.length - 1 ? x.slice(0, -of.length - 1) : x)) : xs
  return short.length < 2 ? short.join('') : `${short.slice(0, -1).join(', ')} ${word} ${short.at(-1)}`
}

const Cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const did = (p: Told, r: Ref) => `${listOf(p, r[0]).did} ${itemOf(p, r).say}`
const didnt = (p: Told, r: Ref) => `${listOf(p, r[0]).didnt} ${itemOf(p, r).say}`
/** Someone, by name or by what they did. `turn` picks between two ways to say the second. */
export const someone = (p: Told, r: Ref, turn = 0) => (r[0] === 0 ? p.people[r[1]] : `${turn % 2 ? 'the person who' : 'whoever'} ${did(p, r)}`)

/** Whether two things go together, as a sentence. A person comes first, or else the one that's asked for. */
export function fact(p: Told, a: Ref, b: Ref, yes: boolean, turn = 0): string {
  if (b[0] === 0) return fact(p, b, a, yes, turn)
  return Cap(`${someone(p, a, turn)} ${yes ? did(p, b) : didnt(p, b)}.`)
}

export function sayClue(p: Told, c: Clue): string {
  // The shorter way, where the sentence is long already.
  const { turn: t } = c, long = c.k === 'pair' || c.k === 'apart' || (c.k === 'more' && c.a[0] > 0 && c.b[0] > 0), one = (r: Ref) => someone(p, r, long ? 0 : t)
  switch (c.k) {
    case 'is': case 'not': return fact(p, c.a, c.b, c.k === 'is', t)
    case 'neither':
      return c.b[0] === 0 ? `Neither ${one(c.b)} nor ${one(c.c)} ${did(p, c.a)}.` : Cap(`${one(c.a)} ${listOf(p, c.b[0]).didnt} ${told(p, [c.b, c.c])}.`)
    case 'apart': return Cap(`${one(c.a)}, ${one(c.b)}, and ${one(c.c)} are three different people.`)
    case 'or': {
      if (c.b[0] === 0) return `Either ${one(c.b)} or ${one(c.c)} ${did(p, c.a)}.`
      return Cap(`${one(c.a)} ${listOf(p, c.b[0]).did} either ${told(p, [c.b, c.c])}.`)
    }
    case 'one': return Cap(`${one(c.a)} either ${did(p, c.b)} or ${did(p, c.c)}, but not both.`)
    case 'more': {
      const o = settingOf(p).order as InOrder, up = t < 2, [x, y] = up ? [c.a, c.b] : [c.b, c.a]
      return Cap(`${one(x)} ${c.next ? (up ? o.up1 : o.down1) : up ? o.up : o.down} ${one(y)}.`)
    }
    case 'pair': return `Of ${one(c.a)} and ${one(c.b)}, one ${did(p, c.x)} and the other ${did(p, c.y)}.`
  }
}

const COUNT: Record<number, string> = { 3: 'three', 4: 'four' }
/** The first line: where, how many people, and what each did. */
export function sayIntro(p: Told): string {
  const parts = p.lists.map((_, k) => listOf(p, k + 1).each)
  return `${settingOf(p).at}, ${COUNT[p.people.length]} people each ${parts.length < 3 ? parts.join(' and ') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`}.`
}
/** What there is on each list, in words, for whoever can't see the board. */
export const sayLists = (p: Told): string[] => [0, ...p.lists.map((_, k) => k + 1)].map((l) => `${titleOf(p, l)}: ${p.people.map((_, i) => spokenOf(p, [l, i])).join(', ')}${l === p.lists.length && p.ordered ? ', in order' : ''}.`)

/** Whether every word a kept puzzle needs is still there. */
export const readable = (p: Told): boolean => settingById.has(p.setting) && p.lists.every((l) => { const { items } = allLists(settingOf(p))[l.of] ?? { items: [] }; return l.items.every((i) => i in items) })
