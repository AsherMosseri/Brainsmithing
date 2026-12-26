// Moon, Sun and seasons: why there are seasons, what the Moon does and where to
// look for it, why the calendar needs leap years and stars rise earlier each
// night, and how far things are.

import { good, num, opt, skill, type Draft, type Unit } from '../../plain/kit.ts'
import { by, clock, some, sum, to, until } from '../help.ts'

const TILT = 23.4
const DAYS = [['June 21', TILT], ['September 22', 0], ['December 21', -TILT]] as const
const at = (lat: number): string => (lat === 0 ? 'on the equator' : `at ${Math.abs(lat)}° ${lat > 0 ? 'north' : 'south'}`)

/** The phases an eighth of the way around apart, and when each is highest, in hours after midnight. */
const PHASES = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'] as const
const HOURS = [['sunrise', 6], ['noon', 12], ['sunset', 18], ['midnight', 0]] as const
const PLACES = ['High up', 'Going down in the west', 'Below the horizon', 'Coming up in the east'] as const

/** How far from the Sun, in millions of km. */
export const FROM_SUN = [['Mercury', 57.9], ['Venus', 108.2], ['Mars', 228], ['Jupiter', 778.5], ['Saturn', 1432], ['Uranus', 2867], ['Neptune', 4515]] as const

/** How many leap years there have been, up to and with this one, by today's rule. */
function leaps(y: number): number { return Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) }
/** For a model: how far, in km, how wide the first one is, and their names. */
const FAR: readonly (readonly [string, number, number, string, string])[] = [
  ['moon', 384_400, 12_756, 'The Earth', 'the Moon'], ['sun', 149_600_000, 12_756, 'The Earth', 'the Sun'], ['jupiter', 778_500_000, 1_400_000, 'The Sun', 'Jupiter'], ['earth', 149_600_000, 1_400_000, 'The Sun', 'the Earth'], ['neptune', 4_515_000_000, 1_400_000, 'The Sun', 'Neptune'],
]

