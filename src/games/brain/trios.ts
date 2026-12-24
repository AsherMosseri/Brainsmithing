// Trios: among the cards, one group of three where each feature is either the
// same on all three or different on all three. There's always exactly one.

import type { Rng } from '../../engine/rng.ts'
import { FEATURE_WORDS, FEATURES, figureKey, THIRDS, type Feature, type Figure, type Third } from './figure.ts'

/** Cards dealt, and features that differ between them. The catalog's steps, in the same order. */
export const TRIO_LEVELS: readonly { cards: number; features: 3 | 4 }[] = [
  { cards: 5, features: 3 }, { cards: 6, features: 3 }, { cards: 8, features: 3 }, { cards: 7, features: 4 }, { cards: 9, features: 4 }, { cards: 12, features: 4 },
]

const fits = (a: Third, b: Third, c: Third) => (a + b + c) % 3 === 0
export const isTrio = (a: Figure, b: Figure, c: Figure) => FEATURES.every((k) => fits(a[k], b[k], c[k]))
/** The one card that makes a trio with two others. */
const third = (a: Figure, b: Figure) => Object.fromEntries(FEATURES.map((k) => [k, (6 - a[k] - b[k]) % 3])) as Figure

export function triosIn(cards: readonly Figure[]): [number, number, number][] {
  const out: [number, number, number][] = []
  for (let a = 0; a < cards.length; a++) for (let b = a + 1; b < cards.length; b++) for (let c = b + 1; c < cards.length; c++) if (isTrio(cards[a], cards[b], cards[c])) out.push([a, b, c])
  return out
}

export interface Deal { cards: Figure[]; trio: [number, number, number]; features: 3 | 4 }
export function deal(r: Rng, step: number): Deal {
  const { cards: want, features } = TRIO_LEVELS[step]
  const all = THIRDS.flatMap((shape) => THIRDS.flatMap((count) => THIRDS.flatMap((fill) => (features === 4 ? THIRDS : THIRDS.slice(0, 1)).map((frame): Figure => ({ shape, count, fill, frame })))))
  for (;;) {
    const rest = r.shuffle(all), a = rest.pop()!, b = rest.pop()!, trio = [a, b, third(a, b)], out = [...trio]
    // Then cards that don't finish a second one, until there are enough or none is left.
    for (const c of rest) {
      if (out.length === want) break
      if (out.some((x) => figureKey(x) === figureKey(c)) || out.some((x, i) => out.slice(i + 1).some((y) => isTrio(x, y, c)))) continue
      out.push(c)
    }
    if (out.length < want) continue
    const cards = r.shuffle(out)
    return { cards, features, trio: trio.map((t) => cards.indexOf(t)).sort((x, y) => x - y) as [number, number, number] }
  }
}

const SAME: Record<Feature, string> = { shape: 'the same shape', count: 'the same number', fill: 'the same filling', frame: 'the same frame' }
/** Why three cards are a trio, or the first feature that stops them. */
export function whyTrio(a: Figure, b: Figure, c: Figure, features: 3 | 4): string {
  const ks = FEATURES.slice(0, features), off = ks.find((k) => !fits(a[k], b[k], c[k]))
  if (off) return `The ${FEATURE_WORDS[off]} is the same on two of those and different on the third.`
  const same = ks.filter((k) => a[k] === b[k]), differ = ks.filter((k) => a[k] !== b[k])
  const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
  return [same.length ? `All three have ${list(same.map((k) => SAME[k]))}.` : '', differ.length ? `${same.length ? 'The rest is' : 'Everything is'} different on each: ${list(differ.map((k) => FEATURE_WORDS[k]))}.` : ''].filter(Boolean).join(' ')
}
