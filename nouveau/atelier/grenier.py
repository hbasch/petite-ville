"""Le grenier de Tom, à Édimbourg : une maison de poupée ouverte devant, sous les toits, avec sa terrasse et ses quatre bacs de potager.
Repère : le plancher est à z = 0 ; la rue est en dessous."""
from kit import *; import edimbourg
XG, XF, XD, XT, PROF = -6., -2.6, 1.6, 7.8, 5.          # mur gauche, faîte, mur droit, bout de la terrasse, profondeur
ZG, ZF, ZD = 1.35, 4.35, 2.6
BACS = [(3.35, 3.75), (5.75, 3.75), (3.35, 1.75), (5.75, 1.75)]   # centre des bacs, 1,7 m x 0,8 m
BOIS, CLAIR, PLATRE, GRES, ARD = '#8d5f3c', '#c08a58', '#f3e6cd', '#c7ae88', '#566270'
def toit(x): return ZG + (ZF - ZG) * (x - XG) / (XF - XG) if x < XF else ZF + (ZD - ZF) * (x - XF) / (XD - XF)
def fond(B, trous):
    """le mur du fond suit le toit ; percé de vraies fenêtres"""
    xs = sorted({XG, XF, XD, *[t[0] for t in trous], *[t[1] for t in trous]})
    for a, b in zip(xs, xs[1:]):
        z = 0.
        for c, d in sorted((t[2], t[3]) for t in trous if t[0] <= a + .01 and t[1] >= b - .01): B.prisme('crepi', [(a, z), (b, z), (b, c), (a, c)], PROF, PROF + .3, PLATRE); z = d
        n = max(1, round((b - a) / .8))
        for k in range(n): u, v = a + (b - a) * k / n, a + (b - a) * (k + 1) / n; B.prisme('crepi', [(u, z), (v, z), (v, toit(v)), (u, toit(u))], PROF, PROF + .3, PLATRE)
def croisee(B, x, z, w, h, c='#fbf7ee', appui=None):
    for s in (-1, 1): B.box('peinture', x + s * (w / 2 - .04), PROF + .1, z, .08, .16, h, c, .01)
    for q in (0, h - .08): B.box('peinture', x, PROF + .1, z + q, w, .16, .08, c, .01)
    B.box('peinture', x, PROF + .12, z, .045, .06, h, c, .006); B.box('peinture', x, PROF + .12, z + h * .55, w, .06, .045, c, .006); B.box('bois', x, PROF - .06, z - .07, w + .3, .3, .07, appui or CLAIR, .015)
def pente(B, x0, z0, x1, z1, trous):
    """un pan du toit, avec ses fenêtres : lambris dessous, ardoises dessus"""
    L = math.hypot(x1 - x0, z1 - z0); a = math.atan2(z1 - z0, x1 - x0); B.pousse(Matrix.Translation((x0, 0, z0)) @ Matrix.Rotation(-a, 4, 'Y')); y = -.25
    while y < PROF + .3:
        for s, e in libres(0, L, y, y + .3, [(u0, u1, v0, v1) for u0, u1, v0, v1 in trous]): B.box('bois', (s + e) / 2, y + .15, .06, e - s, .3, .03, nuance('#e2c49a', .07), .006)
        y += .3
    y = -.35; r = 0
    while r * .3 < L:
        y = -.4 - (r % 2) * .15
        while y < PROF + .45:
            if not any(u0 - .1 < r * .3 + .15 < u1 + .1 and v0 - .1 < y + .15 < v1 + .1 for u0, u1, v0, v1 in trous): B.box('ardoise', r * .3 + .15, y + .15, .16, .36, .285, .03, nuance(ARD, .14), .006, R=Matrix.Rotation(-.09 if x1 > x0 and z1 > z0 else .09, 3, 'Y'))
            y += .3
        r += 1
    for u0, u1, v0, v1 in trous:
        for v, q in ((v0, -1), (v1, 1)): B.box('zinc', (u0 + u1) / 2, v + q * .07, .05, u1 - u0 + .4, .2, .24, '#6d7b84', .015); B.box('peinture', (u0 + u1) / 2, v, .0, u1 - u0, .07, .26, '#fbf7ee', .01)
        for u, q in ((u0, -1), (u1, 1)): B.box('zinc', u + q * .07, (v0 + v1) / 2, .05, .2, v1 - v0 + .4, .24, '#6d7b84', .015); B.box('peinture', u, (v0 + v1) / 2, .0, .07, v1 - v0, .26, '#fbf7ee', .01)
        B.box('peinture', (u0 + u1) / 2, (v0 + v1) / 2, .14, u1 - u0, .045, .05, '#fbf7ee', .006)
    B.tire()
