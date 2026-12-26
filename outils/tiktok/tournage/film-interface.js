// Filme une scène du jeu image par image ET photographie son interface (bulles, réponses, menu) à part, sur fond transparent, pour la reposer au montage.
// Servir le dépôt sur le port 8124, puis : node film-interface.js scene.json debut fin dossier (PAS=40 : repérage, écran entier en petit)
// scene : { hash, stockage, points, zoom, cacher, actions: [{ f, parler | clic | js, attendre, photo }], parle: [[id, de, a]] }
const { chromium } = require('playwright'), fs = require('fs');
const [, , S, A, Z, OUT] = process.argv, s = JSON.parse(fs.readFileSync(S)), PAS = +process.env.PAS || 1;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: PAS > 1 ? 1 : 8 / 3, hasTouch: true, isMobile: true })).newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  /* le jeu plafonne la finesse à 2 : on la libère pour filmer en 1080 × 1920 */
  await p.route('**/moteur/jeu.js*', async r => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('Math.min(devicePixelRatio || 1, 2,', 'Math.min(devicePixelRatio || 1, 3,') }); });
  await p.addInitScript(l => { let a = 7; window.SEME = n => { a = n; }; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; window.ARRET = 1; if (location.protocol !== 'about:') for (const k in l) localStorage.setItem(k, l[k]); }, { chatter_nom: '"Sasha"', chatter_aide: 'en', chatter_niveau: '0', chatter_sait: '1', chatter_micro: '1', chatter_son: '0', ...s.stockage });
  await p.goto('http://127.0.0.1:8124/nouveau/index.html?complet' + s.hash); await p.waitForFunction(() => window.JEU && JEU.moi && JEU.D && !document.querySelector('#charge').classList.contains('la'), null, { timeout: 90000 });
  for (let i = 0; i < 12 && await p.evaluate(() => JEU.occupe); i++) { await p.evaluate(() => { [...document.querySelectorAll('#recit button')].at(-1)?.click(); }); await p.waitForTimeout(250); }
  await p.evaluate(s => {
    SEME(99); const D = JEU.D, vrai = D.rendre, hab = id => JEU.M.hab.find(h => h.id === id || (id === 'chat' && h.c.minou)); window.HAB = hab; window.DESSINE = v => { D.rendre = v ? vrai : () => {}; }; DESSINE(0); const m = JEU.moi; window.T = 0;
    for (const h of JEU.M.hab) if (s.cacher?.includes(h.id)) h.cache = true; if (s.zoom) JEU.cam.cible = s.zoom;
    if (s.points) { [m.x, m.y] = s.points[0]; const P = s.points, C = [], q = i => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i < P.length - 1; i++) for (let k = 1; k <= 24; k++) { const u = k / 24, f = j => { const a = q(i - 1)[j], b = q(i)[j], c = q(i + 1)[j], d = q(i + 2)[j]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); }; C.push([f(0), f(1)]); }
      window.MAUVAIS = C.filter(c => !JEU.sol.libre(...c)).length; m.cap = Math.atan2(C[1][0] - C[0][0], -(C[1][1] - C[0][1])); if (hab('chat')) { const c = hab('chat'); c.x = m.x - .9; c.y = m.y - .5; } for (let i = 0; i < 120; i++) { JEU.pas(1 / 20, T); T += 1 / 20; } m.trajet = C; } else for (let i = 0; i < 120; i++) { JEU.pas(1 / 20, T); T += 1 / 20; }
    window.F = 0; window.UN = () => { if (s.parle) for (const id of new Set(s.parle.map(x => x[0]))) if (hab(id)) hab(id).parle = s.parle.some(([q, a, b]) => q === id && F >= a && F < b) ? .1 : 0; JEU.pas(1 / 60, T); T += 1 / 60; F++; };
  }, s);
  console.log('points bloqués', await p.evaluate(() => (window.MAUVAIS ?? '-') + ' ' + JEU.M.hab.filter(h => !h.cache).map(h => h.id + ' ' + h.x.toFixed(1) + ',' + h.y.toFixed(1)).join(' | ')));
  const t0 = Date.now(), actions = [...(s.actions || [])]; let f = 0;
  const aller = async n => { if (n > f) await p.evaluate(n => { DESSINE(0); for (let i = 0; i < n; i++) UN(); }, n - f); f = n; };
  const agir = async () => { while (actions.length && actions[0].f <= f) { const a = actions.shift(); if (a.parler) await p.evaluate(id => JEU.parler(HAB(id)), a.parler); if (a.clic) await p.evaluate(t => { const l = [...document.querySelectorAll('#reponses button')], q = l.find(b => b.innerText.includes(t)); q.disabled = false; q.click(); }, a.clic); if (a.js) await p.evaluate(a.js); if (a.attendre) await p.waitForTimeout(a.attendre);
    if (a.photo) { const j = await p.addStyleTag({ content: '#toile{visibility:hidden!important}html,body{background:transparent!important}*{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important}' + (s.sansBoutons === false ? '' : '#coin,#quitter,#sac,#carton,#repere,#invite,#astuce,.astuce,#conseil,#aide,.errant{display:none!important}') + (a.style || '') }); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}-${a.photo}.png`, omitBackground: true }); await j.evaluate(e => e.remove()); } } };
  for (let i = +A; i < +Z; i += PAS) { while (actions.length && actions[0].f <= i) { await aller(actions[0].f); await agir(); } await aller(i);
    if (PAS > 1) { await p.evaluate(() => { DESSINE(1); JEU.pas(.0001, T); DESSINE(0); }); await p.screenshot({ path: `${OUT}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg' }); continue; }
    const d = await p.evaluate(() => { DESSINE(1); UN(); return document.querySelector('#toile').toDataURL('image/jpeg', .95); }); f++; fs.writeFileSync(`${OUT}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  console.log('fini', S, A, Z, Date.now() - t0); await b.close();
})();
