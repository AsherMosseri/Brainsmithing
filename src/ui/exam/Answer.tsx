// One longer question in parts: a page to write on, with the source above every
// part, and a page to mark one's own on. There, each part has what was written,
// what earns the point, one answer that would, and the usual near misses with
// what they lack. Nothing here is judged by the app.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { letter, type Task } from '../../gen/exam/tasks/kit.ts'
import { asText, countSays, marked, wrote } from '../../subjects/exam/catalog.ts'
import type { KeptAnswer } from '../../sync/answers.ts'
import { SceneView } from '../plain/Scene.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../SessHead.tsx'
import { HOW, NOT_KEPT } from './words.ts'

/** What changes, from how it stands. */
export type Change = (was: KeptAnswer) => Partial<Omit<KeptAnswer, 'id' | 'at'>>
interface Shared { x: KeptAnswer; unkept: boolean; onChange: (c: Change) => void; onOut: () => void }
const put = <T,>(all: readonly T[], i: number, v: T): T[] => all.map((y, n) => (n === i ? v : y))

/** What to read first. On a wide screen it's a column that scrolls, so it takes focus. */
function Source({ task }: { task: Task }) {
  const { scene, after, from } = task, real = scene.rows ?? scene.atlas ?? scene.chart ?? from
  return (
    <section id="ex-box" className="ex-source" aria-labelledby="ex-source" tabIndex={0}>
      <h2 id="ex-source">{real ? 'The source' : 'What it’s about'}</h2>
      <div className="pn"><SceneView scene={scene} label="The source" of={`src.${task.id}`} />{after.map((t) => <p key={t} className="pn-text">{t}</p>)}</div>
      {from && <p className="jv-under ex-from">From: {from}</p>}
    </section>
  )
}

