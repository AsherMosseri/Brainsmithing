// The Home Screen app shown as a window on an iPad (split screen, Slide Over,
// a resized window): iPadOS puts the window's controls (three dots) over the
// top-left of the page, so screens start below them (base.css, `.windowed`).
// Full screen shows no dots (checked on the iPad, 12/8).
//
// Also seen on 12/8: opened in split screen, the Home Screen app draws at half
// scale in the corner for under a second, then corrects itself. A Safari tab
// doesn't do it, so it's iPadOS; re-applying the viewport made no difference,
// so nothing here tries to work around it.

/** Touch only, so a Mac web app (whose title bar sits outside the page) is left alone. */
export function isWindowedWebApp(env: { standalone: boolean; touchPoints: number; landscape: boolean; innerWidth: number; screenWidth: number; screenHeight: number }): boolean {
  if (!env.standalone || env.touchPoints < 2) return false
  const fullWidth = env.landscape ? Math.max(env.screenWidth, env.screenHeight) : Math.min(env.screenWidth, env.screenHeight)
  return env.innerWidth < fullWidth - 1
}

function markWindowed(): void {
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
  const on = isWindowedWebApp({
    standalone, touchPoints: navigator.maxTouchPoints, landscape: matchMedia('(orientation: landscape)').matches,
    innerWidth, screenWidth: screen.width, screenHeight: screen.height,
  })
  document.documentElement.classList.toggle('windowed', on)
}

/** Mark the page now and after every resize (windows change size; orientation turns). */
export function watchWindowed(): void {
  markWindowed()
  addEventListener('resize', markWindowed)
}
