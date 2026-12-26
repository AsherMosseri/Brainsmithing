// Strands D and E come in a file of their own (later.ts), so they don't weigh on
// starting the app. What the planner, the graph and Stats need of a trick before
// a session opens is here; the rest arrives with loadTricks() (tricks.ts).
// late.test.ts holds each line to the trick it stands for.

import type { Technique } from './types.ts'

/** The trick (with @ and its version, once that's past 1), its title, what it needs, its soft times, then n if it has no decoys and o if it's optional. */
const ROWS = `d1|Squares ending in 5|b15|5 7 13|
d2|Same front, last digits adding to 10|d1|6 8 15|
d3@3|Squares near 50 and 100|a7 b15|7 10 13|
d4|The square next door|a7 d1|6 8 11|
d5|Any 2-digit square|b8|8 10 12|
d6@2|Same distance from a round number|a7 d1|6 9 11|
d7@2|Numbers near 100 or 1,000|a7 b15|8 10 12|
d8|Two numbers in the same ten|b8|8 10 12|
d9@2|Which number to split|b15|11 13 16|
d10@2|Round up, then take back (2-digit pairs)|b9 b15|9 12 16|
d11@3|Use factors (2-digit pairs)|b13|10 12 15|
d12|Check a product crosswise|b15|12 15 18|no
d13@2|3-digit squares|b12 d5|12 16 24|
d14@3|3-digit times 2-digit|b12 d9|13 18 24|
d15@2|Cubes|b12 d5 d8|12 24 32|o
d16|Square roots of perfect squares|d1|8 10 12|
d17|Cube roots of perfect cubes|d16|8 10 12|
d18|4-digit squares and 3-digit pairs|d13 d14|20 28 45|o
e1|Round, then multiply|b2 b8|6 8 11|
e2|One up, one down|e1|8 9 12|
e3|Estimate a quotient or a rate|e1 c1|10 12 14|
e4|Powers of ten|b2 a13|6 11 13|
e5|Powers of 2|a3 e4|5 10 10|
e6|Estimate a square root|d5 c8|12 14 17|
e7|The rule of 72|c1|6 7 9|
e8|Count the doublings|e7|10 12 15|
e9@2|Miles, kilos and degrees|a3 b2|9 9 12|
e10|What it comes to in a year|b7 a12|7 6 10|
e11|From one time to another|a9|12 13 17|
e12|The weekday of a date this year|b1|12 14 16|
e13|The weekday of any date, 2000 to 2099|e12 a3|15 24 27|
e14|Weekdays in other centuries|e13|25 25 28|o
e16|Check a product|a14 e1|10 14 17|n
e17|A code for remembering numbers|e5|8 11 15|no`

let made: ReadonlyMap<string, Technique> | null = null
export const bringTricks = (xs: readonly Technique[]): void => { made = new Map(xs.map((t) => [t.id, t])) }
export const tricksLoaded = (): boolean => made !== null
function trick(id: string): Technique {
  if (!made) throw new Error('strands D and E aren’t loaded yet')
  return made.get(id)!
}
const full = (x: string) => `mm.${x}`

/** Tricks worth offering that nothing builds on. The planner leaves them till the rest of their strand is known (plan.ts). */
export const OPTIONAL: ReadonlySet<string> = new Set(ROWS.split('\n').filter((r) => r.endsWith('o')).map((r) => full(r.split(/[|@]/)[0])))

export const LATE: readonly Technique[] = ROWS.split('\n').map((row): Technique => {
  const [name, title, needs, times, marks] = row.split('|'), [short, v = '1'] = name.split('@'), id = full(short)
  return {
    id, v: Number(v), strand: id[3].toUpperCase() as Technique['strand'], title,
    prereqs: needs.split(' ').map(full), softTime: times.split(' ').map(Number) as unknown as Technique['softTime'],
    get when() { return trick(id).when },
    // Stats is open before any session, and says nothing of them until they're here.
    get ranges() { return made ? trick(id).ranges : ['', '', ''] as const },
    gen: (r, tier) => trick(id).gen(r, tier),
    ...(marks.includes('n') ? {} : { decoy: (r, tier) => trick(id).decoy!(r, tier) }),
    applies: (p) => trick(id).applies(p),
    steps: (p) => trick(id).steps(p),
  }
})
