// Formulas and equations as the lessons use them: written plainly here
// ("Ca(OH)2"), shown with small numbers ("Ca(OH)₂"). The test has a reader of
// its own (check.ts), so that a slip here shows.

const LOW = '₀₁₂₃₄₅₆₇₈₉'
/** Small numbers after a letter or a bracket. One in front stays big. */
export const low = (f: string): string => f.replace(/(?<=[A-Za-z)])\d+/g, (d) => [...d].map((c) => LOW[Number(c)]).join(''))
/** How many of each element one of these holds. */
export function atomsOf(f: string): Record<string, number> {
  const stack: Record<string, number>[] = [{}]
  for (const [, el, n, open, close, by] of f.matchAll(/([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g)) {
    const top = stack[stack.length - 1]
    if (el) top[el] = (top[el] ?? 0) + Number(n || 1)
    else if (open) stack.push({})
    else if (close) { stack.pop(); const out = stack[stack.length - 1]; for (const [k, v] of Object.entries(top)) out[k] = (out[k] ?? 0) + v * Number(by || 1) }
  }
  return stack[0]
}
/** What an atom weighs, rounded as the questions print it. */
export const MASS: Readonly<Record<string, number>> = { H: 1, He: 4, Li: 7, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 63.5, Zn: 65, Ag: 108, Au: 197 }
export const NAME: Readonly<Record<string, string>> = { H: 'hydrogen', He: 'helium', Li: 'lithium', C: 'carbon', N: 'nitrogen', O: 'oxygen', F: 'fluorine', Ne: 'neon', Na: 'sodium', Mg: 'magnesium', Al: 'aluminum', Si: 'silicon', P: 'phosphorus', S: 'sulfur', Cl: 'chlorine', K: 'potassium', Ca: 'calcium', Fe: 'iron', Cu: 'copper', Zn: 'zinc', Ag: 'silver', Au: 'gold', Ba: 'barium', Br: 'bromine' }
export const weigh = (f: string): number => Object.entries(atomsOf(f)).reduce((s, [el, n]) => s + MASS[el] * n, 0)
export const cap = (s: string): string => s[0].toUpperCase() + s.slice(1)

/** So many of each thing, on each side. */
export type Side = readonly (readonly [number, string])[]
export type Reaction = readonly [Side, Side]
/** "2 H2 + O2 > 2 H2O" */
export const reaction = (s: string): Reaction => {
  const side = (x: string): Side => x.split(' + ').map((t) => { const [a, b] = t.trim().split(' '); return b ? [Number(a), b] : [1, a] })
  const [l, r] = s.split(' > ')
  return [side(l), side(r)]
}
/** As it's shown. `say` can put something else in place of a number: a blank, or nothing. */
export const shown = ([l, r]: Reaction, say: (n: number, at: number) => string = (n) => (n === 1 ? '' : String(n))): string => {
  let at = 0
  const side = (s: Side) => s.map(([n, f]) => `${say(n, at++)} ${low(f)}`.trim()).join(' + ')
  const left = side(l)
  return `${left} → ${side(r)}`
}
