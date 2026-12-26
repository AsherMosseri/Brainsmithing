// What an English skill's frames are made of. A frame is one real sentence,
// written by hand, with the place where a writer has to choose marked in it.
// The skill's `make` turns a frame into a question: the sentence with a blank
// (or two or three short sentences to combine), the choice that works, and
// wrong ones, each with the mistake it makes. docs/english-items.md has the
// rules for writing one.

import type { Rng } from '../../../engine/rng.ts'
import type { Tier } from '../../mental/types.ts'

import { BLANK } from '../blank.ts'
import { FAULTS_1 } from './faults-1.ts'
import { FAULTS_2 } from './faults-2.ts'

export { BLANK }

/** The mistakes a wrong choice can make: what to say about it, and the skill it belongs to. */
export const FAULTS = {
  // Joining and separating sentences
  splice: ["A comma alone can’t hold two complete sentences together.", 'b06'],
  fused: ["Two complete sentences run together here with nothing between them.", 'b05'],
  'late-comma': ["The comma goes before the joining word, not after it.", 'c04'],
  'cut-after': ["The part after the period can’t stand alone as a sentence.", 'b02'],
  'cut-before': ["The part before the period can’t stand alone as a sentence.", 'b02'],
  'half-semi': ["A semicolon needs a complete sentence on both sides.", 'b08'],
  'extra-joiner': ["The opener already joins the two parts, so a second joining word breaks the sentence.", 'j03'],
  'no-verb': ["That leaves the sentence without a main verb.", 'g16'],
  'and-phrase': ["“And” needs something of the same kind before it, and there isn’t anything.", 'i01'],
  'adverb-splice': ["A word like “however” can’t join two sentences with commas alone.", 'b09'],
  'adverb-cut': ["“However” and its kind interrupt here, and what’s on one side isn’t a complete sentence.", 'b09'],
  'one-comma': ["An interruption needs a comma on both sides, not just one.", 'c08'],
  'bad-colon': ["A colon needs a complete sentence before it.", 'c12'],
  'colon-link': ["A colon stands in for a joining word, so “but” or “so” can’t follow it.", 'b10'],
  'soft-list': ["Without a colon, the list runs into the word it explains.", 'c12'],
  'asked-mark': ["The whole sentence tells about a question. It doesn’t ask one, so it ends with a period.", 'b12'],
  'asked-order': ["Inside a statement, a question goes back to normal word order: the subject, then the verb.", 'b12'],
  'ask-mark': ["It asks something, so it ends with a question mark.", 'b12'],
  'ask-order': ["A direct question puts a helping verb like “did” or “was” before its subject.", 'b12'],
  // Commas and other marks
  'extra-comma': ["Nothing here calls for a comma, and this one breaks the sentence up.", 'c05'],
  'subject-comma': ["A comma can’t come between a subject and its verb.", 'c05'],
  'subject-mark': ["That mark cuts the subject off from its verb.", 'c05'],
  'object-comma': ["A comma can’t come between a verb and what it acts on.", 'c06'],
  'no-comma': ["Without a comma, the opener runs into the main sentence.", 'c03'],
  'list-comma': ["Items in a series need commas between them.", 'c01'],
  'pair-comma': ["Two items need only “and” between them, with no comma.", 'c01'],
  'list-end': ["No comma goes after “and” in a series.", 'c01'],
  'list-semi': ["Semicolons separate items only when the items have commas of their own.", 'c02'],
  'list-flat': ["With commas everywhere, it’s hard to see where one item ends and the next begins.", 'c02'],
  'list-mixed': ["Every item needs the same mark after it, the last-but-one too.", 'c02'],
  'list-inside': ["The semicolons are inside the items, and the commas are between them.", 'c02'],
  'verb-pair': ["One subject does both things here, so no comma goes between them.", 'c04'],
  'verb-pair-semi': ["What follows has no subject of its own, so it can’t follow a semicolon.", 'b08'],
  'extra-fenced': ["Those words say which one is meant, so no comma can fence them off.", 'c07'],
  'extra-open': ["That part only adds a detail, so it needs commas around it.", 'c07'],
  'that-extra': ["“That” starts words the sentence can’t do without. An added detail takes “which” or “who”.", 'c07'],
  'which-for-who': ["People are “who”, not “which”.", 'e06'],
  'name-fenced': ["The name says which one is meant, so it takes no commas.", 'c08'],
  'name-open': ["The description is an added detail, so it needs a comma before and after.", 'c08'],
  'quote-out': ["In American style, commas and periods go inside the closing quotation mark.", 'c16'],
  'quote-cut': ["The sentence goes on after the quotation, so a period can’t end it here.", 'c16'],
  'quote-bare': ["A comma has to set the quotation off from the words around it.", 'c16'],
  'quote-low': ["A quoted sentence starts with a capital letter.", 'c16'],
  'quote-semi': ["A comma introduces a quotation, not a semicolon.", 'c16'],
  'quote-ask': ["The question mark belongs to the question, so it goes inside the quotation marks.", 'c16'],
  'quote-two': ["One mark is enough: the question mark takes the comma’s place.", 'c16'],
  'quote-unasked': ["The speaker is asking, so the quotation needs a question mark.", 'c16'],
  'cap-missing': ["Part of that is a proper name, and every main word of a name is capitalized.", 'c20'],
  'cap-extra': ["Part of that is an ordinary word, not a name, so it stays lowercase.", 'c20'],
  // Agreement
  'verb-plural': ["The subject is singular, so the verb has to be too.", 'd02'],
  'verb-singular': ["The subject is plural, so the verb has to be too.", 'd02'],
  'noun-number': ["The form of the noun doesn’t match the words around it.", 'd08'],
  'false-plural': ["That isn’t a plural anyone uses. The word already has one of its own.", 'd08'],
  'pronoun-one': ["The pronoun is singular, and what it stands for is plural.", 'd10'],
  'pronoun-many': ["The pronoun is plural, and what it stands for is one thing.", 'd10'],
  'person-shift': ["The sentence starts with one person and switches to another partway.", 'd13'],
  // Pronouns, possessives and look-alikes
  'case-subject': ["“I” and “we” do the action. Here the pronoun receives it.", 'e01'],
  'case-object': ["“Me” and “us” receive the action. Here the pronoun does it.", 'e01'],
  'case-self': ["“Myself” and “ourselves” need an earlier “I” or “we” to point back to.", 'e05'],
  'case-owner': ["That form shows ownership, and nothing is owned here.", 'e01'],
  'who-object': ["“Whom” receives the action or follows a preposition. Here the pronoun does the action.", 'e03'],
  'who-subject': ["After a preposition, the form is “whom”.", 'e03'],
  'who-owner': ["“Whose” shows that something belongs to someone, and nothing does here.", 'e03'],
  'who-is': ["“Who’s” is short for “who is” or “who has”.", 'e03'],
  'who-owns': ["Something belongs to someone here, and only “whose” shows that.", 'e03'],
  'wrong-form': ["That is a different word that sounds like this one.", 'e04'],
  'no-word': ["That spelling isn’t a word.", 'e04'],
  'no-owner': ["Something belongs to someone here, and that needs an apostrophe.", 'f02'],
  'false-owner': ["Nothing is owned here. The word is only a plural, so it takes no apostrophe.", 'f04'],
  'owner-many': ["The apostrophe after the s means more than one owner.", 'f02'],
  'owner-one': ["The apostrophe before the s means a single owner.", 'f03'],
  'owner-form': ["That word is already plural, so the apostrophe goes before an added s.", 'f03'],
  'one-only': ["The words around it call for more than one.", 'f01'],
  // Verbs
  'form-past': ["After “had”, “has” or “have”, the verb needs its participle, not its simple past.", 'g01'],
  'form-part': ["That form needs a helper like “had”. Alone, the simple past is right.", 'g01'],
  'form-false': ["That verb doesn’t take the usual -ed ending.", 'g01'],
  'form-base': ["That form doesn’t show that it happened in the past.", 'g01'],
  'tense-shift': ["The sentence switches tense partway, with no reason in what it says.", 'g06'],
  'tense-clue': ["The tense doesn’t fit the time the sentence gives.", 'g07'],
  'if-would': ["“Would” belongs in the result, not in the part that starts with “if”.", 'g14'],
  'if-of': ["“Of” isn’t a verb. It only sounds like the end of “would’ve”.", 'l04'],
  'if-real': ["This may still happen, so the “if” part stays in the present.", 'g14'],
  'if-time': ["What didn’t happen in the past takes “had” in the “if” part.", 'g14'],
  'verb-left-out': ["That form can’t be the main verb, so the sentence never says what the subject did.", 'g16'],
  'joiner-left-over': ["The joining word makes the rest wait for a main verb that never comes.", 'g16'],
  'lie-lay': ["“Lay” needs something to put down. “Lie” means to rest there.", 'g20'],
  'lay-lie': ["Here something is being put down, so the verb is “lay”.", 'g20'],
  'rise-raise': ["“Raise” needs something to lift. “Rise” means to go up.", 'g20'],
  'raise-rise': ["Here something is being lifted, so the verb is “raise”.", 'g20'],
  'lie-form': ["It’s the right verb in the wrong form for this sentence.", 'g20'],
  // Modifiers and comparisons
  'adj-for-adv': ["It describes how something is done, so it needs the -ly form.", 'h01'],
  'adv-for-adj': ["It describes the thing itself, not an action, so the -ly form doesn’t fit.", 'h01'],
  'adj-real': ["“Real” describes a thing. To make another describing word stronger, use “really”.", 'h01'],
  'count-less': ["Things you can count one by one take “fewer”.", 'h03'],
  'mass-fewer': ["Something you measure but don’t count takes “less”.", 'h03'],
  dangler: ["The opener attaches to the subject that comes next, and that subject can’t be doing it.", 'h07'],
  'like-unlike': ["That compares two different kinds of thing.", 'h10'],
  'those-that': ["“That” stands for one thing and “those” for several, and this is the other one.", 'h10'],
  'double-compare': ["“Than” already compares them, so a second comparing word doesn’t fit.", 'h10'],
  // Parallel structure and wording
  'not-parallel': ["The last item has a different form from the ones before it.", 'i01'],
  'pair-word': ["That isn’t the word that goes with the first half of the pair.", 'i02'],
  'pair-uneven': ["What follows the second word of the pair has to have the same form as what follows the first.", 'i02'],
  redundant: ["Part of that says the same thing twice.", 'k01'],
  wordy: ["It says the same thing in more words.", 'k02'],
  'lost-sense': ["It’s short, but it changes what the sentence means.", 'k01'],
  'lost-grammar': ["It’s short, but it no longer fits the sentence around it.", 'k02'],
  // Combining
  'wrong-link': ["The joining word gives the wrong connection between the two ideas.", 'j03'],
  'double-link': ["Two joining words do one job here, and the sentence needs only one.", 'j03'],
  'double-subject': ["The pronoun repeats the subject, so the sentence starts over in the middle.", 'j04'],
  'which-cut': ["A part that starts with “which” or “who” has to come right after what it describes.", 'j04'],
  'name-cut': ["The description needs a comma on both sides.", 'c08'],
  // Look-alike words
  mixup: ["Those two words look or sound alike, and one of them is in the wrong place.", null],
  'have-of': ["“Of” isn’t a verb. It only sounds like the end of “should’ve”.", 'l04'],
  'have-form': ["After “should have” and phrases like it, the verb needs its participle.", 'l04'],
  'have-had': ["Only “have” follows words like “should” and “could”.", 'l04'],
  'usual-d': ["The word is “supposed” or “used”, with a d that’s easy to miss in speech.", 'l04'],
  'one-word': ["That’s two words, not one.", 'l04'],
  ...FAULTS_1,
  ...FAULTS_2,
} as const satisfies Record<string, readonly [why: string, skill: string | null]>

