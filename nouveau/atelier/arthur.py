"""La maison d'Arthur, en haut de la colline d'Édimbourg : maison de poupée ouverte devant, cheminée de pierre, volets bleus, et son jardin de roses jaunes.
Mêmes mesures que le grenier de Tom (mêmes bacs, mêmes endroits à laisser libres), pour que les meubles déjà posés y retrouvent leur place."""
from kit import *; import grenier, edimbourg
from grenier import XG, XD, XT, PROF, BACS, croisee, poutre, poele, terre
XF, ZG, ZF, ZD = -2.2, 2.75, 4.5, 2.75
BOIS, CLAIR, PLATRE, GRES, BLEU, ARD = '#6f4a30', '#b98a5c', '#f6ead2', '#bfae90', '#2f6fa8', '#5d6b7a'
def toit(x): return ZG + (ZF - ZG) * (x - XG) / (XF - XG) if x < XF else ZF + (ZD - ZF) * (x - XF) / (XD - XF)
def pierres(B, x0, x1, y0, y1, z0, z1, c=GRES, h=.3):
    """un mur de moellons, dans le sens le plus long"""
    X = x1 - x0 > y1 - y0; L = x1 - x0 if X else y1 - y0; k = 0; z = z0
    while z < z1 - .02:
        u = 0; q = min(h, z1 - z); first = k % 2
        while u < L - .01:
            e = rnd.uniform(.36, .72) * (.6 if first and u == 0 else 1); e = L - u if L - u - e < .2 else e; m = u + e / 2
            B.box('pierre', x0 + m if X else (x0 + x1) / 2, (y0 + y1) / 2 if X else y0 + m, z, e - .014 if X else x1 - x0, y1 - y0 if X else e - .014, q - .014, nuance(c, .13), .022); u += e
        z += h; k += 1
def fond(B, trous):
    xs = sorted({XG, XF, XD, *[t[0] for t in trous], *[t[1] for t in trous]})
    for a, b in zip(xs, xs[1:]):
        z = 0.
        for c, d in sorted((t[2], t[3]) for t in trous if t[0] <= a + .01 and t[1] >= b - .01): B.prisme('crepi', [(a, z), (b, z), (b, c), (a, c)], PROF, PROF + .3, PLATRE); z = d
        n = max(1, round((b - a) / .8))
        for k in range(n): u, v = a + (b - a) * k / n, a + (b - a) * (k + 1) / n; B.prisme('crepi', [(u, z), (v, z), (v, toit(v)), (u, toit(u))], PROF, PROF + .3, PLATRE)
def pente(B, x0, z0, x1, z1):
    L = math.hypot(x1 - x0, z1 - z0); a = math.atan2(z1 - z0, x1 - x0); B.pousse(Matrix.Translation((x0, 0, z0)) @ Matrix.Rotation(-a, 4, 'Y')); y = -.25
    while y < PROF + .3: B.box('bois', L / 2, y + .15, .06, L, .3, .03, nuance('#e8d3ae', .06), .006); y += .3
    for r in range(int(L / .3) + 1):
        y = -.4 - (r % 2) * .15
        while y < PROF + .45: B.box('ardoise', min(r * .3 + .15, L - .1), y + .15, .16, .36, .285, .03, nuance(ARD, .14), .006, R=Matrix.Rotation(-.09 if z1 > z0 else .09, 3, 'Y')); y += .3
    B.tire()
def volet(B, x, z, w, h, cote):
    """un volet bleu ouvert, rabattu contre le mur"""
    B.box('peinture', x + cote * w / 2, 0, z, w, .05, h, BLEU, .012); [B.box('peinture', x + cote * w / 2, -.03, z + .08 + k * (h - .16) / 8, w - .12, .02, (h - .16) / 8 - .03, melange(BLEU, '#ffffff', .12), .004) for k in range(8)]
