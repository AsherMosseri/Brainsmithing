# Money

24 skills in six units: getting paid, taxes, spending, saving and borrowing, keeping it safe, and money at work. What the lesson pages share is in `docs/lessons.md`.

The people and shops are made up. The situations are ordinary ones: a first job, a pay slip, a receipt, a trial that renews. Nothing in it is advice about anyone's own money, and nothing says what to buy or invest in.

## The numbers that change each year

They're all in **`src/gen/money/year.ts`**, each with the page it's from and the day it was read: the standard deduction, the brackets, Social Security's limit, the minimum wages, the amount that brings a 1099-NEC, the deduction for tips. The page says "for 2026" wherever one shows.

To move to a new year:

1. Read the new numbers on the pages named there. The IRS puts out its yearly Revenue Procedure in the fall, and the Social Security limit comes out in October.
2. Change them and the year in `year.ts`, and the table in `src/gen/money/check.ts`, which is typed apart on purpose.
3. Change the year in the lead in `src/ui/money/Money.tsx`, and what `data/lessons/money.json` says.
4. Raise the versions of the skills whose answers moved (`src/gen/plain/subjects.ts`).
5. Run `npx vitest run src/gen/money scripts/lesson-sources.test.ts src/ui/plain`.

Two things in it aren't for good. The tips deduction ends after 2028, and $2,000 for a 1099-NEC moves with prices from 2027.

## What it leaves out

State income tax by state, property tax, capital gains, itemizing, retirement accounts, insurance, student loans and mortgages. Taxes here are one adult filing alone, and a dependent with a first job.
