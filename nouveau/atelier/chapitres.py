"""python nouveau/atelier/chapitres.py : range les textes validés de histoires/*.md dans langues/chapitres/*.json, pour le jeu.
Les répliques ne se corrigent que dans histoires/ : relancer ensuite ce script. Clé d'une réplique : scène.rang (« 5.7 »)."""
import json, os, re
ICI = os.path.dirname(os.path.abspath(__file__)); TEXTES, SORTIE = ICI + '/../../histoires/', ICI + '/../langues/chapitres/'
VILLES = {'coyoacan': ('es', ['en', 'fr']), 'paris': ('fr', ['en', 'es', 'tr']), 'edimbourg': ('en', ['fr', 'es']), 'istanbul': ('tr', ['en', 'fr']), 'stockholm': ('sv', ['fr', 'en', 'es'])}
FICHIERS = {'coyoacan': 'coyoacan-1', 'paris': 'montmartre-1', 'edimbourg': 'edimbourg-1', 'istanbul': 'istanbul-1', 'stockholm': 'stockholm-1'}
SELIT = {'stockholm': 'fr'}   # une colonne de plus, « Se lit » : la prononciation écrite pour cette langue d'aide
QUI = {'Toi': 'joueur', 'Maya': 'maya', 'Lupita': 'lupita', 'Dr. Okafor': 'okafor', 'Okafor': 'okafor', 'Monsieur Okafor': 'okafor', 'Sam': 'sam', 'Doña Meche': 'meche', 'Cliente': 'meche', 'Rosa': 'rosa', 'Don Leo': 'leo', 'Leo': 'leo', 'Tom': 'tom', 'Pemberton': 'pemberton', 'Monsieur Pemberton': 'pemberton', 'Mrs Patel': 'patel', 'Fiona': 'fiona', 'Jack': 'jack', 'PC Jones': 'jones', 'Mr Okafor': 'okafor', 'Mr Pemberton': 'pemberton', 'Mrs Brodie': 'brodie', 'Opératrice': 'operator', 'Ciré jaune': 'thief', 'Agent Morel': 'jones', 'Madame Brodie': 'brodie', 'Oficial Juárez': 'jones', 'Don Ernesto': 'pemberton', 'Mr Fraser': 'fraser', 'Mrs MacLeod': 'macleod', 'Le chat': 'chat'}
QUI |= {'Belkıs Teyze': 'belkis', 'Tahsin Usta': 'tahsin', 'Memur Cihan': 'cihan', 'Selim': 'selim', 'Levent Kaptan': 'levent', 'Figen': 'figen', 'Pertev Bey': 'pertev', 'Okan Bey': 'okan', 'Nermin Hanım': 'nermin'}   # Istanbul
QUI |= {'Eleni': 'eleni', 'Niko': 'niko'}   # Istanbul, chapitre 2
QUI |= {'Birgitta': 'birgitta', 'Misse': 'chat'}   # Stockholm
QUI |= {'Don Beto': 'beto', 'Turista': 'turista'}   # Coyoacán, chapitre 2
QUI |= {'M. Garnier': 'garnier', 'Madame Delage': 'delage', 'Le chat': 'chat'}   # Montmartre, chapitre 2
QUI |= {'Finn': 'thief', 'Finn (tablier)': 'finn', 'Mr Crane': 'crane', 'Duke': 'duke', 'Arthur': 'arthur'}   # Édimbourg, chapitre 3
QUI |= {'Diego': 'diego', 'Carmen': 'carmen'}   # Coyoacán, chapitre 3
QUI |= {'Basile': 'basile', 'Sacha': 'sacha'}   # Montmartre, chapitre 3
MEME_VOIX = {'finn': 'thief'}   # un personnage sous une autre tenue garde ses enregistrements
NOMS = ['Misse', 'Stockholm']   # des noms propres qui ne parlent pas : le mot à mot les laisse tels quels

