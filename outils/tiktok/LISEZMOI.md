# Shorts TikTok (9/12)

Filmer le jeu en vertical sans écran, image par image, puis monter.

- `shim.js` : horloge virtuelle (requestAnimationFrame, setTimeout, performance.now) ; on avance de 1/30 s, on prend une capture, etc. La vidéo est fluide même si swiftshader est lent (≈0,2 s/image en pop-up, ≈0,6-1 s en pâte). Les voix ne jouent pas : leur heure est notée dans `vox.json` pour le montage.
- `lib.js` (ouvrir, `rec`), `serve.js` (dépôt servi sur http://pv.test/, three 0.128 dans /tmp/review/three/package), `driver.js` (clique les légendes et les réponses, marche au clavier vers un point).
- `jour1.js popup|clay <dossier> <secondes>` : Wrocław jour 1 depuis la gare ; `jour1b.js` : depuis « follow » (Rynek, Tom, nuit, mots) ; `balade2.js <pays> <rendu> <heure> <dossier> <s> <boutiques> [zoom]`.
- Montage : `edit.py` (segments 1080×1920, zoom lent, légendes `cap.py` façon TikTok, fond flou pour les vidéos paysage, ambiance + voix + bruitages, loudnorm -14), `short2.py`, `shorts.py 1|3|4`. Chemins de travail en dur (/tmp/cap, /tmp/ed, /tmp/rec = enregistrements d'écran du PC).

## Version 2 (9/12 soir, retours de l'utilisateur)
- Seulement la pâte avec les modèles Meshy : `L.waitGlb` attend leur chargement, `__hideCode()` masque à chaque image les habitants sans modèle Meshy. Plus de pop-up papier.
- Caméra large : `&large` + `PVDBG.zoom(1.6)` ; caméra des discussions élargie par `window.__TALKW=1.5` (patch de town.js à la volée dans `serve.js`, le dépôt n'est pas modifié).
- `escene.js` : une scène précise (Rosa : `PVT.openNpc('rosa')` ; Tom à Édimbourg : `PVT.enterBakery()` puis `openDlg()`).
- Son (`edit.py`) : `assets/musique/village.mp3` en fond, baissée sous les voix (sidechaincompress), ambiance 0,18, clic du jeu, voix ×1,5, loudnorm -14.
- Montage : `v2.py pol|dev|edi` (textes de 2,5 à 4 s).

## Version 3 (9/12, « images hachées »)
- Cause : pendant le tournage pas à pas, le jeu sautait une image sur deux (`idleSlow` → `ik = 2`) et les animations Meshy (`G.acc < 1 / 30`) ne se mettaient à jour qu'une image sur deux à cause de l'arrondi avec un pas de 1/30 s. `serve.js` corrige les deux à la volée (`ik = 1`, seuil 1/31) ; adresse avec `&fps60`. Le dépôt n'est pas modifié.
- Montage sans zoom lent (`zrate=0`, le redimensionnement image par image tremblait). Voix anglaises jamais reprises (`voice=False` pour Rosa et Tom d'Édimbourg).
- Tout relancer : `bash runall3.sh` puis `python3 v2.py pol|dev|edi`.

## v4 (9/12 soir) : fluidité mesurée, rythme plus lent
- `serve.js` : en plus des patches v3, les ombres sont recalculées à chaque image (`const every = 1`, palier « ombres fixes » coupé). En v3, elles sautaient une image sur 2 à 12.
- `shim.js` : `paused`/`ended` sont simulés pendant qu'une voix « joue ». Sans ça, `PVSpeaking()` restait faux et les bouches et les gestes étaient figés pendant les dialogues.
- `edit.py` : fondus de 0,5 s entre les plans (xfade), et textes qui apparaissent en fondu au lieu du « pop ».
- `v4.py` : 4 Shorts (pol, edi, dev, con), avec `yt` en 2e argument pour la version YouTube. Les plans durent environ 5 s, avec un texte par plan.
- Contrôle : différence moyenne entre images successives (180×320, gris), mpdecimate. Le changement de caméra du jeu au début d'un dialogue (gare, 6,43 s) reste en dehors des plans.
