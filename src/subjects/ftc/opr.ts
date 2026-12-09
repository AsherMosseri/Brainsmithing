// OPR: the points each team adds to its alliance, fitted by least squares to
// alliance scores (each score is the sum of its two teams' OPRs plus noise).
// FTCScout publishes OPR from penalty-free points; this is the same fit, used
// to check hand-computed answers in the strategy drills.

export interface AllianceScore {
  teams: readonly string[]
  /** Points without the other alliance's fouls. */
  score: number
}

/** Least-squares OPR. With too few matches the fit is underdetermined; the tiny ridge picks the smallest answer, as SVD would. */
export function opr(rows: readonly AllianceScore[]): Map<string, number> {
  const ids = [...new Set(rows.flatMap((r) => r.teams))].sort()
  const at = new Map(ids.map((id, i) => [id, i]))
  const n = ids.length
  const A = Array.from({ length: n }, () => new Array<number>(n + 1).fill(0))
  for (const r of rows) {
    const idx = r.teams.map((t) => at.get(t)!)
    for (const i of idx) {
      for (const j of idx) A[i][j] += 1
      A[i][n] += r.score
    }
  }
  for (let i = 0; i < n; i++) A[i][i] += 1e-9
  // Gaussian elimination with partial pivoting on the normal equations.
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r
    ;[A[c], A[p]] = [A[p], A[c]]
    for (let r = 0; r < n; r++) {
      if (r === c || A[c][c] === 0) continue
      const f = A[r][c] / A[c][c]
      for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]
    }
  }
  return new Map(ids.map((id, i) => [id, A[i][n] / A[i][i]]))
}

/**
 * Round-robin shortcut for the hand-computed drill: when 4 teams each play
 * once with each other team, every team is in 3 alliances, so its 3 alliance
 * scores add to 2 × its OPR + the four OPRs' total, and that total is the sum
 * of all 6 alliance scores ÷ 3.
 */
export function roundRobinOpr(rows: readonly AllianceScore[], team: string): number {
  const total = rows.reduce((s, r) => s + r.score, 0) / 3
  const mine = rows.filter((r) => r.teams.includes(team)).reduce((s, r) => s + r.score, 0)
  return (mine - total) / 2
}
