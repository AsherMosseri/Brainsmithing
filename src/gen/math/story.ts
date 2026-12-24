// Story skills: a situation in words, with numbers filled in by code. The
// frames (stories/) are a chunk of their own, loaded when a session opens, so
// they don't weigh on starting the app. Everything else about a story skill is
// in the registry like any other's.

import type { Rng } from '../../engine/rng.ts'
import { norm } from '../dec.ts'
import { D, end, F, fraction, isWhole, mixed, num, say, slip, until } from './build.ts'
import type { Frame, Told } from './stories/kit.ts'
import type { MathGenerator, Problem, Tier } from './types.ts'

/** Longest a story may be, question included. Other prompts keep to 110. */
export const STORY_MAX = 280

let frames: Readonly<Record<string, readonly Frame[]>> | null = null
let loading: Promise<void> | null = null
/** Fetches the frames once; a failed try can be made again. Needed before a story skill makes anything. */
export function loadStories(): Promise<void> {
  loading ??= import('./stories/index.ts').then((m) => { frames = m.FRAMES }, (e: unknown) => { loading = null; throw e })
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

export type StoryMeta = Pick<MathGenerator, 'id' | 'v' | 'when' | 'idea' | 'softTime'>
export const storySkill = (meta: StoryMeta): MathGenerator => ({
  ...meta,
  gen(r: Rng, tier: Tier): Problem {
    const f = r.pick(framesOf(meta.id).filter((x) => x.tiers.includes(tier)))
    const who = r.pick(NAMES), pal = r.pick(NAMES.filter((x) => x !== who))
    const x = f.extra && tier === 3 ? r.int(f.extra.lo, f.extra.hi) * f.extra.step : 0
    const v = { ...until(() => f.pick(r, tier)), x, who, pal } as unknown as Told
    const prompt = [f.story(v), ...(x && f.extra ? [f.extra.text(x, v)] : []), f.ask(v)].join(' ')
    const s = f.solve(v), params = { frame: f.key, ...v } as unknown as Problem['params'], value = F(s.value)
    if (s.frac && !isWhole(value)) return (s.frac === 'ratio' || value.p < value.q ? fraction : mixed)(meta.id, tier, params, prompt, value)
    const p = num(meta.id, tier, params, prompt, D(value))
    if (p.answer.kind === 'num' && s.money && norm(p.answer.value).s) p.answer.places = 2
    return p
  },
  steps(p) {
    const lines = frameIn(p).solve(told(p)).steps
    return lines.map((text, i) => (i === lines.length - 1 ? end(text, p) : say(text)))
  },
  slips: (p) => frameIn(p).solve(told(p)).slips.map(([value, note]) => slip(value, note)),
})

/** Marks a frame as asked, beside the prompts a session keeps: a story doesn't come back with other numbers. */
export const frameKey = (p: Pick<Problem, 'tech' | 'params'>): string | null => (typeof p.params.frame === 'string' ? `${p.tech}#${p.params.frame}` : null)

/** A story's prompt in two: what happens, and the question it ends with. Null for any other prompt. */
export function storyParts(p: Pick<Problem, 'params' | 'prompt'>): { story: string; ask: string } | null {
  if (typeof p.params.frame !== 'string') return null
  const cut = p.prompt.lastIndexOf('. ') + 1
  return cut > 0 ? { story: p.prompt.slice(0, cut), ask: p.prompt.slice(cut + 1) } : null
}
