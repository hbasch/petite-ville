"""python nouveau/atelier/chapitres.py : range les textes validés de histoires/*.md dans langues/chapitres/*.json, pour le jeu.
Les répliques ne se corrigent que dans histoires/ : relancer ensuite ce script. Clé d'une réplique : scène.rang (« 5.7 »)."""
import json, os, re
ICI = os.path.dirname(os.path.abspath(__file__)); TEXTES, SORTIE = ICI + '/../../histoires/', ICI + '/../langues/chapitres/'
VILLES = {'coyoacan': ('es', ['en', 'fr']), 'paris': ('fr', ['en', 'es', 'tr']), 'edimbourg': ('en', ['fr', 'es']), 'istanbul': ('tr', ['en', 'fr']), 'stockholm': ('sv', ['fr', 'en', 'es']), 'perouse': ('it', ['fr', 'en', 'es']), 'paraty': ('pt', ['fr', 'en', 'es'])}
FICHIERS = {'coyoacan': 'coyoacan-1', 'paris': 'montmartre-1', 'edimbourg': 'edimbourg-1', 'istanbul': 'istanbul-1', 'stockholm': 'stockholm-1', 'perouse': 'perouse-1', 'paraty': 'paraty-1'}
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
QUI |= {'Tommaso': 'tom', 'Samuele': 'sam', 'Fiamma': 'fiona', 'Dottor Okafor': 'okafor', 'Bartoli': 'pemberton', 'Brunella': 'brodie', 'Vigile Gianni': 'jones', 'Gianni': 'jones', 'Cacao': 'chat'}   # Perugia
QUI |= {'Dona Rosa': 'rosa', 'Tomás': 'tom', 'Seu Leo': 'leo', 'Samuel': 'sam', 'Flora': 'fiona', 'Doutor Okafor': 'okafor', 'Seu Otávio': 'pemberton', 'Dona Bia': 'brodie', 'Guarda Jonas': 'jones', 'Pirata': 'chat'}   # Paraty
MEME_VOIX = {'finn': 'thief'}   # un personnage sous une autre tenue garde ses enregistrements
NOMS = ['Misse', 'Stockholm', 'R', 'Hikmet', 'Yorgo', 'Perugia', 'Adele', 'Paraty']   # des noms propres qui ne parlent pas, et une lettre épelée : le mot à mot les laisse tels quels
# ce qu'est un mot, comme dans moteur/apprendre.js : « don't » d'un bloc en anglais, « l' » puis « étage » en français, « Belkıs'a » d'un bloc en turc
MOT = {'en': r"[^\W\d_]+(?:'[^\W\d_]+)*", 'fr': r"[^\W\d_]+'?"}; MOT['tr'] = MOT['en']; MOT['it'] = MOT['fr']
minuscules = lambda x, langue: (x.replace('İ', 'i').replace('I', 'ı') if langue == 'tr' else x).lower()   # en turc, İ donne i et I donne ı

def lignes(nom):
    """toutes les lignes de tableau d'un fichier, avec le titre qui les précède"""
    titre, scene = '', 0
    if not os.path.exists(TEXTES + nom + '.md'): return   # le niveau 2 et les bavardages sont facultatifs
    for l in open(TEXTES + nom + '.md', encoding='utf-8'):
        if l.startswith('## '): titre = l[3:].strip(); scene += 1
        elif l.startswith('| ') and not re.match(r'\| (Qui|Moment|Mot|Suédois|---)', l): yield scene, titre, [c.strip() for c in l.strip().strip('|').split('|')]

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

def lexique(nom, aides, selit):
    """le mot à mot d'une langue (<nom>-mots.md) : {mot ou expression: [un sens par langue d'aide, et « se lit » si la ville l'écrit]} les remarques, dans les mêmes langues, et « Selon la phrase » : {mot: [[le bout de phrase où il change de sens, puis ce sens]]} ; rien si le fichier n'existe pas"""
    mots, notes, selon = {}, {}, {}
    for _, titre, (m, *textes) in lignes(nom + '-mots'):
        if titre == 'Selon la phrase':
            dans, *textes = textes; assert m in dans == dans.lower() and len(textes) == len(aides) + selit and all(textes), (nom, titre, m, dans, textes); selon.setdefault(m, []).append([dans, *textes]); continue
        l, n = (mots, len(aides) + selit) if titre == 'Mots' else (notes, len(aides))
        assert m == m.lower() and m not in l and len(textes) == n and all(textes), (nom, titre, m, textes); l[m] = textes
    assert set(notes) | set(selon) <= set(mots), (set(notes) | set(selon)) - set(mots); return mots, notes, selon

