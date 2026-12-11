/* Chatterville — chapitre 1 « Sans rien » : textes de l'histoire.
   Lignes : [anglais débutant, { fr }, clé des réponses, anglais confirmé (facultatif)].
   Réponses : t (débutant), tc (confirmé, facultatif), tr / trc (français), to, reply [débutant, { fr }, confirmé], tip, need, flag, pl (test : 1 = bonne réponse).
   {n} = ton prénom, {sp} = ton prénom épelé, {sw} = mal épelé. Aucune phrase en anglais n'est écrite dans le code du jeu. */
var PV = window.PV = window.PV || {};
PV.STORY1 = {
  title: 'Chapitre 1 · Sans rien',
  money: 'Argent',
  /* (29/11) un habitant déjà vu dans l'histoire ne relance pas une discussion : une seule réplique */
  after: {
    okafor: ['Hello again! I hope you find your suitcase.', 'Re-bonjour ! J’espère que tu retrouveras ta valise.'],
    jones: ['Your number is two, four, seven. Good luck!', 'Ton numéro est le 247. Bonne chance !'],
    maya: ['Go and talk to Mr Pemberton, in front of the café!', 'Va parler à Mr Pemberton, devant le café !'],
    /* (01/12) Mr Pemberton reste devant le café après le chapitre 1 (il disparaissait d'un coup) : une réplique selon le moment */
    pemberton: ['I am so sorry about your suitcase. I talk too much…', 'Je suis vraiment désolé pour ta valise. Je parle trop…'],
    pem2: ['Good luck with the spare key!', 'Bonne chance pour le double des clés !'],
    pemDone: ['Your grandfather Arthur would be proud of you.', 'Ton grand-père Arthur serait fier de toi.'],
  },
  /* la photo de Maya (montrée quand elle te la tend) */
  photo: 'La photo de Maya : Mr Pemberton au café, en train de parler à un homme en ciré jaune.',
  start: {
    title: 'Chatterville',
    text: "Ton grand-père Arthur, un Écossais, t'a laissé sa maison à Édimbourg. Tu ne l'as presque pas connu, et tu ne parles pas sa langue. Dans le train, tu as écouté la cassette qu'il t'a laissée, sur son vieux baladeur : tu n'as rien compris. Aujourd'hui, tu arrives.",
    deb: 'Je débute en anglais', test: 'Je parle déjà un peu (petit test)', free: 'Jouer sans histoire (pratique libre)'
  },
  cap: {
    arrive: "Édimbourg, enfin. La maison de ton grand-père Arthur est quelque part là-haut, sur la colline. Tu as ta valise rouge, avec les clés, tes papiers, ton téléphone…",
    stolen: "Ma valise ! Les clés de la maison, mes papiers, mon téléphone… Tout était dedans. Et sans téléphone, pas de traducteur.",
    someone: "Quelqu'un arrive en courant de la boulangerie…",
    mum: "« Allô ? Mon cœur ! On t'a volé ta valise ?! … Bon. Je t'envoie un colis avec des vêtements et un peu d'argent. Il mettra quelques jours. Et envoie-moi une carte postale avec une photo de la ville, je veux voir où tu es ! Mais dis-moi… qui savait que tu arrivais aujourd'hui ? Courage, tu vas y arriver. »",
    lied: "Il ment… Tu as une preuve dans ton carnet.",
    end: "Le ciré jaune ! Il file vers la sortie de la ville… Cette fois, je sais qui chercher.",
    /* (01/12) la fin du chapitre 1 allait trop vite : on remet les morceaux dans l'ordre, et on laisse une question ouverte */
    recap: "Tu reprends ton souffle et tu remets les morceaux dans l'ordre. Hier, au café, Mr Pemberton a raconté à tout le monde que le petit-enfant d'Arthur arrivait aujourd'hui, avec les clés de la maison. Le jeune homme en ciré jaune a tout entendu. Ce matin, il t'attendait sur la place, et il a pris ta valise.",
    recap2: "Un voleur ordinaire aurait pris ton téléphone et filé. Lui savait exactement quoi chercher : les clés de la maison de ton grand-père. Pourquoi ? Et pour qui ?",
    /* la cassette d'Arthur (décidé le 28/11) : rien compris dans le train (le bus est devenu un train le 30/11), quelques mots à la fin du chapitre 1, un peu plus à chaque chapitre, tout à la fin du jeu */
    cassette: "Le soir, dans ta petite chambre au-dessus de la boulangerie, tu réécoutes la cassette de ton grand-père Arthur. Cette fois, des mots ressortent : « house »… « bakery »… « thank you ». C'est un début.",
    noMoney: "Tu n'as pas d'argent. Il faut d'abord travailler chez Tom."
  },
  obj: {
    fountain: 'Avance jusqu\u2019à la fontaine, au milieu de la place.',
    work: "Va travailler à la boulangerie de Tom : approche-toi et touche l'étiquette orange « bakery ».",
    errands: 'Déclare le vol au policier, devant la mairie · Achète une brosse à dents à la pharmacie',
    police: 'Déclare le vol au policier, devant la mairie.',
    brush: 'Achète une brosse à dents à la pharmacie.',
    phone: 'Appelle ta mère depuis la cabine rouge : touche la grande affiche orange « Téléphone ici ».',
    clue: 'Qui savait que tu arrivais aujourd’hui ? Va voir Maya, l’étudiante au sweat vert qui photographie la place (le policier te l’a conseillé).',
    lie: 'Parle à Mr Pemberton, le notaire, devant le café.',
    done: 'Chapitre 1 terminé. Explore la ville en attendant la suite !'
  },
  endCard: { title: 'Chapitre 1 terminé !', text: "Tu n'as plus de valise, mais tu as un toit, un travail, et un ami : Tom, le meilleur ami de ton grand-père. Et des questions : pourquoi le voleur voulait-il les clés de la maison ? Qui posait des questions sur elle avant ton arrivée ? Le chapitre 2 t'attend : « Le double des clés ».", ok: 'Chapitre 2 ›', later: 'Plus tard' },
  /* ---------- chapitre 2 « Le double des clés » (29/11, remplace « Les garants », trop abstrait pour des débutants) ----------
     Pemberton n'a pas d'autre clé, mais Arthur avait confié un double à un ami. Chaîne simple : Tom (le prix d'un croissant)
     t'envoie chez Rosa (les roses jaunes d'Arthur), qui t'envoie chez Leo (ses lunettes, « under the bench »), qui a la clé.
     Puis la maison, Marmalade, la cassette, et une lettre de Mr Crane. */
  c2: {
    card: { title: 'Chapitre 2 · Le double des clés', text: "Un nouveau jour commence. Tom compte sur toi à la boulangerie. Et Mr Pemberton n'a pas d'autre clé… mais ton grand-père Arthur avait confié un double à un ami. Lequel ?", ok: 'Commencer' },
    obj: {
      /* (01/12) chapitre renouvelé : la matinée chez Tom avec de nouveaux clients, le chien perdu de Mrs MacLeod, puis les clés */
      morning: 'Aide Tom à la boulangerie ce matin : approche-toi et touche l’étiquette orange « bakery ».',
      posters: 'Colle les affiches « Lost dog » de Mrs MacLeod : touche l’affiche orange ({n}/3).',
      intro: 'Mr Pemberton a des nouvelles de tes clés : va le voir devant le café (le notaire à la casquette grise).',
      tom: 'Qui a le double des clés ? Demande à Tom, le boulanger moustachu à la toque, dans la boulangerie.',
      rosa: 'Tom t’envoie chez Rosa, la fleuriste au chignon roux, devant sa boutique de fleurs.',
      leo: 'Rosa a vu ton grand-père donner la clé à Leo, le grand-père à la casquette assis sur le banc.',
    },
    cap: {
      night: "La nuit tombe sur Édimbourg. Dans la petite chambre au-dessus de la boulangerie, tu t'endors en pensant à la maison de ton grand-père, là-haut sur la colline…",
      morning: "Le lendemain matin. Ça sent le pain chaud : Tom a déjà ouvert la boulangerie.",
      poster: "Tu colles l'affiche : « LOST DOG · Biscuit · petit, blanc, collier rouge ». ({n}/3)",
      postersDone: "Les trois affiches sont collées. Pourvu que quelqu'un ait vu Biscuit… Mrs MacLeod a l'air si seule sans lui.",
      teaser: "À suivre… Mr Crane a un papier signé par Arthur, daté du vendredi 14 mars. Mais ce jour-là, où était ton grand-père ? Et Biscuit, le petit chien blanc de Mrs MacLeod, reste introuvable.",
      inside: "Tu montes la colline jusqu'à la maison de ton grand-père Arthur : volets bleus, rosier jaune. La clé tourne. Ça sent la poussière et le thé. Un gros chat roux descend l'escalier et se frotte à tes jambes : Marmalade, le chat de ton grand-père.",
      cassette: "Le soir, tu réécoutes la cassette de ton grand-père Arthur. Des mots ressortent : « my dear »… « the garden »… « yellow roses ». Ton grand-père parle d'un jardin.",
      crane: "Sous la porte, une enveloppe épaisse : « Mr Crane, promoteur. Arthur m'a vendu cette maison. » (Arthur, ton grand-père.) Un papier signé, avec une date…",
    },
    endCard: { title: 'Chapitre 2 terminé !', text: "Tu as une clé, une maison et un chat. Mais Mr Crane affirme que ton grand-père lui a vendu la maison, et Biscuit n'est toujours pas rentré. Prochain chapitre : « La fête d'Arthur ».", ok: 'Continuer' },
  },
  /* ---------- à côté de l'histoire (29/11) : gagner et dépenser de l'argent, la carte postale pour maman ----------
     Toujours un besoin réel de voyageur : demander un prix, payer, envoyer du courrier, épeler son nom. */
  side: {
    coin: ['One pound!', 'Une livre !'],
    /* (29/11) les commerçantes devant leur porte (en attendant les intérieurs) */
    /* (01/12) Mrs Brodie explique à quoi sert la poste (le brief) */
    brodie: ['Hello, love! Here, you can send your photos as postcards. Take a new photo, and you can write a new postcard!', 'Bonjour ! Ici, tu peux envoyer tes photos en carte postale. Prends une nouvelle photo, et tu pourras écrire une nouvelle carte !'],
    brodiePoster: ['A lost dog? Oh, poor Mrs MacLeod! Put it right here, love.', 'Un chien perdu ? Oh, pauvre Mrs MacLeod ! Colle-la juste ici, mon petit.'],
    fiona: ['Hiya! Scarves, caps, cat food… Come and have a look!', 'Bonjour ! Écharpes, casquettes, pâtée pour chat… Venez voir !'],
    wage: ["Good job! Here's two pounds.", 'Bon travail ! Voici deux livres.'],
    noMoney: "Tu n'as pas assez d'argent (il te faut £{p}, tu as £{c}). Ramasse les pièces qui brillent par terre, ou sers des clients à la boulangerie de Tom : deux livres par client.",
    /* acheter un accessoire : {it} = scarf, {en} = a tartan scarf, {the} = the tartan scarf, {w} = four pounds, {W} = Four pounds,
       {fr} = une écharpe écossaise, {ce} = Cette écharpe écossaise, {n} = 4, {s} = s (pluriel) */
    buy: { nodes: {
      start: ['Hello! Can I help you?', { fr: 'Bonjour ! Je peux vous aider ?' }, 'a', 'Hiya! Are you looking for anything in particular?', { fr: 'Bonjour ! Vous cherchez quelque chose en particulier ?' }],
      p2: ["This {it}? It's {w}.", { fr: '{ce} ? {n} livre{s}.' }, 'b'],
      p3: ['Lovely! {W}, please.', { fr: "Très bien ! {n} livre{s}, s'il vous plaît." }, 'c'],
      end: ['Thank you! {thx}', { fr: 'Merci ! {thxFr}' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'How much is {en}?', tc: 'How much is {the}, please?', tr: { fr: 'Combien coûte {fr} ?' }, to: 'p2' }],
        b: [{ t: "I'll take it!", tc: "Great, I'll take it.", tr: { fr: 'Je le prends !' }, trc: { fr: 'Super, je le prends.' }, to: 'p3' },
            { t: "It's too expensive.", tc: "Hmm, it's a bit too expensive.", tr: { fr: 'C’est trop cher.' }, trc: { fr: 'Hum, c’est un peu trop cher.' }, to: 'END', reply: ['No problem! Maybe next time.', { fr: 'Pas de souci ! Une autre fois peut-être.' }] }],
        c: [{ t: 'Here you are.', tc: 'Here you go.', tr: { fr: 'Voilà.' }, to: 'END', flag: 'buy', reply: ['Thank you! {thx}', { fr: 'Merci ! {thxFr}' }] }]
      } },
    thanks: { wear: ['It looks lovely on you!', 'Ça vous va très bien !'], food: ['Your cat will love it!', 'Votre chat va adorer !'] },
    numbers: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], pound: ['pound', 'pounds'],
    wearLine: ['I love it!', 'J’adore !'], offLine: ['Not today.', 'Pas aujourd’hui.'],
    shop: { title: 'Boutique de souvenirs', sub: 'Tu as £{c}. Touche un objet pour le demander en anglais. Un objet déjà à toi : touche-le pour le porter ou l’enlever.', close: 'Fermer', mine: 'porté', off: 'à toi', got: 'ajouté à tes affaires · tu le portes', gotFood: 'ajoutée à tes affaires · tu en as {n}', have: 'tu en as {n}', on: 'Tu le portes.', removed: 'Tu l’as enlevé.' },
    /* look : ce que le personnage du joueur porte (mêmes réglages que les habitants) ; slot : un seul objet par place */
    items: [
      { id: 'scarf', e: '🧣', en: 'a tartan scarf', it: 'scarf', fr: 'une écharpe écossaise', price: 4, slot: 'neck', look: { scarf: '#b8322f' } },
      { id: 'flatcap', e: '🧢', en: 'a flat cap', it: 'cap', fr: 'une casquette plate', price: 5, slot: 'head', look: { style: 'flatcap', hat: '#5a4a3a' } },
      { id: 'cap', e: '🧢', en: 'a blue cap', it: 'cap', fr: 'une casquette bleue', price: 3, slot: 'head', look: { style: 'cap', hat: '#2f5f9a' } },
      { id: 'beret', e: '👒', en: 'a red beret', it: 'beret', fr: 'un béret rouge', price: 4, slot: 'head', look: { style: 'beret', hat: '#c8322f' } },
      { id: 'tote', e: '👜', en: 'a tote bag', it: 'bag', fr: 'un tote bag', price: 2, slot: 'hand', look: { tote: '#e98aa0' } },
      { id: 'backpack', e: '🎒', en: 'a green backpack', it: 'backpack', fr: 'un sac à dos vert', price: 6, slot: 'back', look: { backpack: '#2f8f5f' } },
      /* (29/11) la pâtée du chat adopté : on en rachète, une boîte par repas */
      { id: 'catfood', e: '🥫', en: 'a tin of cat food', it: 'tin', fr: 'une boîte de pâtée pour chat', price: 1, food: true }
    ],
    /* (29/11) adopter un des chats de la place : on choisit son nom, il te suit, on le nourrit chaque jour */
    cat: { title: 'Adopter ce chat ?', text: 'Il te suivra partout dans la ville. Il lui faudra une boîte de pâtée par jour (la boutique de souvenirs en vend). Choisis son nom :', names: ['Nessie', 'Haggis', 'Shortbread', 'Tartan'], later: 'Pas maintenant',
      hello: ['Hello, {n}! You live with me now!', 'Salut, {n} ! Tu vis avec moi maintenant !'], petMine: ['Good {n}!', 'Gentil {n} !'], feedMine: ['Here you are, {n}! Yummy!', 'Tiens, {n} ! Miam !'],
      noFood: '« Meow! » {n} a faim, mais tu n’as plus de pâtée : la boutique de souvenirs en vend (£1 la boîte).', got: 'Adopté ! Il te suit partout' },
    /* la carte postale : la photo prise avec l'appareil, achetée et timbrée à la poste, écrite en anglais, postée dans la boîte rouge */
    card: {
      remind: "Tu repenses à ce que maman t'a dit au téléphone : « Envoie-moi une carte postale avec une photo de la ville ! » Tu as un appareil photo 📷 en haut de l'écran.",
      steps: { photo: '✉️ Carte pour maman : prends une photo de la ville (bouton 📷)', post: '✉️ Carte pour maman : va à la poste, à côté de la fleuriste', write: '✉️ Carte pour maman : écris-la (touche ici)', box: '✉️ Carte pour maman : mets-la dans la boîte aux lettres rouge', mail: '✉️ Du courrier t’attend à la poste !' },
      kept: '📷 Photo gardée pour la carte de maman !',
      again: '✉️ Nouvelle photo : tu peux l’envoyer en carte postale (à la poste)',
      postedAgain: "Ta carte glisse dans la fente de la boîte rouge. Direction la France : maman va l'ajouter sur son frigo !",
      /* (01/12) après l'appel : la marche à suivre, en clair (l'utilisateur n'avait pas vu l'écran où l'on choisit les phrases) */
      how: '✉️ La carte pour maman, en 3 étapes : 1. prends une photo de la ville (bouton 📷 Photo, en haut de l’écran) ; 2. va à la poste, à côté de la fleuriste : Mrs Brodie te vend la carte ; 3. choisis les phrases de ta carte, en anglais, puis poste-la dans la boîte rouge.',
      noPhotoLine: ['A photo first, love! Take one with your camera.', 'D’abord une photo, mon petit ! Prends-en une avec ton appareil.'],
      noPhoto: "Il te faut d'abord une photo de la ville : touche l'appareil 📷 en haut de l'écran, cadre, et appuie sur le déclencheur.",
      writeTitle: 'Écris ta carte (en anglais !)', writeSub: 'Choisis une phrase par ligne. Touche une phrase pour l’entendre.', writeOk: 'C’est écrit !',
      dear: 'Dear Mum,', love: 'Love,',
      rows: [
        [['I’m fine.', 'Je vais bien.'], ['I miss you.', 'Tu me manques.'], ['I’m a bit tired.', 'Je suis un peu fatigué(e).']],
        [['Edinburgh is beautiful.', 'Édimbourg est magnifique.'], ['It’s very windy here!', 'Il y a beaucoup de vent ici !'], ['It rains a lot.', 'Il pleut beaucoup.']],
        [['I work at a bakery.', 'Je travaille dans une boulangerie.'], ['I have a new friend, Tom.', 'J’ai un nouvel ami, Tom.'], ['I found Grandad’s house!', 'J’ai trouvé la maison de mon grand-père !', 'key']]
      ],
      address: ['Mum', '12 rue des Lilas', '69001 Lyon', 'FRANCE'],
      posted: "Ta carte glisse dans la fente de la boîte rouge. Direction la France ! Elle arrivera dans trois jours… Dans le jeu : reviens demain à la poste.",
      postedLine: ['Bye bye, little card!', 'Au revoir, petite carte !'],
      reply: "Une carte de maman ! « Mon cœur, ta photo est magnifique, je l'ai mise sur le frigo. Ton anglais est déjà très bien ! Voici un petit billet pour t'offrir quelque chose de joli. Bisous, Maman. » Il y a un billet de cinq livres dans l'enveloppe.",
    },
  },
  skip: 'Passer le test',
  level: { title: 'Ton niveau estimé : {c}', A0: 'Grand débutant : l’histoire commence en version débutant, avec l’aide en français.', A1: 'Tu connais les bases : l’histoire commence en version débutant.', A2: 'Tu te débrouilles : l’histoire passe en version confirmée.', B1: 'Tu parles déjà bien : version confirmée (B1 ou plus). Tu pourras couper l’aide en français.', note: 'Pour changer de version, recommence l’histoire depuis l’aide « ? ».' },
  who: { leo: 'Leo · le grand-père à la casquette, sur le banc', rosa: 'Rosa · la fleuriste au chignon roux', thief: 'Un jeune homme en ciré jaune', tom: 'Tom · le boulanger moustachu', jack: 'Jack · un petit garçon', patel: 'Mrs Patel · une cliente', okafor: 'Mr Okafor · le pharmacien en blouse blanche', jones: 'PC Jones · le policier en bleu marine', operator: "L'opératrice", shop: 'Fiona · la vendeuse de souvenirs en robe rouge', clerk: 'Mrs Brodie · la postière au gilet rouge', fiona: 'Fiona · la vendeuse de souvenirs en robe rouge', brodie: 'Mrs Brodie · la postière au gilet rouge', maya: 'Maya · l’étudiante au sweat vert', pemberton: 'Mr Pemberton · le notaire à la casquette grise', fraser: 'Mr Fraser · un ouvrier en gilet orange', macleod: 'Mrs MacLeod · la dame au manteau vert', ewan: 'Ewan · un lycéen en sweat violet' },
  pitch: { leo: .78, rosa: 1.15, thief: 1.0, tom: .9, jack: 1.35, patel: 1.1, okafor: .85, jones: .8, operator: 1.15, shop: 1.12, clerk: 1.0, fiona: 1.12, brodie: 1.0, maya: 1.15, pemberton: .82, fraser: .85, macleod: 1.05, ewan: 1.1 },
  /* allure des clients de la boulangerie */
  looks: {
    jack: { skin: '#eec2a2', hair: '#c2752e', style: 'short', shirt: '#4b8fd8', pants: '#2f3a5a', shoes: '#f4efe6', glb: { id: 'thief', vari: { from: [40, 70], hue: 212, clothS: .55 } }, scale: .78 },
    patel: { skin: '#c38866', hair: '#d8d8d8', style: 'bun', outfit: 'cardigan', shirt: '#c94f7c', pants: '#5a4a3a', shoes: '#3a2a22', glb: { id: 'brodie', vari: [{ from: [-1, -1], red: true, keepV: true, redS: .55, hue: 328, sat: .9, light: 1.05 }, { from: [-1, -1], hue: 0, skin: .62 }] } },
    /* (11/12) glb : modèle Meshy d'un habitant, recoloré (scene.js cust) ; (01/12) les clients du chapitre 2 (en code en attendant leurs modèles Meshy : prompts dans outils/meshy/PROMPTS-PERSONNAGES.md) */
    fraser: { skin: '#e8b892', hair: '#6a4a2a', style: 'short', mustache: true, shirt: '#ff8a1e', pants: '#4a5468', shoes: '#5a4030', glb: { id: 'sam', vari: { from: [-1, -1], red: true, keepV: true, redS: .66, hue: 26, sat: 1, light: 1.15 } }, scale: 1.05 },
    macleod: { skin: '#f0c8a8', hair: '#ece8e4', style: 'bun', outfit: 'cardigan', shirt: '#3f6b5a', pants: '#5a3a4a', shoes: '#2a2222', glb: { id: 'brodie', vari: { from: [-1, -1], red: true, keepV: true, redS: .55, hue: 150, sat: .55, light: .85 } } },
    ewan: { skin: '#8a5a3a', hair: '#1a1a1a', style: 'short', shirt: '#7a4fc9', pants: '#2f3a5a', shoes: '#f4efe6', glb: { id: 'thief', vari: { from: [40, 70], hue: 268, clothS: .5, skin: .5 } }, scale: .9 }
  },
  restart: { title: 'Recommencer ?', story: "L'histoire repart du prologue. Tes mots appris restent.", all: 'Tout est effacé : progression, mots, réglages. Tu repars comme un nouveau joueur.', yes: 'Recommencer', no: 'Annuler' },
  dlg: {
    /* à côté de l'histoire (29/11) : la poste */
    postCard: { nodes: {
      start: ['Hello! What can I do for you?', { fr: 'Bonjour ! Que puis-je faire pour vous ?' }, 'a', "Morning! What can I do for you, love?", { fr: 'Bonjour ! Que puis-je faire pour vous ?' }],
      p2: ['Of course! Where is it going?', { fr: 'Bien sûr ! Elle part où ?' }, 'b', "Lovely photo! And where's it off to?", { fr: 'Jolie photo ! Et elle part où ?' }],
      p3: ["A postcard and a stamp to France: that's two pounds, please.", { fr: 'Une carte postale et un timbre pour la France : ça fait deux livres, s’il vous plaît.' }, 'c'],
      p4: ['Thank you! Write your card, then put it in the red postbox outside.', { fr: 'Merci ! Écrivez votre carte, puis mettez-la dans la boîte aux lettres rouge, dehors.' }, 'd'],
      end: ['Bye!', { fr: 'Au revoir !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: "I'd like to send this photo as a postcard.", tc: 'Could I send this photo as a postcard, please?', tr: { fr: 'Je voudrais envoyer cette photo en carte postale.' }, trc: { fr: 'Je pourrais envoyer cette photo en carte postale, s’il vous plaît ?' }, to: 'p2' }],
        b: [{ t: 'To France.', tc: "It's going to France.", tr: { fr: 'En France.' }, trc: { fr: 'Elle part en France.' }, to: 'p3' },
            { t: 'To Edinburgh.', tr: { fr: 'À Édimbourg.' }, to: 'p2', reply: ["To Edinburgh? But you're in Edinburgh!", { fr: 'À Édimbourg ? Mais vous êtes à Édimbourg !' }], tip: { fr: 'Ta mère est en France : « To France ».' } }],
        c: [{ t: 'Here you are.', tc: 'Here you go.', tr: { fr: 'Voilà.' }, to: 'p4' }],
        d: [{ t: 'Thank you!', tc: 'Thanks very much!', tr: { fr: 'Merci !' }, trc: { fr: 'Merci beaucoup !' }, to: 'END', flag: 'cardBought', reply: ['Bye!', { fr: 'Au revoir !' }] }]
      } },
    postMail: { nodes: {
      start: ["Hello again! There's a letter for you. What's your name?", { fr: 'Re-bonjour ! Il y a une lettre pour vous. Comment vous appelez-vous ?' }, 'a'],
      p2: ['How do you spell that?', { fr: 'Ça s’écrit comment ?' }, 'b'],
      p3: ['Here you are! A card from France.', { fr: 'Voilà ! Une carte de France.' }, 'c'],
      end: ['Have a nice day!', { fr: 'Bonne journée !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'My name is {n}.', tr: { fr: 'Je m’appelle {n}.' }, to: 'p2' }],
        b: [{ t: '{sp}', tr: { fr: 'On épelle son prénom, lettre par lettre.' }, to: 'p3' },
            { t: '{sw}', tr: { fr: 'On épelle son prénom, lettre par lettre.' }, to: 'p2', reply: ["Hmm, I haven't got that name. Again?", { fr: 'Hum, je n’ai pas ce nom. Encore une fois ?' }], tip: { fr: 'Deux lettres sont inversées : écoute bien.' } }],
        c: [{ t: 'Thank you!', tr: { fr: 'Merci !' }, to: 'END', flag: 'mailGot', reply: ['Have a nice day!', { fr: 'Bonne journée !' }] }]
      } },
    /* (01/12) chapitre 2 renouvelé : la matinée chez Tom, de nouveaux clients et de nouvelles commandes (prix de l'ardoise :
       croissant 1,20 · baguette 2,10 · pain 2,80 · beignet 1,50 · cupcake 1,80) */
    shop2: { nodes: {
      start: ['Good morning, {n}! Did you sleep well?', { fr: 'Bonjour, {n} ! Tu as bien dormi ?' }, 'a', 'Morning, {n}! Sleep all right up there?', { fr: 'Bonjour, {n} ! Bien dormi, là-haut ?' }],
      s2: ['Great! New day, new customers. The prices are on the board.', { fr: 'Super ! Nouveau jour, nouveaux clients. Les prix sont sur l’ardoise.' }, 'b', 'Good! Right, the morning rush. Same board, new faces.', { fr: 'Bien ! Allez, le coup de feu du matin. Même ardoise, nouvelles têtes.' }],
      end: ["Let's wait for a customer.", { fr: 'Attendons un client.' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'Yes, thank you!', tc: 'Yes, thanks. It was very quiet.', tr: { fr: 'Oui, merci !' }, trc: { fr: 'Oui, merci. C’était très calme.' }, to: 's2' },
            { t: 'Not really. I was cold.', tr: { fr: 'Pas vraiment. J’avais froid.' }, to: 's2', reply: ["Cold? I'll give you another blanket tonight. Now: new day, new customers. The prices are on the board.", { fr: 'Froid ? Je te donnerai une autre couverture ce soir. Bon : nouveau jour, nouveaux clients. Les prix sont sur l’ardoise.' }] }],
        b: [{ t: "OK! I'm ready.", tc: "I'm ready!", tr: { fr: 'D’accord ! Je suis prêt(e).' }, trc: { fr: 'Je suis prêt(e) !' }, to: 'END', reply: ["Let's wait for a customer.", { fr: 'Attendons un client.' }] }]
      } },
    fraser: { nodes: {
      start: ['Morning! Two doughnuts, please.', { fr: 'Bonjour ! Deux beignets, s’il vous plaît.' }, 'a', 'Morning! Two doughnuts, please. Long day on the building site!', { fr: 'Bonjour ! Deux beignets, s’il vous plaît. Longue journée sur le chantier !' }],
      f2: ['Lovely. How much is that?', { fr: 'Parfait. Ça fait combien ?' }, 'b'],
      end: ['Cheers!', { fr: 'Merci !' }], huh: ['Sorry, pal?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'Two doughnuts. Here you are.', tr: { fr: 'Deux beignets. Voilà.' }, to: 'f2' },
            { t: 'Two cupcakes. Here you are.', tr: { fr: 'Deux cupcakes. Voilà.' }, to: 'start', reply: ['No, doughnuts! The round ones!', { fr: 'Non, des beignets ! Les ronds !' }], tip: { fr: '« Doughnuts » : les beignets.' } }],
        b: [{ t: 'Three pounds, please.', tc: "That's three pounds, please.", tr: { fr: 'Trois livres, s’il vous plaît.' }, to: 'END', reply: ['Here you are. Cheers!', { fr: 'Tenez. Merci !' }] },
            { t: 'One pound fifty, please.', tr: { fr: 'Une livre cinquante, s’il vous plaît.' }, to: 'f2', reply: ['For two doughnuts?', { fr: 'Pour deux beignets ?' }], tip: { fr: 'Deux beignets : 2 × 1,50 = 3 livres.' } }]
      } },
    macleod: { nodes: {
      start: ['Hello, dear. A baguette and a cupcake, please.', { fr: 'Bonjour, mon petit. Une baguette et un cupcake, s’il vous plaît.' }, 'a', 'Hello, dear. One baguette and a cupcake, please.', { fr: 'Bonjour, mon petit. Une baguette et un cupcake, s’il vous plaît.' }],
      m2: ['Thank you. How much is that?', { fr: 'Merci. Ça fait combien ?' }, 'b'],
      m3: ["Here you are. Oh, I'm sorry, I'm very sad today. My dog, Biscuit, ran away this morning.", { fr: 'Tenez. Oh, pardon, je suis très triste aujourd’hui. Mon chien, Biscuit, s’est enfui ce matin.' }, 'c', "There you are. Oh, forgive me, dear, I'm in such a state. My little dog Biscuit ran off this morning.", { fr: 'Voilà. Oh, pardonnez-moi, je suis toute retournée. Mon petit chien Biscuit s’est sauvé ce matin.' }],
      m4: ['Oh, thank you! I made posters. Can you put them up? At the post office, the café and the fountain.', { fr: 'Oh, merci ! J’ai fait des affiches. Tu peux les coller ? À la poste, au café et à la fontaine.' }, 'd', "Bless you! I've made some posters. Could you put them up for me? The post office, the café and the fountain.", { fr: 'Que tu es gentil ! J’ai fait des affiches. Tu pourrais les coller pour moi ? À la poste, au café et à la fontaine.' }],
      end: ['Thank you, dear!', { fr: 'Merci, mon petit !' }], huh: ['Sorry, dear?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'A baguette and a cupcake. Here you are.', tr: { fr: 'Une baguette et un cupcake. Voilà.' }, to: 'm2' },
            { t: 'A loaf and a doughnut. Here you are.', tr: { fr: 'Un pain et un beignet. Voilà.' }, to: 'start', reply: ['No, dear: a baguette and a cupcake.', { fr: 'Non, mon petit : une baguette et un cupcake.' }], tip: { fr: 'Elle a dit « a baguette and a cupcake ».' } }],
        b: [{ t: 'Three pounds ninety, please.', tc: "That's three pounds ninety, please.", tr: { fr: 'Trois livres quatre-vingt-dix, s’il vous plaît.' }, to: 'm3' },
            { t: 'Two pounds ten, please.', tr: { fr: 'Deux livres dix, s’il vous plaît.' }, to: 'm2', reply: ['Only for the baguette?', { fr: 'Seulement pour la baguette ?' }], tip: { fr: 'Baguette 2,10 + cupcake 1,80 = 3,90 livres.' } }],
        c: [{ t: 'Oh no! Can I help?', tc: 'Oh no! Can I help you look for him?', tr: { fr: 'Oh non ! Je peux aider ?' }, trc: { fr: 'Oh non ! Je peux vous aider à le chercher ?' }, to: 'm4' }],
        d: [{ t: 'Of course! I can do that.', tc: 'Of course. Leave it to me!', tr: { fr: 'Bien sûr ! Je peux faire ça.' }, trc: { fr: 'Bien sûr. Comptez sur moi !' }, to: 'END', flag: 'posters', reply: ['Thank you, dear! He is small and white, with a red collar.', { fr: 'Merci, mon petit ! Il est petit et blanc, avec un collier rouge.' }, "Thank you, dear. He's a little white thing with a red collar. He can't be far…", { fr: 'Merci, mon petit. C’est une petite boule blanche avec un collier rouge. Il ne peut pas être loin…' }] }]
      } },
    /* pour « aider encore au comptoir » à partir du chapitre 2 (pas Mrs MacLeod : son histoire ne se rejoue pas) */
    ewan: { nodes: {
      start: ['Hi! A croissant and a doughnut, please.', { fr: 'Salut ! Un croissant et un beignet, s’il te plaît.' }, 'a', 'Hiya! Can I get a croissant and a doughnut, please?', { fr: 'Salut ! Je peux avoir un croissant et un beignet, s’il te plaît ?' }],
      e2: ['Cool. How much?', { fr: 'Cool. C’est combien ?' }, 'b'],
      end: ['Thanks! Bye!', { fr: 'Merci ! Salut !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'A croissant and a doughnut. Here you are.', tr: { fr: 'Un croissant et un beignet. Voilà.' }, to: 'e2' },
            { t: 'A croissant and a cupcake. Here you are.', tr: { fr: 'Un croissant et un cupcake. Voilà.' }, to: 'start', reply: ['No, a doughnut, please!', { fr: 'Non, un beignet, s’il te plaît !' }], tip: { fr: '« Doughnut » : un beignet.' } }],
        b: [{ t: 'Two pounds seventy, please.', tc: "That's two pounds seventy, please.", tr: { fr: 'Deux livres soixante-dix, s’il te plaît.' }, to: 'END', reply: ['Here you go. Thanks!', { fr: 'Tiens. Merci !' }] },
            { t: 'One pound twenty, please.', tr: { fr: 'Une livre vingt, s’il te plaît.' }, to: 'e2', reply: ['Just for the croissant?', { fr: 'Juste pour le croissant ?' }], tip: { fr: 'Croissant 1,20 + beignet 1,50 = 2,70 livres.' } }]
      } },
    pay2: { nodes: {
      start: ["Well done! Here's five pounds. Poor Mrs MacLeod…", { fr: 'Bravo ! Voilà cinq livres. Pauvre Mrs MacLeod…' }, 'a', "Nicely done! Here's your fiver. Poor Mrs MacLeod: that dog is all she has.", { fr: 'Bien joué ! Voilà ton billet. Pauvre Mrs MacLeod : ce chien, c’est tout ce qu’elle a.' }],
      end: ['Good luck!', { fr: 'Bonne chance !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: { a: [{ t: 'Thank you, Tom!', tc: 'Cheers, Tom!', tr: { fr: 'Merci, Tom !' }, to: 'END', flag: 'paid2', reply: ['Put up her posters. Then go and see Mr Pemberton: he has news about your keys.', { fr: 'Colle ses affiches. Ensuite, va voir Mr Pemberton : il a des nouvelles de tes clés.' }, 'Go on, put those posters up. And Mr Pemberton was looking for you: something about your keys.', { fr: 'Allez, va coller ces affiches. Et Mr Pemberton te cherchait : une histoire de clés.' }] }] } },
    /* chapitre 2 : le double des clés */
    pem2: { nodes: {
      start: ["Good morning! I'm so sorry about the keys.", { fr: 'Bonjour ! Je suis vraiment désolé pour les clés.' }, 'a', "Good morning. Dreadful business with those keys, I'm so sorry.", { fr: 'Bonjour. Quelle histoire, ces clés, je suis navré.' }],
      p2: ['No, I am sorry. But your grandfather gave a spare key to a friend.', { fr: 'Non, désolé. Mais ton grand-père a donné un double à un ami.' }, 'b', "I'm afraid not. But your grandfather left a spare key with a friend, I'm sure of it.", { fr: 'Hélas non. Mais votre grand-père a laissé un double chez un ami, j’en suis sûr.' }],
      p3: ["I don't know! Ask Tom, at the bakery. He knew your grandfather well.", { fr: 'Je ne sais pas ! Demande à Tom, à la boulangerie. Il connaissait bien ton grand-père.' }, 'c', "I couldn't say. Ask Tom at the bakery, he knew your grandfather better than anyone.", { fr: 'Aucune idée. Demandez à Tom, à la boulangerie : il connaissait votre grand-père mieux que personne.' }],
      end: ['Good luck!', { fr: 'Bonne chance !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'Have you got another key?', tc: "Haven't you got another key?", tr: { fr: 'Vous avez une autre clé ?' }, trc: { fr: 'Vous n’avez pas une autre clé ?' }, to: 'p2' }],
        b: [{ t: 'Which friend?', tc: 'Which friend was it?', tr: { fr: 'Quel ami ?' }, trc: { fr: 'C’était quel ami ?' }, to: 'p3' }],
        c: [{ t: 'Thank you!', tr: { fr: 'Merci !' }, to: 'END', flag: 'c2go', reply: ['Good luck!', { fr: 'Bonne chance !' }] }]
      } },
    tomK: { nodes: {
      start: ['Hello! The key? Your grandfather Arthur came here every morning…', { fr: 'Salut ! La clé ? Ton grand-père Arthur venait ici tous les matins…' }, 'a', "Morning! A key? Your grandfather was in here every single morning, you know…", { fr: 'Bonjour ! Une clé ? Ton grand-père venait ici tous les matins, tu sais…' }],
      /* (01/12) « But you work here now » était trop brutal : Tom se souvient de son ami (la question du prix reste) */
      t2: ['No, sorry. But every morning, he put the exact money for his croissant here. How much is a croissant? Look at the board!', { fr: 'Non, désolé. Mais tous les matins, il posait ici le compte juste pour son croissant. Combien coûte un croissant ? Regarde l’ardoise !' }, 'b', "I'm afraid not. But every morning for twenty years, he put the exact money for his croissant on this counter. Go on: how much is a croissant? It's on the board.", { fr: 'Hélas non. Mais chaque matin pendant vingt ans, il a posé le compte juste pour son croissant sur ce comptoir. Vas-y : combien coûte un croissant ? C’est sur l’ardoise.' }],
      t3: ['Very good! Just like him. And every Friday, he went to see Rosa, the florist. Ask her!', { fr: 'Très bien ! Comme lui. Et tous les vendredis, il allait voir Rosa, la fleuriste. Demande-lui !' }, 'c', "Spot on! Just like him. And every Friday he popped into Rosa's, the florist. Ask her!", { fr: 'Exactement ! Comme lui. Et chaque vendredi, il passait chez Rosa, la fleuriste. Demande-lui !' }],
      end: ['Good luck!', { fr: 'Bonne chance !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: "Have you got my grandfather's key?", tr: { fr: 'Tu as la clé de mon grand-père ?' }, to: 't2' }],
        b: [{ t: 'One pound twenty.', tc: "It's one pound twenty.", tr: { fr: 'Une livre vingt.' }, to: 't3' },
            { t: 'Twelve pounds.', tr: { fr: 'Douze livres.' }, to: 't2', reply: ['Twelve pounds? Ha ha! Look again.', { fr: 'Douze livres ? Ha ha ! Regarde encore.' }], tip: { fr: '£1.20 se dit « one pound twenty ».' } }],
        c: [{ t: 'Thanks, Tom!', tr: { fr: 'Merci, Tom !' }, to: 'END', flag: 'k_tom', reply: ['Good luck!', { fr: 'Bonne chance !' }] }]
      } },
    rosaK: { nodes: {
      start: ['Hello! Your grandfather Arthur came here every Friday. He bought roses: your grandmother loved them.', { fr: 'Bonjour ! Ton grand-père Arthur venait ici tous les vendredis. Il achetait des roses : ta grand-mère les adorait.' }, 'a', "Hello! Your grandfather came in every Friday for roses. Your grandmother's favourite, he always said.", { fr: 'Bonjour ! Ton grand-père venait chaque vendredi chercher des roses. Les préférées de ta grand-mère, disait-il toujours.' }],
      r2: ['No. But tell me: what colour were his roses?', { fr: 'Non. Mais dis-moi : de quelle couleur étaient ses roses ?' }, 'b'],
      r3: ['Yes! And one Friday, he gave a key to Leo, on the bench.', { fr: 'Oui ! Et un vendredi, il a donné une clé à Leo, sur le banc.' }, 'c', "Yellow, yes! And one Friday I saw him hand a key to Leo, on the bench.", { fr: 'Jaunes, oui ! Et un vendredi, je l’ai vu donner une clé à Leo, sur le banc.' }],
      end: ['Bye!', { fr: 'Au revoir !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: "Have you got my grandfather's key?", tr: { fr: 'Tu as la clé de mon grand-père ?' }, to: 'r2' }],
        b: [{ t: 'Yellow!', tc: 'They were yellow.', tr: { fr: 'Jaunes !' }, to: 'r3' },
            { t: 'Red!', tr: { fr: 'Rouges !' }, to: 'r2', reply: ['Red? No, think of the sun!', { fr: 'Rouges ? Non, pense au soleil !' }], tip: { fr: 'Le soleil est jaune : « yellow ».' } }],
        c: [{ t: 'Thank you, Rosa!', tr: { fr: 'Merci, Rosa !' }, to: 'END', flag: 'k_rosa', reply: ['Good luck!', { fr: 'Bonne chance !' }] }]
      } },
    leoK: { nodes: {
      start: ['Your grandfather Arthur? My old friend! We played chess here every Sunday.', { fr: 'Ton grand-père Arthur ? Mon vieil ami ! On jouait aux échecs ici tous les dimanches.' }, 'a', "Your grandfather? Dear old Arthur! We played chess on this bench every Sunday.", { fr: 'Ton grand-père ? Ce cher Arthur ! On jouait aux échecs sur ce banc tous les dimanches.' }],
      l2: ["Yes! It's in my bag. But I can't see without my glasses! They're red. Where are they?", { fr: 'Oui ! Elle est dans mon sac. Mais je ne vois rien sans mes lunettes ! Elles sont rouges. Où sont-elles ?' }, 'b', "I have! It's in my bag somewhere. Only I can't see a thing without my glasses. Red ones. Where are they?", { fr: 'Oui ! Elle est quelque part dans mon sac. Mais je ne vois rien sans mes lunettes. Des rouges. Où sont-elles ?' }],
      l3: ["Under the bench! Thank you. Here is your grandfather's key.", { fr: 'Sous le banc ! Merci. Voici la clé de ton grand-père.' }, 'c'],
      end: ['Welcome home!', { fr: 'Bienvenue chez toi !' }], huh: ['Eh?', { fr: 'Hein ?' }] },
      opts: {
        a: [{ t: "Have you got my grandfather's key?", tr: { fr: 'Vous avez la clé de mon grand-père ?' }, to: 'l2' }],
        b: [{ t: "They're under the bench!", tr: { fr: 'Elles sont sous le banc !' }, to: 'l3' },
            { t: "They're on your head!", tr: { fr: 'Elles sont sur ta tête !' }, to: 'l2', reply: ["On my head? No, that's my cap!", { fr: 'Sur ma tête ? Non, ça, c’est ma casquette !' }], tip: { fr: 'Regarde bien : elles sont sous le banc, « under the bench ».' } }],
        c: [{ t: 'Thank you, Leo!', tr: { fr: 'Merci, Leo !' }, to: 'END', flag: 'key', reply: ['Welcome home!', { fr: 'Bienvenue chez toi !' }] }]
      } },

    /* le voleur : il te distrait en demandant l'heure */
    thief: { nodes: {
      start: ['Excuse me! What time is it?', { fr: 'Pardon ! Quelle heure est-il ?' }, 'a', 'Sorry to bother you, mate. Have you got the time?', { fr: 'Désolé de te déranger. Tu as l’heure ?' }],
      end: ['Never mind. Thanks!', { fr: 'Tant pis. Merci !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: { a: [{ t: "Sorry, I don't know.", tc: "Sorry, I'm not sure.", tr: { fr: 'Désolé, je ne sais pas.' }, to: 'END', reply: ['Never mind. Thanks!', { fr: 'Tant pis. Merci !' }, 'No worries. Cheers!'] },
                  { t: "Um… it's twelve o'clock?", tr: { fr: 'Euh… il est midi ?' }, to: 'END', reply: ['Thanks!', { fr: 'Merci !' }, 'Cheers!'] }] } },
    /* le petit test : Tom te trouve sur la place. On s'arrête après deux réponses ratées. */
    /* le test de niveau : Tom te trouve sur la place. Deux questions par niveau (A1, A2, B1) ; un niveau n'est validé que si les deux réponses sont justes.
       Toutes les réponses sont en anglais correct : les mauvaises diffèrent par le sens, jamais par une faute (une phrase fausse peut être retenue comme vraie).
       Pas de traduction des réponses pendant le test. q5 est une question d'écoute : la phrase de Tom ne s'affiche pas. */
    test: { listen: ['q5'], nodes: {
      start: ["Hello! I'm Tom. What's your name?", { fr: '' }, 'q1'],
      q2: ['Nice to meet you, {n}. Where are you from?', { fr: '' }, 'q2'],
      q3: ['I saw a man running. What happened?', { fr: '' }, 'q3'],
      q4: ["That's terrible! Why are you in Edinburgh?", { fr: '' }, 'q4'],
      q5: ['So what’s your plan now?', { fr: '' }, 'q5'],
      q6: ['Do you think the police will help?', { fr: '' }, 'q6'],
      end: ['Right. Come with me.', { fr: 'Bon. Viens avec moi.' }],
      huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        q1: [{ t: 'My name is {n}.', tr: { fr: '' }, to: 'q2', pl: 1, lv: 1 }, { t: "I'm fine, thanks.", tr: { fr: '' }, to: 'q2', pl: 0, lv: 1 }, { t: "I'm from France.", tr: { fr: '' }, to: 'q2', pl: 0, lv: 1 }, { t: "Sorry, I don't understand.", tr: { fr: 'Désolé, je ne comprends pas.' }, to: 'q2', pl: 0, dk: 1, lv: 1 }],
        q2: [{ t: "I'm from France.", tr: { fr: '' }, to: 'q3', pl: 1, lv: 1 }, { t: "I'm twenty.", tr: { fr: '' }, to: 'q3', pl: 0, lv: 1 }, { t: "I'm a student.", tr: { fr: '' }, to: 'q3', pl: 0, lv: 1 }, { t: "Sorry, I don't understand.", tr: { fr: 'Désolé, je ne comprends pas.' }, to: 'q3', pl: 0, dk: 1, lv: 1 }],
        q3: [{ t: 'He took my suitcase!', tr: { fr: '' }, to: 'q4', pl: 1, lv: 2 }, { t: 'He is bringing my suitcase.', tr: { fr: '' }, to: 'q4', pl: 0, lv: 2 }, { t: 'I took his suitcase.', tr: { fr: '' }, to: 'q4', pl: 0, lv: 2 }, { t: "Sorry, I don't understand.", tr: { fr: 'Désolé, je ne comprends pas.' }, to: 'q4', pl: 0, dk: 1, lv: 2 }],
        q4: [{ t: 'My grandfather lived here. He left me his house.', tr: { fr: '' }, to: 'q5', pl: 1, lv: 2 }, { t: 'My grandfather lives here. I visit him every summer.', tr: { fr: '' }, to: 'q5', pl: 0, lv: 2 }, { t: "I'm on holiday. I love English bread.", tr: { fr: '' }, to: 'q5', pl: 0, lv: 2 }, { t: "Sorry, I don't understand.", tr: { fr: 'Désolé, je ne comprends pas.' }, to: 'q5', pl: 0, dk: 1, lv: 2 }],
        q5: [{ t: "I'm going to find that thief.", tr: { fr: '' }, to: 'q6', pl: 1, lv: 3 }, { t: 'I found that thief yesterday.', tr: { fr: '' }, to: 'q6', pl: 0, lv: 3 }, { t: "I've already found that thief.", tr: { fr: '' }, to: 'q6', pl: 0, lv: 3 }, { t: "Sorry, I don't understand.", tr: { fr: 'Désolé, je ne comprends pas.' }, to: 'q6', pl: 0, dk: 1, lv: 3 }],
        q6: [{ t: "I hope so, but I'd rather look for him myself.", tr: { fr: '' }, to: 'END', pl: 1, lv: 3 }, { t: 'Yes, they were really helpful when I arrived yesterday.', tr: { fr: '' }, to: 'END', pl: 0, lv: 3 }, { t: "No, and I'd rather they didn't look for him at all.", tr: { fr: '' }, to: 'END', pl: 0, lv: 3 }, { t: "Sorry, I don't understand.", tr: { fr: 'Désolé, je ne comprends pas.' }, to: 'END', pl: 0, dk: 1, lv: 3 }]
      } },
    /* Tom quand on revient à la boulangerie après le travail */
    tomLater: { nodes: {
      start: ['Hello again, {n}! Thanks for your help this morning.', { fr: 'Re-bonjour, {n} ! Merci pour ton aide ce matin.' }, 'a', "Hello again, {n}! Thanks ever so much for this morning.", { fr: 'Re-bonjour, {n} ! Merci beaucoup pour ce matin.' }],
      end: ['See you later!', { fr: 'À plus tard !' }] },
      opts: {
        a: [{ t: 'Thank you, Tom! See you later.', tr: { fr: 'Merci, Tom ! À plus tard.' }, to: 'END' },
            { t: 'Can I help in the shop again?', tr: { fr: 'Je peux encore aider au magasin ?' }, to: 'END', flag: 'rework', reply: ["Of course! Come behind the counter. Let's wait for a customer.", { fr: 'Bien sûr ! Passe derrière le comptoir. Attendons un client.' }] }]
      } },
    tomHelp: { nodes: {
      start: ["Oh no! Are you OK? I'm Tom, the baker.", { fr: 'Oh non ! Ça va ? Je suis Tom, le boulanger.' }, 'a', "Oh dear, are you all right? I'm Tom — I run the bakery over there.", { fr: 'Oh là là, ça va ? Je suis Tom, je tiens la boulangerie, là-bas.' }],
      /* (01/12) Tom, le meilleur ami de ton grand-père : des souvenirs, et une première question sans réponse */
      f1: ["Wait… Are you Arthur's grandchild? Your grandfather told me about you!", { fr: 'Attends… Tu es le petit-enfant d’Arthur ? Ton grand-père m’a parlé de toi !' }, 'f', "Hang on. You're Arthur's grandchild, aren't you? Your grandfather talked about you all the time!", { fr: 'Attends. Tu es le petit-enfant d’Arthur, non ? Ton grand-père parlait de toi tout le temps !' }],
      f2: ['Yes! He was my best friend. He came here every morning, for a croissant and a chat.', { fr: 'Oui ! C’était mon meilleur ami. Il venait ici tous les matins, pour un croissant et pour discuter.' }, 'g', "Knew him? He was my best friend! Every morning at seven: one croissant, one cup of tea, and a good long chat.", { fr: 'Si je le connaissais ? C’était mon meilleur ami ! Tous les matins à sept heures : un croissant, une tasse de thé, et une bonne discussion.' }],
      f3: ['Every morning! But last spring, he was worried. He never told me why.', { fr: 'Tous les matins ! Mais au printemps dernier, il était inquiet. Il ne m’a jamais dit pourquoi.' }, 'h', "Every single one. But last spring, something was worrying him. He never told me what.", { fr: 'Sans exception. Mais au printemps dernier, quelque chose le tracassait. Il ne m’a jamais dit quoi.' }],
      j2: ['You have nothing? You can sleep above my bakery.', { fr: 'Tu n’as plus rien ? Tu peux dormir au-dessus de ma boulangerie.' }, 'b', "You've got nothing at all? Right — you can stay in the little room above my bakery.", { fr: 'Tu n’as plus rien du tout ? Bon : tu peux loger dans la petite chambre au-dessus de ma boulangerie.' }],
      j3: ['And you help me in the mornings. OK?', { fr: 'Et tu m’aides le matin. D’accord ?' }, 'c', 'In exchange, you give me a hand in the shop. Deal?', { fr: 'En échange, tu me donnes un coup de main à la boutique. Marché conclu ?' }],
      end: ['Great! Come to the bakery.', { fr: 'Super ! Viens à la boulangerie.' }],
      huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: "Sorry, could you say that again?", tr: { fr: 'Pardon, vous pouvez répéter ?' }, to: 'start', again: 1 },
            { t: 'No! A man took my suitcase!', tc: 'Not really. Someone just stole my suitcase!', tr: { fr: 'Non ! Un homme a pris ma valise !' }, trc: { fr: 'Pas vraiment. Quelqu’un vient de voler ma valise !' }, to: 'f1',
              reply: ["Your suitcase? Oh no! Wait… Are you Arthur's grandchild? Your grandfather told me about you!", { fr: 'Ta valise ? Oh non ! Attends… Tu es le petit-enfant d’Arthur ? Ton grand-père m’a parlé de toi !' }, "Your suitcase? Oh, you poor thing… Hang on. You're Arthur's grandchild, aren't you? Your grandfather talked about you all the time!", { fr: 'Ta valise ? Oh, mon pauvre… Attends. Tu es le petit-enfant d’Arthur, non ? Ton grand-père parlait de toi tout le temps !' }] }],
        f: [{ t: 'You knew my grandfather?', tc: 'You knew my grandfather?', tr: { fr: 'Vous connaissiez mon grand-père ?' }, to: 'f2' }],
        g: [{ t: 'Every morning?', tc: 'Every single morning?', tr: { fr: 'Tous les matins ?' }, trc: { fr: 'Vraiment tous les matins ?' }, to: 'f3' }],
        h: [{ t: "That's strange…", tc: "That's strange. I didn't know.", tr: { fr: 'C’est bizarre…' }, trc: { fr: 'C’est bizarre. Je ne savais pas.' }, to: 'j2' }],
        b: [{ t: 'Really? Thank you!', tc: "Really? That's so kind of you!", tr: { fr: 'C’est vrai ? Merci !' }, trc: { fr: 'C’est vrai ? C’est très gentil !' }, to: 'j3' }],
        c: [{ t: 'OK! Thank you, Tom.', tc: 'Deal! When do I start?', tr: { fr: 'D’accord ! Merci, Tom.' }, trc: { fr: 'Marché conclu ! Je commence quand ?' }, to: 'END', reply: ['Great! Come to the bakery.', { fr: 'Super ! Viens à la boulangerie.' }, 'Right now! Come on, the bakery is just there.', { fr: 'Tout de suite ! Allez, la boulangerie est juste là.' }] }]
      } },
    shop: { nodes: {
      start: ['You serve the customers. The prices are on the board.', { fr: 'Tu sers les clients. Les prix sont sur l’ardoise.' }, 'a', "Right, you're on the till. Prices are on the board — take your time.", { fr: 'Bon, tu tiens la caisse. Les prix sont sur l’ardoise, prends ton temps.' }],
      end: ["Let's wait for a customer.", { fr: 'Attendons un client.' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: { a: [{ t: 'OK!', tc: 'Got it!', tr: { fr: 'D’accord !' }, trc: { fr: 'Compris !' }, to: 'END', reply: ["Let's wait for a customer.", { fr: 'Attendons un client.' }, "Right, let's wait for your first customer.", { fr: 'Bon, attendons ton premier client.' }] }] } },
    jack: { nodes: {
      start: ['Hello! One croissant, please.', { fr: 'Bonjour ! Un croissant, s’il vous plaît.' }, 'a', 'Hiya! Can I have a croissant, please?', { fr: 'Salut ! Je peux avoir un croissant, s’il vous plaît ?' }],
      k2: ['Here you are. Thank you!', { fr: 'Voilà. Merci !' }, 'b'],
      end: ['Bye!', { fr: 'Au revoir !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'Here you are. One pound twenty, please.', tr: { fr: 'Voilà. Une livre vingt, s’il te plaît.' }, to: 'k2' },
            { t: 'Here you are. Two pounds, please.', tr: { fr: 'Voilà. Deux livres, s’il te plaît.' }, to: 'start', reply: ["That's not the price on the board!", { fr: 'Ce n’est pas le prix sur l’ardoise !' }], tip: { fr: 'Regarde l’ardoise : un croissant coûte une livre vingt.' } }],
        b: [{ t: 'Thank you! Bye!', tr: { fr: 'Merci ! Au revoir !' }, to: 'END', reply: ['Bye!', { fr: 'Au revoir !' }] }]
      } },
    patel: { nodes: {
      start: ['Morning, dear. Two loaves, please. Not white bread!', { fr: 'Bonjour, mon petit. Deux pains, s’il vous plaît. Pas de pain blanc !' }, 'a', 'Morning, dear. The usual, please: two seeded loaves. No white bread, mind!', { fr: 'Bonjour, mon petit. Comme d’habitude : deux pains aux graines. Et surtout pas de pain blanc !' }],
      p2: ['Lovely. How much is that?', { fr: 'Parfait. Ça fait combien ?' }, 'b'],
      end: ['Thank you, dear!', { fr: 'Merci, mon petit !' }], huh: ['Sorry, dear?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: "Sorry, could you say that again?", tr: { fr: 'Pardon, vous pouvez répéter ?' }, to: 'start', again: 1 },
            { t: 'Two seeded loaves. Here you are.', tr: { fr: 'Deux pains aux graines. Voilà.' }, to: 'p2' },
            { t: 'Two white loaves. Here you are.', tr: { fr: 'Deux pains blancs. Voilà.' }, to: 'start', reply: ['No, no! Not white bread!', { fr: 'Non, non ! Pas de pain blanc !' }], tip: { fr: 'Elle a dit « Not white bread » : pas de pain blanc.' } }],
        b: [{ t: 'Five pounds sixty, please.', tc: "That's five pounds sixty, please.", tr: { fr: 'Cinq livres soixante, s’il vous plaît.' }, to: 'END', reply: ['Here you are. Thank you, dear!', { fr: 'Tenez. Merci, mon petit !' }] },
            { t: 'Two pounds eighty, please.', tr: { fr: 'Deux livres quatre-vingts, s’il vous plaît.' }, to: 'p2', reply: ['For two loaves?', { fr: 'Pour deux pains ?' }], tip: { fr: 'Deux pains : 2 × 2,80 = 5,60 livres.' } }]
      } },
    pay: { nodes: {
      start: ["Well done! Here's five pounds for you.", { fr: 'Bravo ! Voilà cinq livres pour toi.' }, 'a', "Brilliant, you're a natural! Here's a fiver for this morning.", { fr: 'Génial, tu es doué ! Voilà un billet de cinq livres pour ce matin.' }],
      end: ['Now go to the police!', { fr: 'Maintenant, va voir la police !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: { a: [{ t: 'Thank you, Tom!', tc: 'Cheers, Tom!', tr: { fr: 'Merci, Tom !' }, to: 'END', flag: 'paid', reply: ['Now go to the police. And buy a toothbrush: you have nothing now!', { fr: 'Maintenant, va voir la police. Et achète une brosse à dents : tu n’as plus rien !' }, 'Now go and report that theft. And get yourself a toothbrush: everything you had was in that suitcase!', { fr: 'Maintenant, va déclarer ce vol. Et achète-toi une brosse à dents : tout ce que tu avais était dans cette valise !' }] }] } },
    okafor: { nodes: {
      start: ['Hello! Can I help you?', { fr: 'Bonjour ! Je peux vous aider ?' }, 'a', "Hello there! You're the one with the stolen suitcase, aren't you? News travels fast here. What can I get you?", { fr: 'Bonjour ! C’est vous, la valise volée ? Ici, les nouvelles vont vite. Qu’est-ce qu’il vous faut ?' }],
      /* (01/12) pourquoi une brosse à dents : tout était dans la valise volée, Mr Okafor le dit */
      o1: ['Of course. Your toothbrush was in your suitcase? Oh dear. Here you are.', { fr: 'Bien sûr. Ta brosse à dents était dans ta valise ? Oh là là. Voilà.' }, 'p', 'Of course. Everything was in that suitcase, I suppose? Here we are, then.', { fr: 'Bien sûr. Tout était dans cette valise, je suppose ? Voilà, alors.' }],
      o2: ['Two pounds, please.', { fr: 'Deux livres, s’il vous plaît.' }, 'b', "That's two pounds, please."],
      end: ['Goodbye!', { fr: 'Au revoir !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'Excuse me. A toothbrush, please.', tc: 'Excuse me, have you got a toothbrush, please?', tr: { fr: 'Excusez-moi. Une brosse à dents, s’il vous plaît.' }, trc: { fr: 'Excusez-moi, vous avez une brosse à dents, s’il vous plaît ?' }, to: 'o1' },
            { t: 'A croissant, please.', tr: { fr: 'Un croissant, s’il vous plaît.' }, to: 'start', reply: ['Ha ha! This is a pharmacy!', { fr: 'Ha ha ! Ici, c’est une pharmacie !' }], tip: { fr: 'Une brosse à dents se dit « a toothbrush ».' } }],
        p: [{ t: 'How much is it?', tc: 'How much is that?', tr: { fr: 'C’est combien ?' }, to: 'o2' }, { t: 'How old is it?', tr: { fr: 'Elle a quel âge ?' }, to: 'o1', reply: ['Ha ha! It’s new! Do you mean: how much is it?', { fr: 'Ha ha ! Elle est neuve ! Tu veux dire : c’est combien ?' }], tip: { fr: 'Pour le prix : « How much is it? »' } }],
        b: [{ t: 'Here you are.', tr: { fr: 'Voilà.' }, need: 'coins2', flag: 'brush', to: 'END', reply: ['Thank you! Goodbye!', { fr: 'Merci ! Au revoir !' }] },
            { t: 'Sorry, I have no money.', tr: { fr: 'Désolé, je n’ai pas d’argent.' }, to: 'END', reply: ['No problem. Come back later!', { fr: 'Pas de souci. Revenez plus tard !' }] }]
      } },
    jones: { nodes: {
      start: ['Hello. What happened?', { fr: 'Bonjour. Qu’est-ce qui s’est passé ?' }, 'a', 'Hello there. Is everything all right?', { fr: 'Bonjour. Tout va bien ?' }],
      j2: ['What colour is it?', { fr: 'De quelle couleur est-elle ?' }, 'b', 'I see. Can you describe it? What colour is it?', { fr: 'Je vois. Vous pouvez la décrire ? De quelle couleur est-elle ?' }],
      j3: ['Is it big or small?', { fr: 'Elle est grande ou petite ?' }, 'c'],
      j4: ["What's your name?", { fr: 'Comment tu t’appelles ?' }, 'd', 'Right. And your name, please?', { fr: 'Bien. Et votre nom, s’il vous plaît ?' }],
      j5: ['Can you spell it, please?', { fr: 'Tu peux l’épeler, s’il te plaît ?' }, 'e'],
      j6: ['Thank you. Your number is two, four, seven.', { fr: 'Merci. Ton numéro de dossier est le 247.' }, 'f', "Thank you. Your crime number is two-four-seven. Don't lose it!", { fr: 'Merci. Votre numéro de plainte est le 247. Ne le perdez pas !' }],
      /* (01/12) un mystère : avant ton arrivée, un homme posait déjà des questions sur la maison */
      j7: ["Funny… Yesterday, a man asked me about your grandfather's house.", { fr: 'Bizarre… Hier, un homme m’a posé des questions sur la maison de ton grand-père.' }, 'g', "Funny thing… Only yesterday, a gentleman was asking me about your grandfather's house. Who lives there now, that sort of thing.", { fr: 'C’est drôle… Pas plus tard qu’hier, un monsieur me posait des questions sur la maison de ton grand-père. Qui y habite maintenant, ce genre de choses.' }],
      end: ['Good luck!', { fr: 'Bonne chance !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        g: [{ t: 'A man? Who?', tc: 'A man? Who was he?', tr: { fr: 'Un homme ? Qui ?' }, trc: { fr: 'Un homme ? C’était qui ?' }, flag: 'police', to: 'END', reply: ["I don't know. He didn't say his name. Talk to Maya, the student in the green hoodie. She takes photos of the square every day.", { fr: 'Je ne sais pas. Il n’a pas dit son nom. Parle à Maya, l’étudiante au sweat vert. Elle photographie la place tous les jours.' }, "No idea. He didn't leave a name. Have a word with Maya, the student in the green hoodie: she photographs the square every day.", { fr: 'Aucune idée. Il n’a pas laissé de nom. Va voir Maya, l’étudiante au sweat vert : elle photographie la place tous les jours.' }] }],
        a: [{ t: 'Excuse me. A man took my suitcase.', tc: 'Excuse me. Someone stole my suitcase by the fountain.', tr: { fr: 'Excusez-moi. Un homme a pris ma valise.' }, trc: { fr: 'Excusez-moi. Quelqu’un a volé ma valise près de la fontaine.' }, to: 'j2' },
            { t: "I'm hungry.", tr: { fr: 'J’ai faim.' }, to: 'start', reply: ['Sorry? What happened?', { fr: 'Pardon ? Qu’est-ce qui s’est passé ?' }] }],
        b: [{ t: "It's red.", tr: { fr: 'Elle est rouge.' }, to: 'j3' }, { t: "It's blue.", tr: { fr: 'Elle est bleue.' }, to: 'j2', reply: ['Blue? Are you sure?', { fr: 'Bleue ? Tu es sûr ?' }], tip: { fr: 'Ta valise est rouge : « It’s red ».' } }],
        c: [{ t: 'Big.', tc: "It's quite big.", tr: { fr: 'Grande.' }, to: 'j4' }, { t: 'Small.', tr: { fr: 'Petite.' }, to: 'j4' }],
        d: [{ t: 'My name is {n}.', tr: { fr: 'Je m’appelle {n}.' }, to: 'j5' }],
        e: [{ t: '{sp}', tr: { fr: '(ton prénom, lettre par lettre)' }, to: 'j6' }, { t: '{sw}', tr: { fr: '(lettres dans le désordre)' }, to: 'j5', reply: ['Sorry? Again, please.', { fr: 'Pardon ? Encore, s’il te plaît.' }], tip: { fr: 'Épelle ton prénom lettre par lettre, dans l’ordre.' } }],
        f: [{ t: 'Two, four, seven. Thank you!', tr: { fr: 'Deux, quatre, sept. Merci !' }, to: 'j7' },
            { t: 'Two, seven, four?', tr: { fr: 'Deux, sept, quatre ?' }, to: 'j6', reply: ['No: two, four, seven.', { fr: 'Non : deux, quatre, sept.' }] }]
      } },
    operator: { nodes: {
      start: ['Hello. Operator. Do you want to call France?', { fr: 'Bonjour. Standard. Vous voulez appeler la France ?' }, 'a', 'Operator speaking. How can I help?', { fr: 'Ici l’opératrice. Que puis-je pour vous ?' }],
      o2: ['Your name, please?', { fr: 'Votre nom, s’il vous plaît ?' }, 'b'],
      o3: ['Thank you. Please wait.', { fr: 'Merci. Attendez, s’il vous plaît.' }, 'c', 'Thank you. Hold the line, please.', { fr: 'Merci. Ne quittez pas.' }],
      end: ['Connecting you now.', { fr: 'Je vous mets en relation.' }], huh: ['Sorry, caller?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: "Sorry, could you say that again?", tr: { fr: 'Pardon, vous pouvez répéter ?' }, to: 'start', again: 1 },
            { t: 'Yes, please. France.', tc: "I'd like to make a reverse-charge call to France, please.", tr: { fr: 'Oui, s’il vous plaît. La France.' }, trc: { fr: 'Je voudrais appeler la France en PCV, s’il vous plaît.' }, to: 'o2' }],
        b: [{ t: 'My name is {n}.', tr: { fr: 'Je m’appelle {n}.' }, to: 'o3' }],
        c: [{ t: 'OK. Thank you.', tr: { fr: 'D’accord. Merci.' }, to: 'END', flag: 'call', reply: ['Connecting you now.', { fr: 'Je vous mets en relation.' }] }]
      } },
    maya: { nodes: {
      start: ["Hi! You're Arthur's grandchild? Everybody knows!", { fr: 'Salut ! Tu es le petit-enfant d’Arthur ? Tout le monde le sait !' }, 'a', "Hi! You must be Arthur's grandchild. The whole town's talking about you!", { fr: 'Salut ! Tu dois être le petit-enfant d’Arthur. Toute la ville parle de toi !' }],
      m2: ['Mr Pemberton talked about you at the café yesterday. I have a photo!', { fr: 'Mr Pemberton a parlé de toi au café hier. J’ai une photo !' }, 'b', 'Mr Pemberton told the whole café yesterday. Look, I took a photo!', { fr: 'Mr Pemberton l’a raconté à tout le café hier. Regarde, j’ai pris une photo !' }],
      end: ['Bye!', { fr: 'Salut !' }], huh: ['Sorry?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: 'Everybody? How?', tc: 'Everybody? How come?', tr: { fr: 'Tout le monde ? Comment ?' }, to: 'm2' }],
        b: [{ t: 'Can I see the photo?', tc: 'Really? Can I have a look?', tr: { fr: 'Je peux voir la photo ?' }, trc: { fr: 'C’est vrai ? Je peux regarder ?' }, to: 'END', flag: 'photo', reply: ["Here! Look, he's talking to a man in a yellow coat.", { fr: 'Tiens ! Regarde, il parle à un homme en ciré jaune.' }, "Here. See? He's chatting to some lad in a yellow raincoat.", { fr: 'Tiens. Tu vois ? Il discute avec un jeune en ciré jaune.' }] }]
      } },
    pemberton: { nodes: {
      start: ["Hello! You're Arthur's grandchild. I'm the solicitor.", { fr: 'Bonjour ! Tu es le petit-enfant d’Arthur. Je suis le notaire.' }, 'a', "How do you do? You must be Arthur's grandchild. Pemberton, the family solicitor. Dreadful business, your suitcase.", { fr: 'Enchanté. Vous devez être le petit-enfant d’Arthur. Pemberton, le notaire de la famille. Quelle triste affaire, votre valise.' }],
      p2: ['Me? No! I never talk about my clients!', { fr: 'Moi ? Non ! Je ne parle jamais de mes clients !' }, 'b', 'Me? Certainly not! I never discuss my clients.', { fr: 'Moi ? Certainement pas ! Je ne parle jamais de mes clients.' }],
      p3: ['Oh… Well… Yes, I talked at the café. A young man in a yellow coat listened.', { fr: 'Oh… Eh bien… Oui, j’ai parlé au café. Un jeune homme en ciré jaune écoutait.' }, 'c', 'Ah. Well… I may have mentioned it at the café. There was a young man in a yellow raincoat, hanging on every word.', { fr: 'Ah. Eh bien… J’en ai peut-être parlé au café. Il y avait un jeune homme en ciré jaune, suspendu à mes lèvres.' }],
      end: ['Good day!', { fr: 'Bonne journée !' }], huh: ['I beg your pardon?', { fr: 'Pardon ?' }] },
      opts: {
        a: [{ t: "Sorry, could you say that again?", tr: { fr: 'Pardon, vous pouvez répéter ?' }, to: 'start', again: 1 },
            { t: 'Did you talk about me?', tc: 'Did you tell anyone I was arriving today?', tr: { fr: 'Vous avez parlé de moi ?' }, trc: { fr: 'Vous avez dit à quelqu’un que j’arrivais aujourd’hui ?' }, to: 'p2' }],
        b: [{ t: 'Look at this photo.', tc: 'Then how do you explain this photo?', tr: { fr: 'Regardez cette photo.' }, trc: { fr: 'Alors comment expliquez-vous cette photo ?' }, need: 'photo', to: 'p3' },
            { t: 'OK, sorry.', tr: { fr: 'D’accord, pardon.' }, to: 'END', flag: 'lied', reply: ['Good day!', { fr: 'Bonne journée !' }] }],
        c: [{ t: "A yellow coat? That's the thief!", tc: "A yellow raincoat? That's the man who stole my suitcase!", tr: { fr: 'Un ciré jaune ? C’est le voleur !' }, trc: { fr: 'Un ciré jaune ? C’est l’homme qui a volé ma valise !' }, to: 'END', flag: 'truth', reply: ["Oh dear! I'm so sorry! And the house keys were in your suitcase. I don't have another key!", { fr: 'Oh là là ! Je suis vraiment désolé ! Et les clés de la maison étaient dans ta valise. Je n’ai pas d’autre clé !' }, "Good heavens… I'm terribly sorry. And your grandfather's keys were in that suitcase: the only set. We must get them back.", { fr: 'Grands dieux… Je suis vraiment navré. Et les clés de votre grand-père étaient dans cette valise : les seules. Il faut les retrouver.' }] }]
      } }
  }
};
