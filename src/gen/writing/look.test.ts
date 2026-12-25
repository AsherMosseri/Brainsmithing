// The code checks, on good writing chosen to fool them, and on writing with
// one thing wrong. The bank's own examples are tried in writing.test.ts.

import { describe, expect, it } from 'vitest'
import { copiedRun, hasGreeting, hasNeed, hasSignOff, lengthSays, lookOver, sentencesOf } from './look.ts'
import { wordCount, type Task } from './kit.ts'

type Asked = Pick<Task, 'letter' | 'needs' | 'sentences' | 'own' | 'sources' | 'words'>
const plain: Asked = { letter: false, needs: [], own: false, sources: [], words: [1, 300] }
const letter: Asked = { ...plain, letter: true }
const ids = (t: Asked, text: string) => lookOver(t, text).map((x) => x.id)

/** Each is fine as it stands, and each has something that looks like a fault. */
const GOOD: [string, string, Asked?][] = [
  ['a real “had had” and “that that”', 'By noon she had had enough of the rain. I knew that that was the end of the picnic.'],
  ['“turned in in May,” “carry on on Monday” and “what it is is a mess”', 'The one I turned in in May was better. We can carry on on Monday. What it is is a mess.'],
  ['words doubled for effect', 'It was a very, very long way. No, no, said the driver. Bye bye, summer. It was so so hot.'],
  ['a repeated word across a sentence end', 'That is where I sat. I sat there all day. We gave it to them. Them again.'],
  ['two sentences with the same start', 'The first one leaked. The second one didn’t. Nobody could say why, but we kept both.'],
  ['three sentences that start with “I”', 'I opened the box. I looked inside. I closed it again. Then somebody rang the bell.'],
  ['initials, titles and times', 'Mr. J. R. Okafor met Dr. Lee at 9 a.m. near St. Mark Street. They talked until 4:30 p.m. and went home.'],
  ['decimals and prices', 'It weighs 3.5 pounds and costs $19.99. The other one is 2.75 pounds. Either is fine.'],
  ['talk, with its marks inside', '“Is it broken?” Dana asked. “No,” I said. “It’s only tired.”'],
  ['an unspaced dash and an ellipsis', 'We waited... and waited. Nobody came. The well-known short-cut wasn’t short.'],
  ['a list', 'Three questions:\n1. Is it safe to ride until it’s fixed, or should I leave it at home\n2. What does it cost\n- And one more thing for you to think about before Saturday comes'],
  ['short lines without a period', 'The Last Ferry\nby a passenger\n\nIt leaves at six. We ran.'],
  ['a line that ends in a colon', 'Here is everything I would need you to bring on Saturday morning:\n- Rope\n- Gloves'],
  ['a long sentence that holds together', 'We carried the boat down past the mill, over the wall, through somebody’s beans and into the river, where it floated for as long as it takes to say so and then, very politely, sank.'],
  ['a wordy phrase that somebody else says', 'The sign said “until such time as repairs have been completed,” and nobody had finished reading it. “Due to the fact that it’s raining,” said the speaker, and we all sat down.'],
  ['“the fact that” on its own, and “in order”', 'The fact that it floats still surprises me. Put the cards in order, then to one side.'],
  ['a letter with names alone at the top and a first name to end', 'Nadia, Cole,\n\nI forgot our meeting on Tuesday, and that wasn’t fair to you.\n\nAlex', letter],
  ['a letter on fewer lines', 'Hi Mr. Boyd, has anyone turned in a black jacket? It has a hood and a torn pocket.\nThanks, Owen', letter],
  ['a letter signed with a place', 'Hello neighbors,\nWe will be loud on Saturday from 2:00 to 5:00. Knock if it’s too much.\nRobin, at number 18', letter],
  ['a letter with a closing and a full name', 'Dear Ms. Ortega,\nCould I have until Monday?\nThank you,\nJean-Luc O’Brien', letter],
  ['straight quotation marks and apostrophes', 'Dear Ms. Ortega,\n\nI can\'t find "The Lamp" in the library. Is there another copy?\n\nBest,\nSam', letter],
  ['one sentence with a question inside it', 'When Dana asked, “Is it broken?” nobody wanted to answer.', { ...plain, sentences: [1, 1] }],
  ['one sentence with a price and a time in it', 'Could we buy a nozzle ($9.50) before 4 p.m. on Friday, since the old one is gone?', { ...plain, sentences: [1, 1], needs: ['ask', 'when', 'number'] }],
]

