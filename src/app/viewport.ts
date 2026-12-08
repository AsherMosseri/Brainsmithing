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
  if (!inNarrowWebAppWindow({ standalone: standalone(), innerWidth, screenWidth: screen.width, screenHeight: screen.height })) return
  const meta = document.querySelector('meta[name="viewport"]')
  const content = meta?.getAttribute('content')
  if (!meta || !content) return
  meta.setAttribute('content', `${content}, minimum-scale=1`)
  requestAnimationFrame(() => requestAnimationFrame(() => meta.setAttribute('content', content)))
}

/**
 * The Home Screen app shown as a window on an iPad (split screen, Slide Over,
 * a resized window): the window's own controls (three dots, top-left) sit over
 * the page there, so screens start below them. Touch only, so a Mac web app
 * (whose title bar sits outside the page) is left alone.
 */
export function isWindowedWebApp(env: { standalone: boolean; touchPoints: number; landscape: boolean; innerWidth: number; screenWidth: number; screenHeight: number }): boolean {
  if (!env.standalone || env.touchPoints < 2) return false
  const fullWidth = env.landscape ? Math.max(env.screenWidth, env.screenHeight) : Math.min(env.screenWidth, env.screenHeight)
  return env.innerWidth < fullWidth - 1
}

function standalone(): boolean {
  return matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
}

function markWindowed(): void {
  const on = isWindowedWebApp({
    standalone: standalone(), touchPoints: navigator.maxTouchPoints, landscape: matchMedia('(orientation: landscape)').matches,
    innerWidth, screenWidth: screen.width, screenHeight: screen.height,
  })
  document.documentElement.classList.toggle('windowed', on)
}

/**
 * Right away, then a few times while the page settles (a nudge only at load
 * didn't help on the iPad, 12/8), and again whenever the app comes back to the
 * front. The windowed mark follows every resize.
 */
export function watchViewportScale(): void {
  markWindowed()
  addEventListener('resize', markWindowed)
  nudgeViewportScale()
  for (const ms of [150, 600, 1500]) setTimeout(nudgeViewportScale, ms)
  addEventListener('load', () => requestAnimationFrame(nudgeViewportScale), { once: true })
  addEventListener('pageshow', (e) => { if (e.persisted) nudgeViewportScale() })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { markWindowed(); nudgeViewportScale() } })
}
