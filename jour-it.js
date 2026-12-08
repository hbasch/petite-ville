/* Chatterville · Florence (italien, niveau intermédiaire) : prototype du chapitre 1 de « Il registro », « La bottega ». (08/12)
   Script : SCRIPTS-A-VALIDER.md, partie 5. Différences avec les épisodes débutants :
   - le texte italien est affiché d'office, la traduction est à la demande (bouton de traduction de la bulle) ;
   - on répond par des phrases entières, avec des nuances (Lei / tu, s'excuser ou se justifier) qui changent la réaction ;
   - on lit de vrais documents (le registre de 1944, le carnet d'Ines) : toucher une ligne la traduit et la lit ;
   - style graphique « carnet d'aquarelle » (body.carnet-it, style.css ; couleurs lavées dans town.js).
   Ines est jouée par le modèle de Mrs Brodie, Giulia par celui de Maya. Pas de voix enregistrées : synthèse du navigateur (it-IT).
   Personnages et lieux inventés (Villa Lanciotti, San Vettore), inspirés de faits réels : les œuvres des Offices cachées
   dans les villas du Chianti en 1944, la crue de l'Arno en 1966 et les « angeli del fango ». L'état est dans L.dayIt. */
(function () {
  const S = window.PVStory; if (!S) return;
  const A = () => window.PVA, K = S._k, $ = id => document.getElementById(id);
  const ON = () => !/[?&]enligne\b/.test(location.search) && A() && A().t && A().t() === 'it';
  const st = () => A().L().dayIt || null;
  const set = (k, v) => { const L = A().L(); L.dayIt = L.dayIt || {}; L.dayIt[k] = v; A().save(); };
  const town = () => A().town();
  const tx = (en, fr) => ((A().ui && A().ui()) || 'en') === 'fr' ? fr : en;
  let busy = false, after = null, iv = 0;
  /* une réplique du joueur : la phrase italienne, sa traduction, la suite ; tip = la remarque si c'est maladroit */
  const R = (t, en, fr, to, tip) => Object.assign({ t, tr: { en, fr }, to }, tip ? { tip: { en: tip[0], fr: tip[1] } } : {});
  const O = (t, e, en, fr, to) => ({ t, tr: { en: e + ' ' + en, fr: e + ' ' + fr }, to, pl: 0 });
  const D = {
    giulia1: { n: {
      start: ['Ciao! Sei qui per l’annuncio della legatoria? Io sono Giulia: studio all’Archivio di Stato e il sabato do una mano a Ines.', 'Hi! Are you here for the bookbinder’s ad? I’m Giulia: I study at the State Archives and on Saturdays I help Ines.', 'Salut ! Tu viens pour l’annonce de l’atelier de reliure ? Moi c’est Giulia : j’étudie aux Archives d’État et le samedi je donne un coup de main à Ines.', 'a'],
      lei: ['Ah, no, dammi del tu! Ho ventiquattro anni. La signora Ferri è Ines, la mia capa.', 'Oh no, call me “tu”! I’m twenty-four. Mrs Ferri is Ines, my boss.', 'Ah non, tutoie-moi ! J’ai vingt-quatre ans. Madame Ferri, c’est Ines, ma patronne.', 'a2'],
      n2: ['Ti avverto: Ines è bravissima, ma non è facile. Dalle del Lei e non toccare niente senza chiedere. Vieni, la bottega è da questa parte.', 'A warning: Ines is brilliant, but she isn’t easy. Use “Lei” with her and don’t touch anything without asking. Come, the workshop is this way.', 'Je te préviens : Ines est très douée, mais elle n’est pas facile. Vouvoie-la et ne touche à rien sans demander. Viens, l’atelier est par là.', 'b'],
      end: ['Andiamo!', 'Let’s go!', 'On y va !'] },
      o: { a: [R('Sì, sono io. Piacere, Giulia!', 'Yes, that’s me. Nice to meet you, Giulia!', 'Oui, c’est moi. Enchanté(e), Giulia !', 'n2'),
          R('Sì. Lei è la signora Ferri?', 'Yes. Are you Mrs Ferri?', 'Oui. Vous êtes Madame Ferri ?', 'lei', ['Giulia is young and speaks to you with “tu”: you can answer with “tu”.', 'Giulia est jeune et te tutoie : tu peux la tutoyer aussi.'])],
        a2: [R('Scusa! Piacere, Giulia.', 'Sorry! Nice to meet you, Giulia.', 'Pardon ! Enchanté(e), Giulia.', 'n2')],
        b: [R('D’accordo, ti seguo.', 'All right, I’ll follow you.', 'D’accord, je te suis.', 'END')] } },
    ines1: { n: {
      start: ['Buongiorno. Lei è l’apprendista? È in ritardo di dieci minuti.', 'Good morning. Are you the apprentice? You are ten minutes late.', 'Bonjour. Vous êtes l’apprenti(e) ? Vous avez dix minutes de retard.', 'a'],
      tu: ['«Ciao»? Ci conosciamo da trenta secondi. Diamoci del Lei, per ora.', '“Ciao”? We met thirty seconds ago. Let’s keep to “Lei” for now.', '« Ciao » ? On se connaît depuis trente secondes. Vouvoyons-nous, pour l’instant.', 'a2'],
      scusa: ['Le strade di Firenze sono le stesse dal Trecento. Sono gli apprendisti che cambiano.', 'The streets of Florence have been the same since the fourteenth century. It’s the apprentices who change.', 'Les rues de Florence n’ont pas changé depuis le XIVe siècle. Ce sont les apprentis qui changent.', 'a3'],
      n2: ['Va bene. Qui non si corre: un libro bagnato si asciuga in settimane, non in ore. Mi passi la carta assorbente, per favore. È sullo scaffale, sotto i barattoli di colla.', 'All right. Nobody rushes here: a wet book dries in weeks, not hours. Pass me the blotting paper, please. It’s on the shelf, under the glue jars.', 'Bon. Ici, on ne court pas : un livre mouillé sèche en des semaines, pas en des heures. Passez-moi le papier buvard, s’il vous plaît. Il est sur l’étagère, sous les pots de colle.', 'b'],
      no1: ['Questa è la colla. Ho detto: sotto i barattoli.', 'This is the glue. I said: under the jars.', 'Ça, c’est la colle. J’ai dit : sous les pots.', 'b'],
      no2: ['Pergamena? Per carità, quella costa più di Lei. Sotto i barattoli.', 'Parchment? Heavens, that costs more than you do. Under the jars.', 'Du parchemin ? Grands dieux, ça coûte plus cher que vous. Sous les pots.', 'b'],
      n3: ['Esatto. Ora guardi questo. È un registro: è stato nell’acqua dell’Arno nel 1966, poi in una scatola per sessant’anni. Le prime pagine si leggono ancora.', 'Exactly. Now look at this. It’s a ledger: it was in the water of the Arno in 1966, then in a box for sixty years. The first pages can still be read.', 'Exactement. Maintenant, regardez ceci. C’est un registre : il a été dans l’eau de l’Arno en 1966, puis dans une boîte pendant soixante ans. Les premières pages se lisent encore.', 'c'],
      why: ['Perché nessuno aveva tempo. O perché qualcuno non voleva che si leggesse. Non lo so.', 'Because nobody had time. Or because someone didn’t want it to be read. I don’t know.', 'Parce que personne n’avait le temps. Ou parce que quelqu’un ne voulait pas qu’on le lise. Je ne sais pas.', 'c2'],
      n4: ['Lo legga Lei. Se capisce quello che c’è scritto, il posto è Suo.', 'You read it. If you understand what’s written, the job is yours.', 'Lisez-le vous-même. Si vous comprenez ce qui est écrit, la place est à vous.', 'd'],
      end: ['Con calma.', 'Take your time.', 'Prenez votre temps.'] },
      o: { a: [R('Buongiorno, signora. Mi scusi, non trovavo la strada.', 'Good morning, madam. I’m sorry, I couldn’t find the way.', 'Bonjour, madame. Excusez-moi, je ne trouvais pas le chemin.', 'n2'),
          R('Ciao Ines! Scusa, non trovavo la strada.', 'Hi Ines! Sorry, I couldn’t find the way.', 'Salut Ines ! Pardon, je ne trouvais pas le chemin.', 'tu', ['Ines is older and doesn’t know you: in Italian you say “Lei” to her (formal you).', 'Ines est plus âgée et ne te connaît pas : en italien, on lui dit « Lei » (on la vouvoie).']),
          R('Non è colpa mia: le strade qui sono un labirinto.', 'It’s not my fault: the streets here are a maze.', 'Ce n’est pas ma faute : les rues ici sont un labyrinthe.', 'scusa')],
        a2: [R('Mi scusi, signora. Non trovavo la strada.', 'I’m sorry, madam. I couldn’t find the way.', 'Excusez-moi, madame. Je ne trouvais pas le chemin.', 'n2')],
        a3: [R('Ha ragione. Mi scusi.', 'You’re right. I’m sorry.', 'Vous avez raison. Excusez-moi.', 'n2')],
        b: [O('La colla', '🫙', 'The glue', 'La colle', 'no1'), O('La carta assorbente', '🧻', 'The blotting paper', 'Le papier buvard', 'n3'), O('La pergamena', '📜', 'The parchment', 'Le parchemin', 'no2')],
        c: [R('Che cosa c’è scritto?', 'What does it say?', 'Qu’est-ce qui est écrit ?', 'n4'), R('Perché sessant’anni in una scatola?', 'Why sixty years in a box?', 'Pourquoi soixante ans dans une boîte ?', 'why')],
        c2: [R('Che cosa c’è scritto?', 'What does it say?', 'Qu’est-ce qui est écrit ?', 'n4')],
        d: [R('Ci provo.', 'I’ll give it a try.', 'J’essaie.', 'END')] } },
    ines2: { n: {
      start: ['Allora? Che cosa ha capito?', 'So? What did you understand?', 'Alors ? Qu’est-ce que vous avez compris ?', 'a'],
      no1: ['No. Rilegga: nessuno ha bruciato niente.', 'No. Read it again: nobody burned anything.', 'Non. Relisez : personne n’a rien brûlé.', 'a'],
      no2: ['Dove lo scrive, questo? Non inventi.', 'Where does he write that? Don’t make things up.', 'Où est-ce qu’il écrit ça ? N’inventez pas.', 'a'],
      n2: ['Esatto. La cassa numero diciassette. E in fondo c’è una riga cancellata. Sotto l’inchiostro si legge solo un nome: San Vettore.', 'Exactly. Crate number seventeen. And at the bottom there’s a crossed-out line. Under the ink you can only read one name: San Vettore.', 'Exactement. La caisse numéro dix-sept. Et en bas, il y a une ligne rayée. Sous l’encre, on ne lit qu’un nom : San Vettore.', 'b'],
      n3: ['Un paese del Chianti, a un’ora da qui. La villa è lì. Il posto è Suo: torni lunedì alle otto. Puntuale.', 'A village in the Chianti, an hour from here. The villa is there. The job is yours: come back on Monday at eight. On time.', 'Un village du Chianti, à une heure d’ici. La villa est là-bas. La place est à vous : revenez lundi à huit heures. À l’heure.', 'c'],
      evade: ['Lunedì. Alle otto.', 'Monday. At eight.', 'Lundi. À huit heures.', 'c2'],
      end: ['Arrivederci.', 'Goodbye.', 'Au revoir.'] },
      o: { a: [R('I soldati hanno bruciato tutti i quadri.', 'The soldiers burned all the paintings.', 'Les soldats ont brûlé tous les tableaux.', 'no1'),
          R('Il custode ha offerto il vino al comandante e le casse sono rimaste chiuse. Ma il giorno dopo ne manca una.', 'The caretaker offered wine to the commander and the crates stayed closed. But the next day one is missing.', 'Le gardien a offert du vin au commandant et les caisses sont restées fermées. Mais le lendemain, il en manque une.', 'n2'),
          R('Il custode ha venduto i quadri ai soldati.', 'The caretaker sold the paintings to the soldiers.', 'Le gardien a vendu les tableaux aux soldats.', 'no2')],
        b: [R('Che cos’è San Vettore?', 'What is San Vettore?', 'C’est quoi, San Vettore ?', 'n3')],
        c: [R('Grazie, signora. A lunedì, alle otto.', 'Thank you, madam. See you Monday, at eight.', 'Merci, madame. À lundi, à huit heures.', 'END'),
          R('Mi scusi… Lei come ha trovato questo registro?', 'Excuse me… how did you find this ledger?', 'Excusez-moi… comment avez-vous trouvé ce registre ?', 'evade')],
        c2: [R('A lunedì, signora.', 'See you Monday, madam.', 'À lundi, madame.', 'END')] } }
  };
  const WHO = { maya: 'Giulia', brodie: 'Ines' };
  /* ---------- les documents : chaque ligne [italien, anglais, français] ; null = ligne vide ---------- */
  const REG = { title: ['Registro della Villa Lanciotti', 'The Villa Lanciotti ledger', 'Le registre de la Villa Lanciotti'], hand: 1, lines: [
    ['Villa Lanciotti, San Vettore. 18 luglio 1944.', 'Villa Lanciotti, San Vettore. 18 July 1944.', 'Villa Lanciotti, San Vettore. 18 juillet 1944.'],
    ['Stamani arrivarono i soldati tedeschi, una ventina, con due camion.', 'This morning the German soldiers arrived, about twenty of them, with two lorries.', 'Ce matin sont arrivés les soldats allemands, une vingtaine, avec deux camions.'],
    ['Il comandante volle vedere le casse nel salone.', 'The commander wanted to see the crates in the drawing room.', 'Le commandant a voulu voir les caisses dans le salon.'],
    ['Gli dissi che erano quadri vecchi, di poco valore, e che i padroni erano a Firenze.', 'I told him they were old paintings of little value, and that the owners were in Florence.', 'Je lui ai dit que c’étaient de vieux tableaux sans grande valeur, et que les maîtres étaient à Florence.'],
    ['Non mi credette.', 'He didn’t believe me.', 'Il ne m’a pas cru.'],
    ['Allora aprii il vino buono, quello del ’38, e restammo a parlare fino a sera, di vigne e di figli.', 'So I opened the good wine, the ’38, and we stayed talking until evening, about vineyards and children.', 'Alors j’ai ouvert le bon vin, celui de 38, et nous sommes restés à parler jusqu’au soir, de vignes et d’enfants.'],
    ['Le casse rimasero chiuse, tutte e quarantadue.', 'The crates stayed closed, all forty-two of them.', 'Les caisses sont restées fermées, toutes les quarante-deux.'],
    null,
    ['19 luglio 1944.', '19 July 1944.', '19 juillet 1944.'],
    ['I soldati sono ripartiti all’alba. Ho ricontato le casse: quarantuno.', 'The soldiers left again at dawn. I counted the crates again: forty-one.', 'Les soldats sont repartis à l’aube. J’ai recompté les caisses : quarante et une.'],
    ['Manca la numero 17, la più piccola, con la Madonna su tavola.', 'Number 17 is missing, the smallest one, with the Madonna on a wooden panel.', 'Il manque la numéro 17, la plus petite, celle de la Vierge peinte sur bois.'],
    ['Di notte non è entrato nessuno: le chiavi le avevo io.', 'Nobody came in during the night: I had the keys.', 'Personne n’est entré pendant la nuit : c’est moi qui avais les clés.'],
    ['~ ~ ~ ~ ~ ~ ~ San Vettore ~ ~ ~ ~', '(a crossed-out line: only “San Vettore” can be read)', '(une ligne rayée : on ne lit que « San Vettore »)', 'del']
  ], q: [
    ['Quante casse c’erano nel salone il 18 luglio?', 'How many crates were in the drawing room on 18 July?', 'Combien de caisses y avait-il dans le salon le 18 juillet ?', ['Quarantuno', 'Quarantadue', 'Diciassette'], 1, 6],
    ['Che cosa fece il custode per proteggere le casse?', 'What did the caretaker do to protect the crates?', 'Qu’a fait le gardien pour protéger les caisses ?', ['Nascose le chiavi', 'Chiamò i padroni a Firenze', 'Offrì il vino al comandante'], 2, 5],
    ['Quale cassa manca il 19 luglio?', 'Which crate is missing on 19 July?', 'Quelle caisse manque le 19 juillet ?', ['La più grande', 'La numero 17, con una Madonna', 'La numero 42'], 1, 10]
  ] };
  const QUAD = { title: ['Dal quaderno di Ines · 1', 'From Ines’s notebook · 1', 'Le carnet d’Ines · 1'], lines: [
    ['Il 4 novembre 1966 pioveva da giorni. Avevo diciannove anni e studiavo lettere.', 'On 4 November 1966 it had been raining for days. I was nineteen and I was studying literature.', 'Le 4 novembre 1966, il pleuvait depuis des jours. J’avais dix-neuf ans et j’étudiais les lettres.'],
    ['La mattina dopo, l’Arno era dentro la città: nelle strade, nelle botteghe, nella Biblioteca Nazionale.', 'The next morning the Arno was inside the city: in the streets, in the workshops, in the National Library.', 'Le lendemain matin, l’Arno était dans la ville : dans les rues, dans les ateliers, à la Bibliothèque nationale.'],
    ['Ci andai con due amiche. Non c’era luce, c’era solo fango, e un odore di nafta che non ho più dimenticato.', 'I went there with two friends. There was no light, only mud, and a smell of fuel oil I have never forgotten.', 'J’y suis allée avec deux amies. Il n’y avait pas de lumière, seulement de la boue, et une odeur de mazout que je n’ai jamais oubliée.'],
    ['Passavamo i libri di mano in mano, come mattoni, fino alla strada. Nessuno sapeva il nome degli altri.', 'We passed the books from hand to hand, like bricks, out to the street. Nobody knew the others’ names.', 'Nous passions les livres de main en main, comme des briques, jusqu’à la rue. Personne ne connaissait le nom des autres.'],
    ['Ci chiamavano gli angeli del fango. Io mi sentivo tutto, tranne che un angelo.', 'They called us the mud angels. I felt like anything but an angel.', 'On nous appelait les anges de la boue. Je me sentais tout, sauf un ange.'],
    ['Quella sera, in mezzo ai libri della biblioteca, trovai un registro che non era della biblioteca.', 'That evening, among the library’s books, I found a ledger that did not belong to the library.', 'Ce soir-là, au milieu des livres de la bibliothèque, j’ai trouvé un registre qui n’appartenait pas à la bibliothèque.'],
    ['Lo misi sotto il cappotto. Ancora oggi non so dire perché.', 'I put it under my coat. Even today I can’t say why.', 'Je l’ai mis sous mon manteau. Aujourd’hui encore, je ne saurais pas dire pourquoi.']
  ] };
  /* ce qu'on a pratiqué : [italien, emoji, anglais, français] */
  const WORDS = [['Lei / tu', '🎩', '“you”, formal / familiar', 'vous / tu'], ['mi scusi', '🙇', 'excuse me (formal)', 'excusez-moi'], ['in ritardo', '⏰', 'late', 'en retard'], ['la carta assorbente', '🧻', 'blotting paper', 'le papier buvard'],
    ['il registro', '📒', 'the ledger', 'le registre'], ['la cassa', '📦', 'the crate', 'la caisse'], ['il custode', '🗝️', 'the caretaker', 'le gardien'], ['arrivarono', '🚚', 'they arrived (written past)', 'ils arrivèrent'],
    ['volle', '👀', 'he wanted (written past)', 'il voulut'], ['dissi', '💬', 'I said (written past)', 'je dis'], ['rimasero', '🔒', 'they stayed (written past)', 'elles restèrent'], ['il fango', '🟤', 'the mud', 'la boue']];

  function talk(who, key, cb) {
    const d = D[key], nodes = {}, opts = {};
    Object.keys(d.n).forEach(k => { const v = d.n[k]; nodes[k] = [v[0], { en: v[1], fr: v[2] }, v[3]]; });
    Object.keys(d.o).forEach(k => { opts[k] = d.o[k].map(o => Object.assign({}, o)); });
    after = cb || null; A().openStory(who, WHO[who] || who, { nodes, opts }, 1);
    /* niveau intermédiaire : le texte italien d'abord, la traduction à la demande */
    const dl = $('dlg'); if (dl) dl.classList.remove('tr');
  }
  function line(who, it, en, fr) { A().line(who, it, tx(en, fr)); }
  function carnet() {
    K.ui(); const s = st(), nb = $('carnet'); if (!nb) return;
    const on = !!(s && s.step && s.step !== 'done' && s.obj);
    document.body.classList.toggle('story-on', on);
    if (!on) { nb.classList.add('hidden'); return; }
    $('carnetTxt').textContent = s.obj; $('carnetCoins').innerHTML = ''; $('carnetSide').classList.add('hidden'); $('carnetMail').classList.add('hidden');
    nb.classList.remove('hidden');
  }
  function refresh() { try { A().refreshMarkers(); } catch (e) { /* */ } }
  function objective(t) { const ch = (st() || {}).obj !== t; set('obj', t); carnet(); if (ch) { K.carnetOpen(true, 5500); if (window.PVSFX) PVSFX('step'); } refresh(); }
  function step(k) { set('step', k); refresh(); }
  const come = (id, key, cb) => { const T = town(); const go = () => { if (!T.approach(id, () => talk(id, key, cb), true)) setTimeout(go, 300); }; setTimeout(go, 400); };
  const L3 = l => tx(l[1], l[2]);

  /* ---------- lecture d'un document : toucher une ligne la traduit et la lit ; puis les questions ---------- */
  function doc(d, next) {
    K.ui(); const c = $('stCard'); c.innerHTML = '';
    const box = document.createElement('div'); box.className = 'stBox itDoc' + (d.hand ? ' hand' : '');
    const h = document.createElement('h2'); h.textContent = d.title[0];
    const sub = document.createElement('p'); sub.className = 'itHelp'; sub.textContent = tx('Read at your own pace. Tap a line you don’t understand: it is read aloud and translated.', 'Lis à ton rythme. Touche une ligne que tu ne comprends pas : elle est lue et traduite.');
    const page = document.createElement('div'); page.className = 'itPage'; const rows = [];
    d.lines.forEach(l => {
      if (!l) { page.appendChild(document.createElement('br')); rows.push(null); return; }
      const p = document.createElement('p'); p.className = 'itL' + (l[3] === 'del' ? ' del' : '');
      const s1 = document.createElement('span'); s1.textContent = l[0]; const s2 = document.createElement('small'); s2.className = 'itTr'; s2.textContent = L3(l);
      p.append(s1, s2); p.onclick = () => { p.classList.toggle('open'); if (p.classList.contains('open') && window.PVSay && l[3] !== 'del') PVSay(l[0], 'brodie'); };
      page.appendChild(p); rows.push(p);
    });
    const foot = document.createElement('div'); foot.className = 'itQ';
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = d.q ? tx('I’ve read it', 'J’ai lu') : tx('Continue', 'Continuer');
    ok.onclick = () => { if (!d.q) { c.classList.add('hidden'); next(); return; } ok.remove(); ask(0); };
    function ask(i) {
      if (i >= d.q.length) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = tx('Go and answer Ines', 'Aller répondre à Ines'); b.onclick = () => { c.classList.add('hidden'); next(); }; foot.innerHTML = ''; foot.appendChild(b); return; }
      const [qi, qen, qfr, ch, good, row] = d.q[i]; foot.innerHTML = '';
      const qp = document.createElement('p'); qp.className = 'itAsk'; qp.innerHTML = '<b></b><small></small>'; qp.querySelector('b').textContent = (i + 1) + '/' + d.q.length + ' · ' + qi; qp.querySelector('small').textContent = tx(qen, qfr);
      const grid = document.createElement('div'); grid.className = 'itCh';
      ch.forEach((t, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = t;
        b.onclick = () => { if (k === good) { b.classList.add('ok'); if (window.PVSFX) PVSFX('step'); setTimeout(() => ask(i + 1), 700); }
          else { b.classList.add('ko'); const r = rows[row]; if (r) { r.classList.add('hint'); r.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => r.classList.remove('hint'), 2600); } } };
        grid.appendChild(b); });
      foot.append(qp, grid);
    }
    foot.appendChild(ok); box.append(h, sub, page, foot); c.appendChild(box); c.classList.remove('hidden'); c.scrollTop = 0;
  }
  function words(next) {
    K.ui(); const c = $('stCard'); c.innerHTML = '';
    const box = document.createElement('div'); box.className = 'stBox plWords';
    const h = document.createElement('h2'); h.textContent = tx('What you practised', 'Ce que tu as pratiqué'); const p = document.createElement('p');
    p.textContent = tx('Written Italian tells the past with the “passato remoto” (arrivarono, volle, dissi). In speech, people use “sono arrivati”, except in Tuscany, where the old form is still alive. Tap a word to hear it.', 'À l’écrit, l’italien raconte le passé au « passato remoto » (arrivarono, volle, dissi). À l’oral, on dit « sono arrivati », sauf en Toscane, où la vieille forme est encore vivante. Touche un mot pour l’entendre.');
    const grid = document.createElement('div'); grid.className = 'plwGrid';
    WORDS.forEach(([w, e, en, fr]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'plw'; b.innerHTML = '<i></i><b></b><small></small>';
      b.querySelector('i').textContent = e; b.querySelector('b').textContent = w; b.querySelector('small').textContent = tx(en, fr); b.onclick = () => { if (window.PVSay) PVSay(w.replace(' / ', ', '), 'brodie'); }; grid.appendChild(b); });
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = tx('Continue', 'Continuer'); ok.onclick = () => { c.classList.add('hidden'); next(); };
    box.append(h, p, grid, ok); c.appendChild(box); c.classList.remove('hidden');
  }

  /* scène 1 : l'arrivée, Giulia */
  function station() {
    const T = town(); if (!T || !T.actor || !T.approach) { setTimeout(station, 400); return; }
    busy = true; T.lock(true); if (T.placeAtStation) T.placeAtStation(); step('station');
    setTimeout(() => K.caption(tx('🚆 Florence, the Oltrarno district. You answered a small ad: “Bookbinding workshop seeks apprentice. Patience required.”', '🚆 Florence, quartier de l’Oltrarno. Tu as répondu à une petite annonce : « Atelier de reliure cherche apprenti. Patience exigée. »'), () => {
      T.actor('maya', { show: true }); const q = T.mePos(), d = Math.hypot(q.x, q.z) || 1, k = Math.max(0, d - 4.5) / d; T.actor('maya', { at: [q.x * k, q.z * k] }); come('maya', 'giulia1', follow); }), 1500);
  }
  /* scène 2 : suivre Giulia jusqu'à la legatoria */
  function follow() {
    const T = town(); busy = false; T.lock(false); T.actor('maya', { free: 1 }); step('follow'); objective(tx('📚 Follow Giulia to the LEGATORIA FERRI', '📚 Suis Giulia jusqu’à la LEGATORIA FERRI'));
    let sp; try { sp = T.spot('bookshop', 8.6); T.goTo('maya', [T.spot('bookshop', 7.2)], 1.5, null); } catch (e) { /* */ }
    let last = Date.now(); clearInterval(iv);
    iv = setInterval(() => { if (busy || !sp) return; const q = T.mePos();
      if (Math.hypot(q.x - sp[0], q.z - sp[1]) < 3.4) { clearInterval(iv); bottega(); }
      else if (Date.now() - last > 15000) { last = Date.now(); line('maya', 'Di qua! La legatoria è laggiù.', 'This way! The workshop is over there.', 'Par ici ! L’atelier est là-bas.'); } }, 400);
  }
  /* scène 3 : Ines, le buvard, le registre */
  function bottega() {
    const T = town(); if (busy) return; busy = true; T.lock(true); step('bottega'); T.actor('brodie', { show: true });
    come('brodie', 'ines1', () => { step('reading'); doc(REG, answer); });
  }
  function answer() { step('answer'); talk('brodie', 'ines2', notebook); } /* Ines est déjà à côté (approach « stay ») : on lui reparle directement */
  function notebook() {
    const T = town(); step('evening'); if (T && T.setHour) T.setHour(20);
    K.caption(tx('🌙 That night, in your room, you open the small notebook Ines slipped into your bag without a word.', '🌙 Le soir, dans ta chambre, tu ouvres le petit carnet qu’Ines a glissé dans ton sac sans rien dire.'), () => doc(QUAD, () => words(finish)));
  }
  function finish() {
    const T = town(), L = A().L(); busy = false; if (T) { T.lock(false); if (T.setHour) T.setHour(null); T.actor('maya', { free: 1 }); T.actor('brodie', { free: 1 }); }
    set('step', 'done'); set('obj', ''); L.firstWin = 1; L.met = L.met || {}; L.met.maya = 1; L.met.brodie = 1; A().save(); carnet(); refresh();
    if (window.PVAskSignup) PVAskSignup();
    K.caption(tx('📒 Ines took the ledger from the flood in 1966, and has kept it ever since. Why give it to you today? (Chapter 2, “The ledger”, coming soon)', '📒 Ines a pris le registre dans la crue de 1966, et l’a gardé depuis. Pourquoi te le confier aujourd’hui ? (Chapitre 2, « Le registre », bientôt)'));
  }
  function resume() {
    const s = st(), T = town(); if (!T || !T.actor) { setTimeout(resume, 400); return; }
    if (s.step === 'follow' || s.step === 'bottega') { T.actor('maya', { show: true }); follow(); return; }
    if (s.step === 'reading' || s.step === 'answer') { T.actor('brodie', { show: true }); busy = true; T.lock(true); doc(REG, answer); return; }
    if (s.step === 'evening') { busy = true; notebook(); return; }
    station();
  }

  const base = Object.assign({}, S);
  const live = () => ON() && st() && st().step !== 'done';
  if (/[?&]italia\b/.test(location.search)) document.body.classList.add('carnet-it');
  if (/[?&]nopapier\b/.test(location.search)) document.body.classList.add('nopaper');
  S.boot = function () {
    if (!ON()) return base.boot();
    document.body.classList.add('carnet-it'); K.ui(); const s = st();
    if (!s) { A().L().dayIt = { step: 'station' }; A().save(); station(); return true; }
    if (s.step === 'done') { carnet(); return false; }
    resume(); carnet(); return true;
  };
  S.active = () => ON() ? !!live() : base.active();
  S.busy = () => ON() ? busy : base.busy();
  S.carnet = () => ON() ? carnet() : base.carnet();
  S.dlgEnd = id => { if (ON() && after) { const f = after; after = null; setTimeout(f, 250); return; } base.dlgEnd(id); };
  S.choose = o => ON() ? null : base.choose(o);
  S.has = k => ON() ? false : base.has(k);
  S.marks = () => { if (!ON()) return base.marks(); const s = st() || {}; return s.step === 'follow' ? ['maya'] : []; };
  S.shopMarks = () => { if (!ON()) return base.shopMarks(); const s = st() || {}; return s.step === 'follow' ? ['bookshop'] : []; };
  S.sign = () => ON() ? null : base.sign();
  S.npc = id => {
    if (!ON()) return base.npc(id);
    const s = st(); if (!s || s.step === 'done') return false;
    if (busy) return true;
    if (id === 'brodie' && s.step === 'follow') { clearInterval(iv); bottega(); return true; }
    if (id === 'maya') { line('maya', 'Di qua!', 'This way!', 'Par ici !'); return true; }
    return false;
  };
  S.bakerTalk = () => ON() ? false : base.bakerTalk();
  S.obj = (id, obj) => ON() ? false : base.obj(id, obj);
  S.place = p => ON() ? !!live() : base.place(p);
  S.remind = () => ON() ? false : base.remind();
  S.restart = all => { if (ON() && !all) { A().L().dayIt = null; A().save(); location.reload(); return; } base.restart(all); };
  window.PVDayIt = { st, go: k => { set('step', k); resume(); }, D, REG, QUAD, WORDS };
})();
