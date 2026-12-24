// The second proof that a puzzle has one solution: plain counting, by trying
// every number. It knows a puzzle's rules only as "may this number go here",
// and shares nothing with the solver that reasons (grid.ts), so a mistake in
// one shows up against the other.

/** Whether `v` may go in `cell`, beside the numbers already there (0 for none). */
export type Fits = (vals: readonly number[], cell: number, v: number) => boolean

/**
 * How many ways the empty squares can be filled, stopping at `most`. `budget`
 * caps the squares tried; running out counts as too many. Hands back control
 * every few hundred squares, so a long count never holds up the page.
 */
export function* counting(n: number, givens: readonly number[], fits: Fits, most = 2, budget = 200_000): Generator<void, number> {
  const vals = [...givens]
  for (const [i, v] of vals.entries()) {
    if (!v) continue
    vals[i] = 0
    const ok = fits(vals, i, v)
    vals[i] = v
    if (!ok) return 0
  }
  let found = 0, tried = 0
  function* go(): Generator<void, void> {
    if (++tried > budget) { found = most; return }
    if (tried % 100 === 0) yield
    // The square with the fewest numbers left, so dead ends show early.
    let best = -1, ways: number[] = []
    for (let i = 0; i < vals.length; i++) {
      if (vals[i]) continue
      const ok: number[] = []
      for (let v = 1; v <= n; v++) if (fits(vals, i, v)) ok.push(v)
      if (best === -1 || ok.length < ways.length) { best = i; ways = ok }
      if (ways.length < 2) break
    }
    if (best === -1) { found++; return }
    for (const v of ways) {
      vals[best] = v
      yield* go()
      vals[best] = 0
      if (found >= most) return
    }
  }
  yield* go()
  return found
}

/** Runs something made in slices straight through. */
export function run<T>(it: Generator<void, T>): T {
  for (;;) { const x = it.next(); if (x.done) return x.value }
}
