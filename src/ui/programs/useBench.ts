// One program being run or checked, and what came of it last.

import { useEffect, useRef, useState } from 'react'
import { JavaRunner, type Result } from '../../app/java-runner.ts'
import type { Check } from '../../gen/java/whole.ts'

export interface Came { r: Result; /** The text it was. */ src: string }
export interface Bench {
  came: Came | null
  busy: 'run' | 'check' | null
  /** It's been going for a moment: long enough to want a Stop. */
  slow: boolean
  /** Printed so far. */
  out: string
  go: (src: string, checks?: readonly Check[]) => Promise<Result | null>
  stop: () => void
  clear: () => void
}
/** Under this many ms nothing on the button changes, so a quick run doesn't flicker. */
const SLOW = 350

export function useBench(): Bench {
  const [runner] = useState(() => new JavaRunner()), turn = useRef(0)
  const [came, setCame] = useState<Came | null>(null), [busy, setBusy] = useState<Bench['busy']>(null), [slow, setSlow] = useState(false), [out, setOut] = useState('')
  useEffect(() => { runner.warm(); return () => { turn.current = -1; runner.close() } }, [runner])
  useEffect(() => { if (!busy) return; const t = setTimeout(() => setSlow(true), SLOW); return () => { clearTimeout(t); setSlow(false) } }, [busy])
  return {
    came, busy, slow, out,
    go: async (src, checks) => {
      const mine = ++turn.current
      setCame(null); setOut(''); setBusy(checks ? 'check' : 'run')
      const r = await runner.go(src, checks, (s) => { if (turn.current === mine) setOut(s) })
      // Another run began meanwhile, or the page is gone.
      if (turn.current !== mine) return null
      setBusy(null); setCame({ r, src })
      return r
    },
    stop: () => runner.stop(),
    clear: () => { turn.current++; runner.stop(); setBusy(null); setCame(null); setOut('') },
  }
}
