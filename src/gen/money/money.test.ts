import { checkBank } from '../plain/check/checks.ts'
import { CHECK_MONEY } from './check.ts'
import { MONEY } from './index.ts'

checkBank(MONEY, 'mo.', CHECK_MONEY, { choose: 10 })
