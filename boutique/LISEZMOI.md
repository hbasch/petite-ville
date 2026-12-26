# La boutique de Chatterville

Un petit site à part, sur le modèle de dumbphones.fr : pages simples, sans outil de fabrication, que l'on peut déplacer telles quelles sur un autre hébergeur. Demandé par l'utilisateur le 25/12/2026, à 7,99 € la ville.

**État : en test.** Rien n'est en vente, aucune carte n'est débitée. Adresse d'essai : https://hadrienbasch.com/petite-ville/boutique/ (non référencée).

## Ce que voit le joueur

1. Il finit le chapitre 1 ; « Continuer l'histoire · 7,99 € » ouvre la boutique sur sa ville (`?ville=paris`).
2. Il paie sur la page de Stripe et revient sur la boutique (`?achat=…`).
3. « Continuer l'histoire » rouvre le jeu, au chapitre 2. L'achat est relié au code de sa partie : le même code ouvre la ville sur un autre appareil.

## Essayer

Ouvrir https://hadrienbasch.com/chatterville/play/?boutique : le bouton d'achat apparaît sur cet appareil seulement (`?boutique=non` le retire). Un joueur ordinaire ne le voit pas.

## Les réglages

| Réglage | Où | Effet |
|---|---|---|
| `service` | `boutique/config.js` **et** `config.js` (clé `boutique`) | `false` : répétition, un faux paiement. `true` : la vraie page de Stripe, par la fonction Supabase |
| `test` | `boutique/config.js` | Bandeau « en test » et carte 4242 |
| `visible` | `config.js` | `true` : tous les joueurs voient le bouton d'achat |
| `prives` | `config.js` | `true` : les chapitres payants viennent du service, plus du site |
| prix | `boutique/config.js`, `config.js`, et `PRIX` dans `supabase/functions/boutique/index.ts` | Seul celui de la fonction est débité ; l'essai vérifie qu'ils sont égaux |

Textes en anglais, français et espagnol, villes et nombre de missions : `textes.js`. Brancher Stripe : `supabase/LISEZMOI.md`, « La boutique ».

## Pas de remboursement si on change d'avis

Décision de l'utilisateur, 26/12, 0 h 48 : « pas de remboursement ou peut-être 24 h, sinon les gens peuvent jouer et rembourser ». La boutique applique le premier choix.

- **La loi** (Code de la consommation, L221-28, 13°) : pour un contenu numérique ouvert tout de suite, les 14 jours tombent si l'acheteur donne son accord exprès, reconnaît perdre ce droit, et en reçoit la confirmation. D'où la case avant le paiement, jamais cochée d'avance : la retirer rendrait les 14 jours à l'acheteur. La fonction refuse un paiement sans elle, et Stripe garde la date de l'accord (`metadata[accord]`).
- **La confirmation** est écrite dans la description du paiement. À vérifier avec Stripe : qu'elle apparaît bien dans le reçu envoyé par e-mail (à activer dans ses réglages) ; sinon, envoyer un e-mail.
- **Une ville qui ne marche pas** se répare ou se rembourse : c'est la garantie légale, aucune case ne l'enlève.
- **Avec Stripe Managed Payments**, Stripe peut rembourser lui-même, dans les 60 jours, un achat non reçu, défectueux ou non autorisé. Il n'examine pas les simples changements d'avis, sauf droit de rétractation du pays de l'acheteur, et ses règles passent avant celles de la boutique ([règles](https://support.link.com/questions/requesting-a-refund-for-a-sold-through-link-payment), [réglage](https://support.stripe.com/questions/managed-payments-transaction-support-refunds-and-order-management) : choisir « Email me for approval », et répondre sous 48 heures).

## L'adresse de la boutique : boutique.hadrienbasch.com

Choix de l'utilisateur, 25/12, 23 h 24. Pas encore installée. Le dossier `boutique/` est publié tel quel par Cloudflare Pages, qui le remet à jour à chaque changement de `main`. Les serveurs de noms de hadrienbasch.com ne changent pas.

1. https://dash.cloudflare.com , « Workers & Pages », créer une application, puis suivre le lien vers Pages et « Import an existing Git repository ». Choisir `hbasch/petite-ville`, donner accès à ce dépôt seulement.
2. Réglages : branche `main`, commande de fabrication `exit 0`, dossier publié (« Build output directory ») `boutique`. L'adresse obtenue finit par `.pages.dev`.
3. Dans le projet, « Custom domains », « Set up a custom domain », `boutique.hadrienbasch.com`. **Avant** l'étape 4, sinon l'adresse répond par une erreur 522.
4. Là où se gèrent les DNS de hadrienbasch.com : un enregistrement CNAME, nom `boutique`, valeur : l'adresse en `.pages.dev`.
5. Claude vérifie, puis change `adresse` dans `config.js` ; `BOUTIQUE_URL` = `https://boutique.hadrienbasch.com/` dans les secrets Supabase quand Stripe est branché.

Sources : [HTML simple](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/), [domaine](https://developers.cloudflare.com/pages/configuration/custom-domains/).

## Vérifier

- `PG=postgresql://… node outils/tests/boutique.mjs` : la vraie fonction et le vrai SQL, avec un faux Stripe.
- `node outils/tests/boutique_navigateur.js` : du chapitre 1 au chapitre 2 dans un navigateur, environ 2 min.

## Avant d'ouvrir pour de vrai

- **Un autre hébergeur** : GitHub Pages interdit les sites de vente. Voir « L'adresse de la boutique ».
- **Réserver les chapitres 2 et 3 aux acheteurs** : prêt et essayé, pas encore lancé (`outils/site/LISEZMOI.md`). D'ici là, l'achat ouvre le bouton mais ne protège pas les fichiers.
- **Compléter `mentions.html`** (brouillon du 26/12, à relire ; trous surlignés) : adresse, SIRET, e-mail, téléphone, TVA, médiateur, hébergeur, encadré officiel de la garantie. La loi demande tout cela ([service-public](https://entreprendre.service-public.gouv.fr/vosdroits/F23455?lang=fr)). La traduire ensuite en anglais et en espagnol.
- Voix finies, licences Suno et Meshy vérifiées, clé Stripe réelle, un vrai achat et un vrai remboursement, essai sur un vrai iPhone.
- Décider ce que devient un achat quand le joueur efface sa partie (aujourd'hui, le lien reçu sur la page d'achat rouvre la ville).