def poutre(B, p, q, e=.17, c=BOIS, y=0):
    (x0, z0), (x1, z1) = p, q; L = math.hypot(x1 - x0, z1 - z0); B.box('bois', (x0 + x1) / 2, y, (z0 + z1) / 2 - e / 2, L, e, e, nuance(c, .07), .02, R=Matrix.Rotation(-math.atan2(z1 - z0, x1 - x0), 3, 'Y'))
def poele(B, x, y):
    B.box('pierre', x, y, 0, 1.15, 1., .07, '#8b8078', .02)
    for sx in (-1, 1):
        for sy in (-1, 1): B.box('metal', x + sx * .3, y + sy * .22, .07, .07, .07, .16, '#2c2d31', .01)
    B.box('metal', x, y, .22, .78, .6, .72, '#33353a', .05, 2); B.box('metal', x, y, .94, .88, .7, .06, '#3e4046', .02); B.box('metal', x, y - .31, .36, .54, .03, .42, '#26272b', .02); B.box('interieur', x, y - .328, .42, .4, .012, .28, '#ff7420', 0)
    for k in (-1, 0, 1): B.box('metal', x + k * .1, y - .335, .42, .02, .02, .28, '#26272b', 0)
    B.tube('metal', [(x + .2, y - .34, .62), (x + .2, y - .4, .62), (x + .2, y - .4, .5)], .014, '#c9973f', 6); B.tour('metal', x, y + .12, 1., [(.1, 0), (.1, toit(x) - .85)], '#2c2d31', 14); B.tour('metal', x, y + .12, 1.5, [(.12, 0), (.12, .06)], '#c9973f', 14)
    B.tour('peinture', x - .2, y, 1., [(.12, 0), (.15, .05), (.13, .16), (.05, .2), (.05, .22), (.015, .25)], '#3f8f86', 16); B.tube('peinture', [(x - .08, y - .02, 1.08), (x + .02, y - .04, 1.12), (x + .05, y - .05, 1.18)], .02, '#3f8f86', 6); B.tube('metal', [(x - .32, y, 1.14), (x - .2, y, 1.34), (x - .08, y, 1.14)], .012, '#2c2d31', 6)
    B.lampe(x, y - .75, .55, 26, '#ff8a3a', .18); B.obstacle(x, y, .5)
def terre(B, x, y, w, d, h):
    """la terre retournée d'un bac, et ses obstacles"""
    n, m = 34, 17; g = np.random.default_rng(int(abs(x) * 100 + y * 10)); X, Y = np.meshgrid(np.linspace(-w / 2 + .03, w / 2 - .03, n), np.linspace(-d / 2 + .03, d / 2 - .03, m)); Z = h - .06 + .025 * np.cos(Y / d * 4 * math.pi) + g.uniform(-.012, .012, X.shape); V = np.stack([X + x, Y + y, Z], -1).reshape(-1, 3); F = np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)])
    B.add('mat', V, F, np.array([lin('#6b4630')] * len(V)) * g.uniform(.75, 1.15, (len(V), 1)))
    for u in (-.55, 0, .55): B.obstacle(x + u, y, .42)
def bac(B, x, y):
    w, d, h = 1.7, .82, .42
    for k in range(2):
        for s in (-1, 1): B.box('bois', x, y + s * d / 2, k * h / 2, w, .06, h / 2 - .012, nuance(CLAIR, .09), .012); B.box('bois', x + s * w / 2, y, k * h / 2, .06, d, h / 2 - .012, nuance(CLAIR, .09), .012)
    for sx in (-1, 1):
        for sy in (-1, 1): B.box('bois', x + sx * w / 2, y + sy * d / 2, 0, .1, .1, h + .05, BOIS, .012)
    terre(B, x, y, w, d, h)
