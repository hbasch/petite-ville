# Shorts TikTok (9/12)

Filmer le jeu en vertical sans écran, image par image, puis monter.

- `shim.js` : horloge virtuelle (requestAnimationFrame, setTimeout, performance.now) ; on avance de 1/30 s, on prend une capture, etc. La vidéo est fluide même si swiftshader est lent (≈0,2 s/image en pop-up, ≈0,6-1 s en pâte). Les voix ne jouent pas : leur heure est notée dans `vox.json` pour le montage.
- `lib.js` (ouvrir, `rec`), `serve.js` (dépôt servi sur http://pv.test/, three 0.128 dans /tmp/review/three/package), `driver.js` (clique les légendes et les réponses, marche au clavier vers un point).
- `jour1.js popup|clay <dossier> <secondes>` : Wrocław jour 1 depuis la gare ; `jour1b.js` : depuis « follow » (Rynek, Tom, nuit, mots) ; `balade2.js <pays> <rendu> <heure> <dossier> <s> <boutiques> [zoom]`.
- Montage : `edit.py` (segments 1080×1920, zoom lent, légendes `cap.py` façon TikTok, fond flou pour les vidéos paysage, ambiance + voix + bruitages, loudnorm -14), `short2.py`, `shorts.py 1|3|4`. Chemins de travail en dur (/tmp/cap, /tmp/ed, /tmp/rec = enregistrements d'écran du PC).
