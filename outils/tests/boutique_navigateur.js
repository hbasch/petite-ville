// De la fin du chapitre 1 à l'achat, puis retour au chapitre 2, dans le vrai jeu et la vraie boutique, sans rien toucher en ligne.
// node outils/tests/boutique_navigateur.js [dossier de captures] [répétition | Stripe | privé]   (hadrienbasch.com est servi depuis ce dossier ; environ 1 min par partie)
// « privé » : le site tel qu'il sera publié à la vente, sans les chapitres payants, que le faux service envoie (outils/site).
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), DEPOT = path.join(__dirname, '../..'), CAP = process.argv[2], PARTIE = process.argv[3], TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'boutique-')); let RACINE = DEPOT;
const SITE = 'https://hadrienbasch.com', TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' };
let mal = 0; const dire = (n, ok, plus = '') => { if (!ok) mal++; console.log(ok ? 'ok   ' : 'RATÉ ', n, ok ? '' : plus); };
(async () => {
  const b = await chromium.launch(), fautes = [];
  const appareil = async (S, cles) => {
    S.demandes = []; const c = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, locale: 'fr-FR' });
    await c.route('**/*', async r => {
      const u = new URL(r.request().url()), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (u.pathname === '/functions/v1/boutique') { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: cors }); const d = r.request().postDataJSON(); S.appels.push(d); return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(d.action === 'chapitre' ? (S.etat !== 'paye' || !/^cs_test/.test(d.achat) || d.ville !== 'coyoacan' ? { refuse: true } : { contenu: fs.readFileSync(`${TMP}/chapitres/${d.ville}-${d.n}.json`, 'utf8'), sons: {} }) : d.action === 'payer' ? { url: 'https://checkout.stripe.com/faux?ville=' + d.ville } : d.action === 'ouvrir' ? { ville: 'coyoacan', etat: S.etat, lie: !!d.code } : { villes: S.villes || {} }) }); }
      if (u.hostname === 'checkout.stripe.com') return r.fulfill({ contentType: 'text/html', body: `<a href="${SITE}/petite-ville/boutique/?l=fr&achat=cs_test_coyoacan01">payer</a>` });
      if (u.origin !== SITE) return r.fulfill({ status: 404, headers: cors, body: '{}' });
      if (u.pathname === '/chatterville/play/') return r.fulfill({ contentType: 'text/html', body: fs.readFileSync(RACINE + '/nouveau/index.html', 'utf8').replace('<head>', '<head><base href="/petite-ville/nouveau/">') });
      let f = RACINE + decodeURIComponent(u.pathname.replace(/^\/petite-ville/, '')); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { S.demandes.push(u.pathname); return r.fulfill({ status: 404, body: '' }); }
      let corps = fs.readFileSync(f); if (S.service && f.endsWith('config.js')) corps = String(corps).replace('service: false', 'service: true').replace('prives: false', `prives: ${!!S.prives}`); return r.fulfill({ contentType: TYPES[f.split('.').pop()] || 'application/octet-stream', body: corps });
    });
    const p = await c.newPage(); p.on('pageerror', e => fautes.push(e.message)); await p.addInitScript(l => { if (location.protocol !== 'about:' && !localStorage.essai) { localStorage.essai = 1; for (const k in l) localStorage.setItem(k, l[k]); } }, { chatter_aide: 'fr', chatter_ch1_coyoacan: '{"version":1,"etape":4}', ...cles }); return p;
  };
  const pret = p => p.waitForFunction(() => window.JEU && JEU.moi && !document.querySelector('#charge').classList.contains('la'), null, { timeout: 60000 }), jeu = async (p, s) => { await p.goto('about:blank'); await p.goto(SITE + '/chatterville/play/' + s); await pret(p); };
  /* la page de fin du chapitre, comme après la dernière mission */
  const finir = async p => { await p.evaluate(() => { document.body.classList.remove('debut'); document.querySelector('#fin').classList.add('la'); document.querySelector('[data-a=fr]').click(); }); await p.waitForTimeout(400); }, bouton = p => p.evaluate(() => document.querySelector('#chapitresuivant')?.textContent), photo = async (p, n) => { if (CAP) await p.screenshot({ path: `${CAP}/${n}.png` }); };
  const cle = (p, k) => p.evaluate(k => localStorage.getItem(k), k);
  const parcours = async (S, nom) => {
    const p = await appareil(S, {}); await jeu(p, '#coyoacan'); await finir(p); dire(nom + ' : rien à vendre pour les joueurs', !await bouton(p), await bouton(p));
    await jeu(p, '?boutique#coyoacan'); await finir(p); dire(nom + ' : le bouton d\'achat à la fin du chapitre 1', /Continuer l'histoire · 7,99\s€/.test(await bouton(p)), await bouton(p)); await photo(p, nom + '-1-fin');
    await p.click('#chapitresuivant'); await p.waitForSelector('.suite h1'); dire(nom + ' : la boutique s\'ouvre sur la ville', p.url().includes('/boutique/?l=fr&ville=coyoacan') && /Coyoacán/.test(await p.textContent('.suite h1'))); await photo(p, nom + '-2-boutique'); await p.click('.suite .acheter');
    await p.click('#avant .fort'); dire(nom + ' : sans la case cochée, rien ne part', !(await p.isChecked('#avant input')) && await p.isVisible('#avant') && !S.appels.some(a => a.action === 'payer')); await p.check('#avant input'); await photo(p, nom + '-3-accord'); await p.click('#avant .fort');
    if (S.service) { await p.waitForURL('https://checkout.stripe.com/**'); await p.click('a'); }
    await p.waitForSelector('.merci .fort'); dire(nom + ' : la ville est à lui', /Coyoacán est à toi/.test(await p.textContent('.merci h1'))); await photo(p, nom + '-4-merci');
    await p.click('.merci .fort'); await p.waitForURL('**/chatterville/play/**'); await pret(p); await p.waitForTimeout(600);
    dire(nom + ' : retour au chapitre 2', await cle(p, 'chatter_chapitre_coyoacan') === '2' && await p.evaluate(() => JEU.E.ville) === 'coyoacan' && !p.url().includes('achat='), p.url()); await photo(p, nom + '-5-chapitre2');
    dire(nom + ' : les autres villes restent fermées', await p.evaluate(() => Object.keys(JSON.parse(localStorage.chatter_achats)).join()) === 'coyoacan'); return p;
  };
  if (!PARTIE || PARTIE === 'répétition') await parcours({ appels: [] }, 'répétition');
  if (!PARTIE || PARTIE === 'Stripe') {
    const S = { appels: [], service: true, etat: 'paye' }, p = await parcours(S, 'Stripe'); dire('le code de la partie ne passe jamais par la boutique', S.appels.filter(a => a.action === 'payer').every(a => !a.code));
    S.etat = 'rembourse'; await jeu(p, '#coyoacan'); await p.waitForTimeout(800); dire('remboursé : la ville se referme', await cle(p, 'chatter_achats') === '{}');
    await jeu(p, '#achat=essai_paris'); dire('un faux achat est refusé quand Stripe est branché', await cle(p, 'chatter_achats') === '{}');
    const q = await appareil({ appels: [], service: true, etat: 'paye', villes: { coyoacan: 'cs_test_coyoacan01' } }, { chatter_partie: '{"code":"ABCDEFGHJKLM","rev":3,"k":{}}' }); await jeu(q, '#coyoacan'); await q.waitForTimeout(800); dire('autre appareil, même code : la ville est ouverte', /cs_test_coyoacan01/.test(await cle(q, 'chatter_achats')));
  }
  if (!PARTIE || PARTIE === 'privé') {
    for (const [o, d] of [['publier', 'site'], ['chapitres', 'chapitres']]) execFileSync('node', [`${DEPOT}/outils/site/${o}.mjs`, `${TMP}/${d}`]); RACINE = TMP + '/site';
    const S = { appels: [], service: true, prives: true, etat: 'paye' }, p = await parcours(S, 'privé'), chap = () => S.appels.filter(a => a.action === 'chapitre').map(a => a.ville + a.n).join();
    dire('privé : le chapitre 2 vient du service', chap() === 'coyoacan2' && await p.evaluate(() => !!JEU.M.hab.length), chap()); dire('privé : rien ne manque sur le site publié', !S.demandes.length, [...new Set(S.demandes)].join(' '));
    await p.evaluate(() => localStorage.setItem('chatter_chapitre_coyoacan', '3')); S.appels.length = 0; await jeu(p, '#coyoacan'); dire('privé : le chapitre 3 aussi, avec le rappel du 2', chap().split(',').sort().join() === 'coyoacan2,coyoacan3', chap());
    S.etat = 'rembourse'; await jeu(p, '#coyoacan'); dire('privé : remboursé, le jeu s\'ouvre au chapitre 1', await cle(p, 'chatter_achats') === '{}' && await p.evaluate(() => JEU.E.ville) === 'coyoacan');
    const q = await appareil({ appels: [], service: true, prives: true, etat: 'paye' }, { chatter_chapitre_paris: '2' }); await jeu(q, '?complet#paris'); dire('privé : « ?complet » n\'ouvre plus rien', await q.evaluate(() => JEU.E.ville) === 'paris');
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  dire('aucune erreur dans la page', !fautes.length, fautes.join(' | ')); await b.close(); console.log(mal ? mal + ' raté(s)' : 'tout est bon'); process.exit(mal ? 1 : 0);
})();
