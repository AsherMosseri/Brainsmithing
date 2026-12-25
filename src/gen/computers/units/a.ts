// Everything is numbers: binary, hex, text, pictures, sound, and making it all
// smaller.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'

const bin = (n: number, width = 1) => n.toString(2).padStart(width, '0')
const hex = (n: number, width = 1) => n.toString(16).toUpperCase().padStart(width, '0')
const PLACES = [128, 64, 32, 16, 8, 4, 2, 1]
/** "64 + 4 + 1" */
const sumOf = (n: number) => PLACES.filter((p) => n & p).join(' + ')

/** A line of text that has some of what isn't plain ASCII, and what UTF-8 gives each: letters with marks 2, most other scripts 3, emoji 4. */
const TEXTS: readonly (readonly [string, string])[] = [
  ['hi', ''], ['robot', ''], ['jalapeño', 'ñ takes 2'], ['café', 'é takes 2'], ['naïve', 'ï takes 2'], ['OK 👍', '👍 takes 4, and the space takes 1'], ['5 €', '€ takes 3, and the space takes 1'],
  ['mañana', 'ñ takes 2'], ['go 🤖', '🤖 takes 4, and the space takes 1'], ['日本', 'each of these takes 3'], ['über', 'ü takes 2'], ['π = 3', 'π takes 2, and each space takes 1'], ['résumé', 'each é takes 2'], ['hello!', ''], ['día 1', 'í takes 2, and the space takes 1'], ['🎧🎧', 'each takes 4'],
]
const bytes = (s: string): number => [...s].reduce((n, ch) => { const c = ch.codePointAt(0)!; return n + (c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4) }, 0)

/** AAAB as 3A1B. */
export const runs = (s: string): string => [...s.matchAll(/(.)\1*/g)].map((m) => `${m[0].length}${m[1]}`).join('')

