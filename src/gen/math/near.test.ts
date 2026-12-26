// Estimates that are close enough, and questions with numbered lines in them.

import { describe, expect, it } from 'vitest'
import { check } from '../../subjects/items.ts'
import { nearly } from './build.ts'
import { NUMBERED, storyParts } from './story.ts'
import { verify } from './verify.ts'
import type { MathGenerator, Problem } from './types.ts'
import { whole } from './check/read.ts'

const ask = 'About how many days is a million seconds?'
const made = (steps: string[]): MathGenerator => ({ id: 'ma.s26.11', v: 1, when: '', idea: '', softTime: [1, 1, 1], gen: () => p, steps: () => steps.map((text) => ({ text })) }) as unknown as MathGenerator
const p: Problem = nearly('ma.s26.11', 1, {}, ask, 12)

describe('an estimate', () => {
  it('takes anything within 3 times either way, and nothing beyond', () => {
    for (const x of ['12', '4', '36', '10', '20']) expect(check(p, x), x).toBe(true)
    for (const x of ['3', '37', '0', '120', '-12', '']) expect(check(p, x), x).toBe(false)
  })
  it('has working that ends near enough, and a question that says it’s rough', () => {
    expect(verify(made(['A day is about 90,000 seconds.', 'So it’s about 11']), p, () => whole(12))).toEqual([])
    expect(verify(made(['So it’s about 50']), p, () => whole(12)).join()).toContain('isn’t close enough')
    expect(verify(made(['So it’s about 11']), p, () => whole(13)).join()).toContain('the prompt gives')
    expect(verify(made(['So it’s about 11']), { ...p, prompt: 'How many days is a million seconds?' }, () => whole(12)).join()).toContain('ask for an estimate')
  })
})

describe('a question with numbered lines', () => {
  const told = { params: { told: 1 }, prompt: 'Two people speak. (1) “We’re the same.” (2) “I’m not (1).” Which are knights? List every one.' } as unknown as Problem
  it('splits into its opening, a line for each number, and one question', () => {
    const { story, ask: q } = storyParts(told)!
    expect(story.split(NUMBERED)).toEqual(['Two people speak.', '(1) “We’re the same.”', '(2) “I’m not (1).”'])
    expect(q).toBe('Which are knights? List every one.')
    expect(`${story} ${q}`).toBe(told.prompt)
  })
})