def lignes(nom):
    """toutes les lignes de tableau d'un fichier, avec le titre qui les précède"""
    titre, scene = '', 0
    if not os.path.exists(TEXTES + nom + '.md'): return   # le niveau 2 et les bavardages sont facultatifs
    for l in open(TEXTES + nom + '.md', encoding='utf-8'):
        if l.startswith('## '): titre = l[3:].strip(); scene += 1
        elif l.startswith('| ') and not re.match(r'\| (Qui|Moment|Suédois|---)', l): yield scene, titre, [c.strip() for c in l.strip().strip('|').split('|')]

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

def lexique(nom, aides):
    """le mot à mot d'une langue pour grand débutant (<nom>-mots.md) : {mot ou expression: [un sens par langue d'aide, « se lit »]} et les remarques, dans les mêmes langues ; rien si le fichier n'existe pas"""
    mots, notes = {}, {}
    for _, titre, (m, *textes) in lignes(nom + '-mots'):
        l, n = (mots, len(aides) + 1) if titre == 'Mots' else (notes, len(aides))
        assert m == m.lower() and m not in l and len(textes) == n and all(textes), (nom, titre, m, textes); l[m] = textes
    assert set(notes) <= set(mots), set(notes) - set(mots); return mots, notes

def sans_sens(mots, noms, textes):
    """les mots des répliques qui manquent au lexique ; une expression (« hej då ») compte pour ses mots"""
    connus = {w for m in mots for w in m.split()} | {w for n in noms for w in re.findall(r"[^\W\d_]+", n.lower())}
    return sorted({w for t in textes for w in re.findall(r"[^\W\d_]+", re.sub(r'\{\w+\}', '', t).lower())} - connus)

def voix(langue, *textes):
    """les enregistrements déjà faits (audio/<langue>/index.json, clé « qui|texte ») des répliques dont le texte n'a pas changé ; seuls les fichiers « -h » viennent d'une offre qui permet la vente"""
    p = ICI + f'/../../audio/{langue}/index.json'
    if not os.path.exists(p): return {}
    index = json.load(open(p, encoding='utf-8')); return {q + '|' + t: f'{langue}/{index[c]}' for q, t in dict.fromkeys(textes) for c in [MEME_VOIX.get(q, q) + '|' + t] if '-h' in index.get(c, '')}

if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True)
    for ville, (langue, aides) in VILLES.items():
        nom, n, colonnes = FICHIERS[ville][:-2], 1, aides + (['selit'] if ville in SELIT else [])
        while os.path.exists(TEXTES + f'{nom}-{n}.md'):
            f = f'{nom}-{n}'; a, b = repliques(f, colonnes), repliques(f + '-niveau2', colonnes); assert not b or {k: v[0] for k, v in a.items()} == {k: v[0] for k, v in b.items()}, f
            d = {'langue': langue, 'aides': aides, 'repliques': {k: {'qui': a[k][0], 'niveaux': [a[k][1]] + ([b[k][1]] if b else [])} for k in a}, 'bavardages': bavardages(f + '-bavardages', colonnes)}
            if ville in SELIT: d['selit'] = SELIT[ville]
            mots, notes = lexique(nom, aides)
            if mots:
                noms = [q['nom'] for q in json.load(open(ICI + '/../personnages/personnages.json', encoding='utf-8')).values() if q.get('nom')] + list(QUI) + NOMS
                oubli = sans_sens(mots, noms, [r['niveaux'][0][0] for r in d['repliques'].values()] + [m[0][0] for l in d['bavardages'].values() for m in l]); assert not oubli, ('sans sens', f, oubli)
                d['mots'], d['remarques'] = mots, notes; h = json.load(open(ICI + f'/../histoires/{ville}-{n}.json', encoding='utf-8'))
                for k, faux in h['rappels'].items(): assert a[k][0] == 'joueur' and all(x in a if '.' in x else x in mots for x in faux), ('rappel', k, faux)
                assert all(k in a for k in h['cartes']), 'cartes'
            d['voix'] = voix(langue, *[(r['qui'], t[0]) for r in d['repliques'].values() for t in r['niveaux']], *[(q, t[0]) for q, l in d['bavardages'].items() for m in l for t in m])
            with open(SORTIE + f'{ville}-{n}.json', 'w', encoding='utf-8') as s: s.write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
            print(ville, n, len(a), 'répliques,', len(d['bavardages']), 'habitants bavards,', len(d['voix']), 'voix'); n += 1
