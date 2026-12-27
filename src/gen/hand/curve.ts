// A letter's line, from a few points and the way it's going at each. A stroke is
// written as text: "34,100:180 0,48:270 28,0:0" goes through (34, 100) heading
// left, then through (0, 48) heading down, then through (28, 0) heading right.
// Between two points it's one cubic curve, shaped by John Hobby's formula, so
// pieces meet without a corner unless one is asked for.
//
// The base line is 0, the middle line 100, the top line 200, the line below -100.
// Up is up. Directions are degrees: 0 right, 90 up, 180 left, 270 down.
//
//   x,y:90       smooth, heading up
//   x,y:90/270   a corner: arrives heading up, leaves heading down (over its own line)
//   x,y          a corner with straight or evenly curved pieces on both sides
//   ^1.3         the next piece is held tighter (more than 1) or looser (less)

export interface Pt { x: number; y: number }
/** One cubic curve: where it starts, its two handles, where it ends. */
export type Cubic = readonly [Pt, Pt, Pt, Pt]
export interface Knot { x: number; y: number; in: number | null; out: number | null; tight: number }

const RAD = Math.PI / 180
export function knots(s: string): Knot[] {
  let tight = 1
  const all: Knot[] = []
  for (const w of s.trim().split(/\s+/)) {
    if (w.startsWith('^')) { tight = Number(w.slice(1)); continue }
    const [at, dir] = w.split(':'), [x, y] = at.split(',').map(Number)
    const [a, b] = dir === undefined ? [null, null] : dir.includes('/') ? dir.split('/').map((d) => (d === '' ? null : Number(d))) : [Number(dir), Number(dir)]
    if (![x, y, a ?? 0, b ?? 0, tight].every(Number.isFinite)) throw new Error(`not a point: ${w} in "${s}"`)
    all.push({ x, y, in: a, out: b, tight }); tight = 1
  }
  return all
}

/** How far a handle reaches, as a share of the way across. */
const reach = (a: number, b: number) => Math.min(4, (2 + Math.SQRT2 * (Math.sin(a) - Math.sin(b) / 16) * (Math.sin(b) - Math.sin(a) / 16) * (Math.cos(a) - Math.cos(b))) / (3 * (1 + 0.5 * (Math.sqrt(5) - 1) * Math.cos(a) + 0.5 * (3 - Math.sqrt(5)) * Math.cos(b))))
const turn = (a: number) => { let x = a % (2 * Math.PI); if (x > Math.PI) x -= 2 * Math.PI; if (x <= -Math.PI) x += 2 * Math.PI; return x }

export function piece(a: Knot, b: Knot): Cubic {
  const dx = b.x - a.x, dy = b.y - a.y, way = Math.atan2(dy, dx), len = Math.hypot(dx, dy)
  let out = a.out === null ? null : turn(a.out * RAD - way), arrive = b.in === null ? null : turn(way - b.in * RAD)
  // An end with nothing said of it bends as much as the other: straight, or an even arc.
  out ??= arrive ?? 0; arrive ??= out
  const p = (len * reach(out, arrive)) / b.tight, q = (len * reach(arrive, out)) / b.tight
  return [{ x: a.x, y: a.y }, { x: a.x + p * Math.cos(way + out), y: a.y + p * Math.sin(way + out) }, { x: b.x - q * Math.cos(way - arrive), y: b.y - q * Math.sin(way - arrive) }, { x: b.x, y: b.y }]
}
export const cubics = (ks: readonly Knot[]): Cubic[] => ks.slice(1).map((k, i) => piece(ks[i], k))

export const at = ([a, b, c, d]: Cubic, t: number): Pt => {
  const u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t
  return { x: p * a.x + q * b.x + r * c.x + s * d.x, y: p * a.y + q * b.y + r * c.y + s * d.y }
}
/** Leans it to the right, as a pen does: what's on the base line stays. */
export const lean = (c: Cubic, by: number): Cubic => c.map((p) => ({ x: p.x + by * p.y, y: p.y })) as unknown as Cubic
export const shift = (c: Cubic, dx: number): Cubic => c.map((p) => ({ x: p.x + dx, y: p.y })) as unknown as Cubic

/** Points along it, about `step` apart and even, with both ends and every corner. */
export function trail(cs: readonly Cubic[], step = 4): Pt[] {
  if (!cs.length) return []
  const all: Pt[] = [cs[0][0]]
  for (const c of cs) {
    const fine = Array.from({ length: 33 }, (_, i) => at(c, i / 32))
    let len = 0
    const upto = fine.map((p, i) => (i ? (len += Math.hypot(p.x - fine[i - 1].x, p.y - fine[i - 1].y)) : 0))
    const n = Math.max(1, Math.round(len / step))
    let j = 1
    for (let k = 1; k <= n; k++) {
      const want = (len * k) / n
      while (j < 32 && upto[j] < want) j++
      const f = upto[j] === upto[j - 1] ? 1 : (want - upto[j - 1]) / (upto[j] - upto[j - 1])
      all.push({ x: fine[j - 1].x + f * (fine[j].x - fine[j - 1].x), y: fine[j - 1].y + f * (fine[j].y - fine[j - 1].y) })
    }
  }
  return all
}
export const length = (ps: readonly Pt[]) => ps.reduce((n, p, i) => (i ? n + Math.hypot(p.x - ps[i - 1].x, p.y - ps[i - 1].y) : 0), 0)
