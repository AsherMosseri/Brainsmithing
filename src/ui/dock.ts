// On a phone, a question with a picture is taller than the room its keypad
// leaves, so there the keypad stays at the bottom of the screen, over the page
// (.docked in base.css). What's being written then has to stay clear of it,
// and the picture it's about has to show with it.

const GAP = 8

/**
 * How far to scroll so that a box from `top` to `bottom` shows between the
 * screen's top edge and the keypad's, `floor`. One too tall for that shows
 * from its top. `above` is where the picture starts, when the box goes with
 * one: if there's room for everything from there, all of it shows, wherever
 * the page was scrolled to.
 */
export function scrollFor(top: number, bottom: number, floor: number, above = top): number {
  const from = bottom - above <= floor - GAP ? Math.min(above, top) : top
  if (bottom > floor - GAP) return Math.max(0, Math.min(bottom - floor + GAP, from - GAP))
  return from < GAP ? from - GAP : 0
}

/** Scrolls just enough to bring `el` out from behind the keypad, where it's docked, with `picture` above it if both fit. */
export function clearOfPad(el: Element | null | undefined, picture?: Element | null): void {
  const pad = el?.closest('.docked')?.querySelector('.keypad')
  if (!el || !pad || getComputedStyle(pad).position !== 'sticky') return
  const box = el.getBoundingClientRect(), by = scrollFor(box.top, box.bottom, pad.getBoundingClientRect().top, picture?.getBoundingClientRect().top)
  if (by) window.scrollBy(0, by)
}
