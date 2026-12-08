/* Chatterville · essai « Il registro », italien intermédiaire à Florence (08/12) : atteint seulement par ?italia.
   Comme pour le Mexique, le contenu libre du jeu n'existe pas encore en italien comme langue apprise : les tables sans « it »
   reprennent l'anglais pour que rien ne casse. Seule l'histoire (jour-it.js) est vraiment en italien. */
(function () {
  const PV = window.PV; if (!PV) return;
  const seen = new Set();
  (function walk(o, d) {
    if (!o || typeof o !== 'object' || seen.has(o) || d > 7) return; seen.add(o);
    if (!Array.isArray(o) && 'en' in o && 'pl' in o && !('it' in o)) o.it = o.en;
    (Array.isArray(o) ? o : Object.values(o)).forEach(v => walk(v, d + 1));
  })(PV, 0);
  if (PV.SCENE && PV.SCENE.en) PV.SCENE.it = Object.assign({}, PV.SCENE.en, { voice: 'it-IT', baker: 'Tom' });
  if (PV.IN_LANG) Object.keys(PV.IN_LANG).forEach(k => { PV.IN_LANG[k].it = k === 'fr' ? 'italien' : k === 'pl' ? 'włosku' : 'Italian'; });
  if (PV.CITY_NAME) PV.CITY_NAME.it = 'Firenze'; if (PV.CITY_LOC) PV.CITY_LOC.it = 'a Firenze';
})();
