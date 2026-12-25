"""La tablée : ce qu'une histoire pose sur la place le temps d'une fête (moteur/tablee.js). Même principe que meubles.py : chacun dans sa case, un gris pur sur de la peinture prend la couleur choisie.
python cuire.py fete <dossier> 48, puis python ranger.py <dossier> fete <sortie>, vers maisons/fete/ (decor.bin et decor3d.json).
L'origine est au sol, au milieu de l'objet (au pied de la bougie et du paquet, posés sur la nappe à 0,78 m) ; la chaise regarde vers -y, son dossier est au fond."""
from kit import *; import kit
from meubles import TEINT, OR
from achats import tore
L, P, H = 2.7, .86, .74; NAPPE, ROUGE, BLEU, KRAFT = '#fbf6ec', '#b5322c', '#3a5f94', '#c79a5e'
COEUR = [(0, -.95), (.5, -.35), (.82, .1), (.8, .5), (.5, .72), (.2, .66), (0, .42), (-.2, .66), (-.5, .72), (-.8, .5), (-.82, .1), (-.5, -.35)]
def coeur(B, x, y, z, e, c, ep=.012, mat='mat', a=0.):
    """un cœur posé à plat"""
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(-math.pi / 2, 4, 'X')); B.prisme(mat, [(e * u, e * v) for u, v in COEUR], -ep, 0, c); B.tire()
def jupe(B, z0, z1, c):
    """une bande de nappe qui pend : les plis s'ouvrent vers le bas"""
    r = .05; tour = []; coins = [(L / 2 - r, -P / 2 + r, -math.pi / 2), (L / 2 - r, P / 2 - r, 0), (-L / 2 + r, P / 2 - r, math.pi / 2), (-L / 2 + r, -P / 2 + r, math.pi)]
    for k, (x, y, a) in enumerate(coins):
        tour += [(x + r * math.cos(a + t), y + r * math.sin(a + t), a + t) for t in np.linspace(0, math.pi / 2, 5)]; X, Y, A = coins[(k + 1) % 4]; p, q = tour[-1][:2], (X + r * math.cos(A), Y + r * math.sin(A)); n = 44 if k % 2 else 14
        tour += [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, a + math.pi / 2) for t in np.linspace(0, 1, n + 1)[1:-1]]
    s = np.cumsum([0] + [math.dist(tour[i][:2], tour[i + 1][:2]) for i in range(len(tour) - 1)]); tot = s[-1] + math.dist(tour[-1][:2], tour[0][:2]); m = max(2, round((z0 - z1) / .07) + 1); v = []
    for z in np.linspace(z0, z1, m):
        t = (H + .035 - z) / .42; v += [(x + math.cos(a) * d, y + math.sin(a) * d, z) for (x, y, a), u in zip(tour, s) for d in [.004 + t * (.03 + .026 * math.sin(2 * math.pi * 22 * u / tot) + .012 * math.sin(2 * math.pi * 7 * u / tot + 1))]]
    n = len(tour); B.add('mat', v, [[i * n + (j + 1) % n, i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n] for i in range(m - 1) for j in range(n)], c, True)
def cheval(B, x, y, z, e, a):
    """le cheval de Dalécarlie, taillé dans le bois et peint"""
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(e, 4)); r = '#c4372b'
    for s in (-1, 1): B.tube('peinture', [(-.3, s * .1, .5), (-.33, s * .11, .25), (-.35, s * .11, 0)], .1, r, 9, .075); B.tube('peinture', [(.27, s * .1, .5), (.28, s * .11, .25), (.29, s * .11, 0)], .1, r, 9, .075)
    B.boule('peinture', 0, 0, .6, .24, r, (1.75, .86, .96), 3); B.tube('peinture', [(.24, 0, .62), (.36, 0, .84), (.4, 0, 1.0)], .165, r, 12, .125); B.tube('peinture', [(.34, 0, 1.02), (.5, 0, .96), (.66, 0, .86)], .125, r, 11, .085); [B.tube('peinture', [(.33, s * .06, 1.1), (.32, s * .07, 1.2)], .035, r, 6, .01) for s in (-1, 1)]
    B.tube('peinture', [(.4, 0, 1.13), (.27, 0, 1.0), (.17, 0, .82)], .05, '#2a2430', 7, .035); B.tube('peinture', [(-.4, 0, .68), (-.5, 0, .55), (-.47, 0, .36)], .055, r, 7, .03)
    B.boule('peinture', -.02, 0, .63, .24, BLEU, (.8, .92, .98), 3); B.boule('peinture', -.02, 0, .645, .24, '#f6ecd6', (.56, .945, .985), 3); B.boule('peinture', -.02, 0, .66, .24, '#3f7a4a', (.3, .97, .99), 3); B.tube('peinture', [(.33, s_ * .11, .7) for s_ in (-1, 1)], .055, '#f2b83c', 7)
    [B.boule('peinture', .5, s * .1, 1.0, .026, '#2a2430', n=1) for s in (-1, 1)]; B.tire()
