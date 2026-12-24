"""python nouveau/atelier/textes.py <répliques.txt> <bavardages.txt> <nom, ex. edimbourg-2> <langue, ex. Anglais> <aide 1> <aide 2> <titre> : écrit d'un coup les trois fichiers histoires/<nom>*.md d'un nouveau chapitre.
Une ligne : « Qui | texte | aide 1 | aide 2 || texte du niveau 2 | aide 1 | aide 2 » (sans « || », les deux niveaux sont pareils). « # Titre | mise en scène » ouvre une scène. Ensuite, on corrige dans les .md."""
import os, sys
T, B, NOM, LANGUE, A1, A2, TITRE = sys.argv[1:8]; D = os.path.dirname(os.path.abspath(__file__)) + '/../../histoires/' + NOM
def lire(f):
    for l in open(f, encoding='utf-8'):
        l = l.strip()
        if l.startswith('# '): yield 'titre', [q.strip() for q in l[2:].split(' | ')], None
        elif l:
            a, _, b = l.partition(' || '); qui, *n1 = [q.strip() for q in a.split(' | ')]; n2 = [q.strip() for q in b.split(' | ')] if b else n1
            assert len(n1) == len(n2) == 3, l
            yield qui, n1, n2
def tableau(*t): return '| ' + ' | '.join(t) + ' |\n| ' + ' | '.join(['---'] * len(t)) + ' |\n'
for n, nom in ((0, ''), (1, '-niveau2')):
    with open(D + nom + '.md', 'w', encoding='utf-8') as s:
        s.write(f"# {TITRE}{' : niveau « Je me débrouille »' if n else ''}\n")
        for qui, a, b in lire(T): s.write(f"\n## {a[0]}\n\n{a[1]}\n\n" + tableau('Qui', LANGUE, 'Aide en ' + A1, 'Aide en ' + A2) if qui == 'titre' else '| ' + ' | '.join([qui, *(b if n else a)]) + ' |\n')
with open(D + '-bavardages.md', 'w', encoding='utf-8') as s:
    s.write(f"# {TITRE} : bavardages\n\n*Ce que disent les habitants quand on leur parle en dehors d'une mission.*\n")
    for qui, a, b in lire(B): s.write(f"\n## {a[0]}\n\n" + tableau('Moment', 'Niveau', LANGUE, 'Aide en ' + A1, 'Aide en ' + A2) if qui == 'titre' else ''.join('| ' + ' | '.join([qui, niveau, *t]) + ' |\n' for niveau, t in (('Je débute', a), ('Je me débrouille', b))))
