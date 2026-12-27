import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { mathById } from '../gen/math/index.ts'
import { loadStories } from '../gen/math/story.ts'
import { EARTH_SPACE } from '../gen/earth/index.ts'
import { ENGINEERING } from '../gen/engineering/index.ts'
import { HISTORY } from '../gen/history/index.ts'
import { ITALIAN } from '../gen/italian/index.ts'
import { LECTURA } from '../gen/lectura/index.ts'
import { OIDO } from '../gen/listening/es/index.ts'
import { ORECCHIO } from '../gen/listening/it/index.ts'
import { MAPS } from '../gen/maps/index.ts'
import { MONEY } from '../gen/money/index.ts'
import { PHYSICS } from '../gen/physics/index.ts'
import { EXAM } from '../gen/exam/index.ts'
import { SAT } from '../gen/sat/index.ts'
import { paragraphs, sentences } from './format.ts'
import { Paragraphs } from './Paragraphs.tsx'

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

it('keeps a paragraph to a few lines, with every sentence whole and in order', () => {
  expect(sentences('Read the U.S. Constitution. Ask Dr. Lee. “It fell.” Why? (See 2.) Then go.')).toEqual(['Read the U.S. Constitution.', 'Ask Dr. Lee.', '“It fell.”', 'Why?', '(See 2.)', 'Then go.'])
  for (const s of [MONEY, HISTORY, PHYSICS, ENGINEERING, SAT, EXAM, ITALIAN, LECTURA, MAPS, EARTH_SPACE, OIDO, ORECCHIO].flatMap((b): { id: string; idea: string }[] => b.units.flatMap((u): { id: string; idea: string }[] => [...u.skills]))) {
    const ps = paragraphs(s.idea)
    expect(ps.join(' '), s.id).toBe(s.idea.replaceAll('\n', ' '))
    for (const p of ps) expect(p.split(' ').length, `${s.id}: ${p}`).toBeLessThanOrEqual(36)
  }
})

describe('a list in a lesson', () => {
  const text = 'Three verbs. They’re odd ones.\n- `Ser` is to be. It’s for good.\n- `Ir` is to go.\nThat’s it. One. Two. Three.'
  it('keeps each of its lines whole, apart from the paragraphs around it', () => {
    expect(paragraphs(text)).toEqual(['Three verbs. They’re odd ones.', '- `Ser` is to be. It’s for good.', '- `Ir` is to go.', 'That’s it. One. Two.', 'Three.'])
  })
  it('is drawn as one list, without its marks', () => {
    expect(renderToStaticMarkup(createElement(Paragraphs, { text }))).toBe('<div class="explain-text lines paras"><p>Three verbs. They’re odd ones.</p><ul><li>`Ser` is to be. It’s for good.</li><li>`Ir` is to go.</li></ul><p>That’s it. One. Two.</p><p>Three.</p></div>')
  })
})
