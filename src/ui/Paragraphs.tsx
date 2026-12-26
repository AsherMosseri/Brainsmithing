import type { ReactNode } from 'react'
import { paragraphs } from './format.ts'

/** What a lesson says before its examples, in short paragraphs. `as` draws what's set apart in one: code, Spanish. */
export function Paragraphs({ text, as = (x) => x }: { text: string; as?: (text: string) => ReactNode }) {
  return <div className="explain-text lines paras">{paragraphs(text).map((x) => <p key={x}>{as(x)}</p>)}</div>
}
