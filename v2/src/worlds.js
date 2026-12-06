/**
 * Définition complète des 2 mondes de Chatterville :
 * - 'en' : Édimbourg (Royaume-Uni) — Anglais, £, Chapitre 1 « La valise d'Arthur »
 * - 'pl' : Wrocław (Pologne) — Polonais, zł, Jour 1 « Walizka na Rynku » (simple, esprit TPR/ALG)
 */
export const WORLDS = {
  en: {
    id: 'en',
    flag: '🇬🇧',
    city: 'Édimbourg',
    langName: 'Anglais',
    speechLang: 'en-GB',
    currency: '£',
    formatMoney: (n) => `£${n}`,
    splashTag: 'Édimbourg 🇬🇧 · Tu hérites de la maison d’Arthur, mais ta valise a disparu sur la place !',
    enterBakeryLabel: 'Entrer chez Tom',
    enterCafeLabel: 'Entrer au café',
    bakeryWelcome: 'Bienvenue dans la boulangerie de Tom !',
    cafeWelcome: 'Bienvenue au café Le Petit Matin !',
    wordsTitle: 'Carnet d’anglais',
    mapTitle: 'Place d’Édimbourg',
    micHint: 'Dis une des réponses en anglais',
    story: {
      title: 'Chap. 1 · La valise d’Arthur',
      reward: 5,
      completeToast: 'Chapitre 1 terminé ! Indice trouvé pour la maison d’Arthur (+£5)',
      cassetteTitle: 'Chapitre 1 terminé !',
      cassetteText: 'Le soir, tu réécoutes la cassette de ton grand-père Arthur. Des mots ressortent enfin : « my dear… the bakery… the keys… ». Rendez-vous bientôt pour le Chapitre 2 !',
      steps: [
        { npc: 'tom',  x: -5.4, z: -5.2, label: 'Parler à Tom à la boulangerie (ami d’Arthur)' },
        { npc: 'leo',  x: -2.4, z:  2.3, label: 'Demander à Leo près de la fontaine' },
        { npc: 'maya', x:  6.7, z:  0.9, label: 'Voir Maya au café (elle a pris une photo !)' },
        { npc: 'sam',  x: -7.5, z: -0.3, label: 'Retrouver Sam devant la maison d’Arthur' },
      ],
    },
    bakeryItems: [
      { id: 'croissant', icon: '🥐', target: 'Croissant', fr: 'Croissant' },
      { id: 'baguette',  icon: '🥖', target: 'Baguette',  fr: 'Baguette' },
      { id: 'doughnut',  icon: '🍩', target: 'Doughnut',  fr: 'Beignet' },
      { id: 'cake',      icon: '🍰', target: 'Cake',      fr: 'Gâteau' },
    ],
    bakeryOrders: [
      { customer: 'Mrs MacLeod', line: 'Good morning! Two warm croissants, please.', hint: 'Indice : repère la viennoiserie demandée.', want: 'croissant', thanks: 'Lovely! Thank you so much!' },
      { customer: 'Mr Fraser',   line: 'Hello! Can I have a fresh baguette, please?', hint: 'Indice : un grand pain croustillant.', want: 'baguette',  thanks: 'Brilliant, it smells amazing!' },
      { customer: 'Ewan',        line: 'Hi! One pink doughnut, please!',              hint: 'Indice : une gourmandise glacée.', want: 'doughnut',  thanks: 'Yum! Thanks a lot!' },
      { customer: 'Fiona',       line: 'Hello! I’m here to pick up the birthday cake.', hint: 'Indice : c’est pour un anniversaire !', want: 'cake',      thanks: 'Oh, it looks wonderful! Thank you!' },
    ],
    cafeItems: [
      { id: 'tea',    icon: '🍵', target: 'Tea',    fr: 'Thé' },
      { id: 'coffee', icon: '☕', target: 'Coffee', fr: 'Café' },
      { id: 'juice',  icon: '🧃', target: 'Juice',  fr: 'Jus de fruit' },
      { id: 'cake',   icon: '🍰', target: 'Cake',   fr: 'Gâteau' },
    ],
    cafeOrders: [
      { customer: 'Mr Pemberton', line: 'A cup of hot tea, please!',            hint: 'Indice : la boisson écossaise par excellence.', want: 'tea',    thanks: 'Splendid! Thank you!' },
      { customer: 'Maya',         line: 'Could I have a warm coffee, please?',  hint: 'Indice : pour réviser le matin.', want: 'coffee', thanks: 'Perfect, thanks!' },
      { customer: 'Leo',          line: 'One glass of orange juice, please.',   hint: 'Indice : une boisson fraîche aux fruits.', want: 'juice',  thanks: 'Refreshing! Cheers!' },
      { customer: 'Rosa',         line: 'A slice of chocolate cake, please!',   hint: 'Indice : une part de gâteau.', want: 'cake',   thanks: 'Delicious, thank you!' },
    ],
    shopItems: [
      { id: 'catfood', icon: '🐟', name: 'Croquettes pour chat', target: 'cat food',       price: 2, slot: 'treat', fem: true },
      { id: 'scarf',   icon: '🧣', name: 'Écharpe écossaise',    target: 'a tartan scarf', price: 3, slot: 'neck',  fem: true },
      { id: 'beret',   icon: '🎨', name: 'Béret bleu nuit',      target: 'a beret',        price: 4, slot: 'head',  fem: false },
      { id: 'flatcap', icon: '🧢', name: 'Casquette plate',      target: 'a flat cap',     price: 4, slot: 'head',  fem: true },
    ],
    mapSpots: [
      { icon: '🥐', title: 'Boulangerie · Tom',      sub: 'Commander des croissants', x: -5.4, z: -5.2, id: 'tom' },
      { icon: '🌷', title: 'Fleuriste · Rosa',       sub: 'Faire connaissance',       x:  5.4, z: -5.1, id: 'rosa' },
      { icon: '⛲', title: 'Fontaine · Leo',         sub: 'Discuter sur la place',    x: -2.4, z:  2.3, id: 'leo' },
      { icon: '☕', title: 'Café · Maya',            sub: 'Indiquer la poste',        x:  6.7, z:  0.9, id: 'maya' },
      { icon: '🏠', title: 'Maison d’Arthur · Sam',  sub: 'Pommes & indices',         x: -7.5, z: -0.3, id: 'sam' },
      { icon: '🐱', title: 'Marmalade le chat',      sub: 'Près de la fontaine',      x:  0,    z:  0,    id: 'marmalade', liveCat: true },
    ],
    dialogues: {
      tom: {
        name: 'Tom',
        role: 'Le boulanger · Chez Tom',
        voice: 'baker',
        start: 's1',
        nodes: {
          s1: {
            target: 'Good morning! Welcome to my bakery. What can I get you?',
            fr: 'Bonjour ! Bienvenue dans ma boulangerie. Qu’est-ce que je peux vous servir ?',
            choices: [
              { target: 'Two croissants and a baguette, please.', fr: 'Deux croissants et une baguette, s’il vous plaît.', to: 's2' },
              { target: 'How much is a doughnut?', fr: 'Combien coûte un beignet ?', to: 'doughnut' },
            ],
          },
          doughnut: {
            target: 'A doughnut is one pound fifty.',
            fr: 'Un beignet coûte une livre cinquante.',
            choices: [
              { target: 'I’ll take two croissants and a baguette, please.', fr: 'Je vais prendre deux croissants et une baguette.', to: 's2' },
            ],
          },
          s2: {
            target: 'Of course. Two croissants and a baguette. Anything else?',
            fr: 'Bien sûr. Deux croissants et une baguette. Autre chose ?',
            choices: [
              { target: 'No, thank you. How much is it?', fr: 'Non merci. C’est combien ?', to: 's3' },
            ],
          },
          s3: {
            target: "It's four pounds fifty, please.",
            fr: 'Ça fait quatre livres cinquante, s’il vous plaît.',
            choices: [
              { target: 'Here you are — five pounds!', fr: 'Voilà — cinq livres !', to: 'end' },
            ],
          },
          end: {
            target: "Thank you! Here's your change: fifty pence. Have a lovely day!",
            fr: 'Merci ! Voici votre monnaie : cinquante pence. (Indice : demande à Leo près de la fontaine pour ta valise !)',
            done: true,
            choices: [{ target: 'Thank you, bye!', fr: 'Merci, au revoir !', to: null }],
          },
        },
      },
      rosa: {
        name: 'Rosa',
        role: 'La fleuriste au chignon roux',
        voice: 'rosa',
        start: 's1',
        nodes: {
          s1: {
            target: 'Hi! I\'m Rosa. Welcome! Can you say "Hello"?',
            fr: 'Salut ! Je suis Rosa. Bienvenue ! Tu peux dire « Hello » ?',
            choices: [
              { target: 'Hello, Rosa!', fr: 'Bonjour, Rosa !', to: 's2' },
              { target: 'Hi! Nice to meet you.', fr: 'Salut ! Ravi de te rencontrer.', to: 's2' },
            ],
          },
          s2: {
            target: 'Brilliant! You speak better every day. Do you like Edinburgh?',
            fr: 'Génial ! Tu parles mieux chaque jour. Tu aimes Édimbourg ?',
            choices: [
              { target: 'Yes, I love this square!', fr: 'Oui, j’adore cette place !', to: 's3' },
              { target: 'It’s so cozy here!', fr: 'C’est tellement chaleureux ici !', to: 's3' },
            ],
          },
          s3: {
            target: 'Great to hear! What are you up to today?',
            fr: 'Ravi de l’entendre ! Qu’est-ce que tu fais aujourd’hui ?',
            choices: [
              { target: 'I’m exploring the town and meeting everyone.', fr: 'J’explore la ville et je rencontre tout le monde.', to: 'end' },
            ],
          },
          end: {
            target: 'Great! Then see you tomorrow!',
            fr: 'Super ! Alors à demain !',
            done: true,
            choices: [{ target: 'See you tomorrow!', fr: 'À demain !', to: null }],
          },
        },
      },
      leo: {
        name: 'Leo',
        role: 'Le voisin près de la fontaine',
        voice: 'leo',
        start: 's1',
        nodes: {
          s1: {
            target: 'Good afternoon! How are you today?',
            fr: 'Bonjour ! Comment vas-tu aujourd’hui ?',
            choices: [
              { target: 'I’m very well, thank you! And you?', fr: 'Je vais très bien, merci ! Et toi ?', to: 's2' },
              { target: 'I’m great, enjoying the sun!', fr: 'Super, je profite du soleil !', to: 's2b' },
            ],
          },
          s2: {
            target: "I'm very well, thank you for asking! What are you up to today?",
            fr: 'Je vais très bien, merci de demander ! Qu’est-ce que tu fais aujourd’hui ?',
            choices: [
              { target: 'I’m looking for my red suitcase!', fr: 'Je cherche ma valise rouge !', to: 's3' },
              { target: 'Just walking around the square.', fr: 'Je me promène juste sur la place.', to: 's3b' },
            ],
          },
          s2b: {
            target: 'Great to hear! What are you up to today?',
            fr: 'Content de l’entendre ! Qu’est-ce que tu fais aujourd’hui ?',
            choices: [
              { target: 'I’m looking for my red suitcase!', fr: 'Je cherche ma valise rouge !', to: 's3' },
              { target: 'Just walking around the square.', fr: 'Je me promène juste sur la place.', to: 's3b' },
            ],
          },
          s3: {
            target: 'Mmm, say hello to Tom for me! Do you like Edinburgh?',
            fr: 'J’ai vu un ciré jaune près du café — va voir Maya ! Tu aimes Édimbourg ?',
            choices: [{ target: 'Yes, I love it here!', fr: 'Oui, j’adore cet endroit !', to: 'end' }],
          },
          s3b: {
            target: 'Lovely day for it! Do you like Edinburgh?',
            fr: 'C’est une belle journée pour ça ! Tu aimes Édimbourg ?',
            choices: [{ target: 'Yes, I love it here!', fr: 'Oui, j’adore cet endroit !', to: 'end' }],
          },
          end: {
            target: "Me too! I'm so glad you're here. See you soon!",
            fr: 'Moi aussi ! Va vite voir Maya devant le café. À bientôt !',
            done: true,
            choices: [{ target: 'See you soon, Leo!', fr: 'À bientôt, Leo !', to: null }],
          },
        },
      },
      maya: {
        name: 'Maya',
        role: 'L’étudiante au café',
        voice: 'maya',
        start: 's1',
        nodes: {
          s1: {
            target: 'Excuse me, where is the post office?',
            fr: 'Excuse-moi, où est la poste ?',
            choices: [
              { target: 'It’s right over there, with the red postbox!', fr: 'C’est juste là-bas, avec la boîte aux lettres rouge !', to: 's2' },
              { target: 'Next to the café, down the square.', fr: 'À côté du café, en bas de la place.', to: 's2' },
            ],
          },
          s2: {
            target: "Hi! Tell me, what's your favourite place here?",
            fr: 'Merci ! Regarde la photo que j’ai prise au café : Mr Pemberton parlait à l’homme en ciré jaune ! Va vite voir Sam devant la maison d’Arthur.',
            photo: '../assets/photo-maya.jpg',
            choices: [
              { target: 'The bakery — it smells amazing!', fr: 'La boulangerie — ça sent trop bon !', to: 's3' },
              { target: 'The square by the fountain.', fr: 'La place près de la fontaine.', to: 's3b' },
            ],
          },
          s3: {
            target: 'Good choice! It smells so good. Do you come here every day?',
            fr: 'Bon choix ! Ça sent tellement bon. Tu viens ici tous les jours ?',
            choices: [{ target: 'Yes, every morning!', fr: 'Oui, tous les matins !', to: 'end' }],
          },
          s3b: {
            target: 'Me too! I love watching people here. Do you come here every day?',
            fr: 'Moi aussi ! J’adore regarder les passants ici. Tu viens ici tous les jours ?',
            choices: [{ target: 'Yes, every morning!', fr: 'Oui, tous les matins !', to: 'end' }],
          },
          end: {
            target: 'Great! Then see you tomorrow!',
            fr: 'Super ! File voir Sam devant la maison d’Arthur !',
            done: true,
            choices: [{ target: 'Bye, Maya!', fr: 'Salut, Maya !', to: null }],
          },
        },
      },
      sam: {
        name: 'Sam',
        role: 'Le voisin devant la maison d’Arthur',
        voice: 'sam',
        start: 's1',
        nodes: {
          s1: {
            target: 'Hello! Fresh apples, two for a pound!',
            fr: 'Bonjour ! Pommes fraîches, deux pour une livre !',
            choices: [
              { target: 'Two apples, please! Here is one pound.', fr: 'Deux pommes, s’il vous plaît ! Voici une livre.', to: 's2' },
              { target: 'Hello! Did you see a red suitcase?', fr: 'Bonjour ! Vous avez vu une valise rouge ?', to: 's2b' },
            ],
          },
          s2: {
            target: 'Enjoy your apples!',
            fr: 'Bon appétit ! La maison d’Arthur est juste derrière moi — on retrouvera le double des clés au Chapitre 2 !',
            done: true,
            choices: [{ target: 'Thank you very much!', fr: 'Merci beaucoup !', to: null }],
          },
          s2b: {
            target: 'Great to hear! What are you up to today?',
            fr: 'Le ciré jaune est passé par ici — mais ne t’inquiète pas, la maison d’Arthur est juste là !',
            choices: [{ target: 'Thank you, I’ll come back soon!', fr: 'Merci, je reviendrai vite !', to: 'end' }],
          },
          end: {
            target: 'Great! Then see you tomorrow!',
            fr: 'Super ! À demain pour le double des clés !',
            done: true,
            choices: [{ target: 'See you tomorrow, Sam!', fr: 'À demain, Sam !', to: null }],
          },
        },
      },
      marmalade: {
        name: 'Marmalade',
        role: 'Le chat tigré d’Arthur',
        voice: null,
        sfx: 'miaou',
        start: 's1',
        nodes: {
          s1: {
            target: 'Mrrrrow… ♪',
            fr: 'Marmalade cligne doucement des yeux et se frotte contre tes jambes.',
            choices: [{ target: 'Caresser Marmalade 🐾', fr: 'Il a l’air ravi.', to: 'purr', sfx: 'ronron' }],
          },
          purr: {
            target: 'Prrrrr… ♪',
            fr: 'Il ronronne de bonheur au soleil sur les pavés.',
            done: true,
            choices: [{ target: 'À tout à l’heure, Marmalade !', fr: 'Continuer la balade', to: null }],
          },
        },
      },
    },
  },

  pl: {
    id: 'pl',
    flag: '🇵🇱',
    city: 'Wrocław',
    langName: 'Polonais',
    speechLang: 'pl-PL',
    currency: 'zł',
    formatMoney: (n) => `${n} zł`,
    splashTag: 'Wrocław 🇵🇱 · Ta valise s’est égarée sur le Rynek ! Comprends pas à pas en polonais.',
    enterBakeryLabel: 'Wejdź · Piekarnia',
    enterCafeLabel: 'Wejdź · Kawiarnia',
    bakeryWelcome: 'Witaj w piekarni Tomka ! (Boulangerie)',
    cafeWelcome: 'Witaj w kawiarni ! (Café du Rynek)',
    wordsTitle: 'Carnet de polonais',
    mapTitle: 'Rynek de Wrocław',
    micHint: 'Dis une des réponses en polonais',
    story: {
      title: 'Jour 1 · Walizka na Rynku',
      reward: 5,
      completeToast: 'Walizka retrouvée chez Maja ! Bravo (+5 zł)',
      cassetteTitle: 'Jour 1 terminé · Brawo !',
      cassetteText: 'Tu as retrouvé ta valise rouge chez Maja en comprenant tes premiers mots sur le Rynek : Dzień dobry, Cześć, Dziękuję, Walizka, Kawiarnia !',
      steps: [
        { npc: 'tom',  x: -5.4, z: -5.2, label: 'Aller à la Piekarnia (Tomek) · premiers mots' },
        { npc: 'rosa', x:  5.4, z: -5.1, label: 'Voir Róża à la Kwiaciarnia (fleurs)' },
        { npc: 'leo',  x: -2.4, z:  2.3, label: 'Demander à Leon près de la fontaine' },
        { npc: 'maya', x:  6.7, z:  0.9, label: 'Retrouver ta valise chez Maja (Kawiarnia) !' },
      ],
    },
    bakeryItems: [
      { id: 'croissant', icon: '🥐', target: 'Rogalik',  fr: 'Croissant' },
      { id: 'baguette',  icon: '🥖', target: 'Bagietka', fr: 'Baguette' },
      { id: 'doughnut',  icon: '🍩', target: 'Pączek',   fr: 'Beignet polonais' },
      { id: 'cake',      icon: '🍰', target: 'Tort',     fr: 'Gâteau' },
    ],
    bakeryOrders: [
      { customer: 'Pani Anna', line: 'Dzień dobry! Dwa rogaliki, proszę.', hint: 'Indice : « dwa rogaliki » = deux croissants.', want: 'croissant', thanks: 'Dziękuję bardzo!' },
      { customer: 'Pan Marek', line: 'Cześć! Jedną bagietkę, proszę.',     hint: 'Indice : « bagietka ».', want: 'baguette',  thanks: 'Super, dziękuję!' },
      { customer: 'Kasia',     line: 'Poproszę jednego pączka!',           hint: 'Indice : « pączek » = le fameux beignet polonais !', want: 'doughnut',  thanks: 'Pyszny! Dziękuję!' },
      { customer: 'Piotr',     line: 'Dzień dobry! Gdzie jest mój tort?',  hint: 'Indice : « tort » = le gâteau d’anniversaire.', want: 'cake',      thanks: 'Wspaniały! Dziękuję!' },
    ],
    cafeItems: [
      { id: 'tea',    icon: '🍵', target: 'Herbata', fr: 'Thé' },
      { id: 'coffee', icon: '☕', target: 'Kawa',    fr: 'Café' },
      { id: 'juice',  icon: '🧃', target: 'Sok',     fr: 'Jus de fruit' },
      { id: 'cake',   icon: '🍰', target: 'Ciasto',  fr: 'Gâteau' },
    ],
    cafeOrders: [
      { customer: 'Maja',      line: 'Poproszę gorącą herbatę!',       hint: 'Indice : « herbata » = un thé chaud.', want: 'tea',    thanks: 'Dziękuję bardzo!' },
      { customer: 'Leon',      line: 'Dzień dobry! Jedną kawę, proszę.', hint: 'Indice : « kawa » = un café.', want: 'coffee', thanks: 'Pyszna kawa!' },
      { customer: 'Róża',      line: 'Cześć! Sok pomarańczowy, proszę.', hint: 'Indice : « sok » = un jus de fruit.', want: 'juice',  thanks: 'Super, dziękuję!' },
      { customer: 'Szymon',    line: 'Poproszę kawałek ciasta!',       hint: 'Indice : « ciasto » = une part de gâteau.', want: 'cake',   thanks: 'Smaczne! Dziękuję!' },
    ],
    shopItems: [
      { id: 'catfood', icon: '🐟', name: 'Croquettes pour chat', target: 'karma dla kota', price: 2, slot: 'treat', fem: true },
      { id: 'scarf',   icon: '🧣', name: 'Écharpe rouge',        target: 'szalik',         price: 3, slot: 'neck',  fem: true },
      { id: 'beret',   icon: '🎨', name: 'Béret bleu nuit',      target: 'beret',          price: 4, slot: 'head',  fem: false },
      { id: 'flatcap', icon: '🧢', name: 'Casquette plate',      target: 'czapka',         price: 4, slot: 'head',  fem: true },
    ],
    mapSpots: [
      { icon: '🥐', title: 'Piekarnia · Tomek',   sub: 'Dzień dobry ! Rogaliki',    x: -5.4, z: -5.2, id: 'tom' },
      { icon: '🌷', title: 'Kwiaciarnia · Róża',  sub: 'Fleurs & premiers mots',    x:  5.4, z: -5.1, id: 'rosa' },
      { icon: '⛲', title: 'Fontanna · Leon',     sub: 'Il a vu ta valise !',       x: -2.4, z:  2.3, id: 'leo' },
      { icon: '☕', title: 'Kawiarnia · Maja',    sub: 'Ta valise t’y attend !',    x:  6.7, z:  0.9, id: 'maya' },
      { icon: '🍎', title: 'Kamienica · Szymon',  sub: 'Pommes du marché',          x: -7.5, z: -0.3, id: 'sam' },
      { icon: '🐱', title: 'Kotek (le chat)',     sub: 'Près de la fontaine',       x:  0,    z:  0,    id: 'marmalade', liveCat: true },
    ],
    dialogues: {
      tom: {
        name: 'Tomek',
        role: 'Piekarz · Piekarnia (Boulanger)',
        voice: 'baker',
        start: 's1',
        nodes: {
          s1: {
            target: 'Dzień dobry! Witam w mojej piekarni. Co podać?',
            fr: 'Bonjour ! Bienvenue dans ma boulangerie. Que puis-je vous servir ?',
            choices: [
              { target: 'Dzień dobry! Dwa rogaliki i bagietkę, proszę.', fr: 'Bonjour ! Deux croissants et une baguette, s’il vous plaît.', to: 's2' },
              { target: 'Ile kosztuje pączek?', fr: 'Combien coûte un beignet (pączek) ?', to: 'paczek' },
            ],
          },
          paczek: {
            target: 'Pączek kosztuje trzy złote.',
            fr: 'Un beignet coûte trois zlotys.',
            choices: [
              { target: 'Poproszę dwa rogaliki i bagietkę.', fr: 'Je vais prendre deux croissants et une baguette.', to: 's2' },
            ],
          },
          s2: {
            target: 'Oczywiście. Dwa rogaliki i bagietka. Coś jeszcze?',
            fr: 'Bien sûr. Deux croissants et une baguette. Autre chose ?',
            choices: [
              { target: 'Nie, dziękuję. Ile płacę?', fr: 'Non merci. Je dois combien ?', to: 's3' },
            ],
          },
          s3: {
            target: 'Dziesięć złotych, proszę.',
            fr: 'Dix zlotys, s’il vous plaît.',
            choices: [
              { target: 'Proszę! Dziękuję!', fr: 'Voilà ! Merci !', to: 'end' },
            ],
          },
          end: {
            target: 'Dziękuję! Dziesięć złotych reszty. Miłego dnia!',
            fr: 'Merci ! Bonne journée ! (Tomek te montre la fleuriste Róża de l’autre côté du Rynek.)',
            done: true,
            choices: [{ target: 'Do widzenia!', fr: 'Au revoir !', to: null }],
          },
        },
      },
      rosa: {
        name: 'Róża',
        role: 'Kwiaciarka · Kwiaciarnia (Fleuriste)',
        voice: 'rosa',
        start: 's1',
        nodes: {
          s1: {
            target: 'Cześć! Jestem Róża. Witaj we Wrocławiu!',
            fr: 'Salut ! Je suis Róża. Bienvenue à Wrocław !',
            choices: [
              { target: 'Cześć, Róża!', fr: 'Salut, Róża !', to: 's2' },
              { target: 'Dzień dobry!', fr: 'Bonjour !', to: 's2' },
            ],
          },
          s2: {
            target: 'Szukasz walizki? Zapytaj Leona przy fontannie!',
            fr: 'Tu cherches ta valise ? Demande à Leon près de la fontaine !',
            done: true,
            choices: [
              { target: 'Dziękuję! Do zobaczenia!', fr: 'Merci ! À bientôt !', to: null },
            ],
          },
        },
      },
      leo: {
        name: 'Leon',
        role: 'Sąsiad · Przy fontannie (Voisin)',
        voice: 'leo',
        start: 's1',
        nodes: {
          s1: {
            target: 'Dzień dobry! Jak się masz?',
            fr: 'Bonjour ! Comment vas-tu ?',
            choices: [
              { target: 'Dobrze, dziękuję!', fr: 'Bien, merci !', to: 's2' },
              { target: 'Szukam walizki!', fr: 'Je cherche ma valise !', to: 's2' },
            ],
          },
          s2: {
            target: 'Widziałem czerwoną walizkę! Tam — kawiarnia! Idź do Mai!',
            fr: 'J’ai vu une valise rouge ! Là-bas — le café ! Va voir Maja !',
            done: true,
            choices: [
              { target: 'Super, dziękuję Leon!', fr: 'Super, merci Leon !', to: null },
            ],
          },
        },
      },
      maya: {
        name: 'Maja',
        role: 'Studentka · Kawiarnia (Café)',
        voice: 'maya',
        start: 's1',
        nodes: {
          s1: {
            target: 'Cześć! Czy to jest Twoja czerwona walizka?',
            fr: 'Salut ! Est-ce que c’est ta valise rouge ?',
            choices: [
              { target: 'Tak! To moja walizka!', fr: 'Oui ! C’est ma valise !', to: 's2' },
              { target: 'Tak, dziękuję bardzo!', fr: 'Oui, merci beaucoup !', to: 's2' },
            ],
          },
          s2: {
            target: 'Proszę bardzo! Lubisz Wrocław? Napijesz się herbaty?',
            fr: 'Je t’en prie ! Tu aimes Wrocław ? Tu veux un thé ?',
            done: true,
            choices: [
              { target: 'Tak, Wrocław jest piękny! Dziękuję!', fr: 'Oui, Wrocław est magnifique ! Merci !', to: null },
            ],
          },
        },
      },
      sam: {
        name: 'Szymon',
        role: 'Sąsiad · Rynek (Marché)',
        voice: 'sam',
        start: 's1',
        nodes: {
          s1: {
            target: 'Dzień dobry! Świeże jabłka! Chcesz jedno?',
            fr: 'Bonjour ! Pommes fraîches ! Tu en veux une ?',
            choices: [
              { target: 'Tak, proszę! Dziękuję!', fr: 'Oui, s’il vous plaît ! Merci !', to: 's2' },
              { target: 'Dzień dobry! Ładny Rynek!', fr: 'Bonjour ! Joli Rynek !', to: 's2' },
            ],
          },
          s2: {
            target: 'Smacznego! Widziałeś nasze krasnale na Rynku?',
            fr: 'Bon appétit ! Tu as vu nos petits lutins (krasnale) en bronze sur le Rynek ?',
            done: true,
            choices: [{ target: 'Tak! Do widzenia!', fr: 'Oui ! Au revoir !', to: null }],
          },
        },
      },
      marmalade: {
        name: 'Kotek',
        role: 'Le chat du Rynek',
        voice: null,
        sfx: 'miaou',
        start: 's1',
        nodes: {
          s1: {
            target: 'Miau… ♪',
            fr: 'Le petit chat tigré se frotte contre toi sur les pavés du Rynek.',
            choices: [{ target: 'Caresser Kotek 🐾', fr: 'Il a l’air ravi.', to: 'purr', sfx: 'ronron' }],
          },
          purr: {
            target: 'Mrrrr… ♪',
            fr: 'Il ronronne au soleil !',
            done: true,
            choices: [{ target: 'Pa pa, Kotek !', fr: 'Continuer la balade', to: null }],
          },
        },
      },
    },
  },
};
