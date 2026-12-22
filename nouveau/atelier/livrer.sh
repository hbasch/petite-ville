#!/bin/sh
# sh livrer.sh <dossier des calculs> <ville> <jour|soir> : tire les trois directions et range les fichiers dans nouveau/villes/<ville>/
set -e; I=$(cd "$(dirname "$0")" && pwd); PY=${PY:-python3}; O=$(mktemp -d); V="$I/../villes/$2"; $PY "$I/styles.py" "$1" "$2" "$3" "$O"
for d in a b c; do mv "$O/$2-$3-$d.webp" "$V/$3-$d.webp"; done; mv "$O/$2-$3-lumiere.png" "$V/$3-lumiere.png"; [ -f "$O/$2-profondeur.png" ] && mv "$O/$2-profondeur.png" "$V/profondeur.png"
$PY - "$1/$2.json" "$V/decor.json" "$3" "$(cat "$O/$2-$3-lumiere.txt")" <<'P'
import json, sys, os
s, d, h, k = sys.argv[1:]; n = json.load(open(s)); a = json.load(open(d)) if os.path.exists(d) else {}; n['lumiere'] = {**a.get('lumiere', {}), h: float(k)}; json.dump(n, open(d, 'w'), ensure_ascii=False)
P
rm -r "$O"
