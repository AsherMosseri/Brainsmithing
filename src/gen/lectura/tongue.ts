// Which parts of a question are in Spanish, for whoever marks them for a screen
// reader or reads them aloud. What's between backticks is always Spanish, and so
// are a scene's rows. A scene's text, a hint and every reason are in English.

import type { Problem } from '../plain/problem.ts'

const SPANISH = /[¿¡ñáéíóú]|\b(?:el|la|los|las|un|una|de|del|que|se|es|son|su|sus|le|lo|al|por|para|con|en|muy|ya|cuando|todo|nadie|algo|va|vamos|voy|mi|mis|nada|puedo)\b/gi
const ENGLISH = /\b(?:the|a|an|of|is|are|was|were|it|its|to|and|in|on|at|for|with|that|you|your|they|their|there|this|don’t|didn’t|not|who|what|someone|one)\b/gi
const count = (s: string, re: RegExp): number => s.match(re)?.length ?? 0
/** Words outside backticks that are Spanish, as a whole. */
export function isSpanish(text: string): boolean {
  const bare = text.replace(/`[^`]*`/g, ' ')
  return count(bare, SPANISH) > count(bare, ENGLISH)
}
/** What a made question's choices are, where they're too short to tell. */
const SPANISH_CHOICES: readonly string[] = ['sort-them', 'which-first', 'three', 'tone']
/** Whether the question, and its choices, are to be read as Spanish. True and False never are. */
export function tongue(p: Problem): { ask: boolean; options: boolean } {
  return { ask: isSpanish(p.ask), options: p.kind !== 'sure' && p.options.length > 0 && (SPANISH_CHOICES.includes(p.maker) || isSpanish(p.options.map((o) => o.text).join(' '))) }
}
