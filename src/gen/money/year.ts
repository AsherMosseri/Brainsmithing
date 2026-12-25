// The money numbers that a law or an agency changes, all in this one file with
// their year and where each was read. Everything that shows one says "for 2026".
// Moving to the next year, step by step, is in docs/money.md. In short: read each
// page again, change the numbers and the year here, change the table and the
// deduction in check.ts, which are typed apart on purpose, raise the versions of
// the skills whose answers moved (gen/plain/subjects.ts), and run the tests.

export const YEAR = 2026

/** Social Security and Medicare, a worker's share. https://www.ssa.gov/oact/cola/cbb.html, read December 25, 2026. */
export const FICA = { social: 6.2, medicare: 1.45, both: 7.65, /** Social Security stops here for the year. */ base: 184_500, /** Medicare, past this much pay in a year: withheld, and not matched. https://www.irs.gov/taxtopics/tc560, read the same day. */ more: { rate: 0.9, over: 200_000 } } as const
/** On your own, both shares, on 92.35% of the profit, once that 92.35% is $400: a profit of about $433. Schedule SE for 2026, lines 4a to 4c. https://www.irs.gov/pub/irs-prior/f1040sse--2026.pdf, read December 25, 2026. */
export const SELF = { rate: 15.3, on: 92.35, from: 400 } as const
/**
 * Revenue Procedure 2025-32, sections 4.01 and 4.14, for tax year 2026, one person filing alone.
 * https://www.irs.gov/pub/irs-drop/rp-25-32.pdf, read December 25, 2026.
 */
export const INCOME = {
  standard: 16_100,
  /** For someone a parent can claim: what they earned plus `add`, at least `least`, at most the standard one. */
  dependent: { least: 1_350, add: 450 },
  /** Each rate, and where it starts, for taxable income. */
  brackets: [[10, 0], [12, 12_400], [22, 50_400], [24, 105_700], [32, 201_775], [35, 256_225], [37, 640_600]] as readonly (readonly [rate: number, from: number])[],
} as const
/** A business reports what it paid someone on their own from this much a year. https://www.irs.gov/instructions/i1099mec, read December 25, 2026. */
export const FORM_1099 = 2_000
/** By the hour, under federal law. https://www.dol.gov/agencies/whd/minimum-wage/faq, read December 25, 2026. */
export const WAGE = { least: 7.25, tipped: 2.13, youth: 4.25, youthDays: 90, youthUnder: 20 } as const
/** Income tax can be taken off this much in tips a year, through 2028. The other two taxes stay. https://www.irs.gov/taxtopics/tc761, read December 25, 2026. */
export const TIPS = { most: 25_000, until: 2028 } as const
/** Hours a week before overtime. https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay, read December 25, 2026. */
export const OVERTIME = { after: 40, times: 1.5 } as const

/** Federal income tax on taxable income, one slice at a time. */
export function taxOn(taxable: number): number {
  return INCOME.brackets.reduce((sum, [rate, from], i) => { const to = INCOME.brackets[i + 1]?.[1] ?? Infinity; return sum + Math.max(0, Math.min(taxable, to) - from) * rate / 100 }, 0)
}
