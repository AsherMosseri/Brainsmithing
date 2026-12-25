// What the biology makers share: things to sort, the genetic code, a tree of
// animals and how it's drawn, and pairs of gene copies.

import type { Rng } from '../../engine/rng.ts'
import { good, opt, type Draft, type Maker, type Unit } from '../plain/kit.ts'

// ---------- things to sort ----------

/** A thing, the groups it's in, and a true line about it, which is said when it's ticked by mistake or missed. */
export type Item = readonly [text: string, groups: string, note: string]
/** For each group: what's asked, and why. */
export type Asks = Readonly<Record<string, readonly [ask: string, why: string]>>
/** "Tick every one that…", out of five things. From one to four of them hold. */
export const sorted = (items: readonly Item[], asks: Asks, scene?: string): ((r: Rng) => Draft) => (r) => {
  const group = r.pick(Object.keys(asks)), is = (x: Item) => x[1].split(' ').includes(group)
  const yes = r.shuffle(items.filter(is)), no = r.shuffle(items.filter((x) => !is(x)))
  const n = r.int(Math.max(1, 5 - no.length), Math.min(4, yes.length)), [ask, why] = asks[group]
  return { ...(scene ? { scene: { text: [scene] } } : {}), ask, options: [...yes.slice(0, n).map(([t, , w]) => good(t, w)), ...no.slice(0, 5 - n).map(([t, , w]) => opt(t, w))], why }
}

// ---------- the genetic code ----------

/** By the first letter, the second and the third, each in the order U, C, A, G. A star is a stop. */
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'
export const RNA = 'UCAG'
export const acid = (codon: string): string => CODE[[...codon].reduce((n, x) => n * 4 + RNA.indexOf(x), 0)]
export const NAMES: Readonly<Record<string, string>> = {
  A: 'alanine', C: 'cysteine', D: 'aspartic acid', E: 'glutamic acid', F: 'phenylalanine', G: 'glycine', H: 'histidine', I: 'isoleucine', K: 'lysine', L: 'leucine', M: 'methionine', N: 'asparagine',
  P: 'proline', Q: 'glutamine', R: 'arginine', S: 'serine', T: 'threonine', V: 'valine', W: 'tryptophan', Y: 'tyrosine', '*': 'stop',
}
export const CODONS: readonly string[] = [...RNA].flatMap((a) => [...RNA].flatMap((b) => [...RNA].map((c) => a + b + c)))
export const SENSE: readonly string[] = CODONS.filter((c) => acid(c) !== '*')
export const STOPS: readonly string[] = CODONS.filter((c) => acid(c) === '*')
export const threes = (s: string): string[] => s.match(/.{3}/g) ?? []
/** The letters of a chain, up to the first stop. */
export function chain(codons: readonly string[]): string { let s = ''; for (const c of codons) { if (acid(c) === '*') break; s += acid(c) } return s }
const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
/** The part of the code's table that a question needs, in order of the alphabet. */
export const table = (codons: readonly string[]): string[][] => [['Codon', 'Letter', 'It means'], ...[...new Set(codons)].sort(byName).map((c) => (acid(c) === '*' ? [c, '', 'stop'] : [c, acid(c), NAMES[acid(c)]]))]
const DNA_TO_RNA: Readonly<Record<string, string>> = { A: 'U', T: 'A', C: 'G', G: 'C' }
export const toRna = (dna: string): string => [...dna].map((x) => DNA_TO_RNA[x]).join('')
const RNA_TO_DNA: Readonly<Record<string, string>> = { A: 'T', U: 'A', C: 'G', G: 'C' }
export const toDna = (rna: string): string => [...rna].map((x) => RNA_TO_DNA[x]).join('')
export const partner = (dna: string): string => toRna(dna).replace(/U/g, 'T')

// ---------- a tree of living things ----------

export type Tree = string | readonly [Tree, Tree]
/** Who's nearer to whom, as far as this page needs. */
export const LIFE: Tree = ['Oak', ['Mushroom', ['Shark', [['Crocodile', 'Chicken'], [['Hippo', 'Whale'], ['Monkey', ['Orangutan', ['Gorilla', ['Chimp', 'Human']]]]]]]]]
export const tips = (t: Tree): string[] => (typeof t === 'string' ? [t] : t.flatMap(tips))
/** The tree with only these left in it. */
export function prune(t: Tree, keep: ReadonlySet<string>): Tree | null {
  if (typeof t === 'string') return keep.has(t) ? t : null
  const [a, b] = t.map((x) => prune(x, keep))
  return a && b ? [a, b] : a ?? b
}
/** Turning the branches at a fork changes nothing in what the tree says. */
export const turned = (t: Tree, r: Rng): Tree => { if (typeof t === 'string') return t; const two = [turned(t[0], r), turned(t[1], r)] as const; return r.bool() ? two : [two[1], two[0]] }
/** The smallest branch that has all of these. */
export function branch(t: Tree, all: readonly string[]): Tree { if (typeof t === 'string') return t; const inside = t.find((x) => all.every((n) => tips(x).includes(n))); return inside ? branch(inside, all) : t }
const depth = (t: Tree): number => (typeof t === 'string' ? 0 : 1 + Math.max(depth(t[0]), depth(t[1])))
/** Drawn in lines of text, the oldest fork at the left and a name on every other line. */
export function drawn(t: Tree): string[] {
  const names = tips(t), wide = depth(t) * 3, grid = Array.from({ length: names.length * 2 - 1 }, () => Array<string>(wide).fill(' '))
  let next = 0
  const lay = (x: Tree, from: number): number => {
    if (typeof x === 'string') { const row = next * 2; next++; for (let c = from; c < wide; c++) grid[row][c] = '─'; return row }
    const at = wide - depth(x) * 3
    const top = lay(x[0], at + 1), bottom = lay(x[1], at + 1), mid = (top + bottom) >> 1
    for (let i = top + 1; i < bottom; i++) grid[i][at] = '│'
    grid[top][at] = '┌'; grid[bottom][at] = '└'; grid[mid][at] = '┤'
    for (let c = from; c < at; c++) grid[mid][c] = '─'
    return mid
  }
  lay(t, 0)
  return grid.map((line, i) => (i % 2 ? line.join('').trimEnd() : `${line.join('')} ${names[i / 2]}`))
}

// ---------- two copies of a gene ----------

/** The four boxes of a square: one copy from each parent. */
export const boxes = (a: readonly string[], b: readonly string[]): string[][] => a.flatMap((x) => b.map((y) => [x, y]))
export const share = (all: readonly string[][], has: (pair: string[]) => boolean): number => all.filter(has).length / all.length * 100

// ---------- wrong answers that happen to be right ----------

const right = (d: Draft) => (d.num ? d.num.value : d.words?.[0])
const honest = ([name, make]: Maker): Maker => [name, (r) => { const d = make(r); return d.slips ? { ...d, slips: d.slips.filter(([x], i, all) => x !== right(d) && all.findIndex(([y]) => y === x) === i) } : d }]
/** With some numbers, or some letters, a wrong way comes out right. Nobody should be told that answer is a slip. */
export const noLuckySlips = (u: Unit): Unit => ({
  ...u, skills: u.skills.map((s) => ({ ...s, bank: Object.fromEntries(Object.entries(s.bank).map(([kind, makers]) => [kind, makers.map(honest)])) })),
})
