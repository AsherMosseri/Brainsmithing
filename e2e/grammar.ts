import { readFileSync } from 'node:fs'

/** The English skills in the app, from the lines the app loads them as (scripts/english-map.ts). */
export const ENGLISH = (JSON.parse(readFileSync(new URL('../src/gen/english/skills.gen.json', import.meta.url), 'utf8')) as { skills: string[] }).skills
  .map((line) => { const [id, title, , cluster] = line.split('|'); return { id: `en.g.${id}`, title, strand: id[0], cluster } })
