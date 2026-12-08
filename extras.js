/* Chatterville · petits plus communs aux histoires (08/12) :
   - PVRevise(words, cb) : une courte révision en jeu au matin d'un nouveau jour (on entend un mot, on touche la bonne image) ;
   - PVAskSignup() : propose de créer un compte pour garder sa progression (invités seulement, pas plus d'une fois tous les 3 jours) ;
   - l'onde de voix dans la bulle : la classe « speaking » sur <body> tant qu'une voix joue. */
(function () {
  const A = () => window.PVA, $ = id => document.getElementById(id);
  const tx = (en, fr) => ((A() && A().ui && A().ui()) || 'fr') === 'fr' ? fr : en;
  setInterval(() => { let s = false; try { s = !!(window.PVSpeaking && PVSpeaking()); } catch (e) { /* */ } document.body.classList.toggle('speaking', s); }, 150);

  /* words : [mot, image, anglais, français] comme dans « Tes nouveaux mots » */
  window.PVRevise = function (words, cb, force) {
    const skip = !words || words.length < 4 || (/[?&]test\b/.test(location.search) && !/[?&]rev\b/.test(location.search) && !force);
    if (skip) { cb && cb(); return; }
    try { window.PVStory._k.ui(); } catch (e) { /* */ } if (!$('stCard')) { cb && cb(); return; } /* la carte d'histoire est créée à la demande */
    const pool = words.slice().sort(() => Math.random() - .5), qs = pool.slice(0, 5); let i = 0, good = 0;
    const c = $('stCard'), who = 'maya';
    const ask = () => {
      c.innerHTML = ''; const q = qs[i];
      const box = document.createElement('div'); box.className = 'stBox pvRev';
      const h = document.createElement('h2'); h.textContent = tx('Do you remember?', 'Tu te souviens ?');
      const p = document.createElement('p'); p.textContent = tx('Listen, then tap the right picture.', 'Écoute, puis touche la bonne image.') + '  ' + (i + 1) + '/' + qs.length;
      const again = document.createElement('button'); again.type = 'button'; again.className = 'btn ghost pvRevPlay'; again.textContent = '🔊 ' + tx('Listen again', 'Réécouter'); again.onclick = () => window.PVSay && PVSay(q[0], who);
      const grid = document.createElement('div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 8px';
      const others = words.filter(w => w[1] !== q[1]).sort(() => Math.random() - .5).slice(0, 2), opts = [q].concat(others).sort(() => Math.random() - .5);
      const msg = document.createElement('p'); msg.style.cssText = 'min-height:1.5em;font-weight:700;text-align:center';
      opts.forEach(o => { const b = document.createElement('button'); b.type = 'button'; b.className = 'plw'; b.dataset.ok = o === q ? 1 : 0; b.style.fontSize = '34px'; b.style.padding = '14px 4px'; b.textContent = o[1];
        b.onclick = () => { if (o !== q) { b.style.opacity = .35; b.disabled = true; msg.textContent = tx('Listen once more…', 'Écoute encore…'); if (window.PVSFX) PVSFX('no'); window.PVSay && PVSay(q[0], who); return; }
          good++; msg.textContent = q[0] + ' = ' + tx(q[2], q[3]); if (window.PVSFX) PVSFX('ok'); grid.querySelectorAll('button').forEach(x => { x.disabled = true; });
          setTimeout(() => { i++; if (i < qs.length) ask(); else end(); }, 1100); }; grid.appendChild(b); });
      box.append(h, p, again, grid, msg); c.appendChild(box); c.classList.remove('hidden');
      setTimeout(() => window.PVSay && PVSay(q[0], who), 350);
    };
    const end = () => { c.innerHTML = ''; const box = document.createElement('div'); box.className = 'stBox pvRev';
      const h = document.createElement('h2'); h.textContent = '🎉 ' + good + '/' + qs.length; const p = document.createElement('p'); p.textContent = tx('Yesterday’s words are still there. On with the day!', 'Les mots d’hier sont toujours là. En route pour la journée !');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = tx('Continue', 'Continuer'); b.onclick = () => { c.classList.add('hidden'); if (A() && A().reward) A().reward(10); cb && cb(); };
      box.append(h, p, b); c.appendChild(box); };
    ask();
  };

  window.PVAskSignup = function () {
    try {
      const a = A(); if (!a || !a.canAuth || !a.canAuth() || !a.guest || !a.guest()) return false;
      const last = +(localStorage.getItem('pv_signAsk') || 0); if (Date.now() - last < 3 * 864e5) return false;
      localStorage.setItem('pv_signAsk', String(Date.now()));
      let el = $('signAsk'); if (!el) { el = document.createElement('div'); el.id = 'signAsk'; document.body.appendChild(el); }
      el.innerHTML = ''; const t = document.createElement('p'); const b = document.createElement('b'); b.textContent = tx('Keep your progress', 'Garde ta progression'); t.appendChild(b);
      t.appendChild(document.createTextNode(' ' + tx('For now it only lives in this browser. A free account saves it and lets you play on another device.', 'Pour l’instant, elle n’existe que dans ce navigateur. Un compte gratuit la sauvegarde et te permet de jouer sur un autre appareil.')));
      const go = document.createElement('button'); go.type = 'button'; go.className = 'btn honey'; go.textContent = tx('Create my account', 'Créer mon compte'); go.onclick = () => { el.classList.remove('on'); a.signup(); };
      const no = document.createElement('button'); no.type = 'button'; no.className = 'link'; no.textContent = tx('Later', 'Plus tard'); no.onclick = () => el.classList.remove('on');
      el.append(t, go, no); void el.offsetWidth; el.classList.add('on'); return true;
    } catch (e) { return false; }
  };
})();
