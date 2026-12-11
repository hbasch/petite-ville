# Shorts v5 (11/12) : montage depuis un enregistrement d'écran PC

Source : enregistrement Windows du 11/12 (`Enregistrement de l'écran 2026-12-11 100357.mp4`, 2558×1404, 30 img/s, 7 min 14), Édimbourg en interface anglaise. Les outils de tournage sans écran (v2-v4) sont sur la branche `claude/project-thread-1oxw4e`, `outils/tiktok/` (dont `cap.py` pour les légendes, à copier dans `/tmp/ed`).

- Récupérer le fichier : il dépasse 400 Mo, donc on le découpe sur le PC sans réencoder (`ffmpeg -c copy -f segment -segment_time 150`), on transfère les morceaux puis on les recolle (`concat`) dans `/tmp/rec/full.mp4`.
- `mesure.py vidéo [début durée] sortie.npy` : différence moyenne entre images successives (gris 160×90).
- `score.py *.npy` : sur les passages qui bougent, nombre d'images figées (< 15 % de la médiane locale) et de sauts (> 1,8×).
- `apercu.py sortie.jpg t:fx[:zoom[:fy]] ...` : planche d'aperçus du recadrage vertical (fx = position horizontale 0-1).
- `lisse.py` : extrait un plan, recadre en 1080×1920 et remplace chaque image répétée par l'enregistreur par une image interpolée (flux optique Farneback, OpenCV : `pip install opencv-python-headless`).
- `v5.py edi|dev|con [yt]` : monte un Short (plans de 5-6 s, une légende par plan en fondu, fondus enchaînés de 0,5 s, son de l'enregistrement en fondu croisé, loudnorm -14).

Mesure sur l'enregistrement brut : 593 images répétées sur 13 015 (environ 1 sur 20, jusqu'à 1 sur 8 dans les passages qui bougent). Après `lisse.py` : 0 ou 1 par plan.
Éviter : 0:55-1:05 (fenêtre Claude et bureau à l'écran), 3:36 (menu clic droit), 4:34-4:48 (rechargements). Changements de caméra du jeu au début des dialogues : laissés hors des plans.

## v6 (11/12, retours de l'utilisateur : « recadre », « le son est en double », version anglaise, versions courtes)
- `v6.py <edi|dev|con|c1|c2> <fr|en> [yt]` : image du jeu large (1440×1392 de la capture → 1080×1044) sur fond flou, texte dans la bande du haut (y = 330), FR et EN, deux courts sans l'histoire (c1 17 s, c2 22 s).
- Son : chaque plan garde sa part de temps (durée moins le fondu), mis bout à bout. En v5, `acrossfade` superposait le son de deux plans pendant 0,5 s à chaque raccord : cause probable du « son en double » (rien de doublé trouvé dans l’enregistrement lui-même, à confirmer à l’écoute).
- `lisse.py` : flux optique DIS, quasi-doublons aussi remplacés, ralenti (`slow`) qui ne mélange pas les images quand un objet saute d'un coup (vol de la valise) mais mélange pour les changements de lumière (mode photo).
- `fige.py *.npy` : images répétées restantes dans une vidéo finie (à partir des `.npy` de `mesure.py`).
- Relecture : un agent indépendant regarde et mesure les vidéos avant chaque livraison (fluidité, durée des textes, visages cachés, emojis, cohérence avec les légendes, son).
