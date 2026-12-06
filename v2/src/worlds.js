/**
 * Configuration générale et dialogues de promenade libre des 2 villes :
 * - 'en' : Édimbourg (Royaume-Uni) — « La maison d'Arthur » (Chapitres 1 & 2 dans story-en.js)
 * - 'pl' : Wrocław (Pologne) — « La valise perdue » (Jours 1 & 2 TPR/ALG dans story-pl.js)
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
    enterBakeryLabel: 'Entrer dans la boulangerie',
    enterCafeLabel: 'Entrer au café',
    bakeryWelcome: 'Bienvenue dans la boulangerie de Tom !',
    cafeWelcome: 'Bienvenue au café Le Petit Matin !',
    wordsTitle: 'Carnet d’anglais',
    mapTitle: 'Plan d’Édimbourg',
    micHint: 'Dis une des réponses en anglais',

    cafeItems: [
      { id: 'tea',    icon: '🍵', target: 'Tea',    fr: 'Thé' },
      { id: 'coffee', icon: '☕', target: 'Coffee', fr: 'Café' },
      { id: 'juice',  icon: '🧃', target: 'Juice',  fr: 'Jus de fruit' },
      { id: 'cake',   icon: '🍰', target: 'Cake',   fr: 'Gâteau' },
    ],
    cafeOrders: [
      { customer: 'Mr Pemberton', line: 'A cup of hot tea, please!',           hint: 'La boisson écossaise par excellence.', want: 'tea',    thanks: 'Splendid! Thank you!' },
      { customer: 'Maya',         line: 'Could I have a warm coffee, please?', hint: 'Pour réviser le matin.',               want: 'coffee', thanks: 'Perfect, thanks!' },
      { customer: 'Leo',          line: 'One glass of orange juice, please.',  hint: 'Une boisson fraîche aux fruits.',      want: 'juice',  thanks: 'Refreshing! Cheers!' },
      { customer: 'Rosa',         line: 'A slice of chocolate cake, please!',  hint: 'Une part de gâteau.',                  want: 'cake',   thanks: 'Delicious, thank you!' },
    ],

    mapSpots: [
      { icon: '🥐', title: 'Boulangerie · Chez Tom',      sub: 'Tom t’attend à l’intérieur', x: -7.1,  z: -8.3,  id: 'tom' },
      { icon: '🏛️', title: 'Mairie & Police · PC Jones',  sub: 'Horloge & poste de police',  x:  1.8,  z: -9.2,  id: 'jones' },
      { icon: '🌷', title: 'Fleuriste · Rosa',            sub: 'Roses jaunes & bouquets',    x:  6.4,  z: -7.0,  id: 'rosa' },
      { icon: '💊', title: 'Pharmacie · Mr Okafor',       sub: 'Croix verte à l’ouest',      x: -10.2, z: -1.6,  id: 'okafor' },
      { icon: '☕', title: 'Café · Pemberton & Maya',     sub: 'Terrasse Le Petit Matin',    x:  10.2, z: -1.6,  id: 'pemberton' },
      { icon: '🧣', title: 'Souvenirs · Fiona',           sub: 'Acheter écharpes & chapeaux',x: -9.0,  z:  5.2,  id: 'fiona' },
      { icon: '📮', title: 'Post Office · Mrs Brodie',    sub: 'Carte postale & boîte rouge',x:  9.0,  z:  5.2,  id: 'brodie' },
      { icon: '☎️', title: 'Cabine rouge & Étal de Sam',  sub: 'Appeler en France · Pommes', x: -6.0,  z:  8.8,  id: 'sam' },
      { icon: '⛲', title: 'Fontaine & Banc de Leo',      sub: 'Au cœur de la place',        x: -3.4,  z:  2.2,  id: 'leo' },
      { icon: '🏠', title: 'Maison d’Arthur (Colline)',   sub: 'Volets bleus & rosiers jaunes', x: -13.6, z: -10.8, id: 'arthur' },
      { icon: '🚆', title: 'Gare · Waverley Halt',        sub: 'Quai d’arrivée au sud',      x:  0.0,  z: 16.8,  id: 'station' },
    ],

    // Dialogues de promenade libre (avec les vrais MP3 enregistrés dans audio/en/index.json !)
    freeDialogues: {
      rosa: {
        name: 'Rosa', role: 'La fleuriste au chignon roux', voice: 'rosa', pitch: 1.15, start: 's1',
        nodes: {
          s1: {
            target: 'Welcome to Edinburgh! Do you like flowers?',
            fr: 'Bienvenue à Édimbourg ! Tu aimes les fleurs ?',
            choices: [
              { target: 'Yes, I love flowers!', fr: 'Oui, j’adore les fleurs !', to: 's2' },
              { target: 'Nice to meet you, Rosa! I’m new here.', fr: 'Enchanté Rosa ! Je viens d’arriver.', to: 's2b' },
            ],
          },
          s2: {
            target: "Me too! Take this rose, it's a gift. See you soon!",
            fr: 'Moi aussi ! Prends cette rose, c’est cadeau. À bientôt !',
            done: true,
            choices: [{ target: 'Thank you so much!', fr: 'Merci beaucoup !', to: null }],
          },
          s2b: {
            target: 'Brilliant! You speak better every day. Do you like Edinburgh?',
            fr: 'Génial ! Tu parles mieux chaque jour. Tu aimes Édimbourg ?',
            choices: [{ target: 'Yes, I love it here!', fr: 'Oui, j’adore cet endroit !', to: 's3' }],
          },
          s3: {
            target: "Me too! I'm so glad you're here. See you soon!",
            fr: 'Moi aussi ! Je suis ravie que tu sois là. À bientôt !',
            done: true,
            choices: [{ target: 'See you soon!', fr: 'À bientôt !', to: null }],
          },
        },
      },
      leo: {
        name: 'Leo', role: 'Le grand-père à la casquette', voice: 'leo', pitch: 0.78, start: 's1',
        nodes: {
          s1: {
            target: 'Good afternoon! How are you today?',
            fr: 'Bonjour ! Comment vas-tu aujourd’hui ?',
            choices: [
              { target: "I'm fine, thanks. And you?", fr: 'Je vais bien, merci. Et vous ?', to: 's2' },
              { target: 'Yes, but a bit cold.', fr: 'Ça va, mais il fait un peu frais.', to: 'cold' },
            ],
          },
          cold: {
            target: 'Ha ha, put on a scarf, like me! Have a nice walk!',
            fr: 'Ha ha, mets une écharpe, comme moi ! Bonne promenade !',
            done: true,
            choices: [{ target: 'Bye!', fr: 'Au revoir !', to: null }],
          },
          s2: {
            target: 'Very well, thank you. Lovely weather, isn\'t it?',
            fr: 'Très bien, merci. Quel beau temps, n’est-ce pas ?',
            choices: [{ target: "Yes, it's beautiful today!", fr: 'Oui, il fait magnifique aujourd’hui !', to: 's3' }],
          },
          s3: {
            target: 'It is. I come here every day to feed the pigeons. Have a nice walk!',
            fr: 'C’est vrai. Je viens tous les jours nourrir les pigeons. Bonne balade !',
            done: true,
            choices: [{ target: 'Thanks, you too! Goodbye!', fr: 'Merci, vous aussi ! Au revoir !', to: null }],
          },
        },
      },
      maya: {
        name: 'Maya', role: 'L’étudiante au sweat vert', voice: 'maya', pitch: 1.15, start: 's1',
        nodes: {
          s1: {
            target: "Hi! Tell me, what's your favourite place here?",
            fr: 'Salut ! Dis-moi, quel est ton endroit préféré ici ?',
            choices: [
              { target: 'The bakery.', fr: 'La boulangerie.', to: 's2' },
              { target: 'The fountain.', fr: 'La fontaine.', to: 's2b' },
            ],
          },
          s2: {
            target: 'Good choice! It smells so good. Do you come here every day?',
            fr: 'Bon choix ! Ça sent tellement bon. Tu viens ici tous les jours ?',
            choices: [{ target: 'Yes, every day.', fr: 'Oui, tous les jours.', to: 'end' }],
          },
          s2b: {
            target: 'Me too! I love watching people here. Do you come here every day?',
            fr: 'Moi aussi ! J’adore observer les passants ici. Tu viens tous les jours ?',
            choices: [{ target: 'Yes, every day.', fr: 'Oui, tous les jours.', to: 'end' }],
          },
          end: {
            target: 'Great! Then see you tomorrow!',
            fr: 'Super ! Alors à demain !',
            done: true,
            choices: [{ target: 'Bye!', fr: 'Salut !', to: null }],
          },
        },
      },
      sam: {
        name: 'Sam', role: 'Le marchand de pommes', voice: 'sam', pitch: 0.95, start: 's1',
        nodes: {
          s1: {
            target: 'Hello! Fresh apples, two for a pound!',
            fr: 'Bonjour ! Pommes fraîches, deux pour une livre !',
            choices: [
              { target: 'Can I have four apples, please?', fr: 'Je peux avoir quatre pommes, s’il vous plaît ?', to: 's2' },
              { target: 'How much are the apples?', fr: 'Combien coûtent les pommes ?', to: 'price' },
            ],
          },
          price: {
            target: 'Two for a pound! How many would you like?',
            fr: 'Deux pour une livre ! Tu en veux combien ?',
            choices: [{ target: 'Can I have four apples, please?', fr: 'Quatre pommes, s’il vous plaît !', to: 's2' }],
          },
          s2: {
            target: "Here you are. That's two pounds.",
            fr: 'Voilà ! Ça fait deux livres.',
            choices: [{ target: 'Here you are. Thank you!', fr: 'Voilà. Merci !', to: 'end' }],
          },
          end: {
            target: 'Enjoy your apples!',
            fr: 'Régale-toi bien avec tes pommes !',
            done: true,
            choices: [{ target: 'Bye!', fr: 'Au revoir !', to: null }],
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
    enterBakeryLabel: 'Wejdź · Piekarnia (Boulangerie)',
    enterCafeLabel: 'Wejdź · Kawiarnia (Café)',
    bakeryWelcome: 'Witaj w piekarni Tomka ! (Chez Tom)',
    cafeWelcome: 'Witaj w kawiarni na Rynku !',
    wordsTitle: 'Carnet de polonais',
    mapTitle: 'Plan de Wrocław',
    micHint: 'Dis ce mot en polonais (ex: Dziękuję!)',

    cafeItems: [
      { id: 'tea',    icon: '🍵', target: 'Herbata', fr: 'Thé' },
      { id: 'coffee', icon: '☕', target: 'Kawa',    fr: 'Café' },
      { id: 'juice',  icon: '🧃', target: 'Sok',     fr: 'Jus de fruit' },
      { id: 'cake',   icon: '🍰', target: 'Ciasto',  fr: 'Gâteau' },
    ],
    cafeOrders: [
      { customer: 'Maya',   line: 'Poproszę gorącą herbatę!',         hint: '« herbata » = un thé chaud.',     want: 'tea',    thanks: 'Dziękuję bardzo!' },
      { customer: 'Leo',    line: 'Dzień dobry! Jedną kawę, proszę.', hint: '« kawa » = un café.',             want: 'coffee', thanks: 'Pyszna kawa!' },
      { customer: 'Rosa',   line: 'Cześć! Sok pomarańczowy, proszę.', hint: '« sok » = un jus de fruit.',      want: 'juice',  thanks: 'Super, dziękuję!' },
      { customer: 'Szymon', line: 'Poproszę kawałek ciasta!',         hint: '« ciasto » = une part de gâteau.',want: 'cake',   thanks: 'Smaczne! Dziękuję!' },
    ],

    mapSpots: [
      { icon: '🚆', title: 'Dworzec Główny (Gare)',       sub: 'Quai du train au sud',        x:  0.0,  z: 16.8,  id: 'station' },
      { icon: '🥐', title: 'Piekarnia · Tom',             sub: 'Tom est à l’intérieur !',     x: -7.1,  z: -8.3,  id: 'tom' },
      { icon: '🏛️', title: 'Ratusz (Hôtel de Ville)',     sub: 'Horloge astronomique & Objets trouvés', x: 0.0, z: -9.8, id: 'ratusz' },
      { icon: '🥟', title: 'Bar Mleczny « Miś »',         sub: 'Cantine aux pierogi',         x: -10.4, z: -1.8,  id: 'milkbar' },
      { icon: '🌷', title: 'Kwiaciarnia · Rosa',          sub: 'Fleurs sur le Rynek',         x:  6.4,  z: -7.0,  id: 'rosa' },
      { icon: '☕', title: 'Kawiarnia · Maya',            sub: 'Café jaune du Rynek',         x:  10.4, z: -1.6,  id: 'maya' },
      { icon: '🧣', title: 'Sklep z pamiątkami · Kasia',  sub: 'Souvenirs & accessoires 3D',  x: -9.0,  z:  5.2,  id: 'fiona' },
      { icon: '📮', title: 'Poczta Polska · Pani Zofia',  sub: 'Boîte jaune & cartes',        x:  9.0,  z:  5.2,  id: 'brodie' },
      { icon: '⛲', title: 'Fontanna & Krasnale',         sub: '6 lutins en bronze à trouver',x: -3.4,  z:  2.2,  id: 'leo' },
    ],

    // Promenade libre à Wrocław : volontairement SANS voix (décision HISTOIRES-RESUME.md)
    freeDialogues: {
      leo: {
        name: 'Leo', role: 'Sąsiad · Przy fontannie', voice: null, start: 's1',
        nodes: {
          s1: {
            target: 'Dzień dobry! Piękny jest nasz Rynek, prawda?',
            fr: 'Bonjour ! Notre Rynek est magnifique, n’est-ce pas ?',
            choices: [{ target: 'Tak! Dzień dobry!', fr: 'Oui ! Bonjour !', to: 's2' }],
          },
          s2: {
            target: 'Szukaj małych krasnali z brązu — jest ich sześć na placu!',
            fr: 'Cherche les petits lutins en bronze (krasnale) — il y en a six sur la place !',
            done: true,
            choices: [{ target: 'Dziękuję!', fr: 'Merci !', to: null }],
          },
        },
      },
      rosa: {
        name: 'Rosa', role: 'Kwiaciarka · Kwiaciarnia', voice: null, start: 's1',
        nodes: {
          s1: {
            target: 'Dzień dobry! Lubisz kwiaty?',
            fr: 'Bonjour ! Tu aimes les fleurs ?',
            choices: [{ target: 'Tak, dziękuję!', fr: 'Oui, merci !', to: 's2' }],
          },
          s2: {
            target: 'Proszę, to żółta róża dla ciebie. Miłego dnia!',
            fr: 'Tiens, voici une rose jaune pour toi. Bonne journée !',
            done: true,
            choices: [{ target: 'Do widzenia!', fr: 'Au revoir !', to: null }],
          },
        },
      },
      sam: {
        name: 'Szymon', role: 'Sprzedawca jabłek · Rynek', voice: null, start: 's1',
        nodes: {
          s1: {
            target: 'Dzień dobry! Świeże polskie jabłka!',
            fr: 'Bonjour ! Pommes polonaises bien fraîches !',
            choices: [{ target: 'Poproszę jedno jabłko!', fr: 'Une pomme, s’il vous plaît !', to: 's2' }],
          },
          s2: {
            target: 'Proszę bardzo! Smacznego!',
            fr: 'Voilà pour toi ! Bon appétit !',
            done: true,
            choices: [{ target: 'Dziękuję!', fr: 'Merci !', to: null }],
          },
        },
      },
      brodie: {
        name: 'Pani Zofia', role: 'Poczta Polska', voice: null, start: 's1',
        nodes: {
          s1: {
            target: 'Dzień dobry! Zrób zdjęcie (📷), żeby zachować pamiątkę z Wrocławia!',
            fr: 'Bonjour ! Prends une photo (bouton 📷 en haut) pour garder un souvenir de Wrocław !',
            done: true,
            choices: [{ target: 'Dziękuję!', fr: 'Merci !', to: null }],
          },
        },
      },
    },
  },
};
