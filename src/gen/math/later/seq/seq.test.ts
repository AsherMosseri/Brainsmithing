// Sequences, complex numbers and matrices, polar form with them before it's
// switched on: every answer against a second way of working it out, the kinds, the
// lessons' words, the pictures' room, and what fits on a small phone.

import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { askedAs, wordsOf } from '../../../../diagram/say.ts'
import { rng } from '../../../../engine/rng.ts'
import { drawn } from '../../../../ui/drawn.ts'
import { check, formToFix } from '../../../../subjects/items.ts'
import { complete, mathKey, PAD_EXTRAS, padKeys, press, startFor, textOf, type Entry } from '../../../../app/mathpad.ts'
import { feq } from '../../../frac.ts'
import { hasMath, WORD_ANSWERS } from '../../alg/expr.ts'
import { judge, sameAnswer } from '../../alg/judge.ts'
import { valueOf } from '../../build.ts'
import { falseNumbers } from '../../check/lines.ts'
import { CHECK_S15 } from '../../check/s15.ts'
import { CHECK_S16, CHECK_S16_WAITING } from '../../check/s16.ts'
import { STORIES } from '../../check/story.ts'
import { keysFor } from '../../check/typing.ts'
import { S15 } from '../../s15.ts'
import { S16, S16_WAITING } from '../../s16.ts'
import { framesOf, loadStories, storyParts } from '../../story.ts'
import type { MathGenerator, Problem, Tier } from '../../types.ts'
import { falseEquations, verify, verifyPicture } from '../../verify.ts'

await loadStories()

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const TIERS: Tier[] = [1, 2, 3], ONLY = env.SEQ, SEEDS = Number(env.SEEDS ?? 500)
const ALL = [...S15, ...S16, ...S16_WAITING].filter((g) => !ONLY || g.id.includes(ONLY)), CHECKS = { ...CHECK_S15, ...CHECK_S16, ...CHECK_S16_WAITING }
const make = (g: MathGenerator, seed: number, tier: Tier): Problem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
const keyed = (_: string, v: unknown) => (typeof v === 'bigint' ? `${v}` : v)

