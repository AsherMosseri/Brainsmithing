// Strand E: which form of a pronoun.

import { FITS, gap, w, type EnglishSkill, type Wrong } from './kit.ts'

const SETS: Record<string, readonly string[]> = {
  its: ['its', 'it’s', 'its’', 'it'], their: ['their', 'they’re', 'there', 'theirs'], your: ['your', 'you’re', 'yours', 'your’s'],
}
/** What each form is for, said when it's the wrong pick. */
const MEANS: Record<string, string> = {
  its: '“Its” shows that something belongs to it, and nothing does here.', 'it’s': '“It’s” is short for “it is” or “it has”, and neither fits here.', 'its’': '“Its’” isn’t a word.',
  it: '“It” alone doesn’t show ownership or give the sentence a verb.',
  their: '“Their” shows that something belongs to them, and nothing does here.', 'they’re': '“They’re” is short for “they are”, which doesn’t fit here.', there: '“There” is a place, or starts a sentence like “there is”.',
  theirs: '“Theirs” stands alone. It can’t come before a noun or act as a verb.',
  your: '“Your” shows that something belongs to you, and nothing does here.', 'you’re': '“You’re” is short for “you are”, which doesn’t fit here.', yours: '“Yours” stands alone. It can’t come before a noun or act as a verb.', 'your’s': '“Your’s” isn’t a word.',
}
const WHY: Record<string, string> = {
  its: 'Something belongs to it, and “its” shows that with no apostrophe.', 'it’s': 'It’s short for “it is” or “it has”. Say the long form to check.',
  their: 'Something belongs to them, and “their” shows it.', 'they’re': 'It’s short for “they are”. Say the long form to check.', there: '“There” names a place, as “here” does.',
  your: 'Something belongs to you, and “your” shows it.', 'you’re': 'It’s short for “you are”. Say the long form to check.',
}

