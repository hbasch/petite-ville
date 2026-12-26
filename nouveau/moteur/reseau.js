// Un fichier du jeu qui n'arrive pas (coupure, serveur occupé, téléchargement qui se fige) est redemandé trois fois, sinon l'écran de chargement resterait bloqué.
const demander = window.fetch.bind(window), ESSAIS = 4, PATIENCE = 10000;      // PATIENCE : silence toléré, en ms, pas la durée totale
window.fetch = async (quoi, options) => {
  // three.js demande les modèles avec un objet Request, le reste du jeu avec une adresse
  const requete = quoi instanceof Request, adresse = new URL(requete ? quoi.url : quoi, location.href);
  if (options || adresse.origin !== location.origin || (requete && quoi.method !== 'GET')) return demander(quoi, options);
  for (let n = 1; ; n++) {
    const arret = new AbortController(); let veille;
    const attendre = () => { clearTimeout(veille); veille = setTimeout(() => arret.abort(), PATIENCE); };
    try {
      attendre();
      const r = await demander(requete ? quoi.clone() : quoi, { signal: arret.signal, cache: n > 1 ? 'reload' : 'default' });
      if (r.status >= 500 && n < ESSAIS) throw new Error(adresse.pathname + ' : ' + r.status);
      if (!r.body) return r;
      const morceaux = [], lecteur = r.body.getReader();
      for (let m; !(m = await lecteur.read()).done;) { morceaux.push(m.value); attendre(); }
      return new Response(new Blob(morceaux), { status: r.status, statusText: r.statusText, headers: { 'Content-Type': r.headers.get('Content-Type') || '' } });
    } catch (e) { if (n === ESSAIS) throw e; }
    finally { clearTimeout(veille); }
    await new Promise(suite => setTimeout(suite, 400 * n));
  }
};

/* les textes et les réglages. En français, l'espace devant : ; ! ? » et après « se colle au mot : sinon le signe se retrouve seul au début ou au bout d'une ligne */
const coller = (_, v) => typeof v === 'string' ? v.replace(/ (?=[:;!?»])/g, '\u00a0').replace(/« /g, '«\u00a0') : v;
/* les deux-points entre deux textes : une espace devant en français seulement */
export const points = aide => aide === 'fr' ? '\u00a0: ' : ': ';
export const texteJson = t => JSON.parse(t, coller), json = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return texteJson(await r.text()); };
