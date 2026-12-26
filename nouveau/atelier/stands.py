"""Les stands posés devant les magasins (moteur/quartiers.js), et ce que demandent les activités : poteaux, barrières, canard, bouchon, fleurs à cueillir. Même principe que meubles.py : chacun dans sa case, un gris pur sur du tissu ou de la peinture prend la couleur choisie.
python cuire.py stands <dossier> 48, puis python ranger.py <dossier> stands <sortie>, vers maisons/stands/ (decor.bin et decor3d.json).
L'origine est au sol, au milieu du stand ; le client arrive par -y. 3 000 triangles au plus par stand (il y en a huit sur la place, à dessiner aussi sur un téléphone) : peu d'arêtes arrondies, des boules à 80 faces."""
from kit import *
from meubles import TEINT, TEINT2, OR
BOIS, CLAIR, CREME, NOIR = '#8a623f', '#b98a58', '#fbf3e4', '#2a2630'; g = random.Random(5)
boule = lambda B, mat, x, y, z, r, c, e=(1, 1, 1): B.boule(mat, x, y, z, r, c, e, 1)
def table(B, w, p=.72, h=.78, planches=7, c=BOIS):
    for s in (-1, 1): [B.box('bois', s * (w / 2 - .06), q, 0, .07, .07, h, c, 0) for q in (-p / 2 + .06, p / 2 - .06)]
    B.box('bois', 0, 0, h, w, p, .05, CLAIR, .012); [B.box('bois', -w / 2 + w * (k + .5) / planches, -p / 2 + .02, .12, w / planches - .012, .025, h - .12, nuance('#a87a4a', .12), 0) for k in range(planches)]
def toile(B, w, p=1.25, z=2.05, n=9, y=-.05, c2=CREME, plis=True):
    """une toile rayée qui descend vers le client, au bord festonné"""
    for s in (-1, 1): [B.box('bois', s * (w / 2 - .04), q, 0, .055, .055, z + (.12 if q > 0 else -.06), BOIS, 0) for q in (-.34, .34)]
    q = (w + .16) / n
    for k in range(n):
        x = -w / 2 - .08 + q * (k + .5); c = c2 if k % 2 else TEINT; B.box('tissu', x, y, z + .02, q, p, .03, c, 0, R=Matrix.Rotation(.2, 3, 'X')); a = y - p / 2 * math.cos(.2); h = z + .02 - p / 2 * math.sin(.2) + .02
        B.prisme('tissu', [(x - q / 2, h), (x - q / 2, h - .09), (x - q / 4, h - .15), (x + q / 4, h - .15), (x + q / 2, h - .09), (x + q / 2, h)], a - .012, a + .006, c)
