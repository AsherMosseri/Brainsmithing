// Turning an English skill's frames into questions. The frames are a file of
// their own (frames/), fetched when a session opens like math's stories, so
// nothing here works until loadEnglish() is done.

import { rng } from '../../engine/rng.ts'
import type { Choice, ChoiceAnswer, Problem, Tier } from '../mental/types.ts'
import type { Fault, Lesson, Made } from './frames/kit.ts'
import { englishSkill, englishVersion } from './map.ts'

type Frames = typeof import('./frames/index.ts')
let loaded: Frames | null = null
let loading: Promise<void> | null = null
/** Fetches the frames once; a failed try can be made again. */
export function loadEnglish(): Promise<void> {
  loading ??= import('./frames/index.ts').then((m) => { loaded = m }, (e: unknown) => { loading = null; throw e })
  return loading
}
function frames(id: string) {
  if (!loaded) throw new Error('the English frames aren’t loaded yet')
  const s = loaded.FRAMES.get(id)
  if (!s) throw new Error(`no frames for ${id}`)
  return s
}
export const englishLesson = (id: string): Lesson => frames(id).lesson

export interface EnglishProblem extends Omit<Problem, 'answer'> { answer: ChoiceAnswer }

/** How hard each tier is on the ability scale, before the learner's own estimate. */
export const ENGLISH_B = [-1.5, -0.5, 0.5] as const

/** The frames a tier draws on, as places in the skill's whole list. */
export function framesFor(id: string, tier: Tier): number[] {
  const s = frames(id), low = s.low?.length ?? 0, high = s.high?.length ?? 0
  if (s.all) return s.all.map((_, i) => i)
  return Array.from({ length: low + high }, (_, i) => i).filter((i) => (i < low ? tier < 3 : tier > 1))
}
const frameAt = (id: string, i: number): string => { const s = frames(id); return [...(s.all ?? []), ...(s.low ?? []), ...(s.high ?? [])][i] }

/** The question a frame makes, before its choices are mixed. */
export const madeFrom = (id: string, frame: number, tier: Tier, seed: number | string): Made => frames(id).make(frameAt(id, frame).split('|'), tier, rng(`${id}:${seed}`))

/** Rebuild a question from (skill, version, tier, seed): the same inputs always give the same one. */
export function makeEnglish(id: string, seed: number, tier: Tier): EnglishProblem {
  const r = rng(`${id}@${englishVersion(id)}:${tier}:${seed}`), frame = r.pick(framesFor(id, tier)), m = madeFrom(id, frame, tier, seed)
  const why = (f: Fault): Pick<Choice, 'why' | 'skill'> => {
    const [says, code] = loaded!.FAULTS[f], skill = code && `en.g.${code}`
    return { why: says, ...(skill && skill !== id && englishSkill.has(skill) ? { skill } : {}) }
  }
  const options: Choice[] = r.shuffle([{ text: m.key, why: m.why }, ...m.wrong.map((x): Choice => ({ text: x.text, fault: x.fault, ...why(x.fault), ...(x.why ? { why: x.why } : {}) }))])
  return {
    tech: id, tier, decoy: false, params: { sentence: frame, ask: m.ask }, prompt: m.text ? `${m.text} ${m.ask}` : m.ask, expr: '',
    answer: { kind: 'choice', text: m.key, options }, b: ENGLISH_B[tier - 1],
  }
}

/** Marks a frame as asked, beside the other prompts a session keeps: a sentence doesn't come back with other choices. */
export const sentenceKey = (p: Pick<Problem, 'tech' | 'params'>): string | null => (typeof p.params.sentence === 'number' ? `${p.tech}#${p.params.sentence}` : null)

/** A question in two: its sentence (none when the choices are whole sentences), and what it asks. Null for any other kind of problem. */
export function sentenceParts(p: Pick<Problem, 'params' | 'prompt'>): { text: string; ask: string } | null {
  if (typeof p.params.sentence !== 'number') return null
  const ask = String(p.params.ask)
  return { text: p.prompt.slice(0, -ask.length).trimEnd(), ask }
}
