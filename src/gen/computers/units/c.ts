// Networks and the web: packets, names, speed, a page loading, requests and
// cookies, and what the lock means.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'

const SITES = ['cedar-books.example', 'kite-club.example', 'tidepool.example', 'north-bakery.example', 'maplotter.example'] as const

export const NETWORKS: Unit = { title: 'Getting there and back', skills: [
  skill({
    id: 'cs.how.packets', title: 'Packets and addresses', facts: 'ip tcp',
    idea: 'Nothing big is sent in one piece. It’s cut into packets of about 1,500 bytes, each with the address it’s going to, the address it came from, and a number. Routers pass each one along, a hop at a time, and none of them knows the whole route. Packets can arrive out of order, or not at all. So your computer puts them in order by number and says which have come, and the sender sends the missing ones again.',
    hint: 'Cut up, addressed, numbered, passed along, put back in order.',
    example: `| Packet | From | To | Number
| 1 | 203.0.113.7 | 198.51.100.20 | 1 of 3
| 2 | 203.0.113.7 | 198.51.100.20 | 2 of 3
| 3 | 203.0.113.7 | 198.51.100.20 | 3 of 3
> If 2 gets lost, it’s sent again. 3 waits its turn.
> Those numbers with dots are IP addresses, 32 bits each. Newer ones have 128.`,
    make: {
      number: [
        ['cut', (r) => { const per = r.pick([1000, 1200, 1400, 1460]), size = r.int(3, 90) * 1000 + r.int(1, 9) * 100, n = Math.ceil(size / per); return { scene: { text: [`A file is ${num(size)} bytes. Each packet carries up to ${num(per)} bytes of it.`] }, ask: 'How many packets does it take?', num: count(n, 'packets'), slips: [[Math.floor(size / per), 'The bit left over needs a packet too.']], why: `${num(size)} ÷ ${num(per)} is ${num(Math.round(size / per * 100) / 100)}, so ${n}. The last one isn’t full.` } }],
        ['again', (r) => { const n = r.int(3, 30) * 100, lost = r.int(1, 5); return { scene: { text: [`${num(n)} packets are sent, and ${lost}% get lost. The lost ones are sent once more, and all arrive.`] }, ask: 'How many packets were sent in all?', num: count(n * (100 + lost) / 100), slips: [[n * (100 - lost) / 100, 'That’s how many arrived the first time.'], [n * lost / 100, 'That’s only the ones sent again.']], why: `${lost}% of ${num(n)} is ${num(n * lost / 100)}. ${num(n)} + ${num(n * lost / 100)} = ${num(n * (100 + lost) / 100)}.` } }],
        ['hops', (r) => { const n = r.int(6, 20), each = r.int(2, 9), back = 2 * n * each; return { scene: { text: [`A packet goes through ${n} hops, and each takes ${each} milliseconds. The answer comes back the same way.`] }, ask: 'How long from asking to answer, in milliseconds?', num: count(back, 'ms'), slips: [[n * each, 'That’s one way. The answer has to come back.']], why: `${n} × ${each} = ${n * each} ms there, and as much back: ${back} ms.` } }],
      ],
    },
    items: `
@all lost tcp
Part of a web page is lost on the way.
? What happens?
= The missing piece is sent again
= The rest waits, so the order comes out right
- The page shows with a hole in it ~ For pages, everything has to arrive. The check is there for that.
- The whole page starts over ~ Only the lost packet is sent again.
> That’s what the numbers on packets are for.
@all video tcp ip
In a live video call, a packet is lost.
? What makes sense for the app to do?
= Skip it and carry on
- Stop the picture until it’s been sent again ~ By then it’s old. In a call, late is as bad as lost.
= Fill the gap with a guess from the frames around it
- Hang up and call again ~ One lost packet is a flicker.
> For a file, every byte matters. For a call, now matters more.
@order trip ip tcp
A photo is sent to a friend. Put these in order.
? What happens first?
+ The photo is cut into packets
+ Each packet gets an address and a number
+ Routers pass them along
+ They arrive, not always in order
+ The numbers put them back together
> Packets don’t have to take the same way. The two ends do the tidying up.
@order find ip
A router gets a packet. Put these in order.
? What does it do?
+ Read the address it’s going to
+ Look in a table for the best next hop
+ Send it that way
+ Forget about it
> No router plans the whole trip. Each one only knows a good next hop.`,
  }),
  skill({
    id: 'cs.how.dns', title: 'Names into addresses', facts: 'dns ip',
    idea: 'Computers find each other by IP address, and people remember names. DNS turns one into the other. Your computer asks a resolver, often your internet company’s. If it doesn’t know, it works from the right end of the name. A root server says who handles `.com`. That one says who handles the site. The site’s own server gives the address. Then everyone along the way keeps the answer for a while.',
    hint: 'From the right end of the name: root, then .com, then the site itself. Answers are kept for a while.',
    example: `| Asked | Answers
| A root server | “Ask the .com servers.”
| A .com server | “Ask this site’s own server.”
| The site’s server | “It’s 198.51.100.20. Good for 1 hour.”
> The 1 hour is the time to live, TTL.
> Until it runs out, nobody has to ask again.`,
    make: {
      number: [
        ['stale', (r) => { const ttl = r.pick([5, 10, 30, 60, 120]), ago = r.int(2, ttl - 2); return { scene: { text: [`A site’s address can be kept for ${ttl} minutes. A resolver looked it up ${ago} minutes before the site moved to a new address.`] }, ask: 'For how many minutes after the move can it still give the old address?', num: count(ttl - ago, 'minutes'), slips: [[ttl, `${ago} of those minutes had already gone by.`]], why: `It keeps an answer for ${ttl} minutes from when it asked: ${ttl} − ${ago} = ${ttl - ago}. That’s why moving a site takes a while to reach everyone.` } }],
        ['asks', (r) => { const people = r.int(4, 90) * 10, hours = r.pick([2, 3, 6, 12, 24]), ttl = r.pick([30, 60]); return { scene: { text: [`The resolver starts with nothing kept. ${people} people behind it keep opening the same site for just under ${hours} hours. The answer can be kept for ${ttl} minutes.`] }, ask: 'How many times does the resolver look it up?', num: count(hours * 60 / ttl, 'times'), slips: [[people, 'The resolver keeps the answer and gives it to everyone.'], [hours, `It has to ask again every ${ttl} minutes, not every hour.`]].slice(0, ttl === 60 ? 1 : 2) as [number, string][], why: `Once at the start, then again each time ${ttl} minutes are up: ${hours * 60} ÷ ${ttl} = ${hours * 60 / ttl}. How many people ask doesn’t matter.` } }],
      ],
      word: [['end', (r) => { const site = r.pick(['mail', 'shop', 'news', 'photos', 'help']), name = r.pick(['cedarbooks', 'kiteclub', 'tidepool', 'northbakery']), tld = r.pick(['com', 'org', 'net', 'edu']); return { scene: { code: [`${site}.${name}.${tld}`] }, ask: 'Which part of this name is looked up first? Type it without the dot.', words: [tld], slips: [[site, 'That’s the last part to be looked up. It’s read from the right.'], [name, 'That comes second. It’s read from the right.']], why: `Names are read from the right: ${tld}, then ${name}, then ${site}. Whoever runs ${name}.${tld} decides what goes in front of it.` } }]],
    },
    items: `
@order lookup dns
Nobody has looked up this name yet today. Put the questions in order.
? Who is asked?
+ Your computer’s own list of recent answers
+ The resolver
+ A root server
+ The servers for .org
+ The site’s own server
> Each step gets closer. Next time, your computer or the resolver already knows.
@order again dns
A friend on the same resolver opened the site a minute ago. Now you open it for the first time.
? Put what happens in order.
+ Your computer finds nothing in its own list
+ It asks the resolver
+ The resolver still has the answer, and gives it
+ Your computer keeps it, and connects
> No root server, no .com server. Kept answers do most of the work.
@all down dns
A site won’t open by its name, but does open by its IP address.
? What does that tell you?
= The site’s computer is running
= The trouble is in turning the name into an address
- The site has been taken over ~ Nothing here says so.
- Your internet connection is down ~ Then the address wouldn’t work either.
> Two steps: find it, then reach it. This failed at finding.`,
  }),
  skill({
    id: 'cs.how.speed', title: 'Speed and delay', facts: 'fiber byte',
    idea: 'Two different things make a connection quick. Bandwidth is how much fits through each second. Latency is how long one trip takes. A wide road doesn’t make the drive shorter. Big downloads need bandwidth. Games and calls need low latency, and so do pages made of many small pieces. Watch the units: internet speeds are in megabits, files are in megabytes, and there are 8 bits in a byte.',
    hint: 'Divide megabits by 8 for megabytes. Add the delay of a round trip once for each time you have to ask.',
    example: `| Connection | 80 megabits a second
| In megabytes | 80 ÷ 8 = 10 a second
| A 200 MB file | 200 ÷ 10 = 20 seconds
> Light in glass covers about 200,000 km a second.
> So 6,000 km there and back takes at least 60 ms, on any plan you pay for.`,
    make: {
      number: [
        ['download', (r) => { const rate = r.pick([8, 16, 40, 80, 100, 200, 400]), s = r.int(2, 60), mb = rate / 8 * s; return { scene: { text: [`A file is ${num(mb)} megabytes. The connection is ${rate} megabits a second.`] }, ask: 'How many seconds does it take, at best?', num: count(s, 'seconds'), slips: [[mb / rate, 'The file is in bytes and the speed is in bits. A byte is 8 bits.']], why: `${rate} ÷ 8 = ${num(rate / 8)} ${rate === 8 ? 'megabyte' : 'megabytes'} a second, and ${num(mb)} ÷ ${num(rate / 8)} = ${s}.`, look: 'How many megabytes is that speed?' } }],
        ['light', (r) => { const km = r.int(1, 16) * 1000; return { scene: { text: [`A server is ${num(km)} km away by cable. Light in the cable covers 200,000 km a second.`] }, ask: 'What’s the least time there and back, in milliseconds?', num: count(km / 100, 'ms'), slips: [[km / 200, 'That’s one way.']], why: `${num(km)} km takes ${num(km / 200)} ms, and it has to come back: ${num(km / 100)} ms. No plan or router can beat that.` } }],
        ['trips', (r) => { const n = r.int(3, 20), trip = r.int(2, 15) * 10; return { scene: { text: [`An app asks for ${n} things one after another, and waits for each answer. A round trip takes ${trip} ms.`] }, ask: 'How long does it spend waiting, in milliseconds?', num: count(n * trip, 'ms'), slips: [[trip, 'That would be if it asked for everything at once. It waits for each one.']], why: `${n} × ${trip} = ${num(n * trip)} ms. Asking for all of them together would take about ${trip}.` } }],
      ],
      predict: [['which', (r) => { const n = r.int(20, 60), trip = r.pick([100, 150, 200]); return { scene: { text: [`A page asks for ${n} tiny files, one after another. A round trip takes ${trip} ms. You upgrade from 100 megabits to 1,000.`] }, ask: 'How much faster does the page load?', options: [good('Hardly at all'), opt('Ten times faster', 'Each tiny file already arrives in an instant. The waiting is between them.'), opt('Twice as fast', 'The new speed only helps while data is flowing, and here it hardly does.')], then: `It still waits ${n} × ${trip} ms = ${num(n * trip / 1000)} seconds, just as before.`, why: 'More bandwidth helps big things. Many small trips need fewer trips, or a closer server.' } }]],
    },
    items: `
@all needs own
? Which of these care more about latency than bandwidth?
= A fast online game
= A video call
= Typing on a computer far away
- Downloading a 60 GB game overnight ~ A tenth of a second more at the start changes nothing.
> Ask whether something is waiting for a reply, over and over.
@all fix fiber
A server is across an ocean, and every click takes too long.
? What could help?
- A plan with more megabits ~ The clicks are small. It’s the distance that takes the time.
= A copy of the data on a server closer by
- A newer Wi-Fi password ~ It has nothing to do with the distance.
- Sending the same request twice ~ Both would take the long way.
> Light has a speed limit. The only cures are less distance or fewer trips.`,
  }),
] }

