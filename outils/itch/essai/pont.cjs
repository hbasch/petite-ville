// Conduit la version à télécharger, fabriquée avec ESSAI=1, comme Playwright conduit un navigateur. Sert à nouveau/atelier/essais/chapitres.js (APPLI=<programme>).
// Seul : node pont.cjs <programme>   dit ce que le jeu affiche
const http = require('node:http'), { spawn } = require('node:child_process'), dors = ms => new Promise(r => setTimeout(r, ms));
exports.ouvrir = async (programme, args = []) => {
  const ecoute = {}; let page = '', attente = null, tache = null;
  const S = http.createServer((q, r) => {
    r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Private-Network', 'true'); const [quoi, id] = q.url.slice(1).split('?'); let b = '';
    q.on('data', d => { b += d; }).on('end', () => {
      if (quoi === 'quoi') { page = id; attente = r; donner(); setTimeout(() => { if (attente === r) { attente = null; r.end(); } }, 5000); return; }
      r.end(); if (quoi !== 'fait') return; const v = JSON.parse(b); for (const n of v.notes || []) (ecoute.pageerror || []).forEach(f => f({ message: n }));
      const t = tache; if (!t || t.id !== id) return; tache = null; v.non ? t.non(new Error(v.non)) : t.oui(v.ok);
    });
  });
  const donner = () => { if (tache && !tache.id && attente) { tache.id = page; attente.end(tache.texte); attente = null; } };
  await new Promise((oui, non) => S.listen(9471, '127.0.0.1', oui).on('error', non));
  const P = spawn(programme, args, { stdio: 'ignore' }); let mort = false; P.on('exit', () => { mort = true; });
  const evaluate = (f, a, delai = 60000) => new Promise((oui, non) => { tache = { texte: typeof f === 'string' ? f : `(${f})(${JSON.stringify(a) ?? 'undefined'})`, oui, non }; donner(); setTimeout(() => non(new Error(mort ? 'le programme s’est arrêté' : 'la page ne répond pas')), delai).unref(); });
  const p = {
    evaluate, on: (e, f) => (ecoute[e] ??= []).push(f), addInitScript: (f, a) => evaluate(f, a), waitForTimeout: dors, innerText: s => evaluate(`document.querySelector(${JSON.stringify(s)}).innerText`),
    goto: async u => { const avant = page; await evaluate(`history.replaceState(null,'',${JSON.stringify(new URL(u).pathname + new URL(u).hash)});setTimeout(()=>location.reload(),50);1`); for (let i = 0; i < 200 && page === avant; i++) await dors(100); },
    waitForFunction: async (f, a, { timeout = 30000 } = {}) => { for (const t = Date.now(); Date.now() - t < timeout; await dors(300)) if (await evaluate(`!!(${f})(${JSON.stringify(a)})`)) return; throw new Error('attente trop longue'); },
    screenshot: async () => {},
  };
  return { page: p, close: async () => { P.kill(); await dors(1500); S.closeAllConnections(); S.close(); } };
};
if (require.main === module) (async () => {
  const c = await exports.ouvrir(process.argv[2], process.argv.slice(3)), p = c.page, notes = []; p.on('pageerror', e => notes.push(e.message));
  const pret = await p.waitForFunction(() => window.JEU?.moi && !document.querySelector('#charge').classList.contains('la'), null, { timeout: 60000 }).then(() => 1, () => 0);
  const v = await p.evaluate(async () => {
    const g = document.createElement('canvas').getContext('webgl2'), x = g?.getExtension('WEBGL_debug_renderer_info'), s = window.AudioContext && new AudioContext(), son = await fetch('../audio/' + performance.getEntriesByType('resource').length).then(r => r.status);
    const i = await new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 3000 ? requestAnimationFrame(f) : r(Math.round(n / 3)); }; requestAnimationFrame(f); });
    return { adresse: location.href, moteur: navigator.userAgent, carte: g ? g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) : 'pas de WebGL', imagesParSeconde: i, sur: isSecureContext, micro: !!navigator.mediaDevices?.getUserMedia, enregistreur: typeof MediaRecorder, son: !!s, absent: son, ecran: [innerWidth, innerHeight], texte: document.body.innerText.replace(/\s+/g, ' ').slice(0, 200) };
  });
  console.log(pret ? 'ville chargée' : 'PAS CHARGÉE', JSON.stringify(v, null, 1), notes.slice(0, 6)); await c.close(); process.exit(pret ? 0 : !v.carte || v.carte === 'pas de WebGL' ? 3 : 1);
})().catch(e => { console.log('ÉCHEC', e.message); process.exit(1); });
