// The skills of polynomials, parabolas, and rational and radical expressions:
// what math.test.ts, kinds.test.ts and seeds/ ask of every skill, asked of
// these on their own, so they can be tried before they're switched on. SEEDS
// and ONLY in the environment run more of them, or some.

import katex from 'katex'
import { describe, expect, it, vi } from 'vitest'
import map from '../../../../../data/math/skills.json'
import { bringPlots } from '../../../../diagram/late.ts'
import { askedAs } from '../../../../diagram/say.ts'
import { complete, EMPTY, mathKey, PAD_EXTRAS, padKeys, press, textOf } from '../../../../app/mathpad.ts'
import { drawn } from '../../../../ui/drawn.ts'
import { feq } from '../../../frac.ts'
import { hasMath, WORD_ANSWERS } from '../../alg/expr.ts'
import { judge, sameAnswer } from '../../alg/judge.ts'
import { valueOf } from '../../build.ts'
import { CHECK_S10_LATER } from '../../check/s10-later.ts'
import { CHECK_S11_LATER } from '../../check/s11-later.ts'
import { CHECK_S14 } from '../../check/s14.ts'
import { falseNumbers } from '../../check/lines.ts'
import { keysFor } from '../../check/typing.ts'
import { makeMath } from '../../index.ts'
import { bringMakers } from '../../late.ts'
import { S10_LATER } from '../../s10-later.ts'
import { S11_LATER } from '../../s11-later.ts'
import { S14 } from '../../s14.ts'
import { STORIES } from '../../check/story.ts'
import { framesOf, loadStories, STORY_MAX, storyParts } from '../../story.ts'
import type { Problem, Tier } from '../../types.ts'
import { verify, verifyPicture } from '../../verify.ts'
import { PLOTS, POLY_MAKERS } from './index.ts'

// Their stories go with the others once they're switched on.
vi.mock('../../stories/index.ts', async (real) => {
  const { FRAMES } = await real<typeof import('../../stories/index.ts')>()
  return { FRAMES: { ...FRAMES, 'ma.s11.09': (await import('../../stories/s11-throws.ts')).S1109, 'ma.s11.12': (await import('../../stories/s11-models.ts')).S1112, 'ma.s14.10': (await import('../../stories/s14-work.ts')).S1410 } }
})
await loadStories()
bringMakers(POLY_MAKERS)
bringPlots(PLOTS)

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const SEEDS = Number(env.SEEDS ?? 500), CLOSE = Math.min(SEEDS, 1500), ONLY = env.ONLY
const CHECKERS = { ...CHECK_S10_LATER, ...CHECK_S11_LATER, ...CHECK_S14 }
const ALL = [...S10_LATER, ...S11_LATER, ...S14], MINE = ALL.filter((g) => !ONLY || ONLY.split(',').some((x) => g.id.includes(x)))
const TIERS: Tier[] = [1, 2, 3]
const key = (p: Problem) => JSON.stringify([p.prompt, p.answer, p.params, p.diagram], (_, v: unknown) => (typeof v === 'bigint' ? `${v}` : v))
const TITLES = new Map(map.skills.map((s) => [s.id, s]))

