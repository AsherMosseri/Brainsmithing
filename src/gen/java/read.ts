// Java text in, a program ready to run out. JavaError when Java wouldn't compile it.

import type { Class } from './ast.ts'
import { flow } from './flow.ts'
import { JavaError } from './lex.ts'
import { parse } from './parse.ts'
import { ROBOT } from './robot.ts'
import { typed, type Typed } from './typed.ts'

let robot: readonly Class[] | null = null
function theRobot(): readonly Class[] {
  return robot ??= typed(parse(ROBOT.join('\n'), true)).order
}

export function read(src: string, withRobot = false): Typed {
  const prog = parse(src), lib = withRobot ? theRobot() : []
  for (const c of prog.classes) if (lib.some((x) => x.name === c.name)) throw new JavaError(c.p, `This page’s robot already has a class named ${c.name}. Pick another name.`, 'beyond')
  const t = typed(prog, lib)
  flow(prog.classes)
  return t
}
