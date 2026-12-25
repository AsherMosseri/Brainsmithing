# Money

24 skills in six units: getting paid, taxes, spending, saving and borrowing, keeping it safe, and money at work. What the lesson pages share is in `docs/lessons.md`.

The people and shops are made up. The situations are ordinary ones: a first job, a pay slip, a receipt, a trial that renews. Nothing in it is advice about anyone's own money, and nothing says what to buy or invest in.

## The numbers that change each year

They're all in **`src/gen/money/year.ts`**, each with the page it's from and the day it was read: the standard deduction, the brackets, Social Security's limit, the minimum wages, the amount that brings a 1099-NEC, the deduction for tips. The page says "for 2026" wherever one shows.

To move to the next year:

1. **Wait for January.** Pay earned in 2026 is settled in spring 2027 with 2026's numbers, and pay from January 1, 2027 goes by 2027's. The page speaks of pay now, so it moves on around January 1. The new numbers are out before that: the Social Security limit in October, and the IRS's yearly Revenue Procedure in the fall.
2. Read each page named in `year.ts` again, and take the number for the new year: the Social Security page already lists the next one beside this one. Two addresses hold a year and need the new one's page: the Revenue Procedure (`rp-25-32` is for 2026) and Schedule SE (`f1040sse--2026`).
3. Change the numbers, the dates read and `YEAR` in `year.ts`. Then change what's typed apart on purpose in `src/gen/money/check.ts`: the table of brackets, and the $16,100 and $1,350 in `mo.brackets/teen`.
4. Look over the few words that are typed by hand: "22%", "$220", "$780" and "34 cents" in the questions on brackets, if a rate changed; the lead in `src/ui/money/Money.tsx`; and what `data/lessons/money.json` says, with the W-2's date (February 1, 2027 for 2026, since January 31 is a Sunday).
5. Raise the versions of the skills whose answers moved (`src/gen/plain/subjects.ts`): `mo.tips`, `mo.fica`, `mo.brackets` and `mo.forms`, as a rule.
6. Run `npx vitest run src/gen/money scripts/lesson-sources.test.ts src/ui/plain`.

Two things in it aren't for good. The tips deduction ends after 2028, and $2,000 for a 1099-NEC moves with prices from 2027.

What isn't yearly, and changes only by law: 6.2%, 1.45% and the 0.9% over $200,000, the 92.35% and $400 of self-employment tax, $250,000 of deposit insurance, and the most a stolen card can cost.

## To the cent

A question is made so that every fair way of rounding gives one answer. Pay in the FICA questions goes by twenties, so no share of it is half a cent. "The highest price tag you can afford" uses only amounts where dividing and rounding down agrees with a register that rounds the tax to the nearest cent. At $50 and 8% they don't: a $46.30 tag rings up at $50.00.

## What it leaves out

State income tax by state, property tax, capital gains, itemizing, retirement accounts, insurance, student loans and mortgages. Taxes here are one adult filing alone, and a dependent with a first job.
