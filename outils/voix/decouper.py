#!/usr/bin/env python3
"""Range des prises dans le jeu : découpe avec align.py, renomme en <qui>-hNN.mp3 (offre payante, vendable) et complète audio/<langue>/index.json sans toucher au reste.

usage : decouper.py <dossier des prises> [ville/qui ...]
Le dossier contient <ville>/<qui>.mp3 et <ville>/<qui>.json (mots horodatés) ; les textes viennent de /tmp/w/prises.json (prises.py)."""
import json, os, re, shutil, subprocess, sys, tempfile

ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.join(ICI, '..', '..')
LANGUES = {'edimbourg': 'en', 'paris': 'fr', 'coyoacan': 'es', 'stockholm': 'sv'}
src, choix = sys.argv[1], sys.argv[2:]
textes = json.load(open('/tmp/w/prises.json', encoding='utf8'))
for ville, lg in LANGUES.items():
    out = os.path.join(RACINE, 'audio', lg); os.makedirs(out, exist_ok=True)
    chemin = os.path.join(out, 'index.json')
    index = json.load(open(chemin, encoding='utf8')) if os.path.exists(chemin) else {}
    for qui, lignes in textes[ville].items():
        prise = os.path.join(src, ville, qui)
        if choix and f'{ville}/{qui}' not in choix or not os.path.exists(prise + '.json'): continue
        if all(f'{qui}|{l}' in index for l in lignes): continue
        with tempfile.TemporaryDirectory() as t:
            open(t + '/lignes.txt', 'w', encoding='utf8').write('\n\n'.join(lignes))
            print('--', ville, flush=True)
            subprocess.run([sys.executable, ICI + '/align.py', lg, qui, prise + '.mp3', t + '/lignes.txt', prise + '.json', t], check=True)
            n = max([int(m[1]) for f in os.listdir(out) if (m := re.fullmatch(re.escape(qui) + r'-h(\d+)\.mp3', f))], default=0)
            for cle, f in sorted(json.load(open(f'{t}/{lg}/index.json', encoding='utf8')).items(), key=lambda x: x[1]):
                n += 1; nom = f'{qui}-h{n:02d}.mp3'
                shutil.move(f'{t}/{lg}/{f}', os.path.join(out, nom)); index[cle] = nom
    json.dump(dict(sorted(index.items())), open(chemin, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
