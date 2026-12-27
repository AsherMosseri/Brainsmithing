import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// "Got it", "Close" and "Missed" side by side: on a small phone with its text
// twice the size, three equal columns are narrower than the words in them.
it('puts the three buttons of “Say it” on as many rows as their words need', () => {
  const css = readFileSync(new URL('../src/ui/sayit/sayit.css', import.meta.url), 'utf8'), rule = (name: string) => css.slice(css.indexOf(`${name} {`), css.indexOf('}', css.indexOf(`${name} {`)))
  expect(rule('.sy-rate')).toMatch(/display: flex; flex-wrap: wrap/); expect(rule('.sy-rate .secondary')).toMatch(/flex: 1 1 [\d.]+em/)
  expect(css).not.toMatch(/\.sy-rate[^}]*(?:minmax\(0|min-width: 0|nowrap)/)
})
