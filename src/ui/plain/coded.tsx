import { held } from './lines.ts'
import type { Lang, Tongue } from './tongue.ts'

/** Words with code in them, marked by backticks. On a page with another language in it, what's marked is that language and not code. `all` is the language of the whole text, where it's known. */
export const coded = (s: string, tongue: Tongue | null = null, all?: Lang) => {
  const parts = held(s).split('`')
  return parts.map((x, i) => (i % 2 === 0 ? x : tongue ? <span key={i} lang={all ?? tongue.marked(parts, i)} className="pn-in">{x}</span> : <code key={i} className="pn-code">{x}</code>))
}
