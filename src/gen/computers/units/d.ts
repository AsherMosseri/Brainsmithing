// Staying safe, and how apps are put together: databases and APIs, version
// control, and what's inside an AI that writes.

import { count, num, skill, type Unit } from '../../plain/kit.ts'

const PEOPLE = [['Ana', 'chess'], ['Ben', 'robotics'], ['Chi', 'band'], ['Dov', 'robotics'], ['Eli', 'chess'], ['Fay', 'art'], ['Gus', 'robotics'], ['Hana', 'band']] as const
const PAIRS = [['The kettle was', ['hot', 'empty', 'loud', 'purple']], ['She tied her', ['shoe', 'boat', 'hair', 'soup']], ['The train left', ['early', 'late', 'quietly', 'green']], ['We ate lunch', ['outside', 'together', 'quickly', 'Tuesday']]] as const

export const SAFE: Unit = { title: 'Staying safe', skills: [
  skill({
    id: 'cs.how.passwords', title: 'How passwords are kept', facts: 'hash nist-pw reuse',
    idea: 'A good site never stores your password. It runs it through a hash: a one-way scramble. The same input gives the same result, and the result is one length, however long the password. At sign-in it scrambles what you typed and compares. It also adds a random salt for each person first, so two people with one password get different results. A thief with the list has to guess. So the best password is long, and used in one place.',
    hint: 'Sites keep a one-way scramble, with a random salt for each person. Length is what beats guessing.',
    example: `| Person | Password | Salt | What’s stored
| Ana | sunflower7 | x91q | a04e…7c
| Ben | sunflower7 | 7hbt | 5d2f…e1
> The same password, and nothing in the list shows it.
> A longer one beats a stranger one: four random words are hard to guess and easy to type.`,
    make: {
      number: [
        ['pins', (r) => { const [kind, n, each] = r.pick([['digits', r.int(3, 7), 10], ['small letters', r.int(2, 4), 26], ['letters, small or capital', r.int(2, 3), 52]] as const); return { scene: { text: [`A code is ${n} ${kind}, any at all.`] }, ask: 'How many codes are there?', num: count(each ** n), slips: [[each * n, 'Each place multiplies the count. It doesn’t add to it.']], why: `${each} choices for each of ${n} places: ${Array.from({ length: n }, () => each).join(' × ')} = ${num(each ** n)}.` } }],
        ['guess', (r) => { const n = r.int(4, 6), rate = r.pick([10, 100, 1000]); return { scene: { text: [`A PIN has ${n} digits. A machine tries ${num(rate)} a second, with nothing to stop it.`] }, ask: 'How many seconds to try them all?', num: count(10 ** n / rate, 'seconds'), slips: [[10 ** n, 'That’s how many there are. Divide by how many it tries each second.']], why: `${num(10 ** n)} ÷ ${num(rate)} = ${num(10 ** n / rate)}. That’s why a phone locks you out after a few wrong tries.` } }],
        ['longer', (r) => { const more = r.int(1, 3), was = r.int(6, 9); return { scene: { text: [`A password of ${was} random small letters is made ${more} ${more === 1 ? 'letter' : 'letters'} longer.`] }, ask: 'How many times as long does it take to try them all?', num: count(26 ** more, 'times'), slips: [[(was + more) / was, 'Each extra letter multiplies the work by 26.'], [26 * more, 'Two letters is 26 × 26, not 26 + 26.']].slice(0, more === 1 ? 1 : 2) as [number, string][], why: `${more === 1 ? 'Every old password can now end in 26 ways' : `${Array.from({ length: more }, () => 26).join(' × ')} = ${num(26 ** more)}`}. Length grows the work faster than anything else.` } }],
      ],
    },
    items: `
@order sign-in hash
You sign in to a well-made site.
? Put what it does in order.
+ Find your line in the list
+ Take the salt that’s kept there
+ Scramble the salt with what you typed
+ Compare the result with the one it kept
> Your password is never looked up, because it isn’t there.
@order sign-up hash
You choose a password for a new account on a well-made site.
? Put what the site does in order.
+ It gets your password, sent over HTTPS
+ It makes up a random salt to go with it
+ It scrambles the two together
+ It keeps the salt and the result, and lets the password go
> From then on the site can check your password, and can’t tell you what it is.
@all leak reuse
A site you use says its list of passwords was stolen.
? What’s worth doing right away?
= Change the password on that site
= Change it anywhere else you used the same one
- Take the site’s app off your phone ~ The list was taken from the site. Your phone has nothing to do with it.
- Wait to see if anything odd happens ~ By then someone may be in, and changing it takes a minute.
> Thieves try stolen passwords on other sites, since so many people use one twice. Then watch for messages that pretend to be about the leak.
@all tells hash
? Which of these are signs that a site keeps passwords badly?
= It can mail you your old password
= It says your password may be 12 characters at most
- It makes you choose a new one when you forget ~ That’s the right way. It doesn’t know the old one.
- It’s a little slow to check ~ Good hashes are slow on purpose. It costs you a blink and a thief years.
> If they can tell you your password, so can anyone who steals the list. And a scramble is one length whatever goes in, so a short limit is a bad sign.
@all good-ones nist-pw
? What does the U.S. standards office, NIST, tell sites to do?
= Let people use long ones
= Turn down ones that are known from past leaks
= Store them scrambled, with a salt
- Make everyone change theirs every 90 days ~ It says not to, unless there’s a sign of a leak. People just add a 1.
> It also says not to insist on a capital, a digit and a sign. That only gave everyone “Password1!”.`,
  }),
  skill({
    id: 'cs.how.two-step', title: 'Second steps, phishing and updates', facts: 'mfa phish update nist-pw',
    idea: 'A second step means your password alone isn’t enough: you also need something you have, like your phone or a key. It stops a thief who only has the password. It doesn’t stop you from handing over the code. That’s phishing: a message that looks real, in a hurry, with a link to a copy of the real page. Go there yourself in place of clicking. And install updates, since many close holes that are now public.',
    hint: 'Two different kinds of proof, no code to anyone who asks, and no links in a hurry.',
    example: `| From | Package-Service <notice@pakage-help.example>
| Subject | FINAL NOTICE: delivery failed
| | Pay the $1.99 fee in 2 hours or your parcel goes back.
| | [Pay now]
> A hurry, a small fee, and an address that’s a letter off.
> If you’re waiting for a parcel, open the shop’s own page and look.`,
    items: `
@all codes mfa
? Which of these are really two different kinds of proof?
= A password and a code from an app on your phone
= A fingerprint and a key you plug in
- A password and your first pet’s name ~ Both are things you know, so someone could learn both.
- Two different passwords ~ That’s one kind, twice.
> Something you know, something you have, something you are. Take two.
@all stops mfa phish
Someone has your password. You have codes from an app turned on.
? What’s true?
= They can’t get in with the password alone
= They may try to trick you into reading them a code
- You don’t need to change the password now ~ Change it. The code only gives you time to do that.
- They can work out the code from the password ~ The two have nothing to do with each other.
> The code keeps changing, so they’d need a fresh one from you. Anyone who asks you for a code is trying to get in.
@all fake phish
A message says your game account will close today.
? Which of these prove that it’s fake?
- It has a spelling mistake ~ Real companies make those, and fakes are often written perfectly now.
- It has the company’s logo ~ Anyone can copy a picture.
= It asks you to reply with your password
- It came at night ~ Real ones are sent at all hours.
> No real company needs your password. When a message only looks odd, don’t judge it: go to the site yourself.
@all updates update
? What’s true of updates?
= Many of them close security holes
= Letting them install by themselves is a good default
= They matter for a router and a TV too
- A phone that works well doesn’t need them ~ A hole doesn’t slow anything down, so you’d never notice it.
> Nearly anything with software in it has holes nobody has found yet.
@wrong mail phish
| Line | Text
| From | Your School Library <library@school-books-help.example>
| Subject | Overdue book
| First line | Hi, your book was due on Friday.
| Second line | Sign in here within the hour or lose your account.
| Last line | Ask at the desk if you have questions.
? Which line is the strongest sign that this isn’t the library?
- From ~ It’s a bit odd, and some real mail does look like that. Another line is worse.
- Subject ~ Libraries do write about late books.
- First line ~ That could be real.
= Second line
> A rush, a threat and a link to sign in. A library doesn’t close your account in an hour.
@wrong update update
? Someone explains why they put off updates. Which reason doesn’t hold up?
- “It takes ten minutes, and I’m in the middle of something.” ~ True enough, so let it run at night.
- “An update once moved a button I liked.” ~ That does happen.
= “Nobody knows about the holes it fixes, so I’m safe for now.”
- “I like to hear that it works for others first.” ~ Waiting a day or two is a fair choice for a big change.
> Once a fix is out, people can work out what it fixed. That’s when old versions get attacked.
@order phished phish mfa
You typed your password into a page, and then saw that the address was wrong.
? Put these in order.
+ Go to the real site yourself
+ Change the password there
+ Change it anywhere else you used it
> Minutes matter at the real site. Then sign out every other device, and tell someone who can help, like a parent. It happens to careful people.
@order check phish
A message says your account has a problem.
? Put these in order.
+ Don’t press anything in it
+ Open the app, or type the address yourself
+ See if the same message is there
+ If it isn’t, report it as phishing
> You never have to decide if a message is real. Go around it.
@choose call mfa phish
Someone calls: “I’m from the bank’s fraud team. Read me the code we just sent, so I can block the thief.”
? What’s going on?
= They’re signing in as you right now
- The bank needs it to find your account ~ A bank finds your account without it, and won’t call you and ask for a code.
- The code only works if you read it out ~ It works for whoever types it.
- It’s a test of the phone line ~ A code is the last lock on your account. Nobody tests a line with it.
> The message with the code often says “don’t share this”. It means with them.
@choose strong nist-pw mfa
? Which second step is hardest for a fake page to steal?
= A key you plug in
- A code sent by text message ~ You can type it into a fake page, and they use it at once.
- A code from an app ~ Better than a text, and you can still type it into a fake page.
- A code printed on paper ~ It can still be typed into a fake page.
> A code goes wherever you type it. A key checks the address by itself, and won’t answer the wrong one.
@predict push mfa
Your phone asks, “Trying to sign in?” You aren’t. It asks again, and again, late at night.
? What happens if you press Yes to make it stop?
= Someone else gets into your account
- It stops, and nothing else ~ It stops because they’re in.
- The phone locks itself ~ It does what you told it to.
< They most likely had your password, and needed one Yes. They were counting on you being tired.
> Press No, then change the password. The asking usually means someone has it.
@predict old update
A phone hasn’t had an update for two years. It still works fine.
? What’s the risk?
= Known holes are open on it
- It’ll stop turning on ~ It may work for years. That’s why people don’t notice.
- None, if it only opens safe apps ~ A web page or a message can use a hole too.
< Many of the fixes since then are public, and they’re also a list of what’s still open on that phone.
> “Works fine” and “safe” are two different things.`,
  }),
] }

