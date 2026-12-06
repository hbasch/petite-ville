/**
 * Wrocław (Polonais) — « La valise perdue »
 * Reprise exacte du Jour 1 (« Zgubiona walizka ») et du Jour 2 (« Czerwona walizka »)
 * d'après jour1-pl.js et HISTOIRES-RESUME.md.
 *
 * RÈGLE CRITIQUE : Toutes les répliques polonaises ci-dessous correspondent mot pour mot
 * aux clés enregistrées dans audio/pl/index.json (voix réelles de Maya, Tom, Okafor, Rosa) !
 * Méthode TPR / ALG : le texte polonais écrit est masqué par défaut (« Voir le texte »),
 * on écoute et on répond par un geste ou un objet avant de prononcer ses premiers mots.
 */
const G = (t, en, fr, to, extra) => ({ t, tr: { en, fr }, to, gesture: true, ...(extra || {}) });
const AGAIN = (to) => ({ t: '🔁', tr: { en: 'Once more', fr: 'Réécouter' }, to, again: true, gesture: true });

export const STORY_PL = {
  titleDay1: 'Jour 1 · Zgubiona walizka',
  titleDay2: 'Jour 2 · Czerwona walizka',

  who: {
    maya:   ['Maya',       'Studentka · Wrocław',          1.12, 'maya'],
    tom:    ['Tom',        'Piekarz · Piekarnia',          0.92, 'tom'],
    okafor: ['Pan Okafor', 'Konduktor · Dworzec Główny',   0.85, 'okafor'],
    rosa:   ['Rosa',       'Biuro Rzeczy Znalezionych',    1.10, 'rosa'],
    kasia:  ['Kasia',      'Sklep z pamiątkami',           1.12, null],
  },

  cap: {
    station1: {
      en: '🚆 … 🧳 ❓  Your suitcase! It stayed on the train as it pulled out of Wrocław Główny!',
      fr: '🚆 … 🧳 ❓  Ta valise ! Elle est restée dans le train qui repart de la gare de Wrocław !',
    },
    morning2: {
      en: '☀️ The next morning. Remember: your suitcase is big and red 🧳🟥, and the train comes back today!',
      fr: '☀️ Le lendemain matin. Rappel : ta valise est grande et rouge 🧳🟥, et le train revient aujourd’hui !',
    },
    counter: {
      en: '🏛️ Lost and Found in front of the Ratusz. Four suitcases stand on the table: 💼🟦 🧳🟦 🧳🟥 🧳🟥',
      fr: '🏛️ Les Objets Trouvés devant le Ratusz. Quatre valises sont posées sur la table : 💼🟦 🧳🟦 🧳🟥 🧳🟥',
    },
    postcardIntro: {
      en: '🧳 Inside your red suitcase: an old postcard of the Wrocław Rynek, and a photo of an elderly lady…',
      fr: '🧳 Dans ta valise rouge : une vieille carte postale du Rynek de Wrocław, et la photo d’une vieille dame…',
    },
    done2: {
      en: '👵 Tomorrow, your grandmother’s address: ul. Kuźnicza 7… (Day 3 coming soon!). Meanwhile, stroll around Wrocław, collect the 6 bronze krasnale, and visit Tom’s bakery!',
      fr: '👵 Demain, l’adresse de ta grand-mère : ul. Kuźnicza 7… (le Jour 3 arrive bientôt !). En attendant, promène-toi dans Wrocław, trouve les 6 krasnale en bronze et passe à la piekarnia !',
    },
  },

  obj: {
    station:    { en: '🚆 Listen to Maya on the station platform', fr: '🚆 Écoute Maya sur le quai de la gare' },
    follow:     { en: '👣 Follow Maya to the Rynek fountain',      fr: '👣 Suis Maya jusqu’à la fontaine du Rynek' },
    hungry:     { en: '💬 Talk to Maya by the fountain',           fr: '💬 Parle à Maya près de la fontaine' },
    bakery:     { en: '🥐 Enter Tom’s bakery (Piekarnia)',         fr: '🥐 Entre chez Tom, à la boulangerie (Piekarnia)' },
    d2_morning: { en: '☀️ Morning at Tom’s bakery',                fr: '☀️ Le matin dans la boulangerie de Tom' },
    d2_maya:    { en: '💨 Talk to Maya outside the bakery',        fr: '💨 Rejoins Maya devant la boulangerie' },
    d2_station: { en: '🚆 Go to the train station (Pan Okafor)',   fr: '🚆 Va à la gare voir le contrôleur Pan Okafor' },
    d2_town:    { en: '🏛️ Go to the Ratusz (Lost & Found desk)',   fr: '🏛️ Va devant le Ratusz (guichet des objets trouvés)' },
    d2_counter: { en: '🧳 At the desk: find your red suitcase',    fr: '🧳 Au guichet : retrouve ta valise rouge' }, // (06/12) manquait : on lisait « Jours terminés »
    d2_maya6:   { en: '💌 Show Babcia’s postcard to Maya',         fr: '💌 Montre la carte postale de Babcia à Maya' },
    d2_milk:    { en: '🥟 Evening: join Maya & Tom at the Bar Mleczny', fr: '🥟 Le soir : rejoins Maya et Tom au Bar Mleczny' },
    done2:      { en: 'Days 1 & 2 completed · Explore Wrocław!',   fr: 'Jours 1 & 2 terminés · Explore Wrocław librement !' },
  },

  wordsDay1: [
    ['cześć',       '👋', 'hi',                     'salut'],
    ['dzień dobry', '☀️', 'good morning',           'bonjour'],
    ['tak',         '👍', 'yes',                    'oui'],
    ['nie',         '👎', 'no',                     'non'],
    ['chodź',       '👣', 'come',                   'viens'],
    ['walizka',     '🧳', 'suitcase',               'valise'],
    ['pociąg',      '🚆', 'train',                  'train'],
    ['rogalik',     '🥐', 'croissant',              'croissant'],
    ['chleb',       '🍞', 'bread',                  'pain'],
    ['proszę',      '🤲', 'here you are / please',  'tiens / s’il te plaît'],
    ['dziękuję',    '🙏', 'thank you',              'merci'],
    ['dobranoc',    '🌙', 'good night',             'bonne nuit'],
  ],

  wordsDay2: [
    ['kawa',            '☕', 'coffee',           'café'],
    ['szybko',          '💨', 'quick',            'vite'],
    ['nie ma',          '🚫', 'there isn’t',      'il n’y a pas'],
    ['tam',             '👉', 'over there',       'là-bas'],
    ['gdzie',           '❓', 'where',            'où'],
    ['duża',            '🧳', 'big',              'grande'],
    ['mała',            '💼', 'small',            'petite'],
    ['czerwona',        '🟥', 'red',              'rouge'],
    ['niebieska',       '🟦', 'blue',             'bleue'],
    ['bilet',           '🎫', 'ticket',           'billet'],
    ['jeden, dwa, trzy','1️⃣', 'one, two, three',  'un, deux, trois'],
    ['smacznego',       '🍽️', 'enjoy your meal',  'bon appétit'],
  ],

  shopItems: [
    { id: 'scarf',    e: '🧣', en: 'szalik',         it: 'szalik',  fr: 'une écharpe rouge',         price: 4, slot: 'neck' },
    { id: 'flatcap',  e: '🧢', en: 'kaszkiet',       it: 'czapka',  fr: 'une casquette plate',       price: 5, slot: 'head' },
    { id: 'cap',      e: '🧢', en: 'niebieska czapka',it: 'czapka', fr: 'une casquette bleue',       price: 3, slot: 'head' },
    { id: 'beret',    e: '👒', en: 'czerwony beret', it: 'beret',   fr: 'un béret rouge',            price: 4, slot: 'head' },
    { id: 'tote',     e: '👜', en: 'torba',          it: 'torba',   fr: 'un tote bag rose',          price: 2, slot: 'hand' },
    { id: 'backpack', e: '🎒', en: 'zielony plecak', it: 'plecak',  fr: 'un sac à dos vert',         price: 6, slot: 'back' },
    { id: 'catfood',  e: '🥫', en: 'karma dla kota', it: 'karma',   fr: 'une boîte de pâtée (chat)', price: 1, slot: 'treat', food: true },
  ],

  dlg: {
    // --- JOUR 1 : ZGUBIONA WALIZKA ---
    maya1: {
      voice: 'maya',
      listenAll: true,
      nodes: {
        start: ['Cześć!', 'Hi!', 'Salut !', 'a'],
        n2:    ['Cześć! Jestem Maya. Walizka? Twoja walizka?', 'Hi! I’m Maya. Suitcase? Your suitcase?', 'Salut ! Je suis Maya. Valise ? Ta valise ?', 'b'],
        n3:    ['Walizka jest w pociągu. Pociąg wróci jutro. Nie martw się!', 'The suitcase is on the train. The train will come back tomorrow. Don’t worry!', 'La valise est dans le train. Le train reviendra demain. Ne t’inquiète pas !', 'c'],
        n4:    ['Chodź!', 'Come!', 'Viens !', 'd'],
      },
      opts: {
        a: [G('👋', 'Wave hello', 'Faire coucou', 'n2'), AGAIN('start')],
        b: [G('👍', 'Yes, my suitcase', 'Oui, ma valise', 'n3'), AGAIN('n2')],
        c: [G('👍', 'OK!', 'D’accord !', 'n4'), AGAIN('n3')],
        d: [G('👣', 'Follow Maya', 'Suivre Maya', 'END')],
      },
    },

    maya3: {
      voice: 'maya',
      listenAll: true,
      nodes: {
        start: ['Chcesz jeść? Chodź!', 'Do you want to eat? Come!', 'Tu veux manger ? Viens !', 'a'],
      },
      opts: {
        a: [G('👍', 'Yes, I’m hungry', 'Oui, j’ai faim !', 'END'), AGAIN('start')],
      },
    },

    tom1: {
      voice: 'tom',
      listenAll: true,
      nodes: {
        start: ['Dzień dobry! Jestem Tom.', 'Good morning! I’m Tom.', 'Bonjour ! Je suis Tom.', 'a'],
        n2:    ['Rogalik? Chleb? Weź rogalik.', 'A croissant? Bread? Take a croissant.', 'Un croissant ? Du pain ? Prends un croissant.', 'b'],
        no1:   ['Nie, nie. Rogalik!', 'No, no. The croissant!', 'Non, non. Le croissant !', 'b'],
        n3:    ['Tak! Proszę.', 'Yes! Here you are.', 'Oui ! Tiens.', 'c'],
        n4:    ['Dziękuję? Dziękuję! A teraz: daj mi chleb.', 'Thank you? Thank you! And now: give me the bread.', 'Merci ? Merci ! Et maintenant : donne-moi le pain.', 'd'],
        no2:   ['Nie, nie. Chleb!', 'No, no. The bread!', 'Non, non. Le pain !', 'd'],
        n5:    ['Tak! Dziękuję! Nie masz walizki… Nie masz łóżka?', 'Yes! Thank you! You don’t have your suitcase… You don’t have a bed?', 'Oui ! Merci ! Tu n’as pas ta valise… Tu n’as pas de lit ?', 'e'],
        n6:    ['Chodź! Tu jest łóżko. Dobranoc!', 'Come! Here is a bed. Good night!', 'Viens ! Ici, il y a un lit. Bonne nuit !', 'f'],
      },
      opts: {
        a: [G('👋', 'Wave good morning', 'Saluer de la main', 'n2'), AGAIN('start')],
        b: [
          G('🥐', 'Take the croissant', 'Prendre le croissant', 'n3'),
          G('🍞', 'Take the bread', 'Prendre le pain', 'no1'),
          G('🍰', 'Take the cake', 'Prendre le gâteau', 'no1'),
          AGAIN('n2'),
        ],
        c: [
          { t: 'Dziękuję!', tr: { en: '🙏 Say “Thank you”', fr: '🙏 Dire « Merci »' }, to: 'n4' },
          G('🙏', 'Thank you (gesture)', 'Merci (geste)', 'n4'),
        ],
        d: [
          G('🍞', 'Give the bread', 'Donner le pain', 'n5'),
          G('🥐', 'Give the croissant', 'Donner le croissant', 'no2'),
          G('🍰', 'Give the cake', 'Donner le gâteau', 'no2'),
          AGAIN('n4'),
        ],
        e: [G('👎', 'No bed', 'Non, pas de lit', 'n6'), AGAIN('n5')],
        f: [
          { t: 'Dobranoc!', tr: { en: '🌙 Say “Good night”', fr: '🌙 Dire « Bonne nuit »' }, to: 'END' },
          G('🌙', 'Good night (gesture)', 'Bonne nuit (geste)', 'END'),
        ],
      },
    },

    // --- JOUR 2 : CZERWONA WALIZKA ---
    tom2: {
      voice: 'tom',
      listenAll: true,
      nodes: {
        start: ['Dzień dobry! Kawa? Rogalik?', 'Good morning! Coffee? A croissant?', 'Bonjour ! Un café ? Un croissant ?', 'a'],
        n2:    ['Proszę. Pociąg! Pociąg jest tu. Szybko!', 'Here you are. The train! The train is here. Quick!', 'Tiens. Le train ! Le train est là. Vite !', 'b'],
      },
      opts: {
        a: [G('☕', 'Coffee', 'Un café', 'n2'), G('🥐', 'A croissant', 'Un croissant', 'n2'), AGAIN('start')],
        b: [G('👍', 'OK, quick!', 'D’accord, vite !', 'END'), AGAIN('n2')],
      },
    },

    maya4: {
      voice: 'maya',
      listenAll: true,
      nodes: {
        start: ['Dzień dobry! Chodź, szybko!', 'Good morning! Come, quick!', 'Bonjour ! Viens, vite !', 'a'],
      },
      opts: {
        a: [G('👣', 'Follow Maya to the station', 'Suivre Maya vers la gare', 'END'), AGAIN('start')],
      },
    },

    okafor1: {
      voice: 'okafor',
      listenAll: true,
      nodes: {
        start: ['Walizka? Nie ma. Nie ma walizki.', 'The suitcase? There isn’t one. No suitcase.', 'La valise ? Il n’y en a pas. Pas de valise.', 'a'],
        n2:    ['Bilet?', 'Your ticket?', 'Ton billet ?', 'b'],
        n3:    ['Aha! Walizka jest w ratuszu. Tam!', 'Aha! The suitcase is at the town hall. Over there!', 'Ah ! La valise est au ratusz (la mairie). Là-bas !', 'c'],
      },
      opts: {
        a: [G('😟', 'Oh no…', 'Oh non…', 'n2'), AGAIN('start')],
        b: [G('🎫', 'Show your train ticket', 'Montrer ton billet de train', 'n3'), AGAIN('n2')],
        c: [G('👍', 'OK, to the Ratusz!', 'D’accord, direction le Ratusz !', 'END'), AGAIN('n3')],
      },
    },

    rosa1: {
      voice: 'rosa',
      listenAll: true,
      nodes: {
        start: ['Dzień dobry. Walizka?', 'Good morning. A suitcase?', 'Bonjour. Une valise ?', 'a'],
        n2:    ['Duża? Mała?', 'Big? Small?', 'Grande ? Petite ?', 'b'],
        no1:   ['Mała? Nie ma.', 'Small? There isn’t one.', 'Petite ? Il n’y en a pas.', 'b'],
        n3:    ['Czerwona? Niebieska?', 'Red? Blue?', 'Rouge ? Bleue ?', 'c'],
        no2:   ['Niebieska? Nie ma.', 'Blue? There isn’t one.', 'Bleue ? Il n’y en a pas.', 'c'],
        n4:    ['Duża i czerwona… Dwie! Dwie czerwone walizki.', 'Big and red… Two! Two red suitcases.', 'Grande et rouge… Deux ! Deux valises rouges.', 'd'],
        n5:    ['Bilet, proszę.', 'Your ticket, please.', 'Le billet, s’il te plaît.', 'e'],
        n6:    ['Trzy, jeden, dwa. Która walizka?', 'Three, one, two. Which suitcase?', 'Trois, un, deux. Quelle valise ?', 'f'],
        no3:   ['Nie, nie. Trzy, jeden, dwa!', 'No, no. Three, one, two!', 'Non, non. Trois, un, deux !', 'f'],
        n7:    ['Tak! Proszę. To twoja walizka.', 'Yes! Here you are. This is your suitcase.', 'Oui ! Tiens. C’est ta valise.', 'g'],
      },
      opts: {
        a: [G('👍', 'Yes, my suitcase', 'Oui, ma valise', 'n2'), AGAIN('start')],
        b: [G('🧳', 'The big one', 'La grande', 'n3'), G('💼', 'The small one', 'La petite', 'no1'), AGAIN('n2')],
        c: [G('🟥', 'Red', 'Rouge', 'n4'), G('🟦', 'Blue', 'Bleue', 'no2'), AGAIN('n3')],
        d: [G('😮', 'Two red suitcases?!', 'Deux valises rouges ?!', 'n5'), AGAIN('n4')],
        e: [G('🎫', 'Hand over your ticket', 'Tendre ton billet', 'n6'), AGAIN('n5')],
        f: [
          { t: '🏷️ 2 · 1 · 3', tr: { en: 'Tag 2 · 1 · 3', fr: 'Étiquette 2 · 1 · 3' }, to: 'no3', gesture: true },
          { t: '🏷️ 3 · 1 · 2', tr: { en: 'Tag 3 · 1 · 2', fr: 'Étiquette 3 · 1 · 2' }, to: 'n7', gesture: true },
          AGAIN('n6'),
        ],
        g: [
          { t: 'Dziękuję!', tr: { en: '🙏 Say “Thank you”', fr: '🙏 Dire « Merci »' }, to: 'END' },
          G('🙏', 'Thank you (gesture)', 'Merci (geste)', 'END'),
        ],
      },
    },

    maya6: {
      voice: 'maya',
      listenAll: true,
      nodes: {
        start: ['Kto to jest?', 'Who is that?', 'Qui c’est ?', 'a'],
        n2:    ['Babcia? Babcia jest tu, we Wrocławiu?', 'Your grandmother? Is she here, in Wrocław?', 'Ta grand-mère ? Elle est ici, à Wrocław ?', 'b'],
        n3:    ['Ulica… Jutro! Jutro, chodź!', 'Street… Tomorrow! Tomorrow, come!', 'Rue… Demain ! Demain, viens !', 'c'],
      },
      opts: {
        a: [G('👵', 'My grandmother (Babcia)', 'Ma grand-mère (Babcia)', 'n2'), AGAIN('start')],
        b: [G('🤷', 'I don’t know…', 'Je ne sais pas…', 'n3'), AGAIN('n2')],
        c: [G('👍', 'OK, tomorrow!', 'D’accord, demain !', 'END'), AGAIN('n3')],
      },
    },

    tom3: {
      voice: 'tom',
      listenAll: true,
      nodes: {
        start: ['Pierogi! Smacznego!', 'Pierogi! Enjoy your meal!', 'Des pierogi ! Bon appétit !', 'a'],
      },
      opts: {
        a: [
          { t: 'Smacznego!', tr: { en: '🍽️ Say “Enjoy your meal”', fr: '🍽️ Dire « Bon appétit »' }, to: 'END' },
          G('🍽️', 'Enjoy (gesture)', 'Bon appétit (geste)', 'END'),
        ],
      },
    },

    // --- BOULANGERIE EN PROMENADE LIBRE (toutes les voix baker-*.mp3 enregistrées !) ---
    bakerFree: {
      voice: 'baker',
      listenAll: false,
      nodes: {
        start: ['Dzień dobry! Witam w mojej piekarni. Co podać?', 'Good morning! Welcome to my bakery. What can I get you?', 'Bonjour ! Bienvenue dans ma boulangerie. Que puis-je vous servir ?', 'a'],
        paczek:['Pączek kosztuje trzy złote.', 'A doughnut costs three zlotys.', 'Un beignet coûte trois zlotys.', 'a2'],
        s2:    ['Oczywiście. Dwa rogaliki i bagietka. Coś jeszcze?', 'Of course. Two croissants and a baguette. Anything else?', 'Bien sûr. Deux croissants et une baguette. Autre chose ?', 'b'],
        s3:    ['Dziesięć złotych, proszę.', 'Ten zlotys, please.', 'Dix zlotys, s’il vous plaît.', 'c'],
      },
      opts: {
        a: [
          { t: 'Dwa rogaliki i bagietkę, proszę.', tr: { en: 'Two croissants and a baguette, please.', fr: 'Deux croissants et une baguette, s’il vous plaît.' }, to: 's2' },
          { t: 'Ile kosztuje pączek?', tr: { en: 'How much is a doughnut?', fr: 'Combien coûte un pączek (beignet) ?' }, to: 'paczek' },
        ],
        a2: [
          { t: 'Poproszę dwa rogaliki i bagietkę.', tr: { en: 'Two croissants and a baguette, please.', fr: 'Je prends deux croissants et une baguette.' }, to: 's2' },
        ],
        b: [
          { t: 'Nie, dziękuję.', tr: { en: 'No, thank you.', fr: 'Non, merci.' }, to: 's3' },
        ],
        c: [
          { t: 'Proszę! Dziękuję!', tr: { en: 'Here you are! Thank you!', fr: 'Voilà ! Merci !' }, to: 'END', reply: ['Dziękuję! Dziesięć złotych reszty. Miłego dnia!', 'Thank you! Have a nice day!', 'Merci ! Bonne journée !'] },
        ],
      },
    },
  },
};
