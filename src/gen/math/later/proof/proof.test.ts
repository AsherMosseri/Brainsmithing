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
import { CHECK_HAND, folded as foldedUp } from '../../check/handmade.ts'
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

/** Where a square lands when the first of a list stands on the table, by the way it faces. */
const FACES: Readonly<Record<string, string>> = { '0,0,1': 'table', '0,0,-1': 'top', '1,0,0': 'right', '-1,0,0': 'left', '0,1,0': 'front', '0,-1,0': 'back' }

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

  it('folds a pattern the way its working says', () => {
    const g = HAND.find((x) => x.id === 'ma.s17.11')!, cells = (s: string) => [...s.matchAll(/row (\d), column (\d)/gi)].map((m): [number, number] => [Number(m[2]) - 1, Number(m[1]) - 1]), seen = new Set<string>()
    for (const tier of [1, 3] as Tier[]) for (let seed = 0; seed < 700; seed++) {
      const p = make(g, seed, tier), it = String(p.params.it), says = g.steps(p).map((x) => x.text).join(' '), base = /Put (row \d, column \d) on the table/.exec(says)
      if (seen.has(it) || !base) continue
      seen.add(it)
      const words = wordsOf(p), all = cells(words.split('Marked edges')[0].split('Dashed places')[0]), [b] = cells(base[1]), same = (q: readonly number[]) => (x: readonly number[]) => x[0] === q[0] && x[1] === q[1]
      const sq = [b, ...all.filter((q) => !same(b)(q))], tiles = foldedUp(sq), lands = (q: readonly number[]) => FACES[tiles[sq.findIndex(same(q))].out.join()]
      expect(tiles, it).toHaveLength(all.length)
      if (it.startsWith('sixth')) { const open = /every side but the (\w+)/.exec(says)![1]; expect([...new Set(sq.map(lands)), open].sort(), it).toEqual(Object.values(FACES).sort()); continue }
      // "Row 1, column 1 wraps around to the left": the first side named after a square is where it lands, or the next one's when two share it.
      const bits = says.slice(base.index + base[0].length).split(/(?=row \d, column \d)/i).slice(1)
      expect(bits.length, it).toBeGreaterThan(0)
      for (const [i, x] of bits.entries()) { const side = /\b(back|right|front|left|top)\b/.exec(bits.slice(i).join(''))![1]; expect(lands(cells(x)[0]), `${it}: ${x}`).toBe(side) }
      const joined = /(?:where|corner where) the (\w+) meets the (\w+)\./.exec(says)
      if (it.startsWith('edge')) {
        // The two edges are one once it's folded, so it's where those two squares meet.
        const edges = [...words.matchAll(/(\w) is the \w+ edge at (row \d, column \d)/g)], at = (mark: string) => lands(cells(edges.find((m) => m[1] === mark)![2])[0])
        expect([at('x'), at(String(valueOf(p)!.p))].sort(), it).toEqual([joined![1], joined![2]].sort())
      }
    }
    expect([...seen].filter((x) => x.startsWith('edge'))).toHaveLength(9); expect([...seen].filter((x) => x.startsWith('sixth'))).toHaveLength(8); expect([...seen].filter((x) => x.startsWith('close'))).toHaveLength(6)
  })

  it('opens a lesson with a problem that needs its idea, and has several that do', () => {
    for (const g of ALL) {
      const first = new Map<string, boolean>()
      for (let seed = 0; seed < 600; seed++) { const p = make(g, seed, 1); if (g.kindOf!(p) === g.kinds![0][0]) first.set(String(p.params.it), g.leads!(p)) }
      expect([...first.values()].filter(Boolean).length, g.id).toBeGreaterThanOrEqual(5)
    }
    const lead = (id: string) => { const g = HAND.find((x) => x.id === id)!; return new Map(Array.from({ length: 600 }, (_, seed) => make(g, seed, 1)).map((p) => [String(p.params.it), g.leads!(p)])) }
    expect(lead('ma.s17.01').get('angle-name')).toBe(false); expect(lead('ma.s18.14').get('halve-why4')).toBe(false); expect(lead('ma.s17.15').get('cut-cylinder-level')).toBe(false)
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

  it('never has one line number, the last line or the next one down for an answer in more than about a third of a kind’s items', () => {
    const kinds = new Map<string, Map<string, [n: number, lines: number, out: number]>>()
    for (const g of ALL) for (const tier of TIERS) for (let seed = 0; seed < 400; seed++) {
      const p = make(g, seed, tier), a = p.answer, lines = p.prompt.split(/ (?=\(\d\) )/).length - 1
      if (a.kind !== 'num' || !lines) continue
      const kind = `${g.id} ${g.kindOf!(p)}`
      kinds.set(kind, (kinds.get(kind) ?? new Map()).set(String(p.params.it), [Number(valueOf(p)!.p), lines, Number(/Without line (\d)/.exec(p.prompt)?.[1] ?? NaN)]))
    }
    if (!ONLY) expect(kinds.size).toBe(5)
    const errs: string[] = []
    for (const [kind, items] of kinds) {
      const all = [...items.values()], most = (what: string, xs: readonly (number | boolean)[]) => { const n = Math.max(...[...new Set(xs)].filter((x) => x !== false).map((x) => xs.filter((y) => y === x).length), 0); if (n / all.length > 0.38) errs.push(`${kind}: ${what} is the answer to ${n} of ${all.length}`) }
      most('one line', all.map(([n]) => n)); most('the last line', all.map(([n, l]) => n === l)); most('the next line', all.map(([n, , out]) => n === out + 1))
    }
    expect(errs).toEqual([])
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
