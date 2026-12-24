import { useEffect, useState } from 'react'
import { loadWords, wordsLoaded } from '../gen/words/words.ts'

/** The word bank, a file of its own: whether it's here yet, fetching it when `want` says so. */
export function useWords(want = true): 'here' | 'loading' | 'failed' {
  const [st, setSt] = useState<'here' | 'loading' | 'failed'>(() => (wordsLoaded() ? 'here' : 'loading'))
  useEffect(() => {
    if (!want || st !== 'loading') return
    let on = true
    loadWords().then(() => { if (on) setSt('here') }, () => { if (on) setSt('failed') })
    return () => { on = false }
  }, [want, st])
  return st
}
