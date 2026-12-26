// Every unit of Everyday skills, and questions from it. Fetched when the page
// first opens.

import { bankOf } from '../plain/problem.ts'
import { COOKING } from './units/a.ts'
import { HOME } from './units/b.ts'
import { RIGHT_NOW } from './units/c.ts'
import { SIGNS } from './units/d.ts'
import { AROUND } from './units/e.ts'
import { PAPERS } from './units/f.ts'

export const SKILLS = bankOf([COOKING, HOME, RIGHT_NOW, SIGNS, AROUND, PAPERS])
