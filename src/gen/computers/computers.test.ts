import { describe, expect, it } from 'vitest'
import { checkBank } from '../plain/check/checks.ts'
import { CHECK_COMPUTERS } from './check.ts'
import { runCpu } from './cpu.ts'
import { COMPUTERS } from './index.ts'

checkBank(COMPUTERS, 'cs.how.', CHECK_COMPUTERS, { choose: 8 })

describe('the toy computer', () => {
  it('does each instruction, and stops one that never would', () => {
    expect(runCpu(['SET A 3', 'SET B 0', 'ADD B A', 'SUB A 1', 'JUMPIF A 3', 'SHOW B', 'STOP'])).toEqual({ shown: [6], steps: 13, regs: { A: 0, B: 6 }, endless: false })
    expect(runCpu(['SET A 2', 'COPY B A', 'ADD B B', 'SHOW B'])).toMatchObject({ shown: [4], steps: 4, endless: false })
    expect(runCpu(['JUMP 3', 'SHOW A', 'STOP'])).toMatchObject({ shown: [], steps: 2 })
    expect(runCpu(['JUMP 1'])).toMatchObject({ endless: true })
    expect(() => runCpu(['MUL A 2'])).toThrow()
  })
})
