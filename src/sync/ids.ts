// Writer and event ids. A writer is one device install. Ids use only
// [a-z0-9_] and start with a letter, because Firestore field paths can't
// start with a digit.

const B36 = '0123456789abcdefghijklmnopqrstuvwxyz'
const SEQ_WIDTH = 6

export function newWriterId(random: () => number): string {
  let s = 'w'
  for (let i = 0; i < 5; i++) s += B36[Math.floor(random() * 36)]
  return s
}

export const isWriterId = (s: string) => /^w[a-z0-9]{5}$/.test(s)

export function eventId(writer: string, seq: number): string {
  if (!isWriterId(writer)) throw new Error(`bad writer id ${writer}`)
  if (!Number.isSafeInteger(seq) || seq < 0 || seq >= 36 ** SEQ_WIDTH) throw new RangeError(`bad seq ${seq}`)
  return `${writer}_${seq.toString(36).padStart(SEQ_WIDTH, '0')}`
}

export function parseEventId(id: string): { writer: string; seq: number } {
  const m = /^(w[a-z0-9]{5})_([a-z0-9]{6})$/.exec(id)
  if (!m) throw new Error(`bad event id ${id}`)
  return { writer: m[1], seq: parseInt(m[2], 36) }
}

/** Event time: strictly after the writer's previous event. */
export const nextTime = (now: number, lastT: number) => Math.max(now, lastT + 1)

/** Canonical order: (time, writer, sequence). Every device sorts the same way. */
export function compareEvents(a: { id: string; t: number }, b: { id: string; t: number }): number {
  if (a.t !== b.t) return a.t - b.t
  const pa = parseEventId(a.id), pb = parseEventId(b.id)
  if (pa.writer !== pb.writer) return pa.writer < pb.writer ? -1 : 1
  return pa.seq - pb.seq
}
