/* (29/11) Langues de l'interface : on fusionne les traductions des fichiers i18n/*.js.
   - les mots traduits vont dans PV.WORDS[id][langue] et PV.WORDS[id].ex[langue] ;
   - une clé d'interface absente d'une langue vient de l'anglais, puis du français ;
   - PV.UI_LANGS : les langues proposées au joueur ; PV.STORY_UI : celles où l'histoire est déjà traduite
     (ailleurs, on joue en mode libre en attendant la traduction des textes de l'histoire). */
(function () {
  Object.keys(PV.I18N_WORDS || {}).forEach(l => {
    const W = PV.I18N_WORDS[l];
    Object.keys(W).forEach(id => { const w = PV.WORDS[id]; if (!w) return; w[l] = W[id][0]; w.ex = w.ex || {}; w.ex[l] = W[id][1]; });
  });
  const names = { fr: 'Français', es: 'Español', pt: 'Português', it: 'Italiano', de: 'Deutsch', pl: 'Polski', en: 'English' };
  Object.assign(PV.UI.fr, { catPet: 'Caresser', catFeed: 'Nourrir', catAdopt: 'Adopter', catPetTr: 'Gentil chat !', catFeedTr: 'Tiens, minou !', catFullTr: 'Tu as déjà mangé aujourd’hui !' });
  Object.assign(PV.UI.pl, { catPet: 'Pogłaskaj', catFeed: 'Nakarm', catAdopt: 'Adoptuj', catPetTr: 'Dobry kotek!', catFeedTr: 'Proszę, kotku!', catFullTr: 'Już jadłeś dzisiaj!' });
  ['es', 'pt', 'it', 'de', 'en'].forEach(l => { if (PV.UI[l]) PV.UI[l] = Object.assign({}, PV.UI.fr, PV.UI.en || {}, PV.UI[l]); });
  Object.keys(PV.UI).forEach(l => { PV.UI[l].langs = Object.assign({}, names); });
  PV.UI_LANGS = ['fr', 'es', 'pt', 'it', 'de', 'pl'];
  PV.STORY_UI = ['fr'];
})();