export const E: readonly EnglishSkill[] = [
  {
    id: 'en.g.e01',
    lesson: {
      idea: 'In a pair, the form of a pronoun shows who acts and who’s acted on. “I” and “we” do things; “me” and “us” have things done to them, or follow words like “with” and “between”. Try the sentence without the other person and your ear will tell you.',
      pair: [
        ['Kofi and I built it.', '“I built it.”'],
        ['The coach thanked Kofi and me.', '“The coach thanked me.”'],
      ],
    },
    // which: I, me, we, us | before | after
    low: [
      'me|The guide lent Priya and | a flashlight.',
      'me|The dog followed Mateo and | all the way home.',
      'me|Save two seats for Hana and |.',
      'me|The photo shows Wen and | on the bridge.',
      'me|There was one umbrella between Omar and |.',
      'I|Lena and | painted the set in one afternoon.',
      'I|Next week Tara and | leave for the coast.',
      'I|My cousin and | share a telescope.',
      'us|The baker gave | twins the last roll.',
      'we|On Fridays | trumpet players stay late.',
    ],
    high: [
      'me|The secret stayed between the librarian and | for years.',
      'me|The judges asked my partner and | how the arm could lift so much.',
      'me|Everyone except Jonah and | had already seen the comet.',
      'me|The oldest climber taught Rosa and | how to tie the knot.',
      'I|After the storm, the neighbors and | cleared the road by hand.',
      'I|The captain said that Gabe and | should steer until dawn.',
      'I|It was dark by the time Elif and | found the trail again.',
      'us|The museum let | volunteers hold a real meteorite.',
      'we|The mayor hopes that | gardeners will plant the empty lot.',
      'us|To | beginners, the ice looked a mile wide.',
    ],
    make: ([key, before, after]) => {
      const many = key === 'we' || key === 'us', acts = key === 'I' || key === 'we'
      const wrong: Wrong[] = many ? [w(acts ? 'us' : 'we', acts ? 'case-object' : 'case-subject'), w('ourselves', 'case-self'), w('ours', 'case-owner')]
        : [w(acts ? 'me' : 'I', acts ? 'case-object' : 'case-subject'), w('myself', 'case-self'), w('mine', 'case-owner')]
      return {
        text: gap(before, after), ask: FITS, key, wrong,
        why: /between /.test(before) ? 'After “between”, the form is “me”, just as you’d say “between them”.' : many ? `Leave out the noun after it, and only “${key}” sounds right.` : `Leave out the other person, and only “${key}” sounds right.`,
      }
    },
  },
  {
    id: 'en.g.e03',
    lesson: {
      idea: '“Who” does something; “whom” has it done, and shows up mostly after words like “to” and “with”. “Whose” owns something. “Who’s” is just “who is” or “who has”. Swap in “they”, “them”, “their” or “they are” and see which one fits.',
      pair: [
        ['The singer who wrote it is here.', '“They wrote it.”'],
        ['The singer for whom it was written is here.', '“Written for them.”'],
      ],
    },
    // who: the verb's past is never what follows “has”, or “who’s painted it” would be right too.
    low: [
      'who|The engineer | drew the plans for the dam grew up beside the river.',
      'who|Do you know | drew this map?',
      'who|Anyone | finds the brass key can open the box.',
      'whose|The author | desk stands in this room wrote only at night.',
      'whose|Find out | bike is blocking the door.',
      'whose|The player | shoe came off kept running.',
      'who’s|Ask | bringing the tent.',
      'who’s|The person | been feeding the cat lives upstairs.',
      'whom|The friend with | I share a locker plays the harp.',
      'whom|To | should this letter go?',
    ],
    high: [
      'who|The scientist | first saw the signal thought it was a mistake.',
      'who|Nobody could say | had rung the bell at midnight.',
      'who|The juggler | threw nine plates at once had learned the trick on a train.',
      'whose|The architect | first building fell down became famous for bridges.',
      'whose|The museum honors people | inventions changed the way we cook.',
      'who’s|The guide wants to know | never been in a cave before.',
      'who’s|Here comes the drummer | replacing Bao for the summer.',
      'whom|The teacher from | the composer learned the violin was a carpenter.',
      'whom|The explorers, two of | had never seen snow, reached the pass in May.',
      'whom|The mentor to | the inventor owed the most never saw the finished engine.',
    ],
    make: ([key, before, after]) => {
      const why: Record<string, string> = {
        who: 'This pronoun does the action, as “they” would.', whom: 'It follows a word like “to”, “with”, or “of”, as “them” would.', whose: 'Something belongs to this person, as “their” would show.', 'who’s': 'It’s short for “who is” or “who has”.',
      }
      const fault = (o: string) => (key === 'whose' ? 'who-owns' : o === 'whom' ? 'who-object' : o === 'whose' ? 'who-owner' : o === 'who’s' ? 'who-is' : 'who-subject') as Wrong['fault']
      const say = (o: string) => (key === 'who’s' && o !== 'whose' ? 'The sentence still needs “is” or “has” after that word.' : key === 'whose' && o === 'who’s' ? '“Who’s” is short for “who is” or “who has”, and something is owned here.' : undefined)
      return { text: gap(before, after), ask: FITS, key, why: why[key], wrong: ['who', 'whom', 'whose', 'who’s'].filter((x) => x !== key).map((x) => w(x, fault(x), say(x))) }
    },
  },
  {
    id: 'en.g.e04',
    lesson: {
      idea: 'These words sound the same, so your reader’s eye does the work your ear can’t. The apostrophe marks missing letters: “it’s” is “it is”, “they’re” is “they are”. The forms that show ownership, “its”, “their”, and “your”, have none.',
      pair: [
        ['The owl spread its wings.', 'The wings belong to it.'],
        ['It’s an owl.', '“It is an owl.”'],
      ],
    },
    low: [
      'its|The moth folded | wings and vanished against the bark.',
      'its|The clock has lost | minute hand.',
      'it’s|Nobody knows why, but | always colder by the well.',
      'their|The twins left | tickets on the train.',
      'they’re|The peaches are soft, so | ready to eat.',
      'there|If you go | before noon, the line is short.',
      'your|Bring | own cup to the picnic.',
      'you’re|Tell me when | ready to begin.',
      'their|Beavers repair | dams at night.',
      'it’s|Check the oven, because | been on for an hour.',
    ],
    high: [
      'its|The company that built the bridge put | name on every beam.',
      'its|A chameleon can point each of | eyes in a different direction.',
      'it’s|The label says | made from recycled bottles, not wool.',
      'it’s|Although the cave is deep, | been fully mapped since May.',
      'their|The students who won gave | prize money to the animal shelter.',
      'they’re|The frogs you hear are tiny, but | louder than the traffic.',
      'they’re|Ask the pilots whether | flying tonight.',
      'there|The scouts walked | and back in under an hour.',
      'your|The guard will ask for | ticket at the second gate.',
      'you’re|Whenever | lost in this city, walk downhill to the river.',
    ],
    make: ([key, before, after]) => {
      const set = Object.values(SETS).find((x) => x.includes(key))!
      return { text: gap(before, after), ask: FITS, key, why: WHY[key], wrong: set.filter((x) => x !== key).map((x) => w(x, /’$|your’s/.test(x) ? 'no-word' : 'wrong-form', MEANS[x])) }
    },
  },
]
