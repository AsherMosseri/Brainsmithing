// The first taste of calculus: every answer
// against a second way of working it out, the kinds, the lessons' words, the
// pictures' room, and what fits on a small phone.

import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { padTaps } from '../../../../../e2e/solve.ts'
import { askedAs } from '../../../../diagram/say.ts'
import { picture } from '../../../../diagram/draw.ts'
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
import { CHECK_S25 } from '../../check/s25.ts'
import { keysFor, tapsFor } from '../../check/typing.ts'
import { STORIES } from '../../check/story.ts'
import { S25 } from '../../s25.ts'
import { loadStories, STORY_MAX, storyParts } from '../../story.ts'
import { S2511 } from '../../stories/s25-best.ts'
import { S2512 } from '../../stories/s25-rates.ts'
import type { MathGenerator, Problem, Tier } from '../../types.ts'
import { falseEquations, verify, verifyPicture } from '../../verify.ts'

await loadStories()

// CALC=s25.03 looks at some skills, SEEDS=10000 at more of each, and FROM=5000 starts further on.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const TIERS: Tier[] = [1, 2, 3], ONLY = env.CALC?.split(','), SEEDS = Number(env.SEEDS ?? 500), FROM = Number(env.FROM ?? 0)
const ALL = S25.filter((g) => !ONLY || ONLY.some((x) => g.id.includes(x)))
const make = (g: MathGenerator, seed: number, tier: Tier): Problem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
const keyed = (_: string, v: unknown) => (typeof v === 'bigint' ? `${v}` : v)

