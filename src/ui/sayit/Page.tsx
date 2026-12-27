// The "Say it" page of a language: three kinds of sitting, the one line about
// who's judging, and the end of a sitting. Spanish.tsx and Italian.tsx hand it
// their lines, and each is a file of its own, fetched when it first opens.

import { useCallback, useLayoutEffect, useState } from 'react'
import type { Screen } from '../../app/router.ts'
import { studyDay } from '../../engine/day.ts'
import { gamesOffered } from '../../games/catalog.ts'
import { KINDS, type Bank, type Item, type Kind } from '../../gen/sayit/kit.ts'
import { ratedEvent, sittingOf, type Rate } from '../../subjects/sayit/catalog.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { AddVoice, LANGUAGE } from '../listening/Help.tsx'
import { useVoice } from '../listening/voice.ts'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../SessHead.tsx'
import { useDropsSecond } from './drops.ts'
import { Sitting } from './Say.tsx'
import { JUDGE, NAMES, noVoice, PRIVATE, WHAT, WHAT_IT } from './words.ts'
import '../lessons/lessons.css'
import '../listening/listening.css'
import '../aloud/aloud.css'
import './sayit.css'

/** Where it's opened from, and where there's something to do without talking. */
export interface Around { home: Screen; ear: Screen }
type At = { k: 'page' } | { k: 'sit'; n: number; kind: Kind; items: readonly Item[] } | { k: 'end'; kind: Kind; missed: number; taped: boolean }

export function SayIt({ bank, around }: { bank: Bank; around: Around }) {
  const { router, booted: { store } } = useApp(), voice = useVoice(bank.lang), [at, setAt] = useState<At>({ k: 'page' })
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [at.k])
  const page = () => setAt({ k: 'page' }), begin = (kind: Kind) => setAt({ k: 'sit', n: Date.now(), kind, items: sittingOf(store.derived, bank, kind, studyDay(new Date())) })
  // It's been said, whether or not the log could take it.
  const rate = (x: Item, r: Rate) => { void store.record(ratedEvent(store.derived, x.id, r)).catch(() => undefined) }
  const over = useCallback((missed: number, taped: boolean) => setAt((was) => (was.k === 'sit' ? { k: 'end', kind: was.kind, missed, taped } : was)), [])
  const ear = () => router.go(around.ear)
  switch (at.k) {
    // Some browsers list their voices late: until then it's taken that there's one.
    case 'sit': return <Sitting key={at.n} lang={bank.lang} items={at.items} there={voice.there !== false} onRate={rate} onTalk={ear} onOut={page} onOver={over} />
    case 'end': return <End lang={bank.lang} missed={at.missed} taped={at.taped} onMore={() => begin(at.kind)} onPage={page} onHome={() => router.go('home')} />
    default: return <Page lang={bank.lang} there={voice.there !== false} onOpen={begin} onTalk={ear} onOut={() => router.go(around.home)} />
  }
}

/** Left open into the evening, it says so, as Lessons does. */
const useLate = (): boolean => { const d = useDerived(), s = useSettings(), now = useNow(); return d.lastEnd !== null && !gamesOffered(d, now, s) }

export function Page({ lang, there, onOpen, onTalk, onOut }: { lang: Bank['lang']; there: boolean; onOpen: (k: Kind) => void; onTalk: () => void; onOut: () => void }) {
  const late = useLate(), what = lang === 'es' ? WHAT : WHAT_IT, drops = useDropsSecond('page')
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } })
  return (
    <div className="screen jv-page al sy" {...drops}>
      <div className="sess-head"><button type="button" className="quiet" onClick={onOut}>{LANGUAGE[lang]}<Hint k="Esc" /></button></div>
      <Ask on="say it">Say it in {LANGUAGE[lang]}</Ask>
      <p className="lead" role="status">{late ? 'It’s late enough that this is done for today. It keeps until tomorrow.' : 'Hear a line, say it, then hear yourself beside it.'}</p>
      <p className="jv-under jv-note">{JUDGE}</p>
      <p className="jv-under">{PRIVATE}</p>
      <section className="section" aria-labelledby="sy-pick">
        <h2 id="sy-pick">Pick one</h2>
        <ul className="jv-list al-list">
          {KINDS.map((k) => <li key={k}><button type="button" aria-disabled={late || undefined} onClick={() => { if (!late) onOpen(k) }}><span className="k">{NAMES[k]}<small>{what[k]}</small></span></button></li>)}
        </ul>
        {!late && <button type="button" className="linkish" onClick={onTalk}>I can’t talk now</button>}
      </section>
      {!there && (
        <details className="hr-voice">
          <summary>{noVoice(lang)} Add one</summary>
          <AddVoice lang={lang} />
        </details>
      )}
      <div className="spacer" />
    </div>
  )
}

export function End({ lang, missed, taped, onMore, onPage, onHome }: { lang: Bank['lang']; missed: number; taped: boolean; onMore: () => void; onPage: () => void; onHome: () => void }) {
  const late = useLate(), drops = useDropsSecond('end')
  useKeys((k) => { if (k === 'Escape') { onPage(); return true } if (k === 'Enter') { onHome(); return true } })
  return (
    <div className="screen session jv-lesson al sy" {...drops}>
      <div className="item">
        <Ask on="end">That’s the sitting done.</Ask>
        {missed > 0 && <p className="lead">{missed === 1 ? 'The one you missed comes' : 'The ones you missed come'} back another day.</p>}
        {taped && <p className="lead">Your recordings are gone.</p>}
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onHome}>Back to today<Hint k="Enter" /></button>
        <button type="button" className="secondary" onClick={onPage}>Say it in {LANGUAGE[lang]}</button>
        {!late && <button type="button" className="quiet" onClick={onMore}>Another short one</button>}
      </div>
    </div>
  )
}
