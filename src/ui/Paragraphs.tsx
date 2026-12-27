import { Fragment, type ReactNode } from 'react'
import { ITEM, paragraphs } from './format.ts'

/** What a lesson says before its examples, in short paragraphs and lists. `as` draws what's set apart in one: code, Spanish. */
export function Paragraphs({ text, as = (x) => x }: { text: string; as?: (text: string) => ReactNode }) {
  // Items that follow one another are one list.
  const parts = paragraphs(text).reduce<string[][]>((all, x) => { const last = all.at(-1); if (last?.[0].startsWith(ITEM) && x.startsWith(ITEM)) last.push(x); else all.push([x]); return all }, [])
  return (
    <div className="explain-text lines paras">
      {parts.map((of) => (
        <Fragment key={of[0]}>
          {of[0].startsWith(ITEM) ? <ul>{of.map((x) => <li key={x}>{as(x.slice(ITEM.length))}</li>)}</ul> : <p>{as(of[0])}</p>}
        </Fragment>
      ))}
    </div>
  )
}
