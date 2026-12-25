// What the spelling bank is made of: words by the pattern that makes them hard.
//
//   # double|Doubling before an ending|If the last beat is the strong one, …
//   beginning|the start of something|We missed the {beginning} of the movie.
//
// A word may end with another spelling to take ("judgement"). docs/spelling.md
// has the rules for writing one.

export interface Spelling { id: string; family: string; word: string; means: string; before: string; after: string; also: string[] }
export interface Family { id: string; title: string; idea: string; words: Spelling[] }

export const spellingId = (word: string) => `sp.${word}`
export const familyId = (key: string) => `sp.f.${key}`

export const readFamilies = (file: string): Family[] => file.trim().split(/\n{2,}/).map((block) => {
  const [head, ...lines] = block.split('\n'), [key, title, idea, ...rest] = head.replace(/^# /, '').split('|'), id = familyId(key)
  if (!head.startsWith('# ') || !idea || rest.length) throw new Error(`not a family: ${head}`)
  return {
    id, title, idea,
    words: lines.map((l) => {
      const [word, means, sentence, also] = l.split('|'), m = /^(.*)\{(.+?)\}(.*)$/.exec(sentence ?? '')
      if (!m || m[2] !== word) throw new Error(`not a spelling word: ${l}`)
      return { id: spellingId(word), family: id, word, means, before: m[1], after: m[3], also: also ? also.split(',') : [] }
    }),
  }
})
