// What the rest of the app knows of the plain subjects, Money and the rest, without
// fetching their lessons: small data only, since it's in the main file.

export interface Plain { screen: 'money' | 'thinking' | 'computers' | 'biology' | 'chemistry' | 'physics' | 'business' | 'skills' | 'speaking' | 'geography' | 'history' | 'earth' | 'engineering' | 'sat' | 'sources' | 'italian' | 'spanish-reading' | 'maps'; name: string; prefix: string }
export const PLAIN: readonly Plain[] = [
  { screen: 'money', name: 'Money', prefix: 'mo.' },
  { screen: 'thinking', name: 'Clear thinking', prefix: 'logic.' },
  { screen: 'computers', name: 'How computers work', prefix: 'cs.how.' },
  { screen: 'biology', name: 'Biology', prefix: 'sci.bio.' },
  { screen: 'chemistry', name: 'Chemistry', prefix: 'sci.chem.' },
  { screen: 'physics', name: 'Physics', prefix: 'sci.phys.' },
  { screen: 'business', name: 'Business', prefix: 'biz.' },
  { screen: 'skills', name: 'Everyday skills', prefix: 'life.do.' },
  { screen: 'speaking', name: 'Speaking and people', prefix: 'life.say.' },
  { screen: 'geography', name: 'Geography', prefix: 'geo.' },
  { screen: 'history', name: 'History', prefix: 'hist.' },
  { screen: 'earth', name: 'Earth and space', prefix: 'earth.' },
  { screen: 'engineering', name: 'Engineering', prefix: 'eng.' },
  { screen: 'sat', name: 'SAT', prefix: 'sat.' },
  { screen: 'sources', name: 'Sources and short answers', prefix: 'src.' },
  { screen: 'italian', name: 'Italian', prefix: 'it.' },
  // Spanish's own skills are under es.g. (gen/spanish).
  { screen: 'spanish-reading', name: 'Spanish reading', prefix: 'es.r.' },
  { screen: 'maps', name: 'Maps and flags', prefix: 'map.' },
]
const of = (id: string) => PLAIN.find((s) => id.startsWith(s.prefix))
export const isPlain = (id: string): boolean => of(id) !== undefined
/** Names that don't read right from their ids alone. */
const READ: Readonly<Record<string, string>> = { 'sci.bio.dna': 'DNA', 'sci.bio.x-linked': 'genes on the X', 'biz.past': 'asking what they did', 'biz.word': 'keeping your word', 'life.do.call': 'calling 911', 'life.do.cpr': 'CPR', 'life.do.food-safe': 'food safety', 'life.do.stroke-seizure': 'stroke and seizure', 'life.say.ends': 'opening and ending', 'life.say.no': 'saying no',
  'logic.some': 'all, some and none', 'logic.two-jobs': 'one word, two jobs', 'logic.small': 'small groups', 'logic.many': 'one study or many', 'logic.times-what': '“twice as likely”', 'logic.look-back': 'looking back from a failure', 'logic.smooth': 'smooth and wrong',
  'geo.green-revolution': 'the Green Revolution', 'geo.move': 'why people move', 'geo.pyramid': 'a country’s ages', 'geo.transition': 'from many births to few', 'hist.check': 'checking sources', 'hist.cold-war': 'the Cold War', 'hist.constitution': 'the Constitution', 'hist.depression': 'the Depression', 'hist.time': 'centuries', 'hist.wars': 'the world wars', 'eng.choose': 'choosing', 'eng.honest': 'speaking up', 'eng.print': '3D prints', 'eng.reliable': 'spares and checklists',
  'earth.clock': 'dating rock', 'earth.inside': 'what’s inside', 'earth.edges': 'plate edges', 'earth.dew': 'the dew point', 'earth.sure': 'feedbacks and ranges', 'earth.far': 'how far things are', 'earth.worlds': 'other worlds',
  'sat.test': 'how it’s built', 'sat.work': 'how to work', 'sat.main': 'the main idea', 'sat.numbers': 'evidence in numbers', 'sat.ends': 'where a sentence ends', 'sat.inside': 'marks in a sentence',
  'src.verbs': 'what the verb asks for', 'src.short': 'when a few words are enough', 'src.describe': 'describe or explain', 'src.sides': 'comparing and weighing up', 'src.heads': 'heads before numbers', 'src.change': 'what a graph does', 'src.share': 'how many or what share', 'src.cant': 'what numbers can’t say', 'src.map-kinds': 'kinds of map', 'src.pattern': 'saying a pattern', 'src.map-cant': 'what a map hides', 'src.who': 'who, when, for whom, why', 'src.good-for': 'what a source is good for', 'src.disagree': 'two that disagree', 'src.picture': 'pictures', 'src.three': 'three sentences', 'src.parts': 'parts A to G', 'src.time': 'your minutes', 'src.reader': 'what the reader looks for', 'src.near': 'nearly there',
  'it.c-g': 'C, G and SC', 'it.gn-gli': 'GN and GLI', 'it.double': 'double letters', 'it.endings': 'how words end', 'it.starts': 'how words start', 'it.insides': 'the middle of a word', 'it.be-have': 'being and having', 'it.regular': 'regular verbs', 'it.going': 'going, doing, coming', 'it.want': 'want, can, must, know', 'it.way': 'asking the way', 'it.past-have': 'the past with having', 'it.past-be': 'the past with being',
  'es.r.who': 'who does it', 'es.r.first': 'what came first', 'es.r.implied': 'what it doesn’t say', 'es.r.whole': 'a longer text',
  'map.continents': 'the continents', 'map.flag-crosses': 'flags with crosses', 'map.flag-bands': 'flags in bands', 'map.flag-sky': 'flags with moons, stars and suns' }
/** "us-south" is a name: US South. So are the other places a map lesson is on. */
const place = (s: string) => s.replace(/(^| )\w/g, (x) => x.toUpperCase()).replace(/^Us /, 'US ')
/** A name for the few places outside the page that list a skill: "Money: sales tax". */
export function titlePlain(id: string): string | undefined {
  const s = of(id)
  if (!s) return undefined
  const words = id.slice(s.prefix.length).replace(/-/g, ' ')
  return `${s.name}: ${READ[id] ?? (s.screen === 'maps' ? place(words) : words)}`
}

/** Bump a skill's version when its questions change after it has shipped. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const plainVersion = (id: string): number => VERSIONS[id] ?? 1