def panier(B, x, y, z, r=.17, c='#c99a5a'): B.tour('bois', x, y, z, [(r * .8, 0), (r, .1), (r * .96, .12), (r * .85, .05), (0, .04)], c, 12, fonds=False)
def etiquette(B, x, y, z, w=.16): B.box('mat', x, y, z, w, .012, .1, '#23282a', 0); B.box('mat', x, y - .008, z + .05, w * .6, .004, .014, CREME, 0); B.box('mat', x, y - .008, z + .025, w * .4, .004, .012, CREME, 0)
def pain(B):
    """miches, baguettes, petits pains, un gâteau sous cloche : le stand de Tom"""
    w = 2.1; table(B, w); toile(B, w); B.box('bois', 0, .2, .83, w - .1, .3, .17, BOIS, 0); z, h = .83, 1.0
    for k in range(6): x = -.86 + k * .2; boule(B, 'mat', x, .2, h + .06, .095, nuance('#b9762f', .1), (1, 1.2, .75)); B.box('mat', x, .17, h + .125, .1, .014, .012, '#f0d3a0', 0)
    panier(B, .52, .2, h, .17); [B.tube('mat', [(.52 + u * .5, .2 + v, h + .04), (.52 + u, .2 + v * 1.4, h + .42)], [.03, .022], nuance('#cf9145', .1), 5, bouts=True) for u, v in ((-.1, .02), (-.05, .05), (0, 0), (.05, .05), (.1, .02), (.02, -.05))]
    B.box('mat', -.7, -.14, z, .52, .28, .02, CREME, 0); [boule(B, 'mat', -.9 + (k % 4) * .13, -.2 + (k // 4) * .12, z + .055, .058, nuance('#e2b878', .07), (1, 1, .8)) for k in range(8)]
    B.box('mat', -.1, -.14, z, .52, .28, .02, CREME, 0)
    for k in range(6): x, y = -.27 + (k % 3) * .17, -.2 + (k // 3) * .13; B.tube('mat', [(x - .06, y + .02, z + .04), (x - .03, y - .03, z + .055), (x + .03, y - .03, z + .055), (x + .06, y + .02, z + .04)], [.016, .036, .036, .016], nuance('#c9843a', .1), 5)
    B.tour('peinture', .55, -.14, z, [(.07, 0), (.03, .02), (.03, .07), (.17, .085), (.17, .1), (0, .1)], '#f4f1ea', 14); B.tour('mat', .55, -.14, z + .1, [(.13, 0), (.13, .1), (0, .1)], ['#a8653a', '#a8653a', '#fff3e6'], 14); [boule(B, 'peinture', .55 + .085 * math.cos(a), -.14 + .085 * math.sin(a), z + .215, .022, '#c8283a') for a in np.arange(6) * 1.047]
    [etiquette(B, x, -.33, z + .005) for x in (-.7, -.1, .3)]; B.box('peinture', .9, -.16, z, .14, .16, .11, TEINT2, 0); B.obstacle(0, 0, .8)
def fleurs(B):
    """trois gradins de seaux"""
    w = 1.9; [B.box('bois', 0, -.3 + k * .3, .0, w, .3, .14 + k * .24, nuance(BOIS, .06), .01) for k in range(3)]; cs = ('#e0567a', '#f6d860', '#ffffff', '#b48ad0', '#e9743a', '#c8283a', '#f2b8c6')
    for r in range(3):
        n = 5 - r % 2
        for k in range(n):
            x, y, z = -w / 2 + w * (k + .5) / n, -.3 + r * .3, .14 + r * .24; c = cs[(k * 2 + r * 3) % 7]; B.tour('metal' if (k + r) % 2 else 'peinture', x, y, z, [(.08, 0), (.115, .2), (.1, .2)], '#a9b5b7' if (k + r) % 2 else TEINT, 9, fonds=False)
            m = 6; a = np.arange(m) * 2.4; P = np.stack([x + .115 * np.sqrt((np.arange(m) + .5) / m) * np.cos(a) * 1.15, y - .02 + .1 * np.sqrt((np.arange(m) + .5) / m) * np.sin(a), z + .36 + .05 * np.cos(a * 1.7)], 1); [B.tube('feuille', [(x + (p[0] - x) * .3, y, z + .15), tuple(p - [0, 0, .01])], .007, '#4f7d3a', 3) for p in P[::2]]
            B.touffe(x, y, z + .25, .1, ('#4f7d3a', '#6a9a48', '#86b35a'), 9, .085, devant=True); B.corolles(P, np.stack([P[:, 0] - x, P[:, 1] - y - .08, np.full(m, .14)], 1), .062, nuance(c, .05), '#f3c23c' if c != '#f6d860' else '#c9743a', 5)
    etiquette(B, .0, -.47, .1, .3); B.obstacle(0, 0, .75)
def livres(B):
    """la charrette du bouquiniste"""
    w = 1.9; c5 = ('#a63a32', '#2f5f7a', '#d9a441', '#3f6b4a', '#e8dcc0', '#6a3f5e', '#c9743a')
    B.box('peinture', 0, 0, .55, w, .78, .08, TEINT2, .012); [B.box('peinture', 0, s * .38, .6, w, .03, .24, TEINT, 0) for s in (-1, 1)]; [B.box('peinture', s * (w / 2 + .018), 0, .6, .03, .82, .25, TEINT, 0) for s in (-1, 1)]
    for x in (-.62, .62):
        B.pousse(Matrix.Translation((x, -.44, .32)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tore('bois', 0, 0, 0, .28, .028, BOIS, 18, 5); [B.box('bois', 0, 0, -.012, .54, .03, .024, CLAIR, 0, R=Matrix.Rotation(a, 3, 'Z')) for a in (0, 1.047, 2.094)]; B.tour('metal', 0, 0, -.02, [(.05, 0), (.05, .05), (0, .05)], OR, 8); B.tire()
        B.box('bois', x, .3, 0, .06, .06, .56, BOIS, 0)
    for y, z in ((-.2, .63), (.16, .74)):
        x = -w / 2 + .07
        if z > .7: B.box('bois', 0, y, .62, w - .08, .32, .12, BOIS, 0)
        while x < w / 2 - .1: e = g.uniform(.035, .06); h = g.uniform(.24, .33); c = nuance(g.choice(c5), .1); B.box('mat', x + e / 2, y, z, e - .004, .22, h, c, 0); B.box('mat', x + e / 2, y - .112, z + h * .7, e - .012, .004, .02, '#f3d9a0', 0); x += e + (.05 if g.random() < .06 else 0)
    for s in (-1, 1): B.box('bois', s * (w / 2 - .03), .34, .8, .05, .05, 1.2, BOIS, 0)
    B.box('bois', 0, .33, 1.62, w - .06, .2, .03, CLAIR, 0); [B.box('mat', -.72 + k * .36, .3, 1.65, .22, .05, .3, c5[k], 0, R=Matrix.Rotation(-.12, 3, 'X')) for k in range(5)]; [B.box('mat', -.72 + k * .36, .262, 1.79, .14, .01, .06, CREME, 0) for k in range(5)]
    B.box('tissu', 0, .1, 2.02, w + .1, .8, .03, TEINT, 0, R=Matrix.Rotation(.25, 3, 'X')); B.obstacle(0, 0, .75)
def cadeaux(B):
    """cartes postales, peluches, tasses, cornemuse en tartan"""
    w = 1.7; table(B, w, planches=6); z = .83; B.box('tissu', 0, 0, z, w + .02, .74, .012, TEINT, 0); [B.box('tissu', 0, y, z + .001, w + .03, .03, .013, TEINT2, 0) for y in (-.2, .1)]; [B.box('tissu', x, 0, z + .002, .03, .75, .013, '#e9d9a0', 0) for x in (-.6, -.2, .2, .6)]; z += .015
    for x, c in ((-.6, '#f4efe6'), (-.3, '#f4efe6')): B.boule('tissu', x, .12, z + .12, .13, c, (1.25, .85, .85), 2); boule(B, 'mat', x - .15, .06, z + .17, .06, NOIR, (1, .9, 1.1)); [B.tube('mat', [(x + u, .1 + v, z), (x + u, .1 + v, z + .05)], .018, NOIR, 5) for u in (-.07, .08) for v in (-.05, .05)]
    for k in range(4): x = -.7 + k * .17; B.tour('peinture', x, -.22, z, [(.04, 0), (.045, .1), (.035, .1), (.035, .02)], ('#c4372b', '#3d68a6', CREME, '#3f7a4a')[k], 10, fonds=False); B.tube('peinture', [(x + .04, -.22, z + .08), (x + .075, -.22, z + .06), (x + .042, -.22, z + .025)], .008, CREME, 4)
    for k, c in enumerate(('#c4372b', '#3f7a4a', '#33508c')): x = .12 + k * .13; B.box('tissu', x, .18, z, .11, .3, .09, c, .02); [B.box('tissu', x, .18 + v, z + .002, .113, .025, .09, '#f3d06a', 0) for v in (-.07, .07)]
    [cadeau(B, .15 + k * .22, -.2, z, .15, .13, *(('#c8372f', '#fbf6ea'), ('#3f7a9a', '#f3d06a'))[k]) for k in range(2)]
    B.tour('metal', .66, .0, z, [(.13, 0), (.13, .015), (.015, .03), (.015, .78)], '#3a3d3f', 8)   # le tourniquet
    for r in range(3):
        for a in range(4): B.pousse(Matrix.Translation((.66, 0, z + .12 + r * .22)) @ Matrix.Rotation(a * math.pi / 2 + .5, 4, 'Z')); B.box('mat', 0, -.12, 0, .2, .008, .15, CREME, 0); B.box('mat', 0, -.126, .06, .17, .006, .075, ('#6fa8c9', '#8fae45', '#e9a86a')[(r + a) % 3], 0); B.box('mat', 0, -.127, .02, .17, .007, .04, ('#4a7638', '#c4372b', '#5a6a8a')[(r * 2 + a) % 3], 0); B.tire()
    B.obstacle(0, 0, .7)
def the(B):
    """la charrette à thé : théières, scones, parasol rond"""
    w = 1.5; B.box('peinture', 0, 0, .3, w, .7, .52, TEINT, .02); [B.box('peinture', -.5 + k * .5, -.356, .37, .42, .02, .38, TEINT2, 0) for k in range(3)]; B.box('bois', 0, 0, .82, w + .12, .8, .045, CLAIR, .012); z = .865
    for x in (-.45, .45): B.pousse(Matrix.Translation((x, -.37, .24)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tore('bois', 0, 0, 0, .21, .026, BOIS, 16, 5); [B.box('bois', 0, 0, -.01, .4, .026, .02, CLAIR, 0, R=Matrix.Rotation(a, 3, 'Z')) for a in (0, 1.57)]; B.tire()
    for x, c in ((-.5, '#e9c46a'), (-.18, '#d98a9a')): B.tour('peinture', x, .12, z, [(.05, 0), (.1, .06), (.09, .13), (.04, .16), (.015, .19), (0, .2)], c, 12, fonds=False); B.tube('peinture', [(x + .08, .12, z + .07), (x + .14, .12, z + .1), (x + .17, .12, z + .16)], [.022, .016, .012], c, 5); B.tube('peinture', [(x - .08, .12, z + .13), (x - .14, .12, z + .12), (x - .13, .12, z + .06), (x - .09, .12, z + .04)], .01, c, 5)
    for k in range(6): x, y = -.58 + (k % 3) * .17, -.2 - .02 * (k // 3) + .13 * (k // 3); B.tour('peinture', x, y, z, [(.065, .008), (.02, .0), (.028, .012), (.045, .07), (.038, .07)], '#fdfaf2', 9, fonds=False); B.tour('mat', x, y, z + .055, [(.038, 0), (0, .001)], '#9a5a28', 8, fonds=False)
    for r, (q, n) in enumerate(((.17, 7), (.12, 5), (.07, 3))): B.tour('peinture', .42, .02, z + .03 + r * .19, [(q + .03, .01), (q, 0), (0, 0)], '#fdfaf2', 14, fonds=False); [boule(B, 'mat', .42 + q * .72 * math.cos(a), .02 + q * .72 * math.sin(a), z + .065 + r * .19, .042, (nuance('#e2b878', .06), '#f3a9bc', '#8a5234')[r], (1, 1, .8)) for a in np.arange(n) * 2 * math.pi / n]
    B.tube('metal', [(.42, .02, z), (.42, .02, z + .52)], .009, OR, 5); B.tour('bois', 0, .28, .8, [(.02, 0), (.02, 1.32)], BOIS, 7)
    n = 10; [B.add('tissu', [(0, .28, 2.24), (.95 * math.cos(a), .28 + .95 * math.sin(a), 1.92), (.95 * math.cos(b), .28 + .95 * math.sin(b), 1.92), (.95 * math.cos(b), .28 + .95 * math.sin(b), 1.82), (.95 * math.cos(a), .28 + .95 * math.sin(a), 1.82)], [[0, 1, 2], [1, 4, 3, 2]], TEINT if k % 2 else CREME) for k in range(n) for a, b in [(k * 2 * math.pi / n, (k + 1) * 2 * math.pi / n)]]; B.boule('metal', 0, .28, 2.26, .03, OR, n=1); B.obstacle(0, 0, .7)
def tissus(B):
    """le portant du tailleur : écharpes, vestes, rouleaux de tartan"""
    for s in (-1, 1): B.box('bois', s * .8, .1, 0, .07, .5, .05, BOIS, .01); B.box('bois', s * .8, .1, 0, .05, .05, 1.62, BOIS, 0)
    B.tube('metal', [(-.82, .1, 1.6), (.82, .1, 1.6)], .018, '#3a3d3f', 6)
    for k, c in enumerate(('#33508c', '#8a2f3a', '#3f5a4a', '#c9903a')):
        x = -.6 + k * .28; B.tube('metal', [(x - .0, .1, 1.62), (x, .1, 1.54)], .006, OR, 4); B.pousse(Matrix.Translation((x, .1, .82)) @ Matrix.Rotation(.5, 4, 'Z')); B.prisme('tissu', [(-.19, 0), (.19, 0), (.2, .55), (.13, .7), (-.13, .7), (-.2, .55)], -.06, .06, c); B.box('tissu', 0, -.066, .3, .1, .006, .4, CREME, 0); [B.box('tissu', s * .21, 0, .1, .07, .1, .5, melange(c, '#000000', .12), .02) for s in (-1, 1)]; [B.box('mat', .03, -.072, .08 + j * .1, .02, .008, .02, OR, 0) for j in range(3)]; B.tire()
    for k, (c, d) in enumerate((('#b5322c', '#2f5a3a'), ('#2f5a7a', '#e3c25a'), ('#3f6b4a', '#c4372b'))): x = .52 + k * .13; B.box('tissu', x, .1, .75, .11, .035, .84, c, 0); [B.box('tissu', x, .1, .8 + j * .16, .112, .037, .035, d, 0) for j in range(5)]; B.box('tissu', x + .02, .1, .74, .018, .038, .85, CREME, 0)
    B.box('bois', 0, -.18, 0, 1.3, .42, .3, CLAIR, .012)
    for k in range(6): x = -.5 + k * .2; c, d = (('#b5322c', '#2f5a3a'), ('#2f5a7a', '#e3c25a'), ('#e9e0cc', '#6a4a78'))[k % 3]; B.tube('tissu', [(x, -.38, .38), (x, .02, .38)], .085, c, 9, bouts=True); [B.tube('tissu', [(x, y, .38), (x, y + .04, .38)], .087, d, 9) for y in (-.3, -.12)]
    B.obstacle(0, 0, .7)
def legumes(B):
    """des cageots en pente devant l'épicerie"""
    w = 1.8; [B.box('bois', 0, .25 - k * .34, 0, w, .3, .62 - k * .3, BOIS, 0) for k in range(2)]
    for r in range(2):
        for k in range(4):
            x, y, z = -w / 2 + w * (k + .5) / 4, .25 - r * .34, .64 - r * .3; c, q = (('#d8402f', .055), ('#e8701c', .05), ('#8fc04a', .055), ('#f2d13f', .045), ('#7a3f8a', .05), ('#c9a06a', .055), ('#e84a30', .05), ('#5f8f2c', .06))[r * 4 + k]; B.box('bois', x, y, z, .43, .3, .02, CLAIR, 0); [B.box('bois', x, y + s * .15, z, .43, .015, .11, nuance('#cda570', .08), 0) for s in (-1, 1)]; [B.box('bois', x + s * .206, y, z + .021, .015, .28, .085, nuance('#c0955f', .08), 0) for s in (-1, 1)]
            [boule(B, 'peinture', x - .15 + (i % 4) * .1, y - .08 + (i // 4) * .15, z + .075 + .02 * (i % 2), q, nuance(c, .1)) for i in range(8)]; etiquette(B, x, y - .17, z + .02, .14)
    B.obstacle(0, 0, .7)
def tourtes(B):
    """la voiturette de l'auberge : tourtes chaudes et marmite de soupe"""
    w = 1.6; B.box('peinture', 0, .05, .16, w, .68, .64, TEINT2, .02); B.box('peinture', 0, -.3, .3, w - .3, .02, .36, TEINT, 0); B.texte('mat', 'PIES', 'OldStandard-Bold.ttf', 0, -.32, .48, .22, '#f3d9a0', 1., .012, 1); [B.box('bois', s * .65, y, 0, .08, .08, .18, BOIS, 0) for s in (-1, 1) for y in (-.2, .3)]; B.box('bois', 0, .02, .8, w + .1, .82, .045, CLAIR, .012); z = .845
    for k in range(6): x, y = -.6 + (k % 3) * .27, -.2 + (k // 3) * .27; B.tour('mat', x, y, z, [(.09, 0), (.115, .06), (.12, .07), (.07, .1), (0, .105)], ['#9aa3a8', '#9aa3a8', '#c9843a', '#dba155', '#c9843a'], 11, fonds=False); B.box('mat', x, y, z + .098, .07, .014, .012, '#8a5226', 0); B.box('mat', x, y, z + .098, .014, .07, .012, '#8a5226', 0)
    B.tour('metal', .42, .08, z, [(.18, 0), (.2, .03), (.2, .26), (.21, .27), (.18, .27), (.18, .2)], '#4a5054', 14, fonds=False); B.tour('mat', .42, .08, z + .2, [(.18, 0), (0, .004)], '#d9812f', 12, fonds=False); B.tube('bois', [(.42, .06, z + .2), (.56, -.0, z + .44)], .013, CLAIR, 5)
    [B.tour('peinture', .7, -.25, z + j * .035, [(.03, 0), (.07, .05), (.06, .05)], CREME, 9, fonds=False) for j in range(3)]; toile(B, w, 1.1, 1.98, 7); B.obstacle(0, 0, .7)
# ---------- pour s'orienter ----------
def poteau(B, nom, sens):
    """un panneau de bois qui montre le chemin : sens -1 vers la gauche, 1 vers la droite"""
    B.tour('metal', 0, 0, 0, [(.12, 0), (.12, .04), (.05, .1), (.045, 2.2), (.07, 2.22), (0, 2.34)], '#1f3a35', 9); B.pousse(Matrix.Translation((sens * .28, -.07, 1.72))); L = .72; B.prisme('peinture', [(-sens * L, -.17), (sens * L, -.17), (sens * (L + .22), 0), (sens * L, .17), (-sens * L, .17)], -.03, .03, '#28473f'); B.prisme('peinture', [(-sens * (L - .04), -.14), (sens * (L - .02), -.14), (sens * (L + .17), 0), (sens * (L - .02), .14), (-sens * (L - .04), .14)], -.036, -.03, '#f3ecd8'); B.texte('peinture', nom, 'AbrilFatface-Regular.ttf', sens * .03, -.036, 0, .17, '#1f3a35', 1.3, .008, 1); B.tire()
def barriere(B):
    """des travaux : le passage n'est pas encore ouvert"""
    for s in (-1, 1): [B.box('bois', s * .8, q, 0, .06, .06, 1.0, CLAIR, 0, R=Matrix.Rotation(q * 1.1, 3, 'X')) for q in (-.16, .16)]
    for z in (.42, .74):
        for k in range(8): B.box('peinture', -.875 + k * .25, -.05 - .06 * (.9 - z), z, .25, .035, .18, ('#d9402f', '#fbf6ea')[k % 2], 0)
    [(B.tour('peinture', s * .8, 0, .98, [(.07, 0), (.075, .05), (.06, .13), (0, .15)], '#f2a02c', 9)) for s in (-1, 1)]
# ---------- à la rivière et au parc ----------
def canard(B, cane=False):
    """l'origine est au ras de l'eau, il regarde vers -y"""
    c, t = ('#a07a52', '#8a6642') if cane else ('#b9b4ac', '#1f6b4a'); B.boule('peinture', 0, .03, .03, .15, c, (.82, 1.35, .62), 2); [B.boule('peinture', s * .1, .07, .06, .11, melange(c, '#000000', .18), (.35, 1.3, .6), 1) for s in (-1, 1)]; B.tube('peinture', [(0, -.12, .06), (0, -.17, .16), (0, -.17, .21)], [.07, .05, .05], c if cane else '#7a4a34', 7); B.boule('peinture', 0, -.18, .25, .07, t, (.9, 1.05, .95), 2)
    if not cane: B.tore('peinture', 0, -.17, .185, .05, .012, '#ffffff', 10, 4)
    B.boule('peinture', 0, -.275, .235, .04, '#f0b23a', (.85, 1.3, .35), 1); [B.boule('mat', s * .052, -.21, .27, .012, NOIR, n=1) for s in (-1, 1)]; B.prisme('peinture', [(-.05, .06), (.05, .06), (0, .14)], .2, .26, melange(c, '#000000', .2))
def bouchon(B): B.boule('peinture', 0, 0, .015, .06, '#fbf6ea', n=2); B.tour('peinture', 0, 0, .02, [(.068, 0), (.056, .04), (0, .066)], '#d9402f', 12); B.tour('peinture', 0, 0, .06, [(.01, 0), (.008, .1)], '#d9402f', 6)
def canne(B):
    """la canne à pêche d'Angus, plantée au bout du ponton ; elle penche vers +y"""
    B.tube('bois', [(0, -.25, .55), (0, .25, 1.1)], .022, '#6a4a30', 7, bouts=True); B.tube('bois', [(0, .25, 1.1), (0, 1.1, 1.95), (0, 1.7, 2.35)], [.014, .01, .005], '#c9a06a', 6); B.tour('metal', .05, -.02, .78, [(.045, 0), (.045, .04)], '#3a3d3f', 9); [B.tube('bois', [(s * .16, -.1, 0), (0, .02, .82)], .018, BOIS, 5) for s in (-1, 1)]
def tulipe(B):
    for dx, dy, h, a in ((0, 0, .34, 0), (.09, .04, .27, .3), (-.08, .05, .25, -.3)):
        B.tube('feuille', [(dx * .3, dy * .3, 0), (dx, dy, h)], .009, '#5f8f44', 5); B.tour('peinture', dx, dy, h - .01, [(.012, 0), (.045, .03), (.05, .07), (.03, .11), (.02, .085)], TEINT, 6, fonds=False)
    for a in (.4, 2.2, 3.9, 5.4): B.feuille((0, 0, 0), (math.cos(a), math.sin(a), 1.4), .24, ((0, .03), (.35, .09), (.75, .06), (1, 0)), '#5f8f44')
def marguerite(B):
    P = [(0, 0, .24), (.09, .03, .19), (-.08, .05, .17), (.02, -.08, .15), (-.05, -.07, .2)]; [B.tube('feuille', [(x * .3, y * .3, 0), (x, y, z)], .007, '#5f8f44', 4) for x, y, z in P]; B.touffe(0, 0, .05, .08, ('#5f8f44', '#7aa85a'), 20, .06); B.corolles(np.array(P), np.array([(x, y - .1, .3) for x, y, z in P]), .06, lin('#ffffff'), '#f3c23c', 8, .1)
def seau(B): B.tour('metal', 0, 0, 0, [(.13, 0), (.17, .28), (.175, .3), (.16, .3), (.15, .12), (0, .12)], '#a9b5b7', 14, fonds=False); B.tube('metal', [(-.18, 0, .27), (-.15, -.13, .2), (0, -.205, .16), (.15, -.13, .2), (.18, 0, .27)], .008, '#6b7075', 4, doux=2)
PIECES = dict(pain=pain, fleurs=fleurs, livres=livres, cadeaux=cadeaux, the=the, tissus=tissus, legumes=legumes, tourtes=tourtes, poteau_riviere=lambda B: poteau(B, 'Dean Village', -1), poteau_parc=lambda B: poteau(B, 'The Meadows', 1), poteau_place=lambda B: poteau(B, 'Old Town', 1), poteau_place2=lambda B: poteau(B, 'Old Town', -1), barriere=barriere, canard=canard, cane=lambda B: canard(B, True), bouchon=bouchon, canne=canne, tulipe=tulipe, marguerite=marguerite, seau=seau)
CASES = [[n, (i % 5 - 2) * 4., (i // 5 - 1.5) * 4.] for i, n in enumerate(PIECES)]
def construire(B):
    B.fumees = []
    for n, x, y in CASES:
        B.pousse(Matrix.Translation((x, y, 0))); PIECES[n](B); B.tire()
        if n not in ('canard', 'cane', 'bouchon'): B.dalle('terre', [(x - 1.6, y - 1.6), (x + 1.6, y - 1.6), (x + 1.6, y + 1.6), (x - 1.6, y + 1.6)], -.2, -.002, '#9a8468')
from meubles import INFOS as _I
INFOS = {**_I, 'cle': 'stands'}; OBJETS = True