/** A box that grows with what's in it, so a whole answer is always in sight. */
function Box({ label, by, value, rows, onType, onOut }: { label?: string; by?: string; value: string; rows: number; onType: (s: string) => void; onOut: () => void }) {
  const box = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => { const el = box.current; if (!el) return; el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px` }, [value])
  return <textarea ref={box} className="ex-box" rows={rows} aria-label={label} aria-labelledby={by} value={value} maxLength={4000} onChange={(e) => onType(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) { e.preventDefault(); onOut() } }} />
}

export function WriteParts({ x, task, unkept, onChange, onOut, onNext }: Shared & { task: Task; onNext: () => void }) {
  const ready = wrote(x)
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } })
  const toSource = () => { const h = document.getElementById('ex-box'); h?.scrollIntoView({ block: 'start' }); h?.focus({ preventScroll: true }) }
  return (
    <div className="screen session ex">
      <header className="sess-head"><button type="button" className="quiet" onClick={onOut}>Close<Hint k="Esc" /></button></header>
      <Ask on={x.id}>{x.title}</Ask>
      <div className="ex-cols">
        <Source task={task} />
        <div className="ex-parts">
          {task.parts.map((p, i) => (
            <section key={i} className="ex-part" aria-labelledby={`ex-part-${i}`}>
              <h2 id={`ex-part-${i}`}>Part {letter(i)}</h2>
              <p className="ex-ask" id={`ex-ask-${i}`}>{p.ask}</p>
              <Box by={`ex-part-${i} ex-ask-${i}`} value={x.text[i]} rows={2} onType={(s) => onChange((was) => ({ text: put(was.text, i, s) }))} onOut={onOut} />
              {i > 0 && (task.scene.rows ?? task.scene.atlas) && <button type="button" className="linkish ex-up" onClick={toSource}>Look at the source again</button>}
            </section>
          ))}
        </div>
      </div>
      <p className="jv-under">{ready ? 'A part you leave empty is fine. You’ll see an answer to it too.' : 'Do them in any order. A few words can be enough.'}</p>
      <p role="status" className={unkept ? 'note' : undefined}>{unkept ? NOT_KEPT : ''}</p>
      <div className="actionbar"><button type="button" className="primary" disabled={!ready} onClick={onNext}>See what earns each point</button></div>
    </div>
  )
}

export function Mark({ x, task, unkept, onChange, onOut, onBack, onDone, onDelete }: Shared & { task: Task | undefined; onBack: () => void; onDone: () => void; onDelete: () => Promise<boolean> }) {
  const over = x.stage === 'done', all = marked(x)
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } })
  return (
    <div className="screen session ex">
      <header className="sess-head"><button type="button" className="quiet" onClick={onOut}>Close<Hint k="Esc" /></button></header>
      <Ask on={`${x.id} ${x.stage}`}>{x.title}</Ask>
      {!over && <p className="lead">{HOW}</p>}
      <div className={task ? 'ex-cols' : undefined}>
        {task && <Source task={task} />}
        <div className="ex-parts">{x.asks.map((q, i) => <MarkPart key={i} i={i} ask={q} x={x} part={task?.parts[i]?.ask === q ? task.parts[i] : undefined} onChange={onChange} onOut={onOut} />)}</div>
      </div>
      <p role="status" className={all ? 'ex-count' : 'jv-under'}>{all ? `${countSays(x)}.` : over ? '' : 'Mark every part, and you’ll have a count.'}</p>
      <p role="status" className={unkept ? 'note' : undefined}>{unkept ? NOT_KEPT : ''}</p>
      <Keep x={x} onDelete={onDelete} />
      {over ? <div className="actionbar"><button type="button" className="primary" onClick={onOut}>Close</button></div> : (
        <div className="actionbar two">
          <button type="button" className="secondary" onClick={onBack}>Back to writing</button>
          <button type="button" className="primary" disabled={!all} onClick={onDone}>Finish</button>
        </div>
      )}
    </div>
  )
}

function MarkPart({ i, ask, x, part, onChange, onOut }: { i: number; ask: string; x: KeptAnswer; part: Task['parts'][number] | undefined; onChange: (c: Change) => void; onOut: () => void }) {
  const mine = x.text[i].trim(), mark = x.marks[i], over = x.stage === 'done', set = (m: boolean) => onChange((was) => ({ marks: put(was.marks, i, m) }))
  return (
    <section className="ex-part" aria-labelledby={`ex-part-${i}`}>
      <h2 id={`ex-part-${i}`}>Part {letter(i)}</h2>
      <p className="ex-ask">{ask}</p>
      <h3>What you wrote</h3>
      {mine ? <div className="own-text">{mine}</div> : <p className="jv-under">Nothing here.</p>}
      {part && (
        <>
          <h3>What earns the point</h3>
          <p className="ex-earns">{part.earns}</p>
          <h3>One answer that would</h3>
          <p className="own-text">{part.one}</p>
          <h3>Close, and what’s missing</h3>
          <ul className="found ex-near">{part.near.map((n) => <li key={n.said}><q>{n.said}</q><span>{n.lacks}</span></li>)}</ul>
        </>
      )}
      {over ? <p className="ex-mark"><b>{mark ? 'It’s there' : 'Not yet'}</b>, by your own mark.</p> : (
        <div className="choices ex-choice" role="group" aria-label={`Your mark for part ${letter(i)}`}>
          <button type="button" aria-pressed={mark === true} onClick={() => set(true)}>It’s there</button>
          <button type="button" aria-pressed={mark === false} onClick={() => set(false)}>Not yet</button>
        </div>
      )}
      {mark === false && !over && (
        <div className="ex-again">
          <p className="jv-label" id={`ex-again-${i}`}>Write it again, if you like, in your own words</p>
          <Box by={`ex-part-${i} ex-again-${i}`} value={x.again[i]} rows={2} onType={(s) => onChange((was) => ({ again: put(was.again, i, s) }))} onOut={onOut} />
        </div>
      )}
      {over && x.again[i].trim() !== '' && <><h3>Written again</h3><div className="own-text">{x.again[i].trim()}</div></>}
    </section>
  )
}

/** Copying it, and deleting it. */
function Keep({ x, onDelete }: { x: KeptAnswer; onDelete: () => Promise<boolean> }) {
  const [sure, setSure] = useState(false), [msg, setMsg] = useState(''), ask = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (sure) ask.current?.focus() }, [sure])
  const copy = async () => { try { await navigator.clipboard.writeText(asText(x)); setMsg('Copied.') } catch { setMsg('That didn’t copy. Select the text instead.') } }
  return (
    <>
      <div className="hint-row">
        <button type="button" className="linkish" onClick={() => void copy()}>Copy your answers</button>
        {!sure && <button type="button" className="linkish" onClick={() => setSure(true)}>Delete them</button>}
      </div>
      <p role="status" className="jv-under">{msg}</p>
      {sure && (
        <div className="sure" role="group" aria-label="Delete these answers?">
          <p ref={ask} tabIndex={-1}><b>Delete your answers to “{x.title}” for good?</b> They’re only on this device, so they can’t be brought back.</p>
          <div className="fb-actions">
            <button type="button" className="secondary" onClick={() => void onDelete().then((gone) => { if (!gone) { setSure(false); setMsg('That didn’t delete. Try again.') } })}>Delete them</button>
            <button type="button" className="quiet" onClick={() => setSure(false)}>Keep them</button>
          </div>
        </div>
      )}
    </>
  )
}
