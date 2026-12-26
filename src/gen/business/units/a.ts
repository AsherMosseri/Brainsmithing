// Finding a problem: one worth solving, what people really did about it, what
// they're buying when they buy, and starting with what you've got. The people
// and shops are made up. The milkshakes are real, and have their sources.

import { count, good, opt, skill, usd, type Unit } from '../../plain/kit.ts'

export const FINDING: Unit = { title: 'Finding a problem', skills: [
  skill({
    id: 'biz.problem', title: 'A problem worth solving', facts: 'market interviews own',
    idea: 'An idea is a guess. A problem is a better place to start. Look for one that comes back often, costs people time or money, and that they already try to fix, even badly. A messy spreadsheet, a wall of sticky notes, someone paid to do it by hand: those are good signs. If nobody does a thing about it today, ask why. It may bother you more than it bothers them.',
    hint: 'How often does it happen, what does it cost, and what do they do about it now?',
    example: `| Swim coach writes lane lists by hand | 5 times a week, 20 minutes each, in a spreadsheet that breaks
| Wet umbrellas drip in the hall | Now and then. Nobody has even put down a mat.
> The coach already pays for that problem: 100 minutes a week.
> The drip is real. But if a mat is too much trouble, an umbrella gadget will be too.`,
    make: {
      number: [
        ['hours-lost', (r) => {
          const [who, what] = r.pick([['A band teacher', 'chasing missing permission slips'], ['A baker', 'copying orders from texts onto paper'], ['A soccer coach', 'working out who can give whom a ride'], ['A librarian', 'matching returned headphones to names']] as const)
          const m = r.pick([10, 15, 20, 25, 30]), n = r.int(2, 6), w = r.pick([12, 24, 36]), all = m * n * w / 60
          return { scene: { text: [`${who} spends ${m} minutes ${what}, ${n} times a week.`] }, ask: `Over ${w} weeks, how many hours does that take?`, num: count(all, 'hours'), slips: [[m * n * w, 'That’s in minutes. Divide by 60.'], [m * w / 60, `That’s for once a week. It happens ${n} times.`]], why: `${m} × ${n} × ${w} = ${(m * n * w).toLocaleString('en-US')} minutes, or ${all} hours. A small job done often is a big one.` }
        }],
      ],
      predict: [
        ['small-often', (r) => {
          const big = r.pick([45, 60, 90, 120]), m = r.int(2, 6), n = r.pick([3, 4, 6]), small = m * n * 5 === big ? m + 1 : m, week = small * n * 5, often = week > big
          return { scene: { rows: [['At a repair shop', 'How long, how often'], ['Counting the stock', `${big} minutes, once a week`], ['Hunting for the right part', `${small} minutes, ${n} times a day, 5 days a week`]] }, ask: 'Which one eats more of the week?', options: [often ? opt('Counting the stock', `It’s ${big} minutes in one go, so it feels bigger. Add up the hunting.`) : good('Counting the stock'), often ? good('Hunting for the right part') : opt('Hunting for the right part', `It happens a lot, and still comes to only ${week} minutes.`)], then: `Counting takes ${big} minutes a week. Hunting takes ${small} × ${n} × 5 = ${week}.`, why: 'Multiply before you pick. How a problem feels and what it costs can be far apart.' }
        }],
      ],
    },
    items: `
@all signs interviews
You ask people at a plant shop about their houseplants.
? Which answers show a problem that’s already costing them something?
= “I set three alarms a week, and still forgot the fern.”
= “I pay my neighbor’s kid $10 to water when I’m away.”
- “An app for that? Cute idea!” ~ Kind words about your idea. Nothing about their life.
- “I guess plants can be hard.” ~ Too general to be about them. Nothing happened in it.
- “I’d love it if they watered themselves.” ~ So would anyone. Wishing is free.
> They’ve spent time or money on it already. That’s stronger than any compliment.
@all ask-of-problem market
You think you’ve found a problem. Which of these are worth finding out before you build?
? Pick each one that could change your mind.
= How many people have it
= What they use for it now
= What they pay for that
- Which color your logo will be ~ No answer to that makes the problem bigger or smaller.
- What the thing will be called ~ It can wait. A name won’t tell you if anyone needs it.
> If few have it, or what they use is fine, you’ve saved yourself months.
@wrong weakest own
A student wants to sell to the drama club.
? Which finding is the weakest reason to start?
- They lost costumes in three of their last four shows. ~ It keeps coming back. That’s a good sign.
- Someone spends each Friday sorting them. ~ They’re paying in hours already.
= Everyone said a costume app sounded cool.
- They bought labels, and the labels fell off. ~ They paid to fix it, and it’s still broken. A very good sign.
> “Cool” costs nothing to say. The rest is about what happened and what it cost them.
@wrong whose own
? Which line describes a solution, not a problem?
- “Half the club’s emails don’t get read.” ~ A problem. It doesn’t say how to fix it.
- “New members can’t find the room.” ~ A problem, and an easy one to go and watch.
- “We pay $60 for posters that people walk past.” ~ A problem, with a price on it.
= “The club needs an app.”
> Start from the app and you’ll build an app. Start from the room, and it might be a sign on the door.
@choose best-first own
You could spend a week on one of these.
? Which problem gives you the best chance of someone paying?
= The bike shop types each order in twice, all day
- The mayor’s website looks old ~ It may bother you. Who’d pay to have it changed, and what does it cost them now?
- People could be a bit more organized ~ That’s everyone and no one. You couldn’t go and watch it happen.
- Your cousin once lost a library card ~ Once is a story. It may not happen again for years.
> It has a who, a how often, and a cost. You could go in and watch it tomorrow.
@choose nobody-fixes own
A problem bothers you a lot. You ask ten people who have it, and none of them does a thing about it.
? What does that most likely mean?
= It doesn’t bother them much
- They’re waiting for your product ~ If it hurt, they’d have tried something already, even something clumsy.
- They didn’t understand you ~ One might not. Ten is a pattern.
- You’ve found a huge open market ~ An empty street can mean no shops yet, or no one walking by.
> What people do about a thing is the best measure of how much it hurts.
@order narrow market
You’d like to help local restaurants, and don’t know how yet.
? Put these in order.
+ Watch and ask, at three or four of them
+ Write down the trouble that came up most
+ Find out what they do about it today
+ Sketch something that beats what they do today
> What you’re up against is today’s way of coping, so you need to know it before you sketch.
@order hurts own
? From the weakest sign of a problem to the strongest, put these in order.
+ “That would be nice to have.”
+ “It happened again last week, and I was annoyed.”
+ “I spent my whole Sunday working around it.”
+ “I spend my Sundays on it, and I’ve paid two people to fix it.”
> Each one costs them more: a word, a mood, a day, then many days and money.`,
  }),
  skill({
    id: 'biz.past', title: 'Ask what they did, not what they’d do', facts: 'interviews hypothetical postit own',
    idea: '“Would you use this?” is an easy question to say yes to. People like to be kind, and they don’t know what they’ll do next month. They do know what they did last week. So leave your idea in your pocket and ask about their life: when did this last happen, what did you do, what did that cost you? A true story you didn’t expect beats twenty people saying “sure”.',
    hint: 'Turn “would you” into “when did you last”.',
    example: `| You ask | They say
| “Would you use an app to split bills?” | “Oh, definitely!”
| “When did you last split a bill?” | “Friday. We used the calculator, and it took a minute.”
> The first answer made you happy. The second one told you something.
> Now you know what you’d have to beat: one minute, for free.`,
    make: {
      number: [
        ['said-did', (r) => {
          const n = r.pick([20, 30, 40, 50]), said = r.pick([60, 70, 80]) * n / 100, did = r.pick([10, 20, 30]) * n / 100
          return { scene: { text: [`${n} people are asked, “Would you come to a Saturday coding club?” ${said} say yes. On Saturday ${did} come.`] }, ask: 'What percent of the ones who said yes came, to the nearest percent?', num: count(Math.round(did / said * 100), '%'), slips: [[Math.round(did / n * 100), `That’s out of all ${n}. The question is about the ${said} who said yes.`], [Math.round(said / n * 100), 'That’s how many said yes.']], why: `${did} ÷ ${said} is ${did * 100 % said ? 'about ' : ''}${Math.round(did / said * 100)}%. Nobody lied. Saying yes was easy, and Saturday came.`, look: 'The ones who said yes are the whole here.' }
        }],
      ],
      sure: [
        ['chairs', (r) => {
          const k = r.pick([2, 3, 4, 5]), come = r.int(4, 15), yes = come * k, chairs = come + r.pick([-3, -2, 2, 3, 5])
          return { ask: `${yes} people say they’ll come. If 1 in ${k} of them does, ${chairs} chairs are enough.`, truth: chairs >= come, look: 'Work out how many come before you count chairs.', why: `${yes} ÷ ${k} = ${come} people.${chairs >= come ? ' A yes is easier to give than a Saturday.' : ` ${come - chairs} of them would be standing.`}` }
        }],
      ],
    },
    items: `
@all good-questions interviews
You want to help people who bake bread at home.
? Which questions are worth asking?
= “Tell me about the last loaf that went wrong.”
= “What have you tried so far to fix it?”
= “Who else do you know who bakes?”
- “Would you pay for a bread helper?” ~ They’ll guess, and be nice about it.
- “Don’t you hate it when bread won’t rise?” ~ That tells them what to say.
> Ask for the last time, and you get a real day with real trouble in it.
@all leading interviews
? Which questions push people toward the answer you want?
= “Wouldn’t it be great to have this on your phone?”
= “How much time would our app save you?”
- “How do you do it now?” ~ It could go anywhere, so you’ll learn something.
- “Which part takes the longest?” ~ It could be any part. The answer’s theirs.
> A question with your idea inside it gets your idea back.
@wrong rewrite interviews
A friend is going to talk to dog walkers.
? Which question needs changing?
- “How did you get your last three clients?” ~ It’s about what happened. Good.
- “What went wrong the last time you were ill?” ~ One real day. Good.
= “Would you use a site that finds you clients?”
- “What do you pay for now, to run this?” ~ What they pay for shows what they care about.
> “How do you find clients now?” gets at the same thing, and the answer will be true.
@wrong heard own
You talked to a tutor for twenty minutes.
? Which note is worth the least?
- Has 14 students, and texts each one on Sundays. ~ A fact, with a number. Keep it.
- Paid for a scheduling tool in May. Stopped in June. ~ Gold. Go back and ask why.
- Missed two lessons in the fall by mixing up times. ~ It happened, and it cost something.
= Said the idea is brilliant and to keep going!
> It’s nice to hear. It just isn’t about tutoring.
@choose turn-around interviews
Someone says, “I’d totally buy that.”
? What’s the most useful thing to say next?
= “How do you deal with it today?”
- “Great! Can I quote you?” ~ You’d be quoting a guess.
- “Would your friends buy it too?” ~ Now it’s a guess about somebody else’s guess.
- “What’s your favorite thing about it?” ~ It turns the talk back to you. You came to hear about them.
> It takes them from what they might do to what they do. If they do nothing about it, the “totally” weighs less.
@order talk interviews
You’ve got fifteen minutes with someone who runs a food truck.
? Put these in order.
+ Thank them, and say you want to learn, not sell
+ Ask for the story of their last bad day
+ Dig into it: “And then what did you do?”
+ Say back what you heard, and let them fix it
+ Ask who else you could talk to
> The story comes first and the digging needs a story. You check what you heard before you ask a favor.
@sure hypothetical hypothetical
? In studies that compared the two, people usually said they’d pay more than they really paid.
= true
> Over 28 studies, the typical gap was about a third more. Talk is cheaper than money.
@sure samples postit
? Post-it Notes sold well from their first test, before anyone handed out samples.
= false
> The first test cities gave mixed results. Then samples went straight to people in Boise, Idaho, and about 90% of those who tried them said they’d buy them.
@sure mind-reader own
? If a friend says they love your idea, that shows the problem is a real one.
= false
> It shows they’re your friend. Ask when they last had the problem.`,
  }),
  skill({
    id: 'biz.selling', title: 'What you’re really selling', facts: 'milkshake own',
    idea: 'People don’t buy a drill because they want a drill. They want a shelf on the wall. Whatever you make, someone picks it to get something done: to save an hour, to look prepared, to stop worrying. Find that, and three things get easier. You know what to say about it. You know what to leave out. And you know what you’re up against, which is whatever else gets the same thing done.',
    hint: 'What gets done in their day because of it? And what else could do that?',
    example: `| What it is | A phone reminder for pills
| What it does | Rings at 8 a.m.
| What they’re buying | Not having to wonder, “Did I take it?”
| What it’s up against | A plastic box with the days on it, for $4
> Nobody wants a thing that rings. They want to stop wondering.
> The real rival isn’t another app.`,
    items: `
@all really-buy own
A student edits videos for a small gym.
? Which of these is the gym really paying for?
= New members who saw the video
= Not having to learn editing
- Smooth transitions ~ That’s how it’s made. The gym couldn’t say why it matters.
- A file in high resolution ~ Sharp is good. Nobody lies awake wanting a file.
- The newest editing program ~ That’s your tool, and it’s of no use to them.
> Say it the way the owner would tell a friend: “I got six new members, and I didn’t have to touch it.”
@all rivals milkshake
A place sells smoothies to people on their way to work.
? Which of these is it up against, for those people?
= A banana from home
= A bagel from the shop next door
= Skipping it, and being hungry at ten
- A fancy dinner across town ~ Nobody chooses between that and something for the bus.
> Anything that gets them to lunch is a rival, and doing nothing is one too.
@wrong for-them own
You’re writing one line for a poster about your lawn service.
? Which line is about you and not about them?
- “Come home to a cut lawn on Friday.” ~ It’s about their Friday.
- “No mower? You don’t need one.” ~ It takes a chore and a cost away from them.
= “We use a 21-inch mower with a steel deck.”
- “Rained out? We come the next dry day.” ~ It takes a worry away.
> The mower matters to whoever pushes it. They see the grass.
@wrong cut-this own
A tutoring page has four lines. One has to go.
? Which one does the least for a worried parent?
- “You’ll get a note after each lesson.” ~ It answers “Is this working?”
- “First lesson free, so you can see if it fits.” ~ It takes away the risk.
- “We start with the last test, and what went wrong.” ~ It shows there’s a plan.
= “Our site was built with the latest tools.”
> It’s true, and it helps nobody pass algebra.
@choose drill own
A shop sells good raincoats, and most buyers are people with dogs.
? Which line gets closest to what they’re buying?
= “Walk the dog in any weather.”
- “Three layers, sealed seams.” ~ That’s how it works. It’s the proof for a claim you haven’t made yet.
- “Our best coat yet.” ~ Better than your other coats? They don’t own those.
- “Established by people who care.” ~ It’s about the shop, and any shop could say it.
> It puts them in the coat, on the walk, dry.
@choose milkshake milkshake
A restaurant asked customers how to make its milkshake better, and made the changes. Sales didn’t move. Then someone watched who bought them.
? What did the watching show?
= Many were for a long, dull drive
- Most buyers were small children ~ That’s what you’d guess. Many were adults on the way to work.
- People wanted more flavors ~ They’d said things like that when asked. It hadn’t helped.
- The price was too high ~ Nothing pointed to the price.
> About four in ten were bought early in the morning. A thick shake lasts, fills you up, and leaves a hand for the wheel.
@sure rival-app own
? The biggest rival of a new to-do app can be a piece of paper.
= true
> It’s free, it’s fast, and they already know how it works. Your app has to beat that first.
@sure features own
? The more features you list, the clearer it is what someone’s getting.
= false
> They have to work out for themselves what each one does for them. Most won’t.
@order feature-to-want own
You start with a feature: “It works without a signal.”
? Turn it into something people want, one step at a time.
+ Ask, “So what does that let someone do?”
+ Write that down: “Use the map deep in the woods.”
+ Ask, “And why does that matter to them?”
+ Write that down: “Get home before dark.”
> Ask “so what?” until you reach something they’d say themselves. Two times is often enough.
@order inside-out own
? From furthest inside the machine to closest to the person, put these in order.
+ “It’s got a 5,000 mAh battery.”
+ “It lasts two days on one charge.”
+ “You can go away for the weekend and leave the charger at home.”
> Each step does a bit more of the thinking for them.
@predict two-signs own
Two students sell the same homemade rope toy for dogs at a park. Sign A says “Cotton, two knots, 14 inches.” Sign B says “For your dog, after the walk.” Most people there have a dog with them.
? Which sign most likely starts more conversations?
= Sign B
- Sign A ~ It’s good to have for those who ask what it’s made of. It’s an answer to a question nobody has asked yet.
< Most likely B. People look at the sign, then at the dog.
> B is about what they’re doing right now. Keep A for the back of the bag.
@predict same-page own
A page for a note-taking app opens with “Built on a new database engine.” They change it to “Find any note in two seconds.” Nothing in the app changes.
? What most likely happens to the number of people who try it?
= It goes up
- It stays the same ~ The app’s the same. What people understand about it isn’t.
- It goes down ~ Some may miss the part about the engine. They’re few, and they can read on.
< More people try it. They can now tell what they’d get.
> Nobody can want what they don’t understand.`,
  }),
  skill({
    id: 'biz.start-small', title: 'Start with what you have', facts: 'effectuation home-food own',
    idea: 'You can wait for the right idea and enough money. Or you can look at what’s here: what you can do, what you know, and who’d pick up the phone. That’s how a professor found that many experienced founders begin. The other half is a question. Don’t ask how much you could make. Ask how much you could lose and still be fine: money, hours, a favor. Then make a bet of that size.',
    hint: 'What can you do with what’s here, and what could you stand to lose?',
    example: `| What I can do | Fix phones, draw
| What I know | Which phones break at my school, and how
| Who I know | A cousin with a market stall
| What I could lose and be fine | $40, and three Saturdays
> A table at the stall, a sign, $40 of screens. That could start this weekend.
> If nobody comes, it cost $40, and now you know.`,
    make: {
      number: [
        ['worst-case', (r) => {
          const stuff = r.int(2, 9) * 5, table = r.int(2, 6) * 5, back = r.int(1, 2) * 5, hope = r.int(8, 20) * 10
          return { scene: { rows: [['Candles and jars', usd(stuff)], ['A table at the market', usd(table)], ['Jars you could take back', usd(back)], ['If it goes well', `${usd(hope)} in sales`]] }, ask: 'If nobody buys a thing, how much money are you out?', num: count(stuff + table - back, '$'), slips: [[stuff + table, `You could take the jars back, for ${usd(back)}.`], [hope, 'That’s the hope. The question is about the worst day.'], [hope - stuff - table, 'That’s the good day.']], why: `${usd(stuff)} + ${usd(table)} − ${usd(back)} = ${usd(stuff + table - back)}. If you’d be fine without that, the bet is the right size.` }
        }],
        ['how-many-tries', (r) => {
          const each = r.pick([15, 20, 25, 30]), n = r.int(3, 7), pot = each * n + r.int(1, each - 1)
          return { scene: { text: [`You’ve put aside ${usd(pot)} that you could lose and be fine. A small test of an idea costs ${usd(each)}.`] }, ask: 'How many tests can you pay for if none of them works?', num: count(n, 'tests'), slips: [[n + 1, `${n + 1} would cost ${usd(each * (n + 1))}, and you have ${usd(pot)}.`], [1, 'That puts it all on one idea.']], why: `${n} × ${usd(each)} = ${usd(each * n)}, and one more would take you past ${usd(pot)}. ${n} small tries teach you more than one big one.` }
        }],
      ],
    },
    items: `
@all have own
You’d like to earn some money this summer and have no savings.
? Which of these count as something you already have?
= You can edit photos
= You know that three neighbors are selling old furniture online
= A coach who’d speak well of you
- The camera you’d buy with a loan ~ You’d be starting with a debt, for something you haven’t tested.
> Good photos sell furniture. Those three neighbors are your first customers, and the camera on your phone will do.
@all fine-to-lose effectuation
? Which of these are bets you could lose and still be fine?
= Two Saturdays and $25 of your own
= An afternoon asking shops if they’d like a new sign
- Your whole savings, on one box of phone cases ~ If they don’t sell, you can’t try the next idea.
- Money a friend lent you for rent ~ It isn’t yours to lose. You could end up without the friend, too.
> Being fine is about what’s left after it goes wrong, not about how likely that is.
@wrong wait own
Four friends want to start a repair stand.
? Whose first step costs too much for what it teaches?
- Ama: “Let’s fix two bikes for people we know.” ~ Free, and it can start today.
- Luca: “I’ll ask the bike shop what they turn away.” ~ One talk, and maybe a source of customers.
= Priya: “Let’s rent a shop for a year and see.”
- Tomás: “I’ll put up one card at the library.” ~ A dollar to find out if anyone calls.
> They’d learn the same from one Saturday at a table, and the year’s rent is owed either way.
@wrong question effectuation
Someone’s thinking about selling prints at a fair.
? Which question doesn’t help them decide how much to risk?
- “If nothing sells, what am I out?” ~ That’s the size of the bet.
= “What if I sell a thousand?”
- “Could I use the frames for something else?” ~ That makes the loss smaller.
- “Can I try it with ten prints first?” ~ That shrinks the bet, and still teaches you something.
> A dream number makes any cost look small. Look at the worst day first.
@choose who-first home-food
You bake well and want to find out if you could sell cakes.
? What’s the best first move?
= Sell two for a neighbor’s party
- Design a logo, and order boxes with it on them ~ It feels like progress. It won’t tell you if anyone will pay.
- Take a six-month course in business ~ You’d learn a lot, and still not know if your cake sells.
- Give fifty away to strangers ~ Free cake is popular. It costs you fifty cakes and leaves the question open.
> One real sale to someone who could say no. Check your state’s rules on selling home-baked food before you sell any.
@choose surprise effectuation
You make bookmarks to sell. Hardly anyone buys one, but five people ask if you’d do the same drawing on a tote bag.
? What would many experienced founders do with that?
= Make a few bags and see
- Explain why bookmarks are better ~ They told you what they’d like. That’s hard to come by.
- Stop, since the bookmarks failed ~ The bookmarks did. The drawing didn’t.
- Order 500 bags right away ~ Five asked. That’s worth a few bags, not five hundred.
> A surprise is information you didn’t pay for. Take it, with a bet that fits.
@order bet effectuation
You’d like to start something this month, with very little money.
? Put these in order.
+ List what you can do, what you know and who you know
+ Pick an idea that needs mostly things on that list
+ Decide the most you could lose on that idea and be fine
+ Try it without going past that
+ Look at what you’ve learned, and at your list again
> The list grows each time. After the first try you know more, and more people.
@sure big-risk effectuation
? In the study behind this lesson, experienced founders tended to start by working out how much they stood to gain.
= false
> They tended to ask what they could afford to lose. Guessing the gain is hard, and you can count what’s in your pocket.
@sure need-money own
? You can test whether people want a thing before you have the money to make it.
= true
> You can ask for orders, show a drawing, or make just one. Say plainly that it isn’t made yet.`,
  }),
] }
