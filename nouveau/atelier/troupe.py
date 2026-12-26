"""python troupe.py <ville> [noms] : fabrique les habitants d'une ville (troupes/<ville>.py) dans personnages/modeles/<3 lettres>-<nom>.glb
et leurs fiches dans personnages/<ville>.json. Besoin de bpy, numpy, scipy, scikit-image et pillow ; 30 s environ par personnage."""
import sys, os, json, importlib, fcntl
I = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, I); import pate
ville = sys.argv[1]; T = importlib.import_module('troupes.' + ville); J = f'{I}/../personnages/{ville}.json'
tous = [k for k, v in vars(T).items() if callable(v) and getattr(v, '__module__', '') == T.__name__ and not v.__code__.co_argcount and not k.startswith('_')]
for nom in sys.argv[2:] or tous:
    m = f'{ville[:3]}-{nom}'; f = dict(modele=m, **pate.cuire(getattr(T, nom)(), f'{I}/../personnages/modeles/{m}.glb'))
    with open(J + '.verrou', 'w') as v:   # plusieurs peuvent être faits en même temps
        fcntl.flock(v, fcntl.LOCK_EX); q = json.load(open(J)) if os.path.exists(J) else {}; q[nom] = f; q = dict(sorted(q.items())); open(J, 'w').write('{\n' + ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(x, ensure_ascii=False) for k, x in q.items()) + '\n}\n')
