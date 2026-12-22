// Un fichier du jeu qui n'arrive pas (coupure, serveur occupé, réponse trop lente) est redemandé trois fois, sinon l'écran de chargement resterait bloqué.
const demander = window.fetch.bind(window), ESSAIS = 4, PATIENCE = 15000;
window.fetch = async (quoi, options) => {
  // three.js demande les modèles avec un objet Request, le reste du jeu avec une adresse
  const requete = quoi instanceof Request, adresse = new URL(requete ? quoi.url : quoi, location.href);
  if (options || adresse.origin !== location.origin || (requete && quoi.method !== 'GET')) return demander(quoi, options);
  for (let n = 1; ; n++) {
    const arret = new AbortController(), t = setTimeout(() => arret.abort(), PATIENCE);
    try { const r = await demander(requete ? quoi.clone() : quoi, { signal: arret.signal }); if (r.status < 500 || n === ESSAIS) return r; }
    catch (e) { if (n === ESSAIS) throw e; }
    finally { clearTimeout(t); }
    await new Promise(suite => setTimeout(suite, 400 * n));
  }
};
