# itch.io

- `description.html` : le texte de la page, à coller dans « Description » (bouton `<>` de l'éditeur). Principe du jeu, puis villes et exemples de missions (demande de l'utilisateur, 25/12).
- `images/` : `cover.png` (vignette, 630 × 500 en double) et les captures de la page.
- `construire.mjs` : ce qu'on envoie.
  - `node outils/itch/construire.mjs demo <dossier>` : le chapitre 1 de toutes les villes, à jouer dans la page. Limites d'itch.io : 1 000 fichiers, 500 Mo (573 fichiers et 64 Mo le 25/12, huit villes).
  - `node outils/itch/construire.mjs pc edimbourg,paris <dossier>` : une ou plusieurs villes entières pour Windows, un zip par ville (16 à 24 Mo).
  - `RCODESIGN=<chemin> node outils/itch/construire.mjs mac edimbourg,paris <dossier>` : la même chose pour Mac, un seul zip pour les puces Apple et Intel (18 à 25 Mo). À faire sous Linux ou Mac, car le zip garde un lien symbolique. [rcodesign](https://github.com/indygreg/apple-platform-rs/releases) signe sans compte Apple : sans signature, un Mac à puce Apple refuse d'ouvrir l'application.
  - `ESSAI=1` devant la commande ajoute un accès pour les tests : ne jamais envoyer ces fichiers-là sur itch.io.
- **Pourquoi c'est léger** : jusqu'au 25/12, chaque fichier contenait un navigateur entier (Electron), 88 % des 162 Mo de Montmartre. [Neutralinojs](https://neutralino.js.org) le remplace : un petit programme qui affiche le jeu avec le moteur web déjà présent sur l'ordinateur (Edge WebView2 sous Windows, WebKit sur Mac). Chaque ville a son adresse fixe, `http://127.0.0.1:47810` et suivantes (ordre de `NOMS`) : ne pas la changer, la partie sauvegardée y est attachée.
- `app/` : icônes et licence de Neutralinojs, jointe à chaque version.
- `essai/` et `.github/workflows/version-pc-mac.yml` : fabrique Montmartre sur un vrai Windows et de vrais Mac de GitHub (gratuits pour un dépôt public), l'ouvre et y joue les trois chapitres. Se lance quand on pousse un changement de ces fichiers sur une branche `claude/`. Ne publie rien.
- `pages.mjs` : écrit `villes/<ville>.html`, la description de chaque page de vente ; `images.cjs` : la vignette et la capture de conversation de chaque ville.
- `page-ville.js` : dans Chrome, remplit la page d'une ville sur itch.io (titre, texte, images, étiquettes) ; reste à relire et à enregistrer.
- Envoi : `butler push <zip> hadrienbasch/chatterville-<ville>:windows` (ou `:mac`), avec le butler connecté du PC de l'utilisateur.
- `envoyer.js` : refait la démo dans Chrome, depuis le dépôt et la liste `demo.json` (écrite par `construire.mjs demo`), pour l'envoyer sans passer par le disque. Pousser d'abord `demo.json`.
- `window.PV_EDITION`, écrit dans `config.js` par ce script, dit à `nouveau/moteur/jeu.js` quelles villes proposer. Absent sur le site : tout est proposé.

## Vendre une ville

- Un jeu qui se joue dans la page [ne peut recevoir que des dons](https://itch.io/docs/creators/html5) : seule la version à télécharger se vend.
- Sur une même page, les prix par fichier sont des paliers : payer le prix d'une ville débloque [toutes celles qui coûtent autant ou moins](https://itch.io/t/1162533/how-to-set-different-prices-for-each-file-in-one-page). Pour vendre les villes une par une, il faut donc une page de vente par ville ; la page principale les présente et y mène.
- La page annonce que c'est moins cher sur sa propre page (demande de l'utilisateur, 25/12) : la phrase est au futur tant que cette boutique n'est pas ouverte ; la passer au présent ce jour-là.
- Rien n'est en vente. Prix à faire confirmer par l'utilisateur avant.

## Limites

- itch.io déplie lui-même les fichiers gzip (`decor.bin`) : `decor.js` accepte les deux cas. Panne vue le 25/12 dans la vraie page, invisible en local.
- Démo dans la page : pas de micro. La fonction `ecoute` refuse l'adresse d'itch.io ; ajouter l'origine demande une mise en ligne sur Supabase.
- Version Windows : trois chapitres de Montmartre joués jusqu'au bout le 25/12 sur le Windows de test de GitHub. Micro et son pas essayés dans cette version. Elle demande WebView2, présent d'office dans Windows 11 et presque tous les Windows 10. Pas signée : Windows affiche un avertissement au premier lancement.
- Version Mac : macOS 13 ou plus récent. Trois chapitres de Montmartre joués jusqu'au bout le 25/12 sur le Mac à puce Apple de GitHub ; micro et son pas essayés. Pas de compte développeur Apple (99 $ par an), donc macOS bloque le premier lancement ; l'acheteur passe par Réglages, « Confidentialité et sécurité », « Ouvrir quand même ».
- Mac Intel de test chez GitHub : signature acceptée, jeu ouvert, mais cette machine n'a pas de 3D : ville jamais vue sur un Mac Intel.

## Droits, avant une vente

- **Bruits : bons.** Les premiers venaient de l'offre gratuite d'ElevenLabs, mais les 13 sons du jeu ont été refaits le 29/11 avec l'offre payante (fiche de reprise, 29/11 et 30/11).
- **Voix : bonnes.** Les chapitres qui ont une voix n'utilisent que des fichiers `-h`, faits avec l'offre payante. Les anciennes voix gratuites ne sont pas copiées.
- **Musique : à confirmer par l'utilisateur.** Suno ne donne le droit de vendre que si l'abonnement était actif [le jour où le morceau a été créé](https://help.suno.com/en/articles/2416769).
- **Modèles Meshy** : l'offre utilisée est à confirmer aussi.
- **IA** : itch.io demande de déclarer ce qui est fait avec l'IA (images, sons, textes, code). Obligatoire pour les ressources, conseillé pour les jeux.
