// The algebra keys: our own, like the number keypad's, so nothing on the page
// takes focus and the system keyboard never opens. mathpad.ts has the layout
// and the rules; this only draws the keys.

import { PAD_EXTRAS, padKeys, wordsFor, type MathKey } from '../app/mathpad.ts'
import type { MathAnswer } from '../gen/math/alg/types.ts'
import { capital } from './drawn.ts'
import { Backspace, FractionBox, LogBox, PowerBox, RootBox } from './icons.tsx'

const face = (key: MathKey) => {
  switch (key) {
    case 'power': return <PowerBox />
    case 'fraction': return <FractionBox />
    case 'root': return <RootBox />
    case 'left': return '←'
    case 'right': return '→'
    case 'del': return <Backspace />
    // An empty base is 10, so the box under it can be left alone.
    case 'log': return <LogBox />
    default: return /^[a-zA-Zθ]$/.test(key) ? <i>{key}</i> : key
  }
}

export function MathPad({ answer, word, onKey, onWord, disabled }: { answer: MathAnswer; word: string; onKey: (k: MathKey) => void; onWord: (w: string) => void; disabled: boolean }) {
  const { more, keys } = padKeys(answer.letters, PAD_EXTRAS[answer.form] ?? [])
  const button = (k: (typeof keys)[number]) => (
    <button key={k.key} type="button" className={k.wide ? 'wide' : undefined} disabled={disabled} tabIndex={-1} aria-label={k.name}
      onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(k.key)}>{face(k.key)}</button>
  )
  const say = wordsFor(answer)
  return (
    <div className="keypad algebra" role="group" aria-label="Algebra keypad">
      {say.map((w) => <button key={w} type="button" className={say.length === 1 ? 'word all' : 'word'} disabled={disabled} aria-pressed={word === w} onClick={() => onWord(w)}>{capital(w)}</button>)}
      {more.length > 0 && <div className="more">{more.map(button)}</div>}
      {keys.map(button)}
    </div>
  )
}
