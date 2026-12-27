// The session screen's timing rules, apart from the screen: which input the
// copy-a-number baseline is for, when an answer's time stops counting, and
// when the opt-in countdown shows.

import { needsCopyCheck } from '../engine/copy.ts'
import type { Derived } from '../engine/fold.ts'
import type { BlockKind } from '../engine/session.ts'
import type { Input } from '../sync/events.ts'

/**
 * The input to time against: the likely one if this device has its copy
 * baseline, else the other one if only it has, else null (run the timing
 * check). So a device that did the check with the other input doesn't repeat
 * it at every session.
 */
export function baselineInput(d: Derived, writer: string, likely: Input): Input | null {
  if (!needsCopyCheck(d, writer, likely)) return likely
  const other: Input = likely === 'pad' ? 'kbd' : 'pad'
  return needsCopyCheck(d, writer, other) ? null : other
}

/** The input most of the timing check was typed with (a tie goes to the first one used). */
export function mostUsed(inputs: readonly Input[], fallback: Input): Input {
  if (!inputs.length) return fallback
  const pad = inputs.filter((x) => x === 'pad').length
  const kbd = inputs.length - pad
  return pad === kbd ? inputs[0] : pad > kbd ? 'pad' : 'kbd'
}

interface Listens {
  addEventListener(type: string, fn: () => void): void
  removeEventListener(type: string, fn: () => void): void
}

/**
 * Calls `away` when the page is hidden or the window loses focus (another app
 * in front, or beside it in split view), so that answer's time doesn't count.
 * Returns the cleanup.
 */
export function watchAway(win: Listens, doc: Listens & { visibilityState: string }, away: () => void): () => void {
  const onVis = () => { if (doc.visibilityState !== 'visible') away() }
  doc.addEventListener('visibilitychange', onVis)
  win.addEventListener('blur', away)
  return () => { doc.removeEventListener('visibilitychange', onVis); win.removeEventListener('blur', away) }
}

/**
 * The opt-in countdown. Never on lessons and refreshers (taught untimed) or the
 * baseline (timed silently), and never when calm: in wind-down or after
 * bedtime, which has no timed rounds.
 */
export const countdownShown = (o: { timer: boolean; block: BlockKind; calm: boolean }) =>
  o.timer && !o.calm && o.block !== 'lesson' && o.block !== 'rebuild' && o.block !== 'baseline'

/**
 * Whether a question has a scratch pad: one that's worked out, in math or mental
 * math, and never against a clock. That's the countdown, and the first check,
 * whose silent times are what later ones are held to. Everywhere else opening it
 * is thinking time like any other: the answer's time goes on, and nothing
 * records that it was open.
 */
export const scratchOffered = (o: { worked: boolean; timed: boolean; block: BlockKind }) => o.worked && !o.timed && o.block !== 'baseline'
