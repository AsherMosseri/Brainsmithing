// The Java page's content and its reader: a file of their own, fetched the
// first time the page opens and kept on the device with the rest of the app.

type Java = typeof import('./index.ts')
let here: Java | null = null
let coming: Promise<Java> | null = null

/** Fetches it once; a failed try can be made again. */
export function loadJava(): Promise<Java> {
  coming ??= import('./index.ts').then((m) => (here = m), (e: unknown) => { coming = null; throw e })
  return coming
}
export const javaLoaded = (): boolean => here !== null

export const JAVA = 'cs.java.'
export const isJava = (id: string): boolean => id.startsWith(JAVA)
/** A name for the few places outside the page that list a Java skill: "Java: int division". */
export const titleJava = (id: string): string | undefined => (isJava(id) ? `Java: ${id.slice(JAVA.length).replace(/-/g, ' ')}` : undefined)

/** Bump a skill's version when its problems change after it has shipped. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = { 'cs.java.int-division': 2, 'cs.java.remainder': 2, 'cs.java.extends': 2, 'cs.java.telemetry': 2 }
export const javaVersion = (id: string): number => VERSIONS[id] ?? 1
