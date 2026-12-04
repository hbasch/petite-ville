/* Chatterville · Wrocław (polonais) : le jour 1, « Zgubiona walizka » (la valise restée dans le train). (04/12)
   Le scénario est dans HISTOIRE-POLONAIS.md. On comprend et on agit avant de parler : les habitants parlent,
   le joueur répond en touchant un geste ou un objet (👋 👍 🥐 🍞), le texte polonais est caché (« Voir le texte »).
   Scènes : 1. la gare, Maya ; 2. le Rynek, trouver 3 krasnale ; 3. chez Tom ; 4. un lit, la nuit, « Tes premiers mots ».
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
  const G = (t, en, fr, to, x) => Object.assign({ t, tr: { en, fr }, to, g: 1, pl: 0 }, x || {});
  const AGAIN = to => ({ t: '🔁', tr: { en: 'Once more', fr: 'Encore une fois' }, to, again: 1, g: 1, pl: 0 });
  const D = {
    maya1: { n: {
      start: ['Cześć!', 'Hi!', 'Salut !', 'a'],
      n2: ['Cześć! Jestem Maya. Walizka? Twoja walizka?', 'Hi! I’m Maya. Suitcase? Your suitcase?', 'Salut ! Je suis Maya. Valise ? Ta valise ?', 'b'],
      n3: ['Walizka jest w pociągu. Pociąg wróci jutro. Nie martw się!', 'The suitcase is on the train. The train will come back tomorrow. Don’t worry!', 'La valise est dans le train. Le train reviendra demain. Ne t’inquiète pas !', 'c'],
      n4: ['Chodź!', 'Come!', 'Viens !', 'd'],
      end: ['Chodź!', 'Come!', 'Viens !'] },
      o: { a: [G('👋', 'Wave', 'Coucou', 'n2'), AGAIN('start')], b: [G('👍', 'Yes, my suitcase', 'Oui, ma valise', 'n3'), AGAIN('n2')], c: [G('👍', 'OK', 'D’accord', 'n4'), AGAIN('n3')], d: [G('👣', 'Follow her', 'Je te suis', 'END')] } },
    maya2: { n: {
      start: ['To jest Rynek. Krasnal! Gdzie jest krasnal?', 'This is the Rynek. A dwarf! Where is the dwarf?', 'C’est le Rynek. Un nain ! Où est le nain ?', 'a'],
      end: ['Gdzie jest krasnal?', 'Where is the dwarf?', 'Où est le nain ?'] },
      o: { a: [G('🔍', 'Look for it', 'Je cherche', 'END'), AGAIN('start')] } },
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
        e: [G('👎', 'No bed', 'Non, pas de lit', 'n6'), AGAIN('n5')],
        f: [{ t: 'Dobranoc!', tr: { en: '🌙 Good night', fr: '🌙 Bonne nuit' }, to: 'END', pl: 0 }, G('🌙', 'Good night (gesture)', 'Bonne nuit (geste)', 'END')] } }
  };
  /* les mots de la journée, écrits pour la première fois à la fin : [polonais, image, anglais, français] */
  const WORDS = [['cześć', '👋', 'hi', 'salut'], ['dzień dobry', '☀️', 'good morning', 'bonjour'], ['tak', '👍', 'yes', 'oui'], ['nie', '👎', 'no', 'non'], ['chodź', '👣', 'come', 'viens'],
    ['walizka', '🧳', 'suitcase', 'valise'], ['pociąg', '🚆', 'train', 'train'], ['krasnal', '🗿', 'dwarf (statue)', 'nain (statuette)'], ['rogalik', '🥐', 'croissant', 'croissant'], ['chleb', '🍞', 'bread', 'pain'],
    ['proszę', '🤲', 'here you are / please', 'tiens / s’il te plaît'], ['dziękuję', '🙏', 'thank you', 'merci'], ['dobranoc', '🌙', 'good night', 'bonne nuit'], ['jeden, dwa, trzy', '1 2 3', 'one, two, three', 'un, deux, trois']];
  const WHO = { maya: 'Maya', tom: 'Tom' };

  function talk(who, key, cb) {
    const d = D[key], nodes = {}, opts = {};
    Object.keys(d.n).forEach(k => { const v = d.n[k]; nodes[k] = [v[0], { en: v[1], fr: v[2] }, v[3], k === 'end' ? undefined : 'listen']; });
    Object.keys(d.o).forEach(k => { opts[k] = d.o[k].map(o => Object.assign({}, o)); });
    after = cb || null; A().openStory(who, WHO[who] || who, { nodes, opts }, 1);
  }
  function line(who, pl, en, fr) { A().line(who, pl, tx(en, fr)); }

  /* ---------- le carnet : une seule ligne, l'objectif en pictogramme et en français ---------- */
  function carnet() {
    K.ui(); const s = st(), nb = $('carnet'); if (!nb) return;
    const on = !!(s && s.step && s.step !== 'done' && s.obj);
    document.body.classList.toggle('story-on', on);
    if (!on) { nb.classList.add('hidden'); return; }
    $('carnetTxt').textContent = s.obj; $('carnetCoins').innerHTML = ''; $('carnetSide').classList.add('hidden'); $('carnetMail').classList.add('hidden');
    nb.classList.remove('hidden');
  }
  function objective(t) { const changed = (st() || {}).obj !== t; set('obj', t); carnet(); if (changed) { K.carnetOpen(true, 5500); if (window.PVSFX) PVSFX('step'); } refresh(); }
  function refresh() { try { A().refreshMarkers(); } catch (e) { /* */ } }
  function step(k) { set('step', k); refresh(); }
  const OBJ = { follow: () => tx('👣 Follow Maya to the fountain', '👣 Suis Maya jusqu’à la fontaine'), dwarfs: n => tx('🔍 Find the dwarfs', '🔍 Trouve les krasnale') + ' (' + n + '/3)', bakery: () => tx('🥐 Go to Tom’s bakery', '🥐 Va chez Tom, à la boulangerie') };

  /* ---------- scène 1 : la gare ---------- */
  function station() {
    const T = town(); if (!T || !T.actor || !T.approach) { setTimeout(station, 400); return; }
    busy = true; T.lock(true); if (T.suitcase) T.suitcase(null); if (T.placeAtStation) T.placeAtStation();
    step('station');
    setTimeout(() => K.caption(tx('🚆 … 🧳 ❓  Your suitcase! It’s still on the train.', '🚆 … 🧳 ❓  Ta valise ! Elle est restée dans le train.'), () => {
      T.actor('maya', { show: true });
      const go = () => { if (!T.approach('maya', () => talk('maya', 'maya1', follow), true)) setTimeout(go, 300); };
      setTimeout(go, 600);
    }), 2600);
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
  /* ---------- scène 2 : le Rynek, les krasnale ---------- */
  function rynek() {
    const T = town(); busy = true; T.lock(true); step('rynek');
    T.actor('maya', { free: 1 });
    const go = () => { if (!T.approach('maya', () => talk('maya', 'maya2', dwarfs), true)) setTimeout(go, 300); };
    go();
  }
  function dwarfs() { const T = town(); busy = false; T.lock(false); const s = st(); if (!s.found) set('found', []); step('dwarfs'); objective(OBJ.dwarfs((st().found || []).length)); }
  function nextDwarf() {
    const T = town(), s = st() || {}, got = s.found || [];
    if (!T || !T.finds) return null;
    const p = T.mePos(), left = T.finds('dwarf').filter(f => !got.includes(f.cid));
    left.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
    return left[0] || null;
  }
  function foundDwarf(obj) {
    const s = st(), cid = obj && obj.userData && obj.userData.collect; if (!cid || (s.found || []).includes(cid)) return;
    const f = (s.found || []).concat(cid); set('found', f);
    const n = f.length, NUM = ['', 'Jeden', 'Dwa', 'Trzy'];
    if (window.PVSFX) PVSFX('ok');
    setTimeout(() => line('maya', 'Brawo! ' + NUM[Math.min(n, 3)] + '!', 'Well done! ' + ['', 'One', 'Two', 'Three'][Math.min(n, 3)] + '!', 'Bravo ! ' + ['', 'Un', 'Deux', 'Trois'][Math.min(n, 3)] + ' !'), 900);
    if (n >= 3) { busy = true; setTimeout(hungry, 3400); } else objective(OBJ.dwarfs(n));
  }
  function hungry() {
    const T = town(); busy = true; T.lock(true); step('hungry');
    T.actor('maya', { free: 1 });
    const go = () => { if (!T.approach('maya', () => talk('maya', 'maya3', toBakery), true)) setTimeout(go, 300); };
    go();
  }
  function toBakery() {
    const T = town(); busy = false; T.lock(false); step('bakery'); objective(OBJ.bakery());
    try { const sp = T.spot && T.spot('bakery', 7.4); if (sp) T.goTo('maya', [sp], 1.5, null); } catch (e) { /* */ }
  }
  /* ---------- scènes 3 et 4 : chez Tom, puis un lit ---------- */
  function tom() {
    if (busy) return; busy = true; step('tom');
    setTimeout(() => talk('tom', 'tom1', nightPl), 900);
  }
  function nightPl() {
    const T = town(); busy = true; if (T) T.lock(true);
    let fx = $('nightFx'); if (!fx) { fx = document.createElement('div'); fx.id = 'nightFx'; fx.innerHTML = '<i aria-hidden="true">☾</i><p></p><b class="nfZ" aria-hidden="true">z z z</b>'; document.body.appendChild(fx); }
    fx.querySelector('p').textContent = 'Dobranoc… 🌙'; void fx.offsetWidth; fx.classList.add('on');
    setTimeout(() => { if (T && T.setHour) T.setHour(22.5); }, 1300);
    setTimeout(() => { fx.classList.remove('on'); words(); }, 5200);
  }
  /* ---------- fin de journée : « Tes premiers mots », écrits pour la première fois ; on touche un mot pour l'entendre ---------- */
  function words() {
    K.ui(); const c = $('stCard'); c.innerHTML = '';
    const box = document.createElement('div'); box.className = 'stBox plWords';
    const h = document.createElement('h2'); h.textContent = tx('Your first words', 'Tes premiers mots'); const p = document.createElement('p'); p.textContent = tx('You heard and understood them today. Tap a word to hear it.', 'Tu les as entendus et compris aujourd’hui. Touche un mot pour l’entendre.');
    const grid = document.createElement('div'); grid.className = 'plwGrid';
    WORDS.forEach(([w, e, en, fr]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'plw';
      b.innerHTML = '<i></i><b></b><small></small>'; b.querySelector('i').textContent = e; b.querySelector('b').textContent = w; b.querySelector('small').textContent = tx(en, fr);
      b.onclick = () => { if (window.PVSay) PVSay(w, 'maya'); };
      grid.appendChild(b);
    });
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = tx('Continue', 'Continuer');
    ok.onclick = () => { c.classList.add('hidden'); finish(); };
    box.append(h, p, grid, ok); c.appendChild(box); c.classList.remove('hidden');
  }
  function finish() {
    const T = town(), L = A().L(); busy = false; if (T) { T.lock(false); if (T.setHour) T.setHour(null); }
    set('step', 'done'); set('obj', ''); L.firstWin = 1; L.met = L.met || {}; L.met.maya = 1; L.met.baker = 1; A().save(); carnet(); refresh();
    K.caption(tx('☀️ Tomorrow, the train comes back… (day 2 is coming soon). Meanwhile, walk around Wrocław and talk to people!', '☀️ Demain, le train revient… (le jour 2 arrive bientôt). En attendant, promène-toi dans Wrocław et parle aux habitants !'), () => {});
  }

  /* ---------- reprise : où en était-on ? ---------- */
  function resume() {
    const s = st(), T = town(); if (!T || !T.actor) { setTimeout(resume, 400); return; }
    const k = s.step;
    if (k === 'follow') { T.actor('maya', { show: true }); follow(); return; }
    if (k === 'rynek') { rynek(); return; }
    if (k === 'dwarfs') { if ((s.found || []).length >= 3) hungry(); else dwarfs(); return; }
    if (k === 'hungry') { hungry(); return; }
    if (k === 'bakery' || k === 'tom') { set('step', 'bakery'); objective(OBJ.bakery()); return; }
    station();
  }

  /* ---------- branchements sur PVStory ---------- */
  const base = Object.assign({}, S);
  const live = () => ON() && st() && st().step !== 'done';
  S.boot = function () {
    if (!ON()) return base.boot();
    K.ui(); const s = st();
    if (!s) { A().L().dayPl = { step: 'station' }; A().save(); station(); return true; }
    if (s.step === 'done') { carnet(); return false; }
    resume(); carnet(); return true;
  };
  S.active = () => ON() ? !!live() : base.active();
  S.busy = () => ON() ? busy : base.busy();
  S.carnet = () => ON() ? carnet() : base.carnet();
  S.dlgEnd = id => { if (ON() && after) { const f = after; after = null; setTimeout(f, 250); return; } base.dlgEnd(id); };
  S.choose = o => ON() ? null : base.choose(o);
  S.has = k => ON() ? false : base.has(k);
  S.marks = () => { if (!ON()) return base.marks(); const s = st() || {}; return ['follow', 'rynek', 'hungry'].includes(s.step) ? ['maya'] : []; };
  S.shopMarks = () => { if (!ON()) return base.shopMarks(); const s = st() || {}; return s.step === 'bakery' ? ['bakeryShop'] : []; };
  S.sign = () => { if (!ON()) return base.sign(); const s = st() || {}; if (s.step === 'dwarfs') { const f = nextDwarf(); if (f) return ['c:' + f.cid, '🔍 Krasnal?']; } return null; };
  S.npc = id => {
    if (!ON()) return base.npc(id);
    const s = st(); if (!s || s.step === 'done') return false;
    if (busy) return true;
    if (id === 'baker' && (s.step === 'bakery' || s.step === 'tom')) { tom(); return true; }
    if (id === 'maya') { if (s.step === 'dwarfs') line('maya', 'Gdzie jest krasnal?', 'Where is the dwarf?', 'Où est le nain ?'); else line('maya', 'Chodź!', 'Come!', 'Viens !'); return true; }
    return false;
  };
  S.bakerTalk = () => ON() ? (live() ? S.npc('baker') : false) : base.bakerTalk();
  S.obj = (id, obj) => {
    if (!ON()) return base.obj(id, obj);
    const s = st(); if (s && s.step === 'dwarfs' && id === 'dwarf') { foundDwarf(obj); setTimeout(refresh, 1200); return false; /* le mot « krasnal » s'affiche comme d'habitude */ }
    return false;
  };
  S.place = p => { if (!ON()) return base.place(p); const s = st(); if (p === 'bakery' && s && (s.step === 'bakery' || s.step === 'tom')) { tom(); return true; } return !!live(); };
  S.remind = () => ON() ? false : base.remind();
  S.restart = all => { if (ON() && !all) { A().L().dayPl = null; A().save(); location.reload(); return; } base.restart(all); };
  /* (04/12) tests : PVDay.go('dwarfs') etc. */
  window.PVDay = { st, go: k => { set('step', k); resume(); }, D, WORDS, words };
})();
