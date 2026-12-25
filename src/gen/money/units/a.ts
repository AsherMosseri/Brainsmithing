// Getting paid, and the taxes on pay.

import { cent, count, dollars, skill, usd, num, type Maker, type Unit } from '../../plain/kit.ts'
import { FICA, FORM_1099, INCOME, OVERTIME, SELF, taxOn, TIPS, WAGE, YEAR } from '../year.ts'

const NAMES = ['Sam', 'Riley', 'Noor', 'Kai', 'Robin', 'Ari', 'Lee', 'Dana'] as const
/** Pay rates to the half dollar, so one and a half times each is a whole number of cents. */
const RATES = [12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17, 18] as const

export const PAID: Unit = { title: 'Getting paid', skills: [
  skill({
    id: 'mo.pay', title: 'Hours times rate', facts: 'own',
    idea: 'An hourly job pays your rate times your hours. Minutes trip people up, because an hour has 60 of them, not 100. So 6 hours 30 minutes is 6.5 hours, and 6 hours 45 minutes is 6.75. Divide the minutes by 60 first, then multiply by the rate. A break you aren’t paid for comes off before you do any of that.',
    hint: 'Turn minutes into part of an hour by dividing by 60, then multiply by the rate.',
    example: `| Clocked in | 3:30 PM
| Clocked out | 8:15 PM
| Rate | $14.00 an hour
> From 3:30 to 8:15 is 4 hours 45 minutes.
> 45 ÷ 60 = 0.75, so that’s 4.75 hours.
> 4.75 × $14 = $66.50`,
    make: {
      number: [
        ['shift', (r) => {
          const who = r.pick(NAMES), h = r.int(3, 8), m = r.pick([15, 30, 45]), rate = r.pick([12, 13, 14, 15, 16, 18]), right = (h + m / 60) * rate
          return { scene: { text: [`${who} works ${h} hours ${m} minutes at ${usd(rate)} an hour.`] }, ask: 'What’s the pay for that shift?', num: dollars(right, 2), slips: [[(h + m / 100) * rate, `That treats ${m} minutes as 0.${m} of an hour. It’s ${m} ÷ 60 = ${m / 60}.`], [h * rate, 'That leaves out the minutes.']], why: `${m} minutes is ${m / 60} of an hour, so ${h + m / 60} × ${usd(rate)} = ${usd(right, true)}.`, look: `What part of 60 is ${m}?` }
        }],
        ['break', (r) => {
          const from = r.int(9, 11), long = r.int(5, 8), off = r.pick([30, 45, 60]), rate = r.pick([12, 14, 16, 18]), to = from + long, hours = long - off / 60
          return { scene: { rows: [['In', `${from}:00 AM`], ['Out', `${to - 12 > 0 ? to - 12 : to}:00 PM`], ['Unpaid break', `${off} minutes`], ['Rate', `${usd(rate, true)} an hour`]] }, ask: 'What does this day pay?', num: dollars(hours * rate, 2), slips: [[long * rate, 'That pays for the break too.'], [(long + off / 60) * rate, 'The break comes off the hours. It isn’t added.']], why: `${long} hours less ${off} minutes is ${hours} hours. ${hours} × ${usd(rate)} = ${usd(hours * rate, true)}.`, look: 'Count the hours between in and out, then take off the break.' }
        }],
        ['hours-for', (r) => {
          const rate = r.pick([12, 14, 15, 16, 18]), h = r.int(6, 24), extra = r.pick([0, 5, 9]), cost = rate * h - extra
          return { scene: { text: [`Something costs ${usd(cost)}. A job pays ${usd(rate)} an hour, by the whole hour.`] }, ask: 'Before any taxes, how many whole hours of work cover it?', num: count(h, 'hours'), slips: extra ? [[h - 1, `${h - 1} hours comes to ${usd((h - 1) * rate)}, a little short.`]] : [], why: `${h} × ${usd(rate)} = ${usd(h * rate)}${extra ? `, and one hour less isn’t enough` : ', exactly'}.` }
        }],
      ],
    },
    items: `
@order steps own
The slip says 10:15 AM to 4:45 PM, a 30-minute unpaid break, and a rate of $15.
? Put the steps in order to get the pay.
+ Count the time from in to out
+ Take off the unpaid break
+ Turn what’s left into hours, with minutes as part of 60
+ Multiply by the rate
> 6 hours 30 minutes, less 30 minutes, is 6 hours. 6 × $15 = $90.
@order two-jobs own
Job A pays $15 an hour and takes a 30-minute unpaid ride each way. Job B pays $13 and is next door. Each shift is 4 hours.
? Put the steps in order to compare them fairly.
+ Find what one shift pays at each job, and all the time it takes, rides included
+ Divide each shift’s pay by all of its time
+ Compare what an hour comes to at the two jobs
+ Pick the job that pays more for each hour it takes
> Job A: $60 over 5 hours is $12 an hour. Job B: $52 over 4 hours is $13.
@wrong slip own
| Line | Hours | Pay
| Monday | 4.5 | $63.00
| Tuesday | 3.25 | $45.50
| Friday | 5.75 | $78.50
| Saturday | 6 | $84.00
? Every hour on this slip should pay $14. Which day is off?
- Monday ~ 4.5 × $14 = $63. That one’s fine.
- Tuesday ~ 3.25 × $14 = $45.50. That one’s fine.
= Friday
- Saturday ~ 6 × $14 = $84. That one’s fine.
> 5.75 × $14 = $80.50, so Friday is $2 short. Slips do have mistakes, and it’s normal to ask.
@wrong minutes own
| Written on a card | Typed into the pay sheet
| 5 hours 30 minutes | 5.5
| 4 hours 15 minutes | 4.15
| 7 hours 45 minutes | 7.75
| 3 hours | 3
? Which row was typed in wrong?
- 5 hours 30 minutes ~ 30 is half of 60, so 5.5 is right.
= 4 hours 15 minutes
- 7 hours 45 minutes ~ 45 is three quarters of 60, so 7.75 is right.
- 3 hours ~ No minutes to turn, so 3 is right.
> 15 ÷ 60 is 0.25, so it’s 4.25. That slip is worth a tenth of an hour’s pay.`,
  }),
  skill({
    id: 'mo.overtime', title: 'Overtime', facts: 'overtime',
    idea: 'In most hourly jobs, U.S. law says hours past 40 in one week pay at least one and a half times your rate. Two things surprise people. Each week stands alone, so a 50-hour week and a 30-hour week don’t average out to 40. And a long day, a Sunday or a holiday isn’t overtime by itself under federal law. Some states and some jobs give more.',
    hint: 'Hours past 40 in one week pay 1.5 times the rate. Each week stands alone.',
    example: `| Hours this week | 44
| Rate | $16.00
| First 40 hours | 40 × $16 = $640
| Last 4 hours | 4 × $24 = $96
| Pay | $736
> 1.5 × $16 = $24 is the overtime rate.
> Only the 4 hours past 40 get it.`,
    make: {
      number: [
        ['week', (r) => {
          const over = r.int(2, 12), h = OVERTIME.after + over, rate = r.pick([12, 14, 15, 16, 18, 20]), right = 40 * rate + over * rate * 1.5
          return { scene: { text: [`${r.pick(NAMES)} works ${h} hours in one week at ${usd(rate)} an hour, in a job the overtime law covers.`] }, ask: 'What’s the least the week should pay, before taxes?', num: dollars(right, 2), slips: [[h * rate, 'That pays the extra hours at the plain rate.'], [h * rate * 1.5, 'That pays every hour at the overtime rate. Only the hours past 40 get it.'], [40 * rate + over * rate * 0.5, 'That adds only the extra half for the hours past 40. They’re owed the plain rate as well.']], why: `40 × ${usd(rate)} = ${usd(40 * rate)}, and ${over} × ${usd(rate * 1.5)} = ${usd(over * rate * 1.5)}. Together, ${usd(right)}.`, look: 'Split the hours at 40.' }
        }],
        ['two-weeks', (r) => {
          const x = r.int(3, 10), y = r.int(3, 10), rate = r.pick([12, 14, 16, 18, 20]), a = 40 + x, b = 40 - y
          return { scene: { rows: [['Week 1', `${a} hours`], ['Week 2', `${b} hours`], ['Rate', `${usd(rate, true)} an hour`]] }, ask: 'How many of these hours are paid at the overtime rate?', num: count(x, 'hours'), slips: [[Math.max(0, x - y), 'Weeks can’t be averaged. Look at each one by itself.'], [a + b - 40, 'The 40 is for one week, not for two.']], why: `Week 1 is ${x} past 40. Week 2 doesn’t take any of that back, because each week stands alone.` }
        }],
        ['rate', (r) => {
          const rate = r.pick(RATES)
          return { scene: { text: [`A job pays ${usd(rate, true)} an hour.`] }, ask: 'What’s the least one overtime hour should pay?', num: dollars(rate * 1.5, 2), slips: [[rate * 2, 'That’s double time. The law asks for one and a half times.'], [rate * 0.5, 'That’s the extra half by itself. It goes on top of the plain rate.']], why: `1.5 × ${usd(rate, true)} = ${usd(cent(rate * 1.5), true)}.` }
        }],
      ],
    },
    items: `
@all which overtime
Each of these is a week in a job the federal overtime law covers.
? Which weeks have overtime hours in them?
= 43 hours over five days
= 9 hours a day, five days running
- One 12-hour day and three 8-hour days ~ That’s 36 hours in the week. A long day isn’t overtime by itself.
- 38 hours, 10 of them on a Sunday ~ Sunday hours count like any others under federal law.
> Federal overtime looks at one thing: more than 40 hours in the week. 9 × 5 = 45.
@all more overtime
? Which of these are true of federal overtime?
= The extra pay is at least half the rate, on top of the rate
= A state can ask for more than federal law does
- A slow week cancels out the one before it ~ Averaging over two weeks isn’t allowed.
- Hours on a holiday count double ~ Federal law doesn’t treat a holiday differently. A job may choose to.
> Time and a half is a floor. States and employers can go above it.
@wrong stub overtime
| Hours | 46
| Rate | $15.00
| Regular pay | $600.00
| Overtime rate | $22.50
| Overtime pay | $90.00
? One line on this week’s slip shorts the worker. Which?
- Rate ~ $15 is what the job pays, and nothing here disagrees with it.
- Regular pay ~ 40 × $15 = $600. That’s right.
- Overtime rate ~ 1.5 × $15 = $22.50. That’s right.
= Overtime pay
> 6 hours past 40 at $22.50 is $135. The slip paid them at the plain $15.
@wrong rule overtime
A notice on the wall of a warehouse, in a state with no overtime rules of its own.
? Which line breaks federal law?
= Hours over 40 can be traded for a short week next time, with no extra pay.
- Overtime starts after 40 hours in a week. ~ That’s the federal line.
- Overtime pays one and a half times your rate. ~ That’s the least the law asks for.
- Working a Saturday doesn’t count as overtime by itself. ~ True under federal law. Only the week’s total matters.
> Weeks can’t be averaged. The hours past 40 are owed overtime for the week they were worked.`,
  }),
  skill({
    id: 'mo.tips', title: 'Tips', facts: 'wage tips',
    idea: `Federal law sets a lowest hourly wage: ${usd(WAGE.least, true)} for ${YEAR}, or ${usd(WAGE.youth, true)} for the first ${WAGE.youthDays} days if you’re under ${WAGE.youthUnder}. If your state’s is higher, that one counts. With regular tips, wages can be as low as ${usd(WAGE.tipped, true)}, but only if tips bring it up to the minimum. If not, the employer pays the difference. Tips are income, so they’re reported. Through ${TIPS.until}, up to ${usd(TIPS.most)} a year can be left out for income tax.`,
    hint: `Wages plus tips have to reach the minimum for every hour. If they fall short, the employer pays the rest.`,
    example: `| Hours | 5
| Wages at ${usd(WAGE.tipped, true)} | ${usd(WAGE.tipped * 5, true)}
| Tips | $20.00
| Together | ${usd(WAGE.tipped * 5 + 20, true)}
| Minimum for 5 hours | ${usd(WAGE.least * 5, true)}
> ${usd(WAGE.tipped * 5 + 20, true)} is less than ${usd(WAGE.least * 5, true)}.
> The employer owes the gap: ${usd(WAGE.least * 5 - WAGE.tipped * 5 - 20, true)}.`,
    make: {
      number: [
        ['gap', (r) => {
          const h = r.int(4, 8), need = cent(WAGE.least * h), paid = cent(WAGE.tipped * h), tips = r.int(4, Math.floor((need - paid) / 1.6)), right = cent(need - paid - tips)
          return { scene: { text: [`A server works one slow ${h}-hour shift in a week, where only federal law applies. The wage is ${usd(WAGE.tipped, true)} an hour, tips came to ${usd(tips)}, and the federal minimum for ${YEAR} is ${usd(WAGE.least, true)}.`] }, ask: 'How much does the employer have to add?', num: dollars(right, 2), slips: [[cent(need - tips), `The ${usd(WAGE.tipped, true)} an hour is already paid. Take that off as well.`], [cent(need - paid), 'Tips count toward the minimum, so take them off as well.']], why: `The minimum is ${h} × ${usd(WAGE.least, true)} = ${usd(need, true)}. Wages of ${usd(paid, true)} and tips of ${usd(tips)} make ${usd(paid + tips, true)}, so ${usd(right, true)} is missing.` }
        }],
        ['hourly', (r) => {
          const h = r.int(4, 8), wage = r.pick([3, 4, 5, 6, 8]), per = r.int(6, 15), tips = per * h
          return { scene: { text: [`${r.pick(NAMES)} waits tables for ${h} hours at ${usd(wage)} an hour, and makes ${usd(tips)} in tips.`] }, ask: 'Tips included, what did each hour come to?', num: dollars(wage + per, 2), slips: [[per, 'That’s the tips alone. The wage comes on top.'], [wage + tips, 'Spread the tips over the hours before adding the wage.']], why: `${usd(tips)} over ${h} hours is ${usd(per)} an hour, and ${usd(wage)} more makes ${usd(wage + per)}.` }
        }],
        ['leave', (r) => {
          const bill = r.int(12, 80), pct = r.pick([15, 18, 20, 25]), right = cent(bill * pct / 100)
          return { scene: { text: [`A meal comes to ${usd(bill)}.`] }, ask: `You leave a tip of ${pct}%. How much is that?`, num: dollars(right, 2), slips: [[bill + right, 'That’s the meal and the tip together.']], why: `10% is ${usd(bill / 10, true)}, just the point moved over. ${pct}% is ${pct / 100} × ${usd(bill)} = ${usd(right, true)}.`, look: 'Start from 10%, which is the bill with its point moved one place.' }
        }],
      ],
    },
    items: `
@all counts wage tips
A state’s minimum wage is $11 an hour. The federal one is ${usd(WAGE.least, true)}.
? Which are true for an adult in an ordinary hourly job there, with no tips?
= The job has to pay at least $11
- The boss may pick whichever of the two is lower ~ Where both apply, the worker gets the higher one.
- Federal law wins, so ${usd(WAGE.least, true)} is enough ~ Federal law is a floor. The state’s higher number stands.
= Paying $13 is allowed
= If the state’s number goes up, so must the pay of anyone below it
> When a state’s number is higher, it’s the one that counts, and any job may pay more than that.
@all tips-are tips
? What’s true of tips?
= They count as income, and have to be reported
= Cash ones count too
= Through ${TIPS.until}, a deduction can take the income tax off many of them
- They’re a gift, so nobody has to report them ~ Tips are pay for work, however they arrive.
> “No tax on tips” is a deduction for up to ${usd(TIPS.most)} a year. Social Security and Medicare still come off.
@choose slow wage tips
Over a slow week, a server’s wage and tips together come to $6 an hour. The minimum there is ${usd(WAGE.least, true)}.
? What should happen?
= The employer adds what’s missing for those hours
- The server makes it up the week after ~ The employer owes the gap. It isn’t the server’s to carry.
- Nothing changes, since tipped jobs have no minimum ~ They do. Tips may count toward it, and that’s the only difference.
- The customers are asked for a bigger tip ~ Customers don’t owe the minimum wage. The employer does.
> Tips can fill the space between the tipped wage and the minimum. When they don’t, the employer has to.`,
  }),
  skill({
    id: 'mo.stub', title: 'Reading a pay stub', facts: 'fica withhold own',
    idea: 'Gross pay is what you earned. Net pay is what lands in your account. Between them sit the deductions: Social Security, Medicare, federal income tax, sometimes state tax, sometimes things you signed up for, like health insurance. Check three lines every time: the hours, the rate, and whether gross less deductions gives net. YTD means “year to date”, everything since January 1.',
    hint: 'Gross is what you earned, net is what you get, and the deductions are the difference.',
    example: `| | This check | YTD
| Hours at $15.00 | 20 | 120
| Gross pay | $300.00 | $1,800.00
| Social Security | $18.60 | $111.60
| Medicare | $4.35 | $26.10
| Federal income tax | $0.00 | $0.00
| Net pay | $277.05 | $1,662.30
> 20 × $15 = $300, so gross is right.
> $300 − $18.60 − $4.35 = $277.05, so net is right.
> The YTD column is six checks like this one.`,
    make: {
      number: [
        ['net', (r) => {
          const gross = r.int(18, 70) * 10, ss = cent(gross * 0.062), med = cent(gross * 0.0145), fed = r.pick([0, 8, 12, 15, 22]), right = cent(gross - ss - med - fed)
          return { scene: { rows: [['Gross pay', usd(gross, true)], ['Social Security', usd(ss, true)], ['Medicare', usd(med, true)], ['Federal income tax', usd(fed, true)], ['Net pay', '?']] }, ask: 'What’s the net pay?', num: dollars(right, 2), slips: [[cent(ss + med + fed), 'That’s what came off. Net is what’s left.'], [cent(gross - ss - med), 'That misses the income tax line.'], [cent(gross + ss + med + fed), 'Deductions come off gross. They aren’t added.']], why: `${usd(ss, true)} + ${usd(med, true)} + ${usd(fed, true)} = ${usd(ss + med + fed, true)} comes off, and ${usd(gross, true)} less that is ${usd(right, true)}.` }
        }],
        ['gross', (r) => {
          const h = r.int(10, 30), rate = r.pick([12, 13, 14, 15, 16]), off = cent(h * rate * 0.0765)
          return { scene: { rows: [['Hours', String(h)], ['Rate', usd(rate, true)], ['Deductions', usd(off, true)], ['Net pay', usd(h * rate - off, true)]] }, ask: 'The line for gross pay is smudged. What was it?', num: dollars(h * rate, 2), slips: [[h * rate - off, 'That’s net, after deductions.']], why: `${h} × ${usd(rate)} = ${usd(h * rate)}. Net plus the deductions gives the same.` }
        }],
        ['ytd', (r) => {
          const gross = r.int(15, 45) * 10, n = r.int(3, 9)
          return { scene: { text: ['Every check this year has been the same.'], rows: [['Gross this check', usd(gross, true)], ['Gross YTD', usd(gross * n, true)]] }, ask: 'How many checks have there been this year, this one included?', num: count(n, 'checks'), slips: [[n - 1, 'YTD has this check in it already.'], [n + 1, 'YTD has this check in it already, so nothing is added.']], why: `YTD is the year so far, this check included: ${usd(gross * n)} ÷ ${usd(gross)} = ${n}.` }
        }],
      ],
    },
    items: `
@wrong hours own
| Hours | 18
| Rate | $15.00
| Gross pay | $255.00
| Social Security | $15.81
| Medicare | $3.70
| Net pay | $235.49
? The worker did 18 hours at $15. Where does this stub first go wrong?
- Rate ~ $15 is the right rate.
= Gross pay
- Social Security ~ It’s 6.2% of the gross that’s printed, the usual rate. The trouble starts above it.
- Net pay ~ It’s what the lines above it give. The trouble starts higher up.
> 18 × $15 = $270. Someone paid 17 hours, and every line below it followed.
@wrong sum own
| Gross pay | $400.00
| Social Security | $24.80
| Medicare | $5.80
| Federal income tax | $10.00
| Net pay | $349.40
? Which line doesn’t follow from the ones above it?
- Social Security ~ It’s 6.2% of gross, the usual rate: $24.80.
- Medicare ~ It’s 1.45% of gross, the usual rate: $5.80.
- Federal income tax ~ It goes by a form the worker filled in, so the lines above don’t say what it should be.
= Net pay
> $400 − $24.80 − $5.80 − $10 = $359.40. It’s $10 short, so ask.
@all words withhold own
? Which of these come off between gross and net?
= Social Security
= Federal income tax withheld
- Sales tax ~ That’s added when you buy something. It isn’t on a pay stub.
- Overtime ~ That’s extra pay, so it’s part of gross.
= Health insurance the worker signed up for
> Taxes and things you chose come off gross. Overtime goes in before that.
@all check own
? Which would you check first, if a check looks small?
= Whether all the hours are there
= Whether the rate is the one you agreed on
= Whether there’s a deduction you don’t know
- Whether the YTD line is bigger than last time ~ It grows with every check, right or wrong, so it tells you nothing here.
> Hours, rate, and a surprise line explain most small checks.`,
  }),
] }

