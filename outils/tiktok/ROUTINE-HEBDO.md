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

## Montage (Claude, dès que les enregistrements arrivent)
- Atelier `outils/tiktok/atelier/` (LISEZMOI ; sur `main` ou la branche `claude/project-thread-qv5kvt`) : `lisse.py` pour les images répétées par l'enregistreur, `v6.py` comme base (cadrage large sur fond flou, texte en haut).
- Son reconstruit depuis les fichiers du jeu (musique + voix d'origine placées par `voix_trouve.py`), **jamais** l'audio de l'enregistrement.
- Règles : **moins de 20 s**, accroche visible dès la 1re seconde, **une seule idée**, texte anglais court à l'écran (lisible 4-5 s), images fluides mesurées (`mesure.py` + `fige.py`), son ≈ -14 LUFS.
- Une relecture rapide par un agent indépendant (fluidité, texte, son), puis corrections.
- Déposer dans `/mnt/project-files/tiktok/semaine-AAAA-MM-JJ/` : les MP4, `LEGENDES.md` (légende anglaise, hashtags, créneau proposé pour chaque vidéo). Les présenter avec une carte de décision « que publier ».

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
