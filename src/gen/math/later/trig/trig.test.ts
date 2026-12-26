// Trigonometry past the right triangle, before it's switched on: every answer
// against a second way of working it out, the kinds, the lessons' words, the
// pictures' room, and what fits on a small phone.

import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { padTaps } from '../../../../../e2e/solve.ts'
import { askedAs } from '../../../../diagram/say.ts'
import { picture } from '../../../../diagram/draw.ts'
import { bringTurns } from '../../../../diagram/late.ts'
import { rng } from '../../../../engine/rng.ts'
import { drawn } from '../../../../ui/drawn.ts'
import { needsRoom } from '../../../../ui/dock.ts'
import { check, formToFix } from '../../../../subjects/items.ts'
import { complete, mathKey, PAD_EXTRAS, padKeys, press, startFor, textOf, wordsFor, type Entry } from '../../../../app/mathpad.ts'
import { feq } from '../../../frac.ts'
import { hasMath, WORD_ANSWERS } from '../../alg/expr.ts'
import { judge, sameAnswer } from '../../alg/judge.ts'
import { valueOf } from '../../build.ts'
import { falseNumbers } from '../../check/lines.ts'
import { CHECK_S21 } from '../../check/s21.ts'
import { keysFor, tapsFor } from '../../check/typing.ts'
import { STORIES } from '../../check/story.ts'
import { bringMakers } from '../../late.ts'
import { S21 } from '../../s21.ts'
import { loadStories, STORY_MAX, storyParts } from '../../story.ts'
import { FRAMES } from '../../stories/index.ts'
import { S2114 } from '../../stories/s21-waves.ts'
import type { MathGenerator, Problem, Tier } from '../../types.ts'
import { falseEquations, verify, verifyPicture } from '../../verify.ts'
import { valueAt } from '../../check/value.ts'
import { TRIG_MORE, TURNS } from './index.ts'
import { PROOF_VALUES } from './s21-proofs.ts'

await loadStories()
bringMakers(TRIG_MORE)
// Until it's switched on, its stories aren't in the list that a session loads.
;(FRAMES as Record<string, typeof S2114>)['ma.s21.14'] ??= S2114
bringTurns(TURNS)

// TRIG=s21.03 looks at some skills, and SEEDS=10000 at more of each.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const TIERS: Tier[] = [1, 2, 3], ONLY = env.TRIG?.split(','), SEEDS = Number(env.SEEDS ?? 500)
const ALL = S21.filter((g) => !ONLY || ONLY.some((x) => g.id.includes(x)))
const make = (g: MathGenerator, seed: number, tier: Tier): Problem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
const keyed = (_: string, v: unknown) => (typeof v === 'bigint' ? `${v}` : v)

