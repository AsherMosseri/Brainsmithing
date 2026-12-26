// Story skills: a situation in words, with numbers filled in by code. The
// frames (stories/) are a chunk of their own, loaded when a session opens, so
// they don't weigh on starting the app. Everything else about a story skill is
// in the registry like any other's.

import type { Rng } from '../../engine/rng.ts'
import { norm } from '../dec.ts'
import { algebra, D, end, F, fraction, isWhole, mistake, mixed, num, say, slip, until } from './build.ts'
import { bringChance, bringFigures, bringNets, bringPlots, bringSolids, bringTurns } from '../../diagram/late.ts'
import { bringMakers } from './late.ts'
import type { Frame, Told } from './stories/kit.ts'
import type { MathGenerator, Problem, Tier } from './types.ts'

/** Longest a story may be, question included. Other prompts keep to 110. */
export const STORY_MAX = 280
/** The same for one with numbered lines in it: claims to judge, or the lines of a proof. */
export const LINES_MAX = 380
/** Where a numbered line starts: "(1) " and so on. Each gets a line of its own on the page. */
export const NUMBERED = / (?=\(\d\) [A-Z√`(“])/

let frames: Readonly<Record<string, readonly Frame[]>> | null = null
let loading: Promise<void> | null = null
/** Fetches the frames, and the makers of every later skill with their pictures, once; a failed try can be made again. Needed before any of those skills makes anything. */
export function loadStories(): Promise<void> {
  loading ??= Promise.all([import('./stories/index.ts'), import('./later/index.ts'), import('./later/geo/index.ts'), import('./later/chance/index.ts'),
    import('./later/poly/index.ts'), import('./later/fun/index.ts'), import('./later/seq/index.ts'), import('./later/trig/index.ts'), import('./later/disc/index.ts'), import('./later/calc/index.ts'), import('./later/proof/index.ts')])
    .then(([s, m, g, c, p, f, q, t, d, i, h]) => {
      frames = s.FRAMES
      bringFigures(g.FIGURES); bringChance(c.CHANCE_PICTURES); bringPlots(p.PLOTS); bringTurns(t.TURNS); bringNets(d.NET_PICTURES); bringSolids(h.SOLIDS)
      bringMakers({ ...m.MAKERS, ...g.GEO_MAKERS, ...c.CHANCE_MAKERS, ...p.POLY_MAKERS, ...f.FUN_MAKERS, ...q.SEQ_MAKERS, ...t.TRIG_MORE, ...d.DISC_MAKERS, ...i.CALC_MAKERS, ...h.HAND_MAKERS })
    }, (e: unknown) => { loading = null; throw e })
  return loading
}
export function framesOf(id: string): readonly Frame[] {
  if (!frames) throw new Error('the stories aren’t loaded yet')
  return frames[id]
}

/** Two of these a story at most. Nobody is he or she. */
const NAMES = ['Amara', 'Bao', 'Carmen', 'Dev', 'Elif', 'Farah', 'Gabe', 'Hana', 'Imani', 'Jonah', 'Kofi', 'Lena', 'Mateo', 'Nadia', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Tara', 'Uma', 'Viktor', 'Wen', 'Yuki', 'Zane']

const frameIn = (p: Problem): Frame => {
  const f = framesOf(p.tech).find((x) => x.key === p.params.frame)
  if (!f) throw new Error(`${p.tech} has no frame ${String(p.params.frame)}`)
  return f
}
const told = (p: Problem) => p.params as unknown as Told

export type StoryMeta = Pick<MathGenerator, 'id' | 'v' | 'when' | 'idea' | 'softTime' | 'kinds'>
export const storySkill = (meta: StoryMeta): MathGenerator => ({
  ...meta,
  ...(meta.kinds ? { kindOf: (p: Problem) => frameIn(p).kind ?? '' } : {}),
  gen(r: Rng, tier: Tier): Problem {
    const f = r.pick(framesOf(meta.id).filter((x) => x.tiers.includes(tier)))
    const who = r.pick(NAMES), pal = r.pick(NAMES.filter((x) => x !== who))
    const x = f.extra && tier === 3 ? r.int(f.extra.lo, f.extra.hi) * f.extra.step : 0
    // The number that isn't needed is kept as x, or as `more` in a frame that has an x of its own.
    const got = until(() => f.pick(r, tier)), v = { ...got, ...('x' in got ? { more: x } : { x }), who, pal } as unknown as Told
    // It belongs with the story, before a line on what to work with ("Use a calculator.").
    const told = f.story(v), use = told.search(/ Use (?:sin|a calculator|3\.14)/), cut = use < 0 ? told.length : use
    const prompt = [told.slice(0, cut), ...(x && f.extra ? [f.extra.text(x, v)] : []), ...(use < 0 ? [] : [told.slice(use + 1)]), f.ask(v)].join(' ')
    const s = f.solve(v), params = { frame: f.key, ...v } as unknown as Problem['params'], value = F(s.value)
    if (s.algebra) return algebra(meta.id, tier, params, prompt, s.algebra.text, s.algebra.form, s.algebra.letters)
    if (s.frac && !isWhole(value)) return (s.frac === 'ratio' || value.p < value.q ? fraction : mixed)(meta.id, tier, params, prompt, value)
    const p = num(meta.id, tier, params, prompt, D(value))
    if (p.answer.kind === 'num' && s.money && norm(p.answer.value).s) p.answer.places = 2
    if (p.answer.kind === 'num' && s.raw) p.answer.raw = s.raw
    return p
  },
  steps(p) {
    const f = frameIn(p), v = told(p), spare = f.extra?.spare, x = 'more' in v ? v.more : v.x, lines = [...f.solve(v).steps]
    if (spare && x) lines[0] = `You don’t need ${spare.startsWith('the ') ? spare : `the ${x} ${spare}`}. ${lines[0]}`
    return lines.map((text, i) => (i === lines.length - 1 ? end(text, p) : say(text)))
  },
  slips: (p) => frameIn(p).solve(told(p)).slips.map(([value, note]) => slip(value, note)),
  mistakes: (p) => (frameIn(p).solve(told(p)).mistakes ?? []).map(([text, note]) => mistake(text, note)),
})

/** Marks a frame as asked, beside the prompts a session keeps: a story doesn't come back with other numbers. */
export const frameKey = (p: Pick<Problem, 'tech' | 'params'>): string | null => (typeof p.params.frame === 'string' ? `${p.tech}#${p.params.frame}` : null)

/** A story's prompt in two: what happens, and the question it ends with, with any algebra still marked. So is one that's made by code and marked as told. Null for any other prompt. */
export function storyParts(p: Pick<Problem, 'params' | 'prompt' | 'math'>): { story: string; ask: string } | null {
  if (typeof p.params.frame !== 'string' && !p.params.told) return null
  const text = p.math ?? p.prompt, cut = Math.max(text.lastIndexOf('. ') + 1, text.lastIndexOf('.” ') + 2)
  return cut > 1 ? { story: text.slice(0, cut), ask: text.slice(cut + 1) } : null
}
