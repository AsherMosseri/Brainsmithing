// Small words that are easy to miss.

import { skill, type Unit } from '../kit.ts'

export const SMALL: Unit = {
  title: 'Small words you miss',
  skills: [
    skill({
      id: 'hear.es.lo-le', title: 'Lo vi, le di',
      idea: '‹Lo› and ‹le› are one short vowel apart, and nobody leans on them. ‹Lo› is what the verb happens to: ‹lo vi›, I saw it. ‹Le› is who gets something: ‹le di las llaves›, I gave someone the keys. They stand just before the verb. An s after them says there’s more than one.',
      hint: 'Go to the beat just before the verb: is it an o, an a or an e?',
      examples: ['No lo tengo aquí. = I don’t have it here.', 'Le escribí a mi tía. = I wrote to my aunt.'],
      lines: `
        «Lo llamé» anoche, pero no contestó. = I called him last night, but he didn’t answer. # ‹Lo› is him here. The é at the end of ‹llamé› says I did it.
        w La llamé anoche, pero no contestó. | Lo llamó anoche, pero no contestó.
        «Le mandé» las fotos a Lucía. = I sent Lucía the photos. # ‹Le› and ‹a Lucía› are the same person. Spanish says it twice.
        w Te mandé las fotos de Lucía. | Le mandó las fotos a Lucía.
        m Lucía sent me the photos. | I sent you Lucía’s photos. | Lucía lost the photos.
        ¿Ya «lo probaste»? = Have you tried it yet? # ‹Lo› is whatever you’re both looking at.
        w ¿Ya lo compraste? | ¿Ya la probaste?
        «Me duele» la rodilla desde ayer. = My knee has hurt since yesterday. # ‹Me› says whose knee: mine.
        w Le duele la rodilla desde ayer. | ¿Te duele la rodilla desde ayer?
        m My knee stopped hurting yesterday. | Someone else’s knee has hurt since yesterday. | I hurt my knee a year ago.
        No «lo encuentro» por ningún lado. = I can’t find it anywhere. # “Loencuentro.” The o runs into the verb.
        w No la encuentro por ningún lado. | No los encuentro por ningún lado.
        «Le dije» la verdad a mi papá. = I told my dad the truth. # ‹Le› is the one who’s told. ‹Dije›, with an e, is I said.
        w Le dijo la verdad a mi papá. | Te dije la verdad de mi papá.
        m My dad told me the truth. | Somebody else told my dad the truth. | I never told my dad.
        «Los dejé» en la mesa de la cocina. = I left them on the kitchen table. # The s of ‹los› is the only sign that there’s more than one.
        w Lo dejé en la mesa de la cocina. | Los dejó en la mesa de la cocina.
        «Se lo di» a la maestra. = I gave it to the teacher. # Before ‹lo›, ‹le› turns into ‹se›.
        w Se los di a la maestra. | Se lo dio a la maestra.
        m The teacher gave it to me. | I gave them to the teacher. | Somebody else gave it to the teacher.
        «Le falta» sal a la sopa. = The soup needs salt. # ‹Le› is the soup: salt is missing to it.
        m The soup is too salty. | There’s no more soup. | I spilled salt in the soup.`,
    }),
    skill({
      id: 'hear.es.se', title: 'Se fue, se rompió',
      idea: '‹Se› is one quick beat, and it changes the verb behind it. ‹Fue› is went or was. ‹Se fue› is left. ‹Rompió la taza› says somebody broke the cup. ‹Se rompió la taza› says it broke, and blames nobody. On a sign it means people in general: ‹se vende›, for sale.',
      hint: 'Is there an s sound right before the verb?',
      examples: ['Se cayó mi teléfono. = My phone fell.', 'Se venden bicicletas. = Bikes for sale.'],
      lines: `
        Mi hermano «se fue» temprano. = My brother left early. # ‹Se fue›, left. ‹Fue› alone would be went.
        w Mi hermano se va temprano. | Mi hermano fue temprano.
        m My brother got up early. | My brother got here early. | My brother went to bed early.
        «Se rompió» la ventana. = The window broke. # ‹Se› and nobody named: it broke, and that’s all we know.
        w Se rompieron las ventanas. | Rompió la ventana.
        m I broke the window. | They’re fixing the window. | The windows broke.
        Aquí «se habla» portugués. = Portuguese is spoken here. # ‹Se habla›: people in general speak it.
        w Aquí se hablaba portugués. | Aquí no se habla portugués.
        Mi abuelo «se cayó», pero está bien. = My grandfather fell, but he’s fine. # ‹Se cayó›, fell down. In most places it sounds just like ‹se calló›, went quiet.
        w Mi abuela se cayó, pero está bien. | Mi abuelo se cansó, pero está bien.
        ¿Cómo «se llama» esta flor? = What’s this flower called? # ‹Se llama›, it calls itself, is how names work.
        w ¿Cómo se llaman estas flores? | ¿Cómo se llama esa flor?
        «Se nos acabó» la leche. = We ran out of milk. # ‹Se nos acabó›: it ran out on us.
        w Se me acabó la leche. | Se nos cayó la leche.
        m The milk went bad. | We spilled the milk. | We bought the last of the milk.
        «Se cerró» la puerta con el viento. = The door blew shut. # ‹Se cerró›: it closed by itself.
        w Se cierra la puerta con el viento. | Se abrió la puerta con el viento.
        m The door blew open. | I closed the door because of the wind. | The door won’t close.
        Mis primos «se quedan» hasta el domingo. = My cousins are staying until Sunday. # ‹Quedarse› is to stay.
        w Mis primos se quedaron hasta el domingo. | Mis primos no se quedan hasta el domingo.
        Mi primo «se parece» a su papá. = My cousin looks like his dad. # ‹Parecerse a›, to look like someone, needs both the ‹se› and the ‹a›.
        w Mi primo se parece a su mamá. | Mi primo se aparece con su papá.
        m My cousin is looking for his dad. | My cousin is waiting for his dad. | My cousin showed up with his dad.`,
    }),
    skill({
      id: 'hear.es.a', title: 'Voy a ver, veo a Ana',
      idea: '‹A› is the smallest word there is, and next to another a it’s gone. It comes in three places. After ‹ir›, before what you’ll do: ‹voy a ver›. Before a person you see, call or help: ‹veo a mi tía›. And before the place you’re going. In those, write it even if you didn’t hear it.',
      hint: 'Is there a person, a place or another verb coming next?',
      examples: ['Conozco a tu hermano. = I know your brother.', 'Vamos a ver a Rita. = We’re going to see Rita.'],
      lines: `
        «Voy a ver» si hay lugar. = I’m going to see if there’s room. # ‹Voy a ver›: “voyaver,” one long run of vowels.
        w Voy a ver si hay luz. | Fui a ver si había lugar.
        Diego «invitó a» toda la clase. = Diego invited the whole class. # The ‹a› is there because the class is people.
        w Diego invita a toda la clase. | Diego evitó a toda la clase.
        m The whole class invited Diego. | Diego avoided the whole class. | Diego invited one person from class.
        «Busco a» mi hermana. = I’m looking for my sister. # ‹Buscar› already means look for. The ‹a› isn’t “for”: it’s there for a person.
        w Buscó a mi hermana. | Busca a mi hermana.
        m My sister is looking for me. | I found my sister. | I look like my sister.
        La clase «empieza a» las nueve. = Class starts at nine. # ‹Empieza a las›: the two a’s are one sound.
        w La clase empezó a las nueve. | La clase empieza a las diez.
        No «conozco a» nadie en esta fiesta. = I don’t know anyone at this party. # Even ‹nadie›, no one, gets the ‹a› that people get.
        w No conozco a nadie de esta fiesta. | No conoce a nadie en esta fiesta.
        ¿«Le avisaste a» tu mamá? = Did you let your mom know? # ‹Avisaste a›: the last e and the a glide together. Your mom is the one who’s told.
        w ¿Te avisó tu mamá? | ¿Le avisó a tu mamá?
        m Did your mom let you know? | Did you visit your mom? | Is your mom coming?
        «Ayúdame a» cargar esto. = Help me carry this. # ‹Ayudar a› and then what to do.
        w Ayúdale a cargar esto. | Ayúdanos a cargar esto.
        «Vamos a casa de» Teo. = We’re going to Teo’s house. # “Vamo-sa-casa”: the s of ‹vamos› slides onto the ‹a›. ‹A casa de› is to someone’s house.
        w Estamos en casa de Teo. | Vamos a casa con Teo.
        m We’re going home with Teo. | We’re at Teo’s house. | Teo is coming to our house.
        «Volvió a» llover anoche. = It rained again last night. # ‹Volver a› and a verb is to do it again.
        w Volvió a nevar anoche. | Va a llover en la noche.
        m It stopped raining last night. | They came back in the rain last night. | It didn’t rain again last night.`,
    }),
    skill({
      id: 'hear.es.que', title: 'Creo que sí, el que quiero',
      idea: '‹Que› is a quick, weak “ke,” and it holds two halves together. English often drops it: I think it’s late. Spanish never does: ‹creo que es tarde›. It can also be than, ‹más que›, or part of have to, ‹tengo que›. Wherever two halves meet, listen for the k.',
      hint: 'Where one half ends and the next begins, listen for a k.',
      examples: ['Creo que es tarde. = I think it’s late.', 'El libro que me diste es bueno. = The book you gave me is good.'],
      lines: `
        «Creo que» dejé el horno prendido. = I think I left the oven on. # ‹Creo que› always has its ‹que›, though English has no “that.”
        w Creo que dejó el horno prendido. | Creí que dejé el horno prendido.
        m I’m sure I turned the oven off. | I think the oven is broken. | I left the oven on to cook something.
        Mis papás «dicen que» ya vienen. = My parents say they’re on their way. # ‹Dicen que›: the n and the k close up together.
        w Mis papás dicen que no vienen. | Mis papás dijeron que ya vienen.
        «El que» está atrás es mi primo. = The one in back is my cousin. # ‹El que›, the one who. With ‹él› it would be: he’s in back.
        w El que está atrás es tu primo. | Él está atrás de mi primo.
        m He’s standing behind my cousin. | My cousin has gone back. | The one in front is my cousin.
        Mi hermano es «más alto que» la puerta. = My brother is taller than the door. # Here ‹que› is than.
        w Mi hermano es tan alto como la puerta. | Mi hermana es más alta que la puerta.
        «Espero que» te sirva esto. = I hope this helps you. # ‹Espero que› is I hope that. ‹Servir› is to be of use.
        w Espero que les sirva esto. | Espero que te guste esto.
        m I know this helped you. | I hope you like this. | I’m waiting for you to help.
        La película «que vimos» era muy larga. = The movie we saw was very long. # English leaves out “that.” Spanish can’t.
        w La película que vi era muy larga. | La película que vimos no era muy larga.
        «Tengo que» terminar esto hoy. = I have to finish this today. # ‹Tengo que›, have to. Without the ‹que› it would only be I have.
        w Tenía que terminar esto hoy. | Tiene que terminar esto hoy.
        m I finished this today. | I had to finish this today. | I want to finish this today.
        «Lo que» quiero es dormir. = What I want is to sleep. # ‹Lo que›, the thing that.
        m I want to, but I can’t sleep. | I want it before I go to sleep. | They want me to sleep.
        «Dile que» la llamo mañana. = Tell her I’ll call her tomorrow. # ‹Dile que›, tell her that. To her face it’s ‹te llamo›. Through someone else it’s ‹la llamo›.
        w Dice que la llama mañana. | Dile que te llamo mañana.
        m Tell her to call me tomorrow. | She says she’ll call her tomorrow. | I told her about tomorrow’s call.`,
    }),
    skill({
      id: 'hear.es.de-en', title: 'De, en, con',
      idea: 'These little words are never leaned on. Between vowels the d of ‹de› is so soft that ‹vaso de agua› sounds almost like “vaso’e agua.” ‹En› loses its e after another e: ‹estoy en casa›, but ‹vive en casa› is “viven casa.” They change where, whose and with whom, so it’s worth going back for them.',
      hint: 'Ask whose, where or with whom, then listen again for the word that says so.',
      examples: ['Es el cuarto de Elena. = It’s Elena’s room.', 'Vive en el campo. = He or she lives in the country.'],
      lines: `
        Quiero un vaso «de agua» con hielo. = I want a glass of water with ice. # “Vaso’e agua”: the d is barely there.
        w Quiero un vaso de agua sin hielo. | Quiero dos vasos de agua con hielo.
        Es la mochila «de mi hermana». = It’s my sister’s backpack. # Spanish has no ’s. It’s always ‹de›.
        w Es la mochila de mi hermano. | Es la mochila para mi hermana.
        m It’s my brother’s backpack. | It’s a backpack to give my sister. | My sister forgot her backpack.
        Te espero «en la entrada» del cine. = I’ll wait for you at the entrance to the movie theater. # ‹En la entrada› says where, and ‹del cine› says of what. The verb’s o glides into ‹en›.
        w Te esperó en la entrada del cine. | Te espero en la salida del cine.
        Salimos «de la escuela» a las tres. = We get out of school at three. # ‹De› is out of. ‹A la escuela› would be the way there.
        w Salimos a la escuela a las tres. | Salimos de la escuela a las seis.
        m We leave for school at three. | School starts at three. | We get out of school at six.
        Vine «con mi prima» en el metro. = I came with my cousin on the subway. # ‹Con› before m sounds like “com.”
        w Vine por mi prima en el metro. | Vine con mis primas en el metro.
        m I came to pick up my cousin at the subway. | I saw my cousin on the subway. | My cousin came on the subway without me.
        Este pan es «de ayer». = This bread is from yesterday. # ‹Es de ayer›: it belongs to yesterday.
        m This bread is fresh. | Yesterday’s bread is gone. | This bread is for tomorrow.
        Mi papá trabaja «de noche en» un hospital. = My dad works nights at a hospital. # ‹De noche›, at night. The e of ‹noche› swallows the e of ‹en›.
        w Mi papá trabaja de noche en un hotel. | Mi papá trabajó anoche en un hospital.
        m My dad spent the night in the hospital. | My dad works nights at a hotel. | My dad works days at a hospital.
        Dejé las llaves «dentro del» carro. = I left the keys inside the car. # ‹Dentro del›, inside of the.
        w Dejé las llaves cerca del carro. | Dejé las llaves dentro de la caja.
        Somos cinco «en mi familia». = There are five of us in my family. # ‹En› before m sounds like “em.”
        w Son cinco en mi familia. | Somos cinco con mi familia.`,
    }),
  ],
}
