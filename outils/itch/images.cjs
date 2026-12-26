// Images des pages de vente : une vignette et une conversation par ville. Servir le dépôt sur le port 8124, puis : node outils/itch/images.cjs <dossier> [ville]
const { chromium } = require('/opt/node-tools/node_modules/playwright'), fs = require('node:fs'), [, , DOSSIER, SEULE] = process.argv;
const V = { edimbourg: ['English', 'Edinburgh', 'fr'], coyoacan: ['Spanish', 'Coyoacán', 'en'], paris: ['French', 'Montmartre', 'en'], istanbul: ['Turkish', 'Istanbul', 'en'], stockholm: ['Swedish', 'Stockholm', 'en'], perouse: ['Italian', 'Perugia', 'en'], paraty: ['Portuguese', 'Paraty', 'en'], suzhou: ['Chinese', 'Suzhou', 'en'] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(DOSSIER, { recursive: true });
  const ouvrir = async (v, taille, echelle) => {
    const p = await (await b.newContext({ viewport: taille, deviceScaleFactor: echelle, locale: 'en-US' })).newPage();
    await p.addInitScript(a => { localStorage.setItem('chatter_aide', a); localStorage.setItem('chatter_nom', '"Alex"'); localStorage.setItem('chatter_sait', '1'); }, V[v][2]);
    await p.goto('http://127.0.0.1:8124/nouveau/index.html?local#' + v); await p.waitForFunction(() => window.JEU?.moi && !document.querySelector('#charge').classList.contains('la'), null, { timeout: 100000 });
    await p.evaluate(() => { window.ARRET = 1; window.AVANCE = n => { const d = JEU.D.rendre; JEU.D.rendre = () => {}; for (let i = 0; i < n; i++) JEU.pas(1 / 20, performance.now() / 1000); JEU.D.rendre = d; }; }); return p;
  };
  for (const v of SEULE ? [SEULE] : Object.keys(V)) {
    let p = await ouvrir(v, { width: 630, height: 500 }, 2);
    await p.evaluate(([langue, nom]) => {
      document.querySelector('#ensemble').click(); AVANCE(120); const s = document.createElement('style'); s.textContent = '#toile{transform:scale(1.16);transform-origin:50% 0}#mission,#coin,#aide,#invite,#repere,#sac,#carton,#recit,#parole{display:none!important}.cv{position:fixed;left:0;right:0;text-align:center;z-index:99}.cv h1{font:400 100px A;color:#fff;margin:0;line-height:1;text-shadow:0 4px 0 #1f1a4299,0 0 26px #1f1a4277}.cv span{display:inline-block;background:#fffaf0;color:#3d2f26;font:800 27px F;padding:9px 24px;border-radius:99px;transform:rotate(-1deg);box-shadow:0 4px 0 #d9c9ae}@font-face{font-family:A;src:url(polices/AbrilFatface-Regular.ttf)}@font-face{font-family:F;src:url(polices/Figtree.ttf);font-weight:300 900}'; document.head.append(s);
      document.body.insertAdjacentHTML('beforeend', `<div class=cv style="top:14px"><h1>Chatterville</h1></div><div class=cv style="bottom:22px"><span>Learn ${langue} in ${nom}</span></div>`);
    }, V[v]);
    await p.waitForTimeout(1200); await p.evaluate(() => JEU.pas(1 / 60, performance.now() / 1000)); await p.screenshot({ path: `${DOSSIER}/vignette-${v}.jpg`, type: 'jpeg', quality: 90 }); await p.context().close();
    p = await ouvrir(v, { width: 1280, height: 720 }, 1.5); const qui = JSON.parse(fs.readFileSync(`${__dirname}/../../nouveau/histoires/${v}-1.json`)).etapes[0].qui;
    const suite = () => p.evaluate(() => { document.querySelector('#recit button')?.click(); AVANCE(40); }); for (let i = 0; i < 3; i++) { await suite(); await p.waitForTimeout(500); }
    await p.evaluate(q => { const h = JEU.M.hab.find(x => x.id === q); JEU.moi.x = h.x + .85; JEU.moi.y = h.y - .95; JEU.parler(h); AVANCE(120); }, qui); for (let i = 0; i < 3; i++) { await p.waitForTimeout(600); await suite(); }
    await p.waitForTimeout(1500); await p.evaluate(() => { AVANCE(20); JEU.pas(1 / 60, performance.now() / 1000); }); await p.screenshot({ path: `${DOSSIER}/parler-${v}.jpg`, type: 'jpeg', quality: 88 }); console.log(v, (await p.innerText('#parole').catch(() => '')).replace(/\s+/g, ' ').slice(0, 120)); await p.context().close();
  }
  await b.close();
})();
