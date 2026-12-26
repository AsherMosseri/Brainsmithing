// Discrete math, contest problems, log scales and the skills about judging data,
// before they're switched on: every answer against a second way of working it
// out, the kinds, the lessons' words, the pictures' room, and what fits on a
// small phone.

import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { askedAs, wordsOf } from '../../../../diagram/say.ts'
import { bringNets } from '../../../../diagram/late.ts'
import { rng } from '../../../../engine/rng.ts'
import { drawn } from '../../../../ui/drawn.ts'
import { check, formToFix } from '../../../../subjects/items.ts'
import { complete, mathKey, PAD_EXTRAS, padKeys, press, startFor, textOf, type Entry } from '../../../../app/mathpad.ts'
import { feq } from '../../../frac.ts'
import { hasMath, WORD_ANSWERS } from '../../alg/expr.ts'
import { judge, sameAnswer } from '../../alg/judge.ts'
import { valueOf } from '../../build.ts'
import { falseNumbers } from '../../check/lines.ts'
import { CHECK_JUDGING, STORY_2215 } from '../../check/judging.ts'
import { CHECK_S24 } from '../../check/s24.ts'
import { CHECK_S26 } from '../../check/s26.ts'
import type { Checker } from '../../check/read.ts'
import { keysFor } from '../../check/typing.ts'
import { JUDGING, MARGIN } from '../../judging.ts'
import { bringMakers } from '../../late.ts'
import { S24 } from '../../s24.ts'
import { S26 } from '../../s26.ts'
import { loadStories, NUMBERED, storyParts } from '../../story.ts'
import { FRAMES } from '../../stories/index.ts'
import { S2215 } from '../../stories/s22-margin.ts'
import type { MathGenerator, Problem, Tier } from '../../types.ts'
import { falseEquations, verify, verifyPicture } from '../../verify.ts'
import { DISC_MAKERS, NET_PICTURES } from './index.ts'

await loadStories()
bringMakers(DISC_MAKERS)
bringNets(NET_PICTURES)
// The margin of error's stories stand apart from the rest until it's switched on.
Object.assign(FRAMES, { 'ma.s22.15': S2215 })

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const TIERS: Tier[] = [1, 2, 3], ONLY = env.DISC?.split(','), SEEDS = Number(env.SEEDS ?? 500)
const ALL = [...S24, ...S26, ...JUDGING, MARGIN].filter((g) => !ONLY || ONLY.some((x) => g.id.includes(x))), CHECKS: Readonly<Record<string, Checker>> = { ...CHECK_S24, ...CHECK_S26, ...CHECK_JUDGING, 'ma.s22.15': STORY_2215.check }
const make = (g: MathGenerator, seed: number, tier: Tier): Problem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
const keyed = (_: string, v: unknown) => (typeof v === 'bigint' ? `${v}` : v)

describe('discrete math, contest problems and judging data', () => {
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

  it('has stories for the margin of error that keep to the rules for stories', () => {
    if (ONLY && !ONLY.some((x) => MARGIN.id.includes(x))) return
    expect(S2215.length).toBeGreaterThanOrEqual(30)
    expect(new Set(S2215.map((f) => f.key)).size).toBe(S2215.length)
    for (const t of TIERS) expect(S2215.filter((f) => f.tiers.includes(t)).length, `T${t}`).toBeGreaterThanOrEqual(15)
    expect(S2215.filter((f) => f.extra).length).toBeGreaterThanOrEqual(5)
    for (const f of S2215) if (f.extra) expect(f.tiers, f.key).toContain(3)
    const line = new Map<string, string>()
    for (const tier of TIERS) for (let seed = 0; seed < 1200; seed++) {
      const p = make(MARGIN, seed, tier), hits = STORY_2215.matching(p.prompt), key = String(p.params.frame)
      expect(hits, p.prompt).toHaveLength(1)
      expect(line.get(key) ?? hits[0], key).toBe(hits[0])
      line.set(key, hits[0])
      expect(p.prompt).not.toMatch(/\b(beer|wine|bet|gambl\w*|lottery|gun|war|kill\w*|die|died|dead|sick|ill|disease|medicine|drug|calorie\w*|diet\w*|weigh\w*|weight|church)\b/i)
      expect([p.prompt, ...MARGIN.steps(p).map((s) => s.text)].join(' ')).not.toMatch(/\bjust\b/)
      const v = valueOf(p)!
      expect(v.p > 0n && v.q === 1n && !(/percent of/.test(p.prompt.split('. ').at(-1)!) && v.p > 100n), p.prompt).toBe(true)
    }
    expect(new Set(line.values()).size).toBe(S2215.length)
    expect(STORY_2215.lines).toBe(S2215.length)
  })

  it('starts no sentence with a digit, and asks one question', () => {
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 200; seed++) {
      const p = make(g, seed, tier), s = storyParts(p)
      if (s) expect(s.story.split(NUMBERED).map((x) => x.replace(/^\(\d\) /, '')).join(' ') + s.ask, p.prompt).not.toMatch(/(^|[.?] )\d/)
      expect(p.prompt.match(/\?/g)?.length ?? 0, p.prompt).toBeLessThanOrEqual(1)
    }
  })

  it('uses plain words: nobody is he or she, no hype, no “a 8”', () => {
    const errs = new Set<string>()
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 200; seed++) {
      const p = make(g, seed, tier), a = p.answer
      for (const t of [p.prompt, ...g.steps(p).map((s) => s.text), ...(a.kind === 'choice' ? a.options.flatMap((o) => [o.text, o.why]) : []), ...(g.slips?.(p) ?? []).map((s) => s.note), ...(g.mistakes?.(p) ?? []).map((s) => s.note)]) {
        if (/\b(he|she|him|her|his|hers)\b|(?<!\d)!|—|\b(simply|obviously|of course|easy|easily)\b/i.test(t)) errs.add(`${g.id}: ${t}`)
        if (/\ba \$?(8|11|18|8\d|8\d\d|8,\d+)\b(?!-)/.test(t)) errs.add(`${g.id}: a or an: ${t}`)
        if (/(?<![\d/.,\u00a0−×÷+=^] ?)(?<!\d[.,])\b1 (?!is|means|has|was|of|and|to|on|does|works|follows|follow|fits|from|times|comes|goes|less|plus|starts|stands|makes|−|\+|×|÷|=|in|at|for|the)[a-z]{2,}s\b/.test(t)) errs.add(`${g.id}: one of them: ${t}`)
      }
    }
    expect([...errs].slice(0, 30)).toEqual([])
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
