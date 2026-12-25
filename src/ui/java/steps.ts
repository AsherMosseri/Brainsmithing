// What goes in the log, in order. One that fails waits, with whatever came after
// it, and is tried again when there's more to keep: an answer is never skipped.

export interface Steps {
  /** Each is tried once now. One that threw is kept for the next time. */
  add: (...more: (() => Promise<unknown>)[]) => void
  /** Settles once everything has been tried, whether it was kept or not. */
  tried: () => Promise<void>
}
export function steps(onKept: (kept: boolean) => void): Steps {
  const waiting: (() => Promise<unknown>)[] = []
  let going = Promise.resolve()
  return {
    add: (...more) => {
      waiting.push(...more)
      going = going.then(async () => {
        try {
          while (waiting.length) { await waiting[0](); waiting.shift() }
          onKept(true)
        } catch { onKept(false) }
      })
    },
    tried: () => going,
  }
}
