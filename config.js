/* Clé publique Supabase (prévue pour le navigateur, protégée par les règles RLS de la table). */
window.PV_CONFIG = {
  url: 'https://pafnoukayvgibwixqsgl.supabase.co',
  key: 'sb_publishable_uxACSobEnLVOCReVwpv-gw_xgtPy7yu',
  /* la boutique : mode d'emploi dans boutique/LISEZMOI.md */
  boutique: { adresse: 'https://hadrienbasch.com/petite-ville/boutique/', prix: 7.99, service: false, visible: false, prives: false }
};
/* ?local dans l'adresse = mode test sans serveur */
if (/[?&]local\b/.test(location.search)) window.PV_CONFIG = {};
