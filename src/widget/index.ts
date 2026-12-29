// What the build runs to write /widget.json and /widget-trivia.json (scripts/vite-widget.ts). It loads
// every bank at once, so the app itself never imports it.

import { pathOf } from '../app/router.ts'
import '../gen/reading/load-now.ts'
import '../gen/riddles/load-now.ts'
import '../gen/spelling/load-now.ts'
import '../gen/trivia/load-now.ts'
import '../gen/words/load-now.ts'
import '../gen/writing/load-now.ts'
import { allFacts } from '../gen/trivia/trivia.ts'
import { allWords } from '../gen/words/words.ts'
import { makeWidget, toJson, type Banks } from './make.ts'
import { NEWS_LINES } from './news.ts'
import { APP_URL } from './shape.ts'
import { subjectLines } from './subjects.ts'
import { makeTrivia, triviaToJson } from './trivia.ts'

export const banks = (): Banks => ({ words: allWords(), facts: allFacts(), subjects: subjectLines(), news: NEWS_LINES })
export const widgetJson = (built: Date): string => toJson(makeWidget(banks(), built))
export const triviaJson = (): string => triviaToJson(makeTrivia(allFacts(), APP_URL + pathOf('games')))