describe('each skill', () => {
  for (const g of MINE) {
    it(`${g.id} ${TITLES.get(g.id)?.title}: ${SEEDS} seeds a tier match an independent answer`, { timeout: 110_000 }, () => {
      const errs: string[] = [], met = new Set<string>()
      let some = 0, all = 0
      for (const tier of TIERS) {
        const seen = new Set<string>(), asked = new Set<string>(), kinds = new Map<string, Set<string>>()
        for (let seed = 0; seed < SEEDS && errs.length < 6; seed++) {
          const p = makeMath(g, seed, tier), same = key(p)
          if (seed < 400) { asked.add(askedAs(p)); const k = g.kindOf!(p); kinds.set(k, (kinds.get(k) ?? new Set()).add(askedAs(p))) }
          if (tier === 2 && ['yesno', 'spot', 'choice'].includes(p.answer.kind)) errs.push(`${g.id} T2 asks for a ${p.answer.kind}`)
          if (seen.has(same)) continue
          seen.add(same)
          errs.push(...verify(g, p, CHECKERS[g.id], { steps: seed < CLOSE }))
          if ((p.diagram || p.answer.kind === 'choice') && seed < CLOSE) errs.push(...verifyPicture(p))
          if (seed < 200) {
            const again = { ...p, params: JSON.parse(JSON.stringify(p.params)) as Problem['params'] }
            if (JSON.stringify(g.steps(again).map((s) => s.text)) !== JSON.stringify(g.steps(p).map((s) => s.text))) errs.push(`${p.prompt}: other steps from its stored numbers`)
            const v = valueOf(p), a = p.answer
            if (a.kind === 'math') { all++; const w = g.mistakes!(p).filter((x) => !sameAnswer(a, a.text, x.text)); if (w.length) some++; for (const x of w) if (!/^[A-Z0-9√`].*\.$/.test(x.note)) errs.push(`a note: ${x.note}`) }
            if (v) { all++; const w = g.slips!(p).filter((x) => !feq(x.value, v)); if (w.length) some++; for (const x of w) if (!/^[A-Z0-9√`].*[.0-9]$/.test(x.note)) errs.push(`a note: ${x.note}`) }
          }
        }
        if (errs.length) break
        expect(asked.size, `T${tier}`).toBeGreaterThanOrEqual(20)
        const fresh = [...kinds.keys()].filter((k) => !met.has(k)).sort()
        expect(fresh, `T${tier} kinds`).toEqual([...g.kinds![tier - 1]].sort())
        for (const [k, asks] of kinds) expect(asks.size, `T${tier} ${k}`).toBeGreaterThanOrEqual(6)
        fresh.forEach((k) => met.add(k))
      }
      expect(errs).toEqual([])
      expect(some / all).toBeGreaterThan(0.5)
    })
  }
})

describe('what they say', () => {
  it('has a lesson in short plain words', () => {
    for (const g of MINE) {
      for (const t of [g.when, g.idea]) { expect(t, g.id).not.toMatch(/!|—|\b(simply|obviously|of course|brackets?|easy|easily|just|he|his|him)\b/i); expect(t, g.id).toMatch(/^[A-Z√0-9`].*[.?]$/); expect(falseNumbers(t), g.id).toEqual([]) }
      expect(g.idea.split(/\s+/).length, g.id).toBeLessThanOrEqual(65)
      expect(g.when.split(/\s+/).length, g.id).toBeLessThanOrEqual(20)
      expect([...g.softTime]).toEqual([...g.softTime].sort((a, b) => a - b))
    }
  })
  it('fits a small phone, in the fonts there are', { timeout: 60_000 }, () => {
    const errs: string[] = [], over = new Map<string, number>()
    const look = (s: string, most: number, what: string) => {
      if (!hasMath(s)) return
      for (const r of drawn(s)) {
        if (r.tex === undefined) continue
        try { const w = widest(r.tex); if (w > most) over.set(`${what}: ${r.text}`, w) } catch (e) { errs.push(`${what}: ${String(e)} in ${s}`) }
      }
    }
    for (const g of MINE) {
      look(g.when, 13, g.id); look(g.idea, 13, g.id)
      for (const tier of TIERS) for (let seed = 0; seed < 120; seed++) {
        const p = makeMath(g, seed, tier)
        look(p.math ?? p.prompt, 8.9, `${g.id} prompt`)
        for (const x of g.steps(p)) look(x.text, 13, `${g.id} step`)
        for (const x of g.mistakes?.(p) ?? []) { look(x.note, 13, `${g.id} note`); look(`\`${x.text}\``, 13, `${g.id} mistake`) }
        if (p.answer.kind === 'math') look(`\`${p.answer.text}\``, 8.5, `${g.id} answer`)
      }
    }
    expect(errs.slice(0, 8)).toEqual([])
    expect([...over].sort((a, b) => b[1] - a[1]).slice(0, 12)).toEqual([])
  })
  it('has answers the pad can type', { timeout: 60_000 }, () => {
    const errs: string[] = []
    for (const g of MINE) for (const tier of TIERS) for (let seed = 0; seed < 300 && errs.length < 10; seed++) {
      const a = makeMath(g, seed, tier).answer
      if (a.kind !== 'math' || WORD_ANSWERS.has(a.text)) continue
      const pad = padKeys(a.letters, PAD_EXTRAS[a.form] ?? []), there = new Set([...pad.more, ...pad.keys].map((k) => k.key))
      let e = EMPTY
      keysFor(a.text)!.map((k) => mathKey(k, a.letters)!).forEach((k, i, all) => {
        if (k === '=' && (all[i - 1] === '<' || all[i - 1] === '>')) return
        const tap = k === 'out' ? 'right' : (k === '<' || k === '>') && all[i + 1] === '=' ? (k === '<' ? '≤' : '≥') : k
        if (!there.has(tap)) errs.push(`${g.id}: no ${tap} key for ${a.text}`)
        e = press(e, tap, a.letters)
      })
      if (!complete(e) || judge(a, textOf(e)) !== 'right') errs.push(`${g.id}: typed ${textOf(e)} for ${a.text}`)
    }
    expect(errs).toEqual([])
  })
})

