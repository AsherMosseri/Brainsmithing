// Every made question of Speaking and people, worked out again from what’s
// printed: by counting up a minute, a slide or a word at a time. Test code.

import type { Checkers } from '../plain/check/read.ts'

/** How many times `step` has to be added to get from `from` to `to`, exactly. */
const steps = (from: number, to: number, step: number): number => { let n = 0; for (let at = from; at < to; at += step) { n++; if (n > 1e6) throw new Error('never') } if (from + n * step !== to) throw new Error(`${from} to ${to} by ${step} doesn’t come out even`); return n }
const read = (re: RegExp, s: string): number[] => { const m = re.exec(s); if (!m) throw new Error(`${re} isn’t in: ${s}`); return m.slice(1).map((x) => Number(x.replace(/,/g, ''))) }

export const CHECK_SPEAKING: Checkers = {
  'life.say.pace/how-long': (q) => steps(0, q.row('Your talk')[0], q.row('Your pace')[0]),
  'life.say.pace/how-many-words': ({ all }) => {
    const [mins, keep, pace] = read(/got (\d+) minutes\. You want to keep (\d+) minutes? .* at (\d+) words a minute/, all)
    let words = 0; for (let m = mins; m > keep; m--) words += pace
    return words
  },
  'life.say.pace/cut': ({ all }) => {
    const [words, pace, mins] = read(/talk is ([\d,]+) words long\. You talk at (\d+) words a minute, and the limit is (\d+) minutes/, all)
    let left = words; for (let m = 0; m < mins; m++) left -= pace
    return left
  },
  // Try a pace until it gives the words that were counted.
  'life.say.pace/your-pace': ({ all }) => {
    const [secs, words] = read(/for (\d+) seconds and count (\d+) words/, all)
    for (let pace = 1; pace < 1000; pace++) if (pace * secs === words * 60) return pace
    throw new Error('no whole pace')
  },
  'life.say.pace/with-pauses': ({ all }) => {
    const [words, pace, stops, each] = read(/have (\d+) words, at (\d+) words a minute\. You also want (\d+) pauses of (\d+) seconds/, all)
    let secs = steps(0, words * 60, pace); for (let i = 0; i < stops; i++) secs += each
    return secs
  },
  'life.say.slides/each': ({ all }) => {
    const [mins, slides] = read(/talk is (\d+) minutes long, and you have (\d+) slides/, all)
    return steps(0, mins * 60, slides)
  },
  // Put slides in until the time for talking is full.
  'life.say.slides/fit': ({ all }) => {
    const [mins, keep, secs] = read(/slot is (\d+) minutes, and the last (\d+) are for questions\. You spend about (\d+) seconds/, all)
    return steps(keep * 60, mins * 60, secs)
  },
}