export const NUMBERS: Unit = { title: 'Everything is numbers', skills: [
  skill({
    id: 'cs.how.binary', title: 'Binary', facts: 'byte own',
    idea: 'A computer’s smallest piece of memory holds one of two states, so it counts with two digits, 0 and 1. Each place is worth twice the one to its right: 1, 2, 4, 8, 16. To read `1101`, add the places that have a 1: 8 + 4 + 1 = 13. One digit is a bit, and eight of them are a byte. Every extra bit doubles how many different things you can write down.',
    hint: 'Each place is worth double the one on its right. Add up the places with a 1.',
    example: `| Place | 16 | 8 | 4 | 2 | 1
| Digit | 1 | 0 | 1 | 1 | 0
> 16 + 4 + 2 = 22, so 10110 is 22.
> Five bits run from 0 to 31: that’s 32 different numbers.`,
    make: {
      number: [
        ['read', (r) => { const n = r.int(17, 255); return { ask: `What is \`${bin(n)}\` as an ordinary number?`, num: count(n), slips: [[parseInt([...bin(n)].reverse().join(''), 2), 'You may be reading it from the wrong end. The place on the right is worth 1.'], [Number(bin(n)), 'That reads it as an ordinary number. Each place here is worth double the last, not ten times it.']], why: `${sumOf(n)} = ${n}.`, look: 'Write 1, 2, 4, 8, … over the digits, starting at the right.' } }],
        ['many', (r) => { const b = r.int(3, 10); return { scene: { text: [`A label is made of ${b} bits, each 0 or 1.`] }, ask: 'How many different labels are there?', num: count(2 ** b), slips: [[2 ** b - 1, 'That’s the biggest number. Zero is a label too.'], [b * 2, 'Each bit doubles the count. It doesn’t add 2.'], [b * b, 'It’s 2 multiplied by itself, once for each bit.']], why: `2 multiplied by itself ${b} times is ${num(2 ** b)}.` } }],
        ['need', (r) => { const n = r.int(9, 500), b = Math.ceil(Math.log2(n)); return { scene: { text: [`${n} seats each need their own number, written in bits.`] }, ask: 'What’s the fewest bits that will do?', num: count(b, 'bits'), slips: [[b - 1, `${b - 1} bits make only ${2 ** (b - 1)} numbers.`], [b + 1, `${b} bits are enough already: they make ${2 ** b}.`]], why: `${b - 1} bits make ${2 ** (b - 1)} and ${b} make ${2 ** b}, so ${b} is the first that covers ${n}.` } }],
      ],
      word: [
        ['write', (r) => { const n = r.int(5, 100); return { ask: `Write ${n} in binary.`, words: [bin(n)], slips: [[[...bin(n)].reverse().join(''), 'Those are the right digits, back to front.']], why: `${sumOf(n)} = ${n}, so it’s ${bin(n)}.`, look: 'Take out the biggest place that fits, then the next, and so on.' } }],
        ['next', (r) => { const n = r.pick([3, 7, 11, 15, 19, 23, 27, 31, 47, 55, 63, 95, 5, 9, 13]); return { ask: `Count up by one from \`${bin(n)}\`. What comes next, in binary?`, words: [bin(n + 1)], why: `Going up by one, the 1s at the right end roll over to 0 and the next 0 becomes a 1. ${n} becomes ${n + 1}.` } }],
      ],
      predict: [['double', (r) => { const n = r.int(3, 30); return { scene: { text: [`You write a 0 on the right end of \`${bin(n)}\`, which is ${n}.`] }, ask: 'What happens to the number?', options: [good('It doubles'), opt('It stays the same', 'A 0 in front changes nothing. At the right end, it pushes every digit up a place.'), opt('It’s ten times as big', 'That’s what a 0 does to an ordinary number. Here each place is worth two times the last.')], then: `\`${bin(n)}0\` is ${2 * n}.`, why: 'Every 1 moves to a place worth twice as much.' } }]],
    },
    items: `
@all odd own
? What can you tell from the last bit alone?
= Whether the number is odd
- Whether it’s bigger than 100 ~ The bits on the left settle that.
- Whether it’s a multiple of 3 ~ That takes the whole number.
- How many bits it has ~ That takes seeing the whole thing.
> The last place is worth 1 and the others are all even, so it alone decides.`,
  }),
  skill({
    id: 'cs.how.hex', title: 'Hex', facts: 'byte own',
    idea: 'Long binary is hard to read, so people group it by fours. Four bits make 16 patterns, and hex has a digit for each: 0 to 9, then A to F for 10 to 15. So one byte is always two hex digits. `1111 1010` is F and A: FA. To turn it into an ordinary number, multiply the first digit by 16 and add the second: 15 × 16 + 10 = 250. Colors are written this way.',
    hint: 'One hex digit is four bits. The first of two digits counts sixteens.',
    example: `| Four bits | 1010 | 1011 | 1100 | 1101 | 1110 | 1111
| Hex | A | B | C | D | E | F
| Number | 10 | 11 | 12 | 13 | 14 | 15
> 2F is 2 × 16 + 15 = 47.
> The color #FF8000 is red 255, green 128, blue 0: orange.`,
    make: {
      number: [
        ['read', (r) => { const n = r.int(26, 255), h = hex(n, 2); return { ask: `What is hex \`${h}\` as an ordinary number?`, num: count(n), slips: [[Math.floor(n / 16) + (n % 16), 'The first digit counts sixteens. Multiply it by 16 before adding.'], [Math.floor(n / 16) * 10 + (n % 16), 'The first digit counts sixteens here, not tens.']], why: `${Math.floor(n / 16)} × 16 + ${n % 16} = ${n}.` } }],
        ['color', (r) => { const c = [r.int(0, 15) * 17, r.int(0, 255), r.int(0, 255)] as const, i = r.int(0, 2); return { scene: { text: [`A color is written \`#${c.map((x) => hex(x, 2)).join('')}\`: two hex digits each for red, green and blue.`] }, ask: `How much ${['red', 'green', 'blue'][i]} is in it, from 0 to 255?`, num: count(c[i]), slips: c.flatMap((x, n) => (n === i ? [] : [[x, `That’s the ${['red', 'green', 'blue'][n]}.`] as const])), why: `${['The first', 'The middle', 'The last'][i]} pair is ${hex(c[i], 2)}: ${Math.floor(c[i] / 16)} × 16 + ${c[i] % 16} = ${c[i]}.` } }],
      ],
      word: [
        ['bits', (r) => { const n = r.int(16, 255); return { ask: `Write \`${bin(n >> 4, 4)} ${bin(n % 16, 4)}\` in hex.`, words: [hex(n, 2)], slips: [[hex((n % 16) * 16 + (n >> 4), 2), 'Those are the right digits, the wrong way around.'], [String(n), 'That’s the ordinary number. Hex has one digit for each group of four.']], why: `${bin(n >> 4, 4)} is ${n >> 4}, so ${hex(n >> 4)}. ${bin(n % 16, 4)} is ${n % 16}, so ${hex(n % 16)}.` } }],
        ['write', (r) => { const n = r.int(17, 250); return { ask: `Write ${n} in hex.`, words: [hex(n, 2)], why: `${n} is ${n >> 4} ${n >> 4 === 1 ? 'sixteen' : 'sixteens'} and ${n % 16} left over: ${hex(n >> 4)}, then ${hex(n % 16)}.`, look: `How many times does 16 go into ${n}?` } }],
      ],
    },
    items: `
@all why own
? Why do programmers use hex?
= Two digits are always one byte
= It’s shorter to read than binary
= It turns back into bits easily, four at a time
- Computers store numbers in hex ~ They store bits. Hex is how people write the bits down.
- It’s more exact than binary ~ They’re the same number, written another way.
> Hex is for eyes. The machine only has bits.
@all colors own
? Which of these colors have no blue in them at all?
= #FF0000
= #FFFF00
- #0000FF ~ The last pair is blue, and FF is as much as there is.
- #808080 ~ Its last pair is 80, which is 128 of blue.
> Red, green, blue, in that order. The last pair has to be 00.`,
  }),
  skill({
    id: 'cs.how.text', title: 'Text', facts: 'utf8 own',
    idea: 'To a computer, a letter is a number on an agreed list, Unicode, where A is 65. UTF-8 is the usual way to turn those numbers into bytes. Plain English letters, digits and signs take 1 byte each. An older list, ASCII, has only those, with the same numbers. Letters like é and ñ take 2, most Chinese and Japanese ones take 3, and emoji mostly 4. So a word’s length in letters isn’t always its size in bytes.',
    hint: 'Plain English characters are 1 byte. Accented letters are 2, many scripts 3, emoji 4.',
    example: `| Text | Bytes
| Hi! | 1 + 1 + 1 = 3
| señor | 1 + 1 + 2 + 1 + 1 = 6
| 😀 | 4
> A space counts too: 1 byte.
> Read bytes with the wrong list and “señor” shows up as “seÃ±or”.`,
    make: {
      number: [
        ['bytes', (r) => { const [t, note] = r.pick(TEXTS); return { ask: `How many bytes is “${t}” in UTF-8?`, num: count(bytes(t), 'bytes'), slips: [[[...t].length, 'That’s how many characters there are. Some take more than one byte.']], why: `${note ? `Here, ${note}. Anything else takes 1. ` : 'Every character here is plain, so 1 byte each. '}That’s ${bytes(t)}.` } }],
        ['letter', (r) => { const low = r.bool(), n = r.int(1, 25), start = low ? 97 : 65, ch = String.fromCharCode(start + n); return { scene: { text: [`In Unicode, ${low ? 'small a is 97' : 'capital A is 65'}, and the letters go up by one.`] }, ask: `What number is ${low ? 'small' : 'capital'} ${ch}?`, num: count(start + n), slips: [[start + n + 1, `${low ? 'a' : 'A'} itself is ${start}, so count the steps after it.`], [n + 1, 'That’s its place in the alphabet. Add it to where the letters start.']], why: `${ch} is ${n} ${n === 1 ? 'step' : 'steps'} after ${low ? 'a' : 'A'}: ${start} + ${n} = ${start + n}.` } }],
        ['page', (r) => { const chars = r.int(4, 40) * 50, pages = r.int(10, 60) * 10; return { scene: { text: [`A page of plain English text has about ${num(chars)} characters. A book has ${pages} pages.`] }, ask: 'How many kilobytes is the book’s text? One is 1,000 bytes.', num: count(chars * pages / 1000, 'KB', Number.isInteger(chars * pages / 1000) ? 0 : 1), slips: [[chars * pages, 'That’s in bytes.']], why: `${num(chars)} × ${pages} = ${num(chars * pages)} bytes, or ${num(chars * pages / 1000)} KB. One phone photo is often bigger than that.` } }],
      ],
      word: [['decode', (r) => { const w = r.pick(['HI', 'EGG', 'BAG', 'ICE', 'JAM', 'HAD', 'BIG', 'AGE', 'DIG', 'GAP', 'LAKE', 'MILK', 'HAND', 'BIKE']); return { scene: { text: ['Capital A is 65, B is 66, and so on.'], code: [[...w].map((ch) => ch.charCodeAt(0)).join(' ')] }, ask: 'What word do these bytes spell?', words: [w], why: `Take 64 from each to get its place in the alphabet: ${[...w].map((ch) => ch.charCodeAt(0) - 64).join(', ')}.` } }]],
    },
    items: `
@all true utf8 own
? Which of these are true?
= “A” and “a” have different numbers
= A plain English file is the same bytes in ASCII and in UTF-8
- An emoji is a tiny picture stored inside the text ~ It’s a number. Your device draws the picture, so it looks different on another one.
- A blank space takes no room ~ It’s a character like any other, 1 byte.
> Text is a list of numbers, and the look comes from the font.
@all garbled utf8
An email shows “MaÃ±ana” where someone typed “Mañana”.
? What went wrong?
= The bytes were fine, but were read with the wrong list
- The ñ was lost on the way ~ Both of its bytes arrived. They were read as two letters.
- The sender’s keyboard has no ñ ~ Then it would show a plain n.
= One character’s 2 bytes were shown as two characters
> Bytes don’t say which list they belong to. Both sides have to agree.`,
  }),
  skill({
    id: 'cs.how.pictures', title: 'Pictures', facts: 'byte lossy own',
    idea: 'A picture is a grid of dots called pixels, and each pixel is three numbers: how much red, green and blue. With a byte for each, that’s 3 bytes a pixel, and over 16 million colors. So the raw size is width × height × 3. A 12-megapixel photo is 36 million bytes before it’s squeezed. Zooming in can’t find detail that was never stored. It only makes the dots bigger.',
    hint: 'Pixels across times pixels down, times 3 bytes.',
    example: `| Across | 1,920 pixels
| Down | 1,080 pixels
| Pixels | 2,073,600
| Bytes at 3 each | 6,220,800, about 6.2 MB
> Twice as wide and twice as tall is four times the bytes.
> The file you save is much smaller, because it’s compressed.`,
    make: {
      number: [
        ['size', (r) => { const w = r.int(2, 40) * 100, h = r.int(2, 30) * 100; return { scene: { text: [`A picture is ${num(w)} pixels across and ${num(h)} down, at 3 bytes a pixel.`] }, ask: 'How many megabytes is it, uncompressed? One is 1,000,000 bytes. Use two decimal places if you need them.', num: count(w * h * 3 / 1e6, 'MB', 2), slips: [[w * h / 1e6, 'That’s the pixels, in millions. Each one takes 3 bytes.']], why: `${num(w)} × ${num(h)} = ${num(w * h)} pixels, and × 3 is ${num(w * h * 3)} bytes.` } }],
        ['bigger', (r) => { const k = r.int(2, 6); return { scene: { text: [`A picture is made ${k} times as wide and ${k} times as tall, in pixels.`] }, ask: 'How many times as many pixels does it have?', num: count(k * k, 'times'), slips: [[k, 'It grew both ways, so multiply twice.'], [k * 2, 'The two growths multiply. They don’t add.']], why: `${k} × ${k} = ${k * k}.` } }],
        ['colors', (r) => { const b = r.int(1, 6); return { scene: { text: [`A simple screen uses ${b} ${b === 1 ? 'bit' : 'bits'} for each of red, green and blue, so ${3 * b} bits a pixel.`] }, ask: 'How many different colors can one pixel show?', num: count(2 ** (3 * b), 'colors'), slips: [[3 * 2 ** b, 'Each level of red goes with every level of green and blue, so multiply.'], [2 ** b, 'That’s the levels of one color. There are three.']], why: `${2 ** b} levels each: ${2 ** b} × ${2 ** b} × ${2 ** b} = ${num(2 ** (3 * b))}.` } }],
      ],
    },
    items: `
@all zoom own
A small photo is blown up to fill a wall.
? What’s true?
= Each pixel gets bigger
= No new detail appears
= The squares start to show
- The file finds more pixels as you zoom ~ There’s only what was stored.
> Software can guess at what might be between the dots. A guess isn’t what the camera saw.
@all gray own
A pixel’s three numbers are red 120, green 120, blue 120.
? What do you know about it?
= It’s a shade of gray
- It’s bright white ~ White is all three at 255.
= Raising all three by the same amount makes it lighter
- Nothing is stored for it ~ Three numbers are stored, and they happen to be equal.
> Equal amounts of the three are always a gray, from black at 0 to white at 255.
@wrong mix own
| Color | Red | Green | Blue
| Black | 0 | 0 | 0
| White | 255 | 255 | 255
| Yellow | 255 | 255 | 0
| Bright red | 0 | 0 | 255
? One row is wrong. Which?
- Black ~ No light at all is black.
- White ~ All three at full is white.
- Yellow ~ On a screen, red and green light together make yellow.
= Bright red
> That row is bright blue. The order is red, green, blue.
@wrong steps own
Someone works out the raw size of a picture 2,000 across and 1,000 down.
? Which step is wrong?
- 2,000 × 1,000 = 2,000,000 pixels ~ Right.
- Each pixel has red, green and blue ~ Right.
= So 3 bits a pixel
- Divide by a million for megabytes ~ Right, once it’s in bytes.
> It’s 3 bytes a pixel, one for each color, and 8 bits in each byte.`,
  }),
  skill({
    id: 'cs.how.sound', title: 'Sound', facts: 'cd byte',
    idea: 'Sound is air pressure going up and down. To store it, a computer measures that height thousands of times a second and writes each one as a number. On a music CD that’s 44,100 times a second, with 16 bits each, for left and right. More measurements catch higher sounds. More bits catch finer steps between quiet and loud. Play the numbers back fast enough and you hear a smooth sound.',
    hint: 'Bytes a second = measurements a second × bytes each × channels.',
    example: `| Measurements a second | 44,100
| Bytes for each | 2
| Channels | 2, left and right
| Every second | 176,400 bytes
> 44,100 × 2 × 2 = 176,400.
> A 3-minute song is about 32 MB, before it’s squeezed.`,
    make: {
      number: [
        ['second', (r) => { const rate = r.pick([8000, 16_000, 22_050, 44_100, 48_000]), b = r.pick([1, 2, 3]), ch = r.pick([1, 2]); return { scene: { rows: [['Measurements a second', num(rate)], ['Bits for each', String(b * 8)], ['Channels', ch === 1 ? '1' : '2']] }, ask: 'How many bytes is one second?', num: count(rate * b * ch, 'bytes'), slips: [[rate * b * 8 * ch, 'That’s bits. There are 8 in a byte.'], [rate * ch, `Each measurement takes ${b} ${b === 1 ? 'byte' : 'bytes'}.`]], why: `${b * 8} bits is ${b} ${b === 1 ? 'byte' : 'bytes'}. ${num(rate)} × ${b} × ${ch} = ${num(rate * b * ch)}.` } }],
        ['song', (r) => { const s = r.int(2, 30) * 10, per = r.pick([32_000, 96_000, 176_400, 192_000]); return { scene: { text: [`A recording takes ${num(per)} bytes a second and lasts ${s} seconds.`] }, ask: 'How many megabytes is it? One is 1,000,000 bytes. Round to one decimal place.', num: count(Math.round(s * per / 1e5) / 10, 'MB', 1), slips: [[s * per, 'That’s in bytes.']], why: `${s} × ${num(per)} = ${num(s * per)} bytes, about ${num(Math.round(s * per / 1e5) / 10)} MB.` } }],
        ['long', (r) => { const mb = r.int(1, 9) * 10, per = r.pick([100_000, 200_000, 250_000, 500_000]); return { scene: { text: [`A phone has ${mb} MB left. A voice recorder writes ${num(per)} bytes a second. One MB is 1,000,000 bytes.`] }, ask: 'How many seconds can it record?', num: count(mb * 1e6 / per, 'seconds'), slips: [[mb * 1e6 / per / 60, 'That’s in minutes.']], why: `${mb} million ÷ ${num(per)} = ${num(mb * 1e6 / per)} seconds.` } }],
      ],
    },
    items: `
@all fewer cd
A recording is remade with a quarter as many measurements each second.
? What happens?
= The file is a quarter of the size
= The highest sounds are lost
- It plays four times as slowly ~ The player knows the new rate, so the speed is the same.
- It gets quieter ~ Loudness is in how big the numbers are, not how many there are.
> Fast wiggles need many measurements. Too few, and the high sounds slip between them.
@all bits cd
? What do more bits for each measurement give you?
= Finer steps between quiet and loud
- A smaller file ~ More bits each means a bigger one.
- Higher sounds ~ That takes more measurements a second.
- A longer recording ~ In the same space it would be shorter.
> One number says how often, the other how finely.
@wrong phone own
? Someone explains how a phone records a voice. Which line is wrong?
- The microphone turns moving air into a changing voltage. ~ That’s its job.
- The voltage is measured many thousands of times a second. ~ That’s the sampling.
- Each measurement is stored as a number. ~ Those numbers are the recording.
= The numbers are stored as little pieces of sound.
> A number is only a height at one moment. The speaker makes the sound again from the whole list.
@wrong halves own
| Change to a recording | What happens to its size
| Twice as long | doubles
| From two channels to one | halves
| Twice the volume | doubles
| From 16 bits to 8 | halves
? Which row is wrong?
- Twice as long ~ Twice the measurements, twice the size.
- From two channels to one ~ Half the numbers to keep.
= Twice the volume
- From 16 bits to 8 ~ Half the bytes for each one.
> Louder means bigger numbers, and a bigger number fits in the same 16 bits.`,
  }),
  skill({
    id: 'cs.how.squeeze', title: 'Making files smaller', facts: 'rle lossy',
    idea: 'Files have patterns, and patterns can be written shorter. “A, nine times” beats AAAAAAAAA. That’s run-length encoding, a simple kind of lossless compression: you get back every bit. Lossy compression goes further by throwing away what people hardly notice. JPEG photos and a lot of streamed music do that. It’s fine for a picture of lunch, and terrible for a program or a bank record, where one changed bit matters.',
    hint: 'Lossless gives everything back. Lossy throws some away for good.',
    example: `| Before | WWWWWWBBBW
| After | 6W3B1W
| Size | 10 characters, then 6
> Read it back and you get exactly what you started with.
> WBWBWB would become 1W1B1W1B1W1B, which is longer.`,
    make: {
      word: [
        ['pack', (r) => { const s = Array.from({ length: r.int(3, 4) }, (_, i) => (i % 2 ? r.pick(['B', 'G']) : r.pick(['W', 'R'])).repeat(r.int(1, 9))).join(''); return { scene: { code: [s] }, ask: 'Shorten it as a count and then the letter for each run, like 3A2B.', words: [runs(s)], why: `Each run of the same letter becomes its length and the letter: ${runs(s)}.` } }],
        ['unpack', (r) => { const s = Array.from({ length: 3 }, (_, i) => (i % 2 ? r.pick(['O', 'X']) : r.pick(['H', 'M', 'Z'])).repeat(r.int(1, 5))).join(''); return { scene: { code: [runs(s)] }, ask: 'This was shortened as counts and letters. Type what it was before.', words: [s], why: `Read each pair as “this many of this letter”: ${s}.` } }],
      ],
      number: [
        ['saved', (r) => { const before = r.int(2, 20) * 50, part = r.int(2, 17) * 5; return { scene: { text: [`A file goes from ${before} KB to ${num(before * (100 - part) / 100)} KB.`] }, ask: 'What percent smaller is it?', num: count(part, '%'), slips: [[100 - part, 'That’s how much is left. The question is how much went.']], why: `${num(before * part / 100)} KB went, out of ${before}: ${part}%.` } }],
        ['length', (r) => { const rs = Array.from({ length: r.int(3, 6) }, () => r.int(1, 9)); let s = '', last = ''; for (const n of rs) { const c = r.pick(['A', 'B', 'C', 'D'].filter((x) => x !== last)); s += c.repeat(n); last = c } return { scene: { code: [s] }, ask: 'Written as counts and letters, like 3A2B, how many characters is it?', num: count(runs(s).length, 'characters'), slips: [[rs.length, 'Each run takes two characters: a count and a letter.'], [s.length, 'That’s how long it is now.']], why: `${rs.length} runs, 2 characters each: ${runs(s)}. It was ${s.length} before.` } }],
      ],
      predict: [['worse', (r) => { const a = r.pick(['A', 'C', 'E']), b = r.pick(['B', 'D', 'F']), n = r.int(4, 7), s = (a + b).repeat(n); return { scene: { code: [s] }, ask: 'You write this as counts and letters, like 3A2B. How does the size change?', options: [good('It doubles'), opt('It halves', 'That would take runs. No letter here repeats beside itself.'), opt('It stays the same', 'Every single letter now needs a 1 in front of it.')], then: `It becomes ${runs(s)}, ${runs(s).length} characters in place of ${s.length}.`, why: `This way only sees runs of one letter, and here there are none. Another way could write “${a + b}, ${n} times”.` } }]],
    },
    items: `
@all lossless lossy rle
? Which of these need lossless compression?
= A program you’ll run
= A spreadsheet of names and phone numbers
= A document you’re still writing
- A photo for a birthday card ~ A little lost detail won’t show. Lossy is fine, and much smaller.
> Ask what one small change would do. It could crash a program, or make a phone number wrong. In a photo, a dot that’s slightly off doesn’t show.`,
  }),
] }
