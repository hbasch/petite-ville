# itch.io

- `description.html` : le texte de la page, à coller dans « Description » (bouton `<>` de l'éditeur). Principe du jeu, puis villes et exemples de missions (demande de l'utilisateur, 25/12).
- `images/` : `cover.png` (vignette, 630 × 500 en double) et les captures de la page.
- `construire.mjs` : ce qu'on envoie.
  - `node outils/itch/construire.mjs demo <dossier>` : le chapitre 1 de toutes les villes, à jouer dans la page. Limites d'itch.io : 1 000 fichiers, 500 Mo (573 fichiers et 64 Mo le 25/12, huit villes).
  - `node outils/itch/construire.mjs pc edimbourg <dossier>` : une ou plusieurs villes entières pour Windows (162 Mo, dont l'essentiel est le navigateur embarqué, Electron). Une ville absente de la commande n'est pas dans le fichier.
  - `RCODESIGN=<chemin> node outils/itch/construire.mjs mac paris <dossier> [arm64|x64]` : la même chose pour Mac, un zip par sorte de puce (134 et 140 Mo). À faire sous Linux ou Mac, car le zip garde des liens symboliques. [rcodesign](https://github.com/indygreg/apple-platform-rs/releases) signe sans compte Apple : sans signature, un Mac à puce Apple refuse d'ouvrir l'application. Envoyer le zip tel quel avec butler (canaux `mac-apple` et `mac-intel`).
- `mac/` : l'icône, et `etat.cjs`, qui ouvre la version à télécharger et dit ce qu'elle affiche.
- `.github/workflows/version-mac.yml` : fabrique la version Mac sur des Mac de GitHub (gratuits pour un dépôt public), vérifie la signature, ouvre le jeu et y joue les trois chapitres. Se lance quand on pousse un changement de ces fichiers sur une branche `claude/`. Ne publie rien.
- `envoyer.js` : refait la démo dans Chrome, depuis le dépôt et la liste `demo.json` (écrite par `construire.mjs demo`), pour l'envoyer sans passer par le disque. Pousser d'abord `demo.json`.
- `app/main.cjs` : la fenêtre des versions Windows et Mac. Le jeu y tourne à l'adresse `http://localhost/`, sans serveur, pour que le micro et la sauvegarde marchent.
- `window.PV_EDITION`, écrit dans `config.js` par ce script, dit à `nouveau/moteur/jeu.js` quelles villes proposer. Absent sur le site : tout est proposé.

## Vendre une ville

- Un jeu qui se joue dans la page [ne peut recevoir que des dons](https://itch.io/docs/creators/html5) : seule la version à télécharger se vend.
- Sur une même page, les prix par fichier sont des paliers : payer le prix d'une ville débloque [toutes celles qui coûtent autant ou moins](https://itch.io/t/1162533/how-to-set-different-prices-for-each-file-in-one-page). Pour vendre les villes une par une, il faut donc une page de vente par ville ; la page principale les présente et y mène.
- La page annonce que c'est moins cher sur sa propre page (demande de l'utilisateur, 25/12) : la phrase est au futur tant que cette boutique n'est pas ouverte ; la passer au présent ce jour-là.
- Rien n'est en vente. Prix à faire confirmer par l'utilisateur avant.

## Limites

- itch.io déplie lui-même les fichiers gzip (`decor.bin`) : `decor.js` accepte les deux cas. Panne vue le 25/12 dans la vraie page, invisible en local.
- Démo dans la page : pas de micro. La fonction `ecoute` refuse l'adresse d'itch.io ; ajouter l'origine demande une mise en ligne sur Supabase.
- Version Windows : essayée sous Linux (page, voix, micro ouvert, service « ecoute » qui accepte l'adresse), pas sur un vrai PC Windows. Elle n'est pas signée : Windows affiche un avertissement au premier lancement.

- Version Mac : pas de compte développeur Apple (99 $ par an), donc macOS bloque le premier lancement ; l'acheteur passe par Réglages, « Confidentialité et sécurité », « Ouvrir quand même ». Avec ce compte, il faudrait signer avec un certificat « Developer ID » et faire valider l'application par Apple.
- Mac à puce Apple de test chez GitHub (macOS 15) : trois chapitres de Montmartre joués jusqu'au bout le 25/12. Micro pas essayé.
- Mac Intel de test chez GitHub : signature acceptée, jeu ouvert, mais cette machine n'a pas de 3D, même avec Electron sans le jeu : ville jamais vue sur un Mac Intel.

## Droits, avant une vente

- **Bruits : bons.** Les premiers venaient de l'offre gratuite d'ElevenLabs, mais les 13 sons du jeu ont été refaits le 29/11 avec l'offre payante (fiche de reprise, 29/11 et 30/11).
- **Voix : bonnes.** Les chapitres qui ont une voix n'utilisent que des fichiers `-h`, faits avec l'offre payante. Les anciennes voix gratuites ne sont pas copiées.
- **Musique : à confirmer par l'utilisateur.** Suno ne donne le droit de vendre que si l'abonnement était actif [le jour où le morceau a été créé](https://help.suno.com/en/articles/2416769).
- **Modèles Meshy** : l'offre utilisée est à confirmer aussi.
- **IA** : itch.io demande de déclarer ce qui est fait avec l'IA (images, sons, textes, code). Obligatoire pour les ressources, conseillé pour les jeux.
