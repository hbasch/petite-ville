# Routine hebdomadaire : une amélioration du jeu + 3-4 vidéos anglaises

Mise en place le 11/12/2026. Tâche planifiée : **chaque lundi à 8 h 47 (heure de Paris)**, elle réveille le thread « Mettre en place la boucle hebdo jeu et TikTok ».
Compte : TikTok **@chatterville.game** (connecté dans le Chrome de l'utilisateur). Rien n'est publié sans son accord explicite, vidéo par vidéo, légende comprise.

## Le lundi (Claude, seul)
1. Lire `PRD.md`, `FICHE-REPRISE.md`, `CHANTIERS.md`, ce fichier, et le bilan de la semaine passée (`/mnt/project-files/tiktok/semaine-*/BILAN.md` le plus récent).
2. **Une amélioration du jeu**, petite et visible à l'écran (elle doit pouvoir faire un avant/après) : prise dans `CHANTIERS.md` ou dans les retours de l'utilisateur. Gratuite : **aucun crédit ElevenLabs ni Meshy** sans son accord (si une idée en demande, la proposer, ne pas la lancer). Vérifier par les tests sans écran (`outils/tests`). Ouvrir une PR ; la fusion (mise en ligne) attend son « OK ».
3. **3 à 4 vidéos verticales en anglais**, avec l'atelier `outils/tiktok/atelier/` (voir son LISEZMOI ; sur `main` ou, à défaut, sur la branche `claude/project-thread-qv5kvt`) :
   - tournage automatique sans écran (`balade2.js`, `escene.js`), interface en anglais (`pv_ui='en'` + `pv_ui_pick` dans localStorage) ;
   - son reconstruit depuis les fichiers du jeu (musique + voix d'origine), **jamais** l'audio d'un enregistreur d'écran ;
   - règles : **moins de 20 s**, accroche visible dès la 1re seconde, **une seule idée**, texte anglais court à l'écran (lisible 4-5 s), images fluides mesurées (`mesure.py` + `fige.py`), son ≈ -14 LUFS.
   - formats qui tournent : **avant/après** de l'amélioration de la semaine ; **« learn a word by living in the city »** (un mot ou une phrase du jeu, entendu dans une scène) ; **devlog léger** (« I'm building a game where… ») ; à l'occasion **un moment d'histoire** (le vol de la valise, la nuit qui tombe).
4. Une relecture rapide par un agent indépendant (fluidité, texte, son), puis corrections.
5. Déposer dans `/mnt/project-files/tiktok/semaine-AAAA-MM-JJ/` (date du lundi) : les MP4, `LEGENDES.md` (pour chaque vidéo : légende anglaise, hashtags, créneau proposé), une planche d'aperçu.
6. Présenter le tout dans le thread : la PR, chaque vidéo jointe, et une carte de décision « que publier ».

## Après son accord
- Publication par TikTok Studio dans son Chrome, en **programmant** chaque vidéo validée sur son créneau (TikTok permet de programmer jusqu'à 10 jours à l'avance), une seule séance. Créneaux par défaut : **mardi, jeudi, samedi (et dimanche si 4 vidéos), 19 h heure de Paris**.
- Fusionner la PR du jeu s'il l'a validée.
- Si une vidéo est refusée : la corriger d'après son retour, ou la retirer.

## Commentaires (autorisé par l'utilisateur le 11/12)
- Quand il y a beaucoup de commentaires sur @chatterville.game, Claude y répond depuis TikTok Studio dans son Chrome : réponses courtes, amicales, en anglais, sans promesse ni date de sortie. Ne rien supprimer, ne rien signaler, ne pas répondre aux messages privés. Une question délicate (prix, données, critique sérieuse) : la lui transmettre au lieu de répondre.
- Noter dans `BILAN.md` les questions qui reviennent : ce sont des idées de vidéos.

## Le lundi suivant
- Relever les chiffres des vidéos publiées (vues, durée de visionnage moyenne, % vu en entier, abonnés gagnés) dans TikTok Studio si le navigateur est disponible, sinon les lui demander. Les noter dans `BILAN.md` de la semaine passée, et choisir les formats de la semaine en fonction : garder ce qui retient, abandonner ce qui décroche avant 3 s.
- Mettre à jour `FICHE-REPRISE.md`, `CHANTIERS.md` et la mémoire du projet.
