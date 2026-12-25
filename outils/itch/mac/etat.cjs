// Ouvre la version à télécharger et dit ce qu'elle affiche : node etat.cjs <programme> [options d'Electron]   (PLAYWRIGHT=<dossier du module>)
// node etat.cjs --origine <Electron sans jeu> : réussit si la machine elle-même n'a pas de 3D
const { _electron } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright'), [, , ...mots] = process.argv, origine = mots[0] === '--origine' && mots.shift(), [programme, ...args] = mots;
(async () => {
  const a = await _electron.launch({ executablePath: programme, args, timeout: 40000 }), p = await a.firstWindow(), notes = [];
  if (origine) { const gl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2')); console.log('Electron sans le jeu :', gl ? '3D présente' : 'pas de 3D'); await a.close(); process.exitCode = gl ? 1 : 0; return; }
  p.on('pageerror', e => notes.push(e.message)); p.on('console', m => m.type() === 'error' && notes.push(m.text())); p.on('response', r => r.status() >= 400 && notes.push(r.status() + ' ' + r.url()));
  const pret = await p.waitForFunction(() => window.JEU?.moi && !document.querySelector('#charge').classList.contains('la'), null, { timeout: 25000 }).then(() => 'ville chargée', () => 'PAS CHARGÉE');
  console.log(pret, JSON.stringify(await p.evaluate(() => {
    const g = document.createElement('canvas').getContext('webgl2'), x = g?.getExtension('WEBGL_debug_renderer_info');
    return { carte: g ? g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) : 'pas de WebGL', ecran: [innerWidth, innerHeight], texte: document.body.innerText.replace(/\s+/g, ' ').slice(0, 300) };
  }), null, 1), notes.slice(0, 6));
  await a.close(); process.exitCode = pret === 'ville chargée' ? 0 : 1;
})().catch(e => { console.log('ÉCHEC', e.message); process.exit(1); });
