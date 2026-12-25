// On a phone, a question with a picture is taller than the room its keypad
// leaves, so there the keypad stays at the bottom of the screen, over the page
// (.docked in base.css). What's being written then has to stay clear of it.

const GAP = 8

/** How far to scroll so that a box from `top` to `bottom` shows between the screen's top edge and the keypad's, `floor`. One too tall for that shows from its top. */
export function scrollFor(top: number, bottom: number, floor: number): number {
  if (bottom > floor - GAP) return Math.max(0, Math.min(bottom - floor + GAP, top - GAP))
  return top < GAP ? top - GAP : 0
}

/** Scrolls just enough to bring `el` out from behind the keypad, where it's docked. */
export function clearOfPad(el: Element | null | undefined): void {
  const pad = el?.closest('.docked')?.querySelector('.keypad')
  if (!el || !pad || getComputedStyle(pad).position !== 'sticky') return
  const box = el.getBoundingClientRect(), by = scrollFor(box.top, box.bottom, pad.getBoundingClientRect().top)
  if (by) window.scrollBy(0, by)
}