describe('sequences, complex numbers and matrices', () => {
  for (const g of ALL) {
    it(`${g.id}: ${SEEDS} seeds a tier match an independent answer`, { timeout: 110_000 }, () => {
      const errs: string[] = [], met = new Set<string>()
      let named = 0, all = 0
      for (const tier of TIERS) {
        const seen = new Set<string>(), asks = new Map<string, Set<string>>()
        for (let seed = 0; seed < SEEDS && errs.length < 8; seed++) {
          const p = make(g, seed, tier), same = JSON.stringify([p.prompt, p.answer, p.params, p.diagram], keyed), kind = g.kindOf!(p)
          asks.set(kind, (asks.get(kind) ?? new Set()).add(askedAs(p)))
          if (seen.has(same)) continue
          seen.add(same)
          errs.push(...verify(g, p, CHECKS[g.id], { steps: seed < 1500 }))
          if ((p.diagram || p.answer.kind === 'choice') && seed < 1500) errs.push(...verifyPicture(p))
          if (tier === 2 && ['yesno', 'spot', 'choice'].includes(p.answer.kind)) errs.push(`${g.id}: a guess at tier 2`)
          const v = valueOf(p), a = p.answer
          if (v || a.kind === 'math') {
            all++
            const notes = a.kind === 'math' ? (g.mistakes?.(p) ?? []).filter((x) => !sameAnswer(a, a.text, x.text)) : (g.slips?.(p) ?? []).filter((x) => !feq(x.value, v!))
            if (notes.length) named++
            for (const x of notes) if (!/^[A-Z0-9√`].*[.0-9]$/.test(x.note)) errs.push(`${g.id}: note "${x.note}"`)
          }
          if (g.steps({ ...p, params: JSON.parse(JSON.stringify(p.params)) as Problem['params'] }).length !== g.steps(p).length) errs.push(`${g.id}: steps change in storage`)
        }
        const fresh = [...asks.keys()].filter((k) => !met.has(k)).sort()
        fresh.forEach((k) => met.add(k))
        if (SEEDS >= 400 && errs.length < 8) {
          if (fresh.join() !== [...g.kinds![tier - 1]].sort().join()) errs.push(`${g.id} T${tier} has kinds ${fresh.join()}, not ${g.kinds![tier - 1].join()}`)
          for (const [k, x] of asks) if (x.size < 6) errs.push(`${g.id} T${tier} ${k}: ${x.size} problems`)
          if (new Set([...asks.values()].flatMap((x) => [...x])).size < 20) errs.push(`${g.id} T${tier}: too few problems`)
        }
      }
      if (all && named / all < 0.3) errs.push(`${g.id}: mistakes named for ${named} of ${all}`)
      expect(errs).toEqual([])
    })
  }

  it('says what each skill is for and how it works, in short sentences', () => {
    for (const g of ALL) {
      for (const text of [g.when, g.idea]) {
        expect(text, g.id).not.toMatch(/!|—|\b(simply|obviously|of course|brackets?|easy|easily|he|his|him)\b/i)
        expect(text, g.id).toMatch(/^[A-Z√0-9`].*[.?]$/)
        expect(hasMath(text) ? falseNumbers(text) : falseEquations(text), g.id).toEqual([])
      }
      const words = g.idea.split(/\s+/).length
      expect(words, g.id).toBeLessThanOrEqual(60)
      expect(words, g.id).toBeGreaterThan(15)
      expect(g.when.split(/\s+/).length, g.id).toBeLessThanOrEqual(20)
      for (const s of g.idea.split(/(?<=[.?]) /)) expect(s.split(/\s+/).length, `${g.id}: ${s}`).toBeLessThanOrEqual(18)
      expect([...g.softTime]).toEqual([...g.softTime].sort((a, b) => a - b))
    }
  })

  it('has checkers that turn down the usual mistakes', () => {
    const errs: string[] = []
    let tried = 0
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 80; seed++) {
      const p = make(g, seed, tier), a = p.answer
      if (a.kind !== 'math') continue
      const right = CHECKS[g.id](p.prompt, wordsOf(p))
      if (typeof right !== 'function') { errs.push(`${g.id}: no test of ${a.text}`); continue }
      for (const x of g.mistakes!(p)) if (!WORD_ANSWERS.has(x.text) && !sameAnswer(a, a.text, x.text)) { tried++; try { if (right(x.text)) errs.push(`${g.id}: "${p.prompt}" takes ${x.text} for ${a.text}`) } catch { /* it can't even be read as an answer */ } }
    }
    expect(errs.slice(0, 10)).toEqual([])
    if (!ONLY) expect(tried).toBeGreaterThan(3000)
  })

  it('has answers the pad can type, and algebra that fits a 320 px phone', { timeout: 110_000 }, () => {
    const errs: string[] = []
    const look = (s: string, most: number, what: string) => {
      if (!hasMath(s)) return
      for (const r of drawn(s)) if (r.tex !== undefined) { try { const w = widest(r.tex), f = lettering(tree(r.tex)); if (f.length) errs.push(`${what}: ${f.join()} in ${r.text}`); if (w > most) errs.push(`${what} ${w.toFixed(1)}: ${r.text}`) } catch (e) { errs.push(`${what}: ${String(e)}`) } }
    }
    for (const g of ALL) {
      look(g.when, 13, g.id); look(g.idea, 13, g.id)
      for (const tier of TIERS) for (let seed = 0; seed < Math.min(SEEDS, 150); seed++) {
        const p = make(g, seed, tier), a = p.answer
        look(p.math ?? p.prompt, 8.9, `${g.id} prompt`)
        for (const x of g.steps(p)) look(x.text, 13, `${g.id} step`)
        for (const x of g.mistakes?.(p) ?? []) { look(x.note, 13, `${g.id} note`); if (!WORD_ANSWERS.has(x.text)) look(`\`${x.text}\``, 13, `${g.id} mistake`) }
        for (const x of g.slips?.(p) ?? []) look(x.note, 13, `${g.id} note`)
        if (a.kind === 'choice') for (const o of a.options) { look(o.text, 11, `${g.id} choice`); look(o.why, 13, `${g.id} why`) }
        if (a.kind === 'num' && a.raw && !(check(p, String(Number(a.value.n) / 10 ** a.value.s)) === true)) errs.push(`${g.id}: ${p.prompt} isn't right when rounded`)
        if (a.kind !== 'math' || WORD_ANSWERS.has(a.text)) continue
        look(`\`${a.text}\``, 8.5, `${g.id} answer`)
        const pad = padKeys(a.letters, PAD_EXTRAS[a.form] ?? []), there = new Set([...pad.more, ...pad.keys].map((k) => k.key)), keys = keysFor(a.text)!
        let e: Entry = startFor(a)
        for (const k of keys) { const m = mathKey(k, a.letters); if (m === null) { errs.push(`${g.id}: ${k} in ${a.text} isn't typing`); break } e = press(e, m, a.letters); const tap = m === 'out' ? 'right' : m === 'ln-end' ? 'ln' : m; if (!there.has(tap) && !(k === '=' && there.has('≤'))) errs.push(`${g.id}: no ${tap} key for ${a.text}`) }
        if (!complete(e) || judge(a, textOf(e)) !== 'right') errs.push(`${g.id}: typed ${textOf(e)} for ${a.text}`)
        if (formToFix(p, a.text)) errs.push(`${g.id}: ${a.text} isn't in its own form`)
      }
    }
    expect([...new Set(errs)].slice(0, 20)).toEqual([])
  })

  it('has stories enough for each tier, each read by one line of its own, in plain words and with sensible numbers', () => {
    const g = S15.find((x) => x.id === 'ma.s15.08')!, all = framesOf(g.id), lines = STORIES['ma.s15.08'], used = new Map<string, Set<string>>()
    expect(all.length).toBeGreaterThanOrEqual(30)
    expect(new Set(all.map((f) => f.key)).size).toBe(all.length)
    expect(all.filter((f) => f.extra).length).toBeGreaterThanOrEqual(5)
    let two = 0, many = 0
    for (const tier of TIERS) {
      const here = all.filter((f) => f.tiers.includes(tier)), left = new Map(here.map((f) => [f.key, 40]))
      expect(here.length).toBeGreaterThanOrEqual(15)
      for (let seed = 50_000; left.size && seed < 80_000; seed++) {
        const p = make(g, seed, tier), key = String(p.params.frame), k = left.get(key)
        if (!k) continue
        if (k === 1) left.delete(key); else left.set(key, k - 1)
        const read = lines.matching(p.prompt), x = storyParts(p)!, v = valueOf(p)!
        expect(read, p.prompt).toHaveLength(1)
        used.set(read[0], (used.get(read[0]) ?? new Set()).add(key))
        expect(x.ask, p.prompt).toMatch(/^[A-Z].*\?$/)
        expect(x.ask.length, p.prompt).toBeLessThanOrEqual(130)
        expect(v.q === 1n && v.p > 0n, p.prompt).toBe(true)
        expect(p.prompt).not.toMatch(/\b(beer|wine|alcohol|bets?|gambl\w*|casino|lottery|guns?|weapon|knife|war|kill\w*|die[ds]?|dead|sick|ill|disease|medicine|drugs?|calorie\w*|diet\w*|weigh\w*|church|christmas)\b/i)
        const wrong = new Set(g.slips!(p).filter((s) => !feq(s.value, v)).map((s) => `${s.value.p}/${s.value.q}`))
        many++
        if (wrong.size >= 2) two++
        for (const t of [p.prompt, ...g.steps(p).map((s) => s.text), ...g.slips!(p).map((s) => s.note)]) {
          expect(t, key).not.toMatch(/\b(he|she|him|her|his|hers)\b|!|—|\b(simply|obviously|easy|easily|just)\b(?! \d)/i)
          expect(t, key).not.toMatch(/\ba \$?(8|11|18|8\d|8\d\d|8,\d+)\b/)
          expect(t, `${key}: ${t}`).not.toMatch(/(?<![\d/.,\u00a0−] ?)(?<!\d[.,])\b1 (?!is|means|has|was|of|and|to|on|−|\+|×|÷|=|in|at|for|the)[a-z]{2,}s\b/)
        }
      }
      expect([...left.keys()]).toEqual([])
    }
    for (const [line, keys] of used) expect([...keys], line).toHaveLength(1)
    expect(used.size).toBe(lines.lines)
    expect(two / many).toBeGreaterThan(0.85)
  })

  it('tells stories whose numbers could be true, whatever is drawn', { timeout: 100_000 }, () => {
    const most: Record<string, number> = { candle: 40, pages: 240, laps: 200, jar: 700, calls: 1000, paper: 1000, snow: 80 }, met = new Set<string>()
    const g = S15.find((x) => x.id === 'ma.s15.08')!, h = S16.find((x) => x.id === 'ma.s16.06')!
    for (const tier of TIERS) for (let seed = 0; seed < 6000; seed++) {
      const p = make(g, seed, tier), key = String(p.params.frame)
      if (!(key in most)) continue
      met.add(key)
      expect(Math.max(key === 'candle' ? Number(p.params.a) : 0, Number(valueOf(p)!.p)), p.prompt).toBeLessThanOrEqual(most[key])
    }
    expect([...met].sort()).toEqual(Object.keys(most).sort())
    // Nobody gives away more than they have, in any of the four places.
    let gives = 0
    for (let seed = 0; seed < 10_000; seed++) {
      const p = make(h, seed, 3)
      if (!p.prompt.includes('gives away')) continue
      gives++
      const [s, d] = [...p.prompt.matchAll(/\[([^\]]+)\]/g)].map((x) => x[1].split(/[,;] /).map(Number)), k = Number(/after (\d+) weeks/.exec(p.prompt)![1])
      expect(s.every((x, i) => x - k * d[i] > 0), p.prompt).toBe(true)
    }
    expect(gives).toBeGreaterThan(200)
  })

  it('tells stories that start no sentence with a digit', () => {
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 200; seed++) { const s = storyParts(make(g, seed, tier)); if (s) expect(s.story + s.ask).not.toMatch(/(^|[.?] )\d/) }
  })
})

