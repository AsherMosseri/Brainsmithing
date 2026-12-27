// The Java programs being written, on this device (kept.ts says how). The log
// only hears that one was finished.

import { KeptStore, type Kept, type Shelf } from './kept.ts'

export interface KeptProgram extends Kept {
  /** "the.tip" for one of the page's own, "own." and a time for one from the blank page. */
  id: string
  /** What someone called it. Only on their own. */
  name?: string
  text: string
  /** The step it's at, and the furthest one opened, from 0. */
  step: number
  far: number
  /** What was tried on each step: how many different tries that didn't pass, and how many hints were opened. */
  tries?: Readonly<Record<number, number>>
  hints?: Readonly<Record<number, number>>
}
const SHELF: Shelf<KeptProgram> = { name: 'programs', sound: (x) => ({ ...x, text: String(x.text ?? ''), step: Number(x.step) || 0, far: Math.max(Number(x.far) || 0, Number(x.step) || 0), at: Number(x.at) || 0 }) }

export type ProgramStore = KeptStore<KeptProgram>
export const ProgramStore = {
  open: (name = 'brainsmithing-programs', idb?: IDBFactory, channel?: string, wait?: number): Promise<ProgramStore> => KeptStore.open(SHELF, name, idb, channel, wait),
  memory: (): ProgramStore => KeptStore.memory(SHELF),
}
