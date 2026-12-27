// One small program, step by step: what to add, an example on something else, the
// box, Run and Check, hints when they're asked for, and one way to write it once
// there's something to compare it with. The app never types a line of it.

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { programAt, stepCode, type Program, type Shown, type Step } from '../../gen/programs/kit.ts'
import type { KeptProgram } from '../../sync/programs.ts'
import { Lines, Marked } from '../java/Code.tsx'
import { Paragraphs } from '../Paragraphs.tsx'
import { Bench } from './Bench.tsx'
import type { Editing } from './box.ts'
import { Out } from './Said.tsx'
import { useBench, type Bench as Bench_ } from './useBench.ts'

/** Different tries that didn't pass before one way to write it is offered, once every hint has been opened. */
export const TRIES = 3
const HINTS = ['The idea', 'One run, looked at closely', 'Another problem like it'] as const

type Change = Partial<Omit<KeptProgram, 'id' | 'at'>>
export interface WriteProps { p: Program; kept: KeptProgram; unkept: boolean; onKeep: (x: Change) => void; onDone: () => void; onOut: () => void }

export function Write(props: WriteProps) {
  const { p, kept, onKeep, onDone } = props, bench = useBench(), step = p.steps[kept.step] as Step | undefined
  /** The last text that didn't pass, so pressing Check again on the same one is no new try. */
  const tried = useRef<string | null>(null)
  const check = async () => {
    const { step: n, text, tries = {} } = kept, r = await bench.go(text, step!.checks)
    if (r?.k !== 'checked' || (!r.checks.unread && r.checks.checks.every((c) => c.ok)) || tried.current === text) return
    tried.current = text
    onKeep({ tries: { ...tries, [n]: (tries[n] ?? 0) + 1 } })
  }
  const to = (n: number) => {
    bench.clear()
    tried.current = null
    if (n === p.steps.length && kept.far < n) onDone()
    onKeep({ step: n, far: Math.max(kept.far, n) })
  }
  return <WriteView {...props} bench={bench} onRun={() => void bench.go(kept.text)} onCheck={() => void check()} onStep={to} />
}

