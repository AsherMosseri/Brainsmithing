// Answers to the letters on the "Write back" page, on this device (kept.ts says
// how). There's one to a letter. The log only hears that a letter was answered
// and how the writer said it went: never the words.

import { KeptStore, type Kept, type Shelf } from './kept.ts'

export interface KeptCarta extends Kept {
  /** The letter's name, "cartas.escribe.familia". */
  id: string
  text: string
  /** Where it was left. */
  stage: 'write' | 'look' | 'model'
  /** The things to look for that were ticked, by place. */
  ticks: readonly number[]
  /** The writer has said how it went. */
  done: boolean
}
const sound = (x: KeptCarta): KeptCarta => ({
  id: x.id, at: Number(x.at) || 0, text: String(x.text ?? ''), stage: x.stage === 'look' || x.stage === 'model' ? x.stage : 'write',
  ticks: Array.isArray(x.ticks) ? x.ticks.filter((n) => Number.isInteger(n)) : [], done: x.done === true,
})
const SHELF: Shelf<KeptCarta> = { name: 'cartas', sound }

export type CartaStore = KeptStore<KeptCarta>
export const CartaStore = {
  open: (name = 'brainsmithing-cartas', idb?: IDBFactory, channel?: string, wait?: number): Promise<CartaStore> => KeptStore.open(SHELF, name, idb, channel, wait),
  memory: (): CartaStore => KeptStore.memory(SHELF),
}
