// The toy computer in "What a CPU does": two registers, eight instructions, and
// one step at a time. Small on purpose, and made up for this app.
//
//   SET A 5       put a number in a register
//   ADD A B       add a register or a number to the first one
//   SUB A 1       take it away
//   COPY A B      put B's value in A
//   SHOW A        show a register's value
//   JUMP 2        go to line 2
//   JUMPIF A 2    go to line 2 if A isn't 0
//   STOP

export type Reg = 'A' | 'B'
export interface Ran { shown: number[]; steps: number; regs: Record<Reg, number>; /** It ran past the limit without stopping. */ endless: boolean }
const LIMIT = 500
export function runCpu(lines: readonly string[]): Ran {
  const regs: Record<Reg, number> = { A: 0, B: 0 }, shown: number[] = []
  const value = (x: string): number => (x === 'A' || x === 'B' ? regs[x] : Number(x))
  let at = 0, steps = 0
  while (at < lines.length && steps < LIMIT) {
    const [op, x, y] = lines[at].split(' ') as [string, Reg, string]
    steps++; at++
    if (op === 'SET' || op === 'COPY') regs[x] = value(y)
    else if (op === 'ADD') regs[x] += value(y)
    else if (op === 'SUB') regs[x] -= value(y)
    else if (op === 'SHOW') shown.push(regs[x])
    else if (op === 'JUMP') at = Number(x) - 1
    else if (op === 'JUMPIF') { if (regs[x] !== 0) at = Number(y) - 1 }
    else if (op === 'STOP') return { shown, steps, regs, endless: false }
    else throw new Error(`no such instruction: ${lines[at - 1]}`)
  }
  return { shown, steps, regs, endless: at < lines.length }
}
/** As they're shown, with their numbers. */
export const listing = (lines: readonly string[]): string[] => lines.map((l, i) => `${i + 1}  ${l}`)
