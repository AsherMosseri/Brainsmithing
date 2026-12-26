// Words of the language that's heard: marked as such, for a screen reader and
// for hyphens.

import type { Diff } from '../../subjects/lessons/catalog.ts'
import type { Lang } from '../../gen/listening/tongues.ts'

/** English with some of it in: what's between backticks. */
export const mixed = (lang: Lang) => function Mixed(s: string) { return s.split('`').map((x, i) => (i % 2 ? <span key={i} lang={lang} className="hr-in">{x}</span> : x)) }

type Row = Diff['typed']
/** Words with what's off in them marked: a line under or through it, as well as a color. */
export const Marked = ({ row, as: Tag, lang }: { row: Row; as: 'del' | 'ins'; lang: Lang }) => (
  <p lang={lang} className="hr-line">{row.map(([w, off], i) => <span key={i}>{i > 0 && ' '}{off ? <Tag className={Tag === 'del' ? 'hr-off' : 'hr-fix'}>{w}</Tag> : w}</span>)}</p>
)
/** Two whole sentences, and the words of each that the other hasn't got in that place. */
export function sideBySide(a: string, b: string): Diff {
  const x = a.split(' '), y = b.split(' '), key = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  const d = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0))
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) d[i][j] = key(x[i]) === key(y[j]) ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1])
  const typed: Row = [], right: Row = []
  for (let i = 0, j = 0; i < x.length || j < y.length;) {
    if (i < x.length && j < y.length && key(x[i]) === key(y[j])) { typed.push([x[i++], false]); right.push([y[j++], false]) }
    else if (j >= y.length || (i < x.length && d[i + 1][j] >= d[i][j + 1])) typed.push([x[i++], true])
    else right.push([y[j++], true])
  }
  return { typed, right }
}
