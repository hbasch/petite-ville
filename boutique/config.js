/* Les réglages de la boutique, seuls à changer d'un hébergeur à l'autre. Aucune clé secrète ici.
   service : false = répétition sans Stripe (un faux paiement ouvre la ville sur l'appareil) ;
             true  = le paiement passe par la fonction Supabase « boutique » (clé Stripe de test ou réelle, posée dans ses secrets).
   test :    affiche le bandeau « boutique en test » et la carte 4242. À mettre à false avec la clé réelle, le jour de l'ouverture.
   Le même « service » est à changer dans ../config.js (clé « boutique »), que lit le jeu. */
window.BOUTIQUE = {
  service: false,
  test: true,
  prix: 7.99, devise: 'EUR', /* affiché ; le prix payé est celui de la fonction « boutique » */
  jeu: 'https://hadrienbasch.com/chatterville/play/',
  contact: 'https://hadrienbasch.com/contact.html',
  url: 'https://pafnoukayvgibwixqsgl.supabase.co/functions/v1/boutique',
  cle: 'sb_publishable_uxACSobEnLVOCReVwpv-gw_xgtPy7yu'
};
