// Seeded random numbers. Every generated item is rebuilt from (generator,
// version, seed), so nothing here may touch Math.random.

export interface Rng {
  /** Uniform in [0, 1). */
  next(): number
  /** Integer in [lo, hi], both inclusive. */
  int(lo: number, hi: number): number
  pick<T>(items: readonly T[]): T
  bool(p?: number): boolean
  shuffle<T>(items: readonly T[]): T[]
  /** The generator's position, to resume it later with rngFrom. */
  state(): number[]
}

/** 32-bit FNV-1a hash of a string. */
export function hash32(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** sfc32, seeded through splitmix32 so nearby seeds give unrelated streams. */
export function rng(seed: number | string): Rng {
  let s = typeof seed === 'string' ? hash32(seed) : seed >>> 0
  const split = () => {
    s = (s + 0x9e3779b9) >>> 0
    let z = s
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b)
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35)
    return (z ^ (z >>> 16)) >>> 0
  }
  const r = sfc32([split(), split(), split(), split()])
  for (let i = 0; i < 12; i++) r.next()
  return r
}

/** Resume a generator from a saved state(). */
export function rngFrom(state: readonly number[]): Rng {
  if (state.length !== 4 || state.some((x) => !Number.isInteger(x) || x < 0 || x > 0xffffffff)) throw new RangeError('bad rng state')
  return sfc32(state)
}

function sfc32(init: readonly number[]): Rng {
  let [a, b, c, d] = init.map((x) => x >>> 0)
  const next = () => {
    const t = (((a + b) >>> 0) + d) >>> 0
    d = (d + 1) >>> 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) >>> 0
    c = (c << 21) | (c >>> 11)
    c = (c + t) >>> 0
    return t / 4294967296
  }
  const int = (lo: number, hi: number) => {
    if (!Number.isInteger(lo) || !Number.isInteger(hi) || hi < lo) throw new RangeError(`int(${lo}, ${hi})`)
    return lo + Math.floor(next() * (hi - lo + 1))
  }
  return {
    next,
    int,
    pick: (items) => {
      if (items.length === 0) throw new RangeError('pick from empty list')
      return items[int(0, items.length - 1)]
    },
    bool: (p = 0.5) => next() < p,
    shuffle: (items) => {
      const out = items.slice()
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i)
        ;[out[i], out[j]] = [out[j], out[i]]
      }
      return out
    },
    // Unsigned, same bits: every step is bitwise or mod 2^32.
    state: () => [a >>> 0, b >>> 0, c >>> 0, d >>> 0],
  }
}
