/* Chatterville · Édimbourg, chapitre 3 « La fête d'Arthur » (08/12). Script : SCRIPTS-A-VALIDER.md, partie 1 (version A, choisie le 7/12).
   Crane dit qu'Arthur lui a vendu la maison un vendredi 14 mars. Tom propose une fête chez Arthur : on demande à chacun quand il est libre,
   on barre les jours sur un calendrier (il ne reste que vendredi), on compose l'invitation, et à la fête les souvenirs montrent qu'Arthur
   était à l'hôpital ce jour-là. En texte seulement : pas encore de voix. État dans la progression du joueur (L.ch3).
   Se branche sur les crochets de PVStory, après les autres histoires. Chargé seulement utile quand on apprend l'anglais. */
(function () {
  const S = window.PVStory; if (!S) return;
  const A = () => window.PVA, K = S._k, $ = id => document.getElementById(id);
  const EN = () => A().t && A().t() === 'en';
  const st = () => A().L().ch3 || null;
  const set = (k, v) => { const L = A().L(); L.ch3 = L.ch3 || {}; L.ch3[k] = v; A().save(); };
  const town = () => A().town();
  const tx = (en, fr) => ((A().ui && A().ui()) || 'fr') === 'fr' ? fr : en;
  let busy = false, after = null;
  const live = () => EN() && st() && st().step && st().step !== 'done';
  const N = (t, fr, to) => [t, { en: t, fr }, to];
  const O = (t, fr, to) => ({ t, tr: { en: t, fr }, to });
  const WHO = { crane: 'Mr Crane', tom: 'Tom', rosa: 'Rosa', leo: 'Leo', brodie: 'Mrs Brodie', okafor: 'Mr Okafor', sam: 'Sam', pemberton: 'Mr Pemberton' };
  const D = {
    crane1: { n: {
      start: N('Good morning! I’m Mr Crane. Arthur sold me his house. Look!', 'Bonjour ! Je suis Mr Crane. Arthur m’a vendu sa maison. Regardez !', 'a'),
      n2: N('Here: “Arthur Mackenzie. Friday 14th March, 3 pm.” He signed it in this house. I was there. So, when did he sign?', 'Ici : « Arthur Mackenzie. Vendredi 14 mars, 15 h. » Il a signé dans cette maison. J’y étais. Alors, quand a-t-il signé ?', 'b'),
      no1: N('No, no. Read the paper again: Friday the fourteenth of March.', 'Non, non. Relisez le papier : vendredi 14 mars.', 'b'),
      n3: N('Exactly. Friday the fourteenth of March, at three o’clock. This is Finn, my assistant.', 'Exactement. Vendredi 14 mars, à trois heures. Voici Finn, mon assistant.', 'c'),
      n4: N('Nonsense! Finn was with me all day. See you at the town hall. The house is mine!', 'Sottises ! Finn était avec moi toute la journée. Rendez-vous à la mairie. La maison est à moi !', 'd'),
      n5: N('Charming. See you at the town hall. The house is mine!', 'Charmant. Rendez-vous à la mairie. La maison est à moi !', 'd'),
      end: N('Come, Duke!', 'Viens, Duke !') },
      o: { a: [O('Show me the paper.', 'Montrez-moi le papier.', 'n2')],
        b: [O('On Friday the fourteenth of March, at three o’clock.', 'Le vendredi 14 mars, à trois heures.', 'n3'), O('On Sunday.', 'Dimanche.', 'no1')],
        c: [O('That’s the thief! He took my suitcase!', 'C’est le voleur ! Il a pris ma valise !', 'n4'), O('Nice to meet you.', 'Enchanté.', 'n5')],
        d: [O('We’ll see.', 'On verra.', 'END')] } },
    tom1: { n: {
      start: N('Don’t listen to Crane. Arthur loved that house.', 'N’écoute pas Crane. Arthur adorait cette maison.', 'a'),
      n2: N('You know what? Let’s have a party for Arthur. At his house!', 'Tu sais quoi ? Faisons une fête pour Arthur. Chez lui !', 'b'),
      n3: N('When? You choose. Ask everyone: Rosa, Leo, Mrs Brodie, Mr Okafor and Sam.', 'Quand ? C’est toi qui choisis. Demande à tout le monde : Rosa, Leo, Mrs Brodie, Mr Okafor et Sam.', 'c'),
      n4: N('I get up at four every morning. Before nine, please! And not Sunday: I bake for Monday.', 'Je me lève à quatre heures tous les matins. Avant neuf heures, s’il te plaît ! Et pas dimanche : je cuis pour lundi.', 'd'),
      end: N('Good luck!', 'Bonne chance !') },
      o: { a: [O('He says the house is his.', 'Il dit que la maison est à lui.', 'n2')], b: [O('A party? Great idea!', 'Une fête ? Super idée !', 'n3')],
        c: [O('And you, Tom? When are you free?', 'Et toi, Tom ? Quand es-tu libre ?', 'n4')], d: [O('Not Sunday. Got it.', 'Pas dimanche. Compris.', 'END')] } },
    rosa: { n: { start: N('A party for Arthur? Lovely! I’m busy on Saturday: a wedding! Any other day is fine.', 'Une fête pour Arthur ? Quelle bonne idée ! Je suis prise samedi : un mariage ! N’importe quel autre jour me va.', 'a'), end: N('See you soon!', 'À bientôt !') },
      o: { a: [O('When are you free?', 'Quand es-tu libre ?', 'start'), O('Thank you, Rosa.', 'Merci, Rosa.', 'END')] } },
    leo: { n: { start: N('On Monday and Tuesday, I play chess at the club. After that, I’m free.', 'Lundi et mardi, je joue aux échecs au club. Après, je suis libre.', 'a'), end: N('Checkmate!', 'Échec et mat !') },
      o: { a: [O('Sorry? Can you say that again?', 'Pardon ? Vous pouvez répéter ?', 'start'), O('Thank you, Leo.', 'Merci, Leo.', 'END')] } },
    brodie: { n: { start: N('I work until six. After six is fine. But not Wednesday: choir night!', 'Je travaille jusqu’à six heures. Après six heures, ça me va. Mais pas mercredi : soir de chorale !', 'a'), end: N('Lovely!', 'Parfait !') },
      o: { a: [O('Sorry? Can you say that again?', 'Pardon ? Vous pouvez répéter ?', 'start'), O('Thank you, Mrs Brodie.', 'Merci, Mrs Brodie.', 'END')] } },
    okafor: { n: { start: N('The pharmacy closes at six. On Thursday, I work all night. Friday is perfect.', 'La pharmacie ferme à six heures. Jeudi, je travaille toute la nuit. Vendredi, c’est parfait.', 'a'), end: N('Goodbye!', 'Au revoir !') },
      o: { a: [O('Sorry? Can you say that again?', 'Pardon ? Vous pouvez répéter ?', 'start'), O('Thank you, Mr Okafor.', 'Merci, Mr Okafor.', 'END')] } },
    sam: { n: { start: N('Saturday is market day. Friday evening? Yes!', 'Samedi, c’est jour de marché. Vendredi soir ? Oui !', 'a'), end: N('Cheers!', 'Salut !') },
      o: { a: [O('Sorry? Can you say that again?', 'Pardon ? Tu peux répéter ?', 'start'), O('Thank you, Sam.', 'Merci, Sam.', 'END')] } },
    brodie2: { n: { start: N('An invitation? Let me read… Lovely! I’ll take one to everyone.', 'Une invitation ? Voyons… Parfait ! J’en porte une à tout le monde.', 'a'), end: N('See you on Friday!', 'À vendredi !') },
      o: { a: [O('Thank you! See you on Friday.', 'Merci ! À vendredi.', 'END')] } },
    rosa3: { n: {
      start: N('Yellow roses! Every Friday at three, Arthur came to my shop. Every Friday, for twenty years.', 'Des roses jaunes ! Tous les vendredis à trois heures, Arthur venait à ma boutique. Tous les vendredis, pendant vingt ans.', 'a'),
      n2: N('Only one Friday, he didn’t come. In March.', 'Un seul vendredi, il n’est pas venu. En mars.', 'b'),
      end: N('In March…', 'En mars…') },
      o: { a: [O('Every Friday at three?', 'Tous les vendredis à trois heures ?', 'n2')], b: [O('In March? Why?', 'En mars ? Pourquoi ?', 'END')] } },
    okafor3: { n: {
      start: N('In March? He was in hospital that week. I took him his medicine.', 'En mars ? Il était à l’hôpital cette semaine-là. Je lui ai porté ses médicaments.', 'a'),
      end: N('Ask Leo.', 'Demande à Leo.') },
      o: { a: [O('He was in hospital?', 'Il était à l’hôpital ?', 'END')] } },
    leo3: { n: {
      start: N('I was there on the Friday! We played chess in his room. I won.', 'J’y étais le vendredi ! On a joué aux échecs dans sa chambre. J’ai gagné.', 'a'),
      n2: N('Friday the fourteenth of March, three o’clock. So… where was Arthur?', 'Vendredi 14 mars, trois heures. Alors… où était Arthur ?', 'b'),
      no1: N('No! Think: Friday, three o’clock, in March…', 'Non ! Réfléchis : vendredi, trois heures, en mars…', 'b'),
      n3: N('Yes! So the paper is a fake!', 'Oui ! Donc le papier est un faux !', 'c'),
      end: N('A fake!', 'Un faux !') },
      o: { a: [O('On Friday the fourteenth?', 'Le vendredi 14 ?', 'n2')],
        b: [O('He was at home.', 'Il était chez lui.', 'no1'), O('He was in hospital.', 'Il était à l’hôpital.', 'n3'), O('He was at Rosa’s shop.', 'Il était chez Rosa.', 'no1')],
        c: [O('The paper is a fake!', 'Le papier est un faux !', 'END')] } },
    crane2: { n: {
      start: N('What is this noise? This is MY house!', 'C’est quoi ce bruit ? C’est MA maison !', 'a'),
      n2: N('Nonsense! … Come, Duke.', 'Sottises ! … Viens, Duke.', 'b'),
      end: N('Duke! Come here!', 'Duke ! Ici !') },
      o: { a: [O('On Friday the fourteenth, Arthur was in hospital.', 'Le vendredi 14, Arthur était à l’hôpital.', 'n2')], b: [O('Goodbye, Mr Crane.', 'Au revoir, Mr Crane.', 'END')] } },
    pemberton3: { n: {
      start: N('Three people saw Arthur in hospital. Three friends are good. A document is better.', 'Trois personnes ont vu Arthur à l’hôpital. Trois amis, c’est bien. Un document, c’est mieux.', 'a'),
      end: N('But tonight, we dance.', 'Mais ce soir, on danse.') },
      o: { a: [O('A document? Where?', 'Un document ? Où ?', 'END')] } }
  };
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], DFR = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const BUSY = { tom: [6], rosa: [5], leo: [0, 1], brodie: [2], okafor: [3], sam: [5] }, ASK = ['rosa', 'leo', 'brodie', 'okafor', 'sam'];
  const SAID = { tom: D.tom1.n.n4, rosa: D.rosa.n.start, leo: D.leo.n.start, brodie: D.brodie.n.start, okafor: D.okafor.n.start, sam: D.sam.n.start };

  function talk(who, key, cb) {
    const d = D[key], nodes = {}, opts = {};
    Object.keys(d.n).forEach(k => { nodes[k] = d.n[k].slice(); });
    Object.keys(d.o).forEach(k => { opts[k] = d.o[k].map(o => Object.assign({}, o)); });
    after = cb || null; A().openStory(who, WHO[who] || who, { nodes, opts }, 1);
  }
  const come = (id, key, cb) => { const T = town(); const go = () => { if (!T.approach(id, () => talk(id, key, cb), true)) setTimeout(go, 300); }; setTimeout(go, 400); };
  const near = (id, k, da) => { const T = town(), p = T.mePos(); T.actor(id, { show: true, free: 1 }); /* free : un habitant gardé près de toi par une scène d'avant ne revenait plus */ const c = Math.cos(da || 0), n = Math.sin(da || 0); T.actor(id, { at: [(p.x * c - p.z * n) * k, (p.x * n + p.z * c) * k] }); };
  function refresh() { try { A().refreshMarkers(); } catch (e) { /* */ } }
  function carnet() {
    K.ui(); const s = st(), nb = $('carnet'); if (!nb) return;
    const on = !!(live() && s.obj); document.body.classList.toggle('story-on', on);
    if (!on) return;
    $('carnetTxt').textContent = s.obj; $('carnetCoins').innerHTML = ''; $('carnetSide').classList.add('hidden'); $('carnetMail').classList.add('hidden'); nb.classList.remove('hidden');
  }
  function objective(t) { const ch = (st() || {}).obj !== t; set('obj', t); carnet(); if (ch) { K.carnetOpen(true, 5500); if (window.PVSFX) PVSFX('step'); } refresh(); }
  const step = k => { set('step', k); refresh(); };
  const crossed = () => { const c = (st() || {}).cal || {}, o = {}; Object.keys(c).forEach(id => (BUSY[id] || []).forEach(d => { o[d] = 1; })); return o; };
  const left = () => ASK.filter(id => !((st() || {}).cal || {})[id]);
  const askObj = () => tx('📅 Ask when they are free: ' + left().map(id => WHO[id]).join(', '), '📅 Demande quand ils sont libres : ' + left().map(id => WHO[id]).join(', '));

  /* le calendrier : on barre soi-même les jours impossibles pour la personne qu'on vient d'écouter */
  function calendar(id, cb) {
    K.ui(); const c = $('stCard'); c.innerHTML = ''; busy = true;
    const box = document.createElement('div'); box.className = 'stBox ch3Cal';
    const h = document.createElement('h2'); h.textContent = tx('The calendar', 'Le calendrier');
    const p = document.createElement('p'); p.textContent = tx('Cross out the days when ' + WHO[id] + ' is NOT free.', 'Barre les jours où ' + WHO[id] + ' n’est PAS libre.');
    const q = document.createElement('p'); q.style.cssText = 'font-style:italic;margin:6px 0 10px'; q.textContent = '« ' + SAID[id][0] + ' »';
    const grid = document.createElement('div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0 12px';
    const done = crossed(), pick = {};
    DAYS.forEach((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'plw'; b.dataset.day = i; b.innerHTML = '<b></b><small></small>'; b.querySelector('b').textContent = d; b.querySelector('small').textContent = tx('', DFR[i]);
      const paint = () => { const x = done[i] || pick[i]; b.style.opacity = x ? .45 : 1; b.querySelector('b').style.textDecoration = x ? 'line-through' : 'none'; };
      if (done[i]) b.disabled = true; else b.onclick = () => { pick[i] = !pick[i]; paint(); };
      paint(); grid.appendChild(b); });
    const msg = document.createElement('p'); msg.style.cssText = 'min-height:1.4em;font-weight:700';
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = 'OK';
    ok.onclick = () => { const want = BUSY[id], got = Object.keys(pick).filter(k => pick[k]).map(Number);
      const good = got.every(d => want.includes(d)) && want.every(d => done[d] || got.includes(d));
      if (!good) { msg.textContent = tx('Not quite. Read the sentence again.', 'Pas tout à fait. Relis la phrase.'); if (window.PVSFX) PVSFX('no'); return; }
      const cal = Object.assign({}, (st() || {}).cal); cal[id] = 1; set('cal', cal); c.classList.add('hidden'); busy = false; if (window.PVSFX) PVSFX('ok'); cb(); };
    box.append(h, p, q, grid, msg, ok); c.appendChild(box); c.classList.remove('hidden');
  }
  /* une question à choix (quand ? ) et l'invitation à remettre dans l'ordre : mêmes cartes que le reste de l'histoire */
  function choice(title, text, list, cb) {
    K.ui(); const c = $('stCard'); c.innerHTML = ''; busy = true;
    const box = document.createElement('div'); box.className = 'stBox'; const h = document.createElement('h2'); h.textContent = title; const p = document.createElement('p'); p.textContent = text;
    const msg = document.createElement('p'); msg.style.cssText = 'min-height:1.4em;font-weight:700'; box.append(h, p);
    list.forEach(([label, good, why]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.style.marginBottom = '8px'; b.textContent = label;
      b.onclick = () => { if (!good) { msg.textContent = why; if (window.PVSFX) PVSFX('no'); return; } c.classList.add('hidden'); busy = false; cb(); }; box.appendChild(b); });
    box.appendChild(msg); c.appendChild(box); c.classList.remove('hidden');
  }
  function invitation(cb) {
    K.ui(); const c = $('stCard'); c.innerHTML = ''; busy = true;
    const parts = ['Party for Arthur', 'on Friday', 'at seven o’clock', 'at Arthur’s house.'], order = [2, 0, 3, 1]; let n = 0;
    const box = document.createElement('div'); box.className = 'stBox'; const h = document.createElement('h2'); h.textContent = tx('The invitation', 'L’invitation');
    const p = document.createElement('p'); p.textContent = tx('Tap the pieces in the right order.', 'Touche les morceaux dans le bon ordre.');
    const out = document.createElement('p'); out.id = 'ch3Inv'; out.style.cssText = 'min-height:3em;font-weight:700;font-size:1.1em'; const msg = document.createElement('p'); msg.style.cssText = 'min-height:1.4em';
    box.append(h, p, out);
    order.forEach(i => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.dataset.i = i; b.style.margin = '0 6px 8px 0'; b.textContent = parts[i];
      b.onclick = () => { if (i !== n) { msg.textContent = tx('Not yet: what comes first?', 'Pas encore : qu’est-ce qui vient d’abord ?'); if (window.PVSFX) PVSFX('no'); return; }
        n++; msg.textContent = ''; out.textContent = parts.slice(0, n).join(' ') + (n === 4 ? ' Please come!' : ''); b.disabled = true; b.style.opacity = .4;
        if (n === 4) setTimeout(() => { c.classList.add('hidden'); busy = false; cb(); }, 1600); }; box.appendChild(b); });
    box.appendChild(msg); c.appendChild(box); c.classList.remove('hidden');
  }

  /* scène 1 : Crane sur la place */
  function start() {
    const T = town(); if (!T || !T.actor || !T.approach) { setTimeout(start, 400); return; }
    busy = true; T.lock(true); step('crane'); if (T.setHour) T.setHour(9);
    K.caption(tx('☀️ One morning, a very smart gentleman is waiting for you on the square, with a small dog in a coat.', '☀️ Un matin, un monsieur très chic t’attend sur la place, avec un petit chien en manteau.'), () => {
      near('crane', .8); near('thief', .8, .14);
      come('crane', 'crane1', () => { T.actor('crane', { show: false }); T.actor('thief', { show: false });
        K.caption(tx('📄 The paper: a signature, “Arthur Mackenzie”, and a date, “Friday 14th March, 3 pm”. Finn looks at his shoes.', '📄 Le papier : une signature, « Arthur Mackenzie », et une date, « Friday 14th March, 3 pm ». Finn regarde ses chaussures.'), tomScene); }); });
  }
  /* scène 2 : Tom a une idée */
  function tomScene() {
    const T = town(); busy = true; T.lock(true); step('tom'); near('tom', .82);
    come('tom', 'tom1', () => calendar('tom', enterAsk));
  }
  /* scène 3 : on demande à chacun, dans l'ordre qu'on veut */
  function enterAsk() {
    const T = town(); busy = false; T.lock(false); T.actor('tom', { free: 1 }); T.actor('brodie', { show: true, home: 1 }); T.actor('okafor', { show: true, home: 1 }); step('ask');
    if (!left().length) { whenQ(); return; }
    objective(askObj());
  }
  function asked(id) { if (left().length) { objective(askObj()); busy = false; town().lock(false); } else whenQ(); }
  /* scène 4 : quand ? puis l'invitation, qu'on donne à Mrs Brodie */
  function whenQ() {
    step('when'); const T = town(); T.lock(true);
    choice(tx('So… when is the party?', 'Alors… c’est quand, la fête ?'), tx('Only one evening is left on the calendar. After six (Mrs Brodie, Mr Okafor), before nine (Tom).', 'Il ne reste qu’un soir sur le calendrier. Après six heures (Mrs Brodie, Mr Okafor), avant neuf heures (Tom).'), [
      ['On Saturday, at seven o’clock', false, tx('Rosa and Sam are busy on Saturday.', 'Rosa et Sam sont pris samedi.')],
      ['On Friday, at five o’clock', false, tx('Mrs Brodie works until six.', 'Mrs Brodie travaille jusqu’à six heures.')],
      ['On Friday, at seven o’clock', true]], () => invitation(() => { step('invite'); T.lock(false); objective(tx('✉️ Give the invitation to Mrs Brodie, at the post office', '✉️ Donne l’invitation à Mrs Brodie, à la poste')); }));
  }
  /* scène 5 : la fête, le vendredi soir */
  function party() {
    const T = town(); busy = true; T.lock(true); step('party'); set('obj', ''); if (T.setHour) T.setHour(19.3);
    K.caption(tx('🎉 Friday evening, at Arthur’s house. Everyone brings a memory.', '🎉 Vendredi soir, chez Arthur. Chacun apporte un souvenir.'), () => {
      ['rosa', 'okafor', 'leo'].forEach((id, i) => near(id, [.8, .84, .8][i], [-.16, 0, .16][i])); /* en demi-cercle, pas les uns sur les autres */
      come('rosa', 'rosa3', () => come('okafor', 'okafor3', () => come('leo', 'leo3', () =>
        K.caption(tx('🚪 Knock, knock. It’s Mr Crane.', '🚪 Toc, toc. C’est Mr Crane.'), () => { near('crane', .7);
          come('crane', 'crane2', () => { T.actor('crane', { show: false });
            K.caption(tx('🐕 Duke stays: he is eating the cake. Crane leaves alone, then comes back for his dog.', '🐕 Duke reste : il mange le gâteau. Crane repart seul, puis revient chercher son chien.'), () => { near('pemberton', .8);
              come('pemberton', 'pemberton3', finish); }); }); })))); });
  }
  function finish() {
    const T = town(); busy = false; if (T) { T.lock(false); if (T.setHour) T.setHour(null); ['rosa', 'okafor', 'leo', 'pemberton', 'tom'].forEach(id => T.actor(id, { free: 1 })); T.actor('tom', { show: false }); T.actor('okafor', { home: 1 }); T.actor('pemberton', { home: 1 }); }
    set('step', 'done'); set('obj', ''); A().save(); if (A().reward) A().reward(60); refresh(); if (window.PVAskSignup) PVAskSignup();
    K.caption(tx('📼 That night, the cassette again. New words come out: “hospital”… “March”… “the box under the roses”.', '📼 Cette nuit-là, la cassette. De nouveaux mots ressortent : « hospital »… « March »… « the box under the roses ».'), () =>
      K.card(tx('Chapter 3 complete!', 'Chapitre 3 terminé !'), tx('Crane is lying, and the whole square knows it. Now you need written proof. Chapter 4 is coming soon.', 'Crane ment, et toute la place le sait. Il te faut maintenant une preuve écrite. Le chapitre 4 arrive bientôt.'), [[tx('Keep exploring', 'Continuer à explorer'), () => {}]]));
  }
  function offer() {
    if (!EN() || st()) return; const en = $('enter'); if (en && en.offsetParent) { setTimeout(offer, 1500); return; } /* pas par-dessus l'écran d'accueil */
    const b = A().L().story; if (!b || b.step !== 'done' || (b.ch || 1) < 2) return;
    K.card(tx('Chapter 3: Arthur’s party', 'Chapitre 3 : La fête d’Arthur'), tx('Mr Crane says your grandfather sold him the house. The whole square is going to help you.', 'Mr Crane affirme que ton grand-père lui a vendu la maison. Toute la place va t’aider.'), [[tx('Start', 'Commencer'), () => { A().L().ch3 = { step: 'crane' }; A().save(); start(); }], [tx('Later', 'Plus tard'), () => {}, 'btn ghost']]);
  }
  function resume() {
    const s = st(), T = town(); if (!T || !T.actor) { setTimeout(resume, 400); return; }
    if (s.step === 'crane') start(); else if (s.step === 'tom') tomScene(); else if (s.step === 'ask') enterAsk(); else if (s.step === 'when') whenQ();
    else if (s.step === 'invite') { T.actor('brodie', { show: true, home: 1 }); carnet(); } else if (s.step === 'party') party();
  }

  const base = Object.assign({}, S);
  S.boot = function () {
    const r = base.boot(); if (!EN()) return r;
    if (live()) { K.ui(); resume(); carnet(); return true; }
    setTimeout(offer, 2500); return r;
  };
  S.active = () => live() ? true : base.active();
  S.busy = () => live() ? busy : base.busy();
  S.carnet = () => live() ? carnet() : base.carnet();
  S.dlgEnd = id => { if (live() && after) { const f = after; after = null; setTimeout(f, 250); return; } base.dlgEnd(id); };
  S.marks = () => { if (!live()) return base.marks(); const s = st(); return s.step === 'ask' ? left() : s.step === 'invite' ? ['brodie'] : []; };
  S.npc = id => {
    if (!live()) return base.npc(id);
    const s = st(); if (busy) return true;
    if (s.step === 'ask' && left().includes(id)) { busy = true; town().lock(true); talk(id, id, () => calendar(id, () => asked(id))); return true; }
    if (s.step === 'invite' && id === 'brodie') { busy = true; town().lock(true); talk('brodie', 'brodie2', party); return true; }
    return false;
  };
  ['choose', 'has', 'sign'].forEach(k => { S[k] = (...a) => live() ? (k === 'has' ? false : null) : base[k](...a); });
  ['bakerTalk', 'obj', 'remind'].forEach(k => { S[k] = (...a) => live() ? false : base[k](...a); });
  S.shopMarks = () => live() ? [] : base.shopMarks();
  S.restart = all => { if (live() || (EN() && st())) { const L = A().L(); L.ch3 = null; A().save(); } base.restart(all); };
  window.PVCh3 = { st, offer, go: k => { set('step', k); resume(); }, D, BUSY };
})();
