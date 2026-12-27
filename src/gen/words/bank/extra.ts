// Words that turn up only as wrong choices: their part of speech, so a choice
// takes the gap's form. None is taught.

import type { Pos } from '../kit.ts'

const V = 'abstain appease authenticate benefit capitulate cater cherish collaborate commence concur condemn condone conform congregate consent conserve contribute decline deduce defer deplore deploy deprive derive deserve deter differ disperse dissent elapse elude empathize envision exhaust flounder forbid hasten hesitate imitate impair impersonate implicate intensify interfere nominate object persuade plagiarize postpone proclaim profit prohibit prolong publicize rebuke reciprocate recover refuse repel replicate resolve reward sabotage stem subscribe subvert transcribe wonder'
const N = 'absence apex aversion beneficiary bystander compliment critic cynic epilogue harbinger heirloom hindrance hunch mandate mediator modicum motive obligation onset preamble remedy rivalry semblance sequel shortage skeptic souvenir triumph truce veteran virtue'
const MASS = 'altruism complacency frugality indifference nostalgia prudence serenity'
const ADJ = 'adjacent agile animated anonymous antique antithetical appreciative articulate attuned auspicious averse barren brisk brittle careless circumstantial comical comprehensive conclusive concurrent conducive cutthroat defective deficient dense divisive durable eager efficient effortless elated elementary emblematic envious erroneous evasive exhilarating expedient extravagant exuberant feeble festive frantic frigid fundamental gradual harsh hierarchical humble humid idealistic identical illiterate imaginary immense immune implausible inaudible inaugural inconsequential inconspicuous indebted indifferent indiscriminate industrious inept inert innovative insistent intent intentional interchangeable invincible irate irrelevant irrevocable irritable keen lavish leisurely literal malicious melodious menacing modest momentous negligent nominal nondescript overwhelming populous porous preventable proficient prolific punctual reckless reflective relentless remorseful resolute resplendent retroactive rhetorical rigid riveting scholarly scrupulous seamless secure sedentary selective sentimental sheer simplistic sincere sleek soothing spartan stagnant substantial subterranean supportive symmetrical synthetic systematic technical theoretical timeless timid toxic transparent unanswerable unassuming uneasy uniform uninformed unpredictable verdant vicious vindictive voluntary warranted wasteful'

export interface Extra { word: string; pos: Pos; mass?: true }
export const EXTRA: readonly Extra[] = [
  ...V.split(' ').map((word): Extra => ({ word, pos: 'v' })), ...N.split(' ').map((word): Extra => ({ word, pos: 'n' })),
  ...MASS.split(' ').map((word): Extra => ({ word, pos: 'n', mass: true })), ...ADJ.split(' ').map((word): Extra => ({ word, pos: 'adj' })),
]
