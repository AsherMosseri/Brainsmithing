// What only whole programs may use (src/gen/java/lib.ts, ALSO): programs from
// wide.txt that go into its corners, and every program of the Small programs page
// with each of its checks.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Prog } from './truth.ts'

const EVERY = 'import java.util.*; import java.util.function.*;'
/** One program after another, with --- between them. A line alone is what's inside a method. */
export const wide = (): Prog[] => readFileSync(join(import.meta.dirname, 'wide.txt'), 'utf8').trimEnd().split('\n---\n').map((s, i) => ({ src: /class Main /.test(s) ? s : `${EVERY}\nclass Main { static void case0() {\n${s.replace(/; (?=[A-Zifwdt])/g, ';\n')}\n} }`, robot: false, cases: 1, whole: true, from: `wide ${i}` }))