COUVERTS = [(-.93, .24), (-.31, .24), (.31, .24), (.93, .24), (-1.13, -.06), (-.68, -.25)]   # six : devant chaque chaise
def table(B):
    z = H + .035; [B.box('bois', sx * (L / 2 - .16), sy * (P / 2 - .13), 0, .07, .07, H, '#8a5a38', .012) for sx in (-1, 1) for sy in (-1, 1)]
    B.box('mat', 0, 0, H, L + .008, P + .008, .035, NAPPE, .016, 2)
    for a, b, c in ((z - .012, .47, NAPPE), (.47, .435, ROUGE), (.435, .42, NAPPE), (.42, .41, ROUGE), (.41, .36, NAPPE)): jupe(B, a, b, c)
    B.box('mat', 0, 0, z - .004, L + .03, .32, .008, ROUGE, .003); [B.box('mat', 0, s * .135, z - .003, L + .034, .012, .0085, NAPPE, .001) for s in (-1, 1)]   # le chemin de table
    g = random.Random(8)
    for x in np.arange(-L / 2 + .12, L / 2 - .1, .034):   # une guirlande de sapin et de baies, ouverte au milieu pour le paquet
        if abs(x) < .24: continue
        for _ in range(3): a = g.uniform(0, 2 * math.pi); y = g.uniform(-.02, .02); l = g.uniform(.06, .1); B.tube('feuille', [(x, y, z + .012), (x + math.cos(a) * l * .6, y + math.sin(a) * l * .6, z + .02 + g.uniform(0, .02)), (x + math.cos(a) * l, y + math.sin(a) * l, z + .008 + g.uniform(0, .018))], .0125, nuance(g.choice(('#2f5a3a', '#3f7048', '#24482f')), .1), 5, .002)
        if g.random() < .5: B.boule('peinture', x + g.uniform(-.02, .02), g.uniform(-.045, .045), z + .032, .0135, '#cf3a2f', n=1)
    for k, (x, y) in enumerate(COUVERTS):
        B.tour('peinture', x, y, z, [(.06, 0), (.108, .012), (.104, .015), (.07, .007), (0, .007)], '#fdfaf3', 24); tore(B, 'peinture', z + .0145, .105, .0045, BLEU, n=24, k=5, dx=x, dy=y)
        a = g.uniform(-.5, .5) + (math.pi if y < 0 else 0); coeur(B, x, y, z + .009, .078, '#a5602b', .013, a=a); coeur(B, x, y, z + .0225, .055, '#fffaf0', .0015, a=a); coeur(B, x, y, z + .0235, .046, '#a5602b', .002, a=a)
        s = 1 if x < .8 else -1; X, Y = (x + s * .155, y - .015) if abs(y) > .1 else (x + .06, y - .17); tasse(B, X, Y, z, '#fdfaf3' if k % 2 else BLEU); B.tour('mat', X, Y, z + .046, [(.035, 0), (0, .001)], '#4a2c1a', 12)
    cheval(B, .62, -.24, z, .2, -.35)
    B.tour('mat', 1.08, -.2, z, [(.07, 0), (.125, .035), (.13, .06), (.12, .06), (.08, .03), (0, .028)], '#b98748', 22)   # la corbeille de brioches
    for x, y, q in ((1.03, -.22, .0), (1.12, -.23, .4), (1.07, -.14, .8), (1.08, -.2, .05)): B.boule('mat', x, y, z + .062 + (.045 if q == .05 else 0), .05, nuance('#c9853f', .08), (1.05, 1.05, .66)); B.boule('mat', x, y, z + .09 + (.045 if q == .05 else 0), .022, '#8a4f22', (1.2, 1.2, .5), 1); [B.boule('mat', x + .03 * math.cos(q + t), y + .03 * math.sin(q + t), z + .088 + (.045 if q == .05 else 0), .0065, '#ffffff', n=1) for t in range(6)]
