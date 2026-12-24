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
    for z, r, R, c in ((.0, .052, .2, TEINT), (.062, .046, .185, TEINT)): tore(B, 'tissu', z, R, r, c, 1.05, .95)
    B.pousse(Matrix.Translation((.1, -.232, -.02)) @ Matrix.Rotation(.12, 4, 'Y')); B.box('tissu', 0, 0, -.3, .115, .035, .32, TEINT, .014, 2)
    for k in range(3): B.box('tissu', 0, -.001, -.27 + k * .055, .118, .038, .022, '#fbf3e0' if k % 2 == 0 else TEINT2, .004)
    [B.box('tissu', -.045 + k * .0225, 0, -.345, .012, .02, .05, '#fbf3e0', .003) for k in range(5)]; B.tire()
def bonnet(B):
    B.tour('tissu', 0, 0, .0, [(.318, .0), (.312, .1), (.27, .2), (.18, .28), (.07, .315), (0, .318)], TEINT, 30); tore(B, 'tissu', .025, .312, .042, TEINT2, n=34); B.boule('tissu', 0, 0, .35, .082, '#fbf3e0', n=3)
    for k in range(20): a = k * math.pi / 10; B.tube('tissu', [(.317 * math.cos(a), .317 * math.sin(a), .06), (.283 * math.cos(a), .283 * math.sin(a), .19), (.1 * math.cos(a), .1 * math.sin(a), .31)], .011, TEINT, 5)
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
    B.box('tissu', 0, .3, -.42, .4, .2, .42, TEINT, .08, 2); B.box('tissu', 0, .28, -.1, .38, .22, .13, TEINT2, .055, 2); B.box('tissu', 0, .41, -.38, .27, .07, .2, TEINT2, .03, 2); B.box('metal', 0, .452, -.23, .06, .012, .035, OR, .004); B.tube('tissu', [(-.05, .3, .03), (0, .31, .075), (.05, .3, .03)], .013, TEINT2, 7)
    [B.tube('tissu', [(s * .13, .24, .0), (s * .165, .06, .035), (s * .175, -.12, -.04), (s * .19, -.15, -.18), (s * .19, .02, -.33), (s * .15, .22, -.36)], .021, TEINT2, 8) for s in (-1, 1)]
# ---------- pour la maison ----------
def globe(B):
    B.tour('bois', 0, 0, 0, [(.15, 0), (.15, .03), (.05, .06), (.03, .14)], BOIS, 22); B.pousse(Matrix.Translation((0, 0, .36)) @ Matrix.Rotation(-.4, 4, 'Y')); B.boule('peinture', 0, 0, 0, .18, '#5f9fc0', n=3)
    rn = random.Random(5)
    for a, b, e in ((2.6, .3, .1), (2.9, -.3, .08), (-1.7, .35, .11), (-1.2, .1, .09), (-1.5, -.25, .085), (-.6, .5, .1), (-.3, .2, .08), (.4, -.4, .07), (.9, .3, .09), (1.8, .1, .08)):
        for _ in range(4): t, u = a + rn.uniform(-.25, .25), b + rn.uniform(-.2, .2); d = Vector((math.cos(t) * math.cos(u), math.sin(t) * math.cos(u), math.sin(u))); B.boule('peinture', *(d * .15), e * .5, rn.choice(('#8db35a', '#b9b25a', '#6f9c4c')), n=2)
    P = [(.205 * math.cos(t), 0, .205 * math.sin(t)) for t in np.linspace(-math.pi / 2, math.pi / 2, 17)]; B.tube('metal', P, .011, OR, 7); B.tube('metal', [(0, 0, -.215), (0, 0, -.17)], .012, OR, 6); B.tube('metal', [(0, 0, .17), (0, 0, .23)], .012, OR, 6); B.tire()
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
def coussin_sol(B): B.tour('tissu', 0, 0, 0, [(.02, 0), (.27, .01), (.33, .06), (.335, .1), (.29, .165), (.12, .172), (.02, .15)], TEINT, 30); [B.tube('tissu', [(.02 * math.cos(a), .02 * math.sin(a), .165), (.2 * math.cos(a), .2 * math.sin(a), .178), (.31 * math.cos(a), .31 * math.sin(a), .148), (.342 * math.cos(a), .342 * math.sin(a), .09)], .008, TEINT2, 5) for a in np.arange(8) * math.pi / 4]; B.boule('tissu', 0, 0, .158, .032, '#fbf3e0', (1, 1, .6))
def bougies(B):
    B.tour('peinture', 0, 0, 0, [(.17, 0), (.185, .02), (.17, .024), (0, .02)], TEINT, 26)
    for x, y, h, r in ((-.06, .03, .2, .038), (.045, .05, .28, .036), (.03, -.065, .13, .042)): B.tour('mat', x, y, .02, [(r, 0), (r, h), (r * .8, h + .006), (0, h - .004)], '#fbf1dc', 16); B.tube('mat', [(x, y, h + .01), (x + .003, y, h + .04)], .004, NOIR, 5); B.boule('lueur', x + .002, y, h + .064, .019, '#ffcf7a', (.8, .8, 1.6), 1)
