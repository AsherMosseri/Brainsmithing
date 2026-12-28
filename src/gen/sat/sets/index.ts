// Every question a mixed set can draw on, by half. What it's made of comes from
// four places, each fetched by its own subject's loader, and only what a half
// needs is.

import { loadEnglish } from '../../english/english.ts'
import { loadStories } from '../../math/story.ts'
import { loadReading } from '../../reading/reading.ts'
import { grammarItems, lessonItems, mathItems, readingItems } from './borrow.ts'
import { DEEP } from './hard.ts'
import type { Half, Item } from './kit.ts'
import { SHARE } from './kit.ts'
import { MADE } from './made.ts'
import { NOTES } from './notes.ts'
import { TEXT_ITEMS } from './texts.ts'
import { TOP } from './top.ts'

export interface Shelf { items: readonly Item[]; byFrom: ReadonlyMap<string, Item> }
const shelves: Partial<Record<Half, Shelf>> = {}
const loading: Partial<Record<Half, Promise<Shelf>>> = {}

/** Fetches what a half needs, once; a failed try can be made again. */
export function loadHalf(half: Half): Promise<Shelf> {
  loading[half] ??= (half === 'math' ? loadStories() : Promise.all([loadEnglish(), loadReading()])).then(() => shelfOf(half), (e: unknown) => { delete loading[half]; throw e })
  return loading[half]
}
/** Once it's loaded. */
export function shelfOf(half: Half): Shelf {
  const areas = new Set(SHARE[half].map(([a]) => a))
  return (shelves[half] ??= (() => {
    const items = [...lessonItems(), ...(half === 'math' ? [...MADE, ...DEEP, ...TOP, ...mathItems()] : [...TEXT_ITEMS, ...NOTES, ...readingItems(), ...grammarItems()])].filter((x) => areas.has(x.area))
    return { items, byFrom: new Map(items.map((x) => [x.from, x])) }
  })())
}