export const APPS: Unit = { title: 'Apps and AI', skills: [
  skill({
    id: 'cs.how.data', title: 'Databases and APIs', facts: 'index sql api',
    idea: 'An app keeps its facts in a database: tables with a row for each thing and a column for each fact about it. You ask a question, and it finds the rows that fit. An index is like the one at the back of a book, so it doesn’t have to read every row. An API is the counter where one program asks another for something: ask in the agreed way, get an answer, and never go into the kitchen.',
    hint: 'Rows are things, columns are facts, an index saves reading everything, and an API is an agreed way to ask.',
    example: `| Name | Club | Year
| Ana | chess | 9
| Ben | robotics | 10
| Chi | band | 9
> “Everyone in year 9” gives Ana and Chi.
> A weather app has no thermometers. It asks someone else’s API.`,
    make: {
      number: [
        ['rows', (r) => { const pick = r.shuffle(PEOPLE).slice(0, 6).map(([n, c]) => [n, c, r.int(8, 11)] as const), [, club] = r.pick(pick), y = r.int(9, 10), n = pick.filter((p) => p[1] === club && p[2] >= y).length; return { scene: { rows: [['Name', 'Club', 'Year'], ...pick.map((p) => [p[0], p[1], String(p[2])])] }, ask: `How many rows does this find: club is ${club}, AND year is ${y} or more?`, num: count(n), slips: [[pick.filter((p) => p[1] === club || p[2] >= y).length, 'Both have to be true of the same row.'], [pick.filter((p) => p[1] === club).length, 'That leaves out the year.']], why: `${n ? `${pick.filter((p) => p[1] === club && p[2] >= y).map((p) => p[0]).join(', ')} ${n === 1 ? 'fits' : 'fit'} both.` : 'No row fits both.'}` } }],
        ['halve', (r) => { const k = r.int(5, 20); return { scene: { text: [`A sorted index has ${num(2 ** k)} names. Each look tells you which half the name is in, and you throw the other half away.`] }, ask: 'How many looks until one name is left?', num: count(k, 'looks'), slips: [[2 ** (k - 1), 'That’s half the names. You halve again after each look.'], [2 ** k, 'That’s reading every one.']], why: `Halving ${num(2 ** k)} gets to 1 in ${k} steps. Without the index you’d read up to ${num(2 ** k)}.` } }],
        ['join', (r) => { const per = r.pick([10, 20, 25, 50]), total = per * r.int(1, 8) + r.int(1, per); return { scene: { text: [`An API gives at most ${per} results for each request. You need all ${total}.`] }, ask: 'How many requests does that take?', num: count(Math.ceil(total / per), 'requests'), slips: [[total, 'Each request brings back many.'], [Math.floor(total / per), 'The last few need a request of their own.']], why: `${total} ÷ ${per} is ${num(Math.round(total / per * 100) / 100)}, so ${Math.ceil(total / per)}.` } }],
      ],
    },
    items: `
@all index index
You add an index on the “name” column of a big table.
? What changes?
= Finding someone by name gets faster
= Adding a new row takes a little longer
- Finding people by age gets faster ~ The index is on names. It doesn’t help with another column.
- The table takes less room ~ It takes more. The index is kept as well.
> An index is a trade: quicker to read, a little slower to write.
@all counter api
A game shows your friends list from another company’s API.
? What’s true?
= The game only sees what the API gives it
= If the API changes, the game may break
- The game has a copy of the other company’s whole database ~ It asks for what it needs, one question at a time.
- The other company can see all of the game’s code ~ It only sees the requests.
> An agreement on how to ask is all the two share.
@wrong mix sql
A search box puts what you type straight into a database command. Someone types a piece of a command in place of a name.
? Which of these would NOT fix it?
- Sending what was typed as data, apart from the command ~ That’s the main fix.
- Using a library that keeps the command and the typed text apart ~ That’s the main fix, done for you.
= Asking people politely to type only names
- Checking that it fits a list of allowed choices ~ That works where there’s a list.
> It’s called SQL injection. The rule: what a person types is never part of the command.
@wrong table own
| Row | Name | Email | Age
| 1 | Ana | ana@mail.example | 15
| 2 | Ben | ben@mail.example | 16
| 3 | Chi | 14 | chi@mail.example
| 4 | Dov | dov@mail.example | 15
? Which row was put in wrong?
- Row 1 ~ Each fact is in its own column.
- Row 2 ~ Each fact is in its own column.
= Row 3
- Row 4 ~ Each fact is in its own column.
> The age and the email are swapped. A database can refuse that, if the age column only takes numbers.`,
  }),
  skill({
    id: 'cs.how.git', title: 'Version control', facts: 'git merge',
    idea: 'Version control keeps every version of a project, with who changed what, when and why. Each saved step is called a commit: a snapshot of everything. You can go back to any of them. To try an idea, you make a branch, a line of commits of its own, and the main one stays as it was. If it works, you merge it. When two people changed the same lines, the tool stops and asks a person to choose.',
    hint: 'Commits are snapshots, a branch is a place to try things, and a clash is for a person to settle.',
    example: `\` main      A --- B ------- E
\`                  \\       /
\` new-menu          C --- D
> C and D were made on the side, while main stayed at B.
> E is the merge: both lines are in it now.`,
    make: {
      number: [
        ['count', (r) => { const m = r.int(3, 12), b = r.int(2, 9), n = r.int(1, 6); return { scene: { text: [`Main has ${m} commits. A branch starts there and gets ${b} more, while main gets ${n} new ${n === 1 ? 'one' : 'ones'}. Then the branch is merged, which adds one merge commit.`] }, ask: 'How many commits can main look back on now?', num: count(m + b + n + 1, 'commits'), slips: [[m + b + n, 'The merge is a commit too.'], [m + n + 1, 'The branch’s commits come along.']], why: `${m} + ${b} + ${n} + 1 = ${m + b + n + 1}. Nothing from either side is thrown away.` } }],
        ['find', (r) => { const k = r.int(3, 10); return { scene: { text: [`A bug turned up somewhere in the last ${num(2 ** k)} commits. You test the middle one, throw out the half that can’t have it, and do it again.`] }, ask: 'How many tests until one commit is left?', num: count(k, 'tests'), slips: [[2 ** (k - 1), 'Each test halves what’s left, so it goes much quicker.']], why: `Halving ${num(2 ** k)} gets to 1 in ${k} steps. Small commits make the last step easy, because there’s little left to read.` } }],
      ],
    },
    items: `
@order branch git merge
You want to try a new menu in an app that people are using.
? Put these in order.
+ Make a branch
+ Change the menu, in small commits
+ Test it, and ask someone to look it over
+ Merge it into main
> Until the merge, nobody using the app sees any of it.
@order clash merge
Two people changed the same line. The merge stops.
? Put these in order.
+ Open the file and find the marked lines
+ Read both versions
+ Write what the line should be
+ Take out the marks and test
+ Commit the merge
> The tool can’t know which one you meant. It can only show you both.
@predict lines merge
Two people start from the same version. One changes line 10 of a file, the other line 200.
? What happens when both are merged?
= Both changes go in by themselves
- The second one wipes out the first ~ That’s what happens with files sent by email. Here both are kept.
- It stops and asks a person ~ Only when both touched the same lines.
< The merged file has the new line 10 and the new line 200.
> Most merges are like this, and nobody has to do a thing.
@predict gone git
You delete a file that’s been in the project for months, and commit. A week later you need it.
? What then?
= You take it out of an older commit
- It’s gone ~ The commits from before still have it.
- You need the computer’s trash ~ You may, if there’s no version control. That’s the point of having it.
< The snapshot from last week has the file, just as it was.
> Once something has been committed, it’s hard to lose. What was never committed isn’t kept.
@all message git
? Which of these make a history useful to read later?
= One idea in each commit
= A message that says why
= Commits made as you go
- A message that says “changes” ~ They all are.
> You’re writing to someone who’s hunting a bug a year from now. It’s often you.
@all secret git
A password was committed by mistake, and taken out in the next commit.
? What’s true?
= Anyone with the history can still read it
= The password should be changed
- It’s gone, since the newest version doesn’t have it ~ The older snapshot does.
- Renaming the file hides it ~ The history has the old name too.
> Keeping everything is the whole idea. So change the secret, and don’t count on hiding it.`,
  }),
  skill({
    id: 'cs.how.ai-next', title: 'How an AI writes', facts: 'lm subword',
    idea: 'An AI that writes is a very good guesser of what comes next. Text is cut into tokens: words, or pieces of them. In training, it reads huge amounts of text, guesses each next token, and has its numbers nudged whenever it’s off. Afterward it takes your words, works out a chance for every possible next token, picks one, adds it, and starts again. By itself, it doesn’t look an answer up. It builds one, a token at a time.',
    hint: 'Guess a chance for every next token, pick one, add it, repeat.',
    example: `| After “The kettle was” | Chance
| hot | 52%
| empty | 24%
| loud | 9%
| everything else | 15%
> It doesn’t always take the top one. A bit of chance keeps the writing from being dull.
> So the same question can get two different answers.`,
    make: {
      number: [
        ['chance', (r) => { const [start, ends] = r.pick(PAIRS), n = [r.int(20, 60), r.int(10, 30), r.int(5, 15), r.int(1, 5)], all = n.reduce((a, b) => a + b, 0), k = r.pick([1, 2, 4]), i = r.int(0, 1), rest = 100 * k - all; n[0] += rest; const total = n.reduce((a, b) => a + b, 0); return { scene: { text: [`A tiny model has read “${start}” ${total} times. This is what came next:`], rows: ends.map((e, x) => [e, `${n[x]} ${n[x] === 1 ? 'time' : 'times'}`]) }, ask: `What chance does it give “${ends[i]}”, in percent?`, num: count(n[i] * 100 / total, '%', Number.isInteger(n[i] * 100 / total) ? 0 : 2), slips: [[n[i], 'Divide by how many times it read the start.']].slice(0, total === 100 ? 0 : 1) as [number, string][], why: `${n[i]} ÷ ${total} = ${num(n[i] * 100 / total)}%. A real model does this with patterns, not a list, so it can guess after words it has never seen.` } }],
        ['tokens', (r) => { const words = r.int(3, 40) * 100, per = r.pick([4, 5]); return { scene: { text: [`Say ${per === 4 ? '4 tokens make about 3 words' : '5 tokens make about 4 words'} of plain English. A story is ${num(words * (per - 1))} words.`] }, ask: 'About how many tokens is it?', num: count(words * per, 'tokens'), slips: [[words * (per - 1) * (per - 1) / per, 'There are more tokens than words, since some words are cut in pieces.']], why: `${num(words * (per - 1))} ÷ ${per - 1} × ${per} = ${num(words * per)}.` } }],
        ['two', (r) => { const a = r.pick([90, 80, 50, 95]), n = r.int(2, 3); return { scene: { text: [`At each step, a model’s chance of picking a word that fits is ${a}%. It writes ${n} words, and each step is apart from the others.`] }, ask: 'What’s the chance that all of them fit, in percent? Round to a whole number.', num: count(Math.round((a / 100) ** n * 100), '%'), slips: [[a, `That’s for one word. ${n} of them have to go right.`]], why: `${Array.from({ length: n }, () => a / 100).join(' × ')} = ${num((a / 100) ** n)}. Small slips add up over a long answer.` } }],
      ],
    },
    items: `
@order make lm
? Put the making of a writing AI in order.
+ Gather a huge amount of text
+ Cut it into tokens
+ Guess the next token, over and over, and adjust the numbers
+ Train it more on good answers to questions
+ People start to use it
> Nearly all of what it knows comes from the guessing.
@order write lm
You ask a question. Put what happens in order.
? What comes first?
+ Your words are cut into tokens
+ It works out a chance for each possible next token
+ It picks one
+ That one is added to the text
+ It does it again, with the longer text
> There’s no step where it checks a book of answers.
@all pieces subword lm
? What’s true of tokens?
= A long or rare word may be cut into several
= The model sees tokens, not letters
- Each one is a whole sentence ~ They’re much smaller: a word, or a piece of one.
- They’re the same as pixels ~ Pixels are dots of a picture. These are bits of text.
> That’s why counting the letters in a word can trip up a model that writes a fine poem.
@all differ lm
You ask a chatbot that keeps no memory the same thing in two new chats, and get two different answers.
? Why might that be?
= It picks among likely words with a bit of chance
- It learned something from your first question ~ Asking doesn’t retrain it. That happens apart, and rarely.
- One of the two must be from a person ~ Chance is enough to explain it.
= A different first word leads the rest another way
> Like two walks from one corner: turn once, and you see other streets.`,
  }),
  skill({
    id: 'cs.how.ai-wrong', title: 'Why an AI makes things up', facts: 'halluc lm',
    idea: 'It was trained to write what’s likely, and likely isn’t the same as true. When it knows a lot about something, the likeliest words are usually right. When it doesn’t, it can still make a sentence that sounds just as sure: a book that doesn’t exist, a wrong date. Also, its training stopped on some day, so newer things aren’t in it unless it’s given them. Check what matters somewhere else, most of all names, numbers and sources.',
    hint: 'Sounding right is what it was trained for. Being right has to be checked.',
    example: `| You ask | It says
| Who wrote this old poem? | A real poet, the right one
| Who won my town’s race in 1987? | A name, a time, and a prize
> Both come in the same calm voice.
> The first was in thousands of pages. The second was likely in none.`,
    items: `
@all where halluc
? Where is it most likely to make something up?
= The page number of a quote
= A small club’s history
- What the word “river” means ~ That’s all over what it read, so its best guess is a good one.
- How to say hello in French ~ Same: it’s in countless pages.
> The less was written about it, the more it has to guess.
@all after lm halluc
A model’s training ended last spring. You ask who won a game last night.
? What’s true?
= It can’t know that from training alone
= It could answer if it’s given a page about the game
- It will say “I don’t know” each time ~ It might, and it might also name a winner.
- It has been learning from the news since then ~ Not from training. That ended.
> Some tools look things up first and hand the model what they find. Then check the page they used.
@all signs halluc
? Which of these tell you that an answer from an AI is true?
- It’s long and full of detail ~ Detail is as easy to make up as anything else.
- It’s polite and sure of itself ~ It sounds that way when it’s wrong, too.
= You found the same thing in a source you trust
- It says the same when you ask again ~ A likely mistake is likely twice.
> Nothing in the answer itself can prove it. The proof is somewhere else.
@all less halluc
? Which of these make a made-up answer less likely?
= Giving it the page to work from
= Asking about something many people have written about
= Asking it to say when it isn’t sure
- Writing your question in capitals ~ It isn’t hard of hearing.
> Less likely isn’t never. You still check what matters.
@all check halluc
An AI gives you three sources for a report.
? What do you do?
= Look each one up, and see what it says
- Trust the ones with a page number ~ Those can be made up too.
- Ask the AI if they’re real, and take its word ~ It guesses at that too.
- Count them: three is enough ~ Three made-up ones are still none.
> A source it made up will often have a real-sounding title and a real person’s name on it.
@all good-for lm halluc
? Which of these are good uses, because you can tell if the answer is right?
= Finding a word on the tip of your tongue
= Explaining code you can then run
- The dose of a medicine ~ You can’t tell by looking, and a mistake hurts. Ask a pharmacist.
- A fact for a report, with no other source ~ You’d have no way to know.
> Ask yourself: if this were wrong, would I notice?
@wrong said halluc lm
? Someone explains why a chatbot with no web search got a date wrong. Which line is wrong?
- It writes what’s likely to come next. ~ That’s what it does.
- A wrong date can be just as likely-sounding as the right one. ~ Yes, that’s the trouble.
= It looked the date up and read it wrong.
- It doesn’t sound less sure when it’s guessing. ~ Right, so its tone tells you nothing.
> With nothing to search with, it can’t look anything up. It builds the date like any other words.
@wrong plan own
A student plans how to use an AI for a history report.
? Which step should change?
- Ask it for questions worth looking into ~ Good. You’ll judge which are worth it.
- Read two real sources ~ Good.
= Ask it for a quote from a letter, and paste it in
- Ask it to point out unclear sentences ~ Good. You can see for yourself if it’s right.
> A quote has to come from the letter. A model can write one that nobody ever said.
@order verify halluc
An AI tells you something surprising, and you’d like to use it.
? Put these in order.
+ Decide what exactly it claims
+ Search for that claim somewhere else
+ Find who said it first
+ Use it, and name that source, not the AI
> If the search finds nothing, that’s your answer.
@order fix halluc
A chatbot’s answer has a mistake in it.
? Put these in a sensible order.
+ Find out what’s right from a good source
+ Tell it what was wrong, and give it that source
+ Read the new answer from the top, not only the part you fixed
> It often agrees with whoever spoke last. So know what’s right before you correct it.
@choose sure halluc
? Why does a wrong answer sound as sure as a right one?
= Both are made in the same way
- It’s trying to hide the mistake ~ There’s no one in there hiding things. It often can’t tell which of its answers are wrong.
- Wrong ones are written by another program ~ It’s one program, doing one thing.
- It sounds surer when it’s wrong ~ The tone is no guide, one way or the other.
> It picks likely words, and “likely” covers the tone as well as the facts.
@choose agree halluc
You say “Are you sure? I think it’s 1912.” It says “You’re right, it’s 1912.”
? What does that tell you about the year?
= Very little
- That it’s 1912 ~ It may just be agreeing. Try saying 1915.
- That it isn’t 1912 ~ It could still be right. You don’t know yet.
- That it looked it up again ~ Nothing says it did.
> Agreeing is a likely thing to say next. Look the year up.`,
  }),
] }
