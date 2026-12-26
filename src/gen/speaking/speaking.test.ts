import { describe, expect, it } from 'vitest'
import { checkBank, spoken } from '../plain/check/checks.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_SPEAKING } from './check.ts'
import { SPEAKING } from './index.ts'

checkBank(SPEAKING, 'life.say.', CHECK_SPEAKING, { choose: 24 })

/** A few dozen of every question. */
const some: Problem[] = SPEAKING.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => SPEAKING.problem(s.id, k, i))))

describe('what’s said about an answer', () => {
  // Choices are shuffled on the screen, and few notes are ever shown together. So "the last one" and "same thing" point at nothing.
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:(?:one|two|three|four)s?|choices?|options?|answers?|replies|reply|lines?|sentences?)\b|\bthe (?:former|latter)\b|\b(?:above|below)\b/i, LEANS = /^(?:same\b|so (?:is|are|do|does|did)\b|ditto\b|also\b)|\b(?:is|are|that’s) (?:right|good|true|fair) too\b/i
  /** Lines and words that are part of the situation itself: a talk's last line, a first line learned by heart. */
  const OWN = new Set(['life.say.ends', 'life.say.nerves', 'life.say.questions', 'life.say.story', 'life.say.small-talk'])
  it('never leans on where a choice is', () => {
    const off = new Set<string>()
    for (const p of some) if (p.options.length && p.kind !== 'order') for (const t of [p.why, p.then ?? '', p.look ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(OWN.has(p.skill) ? t.replace(/\b(?:first|last) lines?\b/gi, '') : t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never needs another note to make sense', () => {
    const off = new Set<string>()
    for (const p of some) for (const o of p.options) if (LEANS.test(o.why ?? '')) off.add(`${p.skill}/${p.maker}: ${o.why}`)
    expect([...off]).toEqual([])
  })
  it('is never the same note under two choices', () => {
    for (const p of some) { const notes = p.options.flatMap((o) => (o.why ? [o.why] : [])); expect(new Set(notes).size, `${p.skill}/${p.maker}`).toBe(notes.length) }
  })
  it('never calls the right answer a slip', () => {
    for (const p of some) for (const [x] of p.slips) expect(x, `${p.skill}/${p.maker} ${p.seed}`).not.toBe(p.num ? p.num.value : p.words[0])
  })
})

describe('its voice', () => {
  // A friend who's good at this, not a poster.
  const PREACHY = /\bshouldn?’?t?\b(?! (?:I|we) )|\binappropriate\b|\bremember to\b|\b(?:it’s|is) important\b|\brespectful\b|\bappropriate\b|\bthe moral\b|\bproper language\b/i
  it('never preaches', () => {
    expect([...new Set(spoken(SPEAKING).filter(({ text }) => PREACHY.test(text)).map(({ where, text }) => `${where}: ${text}`))]).toEqual([])
  })
  it('has no swear word, not even with its letters hidden', () => {
    expect(spoken(SPEAKING).filter(({ text }) => /[a-z]\*+[a-z]*|\*{2,}|[#@$%&!]{3,}/i.test(text.replace(/!{2,}/g, ''))).map(({ text }) => text)).toEqual([])
  })
  it('has nothing about danger, illness of the mind, romance or bodies, which aren’t a quiz', () => {
    expect(spoken(SPEAKING).filter(({ text }) => /\b(?:suicid\w*|self-harm|abus\w+|threat\w*|weapon\w*|depress\w+|disorder\w*|diagnos\w+|boyfriend|girlfriend|crush|dating|weight loss|diet\w*)\b/i.test(text)).map(({ where, text }) => `${where}: ${text}`)).toEqual([])
  })
})

describe('a talk’s numbers', () => {
  const of = (skill: string, maker: string) => some.filter((p) => p.skill === skill && p.maker === maker)
  it('are ones a person could have: a pace someone talks at, and time for each slide', () => {
    for (const p of of('life.say.pace', 'your-pace')) { expect(p.num!.value).toBeGreaterThanOrEqual(110); expect(p.num!.value).toBeLessThanOrEqual(190) }
    for (const p of of('life.say.slides', 'each')) { expect(p.num!.value).toBeGreaterThanOrEqual(30); expect(p.num!.value).toBeLessThanOrEqual(90) }
  })
  it('are always whole', () => { for (const p of some) if (p.num) expect(Number.isInteger(p.num.value), `${p.skill}/${p.maker}`).toBe(true) })
})
