"""Répliques des habitants encore sans voix (chapitres 1, niveau débutant), par ville et par personnage : écrit /tmp/w/prises.json et affiche les totaux."""
import json,os
R=os.path.dirname(os.path.abspath(__file__)) + '/../../nouveau/langues/chapitres/'; T={}
for v in('edimbourg','paris','coyoacan','stockholm'):
    d=json.load(open(R+v+'-1.json')); t={}
    def add(q,x):
        if q+'|'+x in d['voix'] or '{' in x or x in t.get(q,[]): return
        t.setdefault(q,[]).append(x)
    for r in d['repliques'].values():
        if r['qui']!='joueur': add(r['qui'],r['niveaux'][0][0])
    for q,l in d['bavardages'].items():
        for m in l: add(q,m[0][0])
    T[v]=t
json.dump(T,open('/tmp/w/prises.json','w'),ensure_ascii=False,indent=1)
tot=0
for v,t in T.items():
    for q,l in t.items(): n=sum(map(len,l))+2*len(l)-2; tot+=n; print(v,q,len(l),n)
print(tot,tot*.5)
