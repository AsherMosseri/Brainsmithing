// The live math skills, for the browser tests' made-up histories.

import { readFileSync } from 'node:fs'

export const MATH = (JSON.parse(readFileSync(new URL('../src/gen/math/skills.gen.json', import.meta.url), 'utf8')) as { skills: string[] }).skills
  .map((line) => { const [id, title] = line.split('|'); return { id: `ma.s${id}`, title, strand: `s${id.split('.')[0]}` } })
