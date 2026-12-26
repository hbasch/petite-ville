"""Relire le mot à mot dans ses phrases : python3 nouveau/atelier/essais/sens.py <ville> [mot, mot…]

Sans mot : la liste des mots dont le sens affiché ne se retrouve dans la traduction d'aucune langue d'aide, avec deux exemples. C'est là que se cachent les faux sens (« till = jusqu'à » pour la caisse) ; beaucoup sont de simples mots de grammaire, à laisser.
Avec des mots : chacun dans toutes ses phrases, avec le sens que le jeu y montre."""
import collections, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/..')
import chapitres as K

# ce qu'est un mot, comme dans moteur/apprendre.js
MOT = {'en': r"[^\W_]+(?:'[^\W\d_]+)*", 'tr': r"[^\W_]+(?:'[^\W\d_]+)*", 'fr': r"[^\W_]+'?"}; MOT['it'] = MOT['fr']

def phrases(ville):
    """le lexique de la ville et toutes ses phrases : (chapitre et repère, [texte, traductions])"""
    langue, aides = K.VILLES[ville]; nom = K.FICHIERS[ville][:-2]; colonnes = aides + (['selit'] if K.SELIT.get(ville, '*') != '*' else []); out = []; n = 1
    while os.path.exists(K.TEXTES + f'{nom}-{n}.md'):
        for f in (f'{nom}-{n}', f'{nom}-{n}-niveau2'): out += [(f'{n} {k}', t) for k, (_, t) in K.repliques(f, colonnes).items()]
        out += [(f'{n} {q}', t) for q, l in K.bavardages(f'{nom}-{n}-bavardages', colonnes).items() for m in l for t in m]; n += 1
    return langue, aides, K.lexique(nom, aides, ville in K.SELIT), out

def morceaux(texte, langue, mots):
    """les mots et les expressions d'une phrase, avec leur place : la plus longue entrée du lexique gagne, jusqu'à quatre mots"""
    if langue in K.SERRES:
        K.LEXIQUE.update(mots); yield from ((m, i) for i, _, m in K.serre(texte) if m); return
    p = K.cherche(texte, langue)[1:]; l = list(re.finditer(MOT.get(langue, r'[^\W_]+'), p)); i = 0
    while i < len(l):
        j = min(len(l) - 1, i + 3)
        while j > i and p[l[i].start():l[j].end()] not in mots: j -= 1
        yield p[l[i].start():l[j].end()], l[i].start(); i = j + 1

def sens(m, place, texte, langue, mots, selon):
    """le sens que le jeu montre : celui de « Selon la phrase » si un de ses bouts de phrase couvre le mot, sinon celui du tableau « Mots »"""
    f = K.cherche(texte, langue)
    for dans, *s in selon.get(m, []):
        if any(d.start() <= place + 1 < d.start() + len(dans) for d in re.finditer(f'(?={re.escape(dans)})', f)): return s
    return mots[m]

nu = lambda x: ''.join(c for c in unicodedata.normalize('NFD', x.lower().replace('ı', 'i').replace('œ', 'oe')) if not unicodedata.combining(c))
lettres = lambda x: re.findall(r'[^\W\d_]+', nu(x))
def retrouve(sens, traduction, langue):
    """un des mots du sens commence-t-il comme un mot de la traduction ? (« acheter » et « achète »)"""
    for w in lettres(sens):
        n = max(3, min(4 if langue == 'tr' else len(w) - 2, 5))
        if any(x == w if len(w) < 4 and langue != 'tr' else x.startswith(w[:n]) for x in lettres(traduction)): return True
    return False

if __name__ == '__main__':
    ville, voulus = sys.argv[1], [w.strip() for w in ' '.join(sys.argv[2:]).split(',') if w.strip()]; langue, aides, (mots, _, selon), l = phrases(ville); fois, vus = collections.Counter(), collections.defaultdict(dict)
    for k, t in l:
        for m, place in morceaux(t[0], langue, mots):
            if m not in mots: continue
            fois[m] += 1; s = sens(m, place, t[0], langue, mots, selon)
            if m in voulus or not voulus and not any(retrouve(s[i], t[i + 1], a) for i, a in enumerate(aides)): vus[m].setdefault(t[0], (k, s, t[1:len(aides) + 1]))
    for m in voulus or sorted(vus):
        print(f'■ {m} ({fois[m]} fois)')
        for texte, (k, s, aide) in list(vus[m].items())[:None if voulus else 2]: print(f"   [{k}] {texte}  →  {' | '.join(s)}" + ('' if voulus else '  ·  ' + ' / '.join(aide)))
    if not voulus: print(len(vus), 'mots à regarder sur', len(mots))
