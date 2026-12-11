# Atelier Shorts (11/12) : ce qui marche

Copie de travail : `cp outils/tiktok/atelier/*.js /tmp/cap/ && cp outils/tiktok/atelier/*.py /tmp/ed/` (les scripts lisent ces chemins).
Prérequis : `pip install opencv-python-headless` ; three 0.128 : `mkdir -p /tmp/review/three && cd /tmp/review/three && npm pack three@0.128.0 && tar xzf three-0.128.0.tgz` ; playwright est déjà installé.

1. Tournage sans écran (vertical 1080×1920, image par image, 0 saccade, pas de son) :
   `node /tmp/cap/balade2.js gb clay 16 /tmp/cap/plan1 8 bakery,post` (balade), `node /tmp/cap/escene.js gb 16 /tmp/cap/plan2 8 "PVT.enterBakery()"` (scène). ~0,55 s de calcul par image. Puis `ffmpeg -framerate 30 -i plan1/%04d.jpg -c:v libx264 -crf 16 -pix_fmt yuv420p plan1.mp4`.
2. Enregistrement d'écran de l'utilisateur (si besoin) : micro coupé. Fichier > 400 Mo : découper sur le PC (`ffmpeg -c copy -f segment -segment_time 150`), transférer, recoller (`concat`) dans `/tmp/rec/full.mp4`. Le son de l'enregistrement n'est jamais utilisé.
3. Montage : `v6.py <edi|dev|con|c1|c2> <fr|en> [yt]` (plans de 6 s, une légende par plan lisible ~5 s, fondus 0,5 s, cadrage large sur fond flou, texte en haut). `lisse.py` remplace les images répétées par l'enregistreur (inutile pour le tournage sans écran).
4. Son : `voix_trouve.py` repère chaque voix `audio/en/*.mp3` dans l'enregistrement (→ `/tmp/ed/voix.json`) ; `v6.py` reconstruit la bande son = musique du jeu (`assets/musique/village.mp3`, `dialogue.mp3` pendant les discussions) + voix d'origine à l'instant exact, loudnorm -14. Bande son aussi en `-son.mp3`.
5. Contrôle : `mesure.py vidéo sortie.npy` puis `fige.py sortie.npy` (images répétées), `ffmpeg -i v.mp4 -af ebur128 -f null -` (≈ -14 LUFS). Une seule relecture rapide par un agent indépendant à la fin.

## v8 (11/12) : vertical natif, interface anglaise
- Tout se filme sans écran en 1080×1920 (`lib.js` met `pv_ui`='en' + `pv_ui_pick`, sinon l'interface reste en français).
- `histoire.js <out> <secs> '<invité JSON>'` : joue l'histoire depuis le début (clics auto). `SLOW=16.3,19.3,0.35` = vrai ralenti (horloge du jeu ralentie entre 16,3 et 19,3 s) pour le vol de la valise.
- `escene.js` : `GUEST='{…story:{step:"work"}}'` + `PVT.enterBakery()` donne Tom puis Jack (visage noir, à éviter) puis Mrs Patel (~23 s).
- `photo.js` : vue d'ensemble floutée, heure qui défile (jour → nuit).
- `v8.py edi|con|court` : montage, légende placée par plan (y), réplique gardée seulement si elle tient entière dans le plan, musique 0.15.
