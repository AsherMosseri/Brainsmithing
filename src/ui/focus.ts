// Where focus goes when the screen changes: to the new screen's heading, or to
// the new problem, so a screen reader reads it next instead of losing its place
// with the removed button. Focus moves only when nothing holds it (the focused
// element left with the old screen) or when it's on a button whose job is done,
// never out of a control still in use. Not on the first screen after launch,
// where the browser starts at the top as usual.
//
// The targets are headings and prompts (tabIndex -1): Enter, digits and the
// other keys still reach the screen's shortcuts, which only stand aside for controls.

let interacted = false
if (typeof window !== 'undefined') {
  for (const t of ['pointerdown', 'keydown', 'click']) window.addEventListener(t, () => { interacted = true }, { capture: true, once: true })
}

/** Nothing has focus (or what had it is gone), or it's on `done`. */
export function focusIsFree(done?: Element | null): boolean {
  const a = document.activeElement
  return !a || a === document.body || !a.isConnected || (!!done && a === done)
}

/** Moves focus to `el` (a heading, prompt or new content) if focus is free. */
export function arrive(el: HTMLElement | null | undefined, done?: Element | null): void {
  if (!el || !interacted || !focusIsFree(done)) return
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1
  el.focus({ preventScroll: true })
}