def rosier_grimpant(B, x, y, h, larg, n=9):
    for k in range(3): s = (k - 1) * larg * .32; B.tube('bois', [(x, y, 0), (x + s * .4, y - .02, h * .35), (x + s, y, h * .7), (x + s * 1.3, y - .02, h)], .028, '#6a5a34', 7)
    for k in range(n):
        t = (k + .5) / n; q = x + math.sin(k * 2.2) * larg * .42 * (.4 + .6 * t); z = h * (.25 + .75 * t); B.feuilles(q, y - .05, z, .3, ('#4f7d3a', '#6a9a48', '#3f7535'), 80, .075, (1.1, .5, 1)); 
        for j in range(3): a = j * 2.1 + k; rose(B, q + .22 * math.cos(a), y - .19, z + .2 * math.sin(a), .07)
def rose(B, x, y, z, r, c='#f8c630'): B.boule('feuille', x, y, z, r * .72, nuance(c, .06), (1, 1, .95), 1); [B.boule('feuille', x + r * .5 * math.cos(q), y + r * .3 * math.sin(q), z - r * .1 + r * .3 * math.sin(q), r * .56, nuance(c, .1), (1, 1, .8), 1) for q in np.arange(5) * 1.257]
def cheminee_int(B, x, y):
    """la grande cheminée de pierre, là où le grenier avait son poêle"""
    w, d = 1.24, .86; y0 = PROF - d
    for s in (-1, 1): pierres(B, x + s * (w / 2 - .13) - .13, x + s * (w / 2 - .13) + .13, y0, PROF, 0, 1.02, '#a99a82', .255)
    B.box('mat', x, PROF - .1, 0, w - .5, .2, 1.05, '#2b2422', 0); B.box('pierre', x, y0 + d / 2, 1.0, w + .02, d, .2, nuance('#b6a78c', .05), .02); B.box('bois', x, y0 + d / 2 - .06, 1.2, w + .16, d + .16, .1, BOIS, .025); pierres(B, x - w / 2 + .14, x + w / 2 - .14, y0 + .2, PROF, 1.3, toit(x) + .15, '#a99a82')
    B.box('pierre', x, y0 - .16, 0, w + .1, .4, .06, '#8b8078', .015); B.box('pierre', x, y0 + .3, 0, w - .5, .7, .05, '#4d4440', 0)
    for k in range(4): B.pousse(Matrix.Translation((x - .15 + k * .1, y0 + .34 + (k % 2) * .1, .1 + (k % 2) * .07)) @ Matrix.Rotation(.3 * (-1) ** k, 4, 'Z')); B.tube('bois', [(-.24, 0, 0), (.24, 0, 0)], .05, '#5a3d2a', 8); B.tire()
    for k in range(9): B.boule('interieur', x - .2 + (k % 5) * .1, y0 + .32 + (k % 3) * .06, .22 + .09 * ((k * 5) % 4), .07 - .01 * (k % 3), ('#ffb03a', '#ff7a24', '#ffd76a')[k % 3], (.8, .7, 1.9), 1)
    B.lampe(x, y0 - .35, .5, 34, '#ff8a3a', .2); B.obstacle(x, y, .5); B.obstacle(x + .3, y, .5)
    # sur le manteau : pendule, bougeoirs, une photo
    B.box('bois', x, y0 + .12, 1.3, .24, .12, .24, '#8a4f2c', .03, 2); B.pousse(Matrix.Translation((x, y0 + .06, 1.43)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('mat', 0, 0, 0, [(.078, 0), (.078, .008)], '#fdf8ea', 20); B.tire()
    for s in (-1, 1): B.tour('metal', x + s * .42, y0 + .1, 1.3, [(.05, 0), (.05, .01), (.014, .03), (.014, .12), (.03, .13)], '#c9973f', 12); B.tour('mat', x + s * .42, y0 + .1, 1.43, [(.014, 0), (.014, .12)], '#fdf6e6', 8); B.boule('lueur', x + s * .42, y0 + .1, 1.575, .016, '#ffd79a', (1, 1, 1.8), 1)
def porte(B, x, y):
    """la porte d'entrée, au fond, avec son paillasson"""
    B.box('peinture', x, PROF - .02, 0, .98, .06, 2.1, BLEU, .015); [B.box('peinture', x + sx * .22, PROF - .06, z, .34, .04, h, melange(BLEU, '#ffffff', .1), .012) for sx in (-1, 1) for z, h in ((.16, .72), (1.02, .5))]; [B.box('vitre_allumee', x + s * .22, PROF - .055, 1.62, .32, .02, .34, '#ffe0a0', 0) for s in (-1, 1)]
    for s in (-1, 1): B.box('bois', x + s * .56, PROF - .04, 0, .12, .12, 2.2, CLAIR, .012)
    B.box('bois', x, PROF - .04, 2.14, 1.3, .12, .13, CLAIR, .015); B.boule('metal', x + .4, PROF - .09, 1., .035, '#c9973f'); B.box('metal', x, PROF - .058, .92, .22, .012, .06, '#c9973f', .004)
    B.box('tissu', x, y + .1, 0, .9, .5, .022, '#8a6a44', .006); B.box('tissu', x, y + .1, .005, .8, .4, .02, '#a88658', .004); B.repere('sortie', x, y - .7)
def jardin(B):
    B.prisme('mat', [(XD + .25, -.3), (XT + .3, -.3), (XT + .3, -.06), (XD + .25, -.06)], -.35, PROF + .5, '#6b4a30')
    # gazon : une nappe un peu bosselée, puis des brins
    n, m = 60, 48; X, Y = np.meshgrid(np.linspace(XD + .25, XT + .1, n), np.linspace(-.35, PROF + .3, m)); g = np.random.default_rng(5); Z = -.035 + .014 * np.sin(X * 3.1) * np.cos(Y * 2.3) + g.uniform(-.006, .006, X.shape); F = np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]); t = g.uniform(.82, 1.12, (n * m, 1)) * (1 + .08 * np.sin(X * 1.7 + Y).ravel()[:, None]); B.add('mat', np.stack([X, Y, Z], -1).reshape(-1, 3), F, np.array([lin('#7fa850')] * (n * m)) * t)
    def occupe(x, y): return any(abs(x - a) < 1. and abs(y - b) < .56 for a, b in BACS) or (abs(y - 2.1 - .1 * math.sin(x * 2)) < .36 and x < 6.9)
    V, F, C = [], [], []
    for _ in range(4600):
        x, y = rnd.uniform(XD + .35, XT), rnd.uniform(-.3, PROF + .1)
        if occupe(x, y): continue
        a = rnd.uniform(0, 6.28); h = rnd.uniform(.035, .085); w = .014; k = len(V); c, s = math.cos(a) * w, math.sin(a) * w; V += [(x - c, y - s, -.03), (x + c, y + s, -.03), (x + s, y - c, h)]; F.append([k, k + 1, k + 2]); C += [nuance(rnd.choice(('#7fa850', '#93ba5c', '#6b9444')), .08)] * 3
    B.add('feuille', V, F, np.array(C))
    for _ in range(46):
        x, y = rnd.uniform(XD + .5, XT - .1), rnd.uniform(-.2, PROF)
        if not occupe(x, y): B.boule('feuille', x, y, .035, .026, '#fdf8ec', (1, 1, .5), 1); B.boule('feuille', x, y, .048, .011, '#f6c52e', n=1)
    # pas japonais, de la porte au bout du jardin
    x = XD + .55
    while x < 6.8: r = rnd.uniform(.24, .31); B.tour('pierre', x, 2.1 + .1 * math.sin(x * 2) + rnd.uniform(-.05, .05), -.05, [(r, 0), (r, .045), (r - .03, .06), (0, .062)], nuance('#b9ab94', .1), 8, False); x += .66
    # muret de pierres sèches, et ses fleurs
    for a, b, c, d in ((XT, XT + .32, -.35, PROF + .5), (XD + .25, XT, PROF + .15, PROF + .47)): pierres(B, a, b, c, d, -.06, .7, '#a99e8a', .19); B.box('pierre', (a + b) / 2, (c + d) / 2, .7, b - a + .1, d - c + .1, .08, '#c3b8a2', .03)
    for x in np.arange(3.4, XT - .1, .55): B.feuilles(x, PROF + .1, .18, .24, ('#5c8c45', '#7bab57', '#4a7638'), 130, .07, fleurs=(rnd.choice(('#b48ad0', '#e58bab', '#ffffff')),), nf=36)
    for x, y in BACS:                                                        # bacs : bordures de pierre
        w, d, h = 1.7, .82, .4
        for s in (-1, 1): pierres(B, x - w / 2 - .05, x + w / 2 + .05, y + s * d / 2 - .06, y + s * d / 2 + .06, -.03, h, '#b3a58c', .215); pierres(B, x + s * w / 2 - .06, x + s * w / 2 + .06, y - d / 2 + .06, y + d / 2 - .06, -.03, h, '#b3a58c', .215)
        terre(B, x, y, w, d, .42)
    # tonneau, arrosoir, établi : aux mêmes endroits que sur la terrasse de Tom
    x, y = 7.25, .55; B.tour('bois', x, y, -.03, [(.27, 0), (.33, .4), (.28, .8)], '#7d5434', 18); [B.tour('metal', x, y, q, [(.325 - abs(q - .4) * .1, 0), (.325 - abs(q - .4) * .1, .05)], '#3a3d3f', 18) for q in (.15, .6)]; B.tour('vitre', x, y, .73, [(.26, 0), (.25, .01)], '#6fa3b8', 18); B.obstacle(x, y, .4); B.repere('eau', x, y - .6)
    x, y = 6.75, .35; B.tour('zinc', x, y, -.02, [(.13, 0), (.13, .24), (.1, .26)], '#5f9a6a', 16); B.tube('zinc', [(x + .1, y, .06), (x + .28, y, .28)], .025, '#5f9a6a', 8); B.boule('zinc', x + .3, y, .31, .05, '#5f9a6a'); B.tube('zinc', [(x - .12, y, .08), (x - .24, y, .2), (x - .1, y, .33), (x + .06, y, .27)], .013, '#5f9a6a', 6)
    x, y = 2.35, 4.75; [B.box('bois', x + s * .42, y, -.03, .07, .4, .8, BOIS, .01) for s in (-1, 1)]; B.box('bois', x, y, .77, 1., .5, .06, CLAIR, .012); B.box('bois', x, y, .3, .9, .4, .04, CLAIR, .01); B.obstacle(x - .2, y, .35); B.obstacle(x + .25, y, .35)
    for k, c in enumerate(('#b8623c', '#3f7a8a', '#b8623c')): B.tour('mat', x - .3 + k * .27, y, .83, [(.07, 0), (.1, .15), (.115, .15), (.115, .19), (.09, .19)], c, 14)
    B.feuilles(x - .3, y, 1.11, .13, ('#6a9a48', '#86b35c'), 70, .05); [rose(B, x + .24 + q * .06, y - .04 * abs(q), 1.1 + .04 * (q % 2), .045) for q in (-1, 0, 1)]; B.feuilles(x + .24, y, 1.05, .1, ('#5c8c45', '#4f7d3a'), 50, .05)
    # pommier au coin, nichoir, lanterne
    x, y = 7.1, 4.55; B.tube('bois', [(x, y, -.05), (x + .04, y, .9), (x - .05, y + .05, 1.7)], .1, '#6b5442', 9, .06); [B.tube('bois', [(x, y, 1.2), (x + a, y + b, 2.)], .05, '#6b5442', 7, .025) for a, b in ((-.5, .1), (.45, -.1), (.1, .35))]; B.feuilles(x, y + .1, 2.35, .95, ('#6f9a3e', '#8bb34d', '#577f34'), 900, .1); B.obstacle(x, y, .35)
    for k in range(13): a = k * 2.4; r = .82 * math.sqrt((k + .5) / 13); B.boule('peinture', x + r * math.cos(a), y - .45 - .2 * math.sin(a * 1.3), 2.3 + r * .75 * math.sin(a), .07, nuance('#d23a2e', .1), n=1)
    B.box('bois', x - .02, y - .13, 1.28, .2, .16, .24, '#4f8aa8', .012); B.box('bois', x - .02, y - .15, 1.52, .3, .26, .03, BOIS, .01); B.boule('mat', x - .02, y - .215, 1.42, .03, '#2b2422', (1, .3, 1), 1)
    for x, y, z in ((XD + .62, 1.2, 2.25), (XD + .62, 3.05, 2.25)): B.box('metal', x - .16, y, z + .2, .36, .03, .03, '#26302c', .004); B.box('metal', x, y, z + .13, .16, .16, .03, '#26302c', .01); B.box('lueur', x, y, z - .08, .1, .1, .2, '#ffc97a', .02); B.box('metal', x, y, z - .11, .14, .14, .03, '#26302c', .008); B.lampe(x + .15, y, z - .3, 26, '#ffb765', .25)
