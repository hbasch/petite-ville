"""Ce qu'on achète dans les magasins : habits (portés par le joueur), objets pour la maison, affaires de chat, et les deux chevalets posés devant les magasins.
Même principe que meubles.py : chacun dans sa case, un gris pur sur du tissu ou de la peinture prend la couleur choisie.
python cuire.py achats <dossier> 48, puis python ranger.py <dossier> achats <sortie>, vers maisons/achats/ (decor.bin et decor3d.json).
Les habits sont à la mesure du joueur (1,55 m) : l'origine est la base du cou pour l'écharpe et le sac, le bas du crâne coiffé pour les chapeaux, le milieu des yeux pour les lunettes ; il regarde vers -y."""
from kit import *
from meubles import TEINT, TEINT2, BOIS, CLAIR, OR, coussin
ROUGE, CREME, NOIR = '#c4453a', '#f6ecd6', '#2a2630'; FACE = Matrix.Rotation(math.pi / 2, 4, 'X')
def tore(B, mat, z, R, r, c, ex=1., ey=1., n=26, k=9, dx=0, dy=0):
    v = [(dx + ex * (R + r * math.cos(b)) * math.cos(a), dy + ey * (R + r * math.cos(b)) * math.sin(a), z + r * math.sin(b)) for a in np.linspace(0, 2 * math.pi, n, False) for b in np.linspace(0, 2 * math.pi, k, False)]
    B.add(mat, v, [[i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k] for i in range(n) for j in range(k)], c, True)
