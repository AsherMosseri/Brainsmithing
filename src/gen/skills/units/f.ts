// Work, papers and plans: a resume, an interview, what a lease or a warranty
// says, your own accounts and files, and a week. Everyone in here is made up.

import { count, good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'
import { placesOf } from '../help.ts'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const

export const PAPERS: Unit = { title: 'Work, papers and plans', skills: [
  skill({
    id: 'life.do.resume', title: 'A one-page resume', facts: 'resume own',
    idea: 'One page, made for one job. Each line starts with what you did, then says how much, how many, or what came of it. “Helped at the food stand” could be anyone. “Ran the register at a food stand, about 60 customers a night” could only be you. No job yet? Clubs, projects, babysitting and volunteering all count. Leave off your photo and street address. And put in nothing you couldn’t talk about for two minutes.',
    hint: 'Start with a verb, then say how much or what came of it.',
    example: `| Before | Responsible for social media
| After | Posted for the chess club twice a week; 40 to 210 followers
> “Responsible for” says it was your job. It doesn’t say you did it.
> The second one has something done, how often, and what came of it.`,
    items: `
@wrong strongest resume own
Four lines about the same bake sale.
? Which one tells an employer the most?
= Planned a bake sale with 12 bakers that raised $340
- Helped out at a school bake sale ~ Helped how? Somebody carried one tray and could write that.
- Was responsible for the bake sale ~ It says whose job it was, not what got done.
- Hard worker with a passion for baking ~ Anyone can say that. Nothing here shows it.
> What you did, how big it was, and what came of it. No adjectives needed.
@all early resume
You’ve never had a paid job. What can go on your resume?
? Choose every one that’s fair.
= An app you built and put online
= Two summers of babysitting for the same family
= Keeping score for the volleyball team
- Speaks fluent French, which you plan to learn ~ They may switch to French in the interview.
> It’s about what you’ve done, and nobody says you had to be paid for it.
@all leave-off resume
? Which of these would you leave off?
= Your photo
= Your street address
= “References available on request”
- The name of your city ~ That helps. It shows you’re close by.
- An email address you check ~ That’s how they’ll reach you.
> They take up room and can’t help you. Some places ask for a photo, and then you’d add one.
@choose number resume own
You walked dogs all summer. You want a number in the line, and nobody kept count.
? What do you do?
= Write “about 50 walks”: 5 a week, 10 weeks
- Leave the number out, since it isn’t exact ~ “About” is honest, and it says far more than nothing.
- Write “about 200 dogs”, since it sounds better ~ If they ask how you got that, you’re stuck.
- Write “many dogs” ~ Three? Ninety? The reader can’t tell.
> A fair guess you could explain is a good number.
@sure two-pages resume
? For someone just starting out, a resume of two or three pages looks more serious than one page.
= false
> One is the usual advice. A first look may take half a minute, and page two won’t get any of it.
@wrong verb resume own
? Three of these start with something the person did. Which one doesn’t?
= Good with people and always on time
- Taught six beginners to swim ~ Taught.
- Fixed bikes for neighbors on weekends ~ Fixed.
- Built the set for two school plays ~ Built.
> It may be true. But “taught six beginners to swim” shows someone who’s good with people.
@order build resume own
You found a job you’d like at a garden shop. Put these in order.
? What comes first?
+ Read what the shop says it’s looking for
+ Choose the things you’ve done that fit it best
+ Write a line for each, starting with a verb
+ Ask someone to read it for mistakes
> Same life, different page. For a job at a library you’d choose other things.
@order bullet own resume
? Put the parts of a strong line in order.
+ “Organized
+ a weekend repair table
+ with four volunteers,
+ and fixed 30 bikes for free”
> What you did, what it was, how, and what came of it.
@sure stretch resume own
? If you helped with a project for one afternoon, “led the project” is a normal way to put it on a resume.
= false
> The next question will be “How did you lead it?” Say what you did that afternoon. It’s enough.
@choose which-first resume own
A shop wants someone who’s good with customers. You’ve done three things.
? Which goes nearest the top?
= Took orders at a festival stand
- Won second place at a chess tournament ~ Good to have on there. It isn’t about customers.
- Finished an online course in video editing ~ That would lead for a job with videos.
- Took care of a neighbor’s cats in July ~ It shows you can be trusted. The stand fits better.
> They may only read the first few lines. Put the match there.
@predict same own
Someone sends one resume, unchanged, to a pool, a bakery and a computer shop.
? What does each reader see?
= A page that isn’t quite about them
- Someone with wide interests ~ Maybe. It’s more work to see that than a busy reader will do.
- Nothing odd, since it’s true ~ It’s true, and most of it isn’t what they asked about.
< Each has to hunt for the part that fits.
> Move three lines and it’s a different page. Ten minutes a job is worth it.
@wrong fix resume own
| First try | Second try
| Did the lights for a play | Ran the lights for 5 shows
| Helped my aunt’s shop online | Put 80 items in my aunt’s online shop
| Made an app | Passionate app visionary
| Coached kids | Coached 9 kids at Saturday soccer
? Which line got worse?
- Did the lights for a play ~ Better: a stronger verb, and a size.
- Helped my aunt’s shop online ~ Better: you can picture the work.
= Made an app
- Coached kids ~ Better: how many, and when.
> “Made an app that 40 classmates use for homework” would have been the fix.`,
  }),
  skill({
    id: 'life.do.interview', title: 'An interview, and who’ll speak for you', facts: 'interview reference own',
    idea: '“Tell me about a time when…” has a shape: what was going on, what you had to do, what you did, and how it came out. Most of your answer is the third part. A real example beats a list of good qualities. Have two questions of your own ready. For references, ask people before you give their names, and choose ones who’ve seen you work, not family or friends. Then send a short thank-you within a day.',
    hint: 'What was going on, what you had to do, what you did, how it came out.',
    example: `“Our robot’s arm broke an hour before a match.
I had to get it working or we’d forfeit.
I took a bracket off the practice robot, cut it down and bolted it on.
It held for all three matches.”
> One line each for the first two, more for the third, and one for the end.
> It says “I” for the part that was theirs.`,
    items: `
@order star interview
“Tell me about a time you solved a problem.” Put this answer in order.
? What comes first?
+ “We’d sold 80 tickets for a room that holds 60.”
+ “It was my job to find a way to fit everyone.”
+ “I called the school next door and got their hall for free.”
+ “All 80 people came, and nobody had to stand.”
> What was going on, the job, what you did, how it came out.
@wrong vague interview own
“How do you handle a mistake?”
? Which answer gives them the most to go on?
- “I’m very careful, so I don’t make many.” ~ It ducks the question, and they’ve heard it before.
- “I just stay positive and keep going.” ~ It could be anyone, about anything.
- “It depends on the mistake, really.” ~ True, and then it stops.
= “I gave out a wrong date once. I called all nine people that night.”
> One small true thing says more than three good words about yourself.
@choose weakness interview
“What’s something you’re not good at?”
? Which answer works best?
= “Speaking in groups. I ask one question a meeting now.”
- “Honestly, I can’t think of one right now, sorry.” ~ It sounds like you haven’t looked, or won’t say.
- “I work too hard, and I care too much about it.” ~ That’s a boast in disguise, and it shows.
- “I’m late a lot, and I forget things as well.” ~ Honest, and it stops there. What are you doing about it?
> A real one, and what you’re doing about it.
@all ask-them interview
? “Do you have any questions for us?” Which of these are good ones?
= “What would a good first month look like?”
= “What’s the hardest part of the job?”
= “What happens next, after today?”
- “How soon could I get a raise?” ~ Save it for when they’ve offered you the job.
- “No, I think you’ve covered it all.” ~ A question shows you’ve been thinking about working there.
> Have more ready than you need. Some get answered along the way.
@sure one-reference reference
? It’s fine to give someone’s name as a reference and tell them afterward.
= false
> Ask first. Then the call doesn’t surprise them, and they’ve had time to think of something good to say.
@all who reference
? Who makes a good reference?
= A coach you had for two years
= A neighbor whose yard you looked after
= The teacher who runs your club
- Your older cousin ~ Family is on your side. They know that, so it doesn’t count for much.
- Your best friend ~ They like you too much to be believed.
> Someone who’s seen you show up and do the work, and isn’t family.
@choose send-them reference
Your teacher has said yes to being a reference.
? What’s most helpful to send?
= The job description and your resume
- A list of nice things to say about you ~ They’ll say what they’ve seen. Give them the job, not a script.
- Your grades for the last two years ~ The caller won’t ask a reference for those.
- Nothing, so it sounds natural ~ They could end up praising your chess for a job in a kitchen.
> Now they can talk about the parts of you that fit this job.
@wrong prepare interview own
? Who’s gotten ready the wrong way?
= “I learned my answers word for word.”
- “I practiced out loud with my brother.” ~ Good. It’s different from practicing in your head.
- “I read about the shop first.” ~ Good. It shows, and it gives you questions.
- “I have three stories I could use.” ~ Good. Three will cover most questions.
> Lose one word of a script and you lose it all. Know the story, not the sentence.
@sure thanks interview reference
? A short thank-you message after an interview is best sent within a day.
= true
> Two or three lines. Thank them, name one thing you talked about, and say you’d like the job.
@order day interview own
? It’s the day of the interview. Put these in order.
+ Leave early enough that missing one bus wouldn’t matter
+ Get there about ten minutes ahead
+ Turn off your phone before you go in
+ Send a thank-you that evening
> Early by a little is calm. Early by an hour is awkward for everyone.
@predict we own
Someone tells a good story about a science fair. Every sentence starts with “We”.
? What does the interviewer still not know?
= What this person did
- Whether the project was any good ~ A good story says so, whoever’s in it.
- Whether they like working in a team ~ Maybe not for sure. But the bigger blank is what this person did.
< The next question is, “And what was your part?”
> Give the team its credit, then say “My part was…”
@wrong length own
“Tell me about yourself.”
? Which start will lose them?
- “I’m in tenth grade, and I fix bikes.” ~ Short, and now they can ask about the bikes.
= “I was born on a Tuesday, in a hospital that’s since closed.”
- “I like making things. Last month it was a kite.” ~ It’s got something to ask about.
- “I run the snack bar at our club, so your ad caught my eye.” ~ It gets to why you’re here in one line.
> They mean the parts that have to do with this job. Half a minute is plenty.`,
  }),
  skill({
    id: 'life.do.fine-print', title: 'What a lease, a warranty or a form is saying', facts: 'warranty lease lease-share own',
    idea: 'Any form comes down to a few questions. What do I get? What do I owe? How long? How does it end? What if something goes wrong? Read for those, and most of the page is packing. Watch for “not covered”, “renews automatically”, and “jointly and severally”, which means that any one of you can be asked for all of it. If someone promises you a thing that isn’t on the paper, ask for it in writing before you sign.',
    hint: 'What do I get, what do I owe, how long, how does it end, and what if it goes wrong?',
    example: `“Renews for one year unless either party gives written notice 60 days before the end date.”
> How long: another whole year, if nobody says anything.
> How it ends: in writing, two months ahead.
> So the date to put in your calendar isn’t the last day. It’s 60 days before.`,
    make: {
      number: [
        ['jointly', (r) => {
          const n = r.pick([2, 3, 4]), each = r.pick([400, 450, 500, 550, 600]), rent = n * each
          return {
            scene: { text: [`You and ${n === 2 ? 'a friend' : n === 3 ? 'two friends' : 'three friends'} sign one lease, “jointly and severally”. The rent is ${usd(rent)} a month, split evenly. One month, nobody but you can pay.`] }, ask: 'What’s the most the landlord can ask from you for that month?', num: { value: rent, unit: '$', places: 0 },
            slips: [[each, 'That’s your share between friends. The lease says any one of you can be asked for all of it.'], ...(n > 2 ? [[rent - each, 'That’s what’s missing if yours is paid. The most is the whole rent.'] as const] : [])],
            why: `“Severally” means each of you owes the whole ${usd(rent)}. Getting it back from a friend is between you and them.`, look: 'What does “severally” let the landlord do?',
          }
        }],
        ['whole-lease', (r) => {
          const rent = r.pick([700, 800, 900, 1100, 1200]), months = r.pick([9, 12]), dep = r.pick([300, 500, 600])
          return {
            scene: { rows: [['Rent', `${usd(rent)} a month`], ['Term', `${months} months`], ['Deposit, back at the end if nothing’s broken', usd(dep)]] }, ask: 'You stay to the end and break nothing. What does it cost in all?', num: { value: rent * months, unit: '$', places: 0 },
            slips: [[rent * months + dep, 'The deposit comes back, so it isn’t part of the cost.'], [rent * months - dep, 'The deposit isn’t a discount. You paid it, and it comes back.'], [rent, 'That’s one month.']], why: `${usd(rent)} × ${months} = ${usd(rent * months)}. The deposit goes out and comes back.`,
          }
        }],
      ],
      choose: [['ends', (r) => {
        const m = r.int(0, 11), long = r.pick([6, 9, 18]), y = r.pick([2025, 2026]), day = r.int(3, 26), at = (n: number) => { const t = y * 12 + m + n; return `${MONTHS[t % 12]} ${day}, ${Math.floor(t / 12)}` }
        return {
          scene: { rows: [['Bought', at(0)], ['Warranty', `${long} months from the day you buy it`]] }, ask: 'When does it run out?',
          options: [good(at(long)), opt(at(long === 18 ? 8 : 12), long === 18 ? 'That’s 8 months. It says 18.' : `That’s a whole year. It says ${long} months.`), opt(at(long + 1), 'One month too far.'), opt(at(long - 1), 'One month short.')],
          why: `${long} months after ${at(0)} is ${at(long)}.`, look: 'Count the months on your fingers from the one after.',
        }
      }]],
    },
    items: `
@wrong promise lease own
You’re about to sign. The agent says, “Don’t worry, we’re putting in a new stove.” The lease doesn’t mention one.
? Who’s got it right?
- “They said it in front of both of us.” ~ In a year it’s your memory against theirs.
- “It’s only a stove. Let it go.” ~ It’s a line of ink now, or a stove you buy yourself later.
= “Could you add that to the lease?”
- “I’ll remind them after I move in.” ~ By then you’ve got nothing to hold them to.
> If it matters, it goes on the paper. People who mean it don’t mind.
@all look-for warranty
? You’re reading a warranty. Which lines matter most?
= How long it lasts
= What isn’t covered
= Who pays for shipping it back
= Whether they fix it, replace it, or give your money back
- How proud they are to serve you ~ That isn’t a promise about anything.
> Four lines out of two pages. If a part isn’t on the list, take it that it’s not covered.
@sure read-first warranty
? In the U.S., a store has to let you read the written warranty on anything over $15 before you buy it.
= true
> Online too. So you can check what it covers while you still have the money.
@choose extended warranty
At the register: “Would you like two years’ extra protection for $40?”
? What’s worth finding out first?
= What the free warranty already covers
- Whether most people say yes ~ That’s about them. It isn’t what you’d get.
- How long the store has sold it ~ An old plan can still cover very little.
- Whether today’s the last day for it ~ A deadline doesn’t make it worth more.
> The two can cover the same things for the same time. Then you’re paying twice.
@sure deposit-photos lease-share lease
? On the day you move in, taking photos of every scratch can help you get your deposit back.
= true
> Without them, nobody can tell an old scratch from a new one. Send a copy the same day, so there’s a date on it.
@wrong form own
| The form asks | What someone wrote
| Date | Today’s
| Emergency contact | Their own name
| Allergies | None that I know of
| Name, as on your ID | Their full name
? Which box needs to be fixed?
- Date ~ The day you fill it out is what’s wanted.
= Emergency contact
- Allergies ~ Better than a blank, which could mean you missed it.
- Name, as on your ID ~ The full one, not a nickname.
> It’s who to call if you can’t answer. So it has to be somebody else.
@order sign lease own
Someone hands you a four-page agreement. Put these in order.
? What comes first?
+ Read it all, and mark what you don’t understand
+ Ask about each mark
+ Get any changes written in
+ Sign, and keep a copy
> “I’d like to take it home and read it” is a normal thing to say. Watch out for anyone who minds.
@choose renews own
A gym’s form says: “Renews monthly until canceled in writing.”
? You stop going in May. What happens in June?
= They charge you again
- It ends, since you’ve stopped going ~ They don’t go by whether you show up.
- They call to ask if you’re coming back ~ It says what they need: something in writing from you.
- It ends when your card runs out ~ It might, with a fee on top. That isn’t canceling.
> “Until canceled” means it never ends by itself.
@all not-covered warranty own
Your headphones have a one-year warranty against “defects in materials and workmanship”.
? Which of these does it likely cover?
= One side goes silent after a month of normal use
= A seam splits by itself
- You sat on them ~ That’s an accident, not a fault in how they were made.
- Your dog chewed the cord ~ The cord was fine until the dog.
> A defect is something wrong with the thing. What happens to it later is another matter.`,
  }),
  skill({
    id: 'life.do.accounts', title: 'Your mail, files and passwords', facts: 'password backup sync filename mail own',
    idea: 'For passwords, long beats fancy: 15 characters or more, and a few random words will do. Use a new one everywhere, since one leak opens every place that shares it. Let a password manager remember them, and turn on the second step. Start file names with the date, year first, and they sort themselves. Keep three copies of what you can’t lose, one of them somewhere else. Syncing doesn’t count as a copy: delete it here, and it’s gone there.',
    hint: 'Long and different everywhere. Three copies. Year first in the file name.',
    example: `| Password | sofa-comet-pickle-ferry (don’t use this one)
| File | 2027-02-14_history_essay_v2
| Copies | Laptop, a drive in a drawer, and online
> Four random words are long and easy to type. This one’s been printed here, so it’s spent.
> If the laptop falls in a lake, there are still two.`,
    items: `
@wrong strongest password
? Which of these passwords would hold up best?
- P@ssw0rd! ~ Everyone swaps those same letters, and guessing programs know it.
- Biscuit2014 ~ A pet and a year. It’s short, and people who know you could guess it.
- Tr7$kQ ~ Random, and only six characters. Too short.
= lantern-gravel-otter-maple
> Length matters most. Four random words come to 26 characters, and you can remember them.
@sure symbols password
? A short password with symbols and numbers is stronger than a long one made of plain random words.
= false
> Every extra letter makes far more guesses. The U.S. standards agency no longer says you need symbols.
@predict leak password
A game site gets broken into, and its passwords leak. You used the same one for your email.
? What’s at risk?
= Your email too
- Just the game ~ They try the same name and password on hundreds of other sites.
- Nothing, if you hardly played ~ They don’t care how much you played. The password still works.
< Someone tries it on your email, and it opens.
> And from your email, they can reset the rest. That one most of all needs a password of its own.
@all change password own
? When do you need to change a password?
= The site says it’s been leaked
= You typed it into a page that turned out to be fake
= You’ve used it on another site as well
- It’s been three months ~ If it’s long and nobody else has it, it’s still good.
> Change it for a reason, not for a date.
@order sorts filename
? Your computer sorts by name. What order do these land in?
+ 2026-11-30_lab
+ 2027-01-08_lab
+ 2027-02-14_lab
+ 2027-10-02_lab
> Year, month, day, with a zero in front of small numbers. Then by name is also by date.
@wrong names filename own
? Which file will be hardest to find in a year?
- 2027-03-02_bio_cell-diagram ~ When, what class, what it is.
- 2027-03-02_bio_cell-diagram_v2 ~ When, what, and that it’s the second try.
= final FINAL use this one
- 2027-05-11_resume_garden-shop ~ When, and for which job.
> There are always two called “final”. Numbers never argue about which came last.
@sure sync sync
? If your files sync to the cloud, deleting one by accident on your laptop can’t hurt, since the cloud has it.
= false
> Syncing copies what you do, mistakes included. Many services keep deleted files for a while, so look there quickly.
@all three backup own
? You’ve got a year of photos on your laptop. Which of these make them safer?
= A copy on a drive that stays in a drawer
= A copy online
= Opening the copy once, to see that it works
- A second folder on the same laptop ~ If the laptop goes, both folders go.
> Three copies, on two kinds of thing, with one somewhere else.
@choose subject mail
You’re writing to a teacher about getting two more days for an essay.
? What goes in the subject line?
= History essay: two more days?
- Hi! ~ They can’t tell what it’s about, or if it can wait.
- URGENT please read this!!! ~ It says how you feel, and not what you need.
- A question about something from class ~ Which class, and what about it?
> The subject alone tells them what it is. They could answer it from a phone.
@order email mail own
? Put an email to someone you don’t know well in order.
+ Hello, and their name
+ Who you are, in one line
+ What you’d like, and by when
+ Thanks, and your name
> They know who and what in the first ten seconds. The rest is detail.
@sure second-step password
? With a second step turned on, someone who has your password still can’t get in with it alone.
= true
> They’d need your phone or your key as well. Start with your email.
@wrong inbox own
There are 900 emails in the inbox.
? Which plan is most likely to work by next month?
= “I’ll file the old ones in one folder, and start clean today.”
- “I’ll answer all of them this weekend.” ~ Most don’t need an answer. By Sunday there are 940.
- “I’ll make 30 folders, one for each kind.” ~ Then every email is a decision. Search finds things faster.
- “I’ll open each one and mark it unread.” ~ Then nothing’s moved, and it took all evening.
> The old ones are still there if you search. From now on it’s only today’s.`,
  }),
  skill({
    id: 'life.do.week', title: 'Planning a week, and starting a habit', facts: 'planning ifthen habit own',
    idea: 'People guess short. In one study, students thought their thesis would take 34 days, and it took 56. So ask how long it took last time, and plan on that. Put in what’s fixed, then the big things, and leave some empty. For a habit, name the moment and the place: “When I’ve put my bag down, I’ll fill my water bottle.” Plans like that work better than “I’ll drink more water.” And missing a day doesn’t undo it.',
    hint: 'Go by last time. Leave some empty. For a habit: when this happens, I’ll do that.',
    example: `| Hope | “I’ll practice guitar more.”
| Plan | “When my plate’s in the sink, I’ll play one song.”
> The plan has a moment you can’t miss, and a thing small enough to start.
> If one night doesn’t happen, there’s a plate in the sink tomorrow too.`,
    make: {
      number: [
        ['last-time', (r) => {
          const guess = r.pick([20, 30, 40, 60]), k = r.pick([1.5, 2]), past = guess * k, next = r.pick([40, 60, 80, 100].filter((x) => x !== guess))
          return {
            scene: { rows: [['Last essay, your guess', `${guess} minutes`], ['Last essay, really', `${past} minutes`], ['This essay, your guess', `${next} minutes`]] }, ask: 'Say this one takes as many times your guess as the last one did. How many minutes is that?', num: count(next * k, 'minutes'),
            slips: [[next, 'That’s the guess. Last time the guess came out short.'], [next + past - guess, `That adds the same ${past - guess} minutes. Go by how many times as long it took, not by how many minutes more.`]],
            why: `It took ${num(k)} times the guess, and ${next} × ${num(k)} = ${next * k}.`, look: `How many times ${guess} is ${past}?`,
          }
        }],
        ['left', (r) => {
          const day = r.pick(['Saturday', 'Sunday']), total = r.pick([8, 9, 10]), a = r.pick([1, 1.5, 2]), b = r.pick([1, 1.5]), c = r.pick([2, 2.5, 3]), right = total - a - b - c
          return {
            scene: { rows: [[day, `${total} hours, not counting sleep and meals`], ['Practice', `${num(a)} hour${a > 1 ? 's' : ''}`], ['Chores', `${num(b)} hour${b > 1 ? 's' : ''}`], ['Project', `${num(c)} hours`]] }, ask: 'How many hours aren’t spoken for yet?', num: count(right, 'hours', placesOf(right)),
            slips: [[a + b + c, 'That’s what’s taken. Take it off the whole day.'], [total - c, 'That leaves out practice and chores.']], why: `${total} − ${num(a)} − ${num(b)} − ${num(c)} = ${num(right)}. Nothing says they need filling.`,
          }
        }],
      ],
    },
    items: `
@wrong habit-line ifthen
Four people want to stretch more.
? Whose plan is most likely to happen?
- “I’m going to be a person who stretches.” ~ When, though?
= “When the kettle’s on, I’ll stretch until it boils.”
- “I’ll stretch every day from now on, somehow.” ~ “Somehow” is the part that needs a plan.
- “I’ll stretch whenever I have a free moment.” ~ Free moments fill up by themselves.
> A moment that comes anyway, and what you’ll do in it. That’s the whole trick.
@sure guess-short planning
? Asked how long a big job will take, most people guess too long, just to be safe.
= false
> In the study with the 34 days and the 56, fewer than a third finished by the day they’d named.
@choose best-guess planning own
You have to write a report. The last two took you 5 hours and 6 hours.
? What’s your best guess for this one?
= Between 5 and 6 hours
- 3 hours, since you know how now ~ You probably thought that last time too.
- 2 hours, if nothing goes wrong ~ Something small usually does. Both other times took more than twice that.
- 10 hours, to be really safe ~ Neither of those came anywhere near 10.
> What it took is better evidence than how it feels from here.
@order week own
You’re laying out next week. Put these in order.
? What goes in first?
+ What’s fixed: school, practice, the dentist
+ The one or two big things that matter most
+ Small things, in the gaps
+ A look at it all, to check there’s some empty space
> Fill it with small things first, and the big ones never fit.
@sure miss-a-day habit
? If you miss one day of a new habit, you’re back to the beginning.
= false
> In a study of people building habits, one missed day made no real difference. Pick it up at the next chance.
@all sixty-six habit
? What did a study find about how long it takes until something feels automatic?
= It was about two months on average
= It was very different from person to person
- It’s the same number of days for everyone ~ It ran from 18 days to 254.
- After three weeks it’s done ~ People repeat that a lot. The study didn’t find it.
> So if it still takes effort after a month, nothing’s wrong with you or with the plan.
@wrong too-full own
| Tuesday | Someone’s plan
| 4:00 to 5:00 | Math, across town from school
| 5:00 to 6:00 | Swimming, back at school
| 6:30 to 7:00 | Dinner
| 7:00 to 7:30 | Nothing
? Which part of this can’t work?
- 4:00 to 5:00 ~ An hour is an hour. It’s what comes next that’s the trouble.
= 5:00 to 6:00
- 6:30 to 7:00 ~ That one’s fine, and there’s half an hour before it.
- 7:00 to 7:30 ~ That isn’t a hole. That’s where the day catches up.
> Getting across town takes time, and it isn’t on the page. Put the trip in as well.
@choose cue ifthen own
You keep forgetting to take your library books back.
? Which is the best reminder?
= The books in front of the front door
- A promise to yourself at breakfast ~ By lunch it’s one of twenty things you’re holding.
- Writing it in a notebook you rarely open ~ It has to find you. You won’t go and look for it.
- Asking yourself each evening ~ That means remembering to remember.
> It shows up at the moment you need it, in the place you need it.
@order tiny ifthen own
You’d like to keep your room neater. Put these in order.
? What comes first?
+ Pick a small thing, like clearing the chair, and a daily moment, like brushing your teeth
+ Say it as one line: “When I’ve brushed my teeth, I’ll clear the chair”
+ Do it tonight, and see if the moment was a good one
+ If the moment was a bad one, change it
> It’s the moment that gets changed, not the habit. Clearing the chair may fit better right after school.
@predict packed own
Every hour of Saturday has something in it. At ten, a friend’s ride falls through and you go to get them.
? How does the rest of the day go?
= Everything after it runs late
- You catch up by lunch ~ With what? There isn’t a spare minute in it.
- Nothing changes, since you planned well ~ The plan had no room for a day with other people in it.
< One surprise pushes the whole line.
> An empty hour isn’t wasted. It’s what keeps a surprise from costing you the whole day.`,
  }),
] }
