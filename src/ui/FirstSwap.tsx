// Today's swap for the plan's first block, before Begin (later blocks are
// swapped at the previous block's end). Begin then runs exactly the plan shown.

import { useMemo, useReducer, useState } from 'react'
import type { Derived } from '../engine/fold.ts'
import type { Plan } from '../engine/session.ts'
import type { Alternative } from '../subjects/mental/plan.ts'
import { firstAlternatives, firstSwap, swapFirst } from './session.ts'

const WHAT: Partial<Record<string, string>> = { lesson: 'the new trick', warmup: 'the warm-up' }

export function FirstSwap({ d, plan, writer, at }: { d: Derived; plan: Plan; writer: string; at: number }) {
  const alts = useMemo(() => firstAlternatives(d, plan, writer, new Date(at)), [d, plan, writer, at])
  const [open, setOpen] = useState(false)
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  if (!alts.length) return null
  const label = firstSwap(d, writer, new Date(at))
  const picked = alts.find((a) => a.label === label) ?? null
  const pick = (a: Alternative | null) => { swapFirst(d, writer, new Date(at), plan, a); redraw() }
  if (!open && !picked) {
    return <div><button type="button" className="linkish" onClick={() => setOpen(true)}>Swap {(plan.blocks[0].subject === undefined ? WHAT[plan.blocks[0].kind] : undefined) ?? 'the first part'}</button></div>
  }
  return (
    <div className="swaps" role="radiogroup" aria-label="First up">
      <button type="button" role="radio" aria-checked={!picked} onClick={() => pick(null)}>Keep the plan</button>
      {alts.map((a) => (
        <button key={a.label} type="button" role="radio" aria-checked={picked === a} onClick={() => pick(a)}>{a.label}</button>
      ))}
      {picked?.intro && <div className="prose">{picked.intro.map((x) => <p key={x}>{x}</p>)}</div>}
    </div>
  )
}
