// What a word is: its meaning, how it's said, what it's built from and an
// example. The word of the day shows it whole, and so does the word list.

import type { Word } from '../gen/words/words.ts'

const POS: Record<Word['pos'], string> = { v: 'Verb', n: 'Noun', adj: 'Adjective' }

export function WordDetails({ word: w, examples = 1 }: { word: Word; examples?: number }) {
  return (
    <>
      <p className="lead">{POS[w.pos]}, said {w.say}</p>
      <p className="explain-text">{w.means.charAt(0).toUpperCase()}{w.means.slice(1)}.</p>
      {w.examples.slice(0, examples).map((e) => <p key={e.before + e.after} className="example">{e.before}<strong>{e.form}</strong>{e.after}</p>)}
      {w.parts.length > 0 && (
        <div className="word-part">
          <p className="skill">Built from</p>
          <ul className="pieces">{w.parts.map((p) => <li key={p.piece}><span className="piece">{p.piece}</span> {p.means}</li>)}</ul>
        </div>
      )}
      <div className="word-part">
        <p className="skill">Often with</p>
        <p>{w.partners.join(', ')}</p>
      </div>
      {w.note && <p className="slip">{w.note}</p>}
      {w.origin && <p className="origin">{w.origin}</p>}
    </>
  )
}
