// What a trivia fact is made of:
//
//   venus-day|Which takes Venus longer?
//   =Turning around once|Going around the Sun once      the right choice first
//   >Venus takes 243 Earth days to turn once …          why, in a sentence or two
//
// Where each one was checked is in data/trivia/sources.json, which the app
// doesn't ship. docs/trivia.md has the rules for writing one.

export interface Fact { id: string; topic: string; ask: string; right: string; wrong: string[]; why: string }

export const factId = (key: string) => `tr.${key}`

export const readFacts = (file: string, topic: string): Fact[] => file.trim().split(/\n{2,}/).map((e) => {
  const [head, choices, why, ...rest] = e.split('\n'), i = head.indexOf('|')
  if (i < 1 || choices?.[0] !== '=' || why?.[0] !== '>' || rest.length) throw new Error(`not a fact: ${e}`)
  const [right, ...wrong] = choices.slice(1).split('|')
  return { id: factId(head.slice(0, i)), topic, ask: head.slice(i + 1), right, wrong, why: why.slice(1) }
})
