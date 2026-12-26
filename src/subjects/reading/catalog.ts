// Reading as the planner sees it: which passages have been read, how long and
// how hard the next should be, and which is next. It reads the log alone, so a
// day can be planned before the passages are fetched: a passage's length and
// band are in its name ("rg.m2.anning").
//
// A passage's life: "started" when it's opened, "placed" when its last question
// is answered, and never seen again until every one of its length has been read
// ("rebuilt" when that happens). Nothing about reading gets a card.

import type { Derived } from '../../engine/fold.ts'
import type { Slot } from '../../engine/session.ts'
import type { NewEv } from '../../sync/events.ts'
import { type Band, type Kind, type Size } from '../../gen/reading/kit.ts'
import { allPassages, findPassage, passageVersion, readingLoaded, type ReadingProblem } from '../../gen/reading/reading.ts'

export type { Band, Kind, Size }
export const READING = 'rg'
/** Marked, beside READING itself, on a day reading takes English's turn. */
export const READING_TURN = 'rg.turn'
export const isReading = (id: string): boolean => id === READING || id.startsWith('rg.')
const NAME = /^rg\.([smlx])([123])\.[a-z0-9-]+$/
export const isPassage = (id: string): boolean => NAME.test(id)
export const sizeOf = (id: string): Size => NAME.exec(id)![1] as Size
export const bandOf = (id: string): Band => Number(NAME.exec(id)![2]) as Band

/** How many passages there are of each length, by band (checked by a test), so a plan knows when they've run out without fetching them. */
export const PASSAGE_COUNT: Readonly<Record<Size, readonly [number, number, number]>> = { s: [19, 19, 22], m: [8, 12, 10], l: [3, 4, 3], x: [1, 1, 1] }
const countOf = (size: Size) => PASSAGE_COUNT[size].reduce((a, b) => a + b, 0)

/** The skill an answer is logged under: the kind of question. */
export const kindSkill = (kind: Kind): string => `rg.${kind}`
export const KIND_TITLES: Readonly<Record<Kind, string>> = {
  central: 'Main ideas', detail: 'Details', infer: 'Reading between the lines', evidence: 'Finding the evidence', word: 'Words in context', structure: 'How a text is built', compare: 'Comparing two texts', data: 'Tables beside a text',
}
export const titleReading = (id: string): string | undefined => !isReading(id) ? undefined
  : isPassage(id) ? findPassage(id)?.title ?? 'Reading' : KIND_TITLES[id.slice(3) as Kind] ?? 'Reading'

/** About how long one takes to read and answer, in seconds: at some 200 words a minute, and half a minute a question with its reasons. */
export const READ_S = { s: 95, m: 330 } as const
/** Short passages in one turn. */
export const SHORT_A_TURN = 2
/** Study days before a passage may come around again, once every one of its length has been read. */
export const AGAIN_DAYS = 60

const marks = (d: Derived, id: string) => d.marks[id] ?? {}
const opened = (d: Derived): string[] => Object.keys(d.marks).filter((id) => isPassage(id) && d.marks[id].started !== undefined)
/** Passages read to the end, in the order they were. */
export const finished = (d: Derived): string[] => opened(d).filter((id) => d.marks[id].placed !== undefined).sort((a, b) => d.marks[a].placed! - d.marks[b].placed! || (a < b ? -1 : 1))
/** Begun, and neither finished nor put aside. */
const partWay = (d: Derived, id: string) => { const m = marks(d, id); return m.started !== undefined && m.placed === undefined && m.stops === undefined }

/** What the first reading of each passage's questions came to, in one walk through the log's items: there can be thousands, and a session asks after every answer. */
function resultsOf(d: Derived, ids: readonly string[]): Map<string, { asked: number; right: number }> {
  const out = new Map(ids.map((id) => [id, { asked: 0, right: 0 }])), seen = new Set<string>()
  // A second reading adds to the same counts, so only questions asked once are told apart; there's none until everything has been read.
  for (const key of Object.keys(d.items)) {
    const r = out.get(key.slice(0, key.indexOf('#'))), q = key.slice(0, key.indexOf('@'))
    if (!r || seen.has(q)) continue
    seen.add(q)
    if (d.items[key].n === 1) { r.asked++; r.right += d.items[key].wrong ? 0 : 1 }
  }
  return out
}
export const resultOf = (d: Derived, id: string): { asked: number; right: number } => resultsOf(d, [id]).get(id)!

/** How long and how hard the next passage should be. "l" means the longer reads are worth suggesting; a session's are never longer than "m". */
export interface Level { size: 's' | 'm' | 'l'; band: Band }
export const FIRST_LEVEL: Level = { size: 'm', band: 2 }
/** One step up after this many questions at this rate, and one down after fewer: one dial at a time, and then the count starts over. */
export const STEP_UP = { asked: 12, rate: 0.8 } as const, STEP_DOWN = { asked: 8, rate: 0.6 } as const
/** Up: length first, as far as a session goes; then the band; then the longer reads. Down: length first, then the band. */
export function stepped({ size, band }: Level, way: 'up' | 'down', slow = false): Level {
  if (way === 'up') return size === 's' && !slow ? { size: 'm', band } : band < 3 ? { size, band: (band + 1) as Band } : { size: slow ? size : 'l', band }
  return size === 'l' ? { size: 'm', band } : size === 'm' ? { size: 's', band } : { size, band: Math.max(1, band - 1) as Band }
}
/** The level now: every passage finished so far, walked through in order. */
export function levelNow(d: Derived): Level {
  let at = FIRST_LEVEL, asked = 0, right = 0, slow = false
  const done = finished(d), results = resultsOf(d, done)
  for (const id of done) {
    const r = results.get(id)!
    asked += r.asked; right += r.right
    slow ||= d.marks[id].setback !== undefined
    const way = asked >= STEP_UP.asked && right / asked >= STEP_UP.rate ? 'up' : asked >= STEP_DOWN.asked && right / asked < STEP_DOWN.rate ? 'down' : null
    if (way) { at = stepped(at, way, slow); asked = 0; right = 0; slow = false }
  }
  return at
}

