// Strand E's own checks. verify.ts recomputes each answer from the item's
// expression; here it's worked out a third way, from nothing but the words on
// the screen, and each range is checked to be what the words say it is.

import { describe, expect, it } from 'vitest'
import { check, formToFix, misstepOf, slipIn } from '../../subjects/items.ts'
import { DAYS, plainSpan, storedAs } from '../answers.ts'
import { plain, show } from '../dec.ts'
import { evaluateFrac } from '../expr.ts'
import { feq } from '../frac.ts'
import pages from '../../../content/mental/strandE.json'
import { exampleOf } from './examples.ts'
import { rng } from '../../engine/rng.ts'
import { CODE, CODE_WORDS } from './code-words.ts'
import { clean, equations, lintExplanation, type Explanation } from './explain-lint.ts'
import { STRAND_E } from './strandE.ts'
import type { NearAnswer, Problem, Technique, Tier } from './types.ts'
import { verify } from './verify.ts'

const SEEDS = 10_000, TIERS: Tier[] = [1, 2, 3]
const make = (t: Technique, seed: number, tier: Tier, decoy = false): Problem => (decoy ? t.decoy! : t.gen).call(t, rng(`${t.id}@${t.v}:${tier}:${decoy ? 'd' : 'n'}:${seed}`), tier)
const by = (id: string) => STRAND_E.find((t) => t.id === id)!
const each = (t: Technique, seeds: number, f: (p: Problem) => void) => { for (const tier of TIERS) for (let s = 0; s < seeds; s++) { f(make(t, s, tier)); if (t.decoy && s % 4 === 0) f(make(t, s, tier, true)) } }
const N = (d: { n: bigint; s: number }) => Number(d.n) / 10 ** d.s

