import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { keepPlace, placeIn } from '../app/reading-place.ts'
import type { Passage } from '../gen/reading/kit.ts'
import '../gen/reading/load-now.ts'
import { allPassages, numbered } from '../gen/reading/reading.ts'
import { inkOf } from './ink.ts'
import { PassageText } from './Passage.tsx'

const every = allPassages().flatMap((p) => p.questions.map((x, q) => ({ p, x, at: `${p.id}#${q}` })))

describe('a passage on the screen', () => {
  it('marks the word asked about, and then the line that shows the answer, and changes no words', () => {
    for (const { p, x, at } of every) {
      const plain = p.parts.map((y) => (y.kind === 'text' ? y.text : ''))
      const before = inkOf(p, { word: x.word, near: x.evidence }), after = inkOf(p, { word: x.word, near: x.evidence, line: x.evidence })
      for (const ink of [before, after]) expect(ink.map((y) => y.map((z) => z.text).join('')), at).toEqual(plain)
      expect(before.flat().filter((y) => y.as === 'word').map((y) => y.text.toLowerCase()), at).toEqual(x.word ? [x.word.toLowerCase()] : [])
      expect(before.flat().some((y) => y.as === 'line'), at).toBe(false)
      expect(after.flat().filter((y) => y.as).map((y) => y.text), at).toEqual([x.evidence])
      // Stars stay in pairs, so italics never run past a mark.
      for (const y of [...before, ...after].flat()) expect((y.text.match(/\*/g) ?? []).length % 2, `${at}: ${y.text}`).toBe(0)
    }
  })
  it('marks a whole word, where the question means it', () => {
    const p = { parts: [{ kind: 'text', n: 1, text: 'Contents first. She was content.' }, { kind: 'text', n: 2, text: 'And content again, near here.' }] } as unknown as Passage
    expect(inkOf(p, { word: 'content' })[0]).toEqual([{ text: 'Contents first. She was ' }, { text: 'content', as: 'word' }, { text: '.' }])
    expect(inkOf(p, { word: 'content', near: 'content again' })[1][1]).toEqual({ text: 'content', as: 'word' })
  })
  it('has its tables, and paragraph numbers only when they’re asked for', () => {
    for (const p of allPassages()) {
      const html = renderToStaticMarkup(<PassageText passage={p} numbers={false} />), n = p.parts.filter((x) => x.kind === 'text').length
      expect(html).not.toContain('para-n')
      expect(html, p.id).not.toMatch(/[*|]/)
      expect(html.match(/<table/g)?.length ?? 0).toBe(p.parts.filter((x) => x.kind === 'table').length)
      expect(renderToStaticMarkup(<PassageText passage={p} numbers />).match(/class="para-n"/g)).toHaveLength(n)
    }
  })
  it('numbers the paragraph a question names, and there is one', () => {
    for (const { p, x, at } of every) {
      if (!numbered(x, true)) continue
      const n = p.parts.filter((y) => y.kind === 'text').length, said = [x.ask, x.right, x.why, ...x.wrong.flatMap((w) => [w.text, w.why])].join(' ')
      for (const m of said.matchAll(/paragraphs? (\d+)/gi)) expect(Number(m[1]), at).toBeLessThanOrEqual(n)
    }
  })
})

describe('the bookmark', () => {
  it('keeps the paragraph for the passages opened lately, and survives a full or broken storage', () => {
    const m = new Map<string, string>(), st = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v) } }
    expect(placeIn(st, 'a')).toBe(1)
    keepPlace(st, 'a', 4); keepPlace(st, 'b', 7); keepPlace(st, 'a', 5)
    expect([placeIn(st, 'a'), placeIn(st, 'b')]).toEqual([5, 7])
    for (const x of 'cdefgh') keepPlace(st, x, 2)
    expect(placeIn(st, 'a')).toBe(1)
    m.set('reading-place', '{nonsense')
    expect(placeIn(st, 'h')).toBe(1)
    keepPlace(st, 'h', 3)
    expect(placeIn(st, 'h')).toBe(3)
    const full = { getItem: () => null, setItem: () => { throw new Error('full') } }
    expect(() => keepPlace(full, 'h', 3)).not.toThrow()
    expect(placeIn(null, 'h')).toBe(1)
  })
})
