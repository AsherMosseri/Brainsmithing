// Words that turn up only as wrong choices: their part of speech, so a choice
// takes the gap's form. None is taught.

import type { Pos } from '../kit.ts'

const V = 'abstain appease aspire benefit capitulate cater cherish collaborate condemn consent conserve contribute convene decipher defer derive deter differ dissent elapse endure evoke falter flourish imitate implore infuse intensify interfere intervene lament nominate oscillate persuade postpone profit prolong rebuke recoil recover reminisce replicate stem subscribe suppress wane'
const N = 'apex aversion bystander critic epilogue harbinger hindrance itinerary mediator modicum motive onset remedy rivalry semblance sequel setback skeptic veteran'
const MASS = 'complacency'
const ADJ = 'adjacent agile animated anonymous antique antithetical appreciative articulate authentic brisk careless circumstantial comical comprehensive concise conclusive cursory defective durable effortless elaborate elated elementary emphatic envious exhilarating extravagant exuberant frantic fundamental futile harsh hierarchical idealistic imaginary immense implausible inaudible inconsequential indifferent industrious inept innovative intent intermittent irate irrelevant irrevocable irritable keen lavish luminous methodical momentous nominal nondescript oblivious obscure obtuse ominous ornate overwhelming preventable prolific reckless reflective relentless resolute retroactive riveting sedentary sentimental simplistic spartan stagnant substantial supportive symmetrical systematic theoretical timeless transparent unanimous unanswerable uneasy uninformed unpredictable vehement vicious vindictive wasteful'

export interface Extra { word: string; pos: Pos; mass?: true }
export const EXTRA: readonly Extra[] = [
  ...V.split(' ').map((word): Extra => ({ word, pos: 'v' })), ...N.split(' ').map((word): Extra => ({ word, pos: 'n' })),
  ...MASS.split(' ').map((word): Extra => ({ word, pos: 'n', mass: true })), ...ADJ.split(' ').map((word): Extra => ({ word, pos: 'adj' })),
]
