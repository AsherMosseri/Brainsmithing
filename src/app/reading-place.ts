// How far down a passage the reader was, kept on this device only: the
// paragraph at the top of the page, for the passages opened lately. Answers are
// in the log; this is a bookmark, and losing it costs nothing.

export interface Shelf { getItem(k: string): string | null; setItem(k: string, v: string): void }
const KEY = 'reading-place', KEPT = 6

export function placeIn(st: Shelf | null, id: string): number {
  try { const all = JSON.parse(st?.getItem(KEY) ?? '[]') as [string, number][]; return Number(all.find(([x]) => x === id)?.[1]) || 1 } catch { return 1 }
}
export function keepPlace(st: Shelf | null, id: string, n: number): void {
  try {
    const all = JSON.parse(st?.getItem(KEY) ?? '[]') as [string, number][]
    st?.setItem(KEY, JSON.stringify([[id, n], ...(Array.isArray(all) ? all : []).filter(([x]) => x !== id)].slice(0, KEPT)))
  } catch { try { st?.setItem(KEY, JSON.stringify([[id, n]])) } catch { /* storage full or off: no bookmark */ } }
}
