#!/usr/bin/env python3
"""(04/12) Découpe une prise ElevenLabs avec les heures des mots (transcription Scribe) quand les silences ne suffisent pas.
usage : cut_words.py <langue> <qui> <prise.mp3> <lignes.txt> <débuts.json> <dossier audio> [préfixe des fichiers]
(04/12) avec un préfixe (ex. maya2), les enregistrements existants du même personnage sont gardés : seuls les fichiers <préfixe>-NN sont remplacés.
débuts.json : heure de début (s) de chaque réplique (premier mot), et la fin de la prise en dernier.
(04/12) ou, à la place d'une heure, [fin du dernier mot de la réplique précédente, début du premier mot de la suivante] (heures données par ElevenLabs).
Chaque coupure est recalée sur le point le plus calme à ±0,25 s."""
import json, os, re, subprocess, sys
import numpy as np
L, WHO, SRC, LINES, STARTS, OUT = sys.argv[1:7]
PRE = sys.argv[7] if len(sys.argv) > 7 else WHO
lines = [l for l in open(LINES, encoding='utf8').read().split('\n\n') if l.strip()]
st = json.load(open(STARTS))
assert len(st) == len(lines) + 1, (len(st), len(lines))
SR = 16000
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
hop = SR // 100
e = np.sqrt(np.convolve(x * x, np.ones(hop * 3) / (hop * 3), mode='same')[::hop] + 1e-12)
def quiet(t, lo=0):
    a, b = max(0, int(lo * 100) + 8, int((t - .25) * 100)), min(len(e) - 1, int(t * 100))  # (04/12) jamais après le début du mot (sinon on coupe dans le mot suivant)
    return (a + int(np.argmin(e[a:b + 1]))) / 100 if b > a else t
def gap(e0, s1):  # (04/12) [fin de la réplique précédente, début de la suivante] : le point le plus calme strictement entre les deux
    # (04/12, nuit) les heures des mots d'ElevenLabs peuvent être décalées de 0,15 s : on élargit la fenêtre des deux côtés,
    # sans revenir avant la coupure précédente
    a = max(int((e0 - .15) * 100), int(cuts[-1] * 100) + 12); b = max(a, min(len(e) - 1, int((s1 + .1) * 100)))
    return (a + int(np.argmin(e[a:b + 1]))) / 100
cuts = [0.0]
for k, t in enumerate(st[1:-1]): cuts.append(gap(*t) if isinstance(t, list) else quiet(t, st[k] if not isinstance(st[k], list) else st[k][1]))
cuts.append(len(x) / SR)
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', SRC, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
gain = -18 - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
idx_path = os.path.join(OUT, L, 'index.json')
idx = json.load(open(idx_path, encoding='utf8')) if os.path.exists(idx_path) else {}
idx = {k: v for k, v in idx.items() if not (k.startswith(WHO + '|') and (PRE == WHO or v.startswith(PRE + '-')))}
for k, t in enumerate(lines):
    t0, t1 = cuts[k], cuts[k + 1]
    name = f'{PRE}-{k + 1:02d}.mp3'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-i', SRC,
                    '-af', f'volume={gain:.2f}dB,afade=t=in:d=0.015,areverse,afade=t=in:d=0.05,areverse',
                    '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '64k', os.path.join(OUT, L, name)], check=True)
    idx[WHO + '|' + t.strip()] = name
    print(f'{k + 1:02d} {t0:6.2f}-{t1:6.2f} {t.strip()[:50]}')
json.dump(dict(sorted(idx.items())), open(idx_path, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