def chaise(B):
    for x, y, X, Y in ((-.16, -.15, -.2, -.19), (.16, -.15, .2, -.19), (-.16, .16, -.18, .2), (.16, .16, .18, .2)): B.tube('peinture', [(X, Y, 0), (x, y, .44)], .019, TEINT, 8, .024)
    B.tube('peinture', [(-.185, -.175, .2), (.185, -.175, .2)], .012, TEINT, 6); [B.tube('peinture', [(s * .188, -.178, .16), (s * .172, .186, .16)], .012, TEINT, 6) for s in (-1, 1)]
    B.box('peinture', 0, 0, .43, .43, .41, .035, TEINT, .016, 2); B.box('mat', 0, -.01, .462, .36, .33, .032, '#f3ead8', .015, 2)
    for s in (-1, 1): B.tube('peinture', [(s * .185, .175, .45), (s * .195, .225, .72), (s * .2, .26, .97)], .02, TEINT, 8, .017)
    [B.tube('peinture', [(x, .178, .45), (x * 1.04, .25, .88)], .0095, TEINT, 6) for x in (-.11, -.037, .037, .11)]
    n = 10; bord = lambda z, d, h=0: [(x, .243 + (z - .85) * .14 + d - .03 * (1 - (x / .21) ** 2) * -1, z + h * (1 - (x / .21) ** 2)) for x in np.linspace(-.212, .212, n)]   # le dossier : une planche cintrée
    v = bord(.85, -.014) + bord(.96, -.014, .045) + bord(.96, .014, .045) + bord(.85, .014); B.add('peinture', v, [[k * n + i, k * n + i + 1, ((k + 1) % 4) * n + i + 1, ((k + 1) % 4) * n + i] for k in range(4) for i in range(n - 1)] + [[3 * n, 2 * n, n, 0], [n - 1, 2 * n - 1, 3 * n - 1, 4 * n - 1]], TEINT)
    for s in (-1, 1): B.pousse(Matrix.Translation((0, .291 + s * .0165, .932)) @ Matrix.Rotation(-.14, 4, 'X')); B.prisme('mat', [(.042 * u, .042 * w) for u, w in COEUR], -.002, .002, '#fdf8ee'); B.tire()
def bougie(B):
    B.tour('metal', 0, 0, 0, [(.056, 0), (.058, .008), (.024, .016), (.02, .03), (.03, .046), (.024, .046)], OR, 20); B.tour('peinture', 0, 0, .034, [(.0265, 0), (.027, .2), (.021, .212), (0, .204)], TEINT, 16)
    B.tube('mat', [(0, 0, .235), (0, 0, .262)], .0035, '#3a2a22', 5); B.boule('lueur', 0, 0, .298, .024, '#ffd58a', (1, 1, 1.9), 2)
def paquet(B):
    B.box('mat', 0, 0, 0, .3, .21, .19, KRAFT, .012, 2); B.box('mat', 0, 0, -.001, .034, .216, .197, ROUGE, .004); B.box('mat', 0, 0, -.001, .306, .034, .1965, ROUGE, .004)
    for s in (-1, 1): B.tube('mat', [(0, 0, .197), (s * .05, -.02, .245), (s * .1, -.01, .235), (s * .07, .015, .205), (0, 0, .197)], .012, ROUGE, 7); B.tube('mat', [(0, 0, .2), (s * .06, -.05, .203), (s * .09, -.09, .199)], .011, ROUGE, 6, .006)
    B.boule('mat', 0, 0, .207, .02, ROUGE); B.box('mat', .1, -.06, .19, .085, .05, .003, '#fffaf0', .001)   # l'étiquette, presque blanche
PIECES = dict(table=table, chaise=chaise, bougie=bougie, paquet=paquet); CASES = [[n, (i - 1.5) * 5., 0.] for i, n in enumerate(PIECES)]
def construire(B):
    B.fumees = []
    for n, x, y in CASES: B.pousse(Matrix.Translation((x, y, 0))); PIECES[n](B); B.tire(); B.dalle('terre', [(x - 2, y - 2), (x + 2, y - 2), (x + 2, y + 2), (x - 2, y + 2)], -.2, -.002, '#cfd4de')
from meubles import INFOS as _I
INFOS = {**_I, 'cle': 'fete'}; OBJETS = True
