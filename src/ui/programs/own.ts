// Programs of someone's own: what a blank page starts with, and what they're called.

import type { KeptProgram } from '../../sync/programs.ts'

/** What's on a blank page: the lines every program has. */
export const BLANK = `public class Main {
  public static void main(String[] args) {
    
  }
}
`
export const OWN = 'own.'
export const isOwn = (x: KeptProgram): boolean => x.id.startsWith(OWN)
/** "My program", then "My program 2". */
export function freshName(all: Iterable<KeptProgram>): string {
  const had = new Set([...all].map((x) => x.name))
  for (let n = 1; ; n++) { const name = n === 1 ? 'My program' : `My program ${n}`; if (!had.has(name)) return name }
}
export const nameOf = (x: KeptProgram): string => x.name?.trim() || 'No name'
