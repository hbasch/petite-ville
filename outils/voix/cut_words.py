#!/usr/bin/env python3
"""(04/12) Découpe une prise ElevenLabs avec les heures des mots (transcription Scribe) quand les silences ne suffisent pas.
usage : cut_words.py <langue> <qui> <prise.mp3> <lignes.txt> <débuts.json> <dossier audio>
débuts.json : heure de début (s) de chaque réplique (premier mot), et la fin de la prise en dernier.
Chaque coupure est recalée sur le point le plus calme à ±0,25 s."""
import json, os, re, subprocess, sys
import numpy as np
L, WHO, SRC, LINES, STARTS, OUT = sys.argv[1:7]
lines = [l for l in open(LINES, encoding='utf8').read().split('\n\n') if l.strip()]
st = json.load(open(STARTS))
assert len(st) == len(lines) + 1, (len(st), len(lines))
SR = 16000
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
hop = SR // 100
e = np.sqrt(np.convolve(x * x, np.ones(hop * 3) / (hop * 3), mode='same')[::hop] + 1e-12)
def quiet(t):
    a, b = max(0, int((t - .25) * 100)), min(len(e) - 1, int((t + .1) * 100))
    return (a + int(np.argmin(e[a:b + 1]))) / 100 if b > a else t
cuts = [0.0] + [quiet(t) for t in st[1:-1]] + [len(x) / SR]
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', SRC, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
gain = -18 - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
idx_path = os.path.join(OUT, L, 'index.json')
idx = json.load(open(idx_path, encoding='utf8')) if os.path.exists(idx_path) else {}
idx = {k: v for k, v in idx.items() if not k.startswith(WHO + '|')}
for k, t in enumerate(lines):
    t0, t1 = cuts[k], cuts[k + 1]
    name = f'{WHO}-{k + 1:02d}.mp3'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-i', SRC,
                    '-af', f'volume={gain:.2f}dB,afade=t=in:d=0.015,areverse,afade=t=in:d=0.05,areverse',
                    '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '64k', os.path.join(OUT, L, name)], check=True)
    idx[WHO + '|' + t.strip()] = name
    print(f'{k + 1:02d} {t0:6.2f}-{t1:6.2f} {t.strip()[:50]}')
json.dump(dict(sorted(idx.items())), open(idx_path, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
