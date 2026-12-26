import { describe, expect, it } from 'vitest'
import { storedAs } from './answers.ts'
import { add, dec, div, mul, parseTyped, plain, show, sub, eq } from './dec.ts'
import { evaluate, evaluateFrac } from './expr.ts'
import { cutOff, fadd, fcmp, fdiv, feq, fmul, frac, fromDec, fsub, parseFraction, plainFrac, showFrac, toDec, type Frac } from './frac.ts'
import { TECHNIQUES, byId, makeItem } from './mental/index.ts'
import './mental/load-now.ts'
import { clean, equations } from './mental/explain-lint.ts'
import { verify } from './mental/verify.ts'
import type { Problem, Tier } from './mental/types.ts'

const SEEDS = 10_000
const TIERS: Tier[] = [1, 2, 3]

describe('exact decimals', () => {
  it('does arithmetic without float error', () => {
    expect(plain(add(dec('0.1'), dec('0.2')))).toBe('0.3')
    expect(plain(sub(dec('100'), dec('37.45')), 2)).toBe('62.55')
    expect(plain(mul(dec('4.5'), dec('18')))).toBe('81')
    expect(plain(div(dec('357'), dec('2')))).toBe('178.5')
    expect(() => div(dec(1), dec(3))).toThrow()
    expect(show(dec('-1234567.5'))).toBe('−1,234,567.5')
  })
  it('reads what the learner types', () => {
    expect(eq(parseTyped('1,200')!, dec(1200))).toBe(true)
    expect(eq(parseTyped('−35')!, dec(-35))).toBe(true)
    expect(eq(parseTyped('$6.70')!, dec('6.7'))).toBe(true)
    expect(eq(parseTyped('.5')!, dec('0.5'))).toBe(true)
    expect(parseTyped('12-3')).toBeNull()
    expect(parseTyped('')).toBeNull()
  })
  it('evaluates canonical expressions', () => {
    expect(plain(evaluate('1000 − 374'))).toBe('626')
    expect(plain(evaluate('−17 + 45'))).toBe('28')
    expect(plain(evaluate('2 × 37.6'))).toBe('75.2')
    expect(plain(evaluate('12.5 − 3.75'))).toBe('8.75')
    expect(() => evaluate('3 + ')).toThrow()
  })
})

describe('exact fractions', () => {
  it('keeps every value in lowest terms, and never rounds', () => {
    expect(plainFrac(frac(6, -8))).toBe('-3/4')
    expect(plainFrac(fadd(frac(1, 6), frac(3, 8)))).toBe('13/24')
    expect(plainFrac(fsub(frac(1, 2), frac(1, 2)))).toBe('0')
    expect(plainFrac(fmul(frac(4, 9), frac(3, 8)))).toBe('1/6')
    expect(plainFrac(fdiv(frac(3, 4), frac(2, 5)))).toBe('15/8')
    expect(fcmp(frac(5, 8), frac(3, 5))).toBe(1)
    expect(showFrac(frac(-1234, 5))).toBe('−1,234/5')
    expect(feq(fromDec(dec('0.375')), frac(3, 8))).toBe(true)
    expect(plain(toDec(frac(3, 8)))).toBe('0.375')
    expect(() => toDec(frac(1, 3))).toThrow()
    expect(() => frac(1, 0)).toThrow()
    expect(() => fdiv(frac(1), frac(0))).toThrow()
  })
  it('cuts a decimal off without rounding', () => {
    expect(plain(cutOff(frac(2, 3), 4), 4)).toBe('0.6666')
    expect(plain(cutOff(frac(1, 11), 4), 4)).toBe('0.0909')
    expect(plain(cutOff(frac(26, 11), 4), 4)).toBe('2.3636')
  })
  it('reads a typed fraction, and says whether it’s in lowest terms', () => {
    expect(parseFraction('3/4')).toEqual({ value: frac(3, 4), lowest: true })
    expect(parseFraction('6/8')).toEqual({ value: frac(3, 4), lowest: false })
    expect(parseFraction('−3/4')).toEqual({ value: frac(-3, 4), lowest: true })
    expect(parseFraction('1,250/3')).toEqual({ value: frac(1250, 3), lowest: true })
    for (const bad of ['3/0', '3/', '/4', '3', '0.5/2', '1/2/3', '']) expect(parseFraction(bad), bad).toBeNull()
  })
  it('evaluates fractions, percents and max exactly', () => {
    const at = (s: string) => plainFrac(evaluateFrac(s))
    expect(at('1 ÷ 3 × 3')).toBe('1')
    expect(at('3/4 ÷ 2/5')).toBe('15/8') // a tight fraction is one number
    expect(at('15% of 80')).toBe('12')
    expect(at('100% − 30%')).toBe('7/10')
    expect(at('max(5 ÷ 8, 3 ÷ 5)')).toBe('5/8')
    expect(at('−(1/2 + 1/3)')).toBe('-5/6')
    expect(() => evaluate('1 ÷ 3')).toThrow()
    for (const bad of ['3/4/', 'max(1)', '5 of', '1.5/2 x']) expect(() => evaluateFrac(bad), bad).toThrow()
  })
})