export function WriteView({ p, kept, unkept, onKeep, onOut, bench, onRun, onCheck, onStep }: Omit<WriteProps, 'onDone'> & { bench: Pick<Bench_, 'came' | 'busy' | 'slow' | 'out' | 'stop'>; onRun: () => void; onCheck: () => void; onStep: (n: number) => void }) {
  const n = kept.step, step = p.steps[n] as Step | undefined, { came } = bench, editing = useRef<Editing | null>(null)
  const passes = came !== null && came.src === kept.text && came.r.k === 'checked' && !came.r.checks.unread && came.r.checks.checks.every((c) => c.ok)
  const last = n === p.steps.length - 1, prints = step?.checks.flatMap((c) => ('main' in c && !c.given ? c.main : [])) ?? []
  const main = !step ? null : passes ? { label: last ? 'Finish' : 'Next step', go: () => onStep(n + 1) } : { label: 'Check', go: onCheck }
  return (
    <Bench title={p.title} place={step ? `Step ${n + 1} of ${p.steps.length}` : 'Done'} heading={step ? step.title : 'Make it yours'} on={`${p.id} ${n}`}
      text={kept.text} onText={(text) => onKeep({ text })} bench={bench} onRun={onRun} main={main} onOut={onOut} unkept={unkept} editing={editing}
      top={step ? (
        <>
          <Paragraphs text={step.add} as={(x) => <Marked>{x}</Marked>} />
          {prints.length > 0 && <div className="pg-want"><p className="jv-label">{prints.length === 1 ? 'A line it prints' : 'Lines it prints'}</p><Out text={prints.join('\n')} label="What to print" /></div>}
          <details key={n} className="pg-like" open>
            <summary>The idea, on something else</summary>
            <Example of={step.like} label="An example" />
          </details>
        </>
      ) : (
        <>
          <p className="explain-text">It does what it set out to do. Here are changes to try, or make your own. Nothing checks them.</p>
          <ul className="how-to">{p.yours.map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      )}
      under={(
        <>
          {step && <Help key={n} step={step} hints={Math.min(kept.hints?.[n] ?? 0, HINTS.length)} tries={kept.tries?.[n] ?? 0} passes={passes} onHint={() => onKeep({ hints: { ...kept.hints, [n]: (kept.hints?.[n] ?? 0) + 1 } })} />}
          <Around p={p} n={n} far={kept.far} onStep={onStep} onOver={() => { editing.current?.put(programAt(p, 0)); onStep(0) }} />
        </>
      )} />
  )
}

const Example = ({ of: [says, code], label }: { of: Shown; label: string }) => <><p className="pg-says"><Marked>{says}</Marked></p><Lines label={label} code={code.split('\n')} /></>

/** The hints, in their order, and last one way to write the step. */
function Help({ step, hints, tries, passes, onHint }: { step: Step; hints: number; tries: number; passes: boolean; onHint: () => void }) {
  const list = useRef<HTMLDivElement>(null), [way, setWay] = useState(false)
  const see = (change: () => void) => { flushSync(change); const el = list.current?.lastElementChild as HTMLElement | null; el?.scrollIntoView({ block: 'nearest' }); el?.focus({ preventScroll: true }) }
  const can = passes || (hints === HINTS.length && tries >= TRIES)
  return (
    <>
      <div ref={list}>
        {HINTS.slice(0, hints).map((name, i) => (
          <div key={name} tabIndex={-1} className="jv-hint">
            <h2 className="skill">{name}</h2>
            {i === 0 ? <p><Marked>{step.idea}</Marked></p> : i === 1 ? step.trace.map((t) => <p key={t}><Marked>{t}</Marked></p>) : <Example of={step.other} label="Another problem like it" />}
          </div>
        ))}
        {way && (
          <div tabIndex={-1} className="jv-hint">
            <h2 className="skill">One way to write it</h2>
            <p>To hold beside yours. Another way that does the same is as good.</p>
            {stepCode(step).map((x) => <div key={x.name}><p className="jv-label">{x.name}</p><Lines label={x.name} code={x.code.split('\n')} /></div>)}
          </div>
        )}
      </div>
      <div className="hint-row">
        {hints < HINTS.length && <button type="button" className="linkish" onClick={() => see(onHint)}>{hints ? 'Another hint' : 'Show a hint'}</button>}
        {can && !way && <button type="button" className="linkish" onClick={() => see(() => setWay(true))}>See one way to write it</button>}
      </div>
      {!can && hints === HINTS.length && <p className="jv-under">After a few different tries, one way to write it is offered here too.</p>}
    </>
  )
}

/** To another step that's been open, and back to the start. */
function Around({ p, n, far, onStep, onOver }: { p: Program; n: number; far: number; onStep: (n: number) => void; onOver: () => void }) {
  const [sure, setSure] = useState(false), ask = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (sure) ask.current?.focus() }, [sure])
  return (
    <div className="pg-around">
      <div className="hint-row">
        {n > 0 && <button type="button" className="linkish" onClick={() => onStep(n - 1)}>The step before</button>}
        {n < far && <button type="button" className="linkish" onClick={() => onStep(n + 1)}>{n + 1 === p.steps.length ? 'Make it yours' : 'The step after'}</button>}
        {!sure && <button type="button" className="linkish" onClick={() => setSure(true)}>Start this program over</button>}
      </div>
      {sure && (
        <div className="sure" role="group" aria-label="Start this program over?">
          <p ref={ask} tabIndex={-1}><b>Start this program over?</b> Your code goes back to what was there at first. Undo in the box brings it back until you leave this page.</p>
          <div className="fb-actions">
            <button type="button" className="secondary" onClick={() => { setSure(false); onOver() }}>Start over</button>
            <button type="button" className="quiet" onClick={() => setSure(false)}>Keep it</button>
          </div>
        </div>
      )}
    </div>
  )
}