interface Node { classes?: string[]; children?: Node[]; style?: Record<string, string>; text?: string; width?: number; italic?: number }
const tree = (t: string) => (katex as unknown as { __renderToHTMLTree: (t: string, o: object) => Node }).__renderToHTMLTree(t, { throwOnError: true, strict: 'error' })
const SIZES = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.44, 1.728, 2.074, 2.488], ems = (s?: string) => (s?.endsWith('em') ? Number(s.slice(0, -2)) : 0)
function wide(n: Node): number {
  const c = n.classes ?? [], kids = n.children ?? []
  if (n.text !== undefined && n.width !== undefined && n.text !== '') return n.width + (n.italic ?? 0)
  const size = c.map((x) => /^size(\d+)$/.exec(x)?.[1]).find(Boolean), from = c.map((x) => /^reset-size(\d+)$/.exec(x)?.[1]).find(Boolean)
  const inner = c.includes('vlist') || c.includes('vlist-t') ? Math.max(0, ...kids.map(wide)) : kids.reduce((s, x) => s + wide(x), 0)
  return (inner + (c.includes('mspace') || kids.length === 0 ? ems(n.style?.marginRight) : 0) + ems(n.style?.paddingLeft)) * (size && from ? SIZES[Number(size) - 1] / SIZES[Number(from) - 1] : 1)
}
const find = (n: Node, name: string): Node[] => [...(n.classes?.includes(name) ? [n] : []), ...(n.children ?? []).flatMap((x) => find(x, name))]
/** Lettering whose fonts the build leaves out (scripts/vite-katex-fonts.ts). */
const lettering = (n: Node): string[] => [...(n.classes ?? []).filter((x) => /amsrm|mathbf|textbf|textit|mathit|mathcal|mathtt|mathsf|mathscr|mathfrak|boldsymbol|mathbb/.test(x)), ...(n.children ?? []).flatMap(lettering)]
const WIDTHS = new Map<string, number>()
const widest = (t: string): number => { const had = WIDTHS.get(t); if (had !== undefined) return had; const w = Math.max(0, ...find(tree(t), 'katex-base').map(wide)); WIDTHS.set(t, w); return w }
