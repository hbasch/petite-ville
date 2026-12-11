/* Chatterville · Wrocław (polonais) : le jour 1, « Zgubiona walizka » (la valise restée dans le train). (04/12)
   Le scénario est dans HISTOIRE-POLONAIS.md. On comprend et on agit avant de parler : les habitants parlent,
   le joueur répond en touchant un geste ou un objet (👋 👍 🥐 🍞), le texte polonais est caché (« Voir le texte »).
   Scènes : 1. la gare, Maya ; 2. le Rynek, Maya propose de manger ; 3. chez Tom ; 4. un lit, la nuit, « Tes premiers mots ».
   (04/12) les 3 krasnale ne sont plus un passage obligé (décision de l'utilisateur : ils ne racontaient rien) ; ils restent une collection libre dans Wrocław.
   (04/12) jour 2 « Czerwona walizka » (HISTOIRE-POLONAIS-JOUR2.md) : il enchaîne au réveil après le jour 1 ; étapes d2_* ; fin = « done2 ».
   L'état est dans la progression du joueur (L.dayPl). Ce fichier se branche sur les crochets de PVStory (story.js). */
(function () {
  const S = window.PVStory; if (!S) return;
  const A = () => window.PVA, K = S._k, $ = id => document.getElementById(id);
  const ON = () => !/[?&]enligne\b/.test(location.search) && A().t && A().t() === 'pl';
  const st = () => { const L = A().L(); return L.dayPl || null; };
  const set = (k, v) => { const L = A().L(); L.dayPl = L.dayPl || {}; L.dayPl[k] = v; A().save(); };
  const town = () => A().town();
  let busy = false, after = null, iv = 0;

  /* ---------- les dialogues : n = [réplique, traduction, réponses] ; toutes les répliques sont « à écouter » ---------- */
  /* (04/12) ceux qui apprennent le polonais parlent surtout anglais : chaque texte a sa version anglaise (et française) */
  const U_ = () => (A().ui && A().ui()) || 'en';
  const tx = (en, fr) => U_() === 'fr' ? fr : en;
  /* (07/12) chaque geste a aussi sa version polonaise, très courte : affichée sous l'emoji, à écouter (haut-parleur) et à dire au micro.
     Le geste seul reste possible : on peut toujours toucher sans parler. */
  const SAY = { 'Wave': 'Cześć!', 'Yes, my suitcase': 'Tak, moja walizka.', 'OK': 'Okej.', 'OK!': 'Okej!', 'OK, tomorrow': 'Dobrze, jutro.', 'Follow her': 'Dobrze, idę.',
    'The big one': 'Duża.', 'The small one': 'Mała.', 'Red': 'Czerwona.', 'Blue': 'Niebieska.', 'Two?!': 'Dwie?!', 'Oh no…': 'O nie…', 'I don’t know': 'Nie wiem.',
    'The croissant': 'Rogalik.', 'A croissant': 'Rogalik, proszę.', 'The cake': 'Ciasto.', 'The bread': 'Chleb.', 'Coffee': 'Kawę, proszę.', 'Thank you (gesture)': 'Dziękuję.',
    'My grandmother': 'Moja babcia.', 'Yes, I’m hungry': 'Tak, chętnie!', 'Show your ticket': 'Proszę, bilet.', 'Give your ticket': 'Proszę, bilet.',
    'Enjoy (gesture)': 'Smacznego!', 'Good night (gesture)': 'Dobranoc!',
    /* (07/12) jour 3 */ 'Straight on': 'Prosto.', 'Left': 'W lewo.', 'Right': 'W prawo.', 'Stop': 'Stop.', 'Flowers for Grandma': 'Kwiaty dla babci.', 'Red flowers': 'Czerwone, proszę.', 'Yellow flowers': 'Żółte, proszę.',
    /* les portes 5, 6, 7 n'ont pas de version polonaise écrite : on reconnaît « siedem » à l'oreille */ 'Knock': 'Puk, puk!', 'Look': 'Tam!', 'Hug': 'Babcia!', 'Give the flowers': 'Proszę, kwiaty.', 'Yes, tea': 'Tak, herbata!', 'Mum!': 'Mama!', 'Grandma today': 'Tak, babcia!' };
  const G = (t, en, fr, to, x) => Object.assign({ t, tr: { en, fr }, to, g: 1, pl: 0 }, SAY[en] ? { say: SAY[en] } : {}, (fr === 'Bonjour' ? { say: 'Dzień dobry!' } : {}), x || {});
  const AGAIN = to => ({ t: '🔁', tr: { en: 'Once more', fr: 'Encore une fois' }, to, again: 1, g: 1, pl: 0, say: 'Jeszcze raz.' });
  const D = {
    maya1: { n: {
      start: ['Cześć!', 'Hi!', 'Salut !', 'a'],
      n2: ['Cześć! Jestem Maya. Walizka? Twoja walizka?', 'Hi! I’m Maya. Suitcase? Your suitcase?', 'Salut ! Je suis Maya. Valise ? Ta valise ?', 'b'],
      n3: ['Walizka jest w pociągu. Pociąg wróci jutro. Nie martw się!', 'The suitcase is on the train. The train will come back tomorrow. Don’t worry!', 'La valise est dans le train. Le train reviendra demain. Ne t’inquiète pas !', 'c'],
      n4: ['Chodź!', 'Come!', 'Viens !', 'd'],
      end: ['Chodź!', 'Come!', 'Viens !'] },
      o: { a: [G('👋', 'Wave', 'Coucou', 'n2'), AGAIN('start')], b: [G('👍', 'Yes, my suitcase', 'Oui, ma valise', 'n3'), AGAIN('n2')], c: [G('👍', 'OK', 'D’accord', 'n4'), AGAIN('n3')], d: [G('👣', 'Follow her', 'Je te suis', 'END')] } },
    maya3: { n: {
      start: ['Chcesz jeść? Chodź!', 'Do you want to eat? Come!', 'Tu veux manger ? Viens !', 'a'],
      end: ['Chodź!', 'Come!', 'Viens !'] },
      o: { a: [G('👍', 'Yes, I’m hungry', 'Oui, j’ai faim', 'END'), AGAIN('start')] } },
    tom1: { n: {
      start: ['Dzień dobry! Jestem Tom.', 'Good morning! I’m Tom.', 'Bonjour ! Je suis Tom.', 'a'],
      n2: ['Rogalik? Chleb? Weź rogalik.', 'A croissant? Bread? Take a croissant.', 'Un croissant ? Du pain ? Prends un croissant.', 'b'],
      no1: ['Nie, nie. Rogalik!', 'No, no. The croissant!', 'Non, non. Le croissant !', 'b'],
      n3: ['Tak! Proszę.', 'Yes! Here you are.', 'Oui ! Tiens.', 'c'],
      n4: ['Dziękuję? Dziękuję! A teraz: daj mi chleb.', 'Thank you? Thank you! And now: give me the bread.', 'Merci ? Merci ! Et maintenant : donne-moi le pain.', 'd'],
      no2: ['Nie, nie. Chleb!', 'No, no. The bread!', 'Non, non. Le pain !', 'd'],
      n5: ['Tak! Dziękuję! Nie masz walizki… Nie masz łóżka?', 'Yes! Thank you! You don’t have your suitcase… You don’t have a bed?', 'Oui ! Merci ! Tu n’as pas ta valise… Tu n’as pas de lit ?', 'e'],
      n6: ['Chodź! Tu jest łóżko. Dobranoc!', 'Come! Here is a bed. Good night!', 'Viens ! Ici, il y a un lit. Bonne nuit !', 'f'],
      end: ['Do jutra! Pociąg wróci jutro!', 'See you tomorrow! The train will come back tomorrow!', 'À demain ! Le train reviendra demain !'] },
      o: {
        a: [G('👋', 'Wave', 'Bonjour', 'n2'), AGAIN('start')],
        b: [G('🥐', 'The croissant', 'Le croissant', 'n3'), G('🍞', 'The bread', 'Le pain', 'no1'), G('🍰', 'The cake', 'Le gâteau', 'no1'), AGAIN('n2')],
        /* le premier mot à dire : « Dziękuję » (au micro, ou en touchant) ; le geste 🙏 suffit aussi */
        c: [{ t: 'Dziękuję!', tr: { en: '🙏 Thank you', fr: '🙏 Merci' }, to: 'n4', pl: 0 }, G('🙏', 'Thank you (gesture)', 'Merci (geste)', 'n4')],
        d: [G('🍞', 'The bread', 'Le pain', 'n5'), G('🥐', 'The croissant', 'Le croissant', 'no2'), G('🍰', 'The cake', 'Le gâteau', 'no2'), AGAIN('n4')],
        e: [{ t: 'Nie mam łóżka.', tr: { en: '👎 No bed', fr: '👎 Pas de lit' }, to: 'n6', pl: 0 }, G('👎', 'No bed (gesture)', 'Pas de lit (geste)', 'n6'), AGAIN('n5')],
        f: [{ t: 'Dobranoc!', tr: { en: '🌙 Good night', fr: '🌙 Bonne nuit' }, to: 'END', pl: 0 }, G('🌙', 'Good night (gesture)', 'Bonne nuit (geste)', 'END')] } }
  };
  /* ---------- (04/12) jour 2 « Czerwona walizka » : HISTOIRE-POLONAIS-JOUR2.md (validé par l'utilisateur, guichet devant le ratusz) ---------- */
  Object.assign(D, {
    tom2: { n: {
      start: ['Dzień dobry! Kawa? Rogalik?', 'Good morning! Coffee? A croissant?', 'Bonjour ! Un café ? Un croissant ?', 'a'],
      n2: ['Proszę. Pociąg! Pociąg jest tu. Szybko!', 'Here you are. The train! The train is here. Quick!', 'Tiens. Le train ! Le train est là. Vite !', 'b'],
      end: ['Szybko!', 'Quick!', 'Vite !'] },
      o: { a: [G('☕', 'Coffee', 'Un café', 'n2'), G('🥐', 'A croissant', 'Un croissant', 'n2'), AGAIN('start')], b: [G('👍', 'OK!', 'D’accord !', 'END'), AGAIN('n2')] } },
    maya4: { n: {
      start: ['Dzień dobry! Chodź, szybko!', 'Good morning! Come, quick!', 'Bonjour ! Viens, vite !', 'a'],
      end: ['Szybko!', 'Quick!', 'Vite !'] },
      o: { a: [G('👣', 'Follow her', 'Je te suis', 'END'), AGAIN('start')] } },
    okafor1: { n: {
      start: ['Walizka? Nie ma. Nie ma walizki.', 'The suitcase? There isn’t one. No suitcase.', 'La valise ? Il n’y en a pas. Pas de valise.', 'a'],
      n2: ['Bilet?', 'Your ticket?', 'Ton billet ?', 'b'],
      n3: ['Aha! Walizka jest w ratuszu. Tam!', 'Aha! The suitcase is at the town hall. Over there!', 'Ah ! La valise est au ratusz. Là-bas !', 'c'],
      end: ['Tam! Ratusz!', 'Over there! The town hall!', 'Là-bas ! Le ratusz !'] },
      o: { a: [G('😟', 'Oh no…', 'Oh non…', 'n2'), AGAIN('start')], b: [G('🎫', 'Show your ticket', 'Montrer ton billet', 'n3'), AGAIN('n2')], c: [G('👍', 'OK', 'D’accord', 'END'), AGAIN('n3')] } },
    rosa1: { n: {
      start: ['Dzień dobry. Walizka?', 'Good morning. A suitcase?', 'Bonjour. Une valise ?', 'a'],
      n2: ['Duża? Mała?', 'Big? Small?', 'Grande ? Petite ?', 'b'],
      no1: ['Mała? Nie ma.', 'Small? There isn’t one.', 'Petite ? Il n’y en a pas.', 'b'],
      n3: ['Czerwona? Niebieska?', 'Red? Blue?', 'Rouge ? Bleue ?', 'c'],
      no2: ['Niebieska? Nie ma.', 'Blue? There isn’t one.', 'Bleue ? Il n’y en a pas.', 'c'],
      n4: ['Duża i czerwona… Dwie! Dwie czerwone walizki.', 'Big and red… Two! Two red suitcases.', 'Grande et rouge… Deux ! Deux valises rouges.', 'd'],
      n5: ['Bilet, proszę.', 'Your ticket, please.', 'Le billet, s’il te plaît.', 'e'],
      n6: ['Trzy, jeden, dwa. Która walizka?', 'Three, one, two. Which suitcase?', 'Trois, un, deux. Quelle valise ?', 'f'],
      no3: ['Nie, nie. Trzy, jeden, dwa!', 'No, no. Three, one, two!', 'Non, non. Trois, un, deux !', 'f'],
      n7: ['Tak! Proszę. To twoja walizka.', 'Yes! Here you are. This is your suitcase.', 'Oui ! Tiens. C’est ta valise.', 'g'],
      end: ['Do widzenia!', 'Goodbye!', 'Au revoir !'] },
      o: {
        a: [G('👍', 'Yes, my suitcase', 'Oui, ma valise', 'n2'), AGAIN('start')],
        /* ta valise est grande et rouge (rappelé au début du jour 2) ; les étiquettes ne disent pas le polonais */
        b: [G('🧳', 'The big one', 'La grande', 'n3'), G('💼', 'The small one', 'La petite', 'no1'), AGAIN('n2')],
        c: [G('🟥', 'Red', 'Rouge', 'n4'), G('🟦', 'Blue', 'Bleue', 'no2'), AGAIN('n3')],
        d: [G('😮', 'Two?!', 'Deux ?!', 'n5'), AGAIN('n4')],
        e: [G('🎫', 'Give your ticket', 'Donner ton billet', 'n6'), AGAIN('n5')],
        /* on écoute les chiffres : le billet ne se voit pas, les étiquettes sont écrites en chiffres */
        f: [{ t: '🏷️ 2 · 1 · 3', tr: { en: 'This one', fr: 'Celle-ci' }, to: 'no3', g: 1, pl: 0 }, { t: '🏷️ 3 · 1 · 2', tr: { en: 'This one', fr: 'Celle-ci' }, to: 'n7', g: 1, pl: 0 }, AGAIN('n6')],
        g: [{ t: 'Dziękuję!', tr: { en: '🙏 Thank you', fr: '🙏 Merci' }, to: 'END', pl: 0 }, G('🙏', 'Thank you (gesture)', 'Merci (geste)', 'END')] } },
    maya6: { n: {
      start: ['Kto to jest?', 'Who is that?', 'Qui c’est ?', 'a'],
      n2: ['Babcia? Babcia jest tu, we Wrocławiu?', 'Your grandmother? Is she here, in Wrocław?', 'Ta grand-mère ? Elle est ici, à Wrocław ?', 'b'],
      n3: ['Ulica… Jutro! Jutro, chodź!', 'Street… Tomorrow! Tomorrow, come!', 'Rue… Demain ! Demain, viens !', 'c'],
      end: ['Jutro!', 'Tomorrow!', 'Demain !'] },
      o: { a: [G('👵', 'My grandmother', 'Ma grand-mère', 'n2'), AGAIN('start')], b: [G('🤷', 'I don’t know', 'Je ne sais pas', 'n3'), AGAIN('n2')], c: [G('👍', 'OK, tomorrow', 'D’accord, demain', 'END'), AGAIN('n3')] } },
    tom3: { n: {
      start: ['Pierogi! Smacznego!', 'Pierogi! Enjoy your meal!', 'Des pierogi ! Bon appétit !', 'a'],
      end: ['Smacznego!', 'Enjoy!', 'Bon appétit !'] },
      o: { a: [{ t: 'Smacznego!', tr: { en: '🍽️ Enjoy your meal', fr: '🍽️ Bon appétit' }, to: 'END', pl: 0 }, G('🍽️', 'Enjoy (gesture)', 'Bon appétit (geste)', 'END')] } }
  });

  /* ---------- (07/12) jour 3 « Babcia » : SCRIPTS-A-VALIDER.md (validé par l'utilisateur le 7/12). Voix pas encore enregistrées : synthèse du navigateur en attendant. ---------- */
  const DIR = (ok, no) => [G('⬆️', 'Straight on', 'Tout droit', ok === 'p' ? 'OK' : no), G('⬅️', 'Left', 'À gauche', ok === 'l' ? 'OK' : no), G('➡️', 'Right', 'À droite', ok === 'r' ? 'OK' : no), G('✋', 'Stop', 'Stop', ok === 's' ? 'OK' : no)];
  const dir = (ok, no, next, again) => DIR(ok, no).map(o => Object.assign(o, { to: o.to === 'OK' ? next : no })).concat([AGAIN(again)]);
  Object.assign(D, {
    tom4: { n: {
      start: ['Dzień dobry! Dziś babcia!', 'Good morning! Today: Grandma!', 'Bonjour ! Aujourd’hui : Mamie !', 'a'],
      end: ['Do widzenia!', 'Goodbye!', 'Au revoir !'] },
      o: { a: [G('👵', 'Grandma today', 'Oui, Mamie !', 'END'), AGAIN('start')] } },
    maya7: { n: {
      start: ['Dzień dobry! Chodź! Ulica Kuźnicza.', 'Good morning! Come! Kuźnicza Street.', 'Bonjour ! Viens ! Rue Kuźnicza.', 'a'],
      n2: ['Prosto!', 'Straight on!', 'Tout droit !', 'b'],
      no2: ['Nie, nie. Prosto!', 'No, no. Straight on!', 'Non, non. Tout droit !', 'b'],
      n3: ['W lewo!', 'Left!', 'À gauche !', 'c'],
      no3: ['Nie, nie. W lewo!', 'No, no. Left!', 'Non, non. À gauche !', 'c'],
      n4: ['W prawo!', 'Right!', 'À droite !', 'd'],
      no4: ['Nie, nie. W prawo!', 'No, no. Right!', 'Non, non. À droite !', 'd'],
      n5: ['Stop! Kwiaty? Kwiaty dla babci!', 'Stop! Flowers? Flowers for Grandma!', 'Stop ! Des fleurs ? Des fleurs pour Mamie !', 'e'],
      end: ['Chodź!', 'Come!', 'Viens !'] },
      o: { a: [G('👣', 'Follow her', 'Je te suis', 'n2'), AGAIN('start')], b: dir('p', 'no2', 'n3', 'n2'), c: dir('l', 'no3', 'n4', 'n3'), d: dir('r', 'no4', 'n5', 'n4'),
        e: [G('💐', 'Flowers for Grandma', 'Des fleurs pour Mamie', 'END'), AGAIN('n5')] } },
    rosa2: { n: {
      start: ['Dzień dobry! Kwiaty?', 'Good morning! Flowers?', 'Bonjour ! Des fleurs ?', 'a'],
      n2: ['Kwiaty dla babci! Czerwone? Żółte?', 'Flowers for Grandma! Red? Yellow?', 'Des fleurs pour Mamie ! Rouges ? Jaunes ?', 'b'],
      n3: ['Proszę. Kwiaty dla babci.', 'Here you are. Flowers for Grandma.', 'Tiens. Des fleurs pour Mamie.', 'c'],
      end: ['Do widzenia!', 'Goodbye!', 'Au revoir !'] },
      o: { a: [G('💐', 'Flowers for Grandma', 'Des fleurs pour Mamie', 'n2'), AGAIN('start')],
        b: [G('🌹', 'Red flowers', 'Les rouges', 'n3'), G('🌼', 'Yellow flowers', 'Les jaunes', 'n3'), AGAIN('n2')],
        c: [{ t: 'Dziękuję!', tr: { en: '🙏 Thank you', fr: '🙏 Merci' }, to: 'END', pl: 0 }, G('🙏', 'Thank you (gesture)', 'Merci (geste)', 'END')] } },
    maya8: { n: {
      start: ['Ulica Kuźnicza! Numer cztery… pięć… sześć… siedem! Babcia: numer siedem.', 'Kuźnicza Street! Number four… five… six… seven! Grandma: number seven.', 'Rue Kuźnicza ! Numéro quatre… cinq… six… sept ! Mamie : numéro sept.', 'a'],
      no1: ['Nie, nie. Siedem!', 'No, no. Seven!', 'Non, non. Sept !', 'a'],
      n2: ['Tak! Numer siedem. Puk, puk!', 'Yes! Number seven. Knock, knock!', 'Oui ! Numéro sept. Toc, toc !', 'b'],
      end: ['Puk, puk!', 'Knock, knock!', 'Toc, toc !'] },
      /* on écoute le chiffre : les portes sont écrites en chiffres */
      o: { a: [G('🚪 5', 'Number 5', 'Le 5', 'no1'), G('🚪 7', 'Number 7', 'Le 7', 'n2'), G('🚪 6', 'Number 6', 'Le 6', 'no1'), AGAIN('start')],
        b: [G('✊', 'Knock', 'Frapper', 'END')] } },
    brodie1: { n: {
      start: ['Dzień dobry! Babcia?', 'Good morning! Your grandmother?', 'Bonjour ! Ta grand-mère ?', 'a'],
      n2: ['Babci nie ma.', 'Grandma isn’t here.', 'Mamie n’est pas là.', 'b'],
      n3: ['O! Babcia jest tam! Tam!', 'Oh! Grandma is over there! There!', 'Oh ! Mamie est là-bas ! Là-bas !', 'c'],
      end: ['Tam!', 'Over there!', 'Là-bas !'] },
      o: { a: [G('👵', 'My grandmother', 'Ma grand-mère', 'n2'), AGAIN('start')], b: [G('😟', 'Oh no…', 'Oh non…', 'n3'), AGAIN('n2')], c: [G('👀', 'Look', 'Regarder', 'END'), AGAIN('n3')] } },
    babcia1: { n: {
      start: ['Kochanie!', 'Darling!', 'Mon chéri !', 'a'],
      n2: ['Kwiaty? Dla mnie?', 'Flowers? For me?', 'Des fleurs ? Pour moi ?', 'b'],
      n3: ['Dziękuję, kochanie! Chodź, chodź! Herbata!', 'Thank you, darling! Come, come! Tea!', 'Merci, mon chéri ! Viens, viens ! Du thé !', 'c'],
      end: ['Chodź, chodź!', 'Come, come!', 'Viens, viens !'] },
      o: { a: [{ t: 'Babcia!', tr: { en: '👵 Grandma!', fr: '👵 Mamie !' }, to: 'n2', pl: 0 }, G('🤗', 'Hug', 'Un câlin', 'n2')],
        b: [G('💐', 'Give the flowers', 'Donner les fleurs', 'n3'), AGAIN('n2')], c: [G('👍', 'Yes, tea', 'Oui, du thé', 'END'), AGAIN('n3')] } },
    babcia2: { n: {
      start: ['Herbata. Proszę.', 'Tea. Here you are.', 'Du thé. Tiens.', 'a'],
      n2: ['To ja. To twoja mama.', 'This is me. This is your mum.', 'Ça, c’est moi. Ça, c’est ta maman.', 'b'],
      n3: ['Tu jest twój dom. Dobranoc, kochanie.', 'Your home is here. Good night, darling.', 'Ici, c’est ta maison. Bonne nuit, mon chéri.', 'c'],
      end: ['Dobranoc, kochanie.', 'Good night, darling.', 'Bonne nuit, mon chéri.'] },
      o: { a: [{ t: 'Dziękuję!', tr: { en: '🙏 Thank you', fr: '🙏 Merci' }, to: 'n2', pl: 0 }, G('🙏', 'Thank you (gesture)', 'Merci (geste)', 'n2')],
        b: [G('🖼️', 'Mum!', 'Maman !', 'n3'), AGAIN('n2')],
        c: [{ t: 'Dobranoc!', tr: { en: '🌙 Good night', fr: '🌙 Bonne nuit' }, to: 'END', pl: 0 }, G('🌙', 'Good night (gesture)', 'Bonne nuit (geste)', 'END')] } }
  });
  const WORDS3 = [['prosto', '⬆️', 'straight on', 'tout droit'], ['w lewo', '⬅️', 'left', 'à gauche'], ['w prawo', '➡️', 'right', 'à droite'], ['stop', '✋', 'stop', 'stop'],
    ['kwiaty', '💐', 'flowers', 'fleurs'], ['żółte', '🌼', 'yellow', 'jaunes'], ['numer', '🚪', 'number', 'numéro'], ['cztery, pięć, sześć, siedem', '7️⃣', 'four, five, six, seven', 'quatre, cinq, six, sept'],
    ['babcia', '👵', 'grandma', 'mamie'], ['herbata', '🍵', 'tea', 'thé'], ['mama', '🖼️', 'mum', 'maman'], ['dom', '🏠', 'home', 'maison']];
  const WORDS2 = [['kawa', '☕', 'coffee', 'café'], ['szybko', '💨', 'quick', 'vite'], ['nie ma', '🚫', 'there isn’t', 'il n’y a pas'], ['tam', '👉', 'over there', 'là-bas'], ['gdzie', '❓', 'where', 'où'],
    ['duża', '🧳', 'big', 'grande'], ['mała', '💼', 'small', 'petite'], ['czerwona', '🟥', 'red', 'rouge'], ['niebieska', '🟦', 'blue', 'bleue'], ['bilet', '🎫', 'ticket', 'billet'],
    ['jeden, dwa, trzy', '1️⃣', 'one, two, three', 'un, deux, trois'], ['smacznego', '🍽️', 'enjoy your meal', 'bon appétit']];
  /* les mots de la journée, écrits pour la première fois à la fin : [polonais, image, anglais, français] */
  const WORDS = [['cześć', '👋', 'hi', 'salut'], ['dzień dobry', '☀️', 'good morning', 'bonjour'], ['tak', '👍', 'yes', 'oui'], ['nie', '👎', 'no', 'non'], ['chodź', '👣', 'come', 'viens'],
    ['walizka', '🧳', 'suitcase', 'valise'], ['pociąg', '🚆', 'train', 'train'], ['rogalik', '🥐', 'croissant', 'croissant'], ['chleb', '🍞', 'bread', 'pain'],
    ['proszę', '🤲', 'here you are / please', 'tiens / s’il te plaît'], ['dziękuję', '🙏', 'thank you', 'merci'], ['dobranoc', '🌙', 'good night', 'bonne nuit']];
  const WHO = { maya: 'Maya', tom: 'Tom', okafor: 'Pan Nowak', rosa: 'Rosa', brodie: 'Pani Brodzka', babcia: 'Babcia' };

  function talk(who, key, cb) {
    const d = D[key], nodes = {}, opts = {};
    Object.keys(d.n).forEach(k => { const v = d.n[k]; nodes[k] = [v[0], { en: v[1], fr: v[2], [U_()]: tx(v[1], v[2]) }, v[3], k === 'end' ? undefined : 'listen']; });
    Object.keys(d.o).forEach(k => { opts[k] = d.o[k].map(o => Object.assign({}, o, o.tr ? { tr: Object.assign({ [U_()]: tx(o.tr.en, o.tr.fr) }, o.tr) } : {})); /* (11/12) interface es/pt/it/de : anglais */ });
    after = cb || null; A().openStory(who, WHO[who] || who, { nodes, opts }, 1);
  }
  function line(who, pl, en, fr) { A().line(who, pl, tx(en, fr)); }

  /* ---------- le carnet : une seule ligne, l'objectif en pictogramme et en français ---------- */
  function carnet() {
    K.ui(); const s = st(), nb = $('carnet'); if (!nb) return;
    const on = !!(s && s.step && s.step !== 'done' && s.step !== 'done2' && s.step !== 'done3' && s.obj);
    document.body.classList.toggle('story-on', on);
    if (!on) { nb.classList.add('hidden'); return; }
    $('carnetTxt').textContent = s.obj; $('carnetCoins').innerHTML = ''; $('carnetSide').classList.add('hidden'); $('carnetMail').classList.add('hidden');
    nb.classList.remove('hidden');
  }
  function objective(t) { const changed = (st() || {}).obj !== t; set('obj', t); carnet(); if (changed) { K.carnetOpen(true, 5500); if (window.PVSFX) PVSFX('step'); } refresh(); }
  function refresh() { try { A().refreshMarkers(); } catch (e) { /* */ } }
  function step(k) { set('step', k); refresh(); }
  const OBJ = { town: () => tx('🏛️ Go to the ratusz (the town hall)', '🏛️ Va au ratusz (la mairie)') /* (11/12) ratusz = town hall, pas « big clock » */, flowers: () => tx('💐 Go to the florist with Maya', '💐 Va chez la fleuriste avec Maya'), street: () => tx('🏠 Kuźnicza Street: follow Maya to the last house', '🏠 Rue Kuźnicza : suis Maya jusqu’à la dernière maison'), milk: () => tx('🥟 Evening: join Maya and Tom at the bar mleczny (the milk bar)', '🥟 Le soir : rejoins Maya et Tom au bar mleczny (la cantine)'), follow: () => tx('👣 Follow Maya to the fountain', '👣 Suis Maya jusqu’à la fontaine'), bakery: () => tx('🥐 Go to Tom’s bakery', '🥐 Va chez Tom, à la boulangerie') };

  /* ---------- scène 1 : la gare ---------- */
  function station() {
    const T = town(); if (!T || !T.actor || !T.approach) { setTimeout(station, 400); return; }
    busy = true; T.lock(true); if (T.suitcase) T.suitcase(null); if (T.placeAtStation) T.placeAtStation();
    step('station');
    setTimeout(() => K.caption(tx('🚆 … 🧳 ❓  Your suitcase! It’s still on the train.', '🚆 … 🧳 ❓  Ta valise ! Elle est restée dans le train.'), () => {
      T.actor('maya', { show: true });
      /* (08/12) Maya attend déjà à quelques pas du quai : elle mettait trop longtemps à venir depuis la place */
      { const q = T.mePos(), d = Math.hypot(q.x, q.z) || 1, k = Math.max(0, d - 4.5) / d; T.actor('maya', { at: [q.x * k, q.z * k] }); }
      const go = () => { if (!T.approach('maya', () => talk('maya', 'maya1', follow), true)) setTimeout(go, 300); };
      setTimeout(go, 250);
    }), 1500);
  }
  function follow() {
    const T = town(); busy = false; T.lock(false); step('follow'); objective(OBJ.follow());
    const p = T.mePos(), d = Math.hypot(p.x, p.z) || 1;
    T.goTo('maya', [[p.x * 2.4 / d, p.z * 2.4 / d]], 1.5, null);
    const t0 = Date.now(); clearInterval(iv);
    iv = setInterval(() => {
      const q = T.mePos(); if (busy) return;
      if (Math.hypot(q.x, q.z) < 4.2 || Date.now() - t0 > 60000) { clearInterval(iv); rynek(); }
      else if (Date.now() - (follow.nag || t0) > 14000) { follow.nag = Date.now(); line('maya', 'Chodź!', 'Come!', 'Viens !'); }
    }, 400);
  }
  /* ---------- scène 2 : le Rynek, Maya propose de manger ---------- */
  function rynek() { hungry(); }
  function hungry() {
    const T = town(); busy = true; T.lock(true); step('hungry');
    T.actor('maya', { free: 1 });
    const go = () => { if (!T.approach('maya', () => talk('maya', 'maya3', toBakery), true)) setTimeout(go, 300); };
    go();
  }
  function toBakery() {
    const T = town(); busy = false; T.lock(false); step('bakery'); objective(OBJ.bakery());
    try { const sp = T.spot && T.spot('bakeryShop', 7.4) /* (04/12) 'bakery' n'existait pas : Maya partait vers le ratusz */; if (sp) T.goTo('maya', [sp], 1.5, null); } catch (e) { /* */ }
  }
  /* ---------- scènes 3 et 4 : chez Tom, puis un lit ---------- */
  function tom() {
    if (busy) return; busy = true; step('tom');
    setTimeout(() => talk('tom', 'tom1', () => K.caption(tx('🛏️ Tom is a baker. He has a spare bed in the room above the bakery: you can sleep there tonight.', '🛏️ Tom est boulanger. Il a un lit libre dans la chambre au-dessus de la boulangerie : tu peux y dormir cette nuit.'), nightPl)), 900);
  }
  function nightPl() {
    const T = town(); busy = true; if (T) T.lock(true);
    let fx = $('nightFx'); if (!fx) { fx = document.createElement('div'); fx.id = 'nightFx'; fx.innerHTML = '<i aria-hidden="true">☾</i><p></p><b class="nfZ" aria-hidden="true">z z z</b>'; document.body.appendChild(fx); }
    fx.querySelector('p').textContent = 'Dobranoc… 🌙'; void fx.offsetWidth; fx.classList.add('on');
    setTimeout(() => { if (T && T.setHour) T.setHour(22.5); }, 1300);
    setTimeout(() => { fx.classList.remove('on'); nightPl.next ? nightPl.next() : words(); nightPl.next = null; }, 5200);
  }
  /* ---------- fin de journée : « Tes premiers mots », écrits pour la première fois ; on touche un mot pour l'entendre ---------- */
  function words(list, title, next) {
    K.ui(); const c = $('stCard'); c.innerHTML = '';
    const box = document.createElement('div'); box.className = 'stBox plWords';
    const h = document.createElement('h2'); h.textContent = title || tx('Your first words', 'Tes premiers mots'); const p = document.createElement('p'); p.textContent = tx('You heard and understood them today. Tap a word to hear it.', 'Tu les as entendus et compris aujourd’hui. Touche un mot pour l’entendre.');
    const grid = document.createElement('div'); grid.className = 'plwGrid';
    (list || WORDS).forEach(([w, e, en, fr]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'plw';
      b.innerHTML = '<i></i><b></b><small></small>'; b.querySelector('i').textContent = e; b.querySelector('b').textContent = w; b.querySelector('small').textContent = tx(en, fr);
      b.onclick = () => { if (window.PVSay) PVSay(w, 'maya'); };
      grid.appendChild(b);
    });
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = tx('Continue', 'Continuer');
    ok.onclick = () => { c.classList.add('hidden'); (next || finish)(); };
    box.append(h, p, grid, ok); c.appendChild(box); c.classList.remove('hidden');
  }
  function finish() {
    const T = town(), L = A().L(); busy = false; if (T) { T.lock(false); if (T.setHour) T.setHour(null); }
    set('step', 'done'); set('obj', ''); L.firstWin = 1; L.met = L.met || {}; L.met.maya = 1; L.met.baker = 1; A().save(); carnet(); refresh();
    setTimeout(() => { if (window.PVAskSignup) PVAskSignup(); }, 300); setTimeout(() => rev(WORDS, day2), 600); /* (04/12) le lendemain matin, le jour 2 enchaîne */
  }

  /* ================= jour 2 « Czerwona walizka » ================= */
  /* aller quelque part : on surveille la distance au point devant le bâtiment */
  function reach(id, r, cb, nag) {
    const T = town(); const sp = T.spot && T.spot(id, 8.6); if (!sp) { setTimeout(() => reach(id, r, cb, nag), 400); return; }
    const t0 = Date.now(); let last = t0, gap = 16000; clearInterval(iv); /* (11/12) le rappel s'espace (16 s, 32 s, 64 s…) : Maya répétait « Tam! Ratusz! » toutes les 16 s sans fin */
    iv = setInterval(() => { if (busy) return; const q = T.mePos();
      if (Math.hypot(q.x - sp[0], q.z - sp[1]) < r) { clearInterval(iv); cb(); }
      else if (nag && Date.now() - last > gap) { last = Date.now(); gap *= 2; nag(); } }, 400);
  }
  /* scène 1 : le matin chez Tom ; ta valise est grande et rouge */
  /* (08/12) au matin d'un nouveau jour, une courte révision des mots de la veille */
  const rev = (w, cb) => window.PVRevise ? PVRevise(w, cb) : cb();
  function day2() {
    const T = town(); if (!T || !T.actor) { setTimeout(day2, 400); return; }
    busy = true; T.lock(true); step('d2_morning'); if (T.suitcase) T.suitcase(null); if (T.placeAtBakery) T.placeAtBakery(); if (T.setHour) T.setHour(8.2);
    T.actor('tom', { show: true, home: 1 }); /* (04/12) Tom était invisible : la caméra cadrait un pot de fleurs */
    K.caption(tx('☀️ The next morning. Your suitcase is big and red 🧳🟥, and the train is coming back today!', '☀️ Le lendemain matin. Ta valise est grande et rouge 🧳🟥, et le train revient aujourd’hui !'), () => talk('tom', 'tom2', mayaDoor));
  }
  function mayaDoor() {
    const T = town(); T.actor('maya', { show: true });
    const p = T.mePos(); T.actor('maya', { at: [p.x * .82, p.z * .82] });
    const go = () => { if (!T.approach('maya', () => talk('maya', 'maya4', toStation), true)) setTimeout(go, 300); };
    setTimeout(go, 500);
  }
  function toStation() {
    const T = town(); step('d2_station');
    T.actor('tom', { show: false });
    K.caption('🚆 …', () => { if (T.setHour) T.setHour(9.5); if (T.placeAtStation) T.placeAtStation(); T.actor('maya', { free: 1 }); const p = T.mePos(); T.actor('maya', { at: [p.x * .9, p.z * .9] }); station2(); });
  }
  /* scène 2 : la gare, pas de valise ; Okafor le contrôleur */
  function station2() {
    const T = town(); busy = true; T.lock(true); step('d2_station');
    setTimeout(() => { line('maya', 'Walizka? Gdzie jest walizka?', 'The suitcase? Where is the suitcase?', 'La valise ? Où est la valise ?');
      T.actor('okafor', { show: true }); const p = T.mePos(); T.actor('okafor', { at: [p.x * .78, p.z * .78] });
      const go = () => { if (!T.approach('okafor', () => talk('okafor', 'okafor1', toTownhall), true)) setTimeout(go, 300); };
      setTimeout(go, 1800); }, 1500);
  }
  function toTownhall() {
    const T = town(); busy = false; T.lock(false); T.actor('okafor', { free: 1 }); step('d2_town'); objective(OBJ.town());
    line('maya', 'Ratusz? Chodź!', 'The town hall? Come!', 'Le ratusz ? Viens !');
    try { const sp = T.spot('townhall', 7.2); T.goTo('maya', [sp], 1.5, null); } catch (e) { /* */ }
    reach('townhall', 3.4, counter, () => line('maya', 'Tam! Ratusz!', 'Over there! The town hall!', 'Là-bas ! Le ratusz !'));
  }
  /* scène 3 : le guichet devant le ratusz, sous l'horloge ; quatre valises */
  function counter() {
    const T = town(); busy = true; T.lock(true); step('d2_counter'); T.actor('okafor', { show: false }); /* (04/12) il restait planté à la gare */
    K.caption(tx('🏛️ Lost and found. Four suitcases: 💼🟦 🧳🟦 🧳🟥 🧳🟥', '🏛️ Les objets trouvés. Quatre valises : 💼🟦 🧳🟦 🧳🟥 🧳🟥'), () => {
      T.actor('rosa', { show: true }); const p = T.mePos(); T.actor('rosa', { at: [p.x * .8, p.z * .8] });
      const go = () => { if (!T.approach('rosa', () => talk('rosa', 'rosa1', postcard), true)) setTimeout(go, 300); };
      setTimeout(go, 400); });
  }
  /* scène 4 : la carte postale de la grand-mère (dessinée en HTML, pas d'image) */
  function postcard() {
    const T = town(); if (T.suitcase) T.suitcase('me'); T.actor('rosa', { free: 1 }); step('d2_card');
    try { const fl = T.spot('florist', 8.4); T.goTo('rosa', [fl], 1.2, null); } catch (e) { /* */ } /* (04/12) Rosa rentre à sa boutique : Maya se superposait à elle */
    K.ui(); const c = $('stCard'); c.innerHTML = '';
    const box = document.createElement('div'); box.className = 'stBox plCard';
    box.innerHTML = '<p class="pcIntro"></p><div class="pc"><div class="pcPic"><i>🏛️</i><span>Wrocław · Rynek</span></div><div class="pcTxt"><em>Kochanie,<br>czekam na ciebie.<br>Babcia</em><b>ul. Kuźnicza 7</b><small>👵</small></div></div><p class="pcTr"></p>';
    box.querySelector('.pcTr').textContent = tx('“Darling, I’m waiting for you. Grandma” · Kuźnicza Street, number 7', '« Chéri, je t’attends. Mamie » · rue Kuźnicza, numéro 7');
    box.querySelector('.pcIntro').textContent = tx('🧳 In your suitcase, an old postcard, and a photo of an old lady…', '🧳 Dans ta valise, une vieille carte postale, et la photo d’une vieille dame…');
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = '👀';
    ok.onclick = () => { c.classList.add('hidden'); maya6(); };
    box.appendChild(ok); c.appendChild(box); c.classList.remove('hidden');
  }
  function maya6() {
    const T = town(); busy = true; T.lock(true);
    const go = () => { if (!T.approach('maya', () => talk('maya', 'maya6', evening), true)) setTimeout(go, 300); };
    go();
  }
  /* scène 5 : le soir au bar mleczny */
  function evening() {
    const T = town(); busy = false; T.lock(false); T.actor('maya', { free: 1 }); if (T.suitcase) T.suitcase(null); step('d2_milk');
    if (T.setHour) T.setHour(18.6); objective(OBJ.milk());
    try { T.actor('tom', { show: true, at: T.spot('milkbar', 9.1) }); } catch (e) { /* */ } /* (04/12) Tom t'attend devant le bar mleczny (il était invisible) */
    try { const sp = T.spot('milkbar', 7.4); T.goTo('maya', [sp], 1.5, null); } catch (e) { /* */ }
    reach('milkbar', 3.2, () => { busy = true; T.lock(true); step('d2_pierogi'); try { T.crowd(true); T.milkSit(['me', 'tom', 'maya']); } catch (e) { /* */ } setTimeout(() => talk('tom', 'tom3', () => {
      line('maya', 'Smacznego!', 'Enjoy your meal!', 'Bon appétit !'); nightPl.next = () => words(WORDS2, tx('Your new words', 'Tes nouveaux mots'), finish2); setTimeout(nightPl, 1800); }), 600); },
      () => line('maya', 'Pierogi! Chodź!', 'Pierogi! Come!', 'Des pierogi ! Viens !'));
  }
  function finish2() {
    const T = town(), L = A().L(); busy = false; if (T) { T.lock(false); if (T.setHour) T.setHour(null); }
    try { T.milkStand(['me', 'tom', 'maya']); T.crowd(false); } catch (e) { /* */ } if (T && T.actor) T.actor('tom', { show: false }); set('step', 'done2'); set('obj', ''); L.met = L.met || {}; L.met.rosa = 1; L.met.okafor = 1; A().save(); carnet(); refresh();
    K.caption(tx('👵 Tomorrow: your grandmother. Kuźnicza Street, number 7.', '👵 Demain : ta grand-mère. Rue Kuźnicza, numéro 7.'), () => { if (window.PVAskSignup) PVAskSignup(); setTimeout(() => rev(WORDS2, day3), 400); });
  }

  /* ================= (07/12) jour 3 « Babcia » ================= */
  const near = (id, k) => { const T = town(), p = T.mePos(); T.actor(id, { show: true }); T.actor(id, { at: [p.x * k, p.z * k] }); };
  const come = (id, key, cb) => { const T = town(); const go = () => { if (!T.approach(id, () => talk(id, key, cb), true)) setTimeout(go, 300); }; setTimeout(go, 400); };
  /* scène 1 : le matin chez Tom, puis Maya te guide (on écoute, on montre la direction) */
  function day3() {
    const T = town(); if (!T || !T.actor) { setTimeout(day3, 400); return; }
    busy = true; T.lock(true); step('d3_morning'); if (T.suitcase) T.suitcase(null); if (T.placeAtBakery) T.placeAtBakery(); if (T.setHour) T.setHour(8.4);
    T.actor('tom', { show: true, home: 1 }); T.actor('babcia', { show: false }); T.actor('brodie', { show: true, home: 1 });
    K.caption(tx('☀️ Day 3. Today you go to your grandmother’s: Kuźnicza Street, number 7.', '☀️ Jour 3. Aujourd’hui, tu vas chez ta grand-mère : rue Kuźnicza, numéro 7.'), () => talk('tom', 'tom4', () => { near('maya', .82); come('maya', 'maya7', toFlorist); }));
  }
  /* scène 2 : les fleurs */
  function toFlorist() {
    const T = town(); busy = false; T.lock(false); T.actor('maya', { free: 1 }); T.actor('tom', { show: false }); step('d3_flowers'); objective(OBJ.flowers()); if (T.setHour) T.setHour(10);
    T.actor('rosa', { show: true });
    try { T.goTo('maya', [T.spot('florist', 7.4)], 1.5, null); } catch (e) { /* */ }
    reach('florist', 3.4, () => { busy = true; T.lock(true); come('rosa', 'rosa2', toStreet); }, () => line('maya', 'Kwiaty! Chodź!', 'Flowers! Come!', 'Des fleurs ! Viens !'));
  }
  /* scène 3 : la rue Kuźnicza, la porte numéro 7 (à l'oreille) */
  function toStreet() {
    const T = town(); busy = false; T.lock(false); T.actor('rosa', { free: 1 }); step('d3_street'); objective(OBJ.street());
    line('maya', 'Ulica Kuźnicza! Chodź!', 'Kuźnicza Street! Come!', 'Rue Kuźnicza ! Viens !');
    try { T.goTo('maya', [T.spot('house', 7.4)], 1.5, null); } catch (e) { /* */ }
    reach('house', 6.2, doors, /* la maison est juste après la limite où l'on peut marcher : on déclenche en arrivant au bout de la rue */ () => line('maya', 'Tam! Chodź!', 'Over there! Come!', 'Là-bas ! Viens !'));
  }
  function doors() {
    const T = town(); busy = true; T.lock(true); step('d3_door');
    K.caption(tx('🚪 Kuźnicza Street. Three doors: 5 · 6 · 7. Listen to Maya.', '🚪 Rue Kuźnicza. Trois portes : 5 · 6 · 7. Écoute Maya.'), () => come('maya', 'maya8', neighbour));
  }
  /* scène 4 : personne ; la voisine ; Babcia arrive au bout de la rue */
  function neighbour() {
    const T = town(); T.actor('maya', { free: 1 }); step('d3_door');
    K.caption(tx('✊ Knock, knock… Nobody. The neighbour comes out.', '✊ Toc, toc… Personne. La voisine sort.'), () => { near('brodie', .86); come('brodie', 'brodie1', reunion); });
  }
  function reunion() {
    const T = town(); T.actor('brodie', { free: 1 }); step('d3_babcia'); near('babcia', 1.22); come('babcia', 'babcia1', atHome);
  }
  /* scène 5 : chez Babcia, le thé, la photo, la chambre */
  function atHome() {
    const T = town(); step('d3_home'); if (T.setHour) T.setHour(18.4); T.actor('brodie', { home: 1 }); T.actor('maya', { show: false });
    K.caption(tx('🍵 At Babcia’s. She pours the tea, then takes an old photo from the shelf.', '🍵 Chez Babcia. Elle sert le thé, puis prend une vieille photo sur l’étagère.'), () => talk('babcia', 'babcia2', () => {
      nightPl.next = () => words(WORDS3, tx('Your new words', 'Tes nouveaux mots'), finish3); setTimeout(nightPl, 900); }));
  }
  function finish3() {
    const T = town(), L = A().L(); busy = false; if (T) { T.lock(false); if (T.setHour) T.setHour(null); T.actor('maya', { show: true, home: 1 }); }
    set('step', 'done3'); set('obj', ''); L.met = L.met || {}; L.met.brodie = 1; A().save(); carnet(); refresh();
    if (window.PVAskSignup) PVAskSignup();
    K.caption(tx('🥟 Tomorrow, Babcia teaches you to make pierogi (day 4 is coming soon). Meanwhile, walk around Wrocław!', '🥟 Demain, Babcia t’apprend les pierogi (le jour 4 arrive bientôt). En attendant, promène-toi dans Wrocław !'));
  }

  /* ---------- reprise : où en était-on ? ---------- */
  function resume() {
    const s = st(), T = town(); if (!T || !T.actor) { setTimeout(resume, 400); return; }
    const k = s.step;
    if (k === 'follow') { T.actor('maya', { show: true }); follow(); return; }
    if (k === 'rynek' || k === 'dwarfs' || k === 'hungry') { hungry(); return; } /* 'dwarfs' : ancienne sauvegarde */
    if (k === 'bakery' || k === 'tom') { set('step', 'bakery'); objective(OBJ.bakery()); return; }
    if (k === 'done') { rev(WORDS, day2); return; } if (k === 'd2_morning') { day2(); return; }
    if (k === 'd2_station') { T.actor('maya', { show: true }); toStation(); return; }
    if (k === 'd2_town' || k === 'd2_counter') { T.actor('maya', { show: true }); toTownhall(); return; }
    if (k === 'd2_card') { T.actor('maya', { show: true }); postcard(); return; } /* (04/12) avant : on sautait la carte postale de Babcia */
    if (k === 'd2_milk' || k === 'd2_pierogi') { T.actor('maya', { show: true }); evening(); return; }
    if (k === 'done2') { rev(WORDS2, day3); return; } if (k === 'd3_morning') { day3(); return; }
    if (k === 'd3_flowers') { T.actor('maya', { show: true }); toFlorist(); return; }
    if (k === 'd3_street') { T.actor('maya', { show: true }); toStreet(); return; }
    if (k === 'd3_door' || k === 'd3_babcia' || k === 'd3_home') { T.actor('maya', { show: true }); toStreet(); return; }
    station();
  }

  /* ---------- branchements sur PVStory ---------- */
  const base = Object.assign({}, S);
  const live = () => ON() && st() && st().step !== 'done3'; /* (07/12) le jour 3 enchaîne après « done2 » ; (04/12) « done » = fin du jour 1, le jour 2 enchaîne */
  S.boot = function () {
    if (!ON()) return base.boot();
    K.ui(); const s = st();
    if (!s) { A().L().dayPl = { step: 'station' }; A().save(); station(); return true; }
    if (s.step === 'done3') { carnet(); return false; }
    resume(); carnet(); return true;
  };
  S.active = () => ON() ? !!live() : base.active();
  S.busy = () => ON() ? busy : base.busy();
  S.carnet = () => ON() ? carnet() : base.carnet();
  S.dlgEnd = id => { if (ON() && after) { const f = after; after = null; setTimeout(f, 250); return; } base.dlgEnd(id); };
  S.choose = o => ON() ? null : base.choose(o);
  S.has = k => ON() ? false : base.has(k);
  S.marks = () => { if (!ON()) return base.marks(); const s = st() || {}; return ['follow', 'rynek', 'hungry', 'd2_town', 'd2_milk', 'd3_flowers', 'd3_street'].includes(s.step) ? ['maya'] : []; };
  S.shopMarks = () => { if (!ON()) return base.shopMarks(); const s = st() || {}; return s.step === 'bakery' ? ['bakeryShop'] : s.step === 'd2_town' ? ['townhall'] : s.step === 'd2_milk' ? ['milkbar'] : s.step === 'd3_flowers' ? ['florist'] : []; };
  S.sign = () => ON() ? null : base.sign();
  S.npc = id => {
    if (!ON()) return base.npc(id);
    const s = st(); if (!s || s.step === 'done3') return false;
    if (busy) return true;
    if (id === 'baker' && (s.step === 'bakery' || s.step === 'tom')) { tom(); return true; }
    if (id === 'maya') { if (/^d3_/.test(s.step)) line('maya', 'Chodź!', 'Come!', 'Viens !'); else if (/^d2_/.test(s.step)) line('maya', 'Szybko!', 'Quick!', 'Vite !'); else line('maya', 'Chodź!', 'Come!', 'Viens !'); return true; }
    return false;
  };
  S.bakerTalk = () => ON() ? (live() ? S.npc('baker') : false) : base.bakerTalk();
  S.obj = (id, obj) => {
    if (!ON()) return base.obj(id, obj);
    return false; /* krasnale : collection libre, comme hors histoire */
  };
  S.place = p => { if (!ON()) return base.place(p); const s = st(); if (p === 'bakery' && s && (s.step === 'bakery' || s.step === 'tom')) { tom(); return true; } return !!live(); };
  S.remind = () => ON() ? false : base.remind();
  S.restart = all => { if (ON() && !all) { A().L().dayPl = null; A().save(); location.reload(); return; } base.restart(all); };
  /* (04/12) tests : PVDay.go('hungry') etc. */
  window.PVDay = { st, go: k => { set('step', k); resume(); }, D, WORDS, WORDS2, WORDS3, words };
})();
