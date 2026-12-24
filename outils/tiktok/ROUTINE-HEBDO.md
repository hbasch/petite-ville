# Routine hebdomadaire : une amélioration du jeu + 3-4 vidéos anglaises (il enregistre, Claude monte)

Mise en place le 11/12/2026. Tâche planifiée : **chaque lundi à 8 h 47 (heure de Paris)**, elle réveille le thread « Mettre en place la boucle hebdo jeu et TikTok ».
Compte : TikTok **@chatterville.game** (connecté dans le Chrome de l'utilisateur). Rien n'est publié sans son accord explicite, vidéo par vidéo, légende comprise.

## Le lundi (Claude)
1. Lire `PRD.md`, `FICHE-REPRISE.md`, `CHANTIERS.md`, ce fichier, et le bilan de la semaine passée (`/mnt/project-files/tiktok/semaine-*/BILAN.md` le plus récent).
2. **Une amélioration du jeu**, petite et visible à l'écran (elle doit pouvoir faire un avant/après) : prise dans `CHANTIERS.md` ou dans les retours de l'utilisateur. Gratuite : **aucun crédit ElevenLabs ni Meshy** sans son accord (si une idée en demande, la proposer, ne pas la lancer). Vérifier par les tests sans écran (`outils/tests`). Ouvrir une PR ; la fusion (mise en ligne) attend son « OK ».
3. **La liste des scènes à enregistrer** (3 à 4, une par vidéo), dans `/mnt/project-files/tiktok/semaine-AAAA-MM-JJ/SCENES.md` : pour chaque vidéo, l'idée unique, l'adresse du jeu à ouvrir (interface anglaise), ce qu'il faut faire à l'écran pas à pas, la durée utile (10 à 20 s), et l'accroche de la 1re seconde. Formats qui tournent : **avant/après** de l'amélioration (deux prises : avant sur le site en ligne, après sur la PR), **« learn a word by living in the city »** (une phrase du jeu entendue dans une scène), **devlog léger**, à l'occasion **un moment d'histoire**.
4. Lui présenter la PR et la liste dans le thread.

## L'utilisateur enregistre (décision du 11/12 : le tournage automatique est abandonné)
- Il enregistre lui-même sur son PC, **micro coupé** dans l'outil de capture, interface du jeu en anglais, si possible en 60 images/s.
- Fichiers dans `C:\Users\hadri\Videos\Enregistrements d'écran` (dossier déjà autorisé) ; au-delà de 400 Mo, découper sur le PC avant transfert (`ffmpeg -c copy -f segment -segment_time 150`).

## Montage (Claude, dès que les enregistrements arrivent) — méthode validée le 18/12 (v13/v14)
- **Remotion** : projet `outils/tiktok/remotion/` (branche `claude/project-thread-s99wzh`), `plans.json` → Short 1080×1920. Plans = **ses enregistrements** recadrés en vertical sur le personnage. **Claude ne filme jamais le jeu lui-même** (décision du 18/12).
- **Filmer le nouveau jeu** (24/12) : servir le dépôt (`npx http-server . -p 8124`), puis `node outils/tiktok/tournage/film.js scene.json debut fin dossier` (`PAS=40` pour un repérage en quelques images). Une scène longue se découpe entre 3 processus, mais la tête du personnage bouge un peu au raccord pendant un dialogue : y mettre un fondu. Un seul rendu Remotion à la fois (mémoire).
- **Petite scène jouée** (24/12) : composition `Histoire`, un `plans-*.json` par vidéo (plans, répliques, choix A/B, cercle, sons). Une accroche, une réplique du jeu, une question au spectateur, la réponse. Les vidéos découpées vont dans `public/` (recette : `crop=788:1400:X:0,scale=1080:1920`), les voix et la musique dans `public/audio/` ; éviter les moments où « Super ! » ou « Bien dit ! » s'affiche. Rendu : `npx remotion render src/index.ts Histoire sortie.mp4 --props=plans-X.json --pixel-format=yuv420p --color-space=bt709`.
- Cartons blancs contour noir (style TikTok, distincts de l'interface du jeu), jamais sur les têtes ; vidéos très claires pour quelqu'un qui ne connaît pas le jeu (le texte dit ce qu'on voit).
- Une seule piste son : musique + voix du jeu, jamais l'audio de l'enregistrement ; finir par `loudnorm=I=-14:TP=-1.5:LRA=9` et vérifier le niveau.
- Moins de 20 s, accroche dès la 1re seconde, une seule idée. Un échantillon court avant tout montage complet.
- Déposer dans `/mnt/project-files/tiktok/semaine-AAAA-MM-JJ/` avec `LEGENDES.md`, et les lui montrer.

## Après son accord
- Consigne du 18/12 : **1 à 2 vidéos par jour**, mais **toujours** après qu'il a vérifié chaque vidéo. Publication par TikTok Studio dans son Chrome (il choisit lui-même le fichier dans « Sélectionner une vidéo » : TikTok bloque l'envoi depuis la page), programmée vers 19 h heure de Paris.
- Fusionner la PR du jeu s'il l'a validée.
- Si une vidéo est refusée : la corriger d'après son retour, ou la retirer.

## Commentaires (autorisé par l'utilisateur le 11/12)
- Quand il y a beaucoup de commentaires sur @chatterville.game, Claude y répond depuis TikTok Studio dans son Chrome : réponses courtes, amicales, en anglais, sans promesse ni date de sortie. Ne rien supprimer, ne rien signaler, ne pas répondre aux messages privés. Une question délicate (prix, données, critique sérieuse) : la lui transmettre au lieu de répondre.
- Noter dans `BILAN.md` les questions qui reviennent : ce sont des idées de vidéos.

## Le lundi suivant
- Relever les chiffres des vidéos publiées (vues, durée de visionnage moyenne, % vu en entier, abonnés gagnés) dans TikTok Studio si le navigateur est disponible, sinon les lui demander. Les noter dans `BILAN.md` de la semaine passée, et choisir les formats de la semaine en fonction : garder ce qui retient, abandonner ce qui décroche avant 3 s.
- Mettre à jour `FICHE-REPRISE.md`, `CHANTIERS.md` et la mémoire du projet.
