// The hand-written geometry: every answer against a second way of working it
// out, how many items there are, the kinds, the lessons' words, the pictures'
// room, and what fits on a small phone.

import { describe, expect, it } from 'vitest'
import { picture } from '../../../../diagram/draw.ts'
import { askedAs, wordsOf } from '../../../../diagram/say.ts'
import { textWidth, WIDTH } from '../../../../diagram/sketch.ts'
import { rng } from '../../../../engine/rng.ts'
import { feq } from '../../../frac.ts'
import { sameAnswer } from '../../alg/judge.ts'
import { valueOf } from '../../build.ts'
import { CHECK_HAND } from '../../check/handmade.ts'
import { HAND } from '../../hand.ts'
import { loadStories, NUMBERED, storyParts } from '../../story.ts'
import type { MathGenerator, Problem, Tier } from '../../types.ts'
import { verify, verifyPicture } from '../../verify.ts'

await loadStories()

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const TIERS: Tier[] = [1, 2, 3], ONLY = env.HAND?.split(','), SEEDS = Number(env.SEEDS ?? 400)
const ALL = HAND.filter((g) => !ONLY || ONLY.some((x) => g.id.includes(x)))
const make = (g: MathGenerator, seed: number, tier: Tier): Problem => g.gen(rng(`${g.id}@${g.v}:${tier}:${seed}`), tier)
const keyed = (_: string, v: unknown) => (typeof v === 'bigint' ? `${v}` : v)

