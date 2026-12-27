// Team Updates: when one changes a rule, every item citing it (a card, a
// generator, a checklist or timing line) is held back until it's re-checked.
// scripts/ftc-team-update.ts reads the update (downloaded by hand into the
// gitignored private/ftc folder), finds what cites the changed rules, and
// writes the held-back ids into stale.ts; sessions skip those ids. After the
// re-check, the list is emptied and the season config's version moves on.

import { rng } from '../../engine/rng.ts'
import type { Tier } from '../../gen/mental/types.ts'
import { CARDS } from './cards.ts'
import { GENERATORS } from './catalog.ts'
import { CHECKLIST, TIMING } from './checklist.ts'

export interface Refs {
  rules: Set<string>
  tables: Set<string>
  sections: Set<string>
}

/** Rule numbers (G410, T302, A201…), tables ("Table 10-2") and sections named in a Team Update's text: "Section 11.4.3", or a heading, the bare number before a capital ("11.4.3 Some Heading"). */
export function refsIn(text: string): Refs {
  const flat = text.replace(/\s+/g, ' ')
  return {
    rules: new Set([...flat.matchAll(/\b([A-Z]\d{3})\b/g)].map((m) => m[1])),
    tables: new Set([...flat.matchAll(/\bTable (\d+-\d+)\b/g)].map((m) => m[1])),
    sections: new Set([...flat.matchAll(/\bSection (\d+(?:\.\d+)*)\b|(?<![\w.$-])([1-9]\d?(?:\.\d{1,2}){1,3}) (?=[A-Z])/g)].map((m) => m[1] ?? m[2])),
  }
}

/** Refs typed on the command line: G410, table:10-2, section:11.4.3. */
export function refsFrom(args: readonly string[]): Refs {
  const r: Refs = { rules: new Set(), tables: new Set(), sections: new Set() }
  for (const a of args) {
    if (/^[A-Z]\d{3}$/.test(a)) r.rules.add(a)
    else if (/^table:\d+-\d+$/.test(a)) r.tables.add(a.slice(6))
    else if (/^section:\d+(\.\d+)*$/.test(a)) r.sections.add(a.slice(8))
    else throw new Error(`not a rule, table:N-N or section:N.N: ${a}`)
  }
  return r
}

type Src = { rules?: readonly string[]; tables?: readonly string[]; sections?: readonly string[]; doc?: 'JPG' }
export type Doc = 'CM' | 'JPG'

/** A page reference ("page 31") rather than a section number. */
const isPage = (x: string) => !/^\d+(\.\d+)*$/.test(x)

const hits = (src: Src, refs: Refs, doc: Doc) =>
  (src.doc ?? 'CM') === doc && (
    (src.rules ?? []).some((x) => refs.rules.has(x))
    || (src.tables ?? []).some((x) => refs.tables.has(x))
    // A changed section covers the sections inside it. Page references can't be
    // matched to an update's sections, so any update to their document catches them.
    || (src.sections ?? []).some((x) => (isPage(x) ? true : [...refs.sections].some((s) => x === s || x.startsWith(`${s}.`)))))

/** What each generator cites, from a spread of seeds at every tier. */
export function generatorSources(seeds = 300): Map<string, Src[]> {
  const out = new Map<string, Src[]>()
  for (const g of GENERATORS) {
    const seen = new Map<string, Src>()
    for (const tier of [1, 2, 3] as Tier[]) {
      for (let s = 0; s < seeds; s++) {
        const src = g.gen(rng(`${g.id}:${tier}:${s}`), tier).src
        seen.set(JSON.stringify(src), src)
      }
    }
    out.set(g.id, [...seen.values()])
  }
  return out
}

export interface Citing { id: string; what: string }

/** Every item citing a changed rule, table or section of `doc`. Ids: card ids, generator ids, check.<id>, timing.<label>. */
export function citing(refs: Refs, doc: Doc = 'CM', gens: Map<string, Src[]> = generatorSources()): Citing[] {
  const out: Citing[] = []
  for (const c of CARDS) if (hits(c.src, refs, doc)) out.push({ id: c.id, what: `card: ${c.q}` })
  for (const g of GENERATORS) if ((gens.get(g.id) ?? []).some((s) => hits(s, refs, doc))) out.push({ id: g.id, what: `generator: ${g.title}` })
  if (doc === 'CM') {
    for (const grp of CHECKLIST) for (const c of grp.checks) if (hits(c, refs, doc)) out.push({ id: `check.${c.id}`, what: `checklist: ${c.text}` })
    for (const t of TIMING) if (hits(t, refs, doc)) out.push({ id: `timing.${t.label}`, what: `timing: ${t.label}` })
  }
  return out
}

/** stale.ts's contents for a list of ids. */
export function staleFile(ids: readonly string[], ver: string | null): string {
  const list = [...new Set(ids)].sort()
  return `// Written by scripts/ftc-team-update.ts. Items citing a rule that a Team Update
// changed, held back from sessions (and flagged on the Coach screen) until
// they're re-checked. Empty it, and move the season config's version on, once
// they are.

export const STALE_SINCE: string | null = ${ver ? `'${ver}'` : 'null'}

export const STALE: ReadonlySet<string> = new Set<string>(${list.length ? `[\n${list.map((id) => `  '${id}',`).join('\n')}\n]` : ''})
`
}
