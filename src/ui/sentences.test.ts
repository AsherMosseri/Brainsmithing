import { expect, it } from 'vitest'
import { mathById } from '../gen/math/index.ts'
import { loadStories } from '../gen/math/story.ts'
import { sentences } from './format.ts'

it('sets an explanation one sentence to a line, and leaves the math whole', () => {
  expect(sentences('Slope is 2. In `y = 2x. Then` stop. Is it 3.5? Yes.')).toEqual(['Slope is 2.', 'In `y = 2x. Then` stop.', 'Is it 3.5?', 'Yes.'])
})

it('splits every math idea into lines short enough to read at a glance', async () => {
  await loadStories()
  for (const g of mathById.values()) {
    const lines = sentences(g.idea)
    expect(lines.join(' '), g.id).toBe(g.idea)
    for (const l of lines) {
      expect((l.split('`').length - 1) % 2, `${g.id}: ${l}`).toBe(0)
      expect(l.split(/\s+/).length, `${g.id}: ${l}`).toBeLessThanOrEqual(36)
    }
  }
})
