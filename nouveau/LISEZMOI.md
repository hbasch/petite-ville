# Chatterville, nouveau départ : le test jouable

Ouvrir `index.html` par un serveur (`npx http-server nouveau`). Adresse directe : `#<ville>-<direction>-<moment>`, par exemple `#paris-gouache-soir`.

## Les modules

| Dossier | Contenu |
|---|---|
| `moteur/` | `jeu.js` (boucle, dialogues, commandes), `decor.js` (image et profondeur), `habitants.js` (squelette, lumière, animation), `chemin.js` (où marcher) |
| `villes/<ville>/` | `ville.json` écrit à la main (langue, habitants, promeneurs, départ) ; `decor.json` et les images sont fabriqués par l'atelier |
| `langues/<code>.json` | répliques, `aide` (traductions par langue du joueur), mots, voix. `interface.json` : textes d'interface |
| `histoires/` | étapes et enchaînement des dialogues, sans texte |
| `personnages/` | modèles repris du jeu actuel et leurs mesures |
| `atelier/` | le kit Blender (`kit.py`), un fichier par ville, le calcul (`rendu.py`) et les trois directions (`styles.py`) |

## Refaire un décor

```
python3 -m venv v && v/bin/pip install bpy numpy scipy pillow OpenEXR     # Python 3.13
cd nouveau/atelier
v/bin/python rendu.py edimbourg jour 1200 12 /tmp/essai      # essai en 30 s
v/bin/python rendu.py edimbourg jour 4096 24 /tmp/final      # 8 à 11 min sur 4 cœurs
PY=v/bin/python sh livrer.sh /tmp/final edimbourg jour       # tire A, B, C et range les fichiers
```

## Limites connues

- Caméra à angle fixe : on se déplace et on zoome, on ne tourne pas. Au-delà de 89 pixels par mètre l'image est agrandie.
- Les objets du décor sont dans l'image : ce qui bouge ou se déplace (meubles de la maison, potager) devra être un objet 3D.
- Voix : seules quelques répliques anglaises déjà enregistrées (offre gratuite, pas d'usage commercial). Aucune synthèse du navigateur.
- three.js r170 (licence MIT) est copié dans `moteur/lib/`. Polices : Google Fonts, licence OFL.

## Mettre en ligne

`sh nouveau/atelier/publier.sh <dossier de sortie>` prépare une copie sans l'atelier, avec les modèles 3D dans un seul fichier `personnages/modeles.json` (certains hébergeurs refusent les `.glb`).