describe('calculus', () => {
  for (const g of ALL) {
    it(`${g.id}: ${SEEDS} seeds a tier match an independent answer`, { timeout: 115_000 }, () => {
      const errs: string[] = [], met = new Set<string>()
      let named = 0, all = 0
      for (const tier of TIERS) {
        const seen = new Set<string>(), asks = new Map<string, Set<string>>()
        for (let seed = FROM; seed < FROM + SEEDS && errs.length < 8; seed++) {
          const p = make(g, seed, tier), same = JSON.stringify([p.prompt, p.answer, p.params, p.diagram], keyed), kind = g.kindOf!(p)
          asks.set(kind, (asks.get(kind) ?? new Set()).add(askedAs(p)))
          if (seen.has(same)) continue
          seen.add(same)
          errs.push(...verify(g, p, CHECK_S25[g.id], { steps: true }))
          if ((p.diagram || p.answer.kind === 'choice') && seed < 5000) errs.push(...verifyPicture(p))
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

  for (const [id, frames] of [['ma.s25.11', S2511], ['ma.s25.12', S2512]] as const) it(`${id} tells its stories in enough ways, each read by one line, in plain words`, () => {
    expect(new Set(frames.map((f) => f.key)).size).toBeGreaterThanOrEqual(30)
    expect(frames.filter((f) => f.extra).length).toBeGreaterThanOrEqual(5)
    const g = S25.find((x) => x.id === id)!, read = new Map<string, Set<string>>()
    for (const tier of TIERS) {
      const keys = new Set<string>()
      for (let seed = 0; seed < 900; seed++) {
        const p = make(g, seed, tier), x = storyParts(p)!, key = String(p.params.frame), lines = STORIES[id].matching(p.prompt)
        keys.add(key)
        expect(lines, `${key}: ${p.prompt}`).toHaveLength(1)
        read.set(lines[0], (read.get(lines[0]) ?? new Set()).add(key))
        expect(p.prompt.length, p.prompt).toBeLessThanOrEqual(STORY_MAX)
        expect(x.ask, key).toMatch(/^[A-Z].*\?$/)
        for (const t of [p.prompt, ...g.steps(p).map((s) => s.text), ...g.slips!(p).map((s) => s.note), ...(g.mistakes?.(p) ?? []).map((s) => s.note)]) {
          expect(t, key).not.toMatch(/\b(he|she|him|her|his|hers|just|simply|easy|easily|obviously)\b|!|—/i)
          expect(t.replace(/`[^`]*`/g, 'x'), key).not.toMatch(/(?<![\d/.,−] ?)\b1 (?!is|has|was|of|and|to|on|as|−|\+|×|÷|in|at|for|the)[a-z]{2,}s\b/)
        }
      }
      expect(keys.size, `T${tier}`).toBeGreaterThanOrEqual(15)
    }
    for (const [line, keys] of read) expect([...keys], line).toHaveLength(1)
  })

  it('tells stories that could happen, whatever the numbers', () => {
    const draws = (key: string) => { const f = [...S2511, ...S2512].find((x) => x.key === key)!, r = rng(key), out: Record<string, number>[] = []; for (let i = 0; i < 4000; i++) { const v = f.pick(r, f.tiers[0]); if (v) out.push(v) } expect(out.length, key).toBeGreaterThan(100); return { all: out, lo: f.extra?.lo ?? 0 } }
    const barn = draws('barn-wall'), show = draws('play-tickets')
    for (const v of barn.all) expect(v.f / 2, 'feet of wall').toBeLessThanOrEqual(3 * barn.lo)
    for (const v of show.all) expect(v.n, 'seats').toBeLessThanOrEqual(show.lo)
    for (const v of draws('roof-shelf').all) expect(v.a * v.k, 'a ceiling').toBeLessThanOrEqual(20)
    for (const v of draws('cold-frame').all) expect(v.c, 'a greenhouse at midnight').toBeLessThanOrEqual(70)
    for (const v of draws('hanging-lights').all) expect(v.c, 'a pole').toBeLessThanOrEqual(30)
    for (const v of draws('radar-plane').all) { expect(v.y, 'miles up').toBeLessThanOrEqual(6); expect(v.r, 'miles per hour').toBeGreaterThanOrEqual(300) }
    // Something that levels off starts below where it’s going, and a drink starts cold, not frozen.
    const g = S25.find((x) => x.id === 'ma.s25.04')!
    for (let seed = 0; seed < 600; seed++) { const m = /T\(t\) = \((\d+)t \+ (\d+)\)\/\(t \+ (\d+)\)/.exec(make(g, seed, 2).prompt); if (m) { expect(Number(m[2]) / Number(m[3])).toBe(40); expect(Number(m[1])).toBeGreaterThan(40) } }
  })

  it('writes no 1x, −1k or “−2 = −2”, and no mended guess that needed no mending', { timeout: 60_000 }, () => {
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 300; seed++) {
      const p = make(g, seed, tier)
      for (const t of [p.prompt, ...g.steps(p).map((s) => s.text), ...(g.slips?.(p) ?? []).map((s) => s.note), ...(g.mistakes?.(p) ?? []).map((s) => s.note)]) {
        expect(t, `${g.id} ${tier} ${seed}`).not.toMatch(/(?<![\d.])1[xhk](?![a-z(])|`(−?\d+) = \1`|the guess by 1\./)
      }
    }
  })

  it('has someone’s wrong line be wrong, and the next one follow from it', () => {
    const g = S25.find((x) => x.id === 'ma.s25.02')!
    let met = 0
    for (const tier of [2, 3] as Tier[]) for (let seed = 0; seed < 1500; seed++) {
      const p = make(g, seed, tier), v = p.params as Record<string, unknown>
      if (v.kind !== 'which line breaks' || v.bad !== 2) continue
      met++
      const c = Number(v.c), [, a, b, left] = /\(2\) Factor the top: .+? = (\(.+?\))(\(.+?\))\. \(3\) Cancel what’s on both, and (.+?) is left\./.exec(p.prompt)!
      expect([a, b], p.prompt).toContain(`(x ${c < 0 ? '+' : '−'} ${Math.abs(c)})`)
      expect([a, b], p.prompt).toContain(`(${left})`)
    }
    expect(met).toBeGreaterThan(20)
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
