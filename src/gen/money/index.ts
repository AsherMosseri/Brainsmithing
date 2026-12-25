// Every unit of Money, and questions from it. Fetched when the page first opens.

import { bankOf } from '../plain/problem.ts'
import { PAID, TAXED } from './units/a.ts'
import { SPENDING } from './units/b.ts'
import { BORROWING } from './units/c.ts'
import { BUSINESS, INVESTING, SAFE } from './units/d.ts'

export const MONEY = bankOf([PAID, TAXED, SPENDING, BORROWING, SAFE, INVESTING, BUSINESS])
