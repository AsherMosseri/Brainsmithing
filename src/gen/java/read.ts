// Java text in, a program ready to run out. JavaError when Java wouldn't compile it.

import type { Class } from './ast.ts'
import { flow } from './flow.ts'
import { JavaError } from './lex.ts'
import { EXCEPTIONS, HOLDS, LIB, WIDE, WIDE_HOLDS } from './lib.ts'
import { parse } from './parse.ts'
import { ROBOT } from './robot.ts'
import { typed, type Typed } from './typed.ts'

let robot: readonly Class[] | null = null
function theRobot(): readonly Class[] {
  return robot ??= typed(parse(ROBOT.join('\n'), true)).order
}

/** `wide`: a whole program, which may use more of Java than a lesson's answer (lib.ts). `sees`: a class that may use what's private. */
export function read(src: string, withRobot = false, wide = false, sees?: string): Typed {
  const prog = parse(src, false, wide), lib = withRobot ? theRobot() : []
  for (const c of prog.classes) if (lib.some((x) => x.name === c.name)) throw new JavaError(c.p, `This page’s robot already has a class named ${c.name}. Pick another name.`, 'beyond')
  for (const c of prog.classes) if (c.name in (wide ? WIDE : LIB) || c.name in EXCEPTIONS || c.name in (wide ? WIDE_HOLDS : HOLDS) || c.name === 'System') throw new JavaError(c.p, `Java already has a class named ${c.name}. This page’s reader mixes the two up, so pick another name.`, 'beyond')
  const t = typed(prog, lib, wide, sees)
  flow(prog.classes)
  return t
}