# ---------- pour le chat ----------
def poisson_(B, x, y, z, e, c, s=1): B.boule('peinture', x, y, z, .05 * e, c, (1.5, .3, .8)); B.prisme('peinture', [(x - s * .06 * e, z), (x - s * .11 * e, z + .04 * e), (x - s * .11 * e, z - .04 * e)], y - .008 * e, y + .008 * e, c); B.boule('mat', x + s * .045 * e, y - .014 * e, z + .01 * e, .008 * e, NOIR, n=1)
def tete_chat(B, x, y, z, r, c): B.boule('mat', x, y, z, r, c, (1.1, .22, .95)); [B.prisme('mat', [(x + s * r * .25, z + r * .78), (x + s * r * .98, z + r * .45), (x + s * r * .88, z + r * 1.35)], y - .008, y + .008, c) for s in (-1, 1)]; [B.boule('mat', x + s * r * .4, y - r * .2, z + r * .12, r * .13, '#ffffff' if c == NOIR else NOIR, (.8, .5, 1.2), 1) for s in (-1, 1)]; B.boule('mat', x, y - r * .22, z - r * .18, r * .1, '#e79a9a', (1.2, .6, .8), 1)
def croquettes(B):
    B.box('peinture', 0, 0, 0, .3, .16, .4, '#3f8f86', .035, 2); B.box('peinture', 0, 0, .385, .27, .05, .06, '#2f6f68', .012); B.box('mat', 0, -.078, .09, .24, .012, .22, CREME, .02); tete_chat(B, 0, -.088, .195, .075, NOIR); B.box('mat', 0, -.08, .325, .24, .01, .04, '#f2b83c', .008)
    [B.boule('mat', x, y, .02, .024, '#a8683a', (1, 1, .7), 1) for x, y in ((-.2, -.1), (-.16, -.14), (.18, -.11), (.22, -.06))]
def poisson(B):
    B.tour('metal', 0, 0, 0, [(.15, 0), (.158, .008), (.15, .016), (.15, .085), (.158, .093), (.15, .1)], '#cfd6da', 30); B.tour('peinture', 0, 0, .02, [(.153, 0), (.153, .06)], '#e2703f', 30); B.tour('metal', 0, 0, .092, [(.142, 0), (0, .001)], '#e6ebee', 30); poisson_(B, .0, -.158, .05, .9, CREME); poisson_(B, 0, 0, .17, 1.8, '#7fa8c4'); B.tube('metal', [(.05, -.09, .1), (.08, -.06, .112), (.05, -.03, .1)], .008, '#aab4ba', 6)
def pelote(B):
    B.boule('tissu', 0, 0, .13, .125, TEINT, n=3); rn = random.Random(3)
    for k in range(9): M = Matrix.Translation((0, 0, .13)) @ Matrix.Rotation(rn.uniform(0, 3.1), 4, 'Z') @ Matrix.Rotation(rn.uniform(-1.4, 1.4), 4, 'X'); B.pousse(M); [tore(B, 'tissu', d, math.sqrt(max(.001, .126 ** 2 - d * d)), .0075, TEINT if (k + j) % 3 else TEINT2, n=26, k=5) for j, d in enumerate((-.03, -.012, .006, .024))]; B.tire()
    B.tube('tissu', [(.09, -.08, .05), (.16, -.12, .012), (.24, -.08, .01), (.27, -.15, .01), (.34, -.13, .01)], .008, TEINT, 6)
def collier(B):
    """à la mesure du chat du jeu ; posé sur un petit coussin dans la vitrine, voir « nu »"""
    B.box('tissu', 0, 0, 0, .3, .3, .09, '#6e4f86', .042, 2); collier_nu(B, .115)
def collier_nu(B, z=0.): tore(B, 'tissu', z, .105, .017, TEINT, n=28); [B.boule('metal', .122 * math.cos(a), .122 * math.sin(a), z, .007, OR, n=1) for a in np.arange(10) * .628]; B.boule('metal', 0, -.125, z - .022, .026, OR); B.box('mat', 0, -.148, z - .034, .022, .008, .005, NOIR, 0)
def gamelle(B): B.tour('peinture', 0, 0, 0, [(.19, 0), (.195, .015), (.155, .09), (.145, .092), (.125, .04), (0, .035)], TEINT, 28); B.tour('mat', 0, 0, .055, [(.13, 0), (.07, .022), (0, .028)], '#a8683a', 16); rn = random.Random(1); [B.boule('mat', rn.uniform(-.09, .09), rn.uniform(-.09, .09), .083, .02, nuance('#a8683a', .15), (1, 1, .7), 1) for _ in range(16)]; poisson_(B, 0, -.187, .045, .62, CREME)
def arbre(B):
    corde = lambda x, y, z0, z1: (B.tour('tissu', x, y, z0, [(.055, 0), (.055, z1 - z0)], '#d9b98a', 14), [tore(B, 'tissu', z, .055, .009, '#c4a06c', n=14, k=5, dx=x, dy=y) for z in np.arange(z0 + .02, z1, .032)])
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