describe('geometry written by hand', () => {
  for (const g of ALL) it(`${g.id}: ${SEEDS} seeds a tier match an independent answer`, { timeout: 110_000 }, () => {
    const errs: string[] = [], met = new Set<string>(), items = new Set<string>()
    let named = 0, all = 0
    for (const tier of TIERS) {
      const seen = new Set<string>(), asks = new Map<string, Set<string>>(), here = new Set<string>()
      for (let seed = 0; seed < SEEDS && errs.length < 12; seed++) {
        const p = make(g, seed, tier), same = JSON.stringify([p.prompt, p.answer, p.params, p.diagram], keyed), kind = g.kindOf!(p)
        asks.set(kind, (asks.get(kind) ?? new Set()).add(askedAs(p)))
        here.add(String(p.params.it))
        if (seen.has(same)) continue
        seen.add(same)
        errs.push(...verify(g, p, CHECK_HAND[g.id]))
        if (p.diagram || p.answer.kind === 'choice') errs.push(...verifyPicture(p))
        if (tier === 2 && ['yesno', 'spot', 'choice'].includes(p.answer.kind)) errs.push(`${g.id}: a guess at tier 2`)
        const v = valueOf(p), a = p.answer
        if (v || a.kind === 'math') {
          all++
          const notes = a.kind === 'math' ? (g.mistakes?.(p) ?? []).filter((x) => !sameAnswer(a, a.text, x.text)) : (g.slips?.(p) ?? []).filter((x) => !feq(x.value, v!))
          if (notes.length) named++
          for (const x of notes) if (!/^[A-Z0-9√`].*[.0-9]$/.test(x.note)) errs.push(`${g.id}: note "${x.note}"`)
        }
        if (JSON.stringify(g.steps({ ...p, params: JSON.parse(JSON.stringify(p.params)) as Problem['params'] }), keyed) !== JSON.stringify(g.steps(p), keyed)) errs.push(`${g.id}: steps change in storage`)
      }
      const fresh = [...asks.keys()].filter((k) => !met.has(k)).sort()
      fresh.forEach((k) => met.add(k))
      here.forEach((k) => items.add(k))
      if (SEEDS >= 400 && errs.length < 12) {
        if (here.size < 12) errs.push(`${g.id} T${tier}: ${here.size} items`)
        if (fresh.join() !== [...g.kinds![tier - 1]].sort().join()) errs.push(`${g.id} T${tier} has kinds ${fresh.join()}, not ${g.kinds![tier - 1].join()}`)
        for (const [k, x] of asks) if (x.size < 6) errs.push(`${g.id} T${tier} ${k}: ${x.size} problems`)
        if (new Set([...asks.values()].flatMap((x) => [...x])).size < 20) errs.push(`${g.id} T${tier}: too few problems`)
      }
    }
    if (SEEDS >= 400 && items.size < 40) errs.push(`${g.id}: ${items.size} items`)
    if (all && named / all < 0.3) errs.push(`${g.id}: mistakes named for ${named} of ${all}`)
    if (env.COUNT) console.log(g.id, items.size)
    expect(errs).toEqual([])
  })

  it('says what each skill is for and how it works, in short sentences', () => {
    for (const g of ALL) {
      for (const text of [g.when, g.idea]) { expect(text, g.id).not.toMatch(/!|—|\b(simply|obviously|of course|brackets?|easy|easily|he|his|him)\b/i); expect(text, g.id).toMatch(/^[A-Z].*[.?]$/) }
      const words = g.idea.split(/\s+/).length
      expect(words, g.id).toBeLessThanOrEqual(62)
      expect(words, g.id).toBeGreaterThan(15)
      expect(g.when.split(/\s+/).length, g.id).toBeLessThanOrEqual(20)
      for (const s of g.idea.split(/(?<=[.?]) /)) expect(s.split(/\s+/).length, `${g.id}: ${s}`).toBeLessThanOrEqual(20)
    }
  })

  it('starts no sentence with a digit, asks one question, and uses plain words', () => {
    const errs = new Set<string>()
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 200; seed++) {
      const p = make(g, seed, tier), s = storyParts(p), a = p.answer
      if (s && /(^|[.?] )\d/.test(s.story.split(NUMBERED).map((x) => x.replace(/^\(\d\) /, '')).join(' ') + s.ask)) errs.add(`${p.params.it as unknown as string}: starts with a digit`)
      if ((p.prompt.match(/\?/g)?.length ?? 0) !== 1) errs.add(`${p.params.it as unknown as string}: not one question`)
      for (const t of [p.prompt, wordsOf(p), ...g.steps(p).map((x) => x.text), ...(a.kind === 'choice' ? a.options.flatMap((o) => [o.text, o.why]) : []), ...(g.slips?.(p) ?? []).map((x) => x.note), ...(g.mistakes?.(p) ?? []).map((x) => x.note)]) {
        if (/\b(he|she|him|her|his|hers)\b|!|—|\b(simply|obviously|of course|easy|easily)\b/i.test(t)) errs.add(`${g.id}: ${t}`)
        if (/\ba \$?(8|11|18|8\d)\b(?!-)/.test(t)) errs.add(`${g.id}: a or an: ${t}`)
        // A place's letter that its figure doesn't have means one wasn't changed with the rest.
      }
    }
    expect([...errs].slice(0, 30)).toEqual([])
  })

  it('names lines of a proof by the numbers on the page', () => {
    const errs = new Set<string>()
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 300; seed++) {
      const p = make(g, seed, tier), a = p.answer, id = String(p.params.it), lines = p.prompt.split(/ (?=\(\d\) )/).slice(1)
      if (!p.prompt.includes('Prove: ')) continue
      const says = [...g.steps(p).map((x) => x.text), ...(a.kind === 'choice' ? a.options.map((o) => o.why) : []), ...(g.slips?.(p) ?? []).map((x) => x.note), ...(g.mistakes?.(p) ?? []).map((x) => x.note)]
      for (const t of says) {
        for (const [, n] of t.matchAll(/\bline (\d)/gi)) if (Number(n) > lines.length) errs.add(`${id}: ${t}`)
        // What it says a line uses has to be that line's reason, where the reason shows.
        for (const [, n, rule] of t.matchAll(/\bLine (\d) uses (SSS|SAS|ASA|AAS|HL)/g)) if (!lines[Number(n) - 1]?.includes(`(${rule})`)) errs.add(`${id}: ${t}`)
      }
    }
    expect([...errs]).toEqual([])
  })

  it('fits the narrowest phone: a proof with its figure all but shows at once, no word is too wide, and every label is 14 px or more', { timeout: 60_000 }, () => {
    // 288 px across, 16 px letters on 21.6 px lines (field-notes.css), and 24 px in for a numbered line. Of 568 px, the bar with Check takes 64.
    const wide = (s: string, w: number): number => {
      let n = 1, x = 0
      for (const word of s.replaceAll('`', '').split(' ')) { const a = textWidth(word, 16); expect(a, word).toBeLessThanOrEqual(w); if (x > 0 && x + textWidth(' ', 16) + a > w) { n++; x = a } else x += (x > 0 ? textWidth(' ', 16) : 0) + a }
      return n
    }
    let most = 0
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 120; seed++) {
      const p = make(g, seed, tier), s = storyParts(p), at = `${g.id} ${String(p.params.it)}`, d = p.diagram ? picture(p.diagram) : null
      if (d) { expect(d.w, at).toBeLessThanOrEqual(WIDTH); for (const m of d.marks) if (m.t === 'text') expect(m.size * WIDTH / d.w, at).toBeGreaterThanOrEqual(14) }
      if (p.answer.kind === 'choice') for (const o of p.answer.options) if (!o.graph) wide(o.text, 234)
      if (!s) continue
      const [first, ...lines] = s.story.split(NUMBERED), rows = wide(first, 288) + lines.reduce((n, l) => n + wide(l, 264), 0) + wide(s.ask, 288)
      if (lines.length) most = Math.max(most, rows * 21.6 + (d ? d.h * WIDTH / d.w : 0))
    }
    expect(most).toBeGreaterThan(400); expect(most).toBeLessThanOrEqual(568 - 64 + 21.6)
  })

  it('doesn’t give the right choice away by its length or its place', () => {
    const errs: string[] = []
    for (const g of ALL) {
      const longest = new Map<string, boolean>(), places = [0, 0, 0, 0]
      for (const tier of [1, 3] as Tier[]) for (let seed = 0; seed < 300; seed++) {
        const p = make(g, seed, tier), a = p.answer
        if (a.kind !== 'choice' || a.options.some((o) => o.graph)) continue
        places[a.options.findIndex((o) => o.text === a.text)]++
        longest.set(String(p.params.it), a.options.every((o) => o.text === a.text || o.text.length < a.text.length - 3))
      }
      const share = [...longest.values()].filter(Boolean).length / longest.size
      if (env.COUNT) console.log(g.id, 'longest', share.toFixed(2), [...longest].filter(([, v]) => v).map(([k]) => k).join(' '))
      if (share > 0.34) errs.push(`${g.id}: the right one is the longest in ${(share * 100).toFixed(0)}%`)
      if (places.reduce((x, y) => x + y) > 350 && Math.min(...places) < Math.max(...places) * 0.6) errs.push(`${g.id}: places ${places.join()}`)
    }
    expect(errs).toEqual([])
  })
})
