"""Étape 1 : la liste des répliques des habitants encore sans voix, par ville, habitant et chapitre, dans /tmp/w/tout.json. À lancer depuis la racine du dépôt.

Ensuite : gemini_studio.js (enregistrer), gemini_couper.py (découper et vérifier), gemini_ranger.py (mettre dans le jeu)."""
import json,glob,re
T={}
for p in sorted(glob.glob('nouveau/langues/chapitres/*-[0-9].json')):
    v,n=re.search(r'/([a-z]+)-(\d)\.json',p).groups(); d=json.load(open(p)); h=json.load(open(f'nouveau/histoires/{v}-{n}.json')); vx=d['voix']
    def add(q,x):
        if q in('joueur','chat','misse','tangyuan','cacao','pirata') or q+'|'+x in vx or '{' in x: return
        l=T.setdefault(v,{}).setdefault(q,{}).setdefault(n,[])
        if x not in l and not any(x in m for m in T[v][q].values()): l.append(x)
    for r in d['repliques'].values():
        for t in r['niveaux']: add(r['qui'],t[0])
    for q,l in d['bavardages'].items():
        for m in l:
            for t in m: add(q,t[0])
json.dump(T,open('/tmp/w/tout.json','w'),ensure_ascii=False,indent=1)
