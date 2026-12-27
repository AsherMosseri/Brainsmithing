// The blank page: a program of someone's own, by a name of their own. Run, and
// nothing to check.

import { useEffect, useRef, useState } from 'react'
import { straighten } from '../../gen/java/lex.ts'
import type { KeptProgram } from '../../sync/programs.ts'
import { Bench } from './Bench.tsx'
import type { Editing } from './box.ts'
import { nameOf } from './own.ts'
import { useBench, type Bench as Bench_ } from './useBench.ts'

export interface OwnProps { kept: KeptProgram; unkept: boolean; onKeep: (x: Partial<Pick<KeptProgram, 'text' | 'name'>>) => void; onDelete: () => Promise<boolean>; onOut: () => void }
export function Own(props: OwnProps) {
  const bench = useBench()
  return <OwnView {...props} bench={bench} onRun={() => void bench.go(props.kept.text)} />
}
export function OwnView({ kept, unkept, onKeep, onDelete, onOut, bench, onRun }: OwnProps & { bench: Pick<Bench_, 'came' | 'busy' | 'slow' | 'out' | 'stop'>; onRun: () => void }) {
  const editing = useRef<Editing | null>(null), [sure, setSure] = useState(false), [msg, setMsg] = useState(''), ask = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (sure) ask.current?.focus() }, [sure])
  // A phone types curly quotes. They run here, and real Java wants them straight.
  const copy = async () => { try { await navigator.clipboard.writeText(straighten(kept.text)); setMsg('Copied.') } catch { setMsg('That didn’t copy. Select the text in the box instead.') } }
  return (
    <Bench title={nameOf(kept)} heading="A program of your own" on={kept.id} text={kept.text} onText={(text) => onKeep({ text })} bench={bench} onRun={onRun} main={null} onOut={onOut} unkept={unkept} editing={editing}
      top={<label className="field pg-name"><span>Its name</span><input type="text" value={kept.name ?? ''} maxLength={40} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" onChange={(e) => onKeep({ name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); onOut() } }} /></label>}
      under={(
        <>
          <div className="hint-row">
            <button type="button" className="linkish" onClick={() => void copy()}>Copy the code</button>
            {!sure && <button type="button" className="linkish" onClick={() => setSure(true)}>Delete this program</button>}
          </div>
          <p role="status" className="jv-under">{msg}</p>
          {sure && (
            <div className="sure" role="group" aria-label="Delete this program?">
              <p ref={ask} tabIndex={-1}><b>Delete “{nameOf(kept)}” for good?</b> It’s only on this device, so it can’t be brought back.</p>
              <div className="fb-actions">
                <button type="button" className="secondary" onClick={() => void onDelete().then((gone) => { if (!gone) { setSure(false); setMsg('That didn’t delete. Try again.') } })}>Delete it</button>
                <button type="button" className="quiet" onClick={() => setSure(false)}>Keep it</button>
              </div>
            </div>
          )}
        </>
      )} />
  )
}
