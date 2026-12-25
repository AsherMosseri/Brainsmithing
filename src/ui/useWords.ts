import { useEffect, useState } from 'react'
import { loadWords, wordsLoaded } from '../gen/words/words.ts'
import { factsLoaded, loadFacts } from '../gen/trivia/trivia.ts'
import { loadSpellings, spellingsLoaded } from '../gen/spelling/spelling.ts'
import { loadRiddles, riddlesLoaded } from '../gen/riddles/riddles.ts'

type Bank = 'here' | 'loading' | 'failed'

/** A bank with a file of its own: whether it's here yet, fetching it when `want` says so. */
const bank = (loaded: () => boolean, load: () => Promise<void>) => function useBank(want = true): Bank {
  const [st, setSt] = useState<Bank>(() => (loaded() ? 'here' : 'loading'))
  useEffect(() => {
    if (!want || st !== 'loading') return
    let on = true
    load().then(() => { if (on) setSt('here') }, () => { if (on) setSt('failed') })
    return () => { on = false }
  }, [want, st])
  return st
}

export const useWords = bank(wordsLoaded, loadWords)
export const useFacts = bank(factsLoaded, loadFacts)
export const useSpellings = bank(spellingsLoaded, loadSpellings)
export const useRiddles = bank(riddlesLoaded, loadRiddles)
