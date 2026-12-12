/* Chatterville — l'histoire (chapitre 1 « Sans rien »).
   Un enchaînement d'étapes : carte de départ, prologue sans paroles, Tom et le petit test, la boulangerie,
   la pharmacie et la police, la cabine, l'indice de Maya, le notaire qui ment, la fin du chapitre.
   L'état est gardé dans la progression du joueur (L.story). Les textes sont dans story-data.js. */
(function () {
  const S1 = () => PV.STORY1;
  const tx = s => (PV.storyTx ? PV.storyTx(s) : s); /* (03/12) textes français écrits en dur, traduits quand l'histoire est dans une autre langue */
  const A = () => window.PVA;                       /* accès au jeu (app.js) */
  /* (29/11) l'histoire n'existe pour l'instant qu'en français : dans une autre langue d'interface, on joue en mode libre (st() vide) en attendant sa traduction */
  const gated = () => /[?&]enligne\b/.test(location.search) /* (30/11) place en ligne : pas d'histoire */ || (A().t && A().t() !== 'en') /* (03/12) l'histoire est celle de l'anglais (Édimbourg) : pas pour le polonais */ || !!(PV.STORY_UI && A().ui && !PV.STORY_UI.includes(A().ui()));
  const st = () => { if (gated()) return null; const L = A().L(); if (!L.story) L.story = null; return L.story; };
  const set = (k, v) => { const s = st(); s[k] = v; A().save(); };
  const $ = id => document.getElementById(id);
  let busy = false;

  /* ---------- petits éléments d'interface : légende (pensées en français), carnet, cartes ---------- */
  function ui() {
    if ($('stCap')) return;
    const cap = document.createElement('div'); cap.id = 'stCap'; cap.className = 'hidden';
    cap.innerHTML = '<p id="stCapTxt"></p><button type="button" id="stCapGo">Continuer ›</button>';
    document.body.appendChild(cap);
    /* (29/11) le carnet tient sur une ligne, rangé sous les boutons du haut (il cachait l'appareil photo et la ville) ;
       on le touche pour le déplier, il se replie tout seul */
    const row = document.createElement('div'); row.id = 'carnetRow';
    const nb = document.createElement('button'); nb.type = 'button'; nb.id = 'carnet'; nb.className = 'hidden';
    nb.innerHTML = '<b>📖</b><span id="carnetTxt"></span><em id="carnetMail" class="hidden">✉️</em><i id="carnetCoins"></i><small id="carnetSide" class="hidden"></small>';
    nb.onclick = e => { if (e.target.id === 'carnetSide') { sideTap(); return; } carnetOpen(!nb.classList.contains('open'), 9000); };
    row.appendChild(nb); ($('hud') || document.body).appendChild(row);
    const card = document.createElement('div'); card.id = 'stCard'; card.className = 'hidden';
    document.body.appendChild(card);
  }
  let capCb = null;
  function caption(text, cb) {
    ui(); $('stCapTxt').textContent = text; $('stCapGo').textContent = (A().ui && A().ui() === 'fr') ? tx('Continuer ›') : ({ pl: 'Dalej ›', es: 'Continuar ›', pt: 'Continuar ›', it: 'Continua ›', de: 'Weiter ›' })[A().ui && A().ui()] || 'Continue ›'; /* (04/12) bouton traduit */ $('stCap').classList.remove('hidden'); capCb = cb || null;
    $('stCap').onclick = () => { $('stCap').classList.add('hidden'); const f = capCb; capCb = null; if (f) f(); };
  }
  function carnet() {
    ui(); const s = st();
    document.body.classList.toggle('story-on', !!(s && !s.off && s.step !== 'prologue'));
    if (!s || s.off || !s.obj || s.step === 'prologue') { $('carnet').classList.add('hidden'); return; }
    $('carnetTxt').textContent = s.obj; photoHint(cardStep() === 'photo');
    const sl = sideLine(); $('carnetSide').textContent = sl || ''; $('carnetSide').classList.toggle('hidden', !sl); $('carnetMail').classList.toggle('hidden', !sl);
    /* « Argent : £5 » : avec le seul « £5 », on ne comprenait pas ce que c'était (28/11) ; replié : « 👛 £5 » */
    $('carnetCoins').innerHTML = '<span class="lbl"></span><span class="pur">👛 </span>£' + (s.coins || 0); $('carnetCoins').querySelector('.lbl').textContent = (S1().money || 'Argent') + ' : ';
    $('carnet').classList.remove('hidden');
  }
  function carnetOpen(on, ms) {
    const nb = $('carnet'); if (!nb) return; nb.classList.toggle('open', !!on); clearTimeout(carnetOpen.h);
    if (on && ms) carnetOpen.h = setTimeout(() => nb.classList.remove('open'), ms);
  }
  function objective(key) { const s = st(), o = S1().obj[key] || key, changed = s.obj !== o; s.obj = o; A().save(); carnet(); setTimeout(remark, 50); if (changed && started) { carnetOpen(true, 5500); if (window.PVSFX) PVSFX('step'); } }
  let started = false; setTimeout(() => { started = true; }, 4000);
  function card(title, text, buttons) {
    ui(); const c = $('stCard'); c.innerHTML = '';
    const box = document.createElement('div'); box.className = 'stBox';
    const h = document.createElement('h2'); h.textContent = title; const p = document.createElement('p'); p.textContent = text;
    box.append(h, p);
    buttons.forEach(([label, fn, cls]) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls || 'btn'; b.textContent = label; b.onclick = () => { c.classList.add('hidden'); fn(); }; box.appendChild(b); });
    c.appendChild(box); c.classList.remove('hidden');
  }

  /* ---------- dialogues : version débutant ou confirmé, prénom et épellation remplis ---------- */
  function prep(d) {
    const s = st(), conf = s.reg === 'conf', n = (A().P().pseudo || 'Alex').replace(/[^A-Za-zÀ-ÿ\- ]/g, '').trim() || 'Alex';
    const letters = n.toUpperCase().replace(/[^A-Z]/g, '').split('');
    const sp = letters.join(' - '), w = letters.slice(); if (w.length > 1) { const t = w[0]; w[0] = w[1]; w[1] = t; } else w.push('E');
    const fillS = x => typeof x === 'string' ? x.replace(/\{n\}/g, n).replace(/\{sp\}/g, sp).replace(/\{sw\}/g, w.join(' - ')) : x;
    const nodes = {}, opts = {};
    Object.keys(d.nodes).forEach(k => { const v = d.nodes[k]; nodes[k] = [fillS(conf && v[3] ? v[3] : v[0]), (x => ({ fr: fillS(x.fr), en: fillS(x.en) }))(conf && v[3] && v[4] ? v[4] : v[1]) /* (12/12) « en » : traduction anglaise de la copie turque (absente ailleurs) */, v[2], (d.listen || []).includes(k) ? 'listen' : undefined]; });
    Object.keys(d.opts).forEach(k => {
      opts[k] = d.opts[k].map(o => {
        const r = Object.assign({}, o);
        r.t = fillS(conf && o.tc ? o.tc : o.t); r.tr = (x => ({ fr: fillS(x.fr || ''), en: fillS(x.en) }))((conf && o.trc) || o.tr || {});
        if (o.reply) r.reply = [fillS(conf && o.reply[2] ? o.reply[2] : o.reply[0]), (x => ({ fr: fillS(x.fr), en: fillS(x.en) }))(conf && o.reply[2] && o.reply[3] ? o.reply[3] : o.reply[1])];
        return r;
      });
      /* ordre mélangé : la bonne réponse n'est pas toujours la première ; « répéter » et « je ne comprends pas » restent en dernier */
      const main = opts[k].filter(o => !o.again && !o.dk), tail = opts[k].filter(o => o.again || o.dk);
      if (!TESTMODE) for (let i = main.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = main[i]; main[i] = main[j]; main[j] = t; }
      opts[k] = main.concat(tail);
    });
    return { nodes, opts };
  }
  /* ?test (tests automatiques) : pas de mélange, pour des parties reproductibles */
  const TESTMODE = /[?&]test\b/.test(location.search);
  let after = null;
  function talk(who, key, cb) { after = cb || null; A().openStory(who, S1().who[who] || who, prep(S1().dlg[key]), S1().pitch[who] || 1); }
  function talkFrom(who, key, from, cb) { const d = prep(S1().dlg[key]); if (d.nodes[from]) d.nodes.start = d.nodes[from]; after = cb || null; A().openStory(who, S1().who[who] || who, d, S1().pitch[who] || 1); }

  /* ---------- le test de niveau : deux questions par niveau (1 = A1, 2 = A2, 3 = B1) ;
     un niveau n'est validé que si ses deux réponses sont justes ; on s'arrête gentiment après le premier niveau raté ---------- */
  let test = null;
  function choose(o) {
    if (o.flag) flag(o.flag);
    if (!test || o.pl == null) return null;
    const lv = o.lv || 1; test.ans[lv] = (test.ans[lv] || 0) + 1; if (o.pl) test.ok[lv] = (test.ok[lv] || 0) + 1; else test.fail[lv] = 1;
    if (test.fail[lv] && test.ans[lv] >= 2 && o.to !== 'END') return { to: 'END', reply: [PV.TR_COPY ? 'Merak etme. Sonra konuşuruz!' : "Don't worry. Let's talk later!", { fr: tx('Pas de souci. On parlera plus tard !') }] };
    return null;
  }
  /* niveau du cadre européen : le plus haut niveau dont tous les niveaux en dessous sont validés */
  function cefr() { let L = 0; for (let k = 1; k <= 3; k++) { if ((test.ok[k] || 0) >= 2 && !test.fail[k]) L = k; else break; } return ['A0', 'A1', 'A2', 'B1'][L]; }
  function levelCard(c, cb) { const m = S1().level; card(m.title.replace('{c}', c === 'B1' ? tx('B1 ou plus') : c), m[c] + ' ' + m.note, [['OK', cb]]); }
  let payHook = null; /* (01/12) au moment où l'on paie Fiona : le béret va sur la tête avant « It looks lovely on you! » */
  function flag(f) {
    const s = st(); s.has = s.has || {}; s.has[f] = 1;
    if (f === 'brush') s.coins = Math.max(0, (s.coins || 0) - 2);
    if (f === 'paid' || f === 'paid2') s.coins = (s.coins || 0) + 5;
    if (f === 'buy' && payHook) { const h = payHook; payHook = null; h(); }
    if (f === 'photo' && A().photoCard) setTimeout(() => A().photoCard(S1().photo), 2600); /* (29/11) Maya te montre vraiment la photo */
    A().save(); carnet();
  }
  const has = k => { const s = st() || {}; if (k === 'coins2') return (s.coins || 0) >= 2; return !!(s.has && s.has[k]); };
  function skipBtn(on) {
    let b = $('stSkip');
    if (on && !b) { b = document.createElement('button'); b.type = 'button'; b.id = 'stSkip'; b.className = 'pillBtn'; b.textContent = S1().skip; const t = document.querySelector('#dlg .talk'); if (t) t.appendChild(b); b.onclick = () => { test.skip = true; test.bad = 9; A().closeDlg(); }; }
    if (!on && b) b.remove();
  }

  /* ---------- les étapes ---------- */
  const town = () => A().town();
  function startCard() {
    const t = S1().start;
    card(t.title, t.text, [[t.deb, () => begin('deb', false)], [t.test, () => begin('deb', true)]]); /* (04/12) plus de mode libre : l'histoire est imposée */
  }
  function begin(reg, withTest) { A().L().story = { ch: 1, step: 'prologue', reg, coins: 0, has: {}, test: withTest ? 1 : 0 }; A().save(); prologue(); }
  let fIv = 0;
  function prologue() {
    const T = town(); if (!T || !T.actor) { setTimeout(prologue, 400); return; }
    busy = true; T.lock(true); T.suitcase('me'); if (T.placeAtStation) T.placeAtStation(); /* (04/12) on arrive en train */
    caption(S1().cap.arrive, () => {
      busy = false; T.lock(false); objective('fountain');
      const t0 = Date.now(); clearInterval(fIv);
      fIv = setInterval(() => { const p = T.mePos(); if (Math.hypot(p.x, p.z) < 6 || Date.now() - t0 > 5000) /* (10/12) le voleur arrive plus tôt (avant : 40 s ou tout près de la fontaine) */ { clearInterval(fIv); thiefScene(); } }, 300);
    });
  }
  function thiefScene() {
    const T = town(); busy = true; T.lock(true);
    const p = T.mePos(), ex = T.exitPt(13.5), L = Math.hypot(p.x - ex[0], p.z - ex[1]) || 1, ux = (ex[0] - p.x) / L, uz = (ex[1] - p.z) / L;
    T.actor('thief', { show: true, at: [p.x + ux * 4.5, p.z + uz * 4.5] });
    T.goTo('thief', [[p.x + ux * 1.1, p.z + uz * 1.1]], 2.2, /* (10/12) plus près et plus vite : il arrive en 2 s */ () => talk('thief', 'thief', () => {
      T.suitcase('thief');
      T.goTo('thief', [[p.x + ux * 7, p.z + uz * 7], ex], 4.8, () => { T.actor('thief', { show: false }); T.suitcase(null); });
      setTimeout(() => caption(S1().cap.stolen, () => { set('step', 'tom'); tom(); }), 1600);
    }));
  }
  function tom() {
    const T = town(); busy = true; T.lock(true);
    caption(S1().cap.someone, () => {
      T.actor('tom', { show: true, home: true });
      const go = () => { if (!T.approach('tom', () => afterApproach(), true)) setTimeout(go, 300); };
      go();
    });
    function afterApproach() {
      if (st().test) { test = { ok: {}, fail: {}, ans: {} }; talk('tom', 'test', () => { const c = test.skip ? 'A0' : cefr(), r = c === 'A2' || c === 'B1' ? 'conf' : 'deb'; test = null; skipBtn(false); set('reg', r); set('cefr', c); levelCard(c, () => talkFrom('tom', 'tomHelp', 'f1', toWork)); /* (01/12) Tom parle d'abord de son amitié avec ton grand-père */ }); /* (30/11) après le test, Tom ne recommence pas par « Oh dear, are you all right? » : on vient de parler */ setTimeout(() => skipBtn(true), 600); }
      else talk('tom', 'tomHelp', toWork);
    }
  }
  function toWork() { const T = town(); busy = false; T.lock(false); T.actor('tom', { show: false, home: true }); set('step', 'work'); objective('work'); }
  function work() {
    busy = true;
    const B = window.PVBakery || {}, LK = S1().looks;
    if (B.jobStart) B.jobStart();
    const custom = (who, cb) => B.cust ? B.cust(LK[who], () => talk(who, who, () => B.custLeave(cb))) : talk(who, who, cb);
    talk('tom', 'shop', () => custom('jack', () => custom('patel', () => talk('tom', 'pay', () => { if (B.jobEnd) B.jobEnd(); busy = false; set('step', 'errands'); errands(); }))));
  }
  /* après le travail, Tom a une réplique courte (comme dans Animal Crossing ou Stardew Valley : une scène jouée ne se rejoue pas toute seule),
     et on peut choisir de l'aider à nouveau au comptoir : on repasse Jack et Mrs Patel, pour s'entraîner (sans salaire) */
  function replayWork() {
    busy = true;
    const B = window.PVBakery || {}, LK = S1().looks;
    if (B.jobStart) B.jobStart();
    const custom = (who, cb) => B.cust ? B.cust(LK[who], () => talk(who, who, () => B.custLeave(cb))) : talk(who, who, cb);
    const two = (st().ch || 1) >= 2 ? ['fraser', 'ewan'] : ['jack', 'patel']; /* (01/12) au chapitre 2, d'autres clients */
    custom(two[0], () => custom(two[1], () => { if (B.jobEnd) B.jobEnd(); busy = false; }));
  }
  /* (01/12) chapitre 2 : la matinée chez Tom, de nouveaux clients ; Mrs MacLeod a perdu son chien */
  function work2() {
    if (busy) return; busy = true;
    const B = window.PVBakery || {}, LK = S1().looks;
    if (B.jobStart) B.jobStart();
    const custom = (who, cb) => B.cust ? B.cust(LK[who], () => talk(who, who, () => B.custLeave(cb))) : talk(who, who, cb);
    talk('tom', 'shop2', () => custom('fraser', () => custom('macleod', () => talk('tom', 'pay2', () => { if (B.jobEnd) B.jobEnd(); busy = false; c2posters(); }))));
  }
  function bakerTalk() {
    const s = st(); if (!s || s.off || busy || ['prologue', 'tom', 'work', 'c2morning'].includes(s.step)) return false;
    if (s.step === 'c2tom') { talk('tom', 'tomK', () => { if (has('k_tom')) c2step('c2rosa'); }); return true; }
    talk('tom', 'tomLater', () => { const t = st(); if (t.has && t.has.rework) { delete t.has.rework; A().save(); replayWork(); } });
    return true;
  }
  function errands() {
    const s = st(), T = town();
    if (s.has.police && s.has.brush) { set('step', 'phone'); objective('phone'); return; }
    if (T) { T.actor('jones', { show: true, home: true }); T.actor('okafor', { show: true, home: true }); }
    objective(s.has.police ? 'brush' : s.has.brush ? 'police' : 'errands');
  }
  function end() {
    const T = town(); busy = true; T.lock(true); /* (01/12) Mr Pemberton reste devant le café (il disparaissait d'un coup) */
    const ex = T.exitPt(9.8), ex2 = T.exitPt(14);
    T.actor('thief', { show: true, at: ex }); T.goTo('thief', [ex2], 4.5, () => T.actor('thief', { show: false }));
    /* (01/12) la fin allait trop vite : deux légendes pour remettre les morceaux dans l'ordre, avant la cassette */
    const C = S1().cap, then = (k, f) => C[k] ? () => caption(C[k], f) : f;
    caption(C.end, then('recap', then('recap2', () => caption(C.cassette || '', () => {
      busy = false; T.lock(false); set('step', 'done'); objective('done'); A().reward(40);
      const c = S1().endCard; card(c.title, c.text, [[c.ok, startCh2], [c.later || tx('Plus tard'), () => {}, 'btn ghost']]);
    }))));
  }

  /* ---------- chapitre 2 « Le double des clés » (29/11) : Pemberton → Tom → Rosa → Leo, qui a la clé ---------- */
  const C2 = () => S1().c2;
  /* (01/12) entre les chapitres : la nuit tombe (fondu, heure de la ville à 22 h 30), on dort chez Tom, le matin revient (7 h 30)
     et on se réveille devant la boulangerie */
  function night(cb) {
    const T = town(), C = C2().cap; busy = true; if (T) T.lock(true);
    let fx = $('nightFx'); if (!fx) { fx = document.createElement('div'); fx.id = 'nightFx'; fx.innerHTML = '<i aria-hidden="true">☾</i><p></p><b class="nfZ" aria-hidden="true">z z z</b>'; document.body.appendChild(fx); }
    fx.querySelector('p').textContent = C.night || ''; void fx.offsetWidth; fx.classList.add('on');
    setTimeout(() => { if (T && T.setHour) T.setHour(22.5); }, 1300);
    setTimeout(() => { if (T) { if (T.setHour) T.setHour(7.5); if (T.placeAtBakery) T.placeAtBakery(); } }, 5000);
    setTimeout(() => fx.classList.remove('on'), 5600);
    setTimeout(() => { busy = false; if (T) T.lock(false); caption(C.morning || '', cb); }, 6900);
  }
  function startCh2() {
    night(() => {
      const c = C2().card;
      card(c.title, c.text, [[c.ok, () => { const s = st(); s.ch = 2; s.step = 'c2morning'; A().save(); objective(C2().obj.morning); const T = town(); if (T) T.actor('pemberton', { show: true, home: true }); }]]);
    });
  }
  /* (01/12) les affiches « Lost dog » : trois poteaux (poste, café, fontaine), la grande affiche orange montre le suivant */
  const posterCount = () => { const h = (st() || {}).has || {}; return [0, 1, 2].filter(i => h['poster' + i]).length; };
  function posterObjective() { objective(C2().obj.posters.replace('{n}', posterCount())); }
  function showPosters() { const T = town(), s = st(); if (!T || !T.posters || !s || s.off) return; const h = s.has || {}; if (s.step !== 'c2posters' && !h.poster0 && !h.poster1 && !h.poster2) return; T.posters({ show: s.step === 'c2posters', stuck: [0, 1, 2].map(i => !!h['poster' + i]) }); }
  function c2posters() { set('step', 'c2posters'); posterObjective(); showPosters(); remark(); }
  function stickPoster(i) {
    flag('poster' + i); showPosters(); if (window.PVSFX) PVSFX('ok');
    if (i === 0 && SD().brodiePoster) { const l = SD().brodiePoster; A().line('brodie', l[0], l[1], S1().pitch.brodie); }
    const n = posterCount(), C = C2().cap; busy = true; remark();
    setTimeout(() => caption(C.poster.replace('{n}', n), () => {
      busy = false;
      if (n >= 3) caption(C.postersDone, () => { c2step('c2intro'); showPosters(); remark(); });
      else { posterObjective(); remark(); }
    }), i === 0 ? 1500 : 300);
  }
  function c2step(step) { set('step', step); objective(C2().obj[step.slice(2)]); }
  function c2end() {
    const T = town(); busy = true; const c = C2().cap;
    caption(c.inside, () => caption(c.cassette, () => caption(c.crane, () => caption(c.teaser || '', () => { /* (01/12) teaser du chapitre 3 */
      busy = false; set('step', 'done'); objective(tx('Chapitre 2 terminé. Explore ta nouvelle ville !')); A().reward(60);
      const e = C2().endCard; card(e.title, e.text, [[e.ok, () => { if (window.PVAskSignup) PVAskSignup(); if (window.PVCh3) setTimeout(PVCh3.offer, 600); }]]); /* (08/12) le chapitre 3 s'enchaîne */
    }))));
  }
  function marks() {
    const s = st(); if (!s || s.off) return [];
    if (s.step === 'c2intro') return ['pemberton'];
    if (s.step === 'c2rosa') return ['rosa']; if (s.step === 'c2leo') return ['leo'];
    if (s.step === 'errands') return [!s.has.police && 'jones', !s.has.brush && 'okafor'].filter(Boolean);
    if (s.step === 'clue') return ['maya']; if (s.step === 'lie') return ['pemberton'];
    return [];
  }
  const remark = () => { try { A().refreshMarkers(); } catch (e) { /* */ } };
  /* recommencer : l'histoire seule, ou tout */
  function restart(all) {
    const R = S1().restart;
    card(R.title, all ? R.all : R.story, [[R.yes, () => { A().restart(all); }], [R.no, () => {}, 'btn ghost']]);
  }
  /* ---------- à côté de l'histoire (29/11) : l'argent sert enfin, et la carte postale pour maman ----------
     Gagner : pièces par terre (3 par jour), deux livres par client servi chez Tom, le billet de maman.
     Dépenser : la boutique de souvenirs (accessoires portés tout de suite), la carte postale et son timbre. */
  const SD = () => S1().side;
  const money = () => (st() || {}).coins || 0;
  function addMoney(n) { const s = st(); if (!s || s.off) return; s.coins = Math.max(0, (s.coins || 0) + n); A().save(); carnet(); }
  const unlocked = () => { const s = st(); return !!(s && !s.off && s.has && s.has.paid); };
  const pounds = n => (SD().numbers[n] || n) + ' ' + SD().pound[n === 1 ? 0 : 1];
  /* ce que le joueur porte : s.items (achetés), s.wear (place → objet) */
  function applyLook(re) {
    const s = st(); if (!window.PVClay) return;
    const base = PVClay.baseLook || (PVClay.baseLook = Object.assign({}, PVClay.playerLook)), lk = Object.assign({}, base);
    const wear = (s && !s.off && s.wear) || {};
    Object.keys(wear).forEach(slot => { const it = SD().items.find(x => x.id === wear[slot]); if (it) Object.assign(lk, it.look); });
    lk.rose = PVClay.playerLook.rose; PVClay.playerLook = lk;
    const T = town(); if (re && T && T.rewear) T.rewear();
  }
  function shop() {
    const s = st(), D = SD(), c = $('stCard'); ui(); c.innerHTML = '';
    const box = document.createElement('div'); box.className = 'stBox shopBox';
    const h = document.createElement('h2'); h.textContent = D.shop.title;
    const p = document.createElement('p'); p.textContent = D.shop.sub.replace('{c}', money());
    const grid = document.createElement('div'); grid.className = 'shopGrid';
    s.items = s.items || {}; s.wear = s.wear || {};
    D.items.forEach(it => {
      const own = !it.food && s.items[it.id];
      const b = document.createElement('button'); b.type = 'button'; b.className = 'shopIt' + (own ? ' mine' : '') + (own && s.wear[it.slot] === it.id ? ' on' : '');
      b.innerHTML = '<i></i><b></b><small></small><em></em>';
      b.querySelector('i').textContent = it.e; b.querySelector('b').textContent = it.en.replace(/^an? /, ''); b.querySelector('small').textContent = it.fr;
      b.querySelector('em').textContent = own ? (s.wear[it.slot] === it.id ? D.shop.mine : D.shop.off) : '£' + it.price + (it.food && A().catFood() ? ' · ' + D.shop.have.replace('{n}', A().catFood()) : '');
      b.onclick = () => {
        if (own) { if (s.wear[it.slot] === it.id) { delete s.wear[it.slot]; A().line('me', D.offLine[0], D.shop.removed); } else { s.wear[it.slot] = it.id; A().line('me', D.wearLine[0], D.shop.on); } A().save(); applyLook(true); shop(); return; }
        if (money() < it.price) { c.classList.add('hidden'); caption(D.noMoney.replace('{p}', it.price).replace('{c}', money())); return; }
        c.classList.add('hidden'); buy(it);
      };
      grid.appendChild(b);
    });
    const x = document.createElement('button'); x.type = 'button'; x.className = 'btn ghost'; x.textContent = D.shop.close; x.onclick = () => c.classList.add('hidden');
    box.append(h, p, grid, x); c.appendChild(box); c.classList.remove('hidden');
  }
  /* acheter = une vraie petite conversation : demander le prix, le prendre (ou le trouver trop cher), payer (textes dans story-data, side.buy) */
  function buy(it) {
    const n = it.price, w = pounds(n), base = it.fr.replace(/^(une?) /, ''), V = { it: it.it, en: it.en, the: it.en.replace(/^an? /, 'the '), w, W: w[0].toUpperCase() + w.slice(1), fr: it.fr, ce: PV.STORY_LANG && PV.STORY_LANG !== 'fr' ? it.fr[0].toUpperCase() + it.fr.slice(1) : (/^une /.test(it.fr) ? 'Cette ' : 'Ce ') + base, n: String(n), s: n > 1 ? 's' : '', thx: SD().thanks[it.food ? 'food' : 'wear'][0], thxFr: SD().thanks[it.food ? 'food' : 'wear'][1] };
    const fillV = x => typeof x === 'string' ? x.replace(/\{(it|en|the|w|W|fr|ce|n|s|thx|thxFr)\}/g, (m, k) => V[k]) : Array.isArray(x) ? x.map(fillV) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fillV(v)])) : x;
    payHook = it.food ? null : () => { const s = st(); s.items = s.items || {}; s.wear = s.wear || {}; s.items[it.id] = 1; s.wear[it.slot] = it.id; applyLook(true); };
    after = () => {
      payHook = null; const s = st(); if (!s.has || !s.has.buy) return; delete s.has.buy;
      s.coins = Math.max(0, (s.coins || 0) - n); const Fr = it.fr[0].toUpperCase() + it.fr.slice(1);
      if (it.food) { A().addFood(1); A().save(); carnet(); A().gift(it.e, Fr, SD().shop.gotFood.replace('{n}', A().catFood()), 'buy'); A().reward(5); return; }
      s.items = s.items || {}; s.wear = s.wear || {}; s.items[it.id] = 1; s.wear[it.slot] = it.id;
      A().save(); carnet(); applyLook(true); if (A().gift) A().gift(it.e, Fr, SD().shop.got, 'buy'); A().reward(10);
    };
    A().openStory('fiona', S1().who.fiona, prep(fillV(SD().buy)), S1().pitch.fiona);
  }
  function shopItem(key) {
    const s = st(), D = SD(), it = D.items.find(x => x.id === key); if (!it) return;
    if (!unlocked()) { A().line('fiona', SD().fiona[0], SD().fiona[1], S1().pitch.fiona); return; }
    s.items = s.items || {}; s.wear = s.wear || {};
    const own = !it.food && s.items[it.id];
    if (own) { if (s.wear[it.slot] === it.id) { delete s.wear[it.slot]; A().line('me', D.offLine[0], D.shop.removed); } else { s.wear[it.slot] = it.id; A().line('me', D.wearLine[0], D.shop.on); } A().save(); applyLook(true); return; }
    if (money() < it.price) { caption(D.noMoney.replace('{p}', it.price).replace('{c}', money())); return; }
    buy(it);
  }
  /* la carte postale : où en est-on ? */
  function cardStep() {
    const s = st(); if (!s || s.off || !s.has || !s.has.call) return null;
    const h = s.has;
    /* (01/12) après la première carte : une nouvelle photo, une nouvelle carte (sans réponse de maman cette fois) */
    if (h.mailGot) { if (h.cardBought && !h.cardWritten) return 'write'; if (h.cardWritten && !h.cardSent) return 'box'; return (s.photoN || 0) > (s.cardN || 0) && A().cardPhoto() ? 'post' : null; }
    if (h.cardSent) return s.sentDay && s.sentDay !== A().today() ? 'mail' : null;
    if (h.cardWritten) return 'box'; if (h.cardBought) return 'write';
    return A().cardPhoto() ? 'post' : 'photo';
  }
  /* (01/12) le bouton 📷 Photo clignote en orange tant qu'il faut une photo pour la carte de maman */
  function photoHint(on) { const b = $('photoBtn'); if (b) b.classList.toggle('needed', !!on && cardStep() === 'photo'); }
  function sideLine() { const k = cardStep(), h = (st() || {}).has || {}; return k ? (k === 'post' && h.mailGot && SD().card.again ? SD().card.again : SD().card.steps[k]) : ''; }
  function sideTap() { const k = cardStep(), C = SD().card; if (k === 'write') writeCard(); else if (k) caption(k === 'photo' ? C.noPhoto : C.steps[k]); }
  function postOffice() {
    const k = cardStep(), C = SD().card;
    if (k === 'photo') { if (C.noPhotoLine) A().line('brodie', C.noPhotoLine[0], C.noPhotoLine[1], S1().pitch.brodie); setTimeout(() => caption(C.noPhoto), 400); photoHint(true); return true; }
    if (k === 'post') { if (money() < 2) { caption(SD().noMoney.replace('{p}', 2).replace('{c}', money())); return true; }
      { const s = st(), h = s.has; if (h.mailGot) { delete h.cardBought; delete h.cardWritten; delete h.cardSent; } }
      talk('brodie', 'postCard', () => { if (has('cardBought')) { const s = st(); s.cardN = s.photoN || 0; addMoney(-2); writeCard(); } }); return true; }
    if (k === 'write') { writeCard(); return true; }
    if (k === 'box') { caption(C.steps.box); return true; }
    if (k === 'mail') { talk('brodie', 'postMail', () => { if (has('mailGot')) caption(C.reply, () => { addMoney(5); A().reward(20); }); }); return true; }
    return false;
  }
  /* écrire la carte : une phrase par ligne, en anglais ; on entend chaque phrase en la touchant */
  function writeCard() {
    const C = SD().card, s = st(); ui();
    const el = $('postcardW') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'postcardW' });
    const pick = (s.cardText && s.cardText.length === 3) ? s.cardText.slice() : [0, 0, 0];
    const name = (A().P().pseudo || 'Alex').replace(/[^A-Za-zÀ-ÿ\- ]/g, '').trim() || 'Alex';
    el.innerHTML = `<div class="pcBox"><h2></h2><p class="pcSub"></p><div class="pcCard"><div class="pcFront"><img alt=""></div><div class="pcBack"><div class="pcMsg"></div><div class="pcAddr"><span class="pcStamp">✉</span></div></div></div><div class="pcRows"></div><button type="button" class="btn pcOk"></button></div>`;
    el.querySelector('h2').textContent = C.writeTitle; el.querySelector('.pcSub').textContent = C.writeSub; el.querySelector('.pcOk').textContent = C.writeOk;
    el.querySelector('img').src = A().cardPhoto() || '';
    const addr = el.querySelector('.pcAddr'); C.address.forEach(l => { const d = document.createElement('div'); d.textContent = l; addr.appendChild(d); });
    const msg = el.querySelector('.pcMsg'), rows = el.querySelector('.pcRows');
    const draw = () => { msg.innerHTML = ''; [C.dear].concat(C.rows.map((r, i) => r[pick[i]][0])).concat([C.love, name]).forEach(l => { const d = document.createElement('div'); d.textContent = l; msg.appendChild(d); }); };
    C.rows.forEach((r, i) => { const row = document.createElement('div'); row.className = 'pcRow';
      r.forEach((o, j) => { if (o[2] && !has(o[2])) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'pcOpt' + (pick[i] === j ? ' on' : ''); b.innerHTML = '<b></b><small></small>'; b.querySelector('b').textContent = o[0]; b.querySelector('small').textContent = o[1];
        b.onclick = () => { pick[i] = j; row.querySelectorAll('.pcOpt').forEach(x => x.classList.remove('on')); b.classList.add('on'); draw(); A().line('me', o[0], o[1]); }; row.appendChild(b); });
      rows.appendChild(row); });
    draw();
    el.querySelector('.pcOk').onclick = () => { s.cardText = pick; el.classList.remove('show'); flag('cardWritten'); A().reward(15); caption(C.steps.box); A().refreshMarkers(); };
    el.classList.add('show');
  }
  function postIt() {
    const C = SD().card; A().line('me', C.postedLine[0], C.postedLine[1]); if (window.PVSFX) PVSFX('post');
    const s = st(), again = !!(s.has && s.has.mailGot); s.sentDay = A().today(); flag('cardSent'); A().reward(again ? 10 : 30);
    setTimeout(() => caption(again && C.postedAgain ? C.postedAgain : C.posted), 1600); A().refreshMarkers();
  }
  /* ---------- branchements : le jeu demande à l'histoire si elle veut prendre la main ---------- */
  window.PVStory = {
    /* au lancement de la ville : true si l'histoire s'en occupe (carte de départ ou reprise) */
    boot() {
      ui(); const s = st();
      if (gated()) { carnet(); return false; }
      if (s && s.off) { A().L().story = null; A().save(); startCard(); return true; } /* (04/12) ceux qui avaient choisi le mode libre : on leur propose l'histoire */
      if (!s) { startCard(); return true; }
      const T = town();
      if (s.step === 'prologue') { prologue(); return true; }
      /* (29/11) parties commencées avec l'ancien chapitre 2 « Les garants » : on reprend la chasse au double des clés chez Tom */
      if (s.step === 'c2' || s.step === 'c2key') { s.step = 'c2tom'; s.obj = C2().obj.tom; A().save(); }
      setTimeout(remark, 600);
      if (s.step === 'tom') { tom(); return true; }
      if (s.step === 'errands') errands();
      /* (29/11) une fois rencontrés, le policier (devant la mairie) et le pharmacien restent dans la ville */
      if (T && !['tom', 'work', 'errands'].includes(s.step)) { T.actor('jones', { show: true, home: true }); T.actor('okafor', { show: true, home: true }); }
      /* (01/12) une fois rencontré, Mr Pemberton reste devant le café (chapitre 1 fini, chapitre 2) */
      if (T && (s.step === 'lie' || s.step === 'done' || (s.ch || 1) >= 2)) T.actor('pemberton', { show: true, home: true });
      setTimeout(showPosters, 1500); /* (01/12) les affiches du chien perdu (une fois collées, elles restent) */
      if (s.step === 'done' && (s.ch || 1) < 2) setTimeout(() => { const t = st(); if (t && t.step === 'done' && (t.ch || 1) < 2 && !busy) startCh2(); }, 4000);
      setTimeout(() => { if (!busy && $('stCard').classList.contains('hidden') && $('stCap').classList.contains('hidden') && !document.body.classList.contains('dlg-open')) PVStory.remind(); }, 9000);
      carnet(); return s.step !== 'done';
    },
    active: () => { const s = st(); return !!(s && !s.off && s.step !== 'done'); },
    busy: () => busy,
    choose, has, marks, restart, applyLook,
    /* (29/11) l'armoire, pour le sac « Mes affaires » */
    wardrobe() { const s = st(); if (!s || !s.items) return []; s.wear = s.wear || {}; return SD().items.filter(it => !it.food && s.items[it.id]).map(it => ({ id: it.id, e: it.e, name: it.fr[0].toUpperCase() + it.fr.slice(1), on: s.wear[it.slot] === it.id })); },
    toggleWear(id) { const s = st(), it = SD().items.find(x => x.id === id); if (!s || !it) return; s.wear = s.wear || {}; if (s.wear[it.slot] === id) delete s.wear[it.slot]; else s.wear[it.slot] = id; A().save(); applyLook(true); },
    /* (29/11) l'argent et la carte postale */
    /* (30/11) une histoire lue jusqu'au bout pour la première fois : une livre */
    bonus(n) { if (!unlocked()) return false; addMoney(n || 1); return true; },
    coin() { if (!unlocked()) return false; addMoney(1); const l = SD().coin; A().line('me', l[0], l[1] + ' (+£1)'); return true; },
    wage() { if (!unlocked()) return false; addMoney(2); const l = SD().wage; A().line('tom', l[0], l[1] + ' (+£2)', S1().pitch.tom); return true; },
    wantsPhoto() { return cardStep() === 'photo'; },
    photoTaken() { { const s = st(); if (s && !s.off) { s.photoN = (s.photoN || 0) + 1; A().save(); } } if (cardStep() === 'post') { const C = SD().card; setTimeout(() => caption(C.steps.post), 600); carnet(); A().refreshMarkers(); } },
    shopMarks() { const k = cardStep(), h = (st() || {}).has || {}; return (k === 'post' && !h.mailGot) || k === 'mail' ? ['post'] : k === 'box' ? ['postbox'] : []; },
    /* (01/12) la grande affiche orange : la cabine (appel à maman), puis les poteaux des affiches du chien perdu */
    sign() { const s = st(); if (!s || s.off) return null;
      if ((s.ch || 1) === 1 && s.step === 'phone') return ['phonebox', tx('📞 Téléphone ici')];
      if (s.step === 'c2posters') { const h = s.has || {}, i = [0, 1, 2].find(k => !h['poster' + k]); if (i != null) return ['poster' + i, tx('📌 Colle l’affiche ici')]; }
      return null; },
    remind() { const s = st(); if (!s || s.off || busy || !s.has || !s.has.call || s.has.cardAsk || s.has.cardSent) return false; flag('cardAsk'); caption(SD().card.remind); return true; },
    /* fin d'un dialogue de l'histoire */
    dlgEnd() { const f = after; after = null; if (f) setTimeout(f, 250); },
    /* toucher un habitant : true si l'histoire répond à sa place */
    npc(id) {
      const s = st(); if (!s || s.off || busy) return false;
      /* (29/11) Mrs Brodie devant la poste, Fiona devant la boutique de souvenirs */
      if (id === 'brodie') { if (cardStep() && postOffice()) return true; A().line('brodie', SD().brodie[0], SD().brodie[1], S1().pitch.brodie); return true; }
      if (id === 'fiona') { if (unlocked()) { shop(); return true; } A().line('fiona', SD().fiona[0], SD().fiona[1], S1().pitch.fiona); return true; }
      if (s.step === 'errands' && id === 'okafor' && !s.has.brush) { talk('okafor', 'okafor', () => { if (!has('brush') && !has('coins2')) caption(S1().cap.noMoney); errands(); }); return true; }
      if (s.step === 'errands' && id === 'jones' && !s.has.police) { talk('jones', 'jones', errands); return true; }
      if (s.step === 'clue' && id === 'maya') { talk('maya', 'maya', () => { if (has('photo')) { set('step', 'lie'); objective('lie'); town().actor('pemberton', { show: true, home: true }); } }); return true; }
      if (s.step === 'lie' && id === 'pemberton') { talk('pemberton', 'pemberton', () => { if (has('truth')) end(); else caption(S1().cap.lied); }); return true; }
      if (s.step === 'work' && id === 'baker') { work(); return true; }
      if (s.step === 'c2morning' && id === 'baker') { work2(); return true; }
      if (s.step === 'c2intro' && id === 'pemberton') { talk('pemberton', 'pem2', () => { if (has('c2go')) c2step('c2tom'); }); /* (01/12) il reste là */ return true; }
      if (s.step === 'c2tom' && id === 'baker') { talk('tom', 'tomK', () => { if (has('k_tom')) c2step('c2rosa'); }); return true; }
      if (s.step === 'c2rosa' && id === 'rosa') { talk('rosa', 'rosaK', () => { if (has('k_rosa')) c2step('c2leo'); }); return true; }
      if (s.step === 'c2leo' && id === 'leo') { talk('leo', 'leoK', () => { if (has('key')) c2end(); }); return true; }
      if (id === 'pemberton' && ((s.ch || 1) >= 2 || s.step === 'done')) { const a = S1().after, l = (s.ch || 1) < 2 ? a.pemberton : s.step === 'done' ? a.pemDone : a.pem2; A().line('pemberton', l[0], l[1], S1().pitch.pemberton); return true; }
      /* (29/11) habitant déjà vu pendant le chapitre : une réplique, pas une nouvelle discussion (Maya reprenait « where is the post office ») */
      const seen = { okafor: s.has && s.has.brush, jones: s.has && s.has.police, maya: s.has && s.has.photo };
      if (s.step !== 'done' && seen[id] && S1().after && S1().after[id]) { const l = S1().after[id]; A().line(id, l[0], l[1], S1().pitch[id]); return true; }
      return false;
    },
    /* toucher l'étiquette d'un objet : la cabine rouge */
    bakerTalk() { return bakerTalk(); },
    obj(id) {
      /* (30/11) l'étal devant la boutique de souvenirs : toucher un objet le demande à Fiona (ou le met / l'enlève s'il est déjà à toi) */
      if (id && id.startsWith('gift:')) { if (!st()) return true; /* (04/12) pas l'étal de Fiona (en anglais) à Wrocław */ if (busy) return true; shopItem(id.slice(5)); return true; }
      const s = st(); if (!s || s.off || busy) return false;
      if (id === 'bookshop' && unlocked()) { shop(); return true; }
      if (s.step === 'c2posters' && /^poster[0-2]$/.test(id)) { const i = +id.slice(6); if (!(s.has && s.has['poster' + i])) stickPoster(i); return true; }
      if (id === 'post' && cardStep()) return postOffice();
      if (id === 'postbox' && cardStep() === 'box') { postIt(); return true; }
      if (s.step === 'errands' && id === 'pharmacy' && !s.has.brush) return this.npc('okafor');
      if (s.step === 'errands' && id === 'townhall' && !s.has.police) return this.npc('jones');
      if (s.step === 'phone' && id === 'phonebox') {
        /* (01/12) on entre dans la cabine (porte qui s'ouvre, combiné à l'oreille), puis on ressort après l'appel */
        const call = () => talk('operator', 'operator', () => caption(S1().cap.mum, () => { const done = () => { flag('cardAsk'); set('step', 'clue'); objective('clue'); setTimeout(() => { if (cardStep() === 'photo') { caption(SD().card.how); photoHint(true); } }, 900); }; const tw = town(); if (tw && tw.boothOut) tw.boothOut(done); else done(); }));
        const tw = town(); if (!(tw && tw.booth && tw.booth(call))) call();
        return true;
      }
      return false;
    },
    /* entrer dans un lieu */
    place(p) { const s = st(); if (!s || s.off) return false; if (p === 'bakery' && s.step === 'work') { setTimeout(work, 1200); return true; } if (p === 'bakery' && s.step === 'c2morning') { setTimeout(work2, 1200); return true; } return false; },
    carnet,
    /* (04/12) pour le jour 1 polonais (jour1-pl.js) : les mêmes légendes et cartes */
    _k: { caption, card, ui, carnetOpen }
  };
})();
