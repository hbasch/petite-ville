# Harnais des tests sans écran (copié le 30/11 depuis /tmp, qui disparaît avec la machine)

Les tests `outils/tests/*.py` lisent `/tmp/t2/dlg.py` ; les scripts ponctuels utilisaient `/tmp/fx/hdr.py`. Sur une nouvelle machine :

```
mkdir -p /tmp/t2 /tmp/fx /tmp/review/three
cp outils/tests/harnais/dlg.py /tmp/t2/dlg.py
cp outils/tests/harnais/hdr.py /tmp/fx/hdr.py
cd /tmp/review/three && npm pack three@0.128.0 && tar xzf three-0.128.0.tgz   # three.js servi en local (TP = /tmp/review/three/package)
pip install playwright --break-system-packages && python3 -m playwright install chromium
cd /tmp/t2 && python3 /home/claude/petite-ville/outils/tests/interface.py
```

Le harnais sert le dépôt sur http://pv.test/ (Playwright + swiftshader), coupe le réseau extérieur (Supabase, polices Google) et simule le micro.
Adresse type : `http://pv.test/index.html?local&test&debug` (+ `&enligne` pour la place en ligne). `?debug` → `window.PVDBG`, `?test` → `window.PVT`.

Outils Meshy (`outils/meshy/outils/`) : `npm install` dans ce dossier, puis
`node optimise-batiment.mjs entrée.glb sortie.glb 1 1024 82` (texture 1024, qualité 82 ; 2048 pour un grand objet comme le train),
`node profil.mjs modèle.glb` (profil de hauteur pour régler nez, menton, épaules dans `GLB_CHARS`), `node tex.mjs modèle.glb /tmp/tex` (extrait la texture).