// ---------- the answer, from the words alone ----------

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const num = (s: string) => Number(s.replace(/[$,]/g, '').replace('−', '-'))
/** 12-hour time to minutes after midnight. */
const minutes = (s: string) => { if (s === 'noon') return 720; const m = /^(\d+):(\d\d) (am|pm)$/.exec(s)!; return (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3] === 'pm' ? 720 : 0) }
/** How many years a thing takes to reach `times` its size: whole years by multiplying, then the part of a year between two of them. */
const yearsTo = (rate: number, times: number) => { let v = 1, y = 0; const f = 1 + rate; while (f > 1 ? v * f < times : v * f > times) { v *= f; y++ } return y + Math.log(times / v) / Math.log(f) }
const UNIT: Record<string, number> = { inches: 0.0254, centimeters: 0.01, feet: 0.3048, meters: 1, kilometers: 1000, miles: 1609.344, pounds: 0.45359237, ounces: 0.45359237 / 16, kilograms: 1, grams: 0.001, minutes: 1, hours: 60 }
const pow = (s: string) => Number([...s].map((c) => (c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join(''))
const SUP = '[⁻⁰¹²³⁴-⁹]+'

/** A number, a weekday from 0, minutes, or yes and no. */
function fromWords(prompt: string): number | boolean {
  const p = prompt.replace(/(?<=\d),(?=\d{3})/g, '')
  let m: RegExpExecArray | null
  if ((m = /^Can (\d+) × (\d+) = (\d+) be right\?$/.exec(p))) return BigInt(m[1]) * BigInt(m[2]) === BigInt(m[3])
  if ((m = /([A-Z][a-z]+) (\d+), (\d{4}) fall on\?$/.exec(p))) return new Date(Date.UTC(Number(m[3]), MONTHS.indexOf(m[1]), Number(m[2]))).getUTCDay()
  // June 6 is an anchor date in every year.
  if ((m = /^What is the anchor day for (\d{4})\?$/.exec(p))) return new Date(Date.UTC(Number(m[1]), 5, 6)).getUTCDay()
  if ((m = /^How long is it from (.+) to (.+)\?$/.exec(p))) return (minutes(m[2]) - minutes(m[1]) + 1440) % 1440
  if ((m = /^About how much is √(\d+)\?$/.exec(p))) { let lo = 0, hi = 100; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (mid * mid < Number(m[1])) lo = mid; else hi = mid } return lo }
  if ((m = /^About how much is (\d+) ([×÷]) (\d+)\?$/.exec(p))) return m[2] === '×' ? num(m[1]) * num(m[3]) : num(m[1]) / num(m[3])
  if ((m = /^(\d+) miles in (?:(\d+) h)?(?: (\d+) min)?\. About how many miles an hour is that\?$/.exec(p))) return num(m[1]) / (Number(m[2] ?? 0) + Number(m[3] ?? 0) / 60)
  if ((m = /grows (\d+)% a year\. About how many years until it (doubles|is (\d) times as big)\?$/.exec(p))) return yearsTo(num(m[1]) / 100, Number(m[3] ?? 2))
  if ((m = /shrinks (\d+)% a year\. About how many years until it’s half the size\?$/.exec(p))) return yearsTo(-num(m[1]) / 100, 0.5)
  if ((m = /doubled in (\d+) years\. About what percent a year is that\?$/.exec(p))) { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; let v = 1; for (let k = 0; k < Number(m[1]); k++) v *= 1 + mid; if (v < 2) lo = mid; else hi = mid } return lo * 100 }
  if ((m = /^You have \$(\d+) and add \$(\d+) every year\. In how many years have you got double\?$/.exec(p))) return num(m[1]) / num(m[2])
  if ((m = /^\$(\d+) grows (\d+)% a year for (\d+) years\. About how many dollars is it then\?$/.exec(p))) { let v = num(m[1]); for (let i = 0; i < Number(m[3]); i++) v += (v * num(m[2])) / 100; return v }
  if ((m = /^\$(\d+) goes up by \$(\d+) every year for (\d+) years\. How many dollars is it then\?$/.exec(p))) return num(m[1]) + num(m[2]) * num(m[3])
  if ((m = /^How many (\w+) is (\S+) (\w+)\?$/.exec(p) ?? /^About how many (\w+) is (\S+) (\w+)\?$/.exec(p)) && m[1] in UNIT) return (num(m[2]) * UNIT[m[3]]) / UNIT[m[1]]
  if ((m = /^About what is (\d+) °C in Fahrenheit\?$/.exec(p))) return Number(m[1]) * 1.8 + 32
  if ((m = /^About what is (\d+) °F in Celsius\?$/.exec(p))) return (Number(m[1]) - 32) / 1.8
  if ((m = /^\$(\S+) a month\. How many dollars is that in (a year|(\d+) months)\?$/.exec(p))) return (Math.round(num(m[1]) * 100) * Number(m[3] ?? 12)) / 100
  if ((m = /^\$(\S+) an hour, 40 hours a week\. About how many dollars a year is that\?$/.exec(p))) return num(m[1]) * 40 * 52
  if ((m = /^\$(\S+) a year, 40 hours a week\. About how many dollars an hour is that\?$/.exec(p))) return num(m[1]) / 40 / 52
  if ((m = /^In the number code, what number is “(\w+)”(?:, then “(\w+)”)?\?$/.exec(p))) return Number(spelled(m[1]) + (m[2] ? spelled(m[2]) : ''))
  // Powers: by whole numbers, counting zeros or places.
  const value = (s: string): number => { const q = new RegExp(`^([\\d.]+) × 10(${SUP})$`).exec(s)!; return Number(`${q[1]}e${pow(q[2])}`) }
  if ((m = /^Write (.+) as a plain number\.$/.exec(p))) return value(m[1])
  const whole = (s: string): number => { const q = /^\((.+?)\) ([×÷]) \((.+?)\)$/.exec(s); return !q ? Number(s) : q[2] === '×' ? value(q[1]) * value(q[3]) : value(q[1]) / value(q[3]) }
  if ((m = /^(.+) = ([\d.]+) × 10ⁿ\. What is n\?$/.exec(p))) return Math.round(Math.log10(whole(m[1]) / Number(m[2])))
  if ((m = new RegExp(`^(.+) = \\? × 10(${SUP})\\. What number is the question mark\\?$`).exec(p))) return Math.round((whole(m[1]) / 10 ** pow(m[2])) * 10) / 10
  if ((m = new RegExp(`^(?:About how many (thousand|million|billion)|How much) is (\\d+)(${SUP})(?: ([×÷]) \\d+(${SUP}))?\\?$`).exec(p))) {
    const n = pow(m[3]) + (m[5] ? (m[4] === '×' ? 1 : -1) * pow(m[5]) : 0), k = { thousand: 1e3, million: 1e6, billion: 1e9 }[m[1]] ?? 1
    return Number(BigInt(m[2]) ** BigInt(n)) / k
  }
  if ((m = /^(\d+) × (\d+)$/.exec(p))) return num(m[1]) * num(m[2])
  throw new Error(`can’t read "${prompt}"`)
}

