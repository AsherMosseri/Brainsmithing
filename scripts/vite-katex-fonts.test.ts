import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { KATEX_FONTS, trimFonts } from './vite-katex-fonts.ts'

it('keeps only the fonts the app’s math uses, as woff2, and leaves every other rule alone', () => {
  const css = readFileSync('node_modules/katex/dist/katex.min.css', 'utf8'), out = trimFonts(css)
  expect([...out.matchAll(/url\(fonts\/KaTeX_([\w-]+)\.(\w+)\)/g)].map((m) => `${m[1]}.${m[2]}`)).toEqual(KATEX_FONTS.map((f) => `${f}.woff2`))
  const rules = (s: string) => s.replace(/@font-face\s*\{[^}]*\}/g, '')
  expect(rules(out)).toBe(rules(css))
})
