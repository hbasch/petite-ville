#!/usr/bin/env python3
"""Range les répliques découpées par gemini_couper.py : <qui>-hNN.mp3, au niveau sonore du jeu (-18 LUFS), et complète l'index.
Le chapitre 1 va dans audio/<langue>/ ; les chapitres 2 et 3, vendus, vont dans le dossier privé donné en argument.

usage : gemini_ranger.py <dossier privé>"""
import json, os, re, subprocess, sys
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); PRIVE = sys.argv[1]
LANGUES = {'edimbourg': 'en', 'paris': 'fr', 'coyoacan': 'es', 'stockholm': 'sv', 'istanbul': 'tr', 'perouse': 'it', 'paraty': 'pt', 'suzhou': 'zh', 'onomichi': 'ja', 'wroclaw': 'pl'}
tout, res = (json.load(open('/tmp/w/' + f, encoding='utf8')) for f in ('tout.json', 'res.json'))
sonde = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', *a, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
charge = lambda p: json.load(open(p, encoding='utf8')) if os.path.exists(p) else {}
for ville, habitants in res.items():
    lg = LANGUES[ville]; dossiers = {True: os.path.join(RACINE, 'audio', lg), False: os.path.join(PRIVE, lg)}
    index = {}
    for d in dossiers.values(): os.makedirs(d, exist_ok=True); index[d] = charge(d + '/index.json')
    for qui, lignes in habitants.items():
        gains = {}
        for x, v in lignes.items():
            if v['suspect'] and not v.get('accepte'): continue
            cle = f'{qui}|{x}'
            if any(cle in i for i in index.values()): continue
            d = dossiers[x in tout[ville][qui].get('1', [])]
            if v['src'] not in gains:
                t = [w for w in lignes.values() if w['src'] == v['src']]
                gains[v['src']] = -18 - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', sonde('-ss', str(min(w['a'] for w in t)), '-to', str(max(w['b'] for w in t)), '-i', v['src']))[-1])
            n = max([int(m[1]) for e in dossiers.values() for f in os.listdir(e) if (m := re.fullmatch(re.escape(qui) + r'-h(\d+)\.mp3', f))], default=0) + 1
            nom = f'{qui}-h{n:02d}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(v['a']), '-to', str(v['b']), '-i', v['src'], '-af', f"volume={gains[v['src']]:.2f}dB,alimiter=limit=0.95,afade=t=in:d=0.015,areverse,afade=t=in:d=0.06,areverse", '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '64k', f'{d}/{nom}'], check=True)
            index[d][cle] = nom
    for d, i in index.items(): json.dump(dict(sorted(i.items())), open(d + '/index.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print(ville, {d: len(i) for d, i in index.items()})
