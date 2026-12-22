// Un fichier du jeu qui n'arrive pas (coupure, serveur occupé, réponse trop lente) est redemandé trois fois, sinon l'écran de chargement resterait bloqué.
const demander = window.fetch.bind(window), ESSAIS = 4, PATIENCE = 15000;
window.fetch = async (url, options) => {
  if (options || typeof url !== 'string' || /^https?:/.test(url)) return demander(url, options);
  for (let n = 1; ; n++) {
    const arret = new AbortController(), t = setTimeout(() => arret.abort(), PATIENCE);
    try { const r = await demander(url, { signal: arret.signal }); if (r.status < 500 || n === ESSAIS) return r; }
    catch (e) { if (n === ESSAIS) throw e; }
    finally { clearTimeout(t); }
    await new Promise(suite => setTimeout(suite, 400 * n));
  }
};