# ---------- habits ----------
def echarpe(B):
    """deux tours de laine et un nœud, deux pans rayés"""
    t = np.linspace(0, 2 * math.pi, 25)
    for z, R, r, d in ((.0, .205, .06, 0), (.066, .188, .05, 1.3)): B.tube('tissu', [(R * 1.05 * math.cos(q), R * .95 * math.sin(q), z + .012 * math.sin(q * 2 + d)) for q in t[:-1]] + [(R * 1.05, 0, z + .012 * math.sin(d))], r, TEINT, 10, plat=(.72, (0, 0, 1)))
    B.boule('tissu', .085, -.235, .01, .062, TEINT, (1, .7, 1.05));
    for x, L, a, y in ((.105, .33, .12, -.248), (.03, .25, -.2, -.236)):
        n = round(L / .03); B.pousse(Matrix.Translation((x, y, -.02)) @ Matrix.Rotation(a, 4, 'Y')); X = lambda k: .046 + .012 * math.sin(math.pi * min(1, k / n * 1.4))
        for k in range(n): c = '#fbf3e0' if n - k in (2, 4) else TEINT2 if n - k in (3, 6, 7) else TEINT; B.add('tissu', [(s * X(k + e), v * .015 - .012 * math.sin((k + e) * .8), -(k + e) * .03) for e in (0, 1) for s, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [[0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]] + ([[4, 7, 6, 5]] if k == n - 1 else []), c)
        [B.tube('tissu', [(-.045 + k * .018, 0, -n * .03 + .004), (-.047 + k * .019, -.004, -n * .03 - .042)], [.0045, .006], '#fbf3e0' if k % 2 else TEINT, 4, bouts=True) for k in range(6)]; B.tire()
def bonnet(B):
    """grosse maille : les côtes sont dans la forme, pas posées dessus"""
    B.tour('tissu', 0, 0, .05, [(.322, 0), (.318, .05), (.296, .12), (.25, .19), (.17, .25), (.07, .278), (0, .282)], TEINT, 96, rond=1, fonds=False, cote=lambda a: 1 + .028 * math.cos(24 * a)); B.tour('tissu', 0, 0, -.015, [(.318, 0), (.342, .006), (.35, .04), (.345, .078), (.322, .088)], TEINT2, 96, fonds=False, cote=lambda a: 1 + .016 * math.cos(32 * a))
    v, f = SPH[3]; g = np.random.default_rng(4); B.add('tissu', v * .088 * g.uniform(.86, 1.1, (len(v), 1)) + [0, 0, .365], f, np.array(lin('#fbf3e0')) * g.uniform(.82, 1.0, (len(v), 1)))
def chapeau(B):
    B.tour('mat', 0, 0, 0, [(.31, .0), (.4, -.012), (.47, .012), (.475, .024), (.4, .008), (.312, .022), (.3, .12), (.27, .19), (.18, .212), (0, .216)], '#e3bd72', 34); B.tour('tissu', 0, 0, .022, [(.316, 0), (.31, .058)], TEINT, 34)
    for R, z in ((.34, .002), (.385, -.006), (.43, .004)): tore(B, 'mat', z + .008, R, .006, '#c99a4a', n=40, k=5)
    for z in (.1, .13, .16): tore(B, 'mat', z, .304 - (z - .1) * .35, .005, '#c99a4a', n=34, k=5)
    B.boule('tissu', .3, -.09, .055, .035, TEINT2, (.6, 1, 1), 2)
def lunettes(B):
    for s in (-1, 1):
        B.pousse(Matrix.Translation((s * .127, 0, 0)) @ Matrix.Rotation(s * .16, 4, 'Z') @ FACE); tore(B, 'peinture', 0, .078, .015, TEINT, 1.08, .95, 24, 7); B.tour('peinture', 0, 0, -.004, [(.078, 0), (.05, .008), (0, .011)], '#2b2f44', 22); B.boule('mat', -.025, .03, .012, .014, '#8fa6c8', (1.4, .8, .3), 1); B.tire()
        B.tube('peinture', [(s * .205, .02, .01), (s * .29, .1, .012), (s * .31, .24, .01)], .011, TEINT, 7)
    B.tube('peinture', [(-.05, -.004, .012), (0, -.014, .024), (.05, -.004, .012)], .012, TEINT, 7)
def sac_a_dos(B):
    """le joueur le porte : bretelles plates, rabat arrondi à deux boucles, poches"""
    cu = '#8a5a38'; B.box('tissu', 0, .3, -.42, .4, .2, .44, TEINT, .08, 2); B.box('tissu', 0, .3, -.425, .36, .18, .05, cu, .02); [B.box('tissu', s * .205, .3, -.39, .07, .14, .2, TEINT2, .03, 2) for s in (-1, 1)]; B.box('tissu', 0, .41, -.39, .27, .07, .19, TEINT2, .03, 2); B.tube('tissu', [(-.125, .443, -.21), (.125, .443, -.21)], .008, TEINT, 5, bouts=True)
    B.box('tissu', 0, .295, -.03, .41, .22, .08, TEINT2, .038, 2); P = lisse_([(-.2, .02), (-.195, -.1), (-.13, -.17), (0, -.185), (.13, -.17), (.195, -.1), (.2, .02)], 2); B.prisme('tissu', P, .4, .418, TEINT2); B.tube('tissu', [(x * .985, .418, z + .004) for x, z in P[:-1]], .006, TEINT, 5)
    for s in (-1, 1):
        B.box('tissu', s * .09, .424, -.24, .034, .012, .2, cu, .004); B.box('metal', s * .09, .432, -.17, .05, .01, .045, OR, .004); B.box('tissu', s * .09, .438, -.162, .026, .008, .028, cu, .002)
        B.tube('tissu', [(s * .13, .22, .0), (s * .155, .08, .045), (s * .175, -.1, .0), (s * .19, -.165, -.13), (s * .195, -.08, -.28), (s * .16, .2, -.37)], .034, TEINT2, 8, doux=2, plat=(.32, (s * .3, -1, .4)))
    B.tube('tissu', [(-.05, .27, .045), (-.035, .28, .095), (.035, .28, .095), (.05, .27, .045)], .013, cu, 7, doux=2)
# ---------- pour la maison ----------
def globe(B):
    B.tour('bois', 0, 0, 0, [(.15, 0), (.155, .012), (.15, .03), (.06, .05), (.035, .09), (.045, .11), (.022, .15)], BOIS, 24); B.pousse(Matrix.Translation((-.09, 0, .36)) @ Matrix.Rotation(-.4, 4, 'Y'))
    # les continents : (longitude, latitude, demi-largeurs, inclinaison), en degrés ; peints dans la sphère
    T = ((-100, 48, 30, 17, -10), (-150, 64, 14, 7, 0), (-72, 52, 12, 10, 0), (-100, 26, 9, 10, -30), (-86, 14, 9, 4, -35), (-62, -8, 18, 17, 0), (-66, -34, 8, 20, 8), (-42, 72, 14, 9, 0), (18, 8, 16, 26, 0), (4, 18, 20, 13, 0), (24, -20, 11, 15, 0), (12, 50, 19, 9, 12), (22, 63, 12, 8, 30), (60, 55, 42, 15, 0), (105, 60, 48, 14, 0), (80, 24, 9, 14, 0), (105, 34, 24, 16, 0), (46, 26, 10, 11, 0), (104, 14, 7, 11, 0), (134, -25, 20, 12, 0), (115, 0, 11, 6, 0), (47, -19, 3, 7, 0), (138, 37, 4, 8, 30))
    nu, nv = 60, 28; V, C, F = [], [], []; de = math.radians
    for j in range(nv + 1):
        la = -90 + 180 * j / nv
        for i in range(nu):
            lo = -180 + 360 * i / nu; q = min((((((lo - a + 180) % 360 - 180) * math.cos(de(la)) / max(.3, math.cos(de(b))) * math.cos(de(e)) + (la - b) * math.sin(de(e))) / u) ** 2 + ((-((lo - a + 180) % 360 - 180) * math.sin(de(e)) + (la - b) * math.cos(de(e))) / v) ** 2) for a, b, u, v, e in T); q += .14 * math.sin(lo * .21) * math.cos(la * .3); 
            f = lambda x: max(0., min(1., x)); g = f((abs(la + 3) - 70) / 7); t = max(g, f((1.2 - q) / .36)); sable = f((13 - abs(la - 22)) / 6) * f((38 - abs(lo - 18)) / 9)   # des mélanges, pour des côtes sans escaliers
            c = melange(melange(melange(melange('#5f9a48', '#9dbb62', f((abs(la) - 8) / 12)), '#dfbf74', sable), '#f6f3ea', g), melange('#86c0d4', '#5a9ec4', f((q - 1.2) / .6)), 1 - t); r = .18 * (1 + .016 * t); V.append((r * math.cos(de(la)) * math.cos(de(lo - 80)), r * math.cos(de(la)) * math.sin(de(lo - 80)), r * math.sin(de(la)))); C.append(lin(c))
    F = [[j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i] for j in range(nv) for i in range(nu)]; B.add('peinture', np.array(V), F, np.array(C), True)
    B.tube('metal', [(.205 * math.cos(t), 0, .205 * math.sin(t)) for t in np.linspace(-math.pi / 2, math.pi / 2, 21)], .014, OR, 6, plat=(.5, (0, 1, 0))); B.tube('metal', [(0, 0, -.24), (0, 0, -.17)], .012, OR, 8); B.tube('metal', [(0, 0, .17), (0, 0, .225)], .01, OR, 8); B.boule('metal', 0, 0, .23, .018, OR, n=1); B.tire()
def gramophone(B):
    B.box('bois', 0, 0, 0, .46, .4, .035, BOIS, .012); B.box('bois', 0, 0, .03, .42, .36, .16, CLAIR, .02); B.box('bois', 0, 0, .185, .46, .4, .03, BOIS, .012); B.tour('mat', 0, -.02, .215, [(.155, 0), (.155, .012), (0, .013)], NOIR, 30); B.tour('mat', 0, -.02, .226, [(.05, 0), (.05, .004), (0, .005)], ROUGE, 18)
    B.tube('metal', [(.16, .13, .21), (.16, .14, .36), (.1, .15, .46)], .018, OR, 8); B.tube('metal', [(.16, .12, .3), (.09, .0, .27), (.06, -.04, .235)], .012, OR, 7); B.tube('metal', [(.21, 0, .1), (.27, 0, .1), (.27, 0, .05), (.31, 0, .05)], .01, OR, 6)
    B.pousse(Matrix.Translation((.1, .15, .46)) @ Matrix.Rotation(-.5, 4, 'Y') @ Matrix.Rotation(.95, 4, 'X')); n = 24; pr = [(.022, 0), (.035, .12), (.065, .24), (.125, .34), (.21, .4), (.245, .405)]; v = []
    for i, (r, h) in enumerate(pr): v += [(r * (1 + .07 * (i / 5) ** 2 * math.cos(8 * a)) * math.cos(a), r * (1 + .07 * (i / 5) ** 2 * math.cos(8 * a)) * math.sin(a), h) for a in np.linspace(0, 2 * math.pi, n, False)]
    B.add('peinture', v, [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for k in range(5) for i in range(n)], TEINT, True); B.tire()
def aquarium(B):
    B.tour('peinture', 0, 0, 0, [(.13, 0), (.13, .02)], '#7fae9a', 22); B.tour('mat', 0, 0, .03, [(.14, 0), (.17, .05), (0, .055)], '#e8cf98', 22); rn = random.Random(2)
    # l'eau n'est pas transparente : on montre un bocal ouvert en deux, le fond bleu derrière les poissons
    v = [(.2 * math.sin(b) * math.cos(a), .2 * math.sin(b) * math.sin(a), .21 - .2 * math.cos(b) * .95) for b in np.linspace(.65, 2.35, 9) for a in np.linspace(-.25, math.pi + .25, 17)]; B.add('peinture', v, [[i * 17 + j, i * 17 + j + 1, (i + 1) * 17 + j + 1, (i + 1) * 17 + j] for i in range(8) for j in range(16)], '#9fd0dc', True)
    tore(B, 'peinture', .355, .145, .011, '#d9eef2'); tore(B, 'peinture', .02, .125, .012, '#d9eef2')
    for x, y, z, s, c in ((-.045, -.02, .2, 1, '#f08a2c'), (.06, .02, .28, -1, '#e8552f')):
        B.boule('peinture', x, y, z, .042, c, (1.35, .7, .95)); B.prisme('peinture', [(x - s * .05, z), (x - s * .1, z + .035), (x - s * .088, z), (x - s * .1, z - .035)], y - .006, y + .006, c); [B.boule('mat', x + s * .035, y + t * .024, z + .012, .009, NOIR, n=1) for t in (-1, 1)]; B.prisme('peinture', [(x - .02, z + .035), (x + .02, z + .037), (x - s * .02, z + .062)], y - .005, y + .005, c)
    for k in range(5): a = .4 + k * .55; X, Y = .11 * math.cos(a), .09 * math.sin(a); B.tube('feuille', [(X, Y, .07), (X + .015, Y, .14 + .02 * (k % 3)), (X - .01, Y, .22 + .03 * (k % 3))], .009, '#5f9a4c', 5, .003)
    [B.boule('pierre', rn.uniform(-.1, .1), -.1 + rn.uniform(-.03, .03), .085, .02, rn.choice(('#d98a7a', '#8fb4b0', '#f3ead8')), n=1) for _ in range(9)]
def guirlande(B):
    n = 9; P = [(-.8 + 1.6 * t, -.035, .34 - .26 * 4 * t * (1 - t)) for t in np.linspace(0, 1, 37)]; B.tube('metal', P, .008, '#3f5a44', 5); cs = ('#ffc36b', '#ff8f6b', '#8fd0c0', '#ffe08a')
    for k in range(n): p = P[2 + k * 4]; B.tour('mat', p[0], p[1], p[2] - .04, [(.014, 0), (.014, .04)], '#3f5a44', 7); B.boule('lueur', p[0], p[1], p[2] - .072, .038, cs[k % 4], (1, 1, 1.2), 2)
    [B.boule('metal', x, -.02, .345, .022, OR, n=1) for x in (-.8, .8)]
def coussin_sol(B): B.tour('tissu', 0, 0, 0, [(.02, 0), (.27, .008), (.335, .05), (.34, .1), (.3, .155), (.18, .178), (.06, .168), (0, .152)], TEINT, 64, rond=1, cote=lambda a: 1 - .045 * abs(math.cos(4 * a)) ** 12, fonds=False); B.tore('tissu', 0, 0, .076, .343, .008, TEINT2, 40, 5); B.boule('tissu', 0, 0, .158, .03, '#fbf3e0', (1, 1, .6))
def bougies(B):
    B.tour('peinture', 0, 0, 0, [(.17, 0), (.185, .02), (.17, .024), (0, .02)], TEINT, 26)
    for x, y, h, r in ((-.06, .03, .2, .038), (.045, .05, .28, .036), (.03, -.065, .13, .042)): B.tour('mat', x, y, .02, [(r, 0), (r, h), (r * .8, h + .006), (0, h - .004)], '#fbf1dc', 16); B.tube('mat', [(x, y, h + .01), (x + .003, y, h + .04)], .004, NOIR, 5); B.boule('lueur', x + .002, y, h + .064, .019, '#ffcf7a', (.8, .8, 1.6), 1)
# ---------- pour le chat ----------
def poisson_(B, x, y, z, e, c, s=1): B.boule('peinture', x, y, z, .05 * e, c, (1.5, .3, .8), 3 if e > 1 else 2); B.prisme('peinture', [(x - s * .05 * e, z), (x - s * .11 * e, z + .04 * e), (x - s * .11 * e, z - .04 * e)], y - .008 * e, y + .008 * e, c); B.boule('mat', x + s * .045 * e, y - .014 * e, z + .01 * e, .008 * e, NOIR, n=1)
def tete_chat(B, x, y, z, r, c): B.boule('mat', x, y, z, r, c, (1.1, .22, .95)); [B.prisme('mat', [(x + s * r * .25, z + r * .78), (x + s * r * .98, z + r * .45), (x + s * r * .88, z + r * 1.35)], y - .008, y + .008, c) for s in (-1, 1)]; [B.boule('mat', x + s * r * .4, y - r * .2, z + r * .12, r * .13, '#ffffff' if c == NOIR else NOIR, (.8, .5, 1.2), 1) for s in (-1, 1)]; B.boule('mat', x, y - r * .22, z - r * .18, r * .1, '#e79a9a', (1.2, .6, .8), 1)
def croquettes(B):
    B.box('peinture', 0, 0, 0, .3, .16, .4, '#3f8f86', .035, 2); B.box('peinture', 0, 0, .385, .27, .05, .06, '#2f6f68', .012); B.box('mat', 0, -.078, .09, .24, .012, .22, CREME, .02); tete_chat(B, 0, -.088, .195, .075, NOIR); B.box('mat', 0, -.08, .325, .24, .01, .04, '#f2b83c', .008)
    [B.boule('mat', x, y, .02, .024, '#a8683a', (1, 1, .7), 1) for x, y in ((-.2, -.1), (-.16, -.14), (.18, -.11), (.22, -.06))]
def poisson(B):
    B.tour('metal', 0, 0, 0, [(.15, 0), (.158, .008), (.15, .016), (.15, .085), (.158, .093), (.15, .1)], '#cfd6da', 30); B.tour('peinture', 0, 0, .02, [(.153, 0), (.153, .06)], '#e2703f', 30); B.tour('metal', 0, 0, .092, [(.142, 0), (0, .001)], '#e6ebee', 30); poisson_(B, .0, -.158, .05, .9, CREME); poisson_(B, 0, 0, .17, 1.8, '#7fa8c4'); B.tube('metal', [(.05, -.09, .1), (.08, -.06, .112), (.05, -.03, .1)], .008, '#aab4ba', 6)
def pelote(B):
    B.boule('tissu', 0, 0, .13, .125, TEINT, n=3); rn = random.Random(3)
    for k in range(9): M = Matrix.Translation((0, 0, .13)) @ Matrix.Rotation(rn.uniform(0, 3.1), 4, 'Z') @ Matrix.Rotation(rn.uniform(-1.4, 1.4), 4, 'X'); B.pousse(M); [tore(B, 'tissu', d, math.sqrt(max(.001, .124 ** 2 - d * d)), .01, TEINT if (k + j) % 3 else TEINT2, n=20, k=3) for j, d in enumerate((-.024, 0, .024))]; B.tire()
    B.tube('tissu', [(.09, -.08, .05), (.16, -.12, .012), (.24, -.08, .01), (.27, -.15, .01), (.34, -.13, .01)], .008, TEINT, 6, doux=3, bouts=True)
def collier(B):
    """à la mesure du chat du jeu ; posé sur un petit coussin dans la vitrine, voir « nu »"""
    B.box('tissu', 0, 0, 0, .3, .3, .09, '#6e4f86', .042, 2); collier_nu(B, .115)
def collier_nu(B, z=0.): tore(B, 'tissu', z, .105, .017, TEINT, n=28); [B.boule('metal', .122 * math.cos(a), .122 * math.sin(a), z, .007, OR, n=1) for a in np.arange(10) * .628]; B.boule('metal', 0, -.125, z - .022, .026, OR); B.box('mat', 0, -.148, z - .034, .022, .008, .005, NOIR, 0)
def gamelle(B): B.tour('peinture', 0, 0, 0, [(.19, 0), (.195, .015), (.155, .09), (.145, .092), (.125, .04), (0, .035)], TEINT, 28); B.tour('mat', 0, 0, .055, [(.13, 0), (.07, .022), (0, .028)], '#a8683a', 16); rn = random.Random(1); [B.boule('mat', rn.uniform(-.09, .09), rn.uniform(-.09, .09), .083, .02, nuance('#a8683a', .15), (1, 1, .7), 1) for _ in range(16)]; poisson_(B, 0, -.187, .045, .62, CREME)
def arbre(B):
    corde = lambda x, y, z0, z1: B.tour('tissu', x, y, z0, [((.056, .064)[k % 2], (z1 - z0) * k / m) for m in [2 * round((z1 - z0) / .036)] for k in range(m + 1)], [('#b8935c', '#e3c594')[k % 2] for m in [2 * round((z1 - z0) / .036)] for k in range(m + 1)], 12, fonds=False)
    B.box('tissu', 0, 0, 0, .78, .56, .07, TEINT, .025, 2); corde(-.24, .08, .07, .95); corde(.24, .1, .07, .55)
    B.box('tissu', .2, .02, .55, .44, .42, .055, TEINT, .025, 2); B.box('tissu', -.2, .04, .95, .5, .44, .055, TEINT, .025, 2); corde(-.24, .08, 1.0, 1.36); B.pousse(Matrix.Translation((-.24, .06, 1.36))); B.tour('tissu', 0, 0, 0, [(.18, 0), (.235, .05), (.24, .12), (.2, .13), (.17, .06), (0, .05)], TEINT, 24); B.tire()
    B.tube('mat', [(.36, -.12, .57), (.36, -.12, .36)], .005, CREME, 5); B.boule('tissu', .36, -.12, .33, .042, ROUGE); [B.boule('tissu', .36 + s * .03, -.12, .365, .016, ROUGE, n=1) for s in (-1, 1)]; tete_chat(B, 0, -.285, .035, .02, CREME)
def panier_chat(B):
    B.tour('mat', 0, 0, 0, [(.29, 0), (.34, .06), (.345, .17), (.31, .17), (.29, .04)], '#c99a5a', 30); [tore(B, 'mat', z, .3 + z * .28, .022, '#d9ad6c' if k % 2 else '#b98748', n=32, k=7) for k, z in enumerate((.025, .062, .1, .138))]; tore(B, 'mat', .175, .345, .028, '#d9ad6c', n=32); B.tour('tissu', 0, 0, .05, [(.3, 0), (.31, .07), (.2, .11), (0, .1)], TEINT, 28)
# ---------- devant les magasins ----------
def chevalet(B, dessin, fond):
    for s in (-1, 1): B.pousse(Matrix.Translation((0, s * .16, 0)) @ Matrix.Rotation(s * .2, 4, 'X')); [B.box('bois', x, 0, 0, .06, .045, .98, CLAIR, .012) for x in (-.29, .29)]; [B.box('bois', 0, 0, z, .54, .04, .06, CLAIR, .01) for z in (.12, .92)]; B.box('mat', 0, s * -.004, .18, .54, .022, .74, fond if s < 0 else '#3a4a44', 0); s < 0 and dessin(B); B.tire()
def dessin_chat(B): tete_chat(B, 0, -.03, .58, .15, NOIR); poisson_(B, 0, -.028, .3, 1.7, '#f2b83c')
def dessin_cadeau(B): B.box('mat', 0, -.025, .32, .32, .014, .26, '#fbf1dc', .006); B.box('mat', 0, -.03, .56, .36, .016, .07, '#fbf1dc', .006); B.box('mat', 0, -.036, .32, .055, .014, .31, '#f2b83c', .004); [B.boule('mat', s * .06, -.034, .675, .055, '#f2b83c', (1.2, .2, .8)) for s in (-1, 1)]
PIECES = dict(echarpe=echarpe, bonnet=bonnet, chapeau=chapeau, lunettes=lunettes, sac_a_dos=sac_a_dos, globe=globe, gramophone=gramophone, aquarium=aquarium, guirlande=guirlande, coussin=coussin_sol, bougies=bougies, croquettes=croquettes, poisson=poisson, pelote=pelote, collier=collier, collier_nu=collier_nu, gamelle=gamelle, arbre=arbre, panier_chat=panier_chat, chevalet_chat=lambda B: chevalet(B, dessin_chat, '#3f8f86'), chevalet_cadeau=lambda B: chevalet(B, dessin_cadeau, '#c4453a'))
CASES = [[n, (i % 5 - 2) * 3., (i // 5 - 1.5) * 3.] for i, n in enumerate(PIECES)]
AU_SOL = ('globe', 'gramophone', 'aquarium', 'coussin', 'bougies', 'croquettes', 'poisson', 'pelote', 'collier', 'gamelle', 'arbre', 'panier_chat', 'chevalet_chat', 'chevalet_cadeau')
def construire(B):
    B.fumees = []
    for n, x, y in CASES:
        B.pousse(Matrix.Translation((x, y, 0))); PIECES[n](B); B.tire()
        if n in AU_SOL: B.dalle('terre', [(x - 1.2, y - 1.2), (x + 1.2, y - 1.2), (x + 1.2, y + 1.2), (x - 1.2, y + 1.2)], -.2, -.002, '#9a8468')
from meubles import INFOS as _I
INFOS = {**_I, 'cle': 'achats'}; OBJETS = True