export const WEB: Unit = { title: 'The web', skills: [
  skill({
    id: 'cs.how.page-load', title: 'What happens when a page loads', facts: 'load dns tls',
    idea: 'You press Enter, and a lot happens before anything shows. The browser finds the address with DNS. It opens a connection. With HTTPS, the two agree on a secret key. Then it asks for the page and gets HTML back, a file of text. It reads that and finds more to ask for: styles, scripts, pictures. When it has enough, it works out where everything goes and paints it. The rest fills in after.',
    hint: 'Address, connection, key, ask, read, ask for more, paint.',
    example: `| 0 ms | DNS: where is it?
| 40 ms | connect
| 90 ms | agree on a key
| 140 ms | ask for the page
| 230 ms | HTML arrives, and asks for 12 more files
| 400 ms | the first words show
> Half the wait is over before the server has said a word about the page.
> A slow page is often one slow step, so look for that one.`,
    make: {
      number: [
        ['first', (r) => { const t = r.int(3, 20) * 10, dns = r.int(1, 6) * 10, think = r.int(1, 30) * 10; return { scene: { rows: [['DNS', `${dns} ms`], ['One round trip', `${t} ms`], ['Trips: connect, agree on a key, ask', '3'], ['The server works on it', `${think} ms`]] }, ask: 'How long until the first of the page arrives, in milliseconds?', num: count(dns + 3 * t + think, 'ms'), slips: [[dns + t + think, 'There are three round trips before the page can come.'], [3 * t + think, 'The name has to be looked up first.'], [dns + 3 * t, 'The server needs its time as well.']], why: `${dns} + 3 × ${t} + ${think} = ${dns + 3 * t + think} ms.` } }],
        ['kept', (r) => { const n = r.int(8, 40), kb = r.int(20, 90), kept = r.int(3, n - 3); return { scene: { text: [`A page needs ${n} files of about ${kb} KB. On a second visit, ${kept} of them are still kept on your device.`] }, ask: 'How many KB are downloaded this time?', num: count((n - kept) * kb, 'KB'), slips: [[n * kb, 'The kept ones don’t have to be fetched.'], [kept * kb, 'Those are the ones it doesn’t need.']], why: `${n} − ${kept} = ${n - kept} files, × ${kb} = ${num((n - kept) * kb)} KB. That’s why second visits are quicker.` } }],
      ],
    },
    items: `
@order load load dns tls
You type an address and press Enter.
? Put these in order.
+ Look up the name
+ Connect to that address
+ Agree on a key, so nobody can listen in
+ Ask for the page
+ Read the HTML, and ask for what it needs
+ Paint it on the screen
> Every one of these waits for the one before it.
@order browser load
The HTML has just arrived.
? Put what the browser does next in order.
+ Read the HTML from the top
+ Fetch the styles it names
+ Work out how big everything is and where it goes
+ Paint the pixels
> It can’t place anything until it knows the styles. That’s why a slow style file holds up the whole page.
@wrong slow own
| Step | This page | A usual one
| DNS | 30 ms | 30 ms
| Connect and agree on a key | 90 ms | 100 ms
| Server gets the page ready | 2,400 ms | 200 ms
| Download the HTML | 40 ms | 50 ms
| Paint | 120 ms | 120 ms
? The page feels slow. Which step would you fix first?
- DNS ~ It’s as quick as usual.
- Connect and agree on a key ~ It’s a bit quicker than usual.
= Server gets the page ready
- Download the HTML ~ It’s quick already.
- Paint ~ It’s as quick as usual.
> Two and a half seconds, nearly all of it in one place. Making the others perfect would save almost nothing.
@wrong said load
? Someone explains how a page loads. Which line is wrong?
= The server sends a finished picture of the page.
- The first thing to arrive is a file of text. ~ Yes, the HTML.
- Pictures are asked for separately. ~ Yes, once the HTML names them.
- Two devices can show one page differently. ~ Yes, each works out the layout for its own screen.
> Your own device does the drawing. That’s why the same page fits a phone and a laptop.
@all blank load
The words of a page show at once, but its pictures come a second later.
? What explains that?
= Pictures are bigger than words
= They’re asked for after the HTML has been read
- Pictures are kept on a slower internet ~ It’s the same one.
- The page is broken ~ It’s doing what it should: showing what it has.
> Good pages show something useful early, and fill in the rest.
@all far load
? What could make a page load faster for someone far from the server?
= A copy of the files kept on a server near them
= Fewer round trips
- A bigger screen ~ That’s more to paint, if anything.
- A longer web address ~ It makes no difference.
> Distance costs time on every trip. Bring the files closer, or go fewer times.`,
  }),
  skill({
    id: 'cs.how.http', title: 'Requests, answers and cookies', facts: 'status methods cookie',
    idea: 'The web runs on short notes. The browser sends a request: GET this page, or POST what was typed in a form. The server sends back a number and maybe a file. 200 is fine, 404 is “not found”, 500 is “I broke”. Then the server forgets you. So it can hand your browser a cookie, a small piece of text to send back with each request. That’s how a site knows you’re still signed in.',
    hint: 'The first digit tells you: 2 worked, 3 look elsewhere, 4 your side, 5 the server’s side.',
    example: `\` GET /books/42
\` Cookie: visitor=8f3a
\` 
\` 200 OK
\` Content-Type: text/html
> The first two lines are the question. The rest is the answer.
> The cookie is only a code. What it means is written down on the server.`,
    make: {
      word: [
        ['code', (r) => { const [code, what, why] = r.pick([['404', 'You open a link to a page that was never there.', 'the server couldn’t find it'], ['200', 'You open the home page for the first time, and it comes up as it should.', 'it worked'], ['500', 'The server’s own code crashes while it’s making the page.', 'something broke on the server'], ['301', 'The page has moved for good, and the answer says where to.', 'it moved permanently'], ['401', 'The page needs you to sign in, and you haven’t.', 'it doesn’t know who you are yet'], ['403', 'You’re signed in, and this page still isn’t for you.', 'it knows who you are, and says no'], ['503', 'The site is down for a few minutes of repairs.', 'it can’t answer right now'], ['304', 'Your browser asks if its kept copy is still good, and it is.', 'nothing has changed since']] as const); return { scene: { text: [what], rows: [['200', 'OK'], ['301', 'Moved for good'], ['304', 'Not changed'], ['401', 'Sign in first'], ['403', 'Not allowed'], ['404', 'Not found'], ['500', 'The server broke'], ['503', 'Not available now']] }, ask: 'Which number comes back?', words: [code], why: `${code}: ${why}.` } }],
        ['method', (r) => { const [m, what, site] = r.pick([['GET', 'read a page', 'look at a recipe'], ['POST', 'send in a form', 'add a comment'], ['DELETE', 'take something away', 'remove a photo'], ['PUT', 'replace something with a new version', 'swap a file for a new one']] as const), s = r.pick(SITES); return { scene: { text: [`On ${s}, you ${site}.`], rows: [['GET', 'read it'], ['POST', 'send something new'], ['PUT', 'replace it'], ['DELETE', 'take it away']] }, ask: 'Which method fits the request?', words: [m], why: `${m} is for when you ${what}.` } }],
      ],
      number: [['failed', (r) => { const ok = r.int(20, 90), a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9); return { scene: { text: ['A server’s log for one minute:'], rows: [['200', String(ok)], ['304', String(a)], ['404', String(b)], ['500', String(c)], ['503', '1']] }, ask: 'How many of these were the server’s own fault?', num: count(c + 1), slips: [[b + c + 1, 'A 404 means the request asked for something that isn’t there.'], [c, '503 starts with a 5 too.']], why: `Codes that start with 5 are the server’s: ${c} + 1 = ${c + 1}.` } }]],
    },
    items: `
@all cookie cookie
? What’s true of cookies?
= Your browser sends them back to the site that set them
= A site can use one to remember you’re signed in
= You can delete them
- They’re programs that run on your computer ~ They’re short pieces of text. They don’t do anything by themselves.
> A coat-check ticket is a good picture: it’s worth nothing except to the one who gave it.
@all across cookie
The same ad company has a small piece on a news page and on a shoe shop’s page.
? What can it do with a cookie?
= See that one browser visited both
- Read what you typed on the shoe shop’s page ~ A cookie doesn’t see that. It’s only sent back to the ad company.
= Build up a list of places that browser goes
- Read the news site’s own cookies ~ Each site only gets its own back.
> That’s third-party tracking. Some browsers block it, and others let you turn it off.
@all safe methods
A search engine’s robot follows every GET link on a site.
? What should be true, so it does no harm?
= A GET only reads
= Deleting takes another kind of request
- A GET link may delete a photo, if it says so ~ Then the robot would delete every photo on the site.
- Robots know which links are dangerous ~ They follow links. That’s all.
> “Only reads” is a promise that a lot of the web leans on.`,
  }),
  skill({
    id: 'cs.how.https', title: 'What the lock means', facts: 'tls phish inspect',
    idea: 'With plain HTTP, anyone along the way can read what you send, or change it. HTTPS does three things. It checks that you’re talking to the real owner of that address. It scrambles everything, so only the two ends can read it. And it notices if anything was changed. It doesn’t say the owner is honest. A scammer’s site can have a lock too: you’d have a private line to a scammer.',
    hint: 'Right address, nobody listening, nothing changed. It says nothing about honesty.',
    example: `| On café Wi-Fi | With HTTP | With HTTPS
| Your password | readable | scrambled
| The page | could be changed on the way | arrives as it was sent
| Which site you’re on | visible | usually still visible
> The lock is about the trip, not about who’s at the end of it.
> So read the address, not the lock.`,
    items: `
@all does tls
? What does HTTPS do for you?
= Keep others on the Wi-Fi from reading what you type
= Notice if the page was changed on the way
= Check that you’ve reached the address you typed
- Make sure the shop will send what you paid for ~ It protects the trip. It can’t vouch for the shop.
> Private and unchanged, to the address you see.
@all lock tls phish
A message links to “rnaple-bank.example”, and the page has a lock.
? What do you know?
= Your connection to that address is private
- It’s the bank’s real site ~ Look closely: r and n, side by side, look like an m.
- Someone checked that the owner is honest ~ They only checked that the owner controls that address.
= Whoever runs it can read all you type there
> A lock on the wrong address protects you from everyone except the scammer.
@wrong wifi tls
You’re on free Wi-Fi at an airport.
? Which line is wrong?
- Whoever runs it may see which sites you visit. ~ Often, yes.
- On HTTPS sites, they can’t read your messages. ~ Right, those are scrambled.
- They could send you to a fake page if you ignore a warning. ~ Yes. That’s what the warning is about.
= With a lock showing, they can still read your password.
> The lock is there for just this. If the browser warns you about a site there, stop.
@wrong parts tls
? Which of these is not part of what HTTPS promises?
- Only the two ends can read it. ~ That’s one of the three.
= The site keeps your data safe afterward.
- It hasn’t been changed on the way. ~ That’s one of the three.
- The other end controls this address. ~ That’s one of the three.
> What happens after it arrives is up to them.
@all still tls inspect
You read an article over HTTPS on a library’s Wi-Fi, on your own phone.
? What can the library’s network still see, most likely?
= Which site you connected to
- What you typed into the search box there ~ That’s inside, so it’s scrambled.
= About how much was sent
- The words of the article ~ Those are scrambled too.
> The envelope shows where it’s going and how thick it is. The letter is sealed. A computer that a school owns is different: it may be set up to let the school see more.
@all who tls
A certificate has just been checked, and it’s fine.
? What was checked?
= Someone the browser trusts signed it
= It’s for this address
= It hasn’t run out
- The people who run the site are honest ~ Nobody can check that with a file.
> It ties an address to a key. That’s all it says, and it’s a lot.
@order key tls
? Put the start of a private connection in order.
+ The browser says hello, and sends its half of a key
+ The site sends its half, so both have the same secret key
+ The site shows a certificate for its address, already scrambled
+ The browser checks who signed it
+ The browser asks for the page, scrambled too
> If the certificate doesn’t fit the address, the browser stops there and warns you.
@order warn tls
The browser says “this site’s certificate is for another address”.
? What do you do, in order?
+ Don’t type anything
+ Read the address, letter by letter
+ Go back, and type it yourself
+ If it still warns you, leave it for another day
> It may be a careless owner. It may also be the one thing standing between you and a fake.
@choose mix tls
Two people on the same Wi-Fi open the same HTTPS page.
? Why can’t one read the other’s traffic?
= Each has a different secret key with the site
- The Wi-Fi keeps them in separate rooms ~ They share the air. Either can pick up the other’s signals.
- The page can only be read once ~ It can be read as often as you like, by whoever has the key.
- The site sends each of them a fake page ~ They get the same page, scrambled in two ways.
> The signal is there for anyone to catch. Without the key it’s noise.
@choose old tls
A page starts with http:// and has a sign-in form.
? What’s the risk?
= Others on the network can read the password
- The page will load more slowly ~ Not so you’d notice, and it isn’t the trouble.
- The site is a fake one, run by a thief ~ It may be real and careless. The risk is the same.
- The password will be typed wrong ~ That has nothing to do with the connection.
> Nothing is scrambled, so it passes every router as plain text.
@predict reach tls
You send a password over HTTPS.
? Who can read it when it gets there?
= The site, and nobody on the way
- Nobody at all, not even the site ~ The site has to read it to check it. That’s who it’s for.
- Every router it passes through ~ They see that something went by, and not what.
< The site has the password in its hands for a moment. What it does with it next is the subject of another lesson.
> Scrambled on the way isn’t the same as secret from the other end.
@predict edit tls
Someone on the Wi-Fi changes a few bytes of an HTTPS page on its way to you.
? What do you see?
= An error, or it’s fetched again
- The changed page ~ They can’t change it without it showing.
- The page, with those words missing ~ The whole piece is thrown out.
< Each piece has a check worked out from the key. The numbers don’t match, so the browser refuses it.
> They can break the connection. They can’t quietly rewrite it.`,
  }),
] }
