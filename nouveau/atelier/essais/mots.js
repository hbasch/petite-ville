// Touche chaque mot de chaque réplique dans le jeu, au format téléphone : son aide doit s'ouvrir et rester entière dans l'écran. Servir le dépôt sur le port 8124, puis :
//   node nouveau/atelier/essais/mots.js [ville[-chapitre]] [aide] [largeur] [hauteur]        (environ 12 s par chapitre)
const { chromium } = require('/opt/node-tools/node_modules/playwright'), fs = require('fs'), [, , V, A, L = 390, H = 664] = process.argv, NOUVEAU = `${__dirname}/../../`, lire = f => JSON.parse(fs.readFileSync(NOUVEAU + f)), COMBIEN = lire('histoires/chapitres.json');
const AIDES = { edimbourg: 'fr', coyoacan: 'fr', paris: 'en', istanbul: 'fr', stockholm: 'fr', perouse: 'fr', paraty: 'fr', suzhou: 'fr', onomichi: 'fr', wroclaw: 'fr' }, liste = V?.includes('-') ? [V] : (V ? [V] : Object.keys(AIDES)).flatMap(v => Array.from({ length: COMBIEN[v] || 1 }, (_, i) => `${v}-${i + 1}`));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let faute = 0;
  for (const vc of liste) {
    const [ville, ch] = vc.split('-'), aide = A || AIDES[ville], t = lire(`langues/chapitres/${vc}.json`), phrases = [...new Set(Object.values(t.repliques).flatMap(r => r.niveaux.map(n => n[0])))];
    const c = await b.newContext({ viewport: { width: +L, height: +H }, hasTouch: true }), p = await c.newPage(), erreurs = []; p.on('pageerror', e => erreurs.push(e.message));
    await p.addInitScript(([v, a]) => { localStorage.setItem('chatter_aide', a); localStorage.setItem('chatter_niveau', 0); }, [ville, aide]);
    await p.goto(`http://127.0.0.1:8124/nouveau/index.html?local#${ville}-maquette-jour-ch${ch}`); await p.waitForFunction(() => window.JEU && JEU.moi && !document.querySelector('#charge').classList.contains('la'), null, { timeout: 90000 });
    await p.evaluate(() => { window.ARRET = 1; }); for (let i = 0; i < 4; i++) { await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('#recit button')?.click()); }
    await p.evaluate(() => { const h = JEU.M.hab.find(q => !q.c.minou);[JEU.moi.x, JEU.moi.y] = JEU.sol.proche(h.x + .6, h.y - 2.4); JEU.moi.trajet = null; JEU.parler(h); for (let i = 0; i < 60; i++) JEU.pas(.05, performance.now() / 1000); }); await p.waitForTimeout(1200);
    const r = await p.evaluate(([phrases, langue]) => {
      const dit = document.querySelector('#dit'), hors = [], muets = []; let mots = 0; dit.lang = langue;
      for (const f of phrases) {
        dit.textContent = f; document.dispatchEvent(new Event('ecrit')); const l = [...dit.querySelectorAll('.mot')]; if (!l.length) muets.push(f);
        for (const m of l) { m.click(); mots++; const g = document.querySelector('#glose'), q = g.getBoundingClientRect(), bout = Math.abs(parseFloat(g.style.getPropertyValue('--x'))); if (!g.classList.contains('la') || !q.width || q.left < 0 || q.right > innerWidth || q.top < 0 || q.bottom > innerHeight || bout > q.width / 2 - 14) hors.push(`${m.textContent} (${f})`); }
      }
      return { parle: document.body.classList.contains('parle'), mots, hors, muets };
    }, [phrases, t.langue]);
    if (!r.parle || r.hors.length || erreurs.length) faute = 1; console.log(`${vc} (${aide}) : ${phrases.length} phrases, ${r.mots} mots touchés, ${r.hors.length} aides hors de l'écran${r.parle ? '' : ', AUCUNE CONVERSATION'}`, r.hors.slice(0, 5).join(' ; '), r.muets.length ? `| sans aucun mot expliqué : ${r.muets.slice(0, 5).join(' ; ')}` : '', erreurs.join(' ; ')); await c.close();
  }
  await b.close(); process.exit(faute);
})().catch(e => { console.log('ERREUR', e.message); process.exit(1); });
