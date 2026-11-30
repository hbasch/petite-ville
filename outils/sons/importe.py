"""Importe les bruitages ElevenLabs récupérés par Chrome (un JSON {nom: mp3 en base64}) dans assets/sons/
et met à jour assets/sons/sons.json. Usage : python3 -I outils/sons/importe.py chemin/chatterville-sons-2.json"""
import base64, json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = os.path.join(R, 'assets', 'sons')
src = json.load(open(sys.argv[1]))
os.makedirs(D, exist_ok=True)
noms = []
for k, b in src.items():
    if not re.fullmatch(r'[a-z]+', k): print('nom refusé', k); continue
    data = base64.b64decode(b)
    if not (data[:3] == b'ID3' or data[:2] in (b'\xff\xfb', b'\xff\xf3', b'\xff\xf2')): print('pas un mp3', k); continue
    open(os.path.join(D, k + '.mp3'), 'wb').write(data); noms.append(k); print(k, len(data))
lst = os.path.join(D, 'sons.json')
old = json.load(open(lst)) if os.path.exists(lst) else []
json.dump(sorted(set(old) | set(noms)), open(lst, 'w'))
print('sons.json :', sorted(set(old) | set(noms)))