const SLICES = INCOME.brackets
const [, twelve, twentyTwo] = SLICES
/** How the tax on some income is worked out, slice by slice. */
function working(taxable: number): string {
  return SLICES.flatMap(([rate, from], i) => { const top = Math.min(taxable, SLICES[i + 1]?.[1] ?? Infinity); return top > from ? [`${rate}% of ${usd(top - from)} is ${usd((top - from) * rate / 100)}`] : [] }).join('. ')
}
const SLICE_ROWS = [['', 'Rate'], [`The first ${usd(twelve[1])}`, '10%'], [`From there to ${usd(twentyTwo[1])}`, '12%'], [`From there to ${usd(SLICES[3][1])}`, '22%']]

// Gross pay in twenties, here and below, so no share of it is half a cent and it doesn't matter when it's rounded.
const jobFica: Maker = ['both', (r) => {
  const gross = r.int(5, 40) * 20, right = cent(gross * 0.0765)
  return { scene: { text: [`A check has ${usd(gross)} of gross pay.`] }, ask: 'How much comes off for Social Security and Medicare together?', num: dollars(right, 2), slips: [[cent(gross * 0.062), 'That’s Social Security alone. Medicare is 1.45% more.'], [cent(gross - right), 'That’s what’s left. The question asks what comes off.'], [cent(gross * 0.153), 'That’s both halves. The employer pays the other one.']], why: `${FICA.social}% and ${FICA.medicare}% make ${FICA.both}%. ${FICA.both}% of ${usd(gross)} is ${usd(right, true)}.`, look: '6.2% and 1.45%, of gross.' }
}]
export const TAXED: Unit = { title: 'Taxes on pay', skills: [
  skill({
    id: 'mo.fica', title: 'Social Security and Medicare', facts: 'fica',
    idea: `Two taxes come off nearly every paycheck from the first dollar: ${FICA.social}% for Social Security and ${FICA.medicare}% for Medicare, ${FICA.both}% together. A stub may call them FICA. Your employer pays the same amount again, out of sight. No deduction covers you here, so even someone who owes no income tax pays these. For ${YEAR}, Social Security stops at ${usd(FICA.base)} of pay. Medicare never stops, and over ${usd(FICA.more.over)} it takes ${FICA.more.rate}% more.`,
    hint: `${FICA.social}% and ${FICA.medicare}% of gross come off, from the first dollar. The employer matches it.`,
    example: `| Gross pay | $200.00
| Social Security, 6.2% | $12.40
| Medicare, 1.45% | $2.90
| Together, 7.65% | $15.30
> The employer sends another $15.30 that isn’t in your stub’s math.
> A quick guess: a bit under 8 cents of every dollar.`,
    make: {
      number: [
        jobFica,
        ['one', (r) => {
          const gross = r.int(5, 40) * 20, social = r.bool(), rate = social ? FICA.social : FICA.medicare, right = cent(gross * rate / 100)
          return { scene: { text: [`Gross pay on this check is ${usd(gross)}.`] }, ask: `What should the ${social ? 'Social Security' : 'Medicare'} line say?`, num: dollars(right, 2), slips: [[cent(gross * (social ? 0.0145 : 0.062)), `That’s the ${social ? 'Medicare' : 'Social Security'} rate.`], [cent(gross * 0.0765), 'That’s the two of them together.']], why: `${rate}% of ${usd(gross)} is ${usd(right, true)}.` }
        }],
        ['sent', (r) => {
          const gross = r.int(5, 30) * 20, right = cent(gross * 0.0765 * 2)
          return { scene: { text: [`A worker earns ${usd(gross)}. Both the worker and the employer pay their share of Social Security and Medicare.`] }, ask: 'How much goes to the two programs in all?', num: dollars(right, 2), slips: [[right / 2, 'That’s the worker’s half. The employer sends the same again.']], why: `${FICA.both}% of ${usd(gross)} is ${usd(right / 2, true)}, and it’s paid twice: ${usd(right, true)}.` }
        }],
      ],
    },
    items: `
@all who fica
For ${YEAR}, a student earns $3,000 at a summer job in a café and owes no federal income tax.
? What’s true?
= Social Security still comes off each check
= Medicare comes off each check too
= The café pays a matching share
- Students get it back when they file ~ A refund is of income tax withheld. These two stay paid.
> Income tax has a deduction that can wipe it out. These two don’t.
@all cap fica
Someone’s pay for ${YEAR} goes past ${usd(FICA.base)} in November.
? What changes on the next check?
= The Social Security line goes to zero
- The Medicare line goes to zero ~ Medicare has no upper limit.
- Income tax stops too ~ Income tax keeps going, and at a higher rate on each new slice.
= Take-home pay goes up a little
> Only Social Security has a ceiling. It starts again in January.
@wrong stub fica
| Gross pay | $500.00
| Social Security | $31.00
| Medicare | $72.50
| Federal income tax | $20.00
? One of these deductions can’t be right. Which?
- Gross pay ~ That’s the starting number, and nothing disagrees with it.
- Social Security ~ 6.2% of $500 is $31.
= Medicare
- Federal income tax ~ It depends on the worker’s form, so $20 could be fine.
> 1.45% of $500 is $7.25. The point slipped one place, which costs $65.25.
@wrong small fica
| Line | Amount
| Gross pay | $240.00
| Social Security | $3.48
| Medicare | $14.88
| Net pay | $221.64
? Two amounts were swapped. Pick the line that should have the bigger one.
- Gross pay ~ Gross is right, and it isn’t part of the swap.
= Social Security
- Medicare ~ Medicare is the smaller rate, 1.45%.
- Net pay ~ Net comes out the same either way, so it doesn’t show the swap.
> 6.2% of $240 is $14.88, and 1.45% is $3.48. Net hides it, because both come off.`,
  }),
  skill({
    id: 'mo.brackets', title: 'Tax brackets', facts: 'brackets standard',
    idea: `Two steps. First take the standard deduction off your income: ${usd(INCOME.standard)} for ${YEAR}, for one adult filing alone. What’s left is taxable income. Then tax it in slices. Each bracket’s rate is for that slice only, so earning one more dollar never makes you worse off on the rest. “I’m in the 22% bracket” means the last slice is taxed at 22%, not all of it.`,
    hint: 'Each rate is only for its own slice. Going up a bracket changes nothing below it.',
    example: `| Income | $40,000
| Standard deduction for ${YEAR} | −${usd(INCOME.standard)}
| Taxable income | ${usd(40_000 - INCOME.standard)}
| 10% of the first ${usd(twelve[1])} | ${usd(twelve[1] * 0.1)}
| 12% of the next ${usd(40_000 - INCOME.standard - twelve[1])} | ${usd((40_000 - INCOME.standard - twelve[1]) * 0.12)}
| Tax | ${usd(taxOn(40_000 - INCOME.standard))}
> Someone “in the 12% bracket” paid about ${num(cent(Math.round(taxOn(40_000 - INCOME.standard) / 40) / 10))}% of what they earned in income tax.`,
    make: {
      number: [
        ['two', (r) => {
          const taxable = r.int(14, 50) * 1000, right = taxOn(taxable)
          return { scene: { text: [`Federal rates for ${YEAR}, one adult filing alone:`], rows: SLICE_ROWS }, ask: `What’s the tax on ${usd(taxable)} of taxable income?`, num: dollars(right), slips: [[taxable * 0.12, 'That taxes every dollar at 12%. The first slice is taxed at 10%.'], [taxable * 0.1, `Past ${usd(twelve[1])}, the rate is 12%.`]], why: `${working(taxable)}. Together, ${usd(right)}.`, look: `Fill the 10% slice first. How much is left over ${usd(twelve[1])}?` }
        }],
        ['taxable', (r) => {
          const income = r.int(20, 90) * 1000, right = income - INCOME.standard
          return { scene: { text: [`One adult filing alone earns ${usd(income)} in ${YEAR}. The standard deduction is ${usd(INCOME.standard)}.`] }, ask: 'What’s the taxable income?', num: dollars(right), slips: [[income, 'The standard deduction comes off before any tax is worked out.'], [income + INCOME.standard, 'A deduction comes off income. It isn’t added.']], why: `${usd(income)} − ${usd(INCOME.standard)} = ${usd(right)}. The first ${usd(INCOME.standard)} has no income tax on it.` }
        }],
        ['raise', (r) => {
          const over = r.int(2, 20) * 100, below = r.int(1, 9) * 100, start = twentyTwo[1] - below
          return { scene: { text: [`Someone’s taxable income for ${YEAR} is ${usd(start)}. They earn ${usd(below + over)} more. Up to ${usd(twentyTwo[1])} the rate on the last slice is 12%, and past it, 22%.`] }, ask: 'How much more federal income tax do they owe?', num: dollars(below * 0.12 + over * 0.22), slips: [[(below + over) * 0.22, `Only what’s past ${usd(twentyTwo[1])} is taxed at 22%.`], [(below + over) * 0.12, `Part of it lands past ${usd(twentyTwo[1])}, where the rate is 22%.`]], why: `${usd(below)} at 12% is ${usd(below * 0.12)}, and ${usd(over)} at 22% is ${usd(over * 0.22)}. Federal income tax leaves the other ${usd(below + over - below * 0.12 - over * 0.22)}.` }
        }],
        ['teen', (r) => {
          const earned = r.int(12, 60) * 100, interest = r.int(47, 95) * 10, off = earned + INCOME.dependent.add
          return { scene: { text: [`A student whose parents can claim them earns ${usd(earned)} at a job in ${YEAR}, and ${usd(interest)} of interest from a bank. Their standard deduction is what they earned plus ${usd(INCOME.dependent.add)}.`] }, ask: 'How much of it is federal taxable income?', num: dollars(interest - INCOME.dependent.add), slips: [[earned + interest, 'The deduction comes off first.'], [interest, `The deduction is ${usd(INCOME.dependent.add)} more than the pay, so it covers some of the interest too.`], [off, 'That’s the deduction itself.'], [0, 'It covers all the pay, and not quite all the interest.']], why: `${usd(earned)} + ${usd(interest)} = ${usd(earned + interest)}, less ${usd(off)} is ${usd(interest - INCOME.dependent.add)}. The pay itself is covered, which is how a small job ends up with no income tax.` }
        }],
      ],
    },
    items: `
@predict past brackets
A raise moves someone $1,000 past the line where the 22% bracket starts.
? What happens to their tax on everything below the line?
= Nothing
- It goes up to 22% ~ The new rate is for the slice past the line and no further.
- It goes up a little ~ The slices below keep the rates they had.
< The $1,000 past the line is taxed $220. The rest is taxed just as it was, so $780 of it is left after federal income tax.
> A raise can’t cost you money through brackets, whatever people say at work.
@predict cross brackets
Taxable income goes from $1 under the line for the 22% bracket to $1 over it.
? How much more federal income tax is that?
= Less than a dollar
- Several hundred dollars ~ That would be true if every dollar moved to the new rate. Only one does.
- 22% of everything ~ Only the slice past the line is taxed at 22%.
< One dollar is taxed at 12% and one at 22%. That’s 34 cents for the two of them.
> There’s no cliff at the edge of a bracket. The rate steps up, and only on what comes after.
@wrong said brackets
Four people talk about brackets.
? Who has it wrong?
- “My last dollar is taxed more than my first one.” ~ That’s right. Rates climb with each slice.
= “I turned down a shift, because it would’ve put all my pay in a higher bracket.”
- “I’m in the 22% bracket, but I pay less than 22% of my income.” ~ That’s right. The lower slices pull the share down.
- “The first part of what I earn has no income tax on it.” ~ That’s right. That’s the standard deduction.
> Only the part past the line gets the higher rate. That shift would have left them with more money.
@wrong sum brackets standard
An adult filing alone earned $30,000 in ${YEAR}.
? Which line of their math goes wrong?
- $30,000 − ${usd(INCOME.standard)} = ${usd(30_000 - INCOME.standard)} ~ That’s the standard deduction coming off, as it should.
- 10% of ${usd(twelve[1])} = ${usd(twelve[1] / 10)} ~ That’s the first slice.
= 12% of ${usd(30_000 - INCOME.standard)} = ${usd((30_000 - INCOME.standard) * 0.12)}
- Add the slices for the tax ~ That’s the right last step.
> The 12% is only for what’s past ${usd(twelve[1])}: ${usd(30_000 - INCOME.standard - twelve[1])}, not the whole ${usd(30_000 - INCOME.standard)}.`,
  }),
  skill({
    id: 'mo.refund', title: 'Why a refund isn’t a gift', facts: 'withhold file w4',
    idea: 'Form W-4, which you fill in at a new job, sets how much income tax comes off each check. It’s a guess. Owed none last year, and expect none now? You can claim exempt, a year at a time. After the year, a W-2 lists your pay and what was taken. Filing a return settles it: pay what’s short, or get back what’s over. A refund is your own money, late. File for it even if you don’t have to.',
    hint: 'A refund is what was withheld, less what you owed. It was yours all along.',
    example: `| Income tax withheld over the year | $420
| Income tax owed | $150
| Refund | $270
> $420 − $150 = $270 comes back.
> The government held it for months and paid nothing for that.`,
    make: {
      number: [
        ['back', (r) => {
          const owed = r.int(0, 30) * 10, more = r.int(3, 60) * 10
          return { scene: { rows: [['Federal income tax withheld', usd(owed + more)], ['Federal income tax owed', usd(owed)]] }, ask: 'How big is the refund?', num: dollars(more), slips: [[owed + more, 'Only what was taken past what’s owed comes back.'], [2 * owed + more, 'What’s owed comes off. It isn’t added.']], why: `${usd(owed + more)} was taken, ${usd(owed)} was owed, so ${usd(more)} comes back.` }
        }],
        ['pay', (r) => {
          const had = r.int(20, 90) * 10, short = r.int(3, 40) * 10
          return { scene: { rows: [['Federal income tax withheld', usd(had)], ['Federal income tax owed', usd(had + short)]] }, ask: 'How much is left to pay when filing?', num: dollars(short), slips: [[had + short, 'Most of that was paid already, a little from each check.']], why: `${usd(had + short)} − ${usd(had)} = ${usd(short)}. The total tax is the same either way. Only when it’s paid changes.` }
        }],
        ['per-check', (r) => {
          const n = r.pick([12, 24, 26]), each = r.int(4, 40)
          return { scene: { text: [`Someone gets a refund of ${usd(n * each)} every spring, and is paid ${n} times a year.`] }, ask: 'If just the right amount were withheld, how much bigger would each check be?', num: dollars(each, 2), slips: [[cent(n * each / 12), `That spreads it over 12 months. There are ${n} checks.`]], why: `${usd(n * each)} ÷ ${n} = ${usd(each)} a check. Some people like the lump sum, but it’s the same money.` }
        }],
      ],
    },
    items: `
@order year withhold file
? Put a year of income tax in order.
+ Fill in Form W-4 when the job starts
+ Tax is withheld from each check
+ The year ends, and the W-2 comes by about the end of January
+ File a return, which works out what was really owed
+ Get back what was over, or pay what’s short
> The W-4 sets the guess, the checks pay it, and the return settles it.
@order hand withhold
? Someone files a return. Put these in order.
+ Add up the year’s income, from the W-2 and anything else
+ Take off the standard deduction
+ Work out the tax on what’s left
+ Set it against what was withheld
+ Ask for the extra back, or pay the gap
> The refund is the very last step, and comes from comparing two numbers.
@all file file
A student earned $2,500 last year. $60 of federal income tax was withheld, and none was owed.
? What’s true?
= They can get the $60 back
= They have to file a return to get it
- It comes back by itself in spring ~ Nobody sends it until a return asks for it.
- Filing would cost them $60 more ~ Owing no tax is the reason to file: the whole $60 is theirs.
> You may not have to file at all. File anyway when there’s withheld tax to get back.
@all w4 w4
Someone owed no federal income tax last year and expects to owe none this year.
? What can they do on Form W-4?
= Claim exempt, so no federal income tax is withheld
= Leave it as it is, and get the money back by filing
- Stop Social Security from coming off ~ A W-4 is only about income tax.
- Claim exempt once, for good ~ It’s for one year at a time. It has to be done again the next year.
> Both work out the same in the end. One keeps the money in each check, the other gives it back in spring.
@choose ad withhold file
An ad says: “Get the BIGGEST refund with us!”
? What does a bigger refund usually mean?
= Too much was taken from the checks
- Less tax was owed in the end ~ It can go with that, but a refund alone doesn’t say so. It’s the gap between two numbers.
- The government added interest for waiting ~ A normal refund has none. It’s only what was over.
- The preparer found free money ~ They can find a deduction someone missed. They can’t add money that wasn’t withheld or due.
> Look at the tax owed, not the refund. That’s the number that costs you.`,
  }),
  skill({
    id: 'mo.forms', title: 'W-2, 1099, and working for yourself', facts: 'fica self form1099 w2 all-income',
    idea: `An employee gets a W-2: the year’s pay, and the taxes already taken out. Work for yourself, and nothing is taken out. A business that paid you ${usd(FORM_1099)} or more in ${YEAR}, by check, cash or transfer, sends a 1099-NEC. You owe both halves of Social Security and Medicare: ${SELF.rate}% on ${SELF.on}% of the profit, once that ${SELF.on}% comes to ${usd(SELF.from)}. You may owe income tax too. No form in the mail? It’s still income.`,
    hint: 'On a 1099 nobody has taken any tax out yet, and you pay both halves. Set some aside.',
    example: `| Paid for building a web page | $1,000
| Spent on it (a domain name) | −$20
| Profit | $980
| ${SELF.on}% of the profit | ${usd(980 * 0.9235, true)}
| ${SELF.rate}% of that | ${usd(980 * 0.9235 * 0.153, true)}
> About 14 cents of each dollar of profit, before any income tax.
> Setting aside a share of each payment as it comes in keeps April calm.`,
    make: {
      number: [
        ['self-tax', (r) => {
          const profit = r.int(5, 60) * 100, right = cent(profit * 0.9235 * 0.153)
          return { scene: { text: [`Someone’s side business has ${usd(profit)} of profit for ${YEAR}. Self-employment tax is ${SELF.rate}% of ${SELF.on}% of the profit.`] }, ask: 'What’s the self-employment tax? Go to the cent.', num: dollars(right, 2), slips: [[cent(profit * 0.153), `Take ${SELF.on}% of the profit first.`], [cent(profit * 0.0765), 'That’s an employee’s half. On your own you pay both.']], why: `${SELF.on}% of ${usd(profit)} is ${usd(profit * 0.9235, true)}, and ${SELF.rate}% of that is ${usd(right, true)}.` }
        }],
        ['profit', (r) => {
          const paid = r.int(8, 40) * 50, costs = [r.int(1, 9) * 5, r.int(2, 12) * 5], right = paid - costs[0] - costs[1]
          return { scene: { rows: [['Paid by customers', usd(paid)], ['Supplies', usd(costs[0])], ['Website fees', usd(costs[1])]] }, ask: 'How much of this is profit, the part that’s taxed?', num: dollars(right), slips: [[paid, 'What it cost to do the work comes off first.'], [paid + costs[0] + costs[1], 'Costs come off what was paid.']], why: `${usd(paid)} − ${usd(costs[0])} − ${usd(costs[1])} = ${usd(right)}. Keep the receipts: they’re what shows the costs.` }
        }],
        ['aside', (r) => {
          const pay = r.int(4, 40) * 25, pct = r.pick([20, 25, 30])
          return { scene: { text: [`A customer pays ${usd(pay)}. The plan is to put ${pct}% of every payment aside for taxes.`] }, ask: 'How much goes aside?', num: dollars(pay * pct / 100, 2), slips: [[pay * (100 - pct) / 100, 'That’s what’s left to use.']], why: `${pct}% of ${usd(pay)} is ${usd(pay * pct / 100)}. If the tax comes out lower, the rest is yours.` }
        }],
      ],
    },
    items: `
@all differ self w2 fica
Two people each make $5,000. One is an employee. One works for themselves.
? What’s true only of the one working for themselves?
= Nothing was taken out along the way
= They pay both halves of Social Security and Medicare
- They never have to pay income tax ~ The rules are the same for both. It depends on how much they make in all.
- They get a W-2 ~ A W-2 is for an employee.
= What the work cost them comes off before tax
> An employer pays half of Social Security and Medicare, and takes your taxes out along the way. On your own, you do both.
@all still-income all-income form1099
A neighbor pays $300 in cash for a website. No form ever comes.
? What’s true?
= It counts as income
- With no 1099, it doesn’t have to be reported ~ The form tells the IRS what a business paid. The income counts with or without it.
- Cash isn’t taxed ~ How it’s paid makes no difference.
= A record of what was paid and spent will help later
> Income is income. The form is only one way it gets written down.
@wrong w2 w2
A W-2 shows these boxes.
| 1. Wages, tips, other compensation | $4,000.00
| 2. Federal income tax withheld | $90.00
| 4. Social Security tax withheld | $248.00
| 6. Medicare tax withheld | $58.00
? The worker owed no income tax. Which line can come back as a refund?
- Box 1 ~ That’s what they were paid. They have it already.
= Box 2
- Box 4 ~ Social Security starts at the first dollar, and stays paid.
- Box 6 ~ Medicare starts at the first dollar, and stays paid.
> Filing a return gets the $90 back.
@order own-tax self
A year of working for yourself is over.
? Put these in order, to find the self-employment tax.
+ Add up everything customers paid
+ Take off what the work cost you
+ Take 92.35% of that profit
+ Take 15.3% of the result
> Costs come off first, so every receipt you kept makes the tax a little smaller.
@order first-job all-income self
Someone does a first paid job on their own.
? Put this in a sensible order.
+ Agree on the work and the price in writing
+ Do the work, and keep the receipts for what it costs
+ Send the invoice, and get paid
+ Put a share of the payment aside for tax
+ Report the profit on that year’s return
> The share goes aside when the money arrives, because nobody else is doing it for you.`,
  }),
] }

