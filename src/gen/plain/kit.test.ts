import { expect, it } from 'vitest'
import { bankOf } from './problem.ts'
import { skill } from './kit.ts'

it('keeps every line of a scene: a sentence, a row, code, a blank line of code, and a sentence that opens with a word in backticks', () => {
  const s = skill({ id: 'x.y', title: 'T', idea: 'I', hint: 'H', facts: '', example: '`Hola` is hello.', items: `
    @sure one own
    \`La mano\` ends in an o.
    A plain line.
    | a | b |
    \` x = 1
    \`
    \` y = 2
    ? Is it so?
    = true
    > It is.` })
  expect(s.example.scene).toEqual({ text: ['`Hola` is hello.'] })
  expect(bankOf([{ title: 'U', skills: [s] }]).problem('x.y', 'sure', 0).scene).toEqual({ text: ['`La mano` ends in an o.', 'A plain line.'], rows: [['a', 'b']], code: ['x = 1', '', 'y = 2'] })
})
