"""python nouveau/atelier/chapitres.py : range les textes validés de histoires/*.md dans langues/chapitres/*.json, pour le jeu.
Les répliques ne se corrigent que dans histoires/ : relancer ensuite ce script. Clé d'une réplique : scène.rang (« 5.7 »)."""
import json, os, re
ICI = os.path.dirname(os.path.abspath(__file__)); TEXTES, SORTIE = ICI + '/../../histoires/', ICI + '/../langues/chapitres/'
VILLES = {'coyoacan': ('es', ['en', 'fr']), 'paris': ('fr', ['en', 'es']), 'edimbourg': ('en', ['fr', 'es'])}
FICHIERS = {'coyoacan': 'coyoacan-1', 'paris': 'montmartre-1', 'edimbourg': 'edimbourg-1'}
QUI = {'Toi': 'joueur', 'Maya': 'maya', 'Lupita': 'lupita', 'Dr. Okafor': 'okafor', 'Okafor': 'okafor', 'Monsieur Okafor': 'okafor', 'Sam': 'sam', 'Doña Meche': 'meche', 'Cliente': 'meche', 'Rosa': 'rosa', 'Don Leo': 'leo', 'Leo': 'leo', 'Tom': 'tom', 'Pemberton': 'pemberton', 'Monsieur Pemberton': 'pemberton', 'Mrs Patel': 'patel', 'Fiona': 'fiona', 'Jack': 'jack', 'PC Jones': 'jones', 'Mr Okafor': 'okafor', 'Mr Pemberton': 'pemberton', 'Mrs Brodie': 'brodie', 'Opératrice': 'operator', 'Ciré jaune': 'thief', 'Agent Morel': 'jones', 'Madame Brodie': 'brodie', 'Oficial Juárez': 'jones', 'Don Ernesto': 'pemberton', 'Mr Fraser': 'fraser', 'Mrs MacLeod': 'macleod', 'Le chat': 'chat'}
def lignes(nom):
    """toutes les lignes de tableau d'un fichier, avec le titre qui les précède"""
    titre, scene = '', 0
    if not os.path.exists(TEXTES + nom + '.md'): return   # le niveau 2 et les bavardages sont facultatifs
    for l in open(TEXTES + nom + '.md', encoding='utf-8'):
        if l.startswith('## '): titre = l[3:].strip(); scene += 1
        elif l.startswith('| ') and not re.match(r'\| (Qui|Moment|---)', l): yield scene, titre, [c.strip() for c in l.strip().strip('|').split('|')]

def repliques(nom, aides):
    out, rang = {}, {}
    for s, _, (qui, *textes) in lignes(nom):
        assert len(textes) == 1 + len(aides) and all(textes), (nom, s, textes)
        rang[s] = rang.get(s, 0) + 1; out[f'{s}.{rang[s]}'] = (QUI[qui.split(' (')[0]], textes)
    return out

def bavardages(nom, aides):
    out = {}
    for _, titre, (_, niveau, *textes) in lignes(nom):
        assert len(textes) == 1 + len(aides) and all(textes), (nom, titre, textes)
        l = out.setdefault(QUI[titre.split(',')[0]], [])
        if niveau == 'Je débute': l.append([textes])
        else: l[-1].append(textes)
    assert len({len(m) for l in out.values() for m in l}) <= 1, nom   # tous à un niveau, ou tous à deux
    return out

def voix(langue, *textes):
    """les enregistrements déjà faits (audio/<langue>/index.json, clé « qui|texte ») des répliques dont le texte n'a pas changé ; seuls les fichiers « -h » viennent d'une offre qui permet la vente"""
    p = ICI + f'/../../audio/{langue}/index.json'
    if not os.path.exists(p): return {}
    index = json.load(open(p, encoding='utf-8')); return {c: f'{langue}/{index[c]}' for c in dict.fromkeys(q + '|' + t for q, t in textes) if '-h' in index.get(c, '')}

if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True)
    for ville, (langue, aides) in VILLES.items():
<<<<<<< HEAD
        nom, n = FICHIERS[ville][:-2], 1
        while os.path.exists(TEXTES + f'{nom}-{n}.md'):
            f = f'{nom}-{n}'; a, b = repliques(f, aides), repliques(f + '-niveau2', aides); assert not b or {k: v[0] for k, v in a.items()} == {k: v[0] for k, v in b.items()}, f
            d = {'langue': langue, 'aides': aides, 'repliques': {k: {'qui': a[k][0], 'niveaux': [a[k][1]] + ([b[k][1]] if b else [])} for k in a}, 'bavardages': bavardages(f + '-bavardages', aides)}
            d['voix'] = voix(langue, *[(r['qui'], t[0]) for r in d['repliques'].values() for t in r['niveaux']], *[(q, t[0]) for q, l in d['bavardages'].items() for m in l for t in m])
            with open(SORTIE + f'{ville}-{n}.json', 'w', encoding='utf-8') as s: s.write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
            print(ville, n, len(a), 'répliques,', len(d['bavardages']), 'habitants bavards,', len(d['voix']), 'voix'); n += 1
=======
        f = FICHIERS[ville]; colonnes = aides + (['selit'] if ville in SELIT else []); a, b = repliques(f, colonnes), repliques(f + '-niveau2', colonnes); assert not b or {k: v[0] for k, v in a.items()} == {k: v[0] for k, v in b.items()}, f
        d = {'langue': langue, 'aides': aides, 'repliques': {k: {'qui': a[k][0], 'niveaux': [a[k][1]] + ([b[k][1]] if b else [])} for k in a}, 'bavardages': bavardages(f + '-bavardages', colonnes)}
        if ville in SELIT: d['selit'] = SELIT[ville]
        d['voix'] = voix(langue, *[(r['qui'], n[0]) for r in d['repliques'].values() for n in r['niveaux']], *[(q, n[0]) for q, l in d['bavardages'].items() for m in l for n in m])
        with open(SORTIE + ville + '-1.json', 'w', encoding='utf-8') as s: s.write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
        print(ville, len(a), 'répliques,', len(d['bavardages']), 'habitants bavards,', len(d['voix']), 'voix')
>>>>>>> origin/main
