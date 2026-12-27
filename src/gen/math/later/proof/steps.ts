// A proof, and the ways it's asked about: the reason for a line, what follows
// in one step, which lines a step uses, the line that doesn't hold up, the
// one that's missing, and what falls when a line is taken away. A question
// shows only the lines it needs, numbered from 1. One that rests on a line that
// isn't there says that it was shown earlier, unless that line was given.

import type { Figure, Item, Said } from './kit.ts'

export interface Proof {
  id: string
  fig: Figure
  given: string
  prove: string
  /** What each line says, its reason, and the lines above that it rests on. */
  lines: readonly (readonly [says: string, reason: string, ...rests: number[]])[]
}
const told = (p: Proof): string => `Given: ${p.given}. Prove: ${p.prove}.`
type Line = readonly [says: string, reason: string]
const line = ([says, reason]: Line): string => `${says} (${reason}).`
const low = (s: string): string => s.replace(/^(Angles?|Triangles?) /, (w) => w.toLowerCase())
type Shown = readonly number[]
const pick = (p: Proof, shown: Shown): Line[] => shown.map((k) => { const [says, reason, ...rests] = p.lines[k - 1]; return [says, rests.every((x) => shown.includes(x) || p.lines[x - 1][1] === 'given') ? reason : 'shown earlier'] })
const item = (p: Proof, how: string, rest: Omit<Item, 'id' | 'fig' | 'tell'>): Item => ({ id: `${p.id}-${how}`, fig: p.fig, tell: told(p), ...rest })
const quad = (right: Said, wrong: readonly Said[]): readonly [Said, Said, Said, Said] => [right, wrong[0], wrong[1], wrong[2]]
type Three = readonly [Said, Said, Said]
/** A reason in a sentence's place: "It’s a shared side." comes from the kind of reason it is. */
const big = (s: string): string => (/^[A-Z]{2}/.test(s) ? s : s[0].toUpperCase() + s.slice(1))

/** What's the reason for the last line shown? */
export const why = (p: Proof, shown: Shown, good: string, how: readonly string[], ...wrong: Three): Item => {
  const ls = pick(p, shown), n = ls.length
  return item(p, `why${shown.at(-1)}`, { at: 1, kind: 'the reason for a line', lines: ls.map((l, i) => (i === n - 1 ? `${l[0]}.` : line(l))), ask: `What’s the reason for line ${n}?`, how, four: quad([big(p.lines[shown.at(-1)! - 1][1]), good], wrong.map(([a, b]) => [big(a), b])) })
}
/** Which of these follows from the lines shown, in one step? */
export const next = (p: Proof, shown: Shown, to: number, good: string, how: readonly string[], ...wrong: Three): Item =>
  item(p, `next${to}`, { at: 1, kind: 'the next line', lines: pick(p, shown).map(line), ask: 'Which of these follows in one step?', how, four: quad([`${p.lines[to - 1][0]}.`, good], wrong.map(([a, b]) => [`${a}.`, b])) })
/** Which lines does the last one use, by its own reason? The ones that only led up to those don't count, so the question says "directly". */
export const uses = (p: Proof, shown: Shown, from: Shown, how: readonly string[]): Item => {
  const ls = pick(p, shown), n = ls.length, room = told(p).length + ls.reduce((k, l) => k + line(l).length + 5, 0) <= 326, at = from.map((k) => shown.indexOf(k) + 1).sort((a, b) => a - b), extra = ls.slice(0, -1).map((_, i) => i + 1).filter((i) => !at.includes(i))
  return item(p, `uses${shown.at(-1)}`, {
    at: 2, kind: 'what a line rests on', lines: ls.map(line), ask: `Which ${room ? 'lines ' : ''}does line ${n} use directly?`, how, set: at,
    off: [...extra.map((i) => [[...at, i].sort((a, b) => a - b).join(', '), `Line ${i} is true, but line ${n} doesn’t use it directly.`] as const), ...(at.length > 1 ? at.map((i) => [at.filter((j) => j !== i).join(', '), `Line ${n} needs line ${i} too: ${low(ls[i - 1][0])}.`] as const) : []), ...(extra.length > 1 ? [[ls.slice(0, -1).map((_, i) => i + 1).join(', '), `All of those are true, but line ${n} uses only some of them directly.`] as const] : [])],
  })
}
/** One line is changed so that it doesn't hold up. Which one? */
export const bad = (p: Proof, name: string, shown: Shown, at: number, now: readonly [says: string | null, reason: string | null], how: readonly string[]): Item => {
  const ls = pick(p, shown).map((l, i): Line => (shown[i] === at ? [now[0] ?? l[0], now[1] ?? p.lines[at - 1][1]] : l)), k = shown.indexOf(at) + 1
  return item(p, `bad-${name}`, { at: 2, kind: 'the line that doesn’t hold up', lines: ls.map(line), ask: 'Which line doesn’t follow from its reason?', how, num: k, off: ls.flatMap((_, i) => (i + 1 === k ? [] : [[i + 1, `Line ${i + 1} holds up. Check each one against the lines above it.`] as const])) })
}
/** One line is left out. What belongs there? */
export const gap = (p: Proof, shown: Shown, at: number, good: string, how: readonly string[], ...wrong: Three): Item => {
  const k = shown.indexOf(at)
  return item(p, `gap${at}`, { at: 3, kind: 'the missing line', lines: pick(p, shown).map((l, i) => (i === k ? 'This line is missing.' : line(l))), ask: `What belongs in line ${k + 1}?`, how, four: quad([`${p.lines[at - 1][0]}.`, good], wrong.map(([a, b]) => [`${a}.`, b])) })
}
/** A line is taken away. Which later one is the first to fail? */
export const drop = (p: Proof, shown: Shown, out: number, falls: number, how: readonly string[]): Item => {
  const ls = pick(p, shown), a = shown.indexOf(out) + 1, b = shown.indexOf(falls) + 1
  const leans = (k: number): boolean => { const rests = p.lines[k - 1].slice(2) as readonly number[]; return k !== out && rests.some((x) => x === out || leans(x)) }
  return item(p, `drop${out}`, { at: 3, kind: 'when a line is taken away', lines: ls.map(line), ask: `Without line ${a}, which later line is the first to lose its support?`, how, num: b, off: ls.flatMap((_, i) => (i + 1 <= a || i + 1 === b ? [] : [[i + 1, !leans(shown[i]) ? `Line ${i + 1} doesn’t need line ${a}.` : `Line ${i + 1} falls too, but an earlier one falls first.`] as const])) })
}
