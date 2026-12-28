// "Longer reads", opened from the Spanish page: sixteen texts to read, with
// questions for anyone who wants them. This file and everything only it needs is
// fetched when the page first opens. docs/cartas.md.

import { useLayoutEffect, useState } from 'react'
import { gamesOffered } from '../../games/catalog.ts'
import { LEVELS as ORDER, type Level, type Read } from '../../gen/cartas/kit.ts'
import { READS } from '../../gen/cartas/reads/index.ts'
import { answerEvent, lastDone, nextRead, readEvent } from '../../subjects/cartas/catalog.ts'
import { likelyInput, useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { Unkept } from '../lessons/Question.tsx'
import { steps } from '../lessons/steps.ts'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { useDropsSecond } from '../sayit/drops.ts'
import { keepingPaused } from '../session.ts'
import { Hint } from '../SessHead.tsx'
import { One, type Place } from './One.tsx'
import { KINDS, LATE, LEVELS, READS_NAME } from './words.ts'
import '../lessons/lessons.css'
import '../spanish/spanish.css'
import './cartas.css'

/** A text that was left part-way: its questions in the same order, and where each answer is in the log, for a correction. */
interface Left { read: Read; seed: number; at?: Place; ids: string[] }
/** The ones left since the app was opened, the last of them last. A text is a few minutes' reading, so nothing about it is kept for longer. */
const left = new Map<string, Left>()
type Open = { k: 'page' } | ({ k: 'one' } & Left) | { k: 'end'; read: Read; right: number | null }

export default function Reads() {
  const { router, booted: { store } } = useApp(), [open, setOpen] = useState<Open>({ k: 'page' }), [inLog, setInLog] = useState(true), [log] = useState(() => steps(setInLog))
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [open.k])
  const page = () => setOpen({ k: 'page' }), begin = (read: Read) => setOpen({ k: 'one', ...left.get(read.id) ?? { read, seed: Date.now(), ids: [] } })
  if (open.k === 'one') {
    const { read, seed, ids, at } = open
    return (
      <One key={seed} read={read} seed={seed} from={at} unkept={!inLog} onOut={page}
        onPlace={(to) => { left.delete(read.id); left.set(read.id, { read, seed, ids, at: to }) }}
        onAnswer={(q, resp, ms, vis) => log.add(async () => { const { id } = await store.record(answerEvent(read, q, resp, { seed, ms, vis, inp: likelyInput() })); ids[q] = id })}
        onFix={(q, fix) => log.add(async () => { const ref = ids[q]; if (ref) await keepingPaused(store, () => store.record({ k: 'fx', ref, fix })) })}
        onRead={(right) => { left.delete(read.id); log.add(() => store.record(readEvent(store.derived, read.id))); setOpen({ k: 'end', read, right }) }} />
    )
  }
  if (open.k === 'end') return <End read={open.read} right={open.right} unkept={!inLog} onMore={begin} onPage={page} onHome={() => router.go('home')} />
  return <Page unkept={!inLog} begun={[...left.values()].at(-1)?.read} onOpen={begin} onOut={() => router.go('spanish')} />
}

/** Left open into the evening, it says so, as Lessons does. */
const useLate = (): boolean => { const d = useDerived(), s = useSettings(), now = useNow(); return d.lastEnd !== null && !gamesOffered(d, now, s) }
/** The levels opened by hand, until the app is closed. */
const folds = new Map<Level, boolean>()

export function Page({ unkept, begun, onOpen, onOut }: { unkept: boolean; /** Left part-way, the last one. */ begun?: Read; onOpen: (r: Read) => void; onOut: () => void }) {
  const d = useDerived(), late = useLate(), next = nextRead(d, READS), up = begun ?? next.read, off = late || undefined
  useDropsSecond('page')
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } })
  return (
    <div className="screen jv-page ct">
      <div className="sess-head"><button type="button" className="quiet" onClick={onOut}>Spanish<Hint k="Esc" /></button></div>
      <Ask on="reads">{READS_NAME}</Ask>
      <p className="lead" role="status">{late ? LATE : 'Things people really read: a sign, a recipe, a story. Press an underlined word to see what it means.'}</p>
      <Unkept on={unkept} />
      <section className="section" aria-labelledby="ct-next">
        <h2 id="ct-next">{begun ? 'Go on with' : next.again ? 'Once more' : 'Next'}</h2>
        <p lang="es" className="jv-up">{up.title}</p>
        <p className="lead">{KINDS[up.kind]}. {up.about}.</p>
        <div className="jv-go"><button type="button" className="primary" aria-disabled={off} onClick={() => { if (!late) onOpen(up) }}>Read it</button></div>
      </section>
      <section className="section jv-units" aria-labelledby="ct-all">
        <h2 id="ct-all">Or pick your own</h2>
        {ORDER.map((n) => (
          <details key={n} className="jv-unit" open={folds.get(n) ?? up.level === n} onToggle={(e) => folds.set(n, e.currentTarget.open)}>
            <summary><h3>{LEVELS[n]}</h3></summary>
            <ul className="jv-list al-list">
              {READS.filter((r) => r.level === n).map((r) => <li key={r.id}><button type="button" aria-disabled={off} onClick={() => { if (!late) onOpen(r) }}><span className="k"><span lang="es">{r.title}</span><small>{KINDS[r.kind]}</small></span>{lastDone(d, r.id) !== undefined && <> <span className="v">read</span></>}</button></li>)}
            </ul>
          </details>
        ))}
      </section>
      <div className="spacer" />
    </div>
  )
}

export function End({ read, right, unkept, onMore, onPage, onHome }: { read: Read; right: number | null; unkept: boolean; onMore: (r: Read) => void; onPage: () => void; onHome: () => void }) {
  const d = useDerived(), late = useLate(), all = READS.filter((r) => r.id !== read.id), up = nextRead(d, all).read
  useDropsSecond('end')
  useKeys((k) => { if (k === 'Escape') { onPage(); return true } if (k === 'Enter') { onHome(); return true } })
  return (
    <div className="screen session jv-lesson ct">
      <div className="item">
        <Ask on="end">That’s a whole text in Spanish.</Ask>
        {right !== null && <p className="lead">{right === read.questions.length ? `All ${right} right.` : `${right} of ${read.questions.length} right.`}</p>}
        <Unkept on={unkept} />
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onHome}>Back to today<Hint k="Enter" /></button>
        {!late && <button type="button" className="secondary" onClick={() => onMore(up)}>Next: <span lang="es">{up.title}</span></button>}
        <button type="button" className="quiet" onClick={onPage}>All the texts</button>
      </div>
    </div>
  )
}