export type Fault = keyof typeof FAULTS

export interface Wrong {
  text: string
  fault: Fault
  /** What to say about it, where the usual sentence for the fault isn't exact enough. */
  why?: string
}

export interface Made {
  /** The sentence with its blank, or the sentences to combine. */
  text: string
  /** The question under it. */
  ask: string
  key: string
  /** Why the right choice works. */
  why: string
  wrong: Wrong[]
}

export interface Lesson {
  /** The choice a writer makes here. With the two examples, 80 words at most. */
  idea: string
  /** Two examples that differ in that choice, and what each does. */
  pair: readonly [readonly [example: string, note: string], readonly [example: string, note: string]]
}

export interface EnglishSkill {
  id: string
  lesson: Lesson
  /** Shorter, plainer frames for tiers 1 and 2; longer or subtler ones for tiers 2 and 3. A skill whose choices do the work uses `all` at every tier. */
  low?: readonly string[]
  high?: readonly string[]
  all?: readonly string[]
  make: (parts: string[], tier: Tier, r: Rng) => Made
}

export const FITS = 'Which choice fits?'
export const MARKS = 'Which choice is punctuated correctly?'
export const COMBINES = 'Which sentence combines them best?'

/** A capital for the start of a sentence. */
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
export const w = (text: string, fault: Fault, why?: string): Wrong => (why === undefined ? { text, fault } : { text, fault, why })
/** The sentence around a blank. */
export const gap = (before: string, after: string): string => `${before}${BLANK}${after}`
export const at = <T,>(tier: Tier, one: T, two: T, three: T): T => (tier === 1 ? one : tier === 2 ? two : three)
export type { Rng, Tier }