def decouper(texte, langue):
    return re.findall(MOT.get(langue, r"[^\W\d_]+"), minuscules(re.sub(r'\{[^}]+\}', '', texte).replace('’', "'"), langue))

# où l'on cherche un bout de phrase (« Selon la phrase ») : en minuscules, apostrophes droites, « ^ » marque le début ; comme dans moteur/apprendre.js
cherche = lambda texte, langue: '^' + minuscules(texte, langue).replace('’', "'")

def mots_du_chapitre(mots, noms, textes, langue):
    """les entrées du lexique qui servent dans ce chapitre ; s'arrête si un mot n'a pas de sens (une expression, « hej då », compte pour ses mots)"""
    connus = {w for m in mots for w in decouper(m, langue)} | {w for n in noms for w in decouper(n, langue)}
    dits = {w for t in textes for w in decouper(t, langue)}; assert dits <= connus, ('sans sens', sorted(dits - connus))
    return {m: q for m, q in mots.items() if set(decouper(m, langue)) <= dits}

def seules(suite):
    """les répliques écrites seules dans une suite : les seules qu'un rappel peut demander (celle d'un « dis », ou la première d'un « choix », se choisit déjà)"""
    return {k for s in suite or [] for k in ([s] if isinstance(s, str) else {x for b in s.get('choix', []) for x in seules(b[1:])} | seules(s.get('alors')) | seules(s.get('sinon')))}

def voix(langue, *textes):
    """les enregistrements déjà faits (audio/<langue>/index.json, clé « qui|texte ») des répliques dont le texte n'a pas changé ; seuls les fichiers « -h » viennent d'une offre qui permet la vente"""
    p = ICI + f'/../../audio/{langue}/index.json'
    if not os.path.exists(p): return {}
    index = json.load(open(p, encoding='utf-8')); return {q + '|' + t: f'{langue}/{index[c]}' for q, t in dict.fromkeys(textes) for c in [MEME_VOIX.get(q, q) + '|' + t] if '-h' in index.get(c, '')}

if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True)
    for ville, (langue, aides) in VILLES.items():
        nom, n, colonnes, vus = FICHIERS[ville][:-2], 1, aides + (['selit'] if ville in SELIT else []), set()
        while os.path.exists(TEXTES + f'{nom}-{n}.md'):
            f = f'{nom}-{n}'; a, b = repliques(f, colonnes), repliques(f + '-niveau2', colonnes); assert not b or {k: v[0] for k, v in a.items()} == {k: v[0] for k, v in b.items()}, f
            d = {'langue': langue, 'aides': aides, 'repliques': {k: {'qui': a[k][0], 'niveaux': [a[k][1]] + ([b[k][1]] if b else [])} for k in a}, 'bavardages': bavardages(f + '-bavardages', colonnes)}
            if ville in SELIT: d['selit'] = SELIT[ville]
            mots, notes, selon = lexique(nom, aides, ville in SELIT)
            if mots:
                noms = [q['nom'] for q in json.load(open(ICI + '/../personnages/personnages.json', encoding='utf-8')).values() if q.get('nom')] + list(QUI) + NOMS
                dits = [t[0] for r in d['repliques'].values() for t in r['niveaux']] + [t[0] for l in d['bavardages'].values() for m in l for t in m]; d['mots'] = mots_du_chapitre(mots, noms, dits, langue)
                d['selon'] = {m: l for m, l in selon.items() if m in d['mots']}; vus |= {(m, x[0]) for m, l in selon.items() for x in l if any(x[0] in cherche(t, langue) for t in dits)}
                d['remarques'] = {m: t for m, t in notes.items() if m in d['mots']}; h = json.load(open(ICI + f'/../histoires/{ville}-{n}.json', encoding='utf-8'))
                dites = {k for e in h['etapes'] for k in seules(e['suite'])}
                for k, faux in h.get('rappels', {}).items(): assert k in dites and a[k][0] == 'joueur' and all(x in a if '.' in x else x in mots for x in faux), ('rappel', k, faux)
                assert all(k in a for k in h.get('cartes', [])), 'cartes'
            d['voix'] = voix(langue, *[(r['qui'], t[0]) for r in d['repliques'].values() for t in r['niveaux']], *[(q, t[0]) for q, l in d['bavardages'].items() for m in l for t in m])
            with open(SORTIE + f'{ville}-{n}.json', 'w', encoding='utf-8') as s: s.write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
            print(ville, n, len(a), 'répliques,', len(d['bavardages']), 'habitants bavards,', len(d['voix']), 'voix'); n += 1
        perdus = {(m, x[0]) for m, l in selon.items() for x in l} - vus; assert not perdus, (ville, 'bout de phrase que personne ne dit', perdus)