describe('what the checks leave alone', () => {
  for (const [what, text, t = plain] of GOOD) it(what, () => expect(lookOver(t, text)).toEqual([]))
  it('an empty page, one word, and other alphabets', () => {
    for (const x of ['', ' \n\n ', 'Hm', 'Ça va? Ça va. ¿Qué tal? 你好。', '???', '…']) expect(ids(plain, x), x).toEqual([])
    expect(lengthSays(plain, '')).toBe('0 words. The task asks for 1 to 300, so there’s room for more.')
  })
})

describe('what they see', () => {
  it('a very long sentence, with how long', () => {
    const [x] = lookOver(plain, `It rained. ${Array.from({ length: 44 }, (_, i) => `word${i}`).join(' ')}.`)
    expect(x).toMatchObject({ id: 'long', quote: expect.stringMatching(/^word0 .*…$/) })
    expect(x.says).toContain('44 words')
  })
  it('three sentences in a row with one opening, four for the commonest', () => {
    expect(ids(plain, 'Then we left. Then we came back. Then it rained.')).toEqual(['openings'])
    expect(lookOver(plain, 'I sat. I stood. I sat. I left. I came back.')[0]).toMatchObject({ says: expect.stringMatching(/^5 sentences in a row start with “I.”/), quote: 'I sat.' })
    // Not from one paragraph to the next.
    expect(ids(plain, 'Then we left. Then we came back.\n\nThen it rained.')).toEqual([])
  })
  it('a wordy phrase, with a shorter one', () => {
    expect(lookOver(plain, 'We stopped due to the fact that it was dark.')).toEqual([{ id: 'wordy', says: '“Because” or “although” might do the same job as this.', quote: 'due to the fact that' }])
    expect(lookOver(plain, 'In order to win, run.')[0].says).toBe('“To” might do the same job as this.')
    expect(lookOver(plain, 'Needless to say, we lost.')[0].says).toBe('The sentence may not need this at all.')
    expect(ids(plain, 'In order to win, at this point in time, we make use of each and every one.')).toHaveLength(3)
  })
  it('a small word there twice, even over a line’s end', () => {
    expect(lookOver(plain, 'We sat under the the old tree.')[0]).toMatchObject({ id: 'doubled', quote: expect.stringContaining('the the') })
    expect(ids(plain, 'Put it in a a box.')).toEqual(['doubled'])
    expect(ids(plain, 'I I think so.')).toEqual(['doubled'])
  })
  it('a paragraph that just stops', () => {
    expect(ids(plain, 'We walked home the long way round because')).toEqual(['end'])
    expect(ids(plain, 'We walked home the long way round because\n\nThen it rained.')).toEqual(['end'])
  })
  it('a letter with no greeting or no name, and nothing of the sort elsewhere', () => {
    const bare = 'Could I have until Monday? I have a draft.\nIt needs a better ending.'
    expect(ids(letter, bare)).toEqual(['greeting', 'signoff'])
    expect(ids(plain, bare)).toEqual([])
    expect(hasGreeting('Dear Sir or Madam,\nHello')).toBe(true)
    expect(hasGreeting('I lost a jacket last week.')).toBe(false)
    expect(hasSignOff('Hi Sam,\nSee you there.')).toBe(false)
  })
  it('a missing request, day, figure, thanks or apology', () => {
    const t: Asked = { ...plain, needs: ['ask', 'when', 'number', 'thanks', 'sorry'] }
    expect(ids(t, 'The bench is broken.')).toEqual(['ask', 'when', 'number', 'thanks', 'sorry'])
    expect(ids(t, 'Sorry about that. Thank you for waiting. Could you come on Friday at 3?')).toEqual([])
    for (const x of ['by noon', 'on the 14th', 'March 3', 'at 4:15', 'until six', 'on 3/4', 'tomorrow', 'next week', 'by 9 a.m.']) expect(hasNeed('when', `I’ll be there ${x}.`), x).toBe(true)
    for (const x of ['You may be right.', 'We march at dawn.', 'It was one of six.']) expect(hasNeed('when', x), x).toBe(false)
    for (const x of ['Please send it.', 'I’d like a refund.', 'I\'d like one.', 'Let me know.', 'May we borrow it?']) expect(hasNeed('ask', x), x).toBe(true)
    expect(hasNeed('ask', 'It was a good day, and we walked home.')).toBe(false)
  })
  it('the wrong number of sentences', () => {
    expect(lookOver({ ...plain, sentences: [1, 1] }, 'It rained. We left.')).toEqual([{ id: 'sentences', says: 'This reads as 2 sentences. The task asks for one.' }])
    expect(lookOver({ ...plain, sentences: [3, 6] }, 'It rained.')[0].says).toBe('This reads as 1 sentence. The task asks for 3 to 6.')
  })
  it('eight words in a row from the text being summed up, unless they’re quoted', () => {
    const t: Asked = { ...plain, own: true, sources: [{ kind: 'text', title: 'x', paras: ['When the kernel is heated, the water turns to steam, and the steam can’t get out.'] }] }
    expect(lookOver(t, 'It pops because when the kernel is heated the water turns to steam inside.')[0]).toMatchObject({ id: 'copied', quote: 'when the kernel is heated the water turns to steam' })
    expect(ids(t, 'It says that “when the kernel is heated, the water turns to steam” inside.')).toEqual([])
    expect(ids(t, 'Water in a kernel turns to steam when it gets hot.')).toEqual([])
    expect(copiedRun('nothing alike here at all, not even close to it', ['some other words'])).toBeNull()
  })
  it('the length, as a fact', () => {
    expect(lengthSays({ words: [10, 20] }, 'one two three')).toBe('3 words. The task asks for 10 to 20, so there’s room for more.')
    expect(lengthSays({ words: [1, 2] }, 'one two three')).toBe('3 words. The task asks for 1 to 2, so something could go.')
    expect(lengthSays({ words: [1, 1] }, 'one')).toBe('1 word, inside the 1 to 1 the task asks for.')
    expect(wordCount('Well-known, isn’t it? 1. $5 - and … “so”\n1. First\n- Second')).toBe(9)
  })
})

it('sentences are told apart from initials, titles and talk', () => {
  expect(sentencesOf('Mr. Boyd left at 4 p.m. on Friday. “Why?” asked Dana. Nobody knew... Then it rained!')).toEqual(['Mr. Boyd left at 4 p.m. on Friday.', '“Why?” asked Dana.', 'Nobody knew...', 'Then it rained!'])
  // Typed without capitals, it's still four sentences and not one long one.
  expect(sentencesOf('i went there. it was shut. etc. and so on. then i left')).toHaveLength(4)
})

it('takes no more than a moment on a page of anything', () => {
  const t: Asked = { ...letter, own: true, sources: [{ kind: 'text', title: 'x', paras: ['so on and so forth and on '.repeat(60)] }] }
  for (const x of ['a'.repeat(12_000), 'so on and so forth and on '.repeat(460), '“'.repeat(12_000), 'A, '.repeat(4000), '. '.repeat(6000), 'the '.repeat(3000)]) {
    const t0 = performance.now()
    lookOver(t, x)
    expect(performance.now() - t0, x.slice(0, 12)).toBeLessThan(1500)
  }
})