/** Whether there's a passage of this length to read: a new one, or one from long enough ago once they've all been read. */
export function anyLeft(d: Derived, today: number, size: Size): boolean {
  const done = finished(d).filter((id) => sizeOf(id) === size)
  return done.length < countOf(size) || done.some((id) => today - (d.marks[id].rebuilt ?? d.marks[id].placed!) >= AGAIN_DAYS)
}
/**
 * The next passage of a length: one left part-way, then the unread in the band
 * nearest the level (the easier of two as near), in the bank's order, then any put
 * aside. Once all are read, the one read longest ago. Needs the passages.
 */
export function nextPassage(d: Derived, today: number, size: Size, band: Band, not: readonly string[] = []): string | null {
  const all = allPassages().filter((p) => p.size === size && !not.includes(p.id)).map((p) => p.id)
  const going = all.find((id) => partWay(d, id))
  if (going) return going
  const rank = (id: string) => (marks(d, id).stops ? 10 : 0) + Math.abs(bandOf(id) - band) + (bandOf(id) > band ? 0.5 : 0)
  const fresh = all.filter((id) => marks(d, id).placed === undefined).sort((a, b) => rank(a) - rank(b))
  if (fresh.length) return fresh[0]
  const last = (id: string) => marks(d, id).rebuilt ?? marks(d, id).placed!
  return all.filter((id) => today - last(id) >= AGAIN_DAYS).sort((a, b) => last(a) - last(b))[0] ?? null
}

export const readingItem = (id: string, q: number): string => `${id}#${q}`
/** Read to the end on an earlier day, so this is a second reading. */
export const secondTime = (d: Derived, id: string, today: number): boolean => (marks(d, id).placed ?? today) < today
/** Whether a question has been answered, in this reading of its passage as far as the log can tell. */
export const answeredReading = (d: Derived, id: string, q: number, today: number): boolean => !secondTime(d, id, today) && d.items[`${readingItem(id, q)}@${passageVersion(id)}`] !== undefined
/** A passage's questions still to ask. The first one shown opens it. */
export function passageSlots(d: Derived, id: string, today: number): Slot[] {
  const left = (findPassage(id)?.questions ?? []).map((_, q) => q).filter((q) => !answeredReading(d, id, q, today))
  return left.map((q, i): Slot => ({ tech: id, role: 'practice', q, ...(i ? {} : { opens: true as const }) }))
}
/** A session's reading: one medium passage, or a couple of short ones. */
export function readingSlots(d: Derived, today: number, size: 's' | 'm'): Slot[] {
  if (!readingLoaded()) return []
  const { band } = levelNow(d), picked: string[] = []
  for (let i = 0; i < (size === 's' ? SHORT_A_TURN : 1); i++) { const id = nextPassage(d, today, size, band, picked); if (id) picked.push(id) }
  return picked.flatMap((id) => passageSlots(d, id, today))
}

/** Slower than this, all of it with the page in view, and length waits: about 70 words a minute, and two minutes to spare. Nothing on the screen says so. */
export const slowRead = (words: number, ms: number): boolean => ms > (words / 70) * 60_000 + 120_000

// ---------- "A longer read" ----------

/** The passages to pick from, in the lengths a session has no room for first: any left part-way, then each length's unread ones, the nearest band first. */
export function longerShelf(d: Derived, today: number): { going: string[]; shelves: { size: Size; ids: string[] }[]; read: string[] } {
  const { size, band } = levelNow(d), all = allPassages().filter((p) => p.size !== 's').map((p) => p.id)
  const going = all.filter((id) => partWay(d, id)), done = finished(d).filter((id) => all.includes(id)).reverse()
  const far = (id: string) => Math.abs(bandOf(id) - band) + (bandOf(id) > band ? 0.5 : 0)
  // Long ones lead once reading is going well enough for the level to say so; medium ones until then.
  const order: Size[] = size === 'l' ? ['l', 'x', 'm'] : ['m', 'l', 'x']
  return {
    going, read: done,
    shelves: order.map((z) => {
      const own = all.filter((id) => sizeOf(id) === z && !going.includes(id)), fresh = own.filter((id) => !done.includes(id))
      // Nothing comes around again until every one of its length has been read, nor on the day it was.
      return { size: z, ids: (fresh.length ? fresh : own.filter((id) => d.marks[id].placed !== today)).sort((a, b) => far(a) - far(b)) }
    }),
  }
}
/** What an answer on "A longer read" leaves in the log: the same as in a session, and nothing a session's plan counts. */
export function readingEvents(d: Derived, p: ReadingProblem, q: number, resp: string, ms: number, vis: boolean, last: boolean): NewEv[] {
  const id = p.tech, x = findPassage(id)!.questions[q]
  return [
    { k: 'rv', card: id, item: readingItem(id, q), skill: kindSkill(x.kind), b: p.b, c: 1 / p.answer.options.length, cv: passageVersion(id), g: null, ok: resp === p.answer.text, ms: Math.round(ms), vis, blk: 'dive', resp },
    ...(last ? [{ k: 'mk', skill: id, mark: d.marks[id]?.placed === undefined ? 'placed' : 'rebuilt' } as const] : []),
  ]
}

/** Whether this version of the app has a passage (always, while they aren't there to ask). */
export const knownPassage = (id: string): boolean => !isPassage(id) || !readingLoaded() || findPassage(id) !== undefined || ['l', 'x'].includes(sizeOf(id))
