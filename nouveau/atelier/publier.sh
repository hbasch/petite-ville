#!/bin/sh
# Prépare la version en ligne du test : sh atelier/publier.sh <dossier de sortie>
# Copie le jeu sans l'atelier ni les notes, et range les modèles 3D dans un seul fichier json.
set -e
S="$1"; [ -n "$S" ] && [ ! -e "$S" ] || { echo "donner un dossier de sortie qui n'existe pas encore"; exit 1; }
mkdir -p "$S"; S="$(cd "$S" && pwd)"; cd "$(dirname "$0")/.."
cp -r chapitre.css histoires index.html langues moteur personnages polices style.css telephone.css villes "$S/"
rm -rf "$S/personnages/modeles" "$S"/polices/Lobster* "$S"/polices/OldStandard* "$S/langues/voix/en/maya-10.mp3" "$S/moteur/lib/LICENSE"
python3 - "$S" <<'E'
import base64, glob, json, os, sys
s = sys.argv[1]
json.dump({os.path.basename(f): base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob('personnages/modeles/*.glb'))}, open(s + '/personnages/modeles.json', 'w'))
for f in glob.glob(s + '/villes/*/decor.bin'):   # le décor 3D, en base64 lui aussi
    json.dump(base64.b64encode(open(f, 'rb').read()).decode(), open(f + '.json', 'w')); os.remove(f)
p = s + '/index.html'; h = open(p).read(); assert '<html' in h; open(p, 'w').write(h.replace('<html', '<html data-modeles="paquet"', 1).replace('<script src="../config.js"></script>\n', ''))
E