def construire(B):
    B.fumees = []; f1, f2 = (-4.0, -2.9, .95, 2.2), (-1.35, -.25, .95, 2.2)
    # sol : grandes dalles de pierre, chant de pierre devant
    B.box('mat', (XG + XD) / 2, PROF / 2 - .1, -.14, XD - XG + .4, PROF + .2, .08, '#6b5f52', 0); y = -.22; k = 0
    while y < PROF:
        x = XG - .35 * (k % 2)
        while x < XD + .24: e = rnd.uniform(.55, .85); a, b = max(x, XG), min(x + e, XD + .25); (b - a > .06) and B.box('pierre', (a + b) / 2, y + .26, -.06, b - a - .018, .5, .06, nuance('#cdb795', .09), .014); x += e
        y += .52; k += 1
    # devant : la terre de la colline sous la maison, et une bande d'herbe
    pierres(B, XG - .28, XD + .28, -.42, -.24, -.62, 0, '#a08f76'); B.prisme('mat', [(XG - 3.5, -3.6), (XT + 3.5, -3.6), (XT + 3.5, -.62), (XT + .32, -.07), (XD + .26, -.07), (XD + .26, -.62), (XG - .3, -.62), (XG - 3.5, -.9)], -.36, PROF + .6, '#6f8f4a')
    for x in np.arange(XG - .2, XT + .4, .42): B.feuilles(x + rnd.uniform(-.1, .1), -.55, -.62 if x < XD else -.2, .24, ('#6b9444', '#7fa850', '#557a38'), 90, .07, fleurs=(rnd.choice(('#f8c630', '#ffffff', '#b48ad0')),), nf=12)
    # murs
    fond(B, [f1, f2])
    for a, b, c, d in (f1, f2): croisee(B, (a + b) / 2, c, b - a, d - c); B.pousse(Matrix.Translation((0, PROF - .05, 0))); [volet(B, q, c, .42, d - c, s) for q, s in ((a - .03, -1), (b + .03, 1))]; B.tire()
    B.box('bois', (XG + XD) / 2 - .6, PROF - .02, 0, XD - XG - 1.4, .05, .16, CLAIR, .012); B.box('crepi', XG - .14, PROF / 2, 0, .28, PROF + .5, ZG + .1, PLATRE, 0); pierres(B, XG - .34, XG - .28, -.25, PROF + .3, -.6, ZG, GRES); B.box('bois', XG + .02, PROF / 2 - .5, 0, .05, PROF - 1, .16, CLAIR, .012)
    for a, b, z0, z1 in ((-.25, 1.45, 0, ZD), (2.75, PROF + .3, 0, ZD), (1.45, 2.75, 2.15, ZD)): B.box('crepi', XD + .1, (a + b) / 2, z0, .2, b - a, z1 - z0, PLATRE, 0); pierres(B, XD + .2, XD + .3, a, b, z0, z1, GRES)
    for y in (1.45, 2.75): B.box('peinture', XD + .13, y, 0, .38, .1, 2.15, '#fbf6ea', .012)
    B.box('peinture', XD + .13, 2.1, 2.12, .38, 1.4, .1, '#fbf6ea', .012); B.box('pierre', XD + .13, 2.1, -.02, .4, 1.2, .05, '#a99a82', .01)
    B.pousse(Matrix.Translation((XD + .34, 2.72, 0)) @ Matrix.Rotation(1.25, 4, 'Z')); [B.box('peinture', q, 0, 0, .1, .05, 2.08, BLEU, .01) for q in (.05, 1.15)]; [B.box('peinture', .6, 0, q, 1.02, .05, h, BLEU, .01) for q, h in ((0, .7), (1.3, .07), (1.98, .1))]; B.box('vitre', .6, 0, .7, 1.02, .015, 1.3, '#8fb3c4', 0); B.tire()
    # le rosier jaune d'Arthur, contre le mur du jardin et au-dessus de la porte
    B.pousse(Matrix.Translation((XD + .36, .55, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')); rosier_grimpant(B, 0, 0, 2.6, 1.3, 11); B.tire(); B.obstacle(XD + .45, .5, .3)
    for q in np.linspace(.35, 3.2, 9): B.feuilles(XD + .42, q, 2.42 + .12 * math.sin(q * 3), .24, ('#4f7d3a', '#6a9a48', '#3f7535'), 70, .07, (.7, 1.1, .9)); [rose(B, XD + .58, q + d, 2.42 + d * .6, .068) for d in (-.12, .1)]
    # toit et charpente
    pente(B, XG - .4, ZG - .16, XF, ZF); pente(B, XF, ZF, XD + .55, ZD - .2); B.tube('zinc', [(XF, -.4, ZF + .22), (XF, PROF + .45, ZF + .22)], .1, '#8b979c', 8)
    for y in (-.12, 2.45, 4.9): e = .22 if y < 0 else .16; poutre(B, (XG, ZG - .06), (XF, ZF - .06), e, BOIS, y); poutre(B, (XF, ZF - .06), (XD + .1, ZD - .06), e, BOIS, y); y > 0 and (poutre(B, (XG, 2.72), (XD, 2.72), e, BOIS, y + .012), B.box('bois', XF, y + .02, 2.7, e, e, 1.7, BOIS, .02))
    B.box('bois', XG + .1, -.135, 0, .22, .2, ZG - .1, BOIS, .02); B.box('bois', XD + .1, -.135, 0, .22, .2, ZD - .2, BOIS, .02); cheminee(B, -5.35, 4.4, 2.9, 1.0, 2.0, 2, melange(GRES, '#8a7a68', .2)); B.fumees.append([-5.35, 4.4, 5.3])
    cheminee_int(B, -5.35, 4.45); porte(B, .95, 4.25); jardin(B)
    # suspension, bouquets secs aux poutres
    B.tube('metal', [(XF, 2.45, 2.6), (XF, 2.45, 2.35)], .01, '#26302c', 5); B.tour('peinture', XF, 2.45, 2.06, [(.29, 0), (.25, .07), (.09, .22), (.05, .3)], BLEU, 20); B.boule('lueur', XF, 2.45, 2.09, .08, '#ffcf87'); B.lampe(XF, 2.45, 1.9, 34, '#ffb765', .25)
    for x, c in ((-4.4, '#b48ad0'), (-3.9, '#e9c46a'), (-.6, '#d98a7a')): B.tube('metal', [(x, 2.36, 2.58), (x, 2.36, 2.46)], .006, '#6a5a48', 4); B.feuilles(x, 2.36, 2.3, .13, ('#8a9a5a', c), 60, .05, (.7, .7, 1.2))
    B.repere('porte', XD, 2.1); [B.obstacle(XD + .13, q, .22) for q in (-.1, .3, .7, 1.1, 1.3, 2.95, 3.3, 3.7, 4.1, 4.5, 4.9)]
    # la vue depuis la colline : les toits, le château
    B.pousse(Matrix.Translation((0, 12, -12.5))); edimbourg.arriere(B); B.tire(); B.pousse(Matrix.Translation((8.5, 7, -6.2))); edimbourg.chateau(B); B.tire()
INFOS = dict(cle='arthur', jour=dict(az=-24, el=46, force=4.9, sol='#ffe2b4', ciel=('#a6d6f0', '#fdf1da'), amb='#f6eee4', brume='#e2e9e4'), soir=dict(ciel=('#2a3f74', '#f0a07c'), brume='#6f719c'), marche=[[-5.75, 7.5], [.1, 4.75]])
CLARTE = [((-3., 1.6, 2.0), 60, lin('#fff0dc'), .8), ((-.3, 1.6, 1.9), 50, lin('#fff0dc'), .8)]
VUES, FEUILLE = grenier.VUES, grenier.FEUILLE
