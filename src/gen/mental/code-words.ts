// The number code (the major system): each digit has a consonant sound, and
// vowels, w, h and y have none. The words are ordinary ones whose sounds are
// plain in American English: no silent or soft surprises, no "th" and no "ng".
// None starts with an s or z sound, because a number typed on a keypad can't
// start with 0.

export const CODE: Record<string, number> = { s: 0, z: 0, t: 1, d: 1, n: 2, m: 3, r: 4, l: 5, j: 6, sh: 6, ch: 6, k: 7, g: 7, f: 8, v: 8, p: 9, b: 9 }
export interface CodeWord { word: string; sounds: string[] }

const list = (s: string): CodeWord[] => s.trim().split(/\s*\n\s*|\s*;\s*/).map((x) => { const [word, ...sounds] = x.split(' '); return { word, sounds } })
export const CODE_WORDS: readonly CodeWord[] = [
  ...list(`team t m; tree t r; deer d r; tail t l; dish d sh; dog d g; duck d k; dove d v; tape t p; tub t b
    note n t; net n t; noon n n; name n m; nail n l; nose n z; neck n k; nap n p; notch n ch; map m p; mud m d; moon m n; mail m l; mouse m s; movie m v; match m ch
    rat r t; road r d; rain r n; ram r m; roll r l; rock r k; roof r f; rope r p; rose r z; reach r ch
    lid l d; lion l n; lime l m; leaf l f; lip l p; lake l k; log l g; lace l s; leash l sh; lab l b
    jet j t; jam j m; jar j r; jeep j p; ship sh p; shell sh l; sheet sh t; chain ch n; chair ch r; cheese ch z; check ch k; chop ch p
    coat k t; cat k t; coin k n; can k n; car k r; coal k l; cake k k; cave k v; cup k p; goat g t; gum g m; goose g s; game g m; cash k sh; comet k m t
    fan f n; foot f t; foam f m; fire f r; fish f sh; fig f g; vine v n; vase v s; veil v l
    boat b t; bed b d; bean b n; bear b r; ball b l; bush b sh; beach b ch; book b k; beef b f; pipe p p; pan p n; pool p l; peach p ch; bus b s; puppy p p`),
  ...list(`tomato t m t; tunnel t n l; dinner d n r; tiger t g r; ticket t k t; table t b l; domino d m n; tulip t l p
    melon m l n; mitten m t n; mirror m r r; medal m d l; motor m t r; metal m t l; muffin m f n
    robot r b t; rabbit r b t; ribbon r b n; rocket r k t; ladder l d r; lemon l m n; letter l t r; label l b l; level l v l; locket l k t; ladle l d l
    camel k m l; camera k m r; carrot k r t; cabin k b n; guitar g t r; gallon g l n; kitten k t n; cotton k t n; copper k p r; coral k r l; cookie k k
    button b t n; butter b t r; bottle b t l; bucket b k t; balloon b l n; banana b n n; paper p p r; pepper p p r; potato p t t; pocket p k t; pickle p k l; pilot p l t; pirate p r t; panda p n d; parrot p r t; beetle b t l; barrel b r l; pebble p b l; baker b k r; pajama p j m
    jacket j k t; chicken ch k n; shovel sh v l; shampoo sh m p; violin v l n; ferret f r t; vanilla v n l; helmet l m t`),
]
