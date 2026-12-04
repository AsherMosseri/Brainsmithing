// Home Screen install guidance. On iPhone and iPad the app strongly guides an
// install: Home Screen apps keep their own storage, while Safari clears a
// site's data after 7 days unused, which would lose unsynced answers.

export interface Env {
  userAgent: string
  /** navigator.maxTouchPoints, to tell an iPad (which reports as a Mac) from a Mac. */
  maxTouchPoints: number
  /** display-mode: standalone, or iOS's navigator.standalone. */
  standalone: boolean
}

export type InstallAdvice = 'installed' | 'ios' | 'optional'

export const isAppleTouch = (env: Pick<Env, 'userAgent' | 'maxTouchPoints'>) =>
  /iPhone|iPad|iPod/.test(env.userAgent) || (/Macintosh/.test(env.userAgent) && env.maxTouchPoints > 1)

/** Installed already; an iPhone or iPad in the browser (show the Share, Add to Home Screen steps); or anything else (no nagging). */
export function installAdvice(env: Env): InstallAdvice {
  if (env.standalone) return 'installed'
  return isAppleTouch(env) ? 'ios' : 'optional'
}

export function currentEnv(): Env {
  return {
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    standalone: matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true,
  }
}