def terrasse(B):
    y = -.1
    while y < PROF + .3: # caillebotis
        B.box('bois', (XD + .25 + XT) / 2, y, -.07, XT - XD - .25, .2, .07, nuance('#b58a5e', .1), .01); y += .212
    for a, b, c, d in ((XT, XT + .3, -.2, PROF + .5), (XD + .25, XT, PROF + .15, PROF + .45)):
        for k in range(3):
            L, l = (d - c, b - a) if b - a < 1 else (b - a, d - c); u = 0; n = 0
            while u < L - .02: e = min(rnd.uniform(.4, .7), L - u); e = L - u if L - u - e < .15 else e; m = u + e / 2; B.box('pierre', (a + b) / 2 if b - a < 1 else a + m, c + m if b - a < 1 else (c + d) / 2, k * .24, l if b - a < 1 else e - .012, e - .012 if b - a < 1 else l, .23, nuance(GRES, .12), .02); u += e
        B.box('pierre', (a + b) / 2, (c + d) / 2, .72, b - a + .1, d - c + .1, .09, melange(GRES, '#fff6e4', .4), .025)
    for x in np.arange(XD + .7, XT, .62): B.feuilles(x, PROF + .35, .98, .24, ('#5c8c45', '#7bab57', '#4a7638'), 130, .07, fleurs=(rnd.choice(('#b48ad0', '#ffffff', '#f6d860')),), nf=40)
    for x, y in BACS: bac(B, x, y)
    # tonneau d'eau, arrosoir, établi de rempotage
    x, y = 7.25, .55; B.tour('bois', x, y, 0, [(.27, 0), (.33, .4), (.28, .8)], '#7d5434', 18); [B.tour('metal', x, y, q, [(.325 - abs(q - .4) * .1, 0), (.325 - abs(q - .4) * .1, .05)], '#3a3d3f', 18) for q in (.15, .6)]; B.tour('vitre', x, y, .76, [(.26, 0), (.25, .01)], '#6fa3b8', 18); B.obstacle(x, y, .4); B.repere('eau', x, y - .6)
    x, y = 6.75, .35; B.tour('zinc', x, y, 0, [(.13, 0), (.13, .24), (.1, .26)], '#8fb0b5', 16); B.tube('zinc', [(x + .1, y, .06), (x + .28, y, .28)], .025, '#8fb0b5', 8); B.boule('zinc', x + .3, y, .31, .05, '#8fb0b5'); B.tube('zinc', [(x - .12, y, .08), (x - .24, y, .2), (x - .1, y, .33), (x + .06, y, .27)], .013, '#8fb0b5', 6)
    x, y = 2.35, 4.75; [B.box('bois', x + s * .42, y, 0, .07, .4, .78, BOIS, .01) for s in (-1, 1)]; B.box('bois', x, y, .78, 1., .5, .06, CLAIR, .012); B.box('bois', x, y, .3, .9, .4, .04, CLAIR, .01); B.obstacle(x - .2, y, .35); B.obstacle(x + .25, y, .35)
    for k, c in enumerate(('#b8623c', '#c26f45', '#b8623c')): B.tour('mat', x - .3 + k * .27, y, .84, [(.07, 0), (.1, .15), (.115, .15), (.115, .19), (.09, .19)], c, 14)
    B.feuilles(x - .3, y, 1.12, .13, ('#6a9a48', '#86b35c'), 70, .05); B.feuilles(x + .24, y, 1.13, .13, ('#7d9a6a', '#9ab884'), 70, .04)
    # guirlande de lampes
    B.tube('metal', [(XT + .15, .1, .8), (XT + .15, .1, 2.9)], .03, '#1f3a35', 8); B.tube('metal', [(XT + .15, PROF + .3, .8), (XT + .15, PROF + .3, 2.9)], .03, '#1f3a35', 8)
    for (p, q) in (((XD + .3, .1, 2.65), (XT + .15, .1, 2.85)), ((XD + .3, PROF, 2.65), (XT + .15, PROF + .3, 2.85)), ((XT + .15, .1, 2.85), (XT + .15, PROF + .3, 2.85))):
        P = [tuple(p[i] + (q[i] - p[i]) * t - (.45 * 4 * t * (1 - t) if i == 2 else 0) for i in range(3)) for t in np.linspace(0, 1, 25)]; B.tube('metal', P, .008, '#26302c', 4)
        for k in range(2, 24, 3): B.tour('metal', *P[k][:2], P[k][2] - .06, [(.018, 0), (.018, .06)], '#26302c', 6); B.boule('lueur', P[k][0], P[k][1], P[k][2] - .1, .048, '#ffc36b', n=1)
        for t in (6, 18): B.lampe(*P[t][:2], P[t][2] - .25, 15, '#ffb765', .3)