describe('mental-math generators', () => {
  it('has strand A’s 14 techniques, strand B’s 15, strand C’s 21, strand D’s 18 and strand E’s 16, with unique ids, each after its prerequisites', () => {
    const ids = TECHNIQUES.map((t) => t.id)
    const strand = (s: string, n: number) => Array.from({ length: n }, (_, i) => `mm.${s}${i + 1}`)
    // E15 is a bank with a page of its own, and E18 is what the session shows under a product (docs/mental-strand-e.md).
    expect(ids).toEqual([...strand('a', 14), ...strand('b', 15), ...strand('c', 21), ...strand('d', 18), ...strand('e', 17).filter((id) => id !== 'mm.e15')])
    for (const t of TECHNIQUES) {
      expect(t.strand, t.id).toBe(t.id[3].toUpperCase())
      // Curriculum order is teaching order: a prerequisite always comes first, so there are no cycles.
      for (const pre of t.prereqs) expect(ids.slice(0, ids.indexOf(t.id)), t.id).toContain(pre)
    }
  })

  for (const t of TECHNIQUES) {
    it(`${t.id} passes ${SEEDS} seeds per tier, decoys included`, () => {
      const errs: string[] = []
      for (const tier of TIERS) {
        for (let seed = 0; seed < SEEDS; seed++) {
          errs.push(...verify(t, makeItem(t, seed, tier)))
          if (t.decoy && seed % 4 === 0) errs.push(...verify(t, makeItem(t, seed, tier, true)))
          if (errs.length > 5) break
        }
      }
      expect(errs).toEqual([])
    })
  }

  it('is deterministic for a fixed seed', () => {
    for (const t of TECHNIQUES) for (const tier of TIERS) expect(makeItem(t, 123, tier)).toEqual(makeItem(t, 123, tier))
  })

  it('keeps fixed-seed output stable unless the version is bumped, decoys included', () => {
    const snap: Record<string, string[]> = {}
    const shown = (p: Problem) => `${p.prompt} = ${p.answer.kind === 'num' ? plain(p.answer.value, p.answer.places) : p.answer.kind === 'frac' ? plainFrac(p.answer.value) : p.answer.kind === 'near' || p.answer.kind === 'day' || p.answer.kind === 'span' ? storedAs(p.answer) : p.answer.value ? 'yes' : 'no'}`
    for (const t of TECHNIQUES) {
      snap[`${t.id}@${t.v}`] = TIERS.flatMap((tier) => [0, 1].map((seed) => shown(makeItem(t, seed, tier))))
      if (t.decoy) snap[`${t.id}@${t.v}/d`] = TIERS.flatMap((tier) => [0, 1].map((seed) => shown(makeItem(t, seed, tier, true))))
    }
    expect(snap).toMatchSnapshot()
  })

  /** The root of an exact power, by trying every tenth to 100, then every whole number to 1,000; it throws when there's none. */
  const rootIn = (x: Frac, power: 2 | 3): Frac => {
    for (let n = 1; n <= 1900; n++) { const y = n <= 1000 ? frac(n, 10) : frac(n - 900); if (feq(power === 2 ? fmul(y, y) : fmul(fmul(y, y), y), x)) return y }
    throw new Error(`no root for ${plainFrac(x)}`)
  }

  it('asks about the numbers it grades: the prompt alone gives the answer', { timeout: 60_000 }, () => {
    // Read the prompt the way the learner does, never through expr.
    const fromPrompt = (prompt: string): Frac | boolean => {
      const p = prompt.replace(/\$/g, '').replace(/,(?=\d{3}\b)/g, '')
      const check = /^Does (.+) = (\d+) pass the digit-sum check\?$/.exec(p)
      if (check) return (evaluate(check[1]).n - BigInt(check[2])) % 9n === 0n
      const change = /^Change from (\S+) for (\S+)$/.exec(p)
      const calc = evaluateFrac
      if (change) return calc(`${change[1]} − ${change[2]}`)
      if (p.startsWith('Double ')) return calc(`2 × ${p.slice(7)}`)
      if (p.startsWith('Half of ')) return calc(`${p.slice(8)} ÷ 2`)
      let m = /^(\d+(?:\.\d+)?)([²³])$/.exec(p)
      if (m) return calc(Array.from({ length: m[2] === '²' ? 2 : 3 }, () => m![1]).join(' × '))
      m = /^(Square|Cube) root of (\S+)$/.exec(p)
      if (m) return rootIn(fromDec(dec(m[2])), m[1] === 'Square' ? 2 : 3)
      m = /^Is (\d+) × (\d+) equal to (\d+)\?$/.exec(p)
      if (m) return BigInt(m[1]) * BigInt(m[2]) === BigInt(m[3])
      m = /^Is (\d+) divisible by (\d+)\?$/.exec(p)
      if (m) return BigInt(m[1]) % BigInt(m[2]) === 0n
      m = /^Which is bigger, (\S+) or (\S+)\?$/.exec(p)
      if (m) return fcmp(calc(m[1]), calc(m[2])) > 0 ? calc(m[1]) : calc(m[2])
      m = /^(.+) as a decimal, cut off after (\d) places$/.exec(p)
      if (m) return fromDec(cutOff(calc(m[1]), Number(m[2])))
      m = /^(\S+) as a percent$/.exec(p)
      if (m) return calc(`${m[1]} × 100`)
      m = /^(\S+)% tip on (\S+)$/.exec(p)
      if (m) return calc(`${m[1]}% of ${m[2]}`)
      m = /^(\S+) after (\d+)% and (\d+)% off, both off the full price$/.exec(p)
      if (m) return calc(`${m[1]} × (100% − ${m[2]}% − ${m[3]}%)`)
      m = /^(\S+) after (\d+)% off(?:, then (\d+)% (off|tax))?$/.exec(p)
      if (m) return calc(`${m[1]} × (100% − ${m[2]}%) × (100% ${m[4] === 'tax' ? '+' : '−'} ${m[3] ?? 0}%)`)
      m = /^(\S+) plus (\d+)%$/.exec(p)
      if (m) return calc(`${m[1]} × (100% + ${m[2]}%)`)
      m = /^(Up|Down) (\d+)%, then (up|down) (\d+)%\. What percent of the start is that\?$/.exec(p)
      if (m) return calc(`100 × (100% ${m[1] === 'Up' ? '+' : '−'} ${m[2]}%) × (100% ${m[3] === 'up' ? '+' : '−'} ${m[4]}%)`)
      return calc(p.replace(/ (as a decimal|as a fraction|in lowest terms)$/, ''))
    }
    const errs: string[] = []
    // Strand E's answers are ranges, days and lengths of time: strandE.test.ts reads its prompts, all three ways.
    for (const t of TECHNIQUES.filter((x) => x.strand !== 'E')) for (const tier of TIERS) for (let seed = 0; seed < 1000 && errs.length < 5; seed++) {
      for (const p of [makeItem(t, seed, tier), ...(t.decoy ? [makeItem(t, seed, tier, true)] : [])]) {
        const got = fromPrompt(p.prompt)
        const ok = p.answer.kind === 'yesno' ? got === p.answer.value : typeof got !== 'boolean' && (p.answer.kind === 'num' || p.answer.kind === 'frac') && feq(got, p.answer.kind === 'num' ? fromDec(p.answer.value) : p.answer.value)
        if (!ok) errs.push(`${t.id} T${tier}: "${p.prompt}"`)
      }
    }
    expect(errs).toEqual([])
  })

  it('has a decoy for every technique where a trick can fail to apply', () => {
    // A14 asks whether a sum passes the check, and the check applies to every sum.
    // B1 is recall: a times-table fact is always worth knowing, so there's nothing to spot.
    // C2 asks whether a number divides evenly, and its checks always answer that.
    // D12 and E16 ask whether a product is right, and their checks always answer that.
    // E17 is a list to know, like B1: every word goes through it.
    expect(TECHNIQUES.filter((t) => !t.decoy).map((t) => t.id)).toEqual(['mm.a14', 'mm.b1', 'mm.c2', 'mm.d12', 'mm.e16', 'mm.e17'])
  })

  it('writes only true lines in the worked steps, and each running value is the one its line shows', { timeout: 60_000 }, () => {
    const errs: string[] = []
    for (const t of TECHNIQUES) for (const tier of TIERS) for (let seed = 0; seed < 500 && errs.length < 5; seed++) {
      for (const p of [makeItem(t, seed, tier), ...(t.decoy ? [makeItem(t, seed, tier, true)] : [])]) {
        for (const s of t.steps(p)) {
          const text = s.text.replace(/\$/g, '').replace(/,(?=\d{3})/g, '').replace(/Double (\S+) =/, '2 × $1 =').replace(/Half of (\S+) =/, '$1 ÷ 2 =')
          for (const [l, right] of equations(text)) {
            if (!feq(evaluateFrac(clean(l)), evaluateFrac(clean(right)))) errs.push(`${t.id} T${tier} "${p.prompt}": ${s.text}`)
          }
          if (s.value && !s.sign && ![undefined, 2, 4].some((k) => (k === undefined || k >= s.value!.s) && s.text.includes(show(s.value!, k)))) errs.push(`${t.id} T${tier} "${p.prompt}": ${show(s.value)} isn't in "${s.text}"`)
        }
        // A fraction item's last line arrives at the answer, written as it should be typed.
        const { answer } = p
        if (answer.kind === 'frac' && !t.steps(p).at(-1)!.text.includes(plainFrac(answer.value))) errs.push(`${t.id} T${tier} "${p.prompt}" doesn't end at ${plainFrac(answer.value)}`)
      }
    }
    expect(errs).toEqual([])
  })

  it('carries in every times-11 item above tier 1, and never in tier 1', () => {
    const b6 = byId.get('mm.b6')!
    for (const tier of TIERS) for (let seed = 0; seed < 500; seed++) {
      const p = makeItem(b6, seed, tier), n = Number(p.params.n)
      expect(Math.floor(n / 10) + (n % 10) >= 10, `T${tier} ${p.prompt}`).toBe(tier !== 1)
    }
  })

  it('only asks for factors where there are some: a decoy multiplies two primes', () => {
    const b13 = byId.get('mm.b13')!
    const prime = (n: number) => Array.from({ length: n - 2 }, (_, i) => i + 2).every((k) => n % k !== 0)
    for (const tier of TIERS) for (let seed = 0; seed < 500; seed++) {
      expect(prime(Number(makeItem(b13, seed, tier).params.m)), `T${tier}`).toBe(false)
      const p = makeItem(b13, seed, tier, true)
      expect([p.params.n, p.params.m].every((x) => prime(Number(x))), p.prompt).toBe(true)
    }
  })

  it('halves and doubles to a number that ends in zeros', () => {
    const b14 = byId.get('mm.b14')!
    for (const tier of TIERS) for (let seed = 0; seed < 500; seed++) {
      const p = makeItem(b14, seed, tier)
      expect(b14.steps(p).at(-1)!.text, p.prompt).toMatch(tier === 3 ? /^\d+ × \d00 = / : /^\d+ × \d+0 = /)
    }
  })

  it('makes a decoy that rounding really wins: a tier-1 adding decoy still carries', () => {
    const a4 = byId.get('mm.a4')!
    for (const tier of TIERS) for (let seed = 0; seed < 300; seed++) {
      const p = makeItem(a4, seed, tier, true), a = Number(p.params.a), b = Number(p.params.b)
      expect((a % 10) + (b % 10), `T${tier} ${p.prompt}`).toBeGreaterThanOrEqual(10)
    }
  })

  it('counts up only where column subtraction would borrow', () => {
    const a9 = byId.get('mm.a9')!
    for (const tier of TIERS) for (let seed = 0; seed < 2000; seed++) {
      const p = makeItem(a9, seed, tier)
      const top = String(p.params.a).split('').reverse(), below = String(p.params.b).split('').reverse()
      expect(below.some((d, i) => Number(top[i] ?? 0) < Number(d)), `T${tier} ${p.prompt}`).toBe(true)
    }
  })

  it('starts from the bigger number when making a ten (5 + 9 starts from the 9)', () => {
    const a1 = byId.get('mm.a1')!
    for (let seed = 0; seed < 300; seed++) {
      const p = makeItem(a1, seed, 1), big = Math.max(Number(p.params.a), Number(p.params.b))
      expect(a1.steps(p)[1].text, p.prompt).toMatch(new RegExp(`^${big} \\+ `))
    }
  })

  const each = (id: string, f: (p: Problem, tier: Tier) => void, decoy = false) => {
    const t = byId.get(id)!
    for (const tier of TIERS) for (let seed = 0; seed < 1000; seed++) f(makeItem(t, seed, tier, decoy), tier)
  }

  it('pads the repeating pair to two digits: 1/11 is 0.0909, and 7/99 is 0.0707', () => {
    const c10 = byId.get('mm.c10')!
    let padded = 0
    each('mm.c10', (p, tier) => {
      if (tier === 1 || p.answer.kind !== 'num') return
      const a = Number(p.params.a), d = Number(p.params.d), nines = (99 / d) * (a % d)
      const pair = plain(p.answer.value, 4).split('.')[1]
      expect(pair, p.prompt).toBe(String(nines).padStart(2, '0').repeat(2))
      if (nines >= 10) return
      padded++
      expect(c10.steps(p).map((s) => s.text).join(' '), p.prompt).toContain(`so write ${nines} as 0${nines}.`)
    })
    expect(padded).toBeGreaterThan(50)
  })

  it('makes a “no” in the divisibility check a near miss, and about half of them a “yes”', () => {
    let yes = 0
    each('mm.c2', (p) => {
      const n = Number(p.params.n), d = Number(p.params.d)
      if (n % d === 0) yes++
      else if (d === 9) expect(n % 3, p.prompt).toBe(0)
      else if (d === 8) expect(n % 4, p.prompt).toBe(0)
    })
    expect(yes / 3000).toBeGreaterThan(0.45)
    expect(yes / 3000).toBeLessThan(0.55)
  })

  it('never asks for a fraction bigger than 1 unless it comes from a division or a percent', () => {
    for (const id of ['mm.c9', 'mm.c11', 'mm.c12', 'mm.c13']) for (const decoy of [false, true]) {
      each(id, (p) => { if (p.answer.kind === 'frac') expect(p.answer.value.p < p.answer.value.q && p.answer.value.p > 0n, p.prompt).toBe(true) }, decoy)
    }
  })

  it('compares two fractions already in lowest terms, so the answer can be typed as shown', () => {
    each('mm.c12', (p) => { if (p.answer.kind === 'frac') expect(p.prompt).toMatch(new RegExp(`[ ]${plainFrac(p.answer.value)}[ ?]`)) })
  })

  it('names the form wanted whenever the answer isn’t a whole number or money', () => {
    for (const t of TECHNIQUES.filter((x) => x.strand === 'C')) for (const decoy of t.decoy ? [false, true] : [false]) each(t.id, (p) => {
      const { answer } = p
      if (answer.kind !== 'num' || answer.places === 0) return
      expect(p.prompt, t.id).toMatch(/as a decimal|as a percent|\$|What percent/)
    }, decoy)
  })

  it('varies items across seeds', () => {
    for (const t of TECHNIQUES) for (const tier of TIERS) {
      const prompts = new Set(Array.from({ length: 200 }, (_, s) => makeItem(t, s, tier).prompt))
      expect(prompts.size, `${t.id} T${tier}`).toBeGreaterThan(tier === 1 && ['mm.a1', 'mm.a3', 'mm.c6', 'mm.d1', 'mm.d15'].includes(t.id) ? 20 : 40) // A1, A3, C6, D1 (24) and D15 (32) T1 have under 40 possible items
    }
  })
})