/** A code word's digits by its spelling alone, for words this plain. */
function spelled(word: string): string {
  const s = word.replace(/tch|ch|sh/g, '6').replace(/ck/g, '7').replace(/c(?=[ei])/g, '0').replace(/([a-z])\1/g, '$1')
  const digit: Record<string, string> = { s: '0', z: '0', t: '1', d: '1', n: '2', m: '3', r: '4', l: '5', j: '6', k: '7', c: '7', g: '7', f: '8', v: '8', p: '9', b: '9' }
  return [...s].map((c) => (/\d/.test(c) ? c : 'aeiouwhy'.includes(c) ? '' : digit[c])).join('')
}

const right = (p: Problem): string => {
  const a = p.answer
  return a.kind === 'near' || a.kind === 'day' || a.kind === 'span' ? storedAs(a) : a.kind === 'num' ? plain(a.value, a.places) : a.kind === 'yesno' ? (a.value ? 'yes' : 'no') : '?'
}

describe('strand E', () => {
  for (const t of STRAND_E) {
    it(`${t.id} passes ${SEEDS} seeds per tier, decoys included, and its words alone give its answer`, { timeout: 60_000 }, () => {
      const errs: string[] = []
      each(t, SEEDS, (p) => {
        if (errs.length > 5) return
        errs.push(...verify(t, p))
        const got = fromWords(p.prompt), a = p.answer
        const ok = a.kind === 'near' ? Math.abs((got as number) - N(a.value)) <= 0.5001 / 10 ** a.places
          : a.kind === 'num' ? Math.abs((got as number) - N(a.value)) < 1e-6 * Math.max(1, Math.abs(N(a.value))) : a.kind === 'yesno' || a.kind === 'day' || a.kind === 'span' ? got === a.value : false
        if (!ok) errs.push(`"${p.prompt}" is ${got}, not ${right(p)}`)
        if (!check(p, right(p))) errs.push(`"${p.prompt}" turns away ${right(p)}`)
      })
      expect(errs).toEqual([])
    })
  }

  it('writes only true lines in the worked steps, and shows each running value', { timeout: 60_000 }, () => {
    const errs: string[] = []
    for (const t of STRAND_E) each(t, 700, (p) => {
      if (errs.length > 5) return
      for (const s of t.steps(p)) {
        const text = s.text.replace(/\$/g, '').replace(/,(?=\d{3})/g, '').replace(/Double (\S+) =/, '2 × $1 =').replace(/Half of (\S+) =/, '$1 ÷ 2 =')
        for (const [l, r] of equations(text)) if (!feq(evaluateFrac(clean(l)), evaluateFrac(clean(r)))) errs.push(`${t.id} "${p.prompt}": ${s.text}`)
        if (s.value && ![undefined, 2].some((k) => (k === undefined || k >= s.value!.s) && s.text.includes(show(s.value!, k)))) errs.push(`${t.id} "${p.prompt}": ${show(s.value)} isn't in "${s.text}"`)
        // "980 ÷ 30 is about 33": rounded, never far off.
        for (const m of text.matchAll(/(\d+) ÷ (\d+) is about ([\d.]+)/g)) if (Math.abs(Number(m[1]) / Number(m[2]) / Number(m[3]) - 1) > 0.03 && Math.abs(Number(m[1]) / Number(m[2]) - Number(m[3])) > 0.0051) errs.push(`${t.id}: ${s.text}`)
        if (s.text.split(' ').length > 34 || !/^[A-Z\d“$√(]/.test(s.text)) errs.push(`${t.id}: a long or odd line: ${s.text}`)
      }
    })
    expect(errs).toEqual([])
  })

  it('takes every guess in the range it states, and none well outside it', () => {
    let some = 0
    for (const t of STRAND_E) each(t, 300, (p) => {
      if (p.answer.kind !== 'near') return
      some++
      const a: NearAnswer = p.answer, pct = /^Within (\d+)% /.exec(a.close), truth = fromWords(p.prompt) as number
      const slack = pct ? (truth * Number(pct[1])) / 100 : Number(/^Within ([\d.]+) /.exec(a.close)![1])
      const at = (x: number) => check(p, x.toFixed(6))
      expect([at(truth), at(truth - slack * 0.9999), at(truth + slack * 0.9999)], p.prompt).toEqual([true, true, true])
      expect([at(truth - slack * 1.6), at(truth + slack * 1.6)], p.prompt).toEqual([false, false])
      expect(a.close, t.id).toMatch(/^Within [\d.]+(%| degrees)? counts[,.] [^!—]+\.$/)
    })
    expect(some).toBeGreaterThan(5000)
  })

  it('has decoys wherever the trick can fail to apply', () => {
    // E16 asks whether an answer can be right, and the checks always say something. E17 is a list to know.
    expect(STRAND_E.filter((t) => !t.decoy).map((t) => t.id)).toEqual(['mm.e16', 'mm.e17'])
  })

  it('needs its trick: rounding one number only, or both the same way, misses the range', () => {
    each(by('mm.e2'), 1000, (p) => {
      if (p.decoy) return
      const unit = p.tier === 2 ? 100 : 10, plainly = [p.params.a, p.params.b].map((x) => Math.round(Number(x) / unit) * unit).reduce((x, y) => x * y)
      expect(check(p, String(plainly)), p.prompt).toBe(false)
    })
    each(by('mm.e3'), 1000, (p) => {
      if (p.decoy) return
      const one = 'min' in p.params ? Number(p.params.n) / Number(p.params.h) : Number(p.params.n) / (Math.round(Number(p.params.d) / 10) * 10)
      expect(check(p, one.toFixed(3)), p.prompt).toBe(false)
    })
  })

  it('never uses the clock: the same seed gives the same item in any year', () => {
    const RealDate = Date
    const all = () => STRAND_E.flatMap((t) => TIERS.map((tier) => JSON.stringify(make(t, 5, tier), (_, v: unknown) => (typeof v === 'bigint' ? String(v) : v))))
    const now = all()
    globalThis.Date = class extends RealDate { constructor(...a: unknown[]) { super(...(a as [number])); if (a.length === 0) throw new Error('asked the clock') } static now(): number { throw new Error('asked the clock') } } as DateConstructor
    try { expect(all()).toEqual(now) } finally { globalThis.Date = RealDate }
  })

  it('knows every weekday from 1800 to 2199, leap years and years ending in 00 included', async () => {
    const { weekday, anchorDate, anchorDay } = await import('./dates.ts')
    for (let t = Date.UTC(1800, 0, 1); t < Date.UTC(2200, 0, 1); t += 86_400_000) {
      const d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate()
      if (weekday(y, m, day) !== d.getUTCDay()) throw new Error(d.toISOString())
      if (day === anchorDate(y, m) && anchorDay(y) !== d.getUTCDay()) throw new Error(`anchor ${d.toISOString()}`)
    }
  })

  it('spells every code word the way its sounds say, once each, with none that would start with 0', () => {
    for (const w of CODE_WORDS) {
      const code = w.sounds.map((s) => CODE[s]).join('')
      expect(code, w.word).toBe(spelled(w.word))
      expect(code, w.word).toMatch(/^[1-9]\d{1,2}$/)
    }
    expect(new Set(CODE_WORDS.map((w) => w.word)).size).toBe(CODE_WORDS.length)
  })

  it('says how a wrong answer went wrong, where the numbers show it', () => {
    const find = (id: string, tier: Tier, want: (p: Problem) => boolean) => { for (let s = 0; s < 20_000; s++) { const p = make(by(id), s, tier); if (want(p)) return p } throw new Error(`none for ${id}`) }
    const est = find('mm.e1', 2, () => true)
    expect(slipIn(est, String(N((est.answer as NearAnswer).value) * 10))).toMatch(/ten times too big/)
    expect(slipIn(est, String(Math.round(N((est.answer as NearAnswer).value) / 100)))).toMatch(/hundred times too small/)
    // Stopping at the nearest whole root is the last step left out.
    const root = find('mm.e6', 1, (p) => p.params.n === 55)
    expect(misstepOf(root, by('mm.e6').steps(root), '7')).toEqual({ step: 2, kind: 'skipped' })
    expect(misstepOf(root, by('mm.e6').steps(root), '7.42')).toBeNull()
    const tens = find('mm.e4', 2, (p) => p.params.ask === 'power')
    expect(misstepOf(tens, by('mm.e4').steps(tens), String(Number(p(tens)) - 1))).toEqual({ step: 2, kind: 'skipped' })
    const time = find('mm.e11', 1, () => true), min = time.answer.kind === 'span' ? time.answer.value : 0
    expect(slipIn(time, plainSpan(min + 60))).toMatch(/hours are one over/)
    expect(slipIn(time, plainSpan(min + 720))).toMatch(/am and pm/)
    expect(formToFix(time, `${Math.floor(min / 60) - 1}:${(min % 60) + 60}`)).toBe(min % 60 < 40 ? 'carry-hour' : null)
    const leap = find('mm.e12', 3, (q) => Number(q.params.y) % 4 === 0 && Number(q.params.m) <= 2), day = leap.answer.kind === 'day' ? leap.answer.value : 0
    expect(slipIn(leap, DAYS[(day + 1) % 7])).toMatch(/leap year/)
    expect(slipIn(leap, DAYS[(day + 3) % 7])).toBeNull()
    expect(slipIn(leap, DAYS[(day + 6) % 7])).toMatch(/Count the next day as 1/)
    const century = find('mm.e14', 3, (q) => Number(q.params.y) === 2100 && Number(q.params.m) <= 2), d100 = century.answer.kind === 'day' ? century.answer.value : 0
    expect(slipIn(century, DAYS[(d100 + 6) % 7])).toMatch(/2100 isn’t a leap year/)
    function p(q: Problem) { return right(q) }
  })

  it('blames a step only when it starts from the value before it', () => {
    const bad: string[] = []
    for (const t of STRAND_E) each(t, 200, (p) => {
      const steps = t.steps(p), a = p.answer
      if (a.kind !== 'num' && a.kind !== 'near') return
      for (const s of steps) if (s.value) {
        const m = misstepOf(p, steps, plain(s.value))
        if (!m || m.kind !== 'skipped') continue
        const before = steps.slice(0, m.step).findLast((x) => x.value)!.value!
        if (!steps[m.step].text.includes(show(before)) && !steps[m.step].text.includes(show(before, Math.max(2, before.s)))) bad.push(`${t.id} "${p.prompt}": "${steps[m.step].text}" after ${show(before)}`)
      }
    })
    expect([...new Set(bad.map((x) => x.slice(0, 5)))]).toEqual([])
  })

  it('varies its items, and names each tier in a short plain phrase', () => {
    for (const t of STRAND_E) {
      for (const tier of TIERS) expect(new Set(Array.from({ length: 200 }, (_, s) => make(t, s, tier).prompt)).size, `${t.id} T${tier}`).toBeGreaterThan(40)
      expect(new Set(t.ranges).size).toBe(3)
      for (const r of [...t.ranges, t.when]) expect(r, t.id).not.toMatch(/\d\s?-\s?\d|[—!]/)
      for (const r of t.ranges) { expect(r.length).toBeLessThanOrEqual(60); expect(r).toMatch(/^[A-Z0-9$].*[^.]$/) }
    }
  })

  it('has a page for every trick, with short steps and examples that need it', () => {
    const items = pages.items as Explanation[]
    expect(items.map((e) => e.id)).toEqual(STRAND_E.map((t) => t.id))
    for (const e of items) {
      const t = by(e.id)
      expect(lintExplanation(e), e.id).toEqual([])
      for (const x of e.examples) {
        const p = exampleOf(t, x)
        expect(p.prompt, e.id).toBe(x.prompt)
        expect(t.applies(p), x.prompt).toBe(true)
        expect(verify(t, p)).toEqual([])
        expect(t.steps(p).length, x.prompt).toBeGreaterThan(1)
      }
    }
  })
  it('says which are optional, and needs neither for anything else', () => {
    const optional = STRAND_E.filter((t) => t.when.startsWith('Optional.')).map((t) => t.id)
    expect(optional).toEqual(['mm.e14', 'mm.e17'])
    for (const t of STRAND_E) for (const id of optional) expect(t.prereqs, t.id).not.toContain(id)
    // Within the strand, a trick comes after what it needs.
    STRAND_E.forEach((t, i) => { for (const q of t.prereqs) if (q.startsWith('mm.e')) expect(STRAND_E.slice(0, i).map((x) => x.id), t.id).toContain(q) })
  })
})