def trappe(B, x, y, bois=CLAIR, cadre=BOIS, fer='#1f3a35'):
    B.box('mat', x, y, -.049, 1.0, 1.2, .055, '#1d1712', 0)
    for k in range(4): B.box('bois', x, y - .5 + k * .27, .008 - k * .001, .9, .2, .012, melange(bois, '#1d1712', .25 * k), .003)
    for s in (-1, 1): B.box('bois', x + s * .52, y, 0, .07, 1.3, .07, cadre, .012)
    B.box('bois', x, y + .63, 0, 1.1, .07, .07, cadre, .012); B.tube('metal', [(x - .52, y - .6, .05), (x - .52, y - .6, .85), (x - .52, y + .6, .85), (x - .52, y + .6, .05)], .022, fer, 8); B.obstacle(x, y + .1, .5); B.repere('sortie', x, y - .95)
def construire(B):
    B.fumees = []; ouest = [(-5.05, -3.75, .95, 2.25)]
    # plancher
    B.box('mat', (XG + XD) / 2, PROF / 2 - .1, -.12, XD - XG, PROF + .2, .08, '#5a3a24', 0)
    y = -.22
    while y < PROF:
        x = XG - rnd.uniform(0, 1.2)
        while x < XD + .2: e = rnd.uniform(1.3, 2.4); a, b = max(x, XG), min(x + e, XD + .25); (b - a > .05) and B.box('bois', (a + b) / 2, y + .115, -.05, b - a - .008, .222, .05, nuance('#c99a68', .1), .006); x += e
        y += .23
    B.box('bois', (XG + XD) / 2, -.28, -.3, XD - XG + .55, .16, .3, BOIS, .03); B.box('bois', (XD + XT) / 2 + .2, -.28, -.3, XT - XD + .25, .16, .3, nuance(BOIS, .05), .03)
    # la façade de la boulangerie, sous le plancher
    w = XT - XG + .55; B.pousse(Matrix.Translation(((XG + XT) / 2, -.2, -3.4))); mur(B, w, 0, 3.05, [], 'pierre', GRES); B.box('peinture', -1.9, -.1, 2.35, 5.6, .16, .62, '#b5322c', .03); B.texte('metal', "Tom's Bakery", 'Lobster-Regular.ttf', -1.9, -.19, 2.67, .36, '#f3d9a0', 4.6); B.tire()
    for s in (0, 1): x = (4.2, 6.3)[s]; B.box('vitre_allumee' if s else 'vitre', x, -.25, -1.9, .8, .06, 1.3, '#ffcf7d' if s else '#2d3a44', 0); B.box('peinture', x, -.29, -1.9, .06, .05, 1.3, '#f6f2ea', .01); B.box('pierre', x, -.28, -.62, 1.2, .16, .2, melange(GRES, '#fff6e4', .5), .02)
    # murs : fond, côté gauche, côté droit avec la porte de la terrasse
    fond(B, ouest + [(-1.0, .3, .95, 2.25)]); [croisee(B, (a + b) / 2, c, b - a, d - c) for a, b, c, d in ouest + [(-1.0, .3, .95, 2.25)]]
    B.box('bois', (XG + XD) / 2, PROF - .02, 0, XD - XG, .05, .14, CLAIR, .012); B.box('crepi', XG - .14, PROF / 2, 0, .28, PROF + .5, ZG + .12, PLATRE, 0); B.box('bois', XG + .02, PROF / 2, 0, .05, PROF, .14, CLAIR, .012)
    for a, b, z0, z1 in ((-.25, 1.45, 0, ZD), (2.75, PROF + .3, 0, ZD), (1.45, 2.75, 2.15, ZD)): B.box('crepi', XD + .125, (a + b) / 2, z0, .25, b - a, z1 - z0, PLATRE, 0); B.box('pierre', XD + .27, (a + b) / 2, z0, .05, b - a, z1 - z0, GRES, 0)
    for y in (1.45, 2.75): B.box('peinture', XD + .13, y, 0, .34, .09, 2.15, '#3f7a5a', .012)
    B.box('peinture', XD + .13, 2.1, 2.12, .34, 1.39, .09, '#3f7a5a', .012); B.box('bois', XD + .13, 2.1, -.01, .34, 1.2, .04, BOIS, .01)
    B.pousse(Matrix.Translation((XD + .3, 2.72, 0)) @ Matrix.Rotation(1.25, 4, 'Z')); [B.box('peinture', q, 0, 0, .09, .05, 2.08, '#3f7a5a', .01) for q in (.05, 1.15)]; [B.box('peinture', .6, 0, q, 1.02, .05, h, '#3f7a5a', .01) for q, h in ((0, .7), (1.3, .07), (1.98, .1))]; B.box('vitre', .6, 0, .7, 1.02, .015, 1.3, '#8fb3c4', 0); B.tire()
    # toit, charpente
    pente(B, XG - .35, ZG - .3, XF, ZF, [(2.2, 3.3, 1.1, 2.3)]); pente(B, XF, ZF, XD + .5, ZD - .17, [(1.5, 2.7, .7, 1.9), (1.5, 2.7, 3.1, 4.3)]); B.tube('zinc', [(XF, -.4, ZF + .22), (XF, PROF + .45, ZF + .22)], .1, '#8b979c', 8)
    for y in (-.12, 2.45, 4.9): e = .2 if y < 0 else .15; poutre(B, (XG, ZG - .06), (XF, ZF - .06), e, y=y); poutre(B, (XF, ZF - .06), (XD + .1, ZD - .06), e, y=y); y > 0 and (poutre(B, (-4.1, 3.05), (.5, 3.05), e, y=y + .012), B.box('bois', XF, y + .02, 3., e, e, 1.2, BOIS, .02))
    B.box('bois', XG + .1, -.135, 0, .2, .2, ZG - .1, BOIS, .02); B.box('bois', XD + .1, -.135, 0, .2, .2, ZD - .2, BOIS, .02)
    cheminee(B, -4.7, 3.9, 2.4, 1.0, 2.3, 3, melange(GRES, '#8a7a68', .2)); B.fumees.append([-4.7, 3.9, 5.3])
    poele(B, -5.35, 4.3)
    # la trappe qui descend à la boulangerie
    trappe(B, .95, 4.25)
    terrasse(B)
    # suspension et petites choses
    B.tube('metal', [(XF, 2.45, 2.9), (XF, 2.45, 2.5)], .01, '#26302c', 5); B.tour('peinture', XF, 2.45, 2.2, [(.27, 0), (.24, .06), (.09, .22), (.05, .3)], '#3f7a5a', 20); B.boule('lueur', XF, 2.45, 2.22, .08, '#ffcf87'); B.lampe(XF, 2.45, 2.0, 30, '#ffb765', .25)
    B.repere('porte', XD, 2.1); [B.obstacle(XD + .13, q, .22) for q in (-.1, .3, .7, 1.1, 1.3, 2.95, 3.3, 3.7, 4.1, 4.5, 4.9)]
    B.pousse(Matrix.Translation((0, 9, -9.2))); edimbourg.arriere(B); B.tire(); B.pousse(Matrix.Translation((8.5, 6, -5.8))); edimbourg.chateau(B); B.tire()
INFOS = dict(cle='grenier', jour=dict(az=-28, el=44, force=4.8, sol='#ffdfae', ciel=('#a9d8ee', '#fbeed6'), amb='#f4eae0', brume='#dfe6e2'), soir=dict(ciel=('#28406f', '#e89a78'), brume='#6b6f98'), marche=[[-5.75, 7.5], [.1, 4.75]])
CLARTE = [((-3., 1.6, 2.1), 55, lin('#fff0dc'), .8), ((-.3, 1.6, 1.9), 45, lin('#fff0dc'), .8)]
VUES = [(x, -y, z, .0, 1.4) for y in (9, 15, 24, 34) for x in (-5, 0, 5) for z in (2.2, 5, 8.5)]      # places de la caméra, et le point qu'elle regarde (x, z)
FEUILLE = [-6.2, 8.2, -.6, 5.4]                         # lumière reçue par ce qui bouge