export const SKY: Unit = { title: 'Moon, Sun and seasons', skills: [
  skill({
    id: 'earth.seasons', title: 'Seasons are a lean, not a distance', facts: 'lean nearest tilts own',
    idea: 'The Earth leans by about 23.4 degrees, and always toward the same stars. In June the north is tipped toward the Sun. Its light comes down steeper there, and for longer each day. In December it’s the south’s turn. It can’t be distance: the whole Earth is as near or as far at once, and it’s nearest in January.',
    hint: 'How high does the Sun climb, and for how long is it up?',
    example: `| In Boston, at 42° north | Sun’s height at noon
| June 21 | 71°
| Equinox | 48°
| December 21 | 25°
> At an equinox the Sun stands over the equator, so at noon it’s 90 − 42 = 48 degrees up.
> In June it stands 23.4 degrees farther north, and in December as far south.
> A low Sun spreads the same light over more ground, so each patch gets less.`,
    make: {
      number: [
        sum('noon', 1, 'degrees', (r) => until(r, (x) => ({ lat: x.pick([1, 1, -1]) * x.int(24, 66), d: x.int(0, 2) }), ({ lat, d }) => 90 - Math.abs(lat - DAYS[d][1]) > 1), ({ lat, d }) => 90 - Math.abs(lat - DAYS[d][1]), ({ lat, d }, v) => ({
          scene: { text: [`On ${DAYS[d][0]} the Sun stands straight above ${d === 1 ? 'the equator' : `23.4° ${d === 0 ? 'north' : 'south'}`} at noon.`] }, ask: `How many degrees above the horizon is it at noon ${at(lat)}?`,
          slips: [[Math.abs(lat - DAYS[d][1]), 'That’s how far it is from straight up. Take it from 90.'], ...(d === 1 ? [] : [[90 - Math.abs(lat + DAYS[d][1]), 'Check which side of the equator each one is on.'] as const, [90 - Math.abs(lat), 'That would be right at an equinox. The Sun has moved since.'] as const])],
          why: `${d === 1 ? `It’s ${Math.abs(lat)} degrees` : `From one to the other is ${num(to(Math.abs(lat - DAYS[d][1]), 1))} degrees`} of latitude${d === 1 ? ' away' : ''}. The Sun is that far from straight up, so it’s 90 less that: ${v}.` })),
        sum('midnight-sun', 1, 'degrees', (r) => by(r, 4, 42, 0.2), (t) => 90 - t, (t, v) => ({
          scene: { text: [`A made-up planet leans by ${num(t)} degrees. On the first day of its northern summer, some of the north has daylight all around the clock.`] }, ask: 'At what latitude, in degrees north, does that begin?',
          slips: [[t, 'That’s as far north as the Sun is ever straight overhead.'], [90 - t / 2, 'Use the whole lean.'], [90 - TILT, 'That’s for the Earth.']],
          why: `The Sun lights everything within 90 degrees of the spot right under it. That spot is at ${num(t)}° north, so on the far side of the pole the light reaches down to ${v}.` })),
      ],
      predict: [['which-days', (r): Draft => {
        const lat = r.pick([1, -1]) * r.int(25, 60), k = r.int(0, 3), [month, tilt] = ([['late June', 1], ['late December', -1], ['late March', 0], ['late September', 0]] as const)[k], kind = tilt === 0 ? 0 : Math.sign(lat) === tilt ? 1 : -1
        const say = (x: number, text: string) => (x === kind ? good(text) : opt(text, kind === 0 ? 'Neither half of the Earth leans toward the Sun then.' : kind === 1 ? `The ${lat > 0 ? 'north' : 'south'} leans toward the Sun then.` : `The ${lat > 0 ? 'north' : 'south'} leans away from the Sun then.`))
        return { scene: { text: [`It’s ${month}, ${at(lat)}.`] }, ask: 'How long is it light there?', options: [say(1, 'Well over 12 hours a day'), say(0, 'About 12 hours a day'), say(-1, 'Well under 12 hours a day')], then: kind === 0 ? 'Day and night are about as long as each other, all over the world.' : kind === 1 ? 'It’s summer there, and light until late.' : 'It’s winter there, and dark early.', why: 'June belongs to the north and December to the south. In late March and late September neither one leans toward the Sun.' }
      }]],
    },
    items: `
@all two-reasons lean
? Why is it warmer in summer?
= The Sun climbs higher, so its light falls on less ground
= It’s up for longer each day
- The Earth is nearer to the Sun ~ It’s farthest in early July, in the middle of the northern summer.
- The Sun gives off more light in those months ~ It shines the same. Chile has winter while Canada has summer.
> Shine a flashlight straight down, and then at a slant. It’s the same light, spread over more table.
@predict no-lean lean own
Suppose the Earth stood up straight, with no lean at all.
? What would become of the seasons?
= They’d be all but gone
- They’d be stronger ~ The lean is what makes them. More lean would do that.
- They’d stay as they are ~ Then something else would have to cause them, and nothing else is big enough.
< Every day would be about 12 hours long, everywhere, all year.
> It would still be hot at the equator and cold at the poles. It just wouldn’t change.
@wrong four-seasons lean nearest tilts
? Which line is wrong?
- The Earth is about 5 million km nearer to the Sun in January than in July. ~ Right: it’s about 3 percent.
- On an equinox, day and night are nearly equal all over the world. ~ Right. Neither half leans toward the Sun.
- Mars leans about as much as we do, so it has seasons. ~ Right. They’re nearly twice as long as ours.
= In June the North Pole turns to face the Sun, and by December it has swung around to face away.
> The Earth doesn’t rock back and forth. It leans the same way all year, and goes around the Sun leaning.
@sure hottest-day lean own
? The hottest days usually come some weeks after the longest one.
= true
> In late June more heat still comes in each day than goes out, so it keeps getting warmer. A pot isn’t hottest at the moment you turn up the stove.
@predict uranus tilts own
Uranus lies on its side as it goes around the Sun, once in 84 years.
? What’s that like at one of its poles?
= About 42 years of light, then about 42 of dark
- Day and night, about 12 hours each ~ That’s near the equator of a planet that stands up.
- Always dark, since poles never see the Sun ~ Lying down, each pole gets its turn to face it.
< The Sun stays up there for about 42 years, then stays down for 42.
> Our poles do the same, with about half a year of light and half a year of dark. On Uranus, half a year is 42 years.
@sure warm-equator lean own
? A town on the equator has four seasons, like a town in Ohio, only hotter.
= false
> The noon Sun is always high there and the days are always near 12 hours. Many places near the equator go by wet and dry months instead.`,
  }),
  skill({
    id: 'earth.moon', title: 'Phases and eclipses', facts: 'phases riseset shadow eyes own',
    idea: 'The Sun lights half of the Moon. As the Moon goes around us, we see more or less of that lit half. Those are the phases, and a round takes about 29.5 days. Our shadow isn’t what makes them. It falls on the Moon only at some full moons, since the Moon’s path is tipped about 5 degrees.',
    hint: 'Where are the Sun, the Earth and the Moon, and which half is lit?',
    example: `| Phase | Rises | Highest
| New | sunrise | noon
| First quarter | noon | sunset
| Full | sunset | midnight
| Last quarter | midnight | sunrise
> A full moon is opposite the Sun. So it comes up as the Sun goes down.
> A “quarter” moon looks half lit. It’s called that because it’s a quarter of the way around.`,
    make: {
      number: [sum('days-to', 1, 'days', (r) => { const a = r.int(0, 7), n = r.int(1, 7); return { a, n } }, ({ n }) => 29.5 * n / 8, ({ a, n }, v) => ({
        scene: { text: ['The whole round of phases takes 29.5 days. It has eight steps, evenly spaced: new moon, waxing crescent, first quarter, waxing gibbous, full moon, waning gibbous, last quarter, waning crescent.'] }, ask: `About how many days from a ${PHASES[a]} to the next ${PHASES[(a + n) % 8]}?`,
        slips: [[29.5 * (8 - n) / 8, 'That’s going the other way around.'], [n, 'That’s how many steps. How long is each one?'], [29.5 * (n + 1) / 8, 'Count the steps between them, not the names.']],
        why: `It’s ${some(n, 'step')} on, out of eight. ${n} ÷ 8 × 29.5 is ${v} days.` }))],
      predict: [['where-now', (r): Draft => {
        const p = r.int(0, 3) * 2, h = r.int(0, 3), [when, hour] = HOURS[h], high = (12 + 3 * p) % 24, past = (hour - high + 24) % 24 / 6, says = ['It’s highest', 'It sets', 'It’s on the far side of the Earth from you', 'It rises']
        return { scene: { text: [`It’s a ${PHASES[p]}, and it’s ${when}.`] }, ask: 'Where’s the Moon?', options: PLACES.map((x, i) => (i === past ? good(x) : opt(x, `A ${PHASES[p]} is there at about ${['noon', 'sunset', 'midnight', 'sunrise'][((high + 6 * i) % 24 / 6 + 2) % 4]}.`))), then: `${says[past]} at about that time.`, why: p === 0 ? 'A new moon is on the Sun’s side of us, so it goes across the sky along with the Sun.' : p === 4 ? 'A full moon is opposite the Sun. When one rises, the other sets.' : p === 2 ? 'At first quarter the Moon follows about 6 hours behind the Sun.' : 'At last quarter the Moon goes about 6 hours ahead of the Sun.', look: 'First work out where the Sun is. Then place the Moon.' }
      }]],
    },
    items: `
@wrong what-phases phases shadow
? Which line about the Moon is wrong?
- Half of it is always lit, except in an eclipse. ~ Right. The Sun shines on it as it does on us.
= A crescent is what’s left when the Earth’s shadow covers the rest.
- It turns once for each time it goes around us. ~ Right. So we see the same side of it.
- You can often see it in the daytime. ~ Right. Around the quarters it’s up for half of the day.
> At a crescent the Moon is nearly between us and the Sun, so our shadow points away from it. We’re seeing mostly its night side.
@predict from-moon phases own
You’re standing on the Moon, looking back. On Earth it’s a full moon tonight.
? What does the Earth look like from there?
- Full, and very bright ~ The Sun is behind the Earth then, so you’d be looking at its night side.
= Dark, or nearly
- Half lit ~ That’s when the Moon looks half lit from here too.
< It’s a “new Earth”.
> The two always add up to one whole. The night side that they see is the side that’s looking at them.
@all solar-needs shadow
? What has to be so for you to see a total eclipse of the Sun?
= It’s a new moon
= The Moon passes right across the line from us to the Sun
= You stand on the strip that the Moon’s shadow crosses
- It’s a full moon ~ Then the Moon is on the other side of us, and can’t block the Sun.
> The dark part of the shadow is only a few hundred kilometers wide. That’s why few people ever see a total one at home.
@sure every-month shadow
? There’s an eclipse of the Moon at each full moon.
= false
> The Moon’s path is tipped by about 5 degrees. Most months, a full moon passes above or below the Earth’s shadow.
@choose red-moon shadow
? In a total eclipse of the Moon, it turns a dull red. Where does that light come from?
= It’s sunlight that has bent through our air
- It’s heat that the Moon gives off as it cools ~ The Moon is far too cool to glow in light that you can see.
- It’s light from cities on the night side ~ That’s far too faint to see from here.
- It’s starlight, once the Sun is out of the way ~ Starlight is much too faint, and it isn’t red.
> The air scatters the blue away and lets red through. You’re seeing all the sunrises and sunsets on Earth at once.
@all safe-look eyes
An eclipse of the Sun is coming, and most of the Sun will be covered.
? Which are safe ways to see it?
= Eclipse glasses that meet ISO 12312-2, with no scratches or holes
= The shape of the Sun on the ground, through a pinhole, with your back to it
- Two pairs of dark sunglasses ~ However dark they are, they let through far too much.
- Eclipse glasses, looking through binoculars ~ Binoculars focus the light and burn right through the film.
> NASA’s rule: never look at the bright Sun without a proper solar filter, on any day. The pinhole is for the ground, never for looking through.
@order month-of-moons phases
? Put these in order, starting with the new moon.
+ New moon
+ A thin crescent after sunset
+ Half lit, high up at sunset
+ Full moon
+ A thin crescent before sunrise
> While it grows, you see it in the evening. While it shrinks, you have to stay up late or get up early.`,
  }),
  skill({
    id: 'earth.days', title: 'Days, years and the stars’ clock', facts: 'starday leap drift own',
    idea: 'The Earth turns once in 23 hours 56 minutes. By then it has moved on, so it needs 4 more minutes to face the Sun again. That makes 24 hours. The stars keep to the shorter time, so they rise 4 minutes earlier each night. And a year is 365.2422 days, which is why there are leap years.',
    hint: 'Four minutes a day is two hours a month.',
    example: `| Orion rises | At about
| December 1 | 7:00 PM
| January 1 | 5:00 PM
| June 1 | 7:00 AM, in daylight
> 31 days × 4 minutes is about 2 hours.
> By June it comes up with the Sun already in the sky, so you can’t see it. That’s why winter and summer have different stars.`,
    make: {
      number: [
        sum('star-days', 0, 'days', (r) => ({ from: r.int(80, 95) * 15, d: r.int(1, 13) * 15 }), ({ d }) => d / 4, ({ from, d }, v) => ({
          scene: { text: [`Tonight a star rises at ${clock(from)}. Stars rise about 4 minutes earlier each night.`] }, ask: `In about how many days will it rise at ${clock(from - d)}?`,
          slips: [[d, `That’s how many minutes earlier. It moves 4 a night.`], [d * 4, 'Divide by 4, don’t multiply.'], [d / 60, 'That’s in hours.']], why: `It has to come ${d} minutes earlier. ${d} ÷ 4 is ${v}.` })),
        sum('leap-count', 0, 'leap years', (r) => { const from = r.int(1601, 2300), n = r.int(24, 260); return { from, end: from + n } }, ({ from, end }) => leaps(end) - leaps(from - 1), ({ from, end }, v) => {
          const fours = Math.floor(end / 4) - Math.floor((from - 1) / 4), skip = fours - (leaps(end) - leaps(from - 1))
          return { scene: { text: ['A year is a leap year if 4 divides it. But if 100 divides it, it isn’t, unless 400 does too.'] }, ask: `How many leap years are there from ${from} through ${end}?`, whole: true,
            slips: [[fours, 'Not all of those count. Look for years that end in 00.'], [Math.floor((end - from) / 4), 'Count the ones that are really in there. Find the first and the last.'], [Math.floor((end - from) / 4) + 1, 'Count the ones that are really in there. Find the first and the last.']],
            why: `4 divides ${fours} of those years. ${skip ? `${skip === 1 ? '1 of them ends' : `${skip} of them end`} in 00 and can’t be divided by 400, so ${v} are left.` : `None of them has to be skipped, so it’s ${v}.`}` }
        }),
        sum('slide', 1, 'days', (r) => ({ n: r.int(4, 90) * 10, j: r.bool() }), ({ n, j }) => n * (j ? 0.0078 : 0.2422), ({ n, j }, v) => ({
          scene: { text: [j ? 'Julius Caesar’s calendar had a leap year every fourth year with no exception, so its year was 365.25 days on average.' : 'Suppose a calendar had 365 days each year, and no leap years.', 'The real year, from spring to spring, is 365.2422 days.'] }, ask: `After ${n} years, by how many days would it be off?`,
          slips: [[n * (j ? 0.2422 : 0.25), j ? 'It already has leap years. It’s off only by the small bit too much.' : 'The extra bit is 0.2422, a little less than a quarter.'], [n / 4, j ? 'That’s how many leap days it has.' : 'That’s with a quarter of a day a year. The real bit is a little less.']],
          why: `It’s off by ${j ? '365.25 − 365.2422 = 0.0078' : '0.2422'} days each year. Times ${n}, that’s ${v}.${j ? ' By the 1500s the first day of spring had slid from March 23 to March 11, so the rule about 00 was added.' : ''}` })),
      ],
      predict: [['is-leap', (r): Draft => {
        const y = r.bool() ? r.pick([1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400]) : r.bool() ? 4 * r.int(501, 520) : 2 * r.int(1001, 1040), yes = leaps(y) > leaps(y - 1), h = y % 100 === 0
        const no = opt('No', h ? '400 divides it, so it stays a leap year.' : '4 divides it, and it doesn’t end in 00.'), wrong = opt('Yes', h ? '4 divides it, but it ends in 00, and 400 doesn’t divide it.' : '4 doesn’t divide it.')
        return { scene: { text: ['Go by the rule we have today.'] }, ask: `Does the year ${y} have a February 29?`, options: yes ? [good('Yes'), no] : [wrong, good('No')], then: yes ? 'It has 366 days.' : 'It has 365 days.', why: `The rule: 4 divides it, but a year ending in 00 counts only if 400 divides it. That gives 97 leap years in 400, and a year of 365.2425 days on average.` }
      }]],
    },
    items: `
@sure one-turn starday
? In 24 hours the Earth turns once around, and a tiny bit more.
= true
> One turn takes 23 hours 56 minutes, measured by the stars. The other 4 minutes make up for how far it has moved around the Sun: about 1 degree.
@predict orion starday own
You see Orion high in the south at 10 PM in late January.
? You look at 10 PM each clear night. Where’s Orion a month later?
- In the same place, since the clock says the same ~ The clock follows the Sun. The stars run 4 minutes a day faster.
= Farther west
- Farther east ~ It rises earlier each night, so by 10 PM it’s farther along.
< It’s about 30 degrees farther west, on its way down.
> By May it sets with the Sun. In half a year you’d be looking the other way, out of the other side of our path.
@wrong four-days starday leap
? Which line is wrong?
- In a year the Earth turns about 366 times, though there are 365 days. ~ Right. Going around the Sun undoes one of them.
= Leap years are there because the Earth is slowing down.
- 2000 was a leap year, and 1900 wasn’t. ~ Right. 400 divides 2000.
- With no leap years, summer would begin in mid-July after a century. ~ Right. It would slip by about 24 days.
> They’re there because a year isn’t a whole number of days. Nothing says that the two should fit, and they don’t.
@order skip-leap leap drift
? Put the story of the calendar in order.
+ Years of 365 days slip against the seasons
+ Julius Caesar’s calendar gets a leap year every fourth year
+ A leap year every fourth year turns out to be a little too many
+ Three leap years in every 400 are dropped
> The last fix, from the 1500s, is still the one on your phone. It’ll be off by a day in about 3,300 years.
@choose summer-sky starday own
? Why can’t you see Orion on a June night?
= It’s up in the daytime then, behind the glare
- It’s below the horizon day and night, all of June ~ It rises and sets as ever, only at another time of day.
- It has moved farther away from the Earth by then ~ Stars are so far off that our trip around the Sun changes nothing you’d notice.
- It’s hidden by the haze that warm air has near the ground ~ Haze dims stars low down. It can’t hide some of the brightest ones for a whole month.
> At night you look away from the Sun. Half a year later you’re on the other side of it, so “away” points at other stars.
@all other-planet starday own
A made-up planet turns once in 10 hours, and takes only 5 of those turns to go around its star. It turns the same way as it goes around.
? What follows?
= Its day, from noon to noon, is longer than 10 hours
= In one of its years there are only 4 noons
- Its stars would stand still in the sky ~ They’d go around once each 10 hours.
- It would have to have leap years ~ 5 turns come out even, so there’s nothing to make up.
> Going around once always uses up one turn. With 365 you’d hardly notice. With 5 you would.`,
  }),
  skill({
    id: 'earth.far', title: 'How far is far', facts: 'lightyear sheet moonfar sunfar voyager sirius andromeda own',
    idea: 'Nothing is faster than light: 300,000 km each second. Even so, it takes over 8 minutes from the Sun, and 4 years from the next star. So a light-year isn’t a time. It’s how far light goes in a year. And since light takes time, you never see a star as it is, only as it was.',
    hint: 'Light goes 18 million km in a minute.',
    example: `| Light gets here from | After
| The Moon | 1.3 seconds
| The Sun | 8.3 minutes
| Neptune | about 4 hours
| The next star | 4.25 years
> Make the Earth a basketball. The Moon is a tennis ball about 7 meters off.
> The Sun would be a ball 26 meters across, nearly 3 km away. The next star would be farther off than the real Moon is.`,
    make: {
      number: [
        sum('signal', 0, 'minutes', (r) => { const [name, d] = r.pick(FROM_SUN.slice(2)), near = r.bool(), there = r.bool(); return { name, gap: to(near ? d - 149.6 : d + 149.6, 1), near, there } }, ({ gap, there }) => gap / 18 * (there ? 2 : 1), ({ name, gap, near, there }, v) => ({
          scene: { text: [`${name} is ${num(gap)} million km from the Earth when it’s ${near ? 'on our side of the Sun' : 'on the far side of the Sun'}. Radio goes at the speed of light, 18 million km in a minute.`] }, ask: there ? 'You ask a spacecraft there a question. After how many minutes can the answer get back to you, at the soonest?' : 'How many minutes does a message take to get there?',
          slips: [[there ? gap / 18 : gap / 9, there ? 'That’s one way. The answer has to come back.' : 'That’s there and back.'], [gap * 18, 'Divide: how many times does 18 go into it?']],
          why: `${num(gap)} ÷ 18 is ${there ? `about ${num(to(gap / 18, 1))}, and the answer takes as long again: ${v}` : v}. So a spacecraft out there has to look after itself.` })),
        sum('model', 1, 'meters', (r) => ({ ball: r.int(2, 60), k: r.pick([0, 1, 2, 3, 4]) }), ({ ball, k }) => ball / 100 * FAR[k][1] / FAR[k][2], ({ ball, k }, v) => ({
          scene: { rows: [[FAR[k][3], `${num(FAR[k][2])} km across`], [`From it to ${FAR[k][4]}`, `${num(FAR[k][1])} km`]], text: [`In a model, ${FAR[k][3][0].toLowerCase()}${FAR[k][3].slice(1)} is a ball ${ball} cm across.`] }, ask: `How many meters away does ${FAR[k][4]} go?`,
          slips: [[ball * FAR[k][1] / FAR[k][2], 'That’s in centimeters.'], [FAR[k][1] / FAR[k][2], 'That’s how many balls would fit side by side. How wide is each?']],
          why: `${num(FAR[k][1])} ÷ ${num(FAR[k][2])} is about ${num(to(FAR[k][1] / FAR[k][2], 1))} balls, side by side. At ${ball} cm each, that’s ${v} meters.` })),
        sum('back-then', 0, 'years', (r) => { const born = r.int(1950, 1990); return { born, ly: r.int(5, 2026 - born - 4) } }, ({ born, ly }) => 2026 - ly - born, ({ born, ly }, v) => ({
          scene: { text: [`Someone born in ${born} looks up in 2026 at a star ${ly} light-years away.`] }, ask: 'How old were they, in years, when that light left the star? Count by the year alone.', whole: true,
          slips: [[ly, 'That’s how long the light took.'], [2026 - born, 'That’s how old they were in 2026.'], [2026 - ly - born + 2 * ly, 'Go back in time, not forward.']],
          why: `The light left in ${2026 - ly}, and ${2026 - ly} − ${born} = ${v}.` })),
      ],
    },
    items: `
@sure ly-time lightyear
? “It’s so far away that it would take light-years to get there.” That uses the word rightly.
= false
> A light-year is a distance, about 9.5 trillion km. How long it takes depends on how fast you go.
@predict sun-gone sunfar own
Suppose the Sun went dark this second.
? When would anyone on Earth find out?
- At once, all over the world ~ No news can go faster than light.
= A bit over 8 minutes later
- Not before the next morning ~ On the day side, the sky would go dark well before that.
< For 8 minutes, the Sun would still be shining up there.
> What you see is always news, and the farther it’s come, the older it is.
@wrong voyager-line voyager lightyear sirius
? Voyager 1 left in 1977 and is farther out than anything else people have made. Which line is wrong?
- By late 2026, a message to it took about a day. ~ Right. It passed one light-day in November 2026.
= After all that time, it’s about halfway to the next star.
- It’s still going, at about 61,000 km an hour. ~ Right. Nothing out there slows it much.
- Light left Sirius over 8 years before you see it. ~ Right. Sirius is 8.6 light-years off.
> One light-day out of 4.25 light-years is under a thousandth of the way. At its speed, the whole trip would take over 70,000 years.
@order nearest-first lightyear moonfar sunfar andromeda sirius
? Order these from nearest to farthest.
+ The Moon
+ The Sun
+ Neptune
+ Sirius, the brightest star at night
+ The Andromeda galaxy
> In light’s own time: 1.3 seconds, 8.3 minutes, 4 hours, 8.6 years, and 2.5 million years.
@all see-past andromeda own
On a dark autumn night you can see the Andromeda galaxy with your bare eyes, 2.5 million light-years off.
? What’s true of the light that lands in your eye?
= It left before there were any people like us
= It shows the galaxy as it was then
- It shows what the galaxy looks like tonight ~ That light is only now setting out.
- It has been getting slower the whole way ~ Light in empty space keeps its speed.
> Our kind goes back about 0.3 million years. So a telescope is the only time machine there is, and it looks one way.
@sure moon-gap moonfar own
? You could fit about 30 Earths, side by side, between here and the Moon.
= true
> Pictures nearly always draw it much closer, to fit it on the page. At the right distance it would be off the edge of the book.`,
  }),
] }