// What stories.test.ts asks of every story skill.
const TOLD = (['ma.s11.09', 'ma.s11.12', 'ma.s14.10'] as const).filter((id) => MINE.some((g) => g.id === id))
if (TOLD.length) describe('their stories', () => {
  const each = (id: string, n: number, f: (p: Problem, at: string) => void) => {
    const g = MINE.find((x) => x.id === id)!
    for (const tier of TIERS) {
      const left = new Map(framesOf(id).filter((x) => x.tiers.includes(tier)).map((x) => [x.key, n]))
      for (let seed = 50_000; left.size; seed++) { const p = makeMath(g, seed, tier), k = String(p.params.frame), more = left.get(k); if (!more) continue; if (more === 1) left.delete(k); else left.set(k, more - 1); f(p, `${id} ${k} T${tier}: ${p.prompt}`) }
    }
  }
  for (const id of TOLD) it(`${id} has enough of them, each read by a line of its own, in plain words and sensible numbers`, { timeout: 90_000 }, () => {
    const all = framesOf(id), g = MINE.find((x) => x.id === id)!, used = new Map<string, Set<string>>(), errs: string[] = []
    expect(all.length).toBeGreaterThanOrEqual(30)
    expect(new Set(all.map((f) => f.key)).size).toBe(all.length)
    for (const t of TIERS) expect(all.filter((f) => f.tiers.includes(t)).length, `T${t}`).toBeGreaterThanOrEqual(15)
    expect(all.filter((f) => f.extra).length).toBeGreaterThanOrEqual(5)
    for (const f of all) if (f.extra) expect(f.tiers, f.key).toContain(3)
    let two = 0, asked = 0
    each(id, 60, (p, at) => {
      const lines = STORIES[id].matching(p.prompt), { story, ask } = storyParts(p)!, v = valueOf(p)!, n = Number(v.p) / Number(v.q), slips = g.slips!(p)
      if (lines.length !== 1) errs.push(`${lines.length} lines read ${at}`)
      else used.set(String(lines[0]), (used.get(String(lines[0])) ?? new Set()).add(String(p.params.frame)))
      if (!/^[A-Z].*\?$/.test(ask) || ask.length > 130 || p.prompt.length > STORY_MAX || !story) errs.push(`its length: ${at}`)
      if (/\b(beer|wine|alcohol|bet|bets|gambl\w*|casino|lottery|poker|gun|guns|bullet|weapon|knife|knives|war|kill\w*|die|died|dead|death|sick|ill|illness|disease|medicine|drug|drugs|calorie\w*|diet\w*|weigh\w*|weight|christmas|easter|church|smok\w*)\b/i.test(p.prompt)) errs.push(`a word: ${at}`)
      if (!(n > 0) || (/^How many (?!(more )?(miles|cups|pounds|hours|liters|inches|centimeters|kilometers|feet|acres|millimeters|meters))/.test(ask) && v.q !== 1n)) errs.push(`its answer, ${n}: ${at}`)
      if (/in dollars/.test(ask) && 100n % v.q !== 0n) errs.push(`its answer, ${n}: ${at}`)
      for (const m of p.prompt.matchAll(/(\d+) miles per hour/g)) if (Number(m[1]) > 80) errs.push(`too fast: ${at}`)
      for (const text of [p.prompt, ...g.steps(p).map((s) => s.text), ...slips.map((s) => s.note)]) {
        if (/\b(he|she|him|her|his|hers|himself|herself)\b/i.test(text) || /!|—|\b(simply|obviously|of course|easy|easily|just)\b(?! \d)/i.test(text) || /\ba \$?(8|11|18|8\d|8\d\d|8,\d+|11,\d+|18,\d+)\b/.test(text) || /(?<![\d/.,\u00a0−] ?)(?<!\d[.,])\b1 (?!is|means|has|was|of|and|to|on|−|\+|×|÷|=|in|at|for|the)[a-z]{2,}s\b/.test(text)) errs.push(`its words: "${text}" in ${at}`)
        if (/NaN|undefined|Infinity/.test(text)) errs.push(`"${text}" in ${at}`)
      }
      asked++
      if (new Set(slips.filter((s) => !feq(s.value, v)).map((s) => `${s.value.p}/${s.value.q}`)).size >= 2) two++
    })
    expect([...new Set(errs)].slice(0, 12)).toEqual([])
    for (const [line, keys] of used) expect([...keys], line).toHaveLength(1)
    expect(used.size).toBe(STORIES[id].lines)
    expect(two / asked).toBeGreaterThan(0.85)
  })
})

