// Every word met, newest first, with its meaning; search finds one by its
// spelling or by what it means. The only other place in the app with a box to
// type words in is a word's review.

import { useId, useMemo, useState } from 'react'
import { studyDay } from '../engine/day.ts'
import type { Derived } from '../engine/fold.ts'
import { wordList, wordStatus, type WordStatus } from '../subjects/words/stats.ts'
import { wordDue } from '../subjects/words/catalog.ts'
import { useApp, useDerived, useNow } from './ctx.tsx'
import { Header } from './Header.tsx'
import { findWord } from '../gen/words/words.ts'
import { useWords } from './useWords.ts'
import { WordDetails } from './WordCard.tsx'

const STATUS: Record<WordStatus, string> = { learning: 'Learning', known: 'Known', said: 'You knew it' }

/** "Next review tomorrow." */
function nextLine(d: Derived, id: string, today: number): string {
  const days = wordDue(d, id) - today
  return days <= 0 ? 'Its next review is due.' : days === 1 ? 'Its next review is tomorrow.' : `Its next review is in ${days} days.`
}

export function WordsScreen() {
  const { booted, router } = useApp()
  const d = useDerived(), now = useNow(), today = studyDay(now)
  const bank = useWords()
  const [find, setFind] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const box = useId()
  const met = useMemo(() => (bank === 'here' ? wordList(d).flatMap((id) => { const w = findWord(id); return w ? [w] : [] }) : []), [d, bank])
  const q = find.trim().toLowerCase()
  const shown = q ? met.filter((w) => w.word.includes(q) || w.means.toLowerCase().includes(q) || w.near.some((x) => x.includes(q))) : met
  return (
    <div className="screen">
      <Header at="words" />
      <h1 className="page-title" tabIndex={-1}>Your words</h1>
      {bank === 'failed' ? <p className="prose">The word list didn’t load. Check the connection, then open this page again.</p>
        : bank === 'loading' ? <p className="lead" aria-busy="true">Opening the list.</p>
        : met.length === 0 ? <p className="prose">No words yet. A session ends with a new one, and it’s kept here.</p>
        : (
          <>
            <div className="find">
              <label htmlFor={box}>Find a word</label>
              <input id={box} type="search" value={find} onChange={(e) => setFind(e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search" />
            </div>
            <p className="lead" role="status">{q ? `${shown.length} of ${met.length} words` : met.length === 1 ? '1 word' : `${met.length} words`}</p>
            <ul className="words">
              {shown.map((w) => {
                const on = open === w.id, st = wordStatus(d, w.id), body = `about-${w.word}`
                return (
                  <li key={w.id}>
                    <h2>
                      <button type="button" aria-expanded={on} aria-controls={on ? body : undefined} onClick={() => setOpen(on ? null : w.id)}>
                        <span className="k">{w.word}{!on && <small>{w.means}</small>}</span>
                        <span className="v">{STATUS[st]}</span>
                      </button>
                    </h2>
                    {on && (
                      <div id={body} className="word-open">
                        <WordDetails word={w} examples={2} />
                        <p className="origin">{st === 'said' ? 'You said you knew it, so it isn’t reviewed.' : nextLine(d, w.id, today)}</p>
                        {st === 'said' && <button type="button" className="linkish" onClick={() => void booted.store.record({ k: 'mk', skill: w.id, mark: 'started' })}>Review it anyway</button>}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
            {!shown.length && <p className="prose">None of your words match that.</p>}
          </>
        )}
      <div className="hint-row"><button type="button" className="linkish" onClick={() => router.go('stats')}>Back to Stats</button></div>
      <div className="spacer" />
    </div>
  )
}
