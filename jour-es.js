/* Chatterville · Coyoacán (espagnol du Mexique) : essai du jour 1, « La fonda ». (07/12)
   Script : SCRIPTS-A-VALIDER.md, partie 3. Même méthode qu'à Wrocław : on comprend et on agit avant de parler,
   on répond par un geste ou un objet, le texte espagnol est caché (« Voir le texte »). Atteint seulement par ?mexico.
   Tía Lupita est jouée par le modèle de Mrs Brodie. Pas encore de voix enregistrées : synthèse du navigateur (es-MX).
   L'état est dans la progression du joueur (L.dayEs). Se branche sur les crochets de PVStory, après jour1-pl.js. */
(function () {
  const S = window.PVStory; if (!S) return;
  const A = () => window.PVA, K = S._k, $ = id => document.getElementById(id);
  const ON = () => !/[?&]enligne\b/.test(location.search) && A().t && A().t() === 'es';
  const st = () => A().L().dayEs || null;
  const set = (k, v) => { const L = A().L(); L.dayEs = L.dayEs || {}; L.dayEs[k] = v; A().save(); };
  const town = () => A().town();
  const tx = (en, fr) => ((A().ui && A().ui()) || 'en') === 'fr' ? fr : en;
  let busy = false, after = null, iv = 0;
  const SAY = { 'Wave': '¡Hola!', 'Yes': 'Sí.', 'Follow her': 'Sí, voy.', 'Yes, I’m hungry': 'Sí, tía.', 'The tamal': 'El tamal.', 'The taco': 'El taco.', 'Taste the salsa': 'Salsa, por favor.',
    'Water': '¡Agua!', 'Thank you (gesture)': 'Gracias.', 'Oh no…': '¡Ay, no!', 'Yes, tomorrow': 'Sí, mañana.', 'Good night (gesture)': 'Buenas noches.' };
  const G = (t, en, fr, to) => Object.assign({ t, tr: { en, fr }, to, g: 1, pl: 0 }, SAY[en] ? { say: SAY[en] } : {});
  const AGAIN = to => ({ t: '🔁', tr: { en: 'Once more', fr: 'Encore une fois' }, to, again: 1, g: 1, pl: 0, say: 'Otra vez.' });
  const D = {
    maya1: { n: {
      start: ['¡Hola!', 'Hi!', 'Salut !', 'a'],
      n2: ['¡Hola! Soy Maya. Tu tía está en la fonda.', 'Hi! I’m Maya. Your aunt is at the fonda (her little canteen).', 'Salut ! Je suis Maya. Ta tante est à la fonda (sa petite cantine).', 'b'],
      n3: ['¡Ven!', 'Come!', 'Viens !', 'c'],
      end: ['¡Ven!', 'Come!', 'Viens !'] },
      o: { a: [G('👋', 'Wave', 'Coucou', 'n2'), AGAIN('start')], b: [G('👍', 'Yes', 'Oui', 'n3'), AGAIN('n2')], c: [G('👣', 'Follow her', 'Je te suis', 'END')] } },
    lupita1: { n: {
      start: ['¡Mi cielo! ¡Qué gusto! ¿Tienes hambre?', 'My darling! So good to see you! Are you hungry?', 'Mon trésor ! Quelle joie ! Tu as faim ?', 'a'],
      n2: ['¿Taco… o tamal? Toma el tamal.', 'A taco… or a tamal? Take the tamal.', 'Un taco… ou un tamal ? Prends le tamal.', 'b'],
      no1: ['No, no. ¡El tamal!', 'No, no. The tamal!', 'Non, non. Le tamal !', 'b'],
      n3: ['¡Sí! ¿Salsa? Pica… ¡Pica mucho!', 'Yes! Salsa? It’s hot… very hot!', 'Oui ! De la salsa ? Ça pique… ça pique beaucoup !', 'c'],
      n4: ['¡Pica! ¡Agua, agua! Toma el agua.', 'It’s hot! Water, water! Take the water.', 'Ça pique ! De l’eau, de l’eau ! Prends l’eau.', 'd'],
      no2: ['No, no. ¡El agua!', 'No, no. The water!', 'Non, non. L’eau !', 'd'],
      n5: ['¡Ja, ja! ¡Sí! Agua.', 'Ha ha! Yes! Water.', 'Ha ha ! Oui ! De l’eau.', 'e'],
      n6: ['¡Ay! ¡Mi pie!', 'Ouch! My foot!', 'Aïe ! Mon pied !', 'f'],
      end: ['¡Ay, ay, ay!', 'Ouch, ouch!', 'Aïe, aïe, aïe !'] },
      o: { a: [G('👍', 'Yes, I’m hungry', 'Oui, j’ai faim', 'n2'), AGAIN('start')],
        b: [G('🌮', 'The taco', 'Le taco', 'no1'), G('🫔', 'The tamal', 'Le tamal', 'n3'), AGAIN('n2')],
        c: [G('🌶️', 'Taste the salsa', 'Goûter la salsa', 'n4'), AGAIN('n3')],
        d: [G('🫔', 'The tamal', 'Le tamal', 'no2'), G('💧', 'Water', 'L’eau', 'n5'), G('🌮', 'The taco', 'Le taco', 'no2'), AGAIN('n4')],
        /* le premier mot à dire : « ¡Gracias! » (au micro, ou en touchant) */
        e: [{ t: '¡Gracias!', tr: { en: '🙏 Thank you', fr: '🙏 Merci' }, to: 'n6', pl: 0 }, G('🙏', 'Thank you (gesture)', 'Merci (geste)', 'n6')],
        f: [G('😟', 'Oh no…', 'Oh non…', 'END')] } },
    lupita2: { n: {
      start: ['Mi pie… no. Mañana… ¡tú!', 'My foot… no. Tomorrow… you!', 'Mon pied… non. Demain… toi !', 'a'],
      n2: ['Gracias, mi cielo. Buenas noches.', 'Thank you, my darling. Good night.', 'Merci, mon trésor. Bonne nuit.', 'b'],
      end: ['Buenas noches.', 'Good night.', 'Bonne nuit.'] },
      o: { a: [G('👍', 'Yes, tomorrow', 'Oui, demain', 'n2'), AGAIN('start')],
        b: [{ t: '¡Buenas noches!', tr: { en: '🌙 Good night', fr: '🌙 Bonne nuit' }, to: 'END', pl: 0 }, G('🌙', 'Good night (gesture)', 'Bonne nuit (geste)', 'END')] } }
  };
  const WORDS = [['hola', '👋', 'hi', 'salut'], ['sí', '👍', 'yes', 'oui'], ['no', '👎', 'no', 'non'], ['ven', '👣', 'come', 'viens'], ['tía', '👵', 'aunt', 'tante'], ['taco', '🌮', 'taco', 'taco'],
    ['tamal', '🫔', 'tamal', 'tamal'], ['agua', '💧', 'water', 'eau'], ['pica', '🌶️', 'it’s hot (spicy)', 'ça pique'], ['gracias', '🙏', 'thank you', 'merci'], ['mañana', '🌅', 'tomorrow', 'demain'], ['buenas noches', '🌙', 'good night', 'bonne nuit']];
  const WHO = { maya: 'Maya', brodie: 'Tía Lupita' };

  function talk(who, key, cb) {
    const d = D[key], nodes = {}, opts = {};
    Object.keys(d.n).forEach(k => { const v = d.n[k]; nodes[k] = [v[0], { en: v[1], fr: v[2] }, v[3], k === 'end' ? undefined : 'listen']; });
    Object.keys(d.o).forEach(k => { opts[k] = d.o[k].map(o => Object.assign({}, o)); });
    after = cb || null; A().openStory(who, WHO[who] || who, { nodes, opts }, 1);
  }
  function line(who, es, en, fr) { A().line(who, es, tx(en, fr)); }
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

  /* scène 1 : l'arrivée, Maya */
  function station() {
    const T = town(); if (!T || !T.actor || !T.approach) { setTimeout(station, 400); return; }
    busy = true; T.lock(true); if (T.placeAtStation) T.placeAtStation(); step('station');
    setTimeout(() => K.caption(tx('🚆 Coyoacán, Mexico City. Your great-aunt Lupita runs a small canteen at the market. You have come to help her.', '🚆 Coyoacán, à Mexico. Ta grand-tante Lupita tient une petite cantine au marché. Tu viens l’aider.'), () => { T.actor('maya', { show: true }); come('maya', 'maya1', follow); }), 1500);
  }
  /* scène 2 : suivre Maya jusqu'à la fonda */
  function follow() {
    const T = town(); busy = false; T.lock(false); T.actor('maya', { free: 1 }); step('follow'); objective(tx('👣 Follow Maya to FONDA LUPITA', '👣 Suis Maya jusqu’à FONDA LUPITA'));
    let sp; try { sp = T.spot('cafe', 8.6); T.goTo('maya', [T.spot('cafe', 7.4)], 1.5, null); } catch (e) { /* */ }
    const t0 = Date.now(); let last = t0; clearInterval(iv);
    iv = setInterval(() => { if (busy || !sp) return; const q = T.mePos();
      if (Math.hypot(q.x - sp[0], q.z - sp[1]) < 3.4) { clearInterval(iv); fonda(); }
      else if (Date.now() - last > 15000) { last = Date.now(); line('maya', '¡Ven!', 'Come!', 'Viens !'); } }, 400);
  }
  /* scène 3 : la fonda ; le tamal, la salsa, l'eau ; Lupita glisse */
  function fonda() {
    const T = town(); if (busy) return; busy = true; T.lock(true); step('fonda'); T.actor('brodie', { show: true });
    come('brodie', 'lupita1', () => K.caption(tx('🩹 Lupita slipped on a corn husk. The doctor says: one week without standing. Who will run the fonda?', '🩹 Lupita a glissé sur une feuille de maïs. Le docteur est formel : une semaine sans rester debout. Qui va tenir la fonda ?'), () => {
      if (T.setHour) T.setHour(19); talk('brodie', 'lupita2', night); }));
  }
  function night() {
    const T = town(); let fx = $('nightFx'); if (!fx) { fx = document.createElement('div'); fx.id = 'nightFx'; fx.innerHTML = '<i aria-hidden="true">☾</i><p></p><b class="nfZ" aria-hidden="true">z z z</b>'; document.body.appendChild(fx); }
    fx.querySelector('p').textContent = 'Buenas noches… 🌙'; void fx.offsetWidth; fx.classList.add('on');
    setTimeout(() => { if (T && T.setHour) T.setHour(22.5); }, 1300);
    setTimeout(() => { fx.classList.remove('on'); words(); }, 5200);
  }
  function words() {
    K.ui(); const c = $('stCard'); c.innerHTML = '';
    const box = document.createElement('div'); box.className = 'stBox plWords';
    const h = document.createElement('h2'); h.textContent = tx('Your first words', 'Tes premiers mots'); const p = document.createElement('p'); p.textContent = tx('You heard and understood them today. Tap a word to hear it.', 'Tu les as entendus et compris aujourd’hui. Touche un mot pour l’entendre.');
    const grid = document.createElement('div'); grid.className = 'plwGrid';
    WORDS.forEach(([w, e, en, fr]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'plw'; b.innerHTML = '<i></i><b></b><small></small>';
      b.querySelector('i').textContent = e; b.querySelector('b').textContent = w; b.querySelector('small').textContent = tx(en, fr); b.onclick = () => { if (window.PVSay) PVSay(w, 'maya'); }; grid.appendChild(b); });
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = tx('Continue', 'Continuer'); ok.onclick = () => { c.classList.add('hidden'); finish(); };
    box.append(h, p, grid, ok); c.appendChild(box); c.classList.remove('hidden');
  }
  function finish() {
    const T = town(), L = A().L(); busy = false; if (T) { T.lock(false); if (T.setHour) T.setHour(null); T.actor('maya', { free: 1 }); T.actor('brodie', { free: 1 }); }
    set('step', 'done'); set('obj', ''); L.firstWin = 1; L.met = L.met || {}; L.met.maya = 1; L.met.brodie = 1; A().save(); carnet(); refresh();
    K.caption(tx('🌮 Tomorrow, you run the fonda: “Dos tacos, una agua” (day 2 is coming soon).', '🌮 Demain, c’est toi qui tiens la fonda : « Dos tacos, una agua » (le jour 2 arrive bientôt).'));
  }
  function resume() {
    const s = st(), T = town(); if (!T || !T.actor) { setTimeout(resume, 400); return; }
    if (s.step === 'follow' || s.step === 'fonda') { T.actor('maya', { show: true }); follow(); return; }
    station();
  }

  const base = Object.assign({}, S);
  const live = () => ON() && st() && st().step !== 'done';
  S.boot = function () {
    if (!ON()) return base.boot();
    K.ui(); const s = st();
    if (!s) { A().L().dayEs = { step: 'station' }; A().save(); station(); return true; }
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
  S.shopMarks = () => { if (!ON()) return base.shopMarks(); const s = st() || {}; return s.step === 'follow' ? ['cafe'] : []; };
  S.sign = () => ON() ? null : base.sign();
  S.npc = id => {
    if (!ON()) return base.npc(id);
    const s = st(); if (!s || s.step === 'done') return false;
    if (busy) return true;
    if (id === 'brodie' && s.step === 'follow') { clearInterval(iv); fonda(); return true; }
    if (id === 'maya') { line('maya', '¡Ven!', 'Come!', 'Viens !'); return true; }
    return false;
  };
  S.bakerTalk = () => ON() ? false : base.bakerTalk();
  S.obj = (id, obj) => ON() ? false : base.obj(id, obj);
  S.place = p => ON() ? !!live() : base.place(p);
  S.remind = () => ON() ? false : base.remind();
  S.restart = all => { if (ON() && !all) { A().L().dayEs = null; A().save(); location.reload(); return; } base.restart(all); };
  window.PVDayEs = { st, go: k => { set('step', k); resume(); }, D, WORDS };
})();
