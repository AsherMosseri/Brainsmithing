import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { makeSpelling } from '../gen/spelling/spelling.ts'
import '../gen/spelling/load-now.ts'
import { HearWord } from './Hear.tsx'
import type { Hearing } from './hearing.ts'

const shown = (h: Partial<Hearing>) => renderToStaticMarkup(<HearWord answer={makeSpelling('sp.rhythm').answer} h={{ can: false, off: false, hear: () => undefined, setOff: () => undefined, ...h }} />)

it('a spelling word can be heard, or worked out from its first letter, and is never spelled out', () => {
  expect(shown({ can: true })).toMatch(/Hear the word<\/button>.*I can’t listen now/)
  expect(shown({})).toContain('It starts with “r” and has 6 letters.')
  expect(shown({})).not.toContain('button')
  expect(shown({ off: true })).toContain('Listen after all')
  for (const h of [{ can: true }, {}, { off: true }]) expect(shown(h)).not.toContain('rhythm')
})