// How wide KaTeX draws the widest part it can't break, in ems (as in katex.test.ts).
interface Node { classes?: string[]; children?: Node[]; style?: Record<string, string>; text?: string; width?: number; italic?: number }
const SIZES = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.44, 1.728, 2.074, 2.488]
const ems = (s?: string) => (s?.endsWith('em') ? Number(s.slice(0, -2)) : 0)
function wide(n: Node): number {
  const c = n.classes ?? [], kids = n.children ?? []
  if (n.text !== undefined && n.width !== undefined && n.text !== '') return n.width + (n.italic ?? 0)
  const size = c.map((x) => /^size(\d+)$/.exec(x)?.[1]).find(Boolean), from = c.map((x) => /^reset-size(\d+)$/.exec(x)?.[1]).find(Boolean)
  const k = size && from ? SIZES[Number(size) - 1] / SIZES[Number(from) - 1] : 1
  const inner = c.includes('vlist') || c.includes('vlist-t') ? Math.max(0, ...kids.map(wide)) : kids.reduce((s, x) => s + wide(x), 0)
  return (inner + (c.includes('mspace') || kids.length === 0 ? ems(n.style?.marginRight) : 0) + ems(n.style?.paddingLeft)) * k
}
const find = (n: Node, name: string): Node[] => [...(n.classes?.includes(name) ? [n] : []), ...(n.children ?? []).flatMap((x) => find(x, name))]
const widest = (tex: string): number => {
  const t = (katex as unknown as { __renderToHTMLTree: (t: string, o: object) => Node }).__renderToHTMLTree(tex, { throwOnError: true, strict: 'error', trust: (c: { command: string }) => c.command === '\\htmlClass' })
  return Math.max(0, ...find(t, 'katex-base').map(wide))
}
