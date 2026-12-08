// A workaround to try (device check C2, iPad, 12/8): opened in split screen,
// the Home Screen app draws the page at half scale in the top-left corner of
// its window until the window is resized. A Safari tab in split screen is
// fine, and the page's layout width is right, so it's iPadOS's web-app window
// picking the wrong scale. Changing the viewport settings and putting them
// back makes WebKit work out the page's scale again, the way a resize does.
// Not yet confirmed on the device; if it doesn't help, delete this file.

/** Home Screen app in a window narrower than the screen (split screen, Slide Over, a resized window). */
export function inNarrowWebAppWindow(env: { standalone: boolean; innerWidth: number; screenWidth: number; screenHeight: number }): boolean {
  return env.standalone && env.innerWidth < Math.min(env.screenWidth, env.screenHeight)
}

export function nudgeViewportScale(): void {
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
  if (!inNarrowWebAppWindow({ standalone, innerWidth, screenWidth: screen.width, screenHeight: screen.height })) return
  const meta = document.querySelector('meta[name="viewport"]')
  const content = meta?.getAttribute('content')
  if (!meta || !content) return
  meta.setAttribute('content', `${content}, minimum-scale=1`)
  requestAnimationFrame(() => requestAnimationFrame(() => meta.setAttribute('content', content)))
}

/** Once the page has drawn, and again whenever the app comes back to the front. */
export function watchViewportScale(): void {
  addEventListener('load', () => requestAnimationFrame(nudgeViewportScale), { once: true })
  addEventListener('pageshow', (e) => { if (e.persisted) nudgeViewportScale() })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') nudgeViewportScale() })
}
