/* Chatterville · essai « espagnol à Coyoacán » (07/12) : atteint seulement par ?mexico.
   Tout le contenu libre du jeu (mots, dialogues hors histoire) n'existe pas encore en espagnol : en attendant, la langue « es »
   reprend les tables anglaises, pour que rien ne casse. Seule l'histoire (jour-es.js) est vraiment en espagnol du Mexique. */
(function () {
  const PV = window.PV; if (!PV) return;
  const seen = new Set();
  (function walk(o, d) {
    if (!o || typeof o !== 'object' || seen.has(o) || d > 7) return; seen.add(o);
    if (!Array.isArray(o) && 'en' in o && 'pl' in o && !('es' in o)) o.es = o.en;
    (Array.isArray(o) ? o : Object.values(o)).forEach(v => walk(v, d + 1));
  })(PV, 0);
  if (PV.SCENE && PV.SCENE.en) PV.SCENE.es = Object.assign({}, PV.SCENE.en, { voice: 'es-MX', baker: 'Tom' });
  if (PV.IN_LANG) Object.keys(PV.IN_LANG).forEach(k => { PV.IN_LANG[k].es = k === 'fr' ? 'espagnol' : k === 'pl' ? 'hiszpańsku' : 'Spanish'; });
  if (PV.CITY_NAME) PV.CITY_NAME.mx = 'Coyoacán'; if (PV.CITY_LOC) PV.CITY_LOC.mx = 'w Coyoacán';
})();