describe('trigonometry', () => {
  for (const g of ALL) {
    it(`${g.id}: ${SEEDS} seeds a tier match an independent answer`, { timeout: 115_000 }, () => {
      const errs: string[] = [], met = new Set<string>()
      let named = 0, all = 0
      for (const tier of TIERS) {
        const seen = new Set<string>(), asks = new Map<string, Set<string>>()
        for (let seed = 0; seed < SEEDS && errs.length < 8; seed++) {
          const p = make(g, seed, tier), same = JSON.stringify([p.prompt, p.answer, p.params, p.diagram], keyed), kind = g.kindOf!(p)
          asks.set(kind, (asks.get(kind) ?? new Set()).add(askedAs(p)))
          if (seen.has(same)) continue
          seen.add(same)
          errs.push(...verify(g, p, CHECK_S21[g.id], { steps: seed < 1500 }))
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
          if (g.kinds && fresh.join() !== [...g.kinds[tier - 1]].sort().join()) errs.push(`${g.id} T${tier} has kinds ${fresh.join()}, not ${g.kinds[tier - 1].join()}`)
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

  it('tells its stories in enough ways, each read by one line, in plain words', () => {
    expect(new Set(S2114.map((f) => f.key)).size).toBeGreaterThanOrEqual(30)
    expect(S2114.filter((f) => f.extra).length).toBeGreaterThanOrEqual(5)
    const g = S21.find((x) => x.id === 'ma.s21.14')!, read = new Map<string, Set<string>>()
    for (const tier of TIERS) {
      const keys = new Set<string>()
      for (let seed = 0; seed < 900; seed++) {
        const p = make(g, seed, tier), x = storyParts(p)!, key = String(p.params.frame), lines = STORIES['ma.s21.14'].matching(p.prompt)
        keys.add(key)
        expect(lines, `${key}: ${p.prompt}`).toHaveLength(1)
        read.set(lines[0], (read.get(lines[0]) ?? new Set()).add(key))
        expect(p.prompt.length, p.prompt).toBeLessThanOrEqual(STORY_MAX)
        expect(x.ask, key).toMatch(/^[A-Z].*\?$/)
        for (const t of [p.prompt, ...g.steps(p).map((s) => s.text), ...g.slips!(p).map((s) => s.note), ...g.mistakes!(p).map((s) => s.note)]) {
          expect(t, key).not.toMatch(/\b(he|she|him|her|his|hers|just|simply|easy|easily|obviously)\b|!|—/i)
          expect(t, key).not.toMatch(/(?<![\d/.,−] ?)\b1 (?!is|has|was|of|and|to|on|−|\+|×|÷|in|at|for|the)[a-z]{2,}s\b/)
        }
      }
      expect(keys.size, `T${tier}`).toBeGreaterThanOrEqual(15)
    }
    for (const [line, keys] of read) expect([...keys], line).toHaveLength(1)
  })

  it('says what each side of a false identity comes to', () => {
    for (const { a, b, xs } of PROOF_VALUES) for (const [deg, l, r] of xs) { const x = (deg * Math.PI) / 180; for (const [e, v] of [[a, l], [b, r]]) expect(valueAt(e, { x }), `${e} at ${deg}°`).toBeCloseTo(valueAt(v), 9) }
  })

  it('takes every algebra answer as it’s typed, on a keyboard and on the pad', { timeout: 60_000 }, () => {
    const errs: string[] = [], seen = new Set<string>()
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 150; seed++) {
      const p = make(g, seed, tier), a = p.answer
      if (a.kind !== 'math' || WORD_ANSWERS.has(a.text) || seen.has(a.form + a.text)) continue
      seen.add(a.form + a.text)
      const typed = (keys: readonly string[]) => keys.reduce<Entry>((e, k) => { const x = mathKey(k, a.letters) ?? k; return press(e, x, a.letters) }, startFor(a))
      const e = typed(keysFor(a.text)!), t = typed(tapsFor(a.text)!.map((k) => (k === ' ' ? 'right' : k)))
      if (!complete(e) || judge(a, textOf(e)) !== 'right') errs.push(`${g.id}: typed ${textOf(e)} for ${a.text}`)
      if (textOf(t) !== textOf(e)) errs.push(`${g.id}: the pad gave ${textOf(t)} for ${a.text}`)
      if (!check(p, textOf(e)) || formToFix(p, textOf(e)) !== null) errs.push(`${g.id}: ${textOf(e)} isn't taken for ${a.text}`)
      const pad = padKeys(a.letters, PAD_EXTRAS[a.form] ?? []), names = new Set([...pad.more, ...pad.keys].map((k) => k.name))
      for (const name of padTaps(a.text)!) if (!names.has(name)) errs.push(`${g.id}: no key called ${name} for ${a.text}`)
      if (pad.more.length > 7) errs.push(`${g.id}: ${pad.more.length} keys in one row`)
    }
    expect(errs.slice(0, 10)).toEqual([])
  })

  it('fits a 320 px phone: its algebra, and its picture above the keypad', { timeout: 60_000 }, () => {
    interface Node { classes?: string[]; children?: Node[]; style?: Record<string, string>; text?: string; width?: number; italic?: number }
    const tree = (t: string) => (katex as unknown as { __renderToHTMLTree: (t: string, o: object) => Node }).__renderToHTMLTree(t, { throwOnError: true, strict: 'error', trust: true })
    const SIZES = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.44, 1.728, 2.074, 2.488], ems = (s?: string) => (s?.endsWith('em') ? Number(s.slice(0, -2)) : 0)
    const wide = (n: Node): number => {
      const c = n.classes ?? [], kids = n.children ?? []
      if (n.text !== undefined && n.width !== undefined && n.text !== '') return n.width + (n.italic ?? 0)
      const size = c.map((x) => /^size(\d+)$/.exec(x)?.[1]).find(Boolean), from = c.map((x) => /^reset-size(\d+)$/.exec(x)?.[1]).find(Boolean), k = size && from ? SIZES[Number(size) - 1] / SIZES[Number(from) - 1] : 1
      return ((c.includes('vlist') || c.includes('vlist-t') ? Math.max(0, ...kids.map(wide)) : kids.reduce((s, x) => s + wide(x), 0)) + (c.includes('mspace') || kids.length === 0 ? ems(n.style?.marginRight) : 0) + ems(n.style?.paddingLeft)) * k
    }
    const bases = (n: Node): Node[] => [...(n.classes?.includes('katex-base') ? [n] : []), ...(n.children ?? []).flatMap(bases)]
    const over: string[] = [], seen = new Set<string>()
    const look = (s: string, most: number, what: string) => {
      if (!hasMath(s) || seen.has(s)) return
      seen.add(s)
      for (const r of drawn(s)) if (r.tex !== undefined) { const w = Math.max(0, ...bases(tree(r.tex)).map(wide)); if (w > most) over.push(`${what} ${w.toFixed(1)}: ${r.text}`) }
    }
    for (const g of ALL) {
      look(g.when, 13, g.id); look(g.idea, 13, g.id)
      for (const tier of TIERS) for (let seed = 0; seed < 100; seed++) {
        const p = make(g, seed, tier), a = p.answer
        look(p.math ?? p.prompt, 8.9, `${g.id} prompt`)
        for (const x of g.steps(p)) look(x.text, 13, `${g.id} step`)
        for (const x of [...(g.mistakes?.(p) ?? []), ...(g.slips?.(p) ?? [])]) look(x.note, 13, `${g.id} note`)
        if (a.kind === 'math') look(`\`${a.text}\``, 8.5, `${g.id} answer`)
        if (a.kind === 'choice') for (const o of a.options) { look(o.text, 8.9, `${g.id} choice`); look(o.why, 13, `${g.id} why`) }
        if (!['math', 'num', 'frac', 'mixed'].includes(a.kind)) continue
        // Rows of 44 px keys, a 64 px bar, an answer line of about 53 px, as in dock.test.ts.
        const pad = a.kind === 'math' ? padKeys(a.letters, PAD_EXTRAS[a.form] ?? []) : null, rows = pad && a.kind === 'math' ? Math.ceil(wordsFor(a).length / 2) + (pad.more.length ? 1 : 0) + 4 : 4, room = 568 - 64 - (6 + rows * 44 + (rows - 1) * (pad ? 4 : 6))
        if (p.diagram && room < picture(p.diagram).h + 61) over.push(`${g.id}: its picture has ${room} px, and is ${picture(p.diagram).h} tall`)
        if (!needsRoom(p) && (storyParts(p) || p.prompt.length > 80)) over.push(`${g.id}: not docked: ${p.prompt}`)
      }
    }
    expect(over.slice(0, 12)).toEqual([])
  })
})
