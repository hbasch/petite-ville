/**
 * Premiers dialogues interactifs de Chatterville (anglais débutant + traduction FR).
 * Chaque réplique d'habitant correspond exactement à un fichier audio réel de audio/en/ !
 */
export const DIALOGUES = {
  tom: {
    name: 'Tom',
    role: 'Le boulanger · Chez Tom',
    voice: 'baker',
    start: 's1',
    nodes: {
      s1: {
        en: 'Good morning! Welcome to my bakery. What can I get you?',
        fr: 'Bonjour ! Bienvenue dans ma boulangerie. Qu’est-ce que je peux vous servir ?',
        choices: [
          { en: 'Two croissants and a baguette, please.', fr: 'Deux croissants et une baguette, s’il vous plaît.', to: 's2' },
          { en: 'How much is a doughnut?', fr: 'Combien coûte un beignet ?', to: 'doughnut' },
        ],
      },
      doughnut: {
        en: 'A doughnut is one pound fifty.',
        fr: 'Un beignet coûte une livre cinquante.',
        choices: [
          { en: 'I’ll take two croissants and a baguette, please.', fr: 'Je vais prendre deux croissants et une baguette.', to: 's2' },
        ],
      },
      s2: {
        en: 'Of course. Two croissants and a baguette. Anything else?',
        fr: 'Bien sûr. Deux croissants et une baguette. Autre chose ?',
        choices: [
          { en: 'No, thank you. How much is it?', fr: 'Non merci. C’est combien ?', to: 's3' },
        ],
      },
      s3: {
        en: "It's four pounds fifty, please.",
        fr: 'Ça fait quatre livres cinquante, s’il vous plaît.',
        choices: [
          { en: 'Here you are — five pounds!', fr: 'Voilà — cinq livres !', to: 'end' },
        ],
      },
      end: {
        en: "Thank you! Here's your change: fifty pence. Have a lovely day!",
        fr: 'Merci ! Voici votre monnaie : cinquante pence. Passez une très belle journée !',
        done: true,
        choices: [
          { en: 'Thank you, bye!', fr: 'Merci, au revoir !', to: null },
        ],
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
        en: 'Hi! I\'m Rosa. Welcome! Can you say "Hello"?',
        fr: 'Salut ! Je suis Rosa. Bienvenue ! Tu peux dire « Hello » ?',
        choices: [
          { en: 'Hello, Rosa!', fr: 'Bonjour, Rosa !', to: 's2' },
          { en: 'Hi! Nice to meet you.', fr: 'Salut ! Ravi de te rencontrer.', to: 's2' },
        ],
      },
      s2: {
        en: 'Brilliant! You speak better every day. Do you like Edinburgh?',
        fr: 'Génial ! Tu parles mieux chaque jour. Tu aimes Édimbourg ?',
        choices: [
          { en: 'Yes, I love this square!', fr: 'Oui, j’adore cette place !', to: 's3' },
          { en: 'It’s so cozy here!', fr: 'C’est tellement chaleureux ici !', to: 's3' },
        ],
      },
      s3: {
        en: 'Great to hear! What are you up to today?',
        fr: 'Ravi de l’entendre ! Qu’est-ce que tu fais aujourd’hui ?',
        choices: [
          { en: 'I’m exploring the town and meeting everyone.', fr: 'J’explore la ville et je rencontre tout le monde.', to: 'end' },
        ],
      },
      end: {
        en: 'Great! Then see you tomorrow!',
        fr: 'Super ! Alors à demain !',
        done: true,
        choices: [
          { en: 'See you tomorrow!', fr: 'À demain !', to: null },
        ],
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
        en: 'Good afternoon! How are you today?',
        fr: 'Bonjour ! Comment vas-tu aujourd’hui ?',
        choices: [
          { en: 'I’m very well, thank you! And you?', fr: 'Je vais très bien, merci ! Et toi ?', to: 's2' },
          { en: 'I’m great, enjoying the sun!', fr: 'Super, je profite du soleil !', to: 's2b' },
        ],
      },
      s2: {
        en: "I'm very well, thank you for asking! What are you up to today?",
        fr: 'Je vais très bien, merci de demander ! Qu’est-ce que tu fais aujourd’hui ?',
        choices: [
          { en: 'I’m going to Tom’s bakery.', fr: 'Je vais à la boulangerie de Tom.', to: 's3' },
          { en: 'Just walking around the square.', fr: 'Je me promène juste sur la place.', to: 's3b' },
        ],
      },
      s2b: {
        en: 'Great to hear! What are you up to today?',
        fr: 'Content de l’entendre ! Qu’est-ce que tu fais aujourd’hui ?',
        choices: [
          { en: 'I’m going to Tom’s bakery.', fr: 'Je vais à la boulangerie de Tom.', to: 's3' },
          { en: 'Just walking around the square.', fr: 'Je me promène juste sur la place.', to: 's3b' },
        ],
      },
      s3: {
        en: 'Mmm, say hello to Tom for me! Do you like Edinburgh?',
        fr: 'Mmm, passe le bonjour à Tom de ma part ! Tu aimes Édimbourg ?',
        choices: [
          { en: 'Yes, I love it here!', fr: 'Oui, j’adore cet endroit !', to: 'end' },
        ],
      },
      s3b: {
        en: 'Lovely day for it! Do you like Edinburgh?',
        fr: 'C’est une belle journée pour ça ! Tu aimes Édimbourg ?',
        choices: [
          { en: 'Yes, I love it here!', fr: 'Oui, j’adore cet endroit !', to: 'end' },
        ],
      },
      end: {
        en: "Me too! I'm so glad you're here. See you soon!",
        fr: 'Moi aussi ! Je suis ravi que tu sois là. À bientôt !',
        done: true,
        choices: [
          { en: 'See you soon, Leo!', fr: 'À bientôt, Leo !', to: null },
        ],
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
        en: 'Excuse me, where is the post office?',
        fr: 'Excuse-moi, où est la poste ?',
        choices: [
          { en: 'It’s right over there, with the red postbox!', fr: 'C’est juste là-bas, avec la boîte aux lettres rouge !', to: 's2' },
          { en: 'Next to the café, down the square.', fr: 'À côté du café, en bas de la place.', to: 's2' },
        ],
      },
      s2: {
        en: "Hi! Tell me, what's your favourite place here?",
        fr: 'Salut ! Dis-moi, quel est ton endroit préféré ici ?',
        choices: [
          { en: 'The bakery — it smells amazing!', fr: 'La boulangerie — ça sent trop bon !', to: 's3' },
          { en: 'The square by the fountain.', fr: 'La place près de la fontaine.', to: 's3b' },
        ],
      },
      s3: {
        en: 'Good choice! It smells so good. Do you come here every day?',
        fr: 'Bon choix ! Ça sent tellement bon. Tu viens ici tous les jours ?',
        choices: [
          { en: 'Yes, every morning!', fr: 'Oui, tous les matins !', to: 'end' },
        ],
      },
      s3b: {
        en: 'Me too! I love watching people here. Do you come here every day?',
        fr: 'Moi aussi ! J’adore regarder les passants ici. Tu viens ici tous les jours ?',
        choices: [
          { en: 'Yes, every morning!', fr: 'Oui, tous les matins !', to: 'end' },
        ],
      },
      end: {
        en: 'Great! Then see you tomorrow!',
        fr: 'Super ! Alors à demain !',
        done: true,
        choices: [
          { en: 'Bye, Maya!', fr: 'Salut, Maya !', to: null },
        ],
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
        en: 'Hello! Fresh apples, two for a pound!',
        fr: 'Bonjour ! Pommes fraîches, deux pour une livre !',
        choices: [
          { en: 'Two apples, please! Here is one pound.', fr: 'Deux pommes, s’il vous plaît ! Voici une livre.', to: 's2' },
          { en: 'Hello! Do you live around here?', fr: 'Bonjour ! Vous habitez par ici ?', to: 's2b' },
        ],
      },
      s2: {
        en: 'Enjoy your apples!',
        fr: 'Bon appétit avec vos pommes !',
        done: true,
        choices: [
          { en: 'Thank you very much!', fr: 'Merci beaucoup !', to: null },
        ],
      },
      s2b: {
        en: 'Great to hear! What are you up to today?',
        fr: 'Ravi de l’entendre ! Qu’est-ce que tu fais aujourd’hui ?',
        choices: [
          { en: 'I’m discovering the square and practising English.', fr: 'Je découvre la place et je pratique l’anglais.', to: 'end' },
        ],
      },
      end: {
        en: 'Great! Then see you tomorrow!',
        fr: 'Super ! Alors à demain !',
        done: true,
        choices: [
          { en: 'See you tomorrow, Sam!', fr: 'À demain, Sam !', to: null },
        ],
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
        en: 'Mrrrrow… ♪',
        fr: 'Marmalade cligne doucement des yeux et se frotte contre tes jambes.',
        choices: [
          { en: 'Caresser Marmalade 🐾', fr: 'Il a l’air ravi.', to: 'purr', sfx: 'ronron' },
        ],
      },
      purr: {
        en: 'Prrrrr… ♪',
        fr: 'Il ronronne de bonheur au soleil sur les pavés.',
        done: true,
        choices: [
          { en: 'À tout à l’heure, Marmalade !', fr: 'Continuer la balade', to: null },
        ],
      },
    },
  },
};
