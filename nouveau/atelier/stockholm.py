"""Stockholm : Stortorget, la grande place de Gamla Stan, sous la neige : pignons de couleur, marché de Noël en cabanes rouges, le puits, la cathédrale au fond."""
from kit import *
SOL = [(-24.5, -2.2), (-17, 4.6), (-8.6, 7.2), (-2.3, 7.6)], [(1.5, 7.6), (9.2, 7.2), (17, 4.6), (24.5, -2.2)]
NEIGE = '#e6edf4'; CLAIR = '#f3ead8'
def neige(B, x, y, z, w, d, e=.1): B.box('mat', x, y, z, w, d, e, nuance(NEIGE, .02), min(.05, e * .45), 2)
def toit_neige(B, w, prof, haut, z, y0=-.25):
    """le toit d'ardoise n'apparaît qu'au bord : la neige a tout couvert, puis un peu glissé"""
    pan(B, w, prof, haut, z, 'ardoise', '#5a626c', y0); L = math.hypot(haut, prof); B.pousse(Matrix.Translation((0, y0, z)) @ Matrix.Rotation(math.atan2(haut, prof), 4, 'X')); x = -w / 2
    while x < w / 2 - .01: l = min(rnd.uniform(.5, .9), w / 2 - x); a = rnd.uniform(.16, .34); B.box('mat', x + l / 2, a + (L - a) / 2, .03, l + .03, L - a, .11, NEIGE, .04, 2); x += l
    B.tire()
def etoile(B, x, y, z, r, c='#ffd58a'):
    """étoile de l'avent, allumée aux fenêtres"""
    P = [((r if k % 2 == 0 else r * .42) * math.sin(k * math.pi / 5), (r if k % 2 == 0 else r * .42) * math.cos(k * math.pi / 5)) for k in range(10)]
    for k in range(10): (a, b), (c1, d) = P[k], P[(k + 1) % 10]; B.add('lueur', [(x, y - r * .22, z), (x + a, y, z + b), (x + c1, y, z + d)], [[0, 2, 1]], c)
def chandelier(B, x, y, z, w=.56):
    """les sept bougies en pointe que l'on pose sur le rebord en décembre"""
    B.box('bois', x, y, z, w, .06, .05, '#a5784a', .008)
    for k in range(7): h = .1 + .07 * (3 - abs(k - 3)); q = x - w * .42 + w * .84 * k / 6; B.box('peinture', q, y, z + .05, .028, .028, h, '#fbf6ea', .004); B.boule('lueur', q, y, z + .08 + h, .026, '#ffd58a', (1, 1, 1.5), 1)
def galbe(w, h, forme):
    """contour du pignon, au-dessus de la corniche"""
    if forme == 'gradins':
        n = 5; P = []
        for k in range(n): x = w / 2 * (1 - k / n); P += [(x, h * k / n), (x, h * (k + 1) / n)]
        return P + [(-x, z) for x, z in reversed(P)]
    # volutes : deux creux et un fronton rond
    D = [(w / 2, 0), (w / 2, h * .12)] + [(w * (.5 - .2 * math.sin(t)), h * (.12 + .4 * (1 - math.cos(t)))) for t in np.linspace(.1, math.pi / 2, 7)] + [(w * .3, h * .58)] + [(w * (.3 - .12 * math.sin(t)), h * (.58 + .2 * (1 - math.cos(t)))) for t in np.linspace(.1, math.pi / 2, 6)] + [(w * .18 * math.cos(t), h * (.8 + .2 * math.sin(t))) for t in np.linspace(0, math.pi / 2, 7)[1:]]
    return D + [(-x, z) for x, z in reversed(D[:-1])]
def hus(B, a, b, etages, c, bout, nb, pignon=None, h0=3.35, fh=2.35, hp=3.4, toit='#3f4650', chem=(1, 0), etoiles=(), bougies=()):
    M, w = place(*a, *b); B.pousse(M); w -= .06; cl = melange(c, CLAIR, .72); tr = [(-w / 2 + w * (k + .5) / nb - .46, -w / 2 + w * (k + .5) / nb + .46, h0 + .7 + e * fh, h0 + 2.25 + e * fh) for e in range(etages) for k in range(nb)]; haut = h0 + etages * fh + .25
    mur(B, w, h0, haut, tr, 'crepi', c); B.box('mat', 0, 3.6, 0, w, 6.4, haut, c, .03); devanture(B, w, h0, **bout); neige(B, 0, -.2, h0 + .0, w + .1, .46, .1)
    for i, (x0, x1, z0, z1) in enumerate(tr):
        x = (x0 + x1) / 2; fen_guillotine(B, x, z0, .92, 1.55, cl); neige(B, x, -.12, z0 - .03, 1.0, .2, .07)
        if i in etoiles: etoile(B, x, -.02, z0 + .98, .25)
        if i in bougies: chandelier(B, x, -.1, z0 + .05)
    for s in (-1, 1): B.box('crepi', s * (w / 2 - .11), -.05, h0, .22, .18, haut - h0, cl, .02)
    if pignon:
        P = galbe(w, hp, pignon); B.box('pierre', 0, -.06, haut - .02, w + .06, .4, .14, cl, .03); neige(B, 0, -.1, haut + .11, w + .04, .34, .06); B.pousse(Matrix.Translation((0, 0, haut + .1))); B.prisme('crepi', P, 0, .34, c)
        for (x0, z0), (x1, z1) in zip(P, P[1:]):   # la pierre claire, puis la neige, qui suivent le contour
            L = math.hypot(x1 - x0, z1 - z0); an = math.atan2(z1 - z0, x1 - x0)
            if L < .02: continue
            R = Matrix.Rotation(-an, 3, 'Y'); B.box('pierre', (x0 + x1) / 2, .14, (z0 + z1) / 2 - .05, L + .05, .5, .1, cl, .012, R=R)
            if abs(math.cos(an)) > .35: B.box('mat', (x0 + x1) / 2, .14, (z0 + z1) / 2 + .02, L + .04, .5, .09, NEIGE, .03, 2, R=R)
        x = 0; z = hp * .16; vitrage(B, 0, z, .8, 1.25, -.03, .5); [B.box('peinture', s * .44, -.05, z - .06, .1, .08, 1.38, cl, .01) for s in (-1, 1)]; [B.box('peinture', 0, -.05, z + q, .8, .08, .08, '#f6f2ea', .01) for q in (-.04, .6, 1.24)]; B.box('peinture', 0, -.05, z, .05, .07, 1.25, '#f6f2ea', .006); neige(B, 0, -.12, z - .1, 1.0, .2, .07)
        B.tour('metal', 0, -.02, hp * .66, [(.001, 0), (.16, .0), (.16, .05), (.001, .05)], '#d8a94a', 16); B.boule('metal', 0, .16, hp + .2, .12, '#d8a94a')
        for s in (-1, 1): B.prisme('mat', [(s * w / 2, 0), (0, hp * .78), (0, hp * .78 + .12), (s * w / 2, .12)][::s], .34, 6, NEIGE)
        B.tire()
    else:
        B.box('pierre', 0, -.12, haut - .04, w + .1, .5, .16, cl, .03); neige(B, 0, -.16, haut + .11, w + .08, .42, .09); toit_neige(B, w, 2.6, 2.3, haut + .1); B.box('mat', 0, 2.4, haut + 2.28, w, .5, .16, NEIGE, .06, 2)
        for k in range(max(1, nb - 1)): x = -w / 2 + w * (k + 1) / nb if nb > 1 else 0; lucarne(B, x, .5, haut + .6, col=cl, toit=NEIGE)
    for s, n in zip((-1, 1), chem):
        if n: x = s * (w / 2 - .6); z = haut + (1.5 if pignon else 1.3); cheminee(B, x, 2.6, z, .8, 1.9, 2, '#b0603f', 'brique', '#3a3d42'); neige(B, x, 2.6, z + 2.02, .96, .7, .09); p = B.m[-1] @ Vector((x, 2.6, z + 2.5)); B.fumees.append([round(q, 2) for q in p])
    B.tire()
def gran(B, x, y, h, lum=True, neiges=.8, boules=0):
    """un épicéa : des étages de branches qui retombent, chaque branche en arête de poisson, et la neige posée dessus"""
    g = np.random.default_rng(rnd.randrange(1 << 30)); grand = h > 3; r0 = h * .3; n = max(7, round(h * 2.5)); B.tube('bois', [(x, y, 0), (x, y, h * .25)], .024 * h, '#5d4636', 9); P0, D, L = [], [], []
    for e in range(n):
        t = e / (n - 1); r = r0 * (1 - t) ** .95 + .035 * h; m = max(5, round((14 if grand else 8) * (1 - t) + 4)); a = 2 * math.pi * (np.arange(m) + .5 * (e % 2) + g.uniform(-.2, .2, m)) / m
        P0.append(np.stack([np.full(m, x), np.full(m, y), np.full(m, h * (.14 + .8 * t))], 1)); D.append(np.stack([np.cos(a), np.sin(a), 0 * a], 1)); L.append(r * g.uniform(.86, 1.1, m))
    P0, D, L = np.concatenate(P0), np.concatenate(D), np.concatenate(L); axe = lambda i, u: P0[i] + D[i] * (L[i] * u)[:, None] + np.array([0, 0, 1.]) * (L[i] * (.2 * u - .55 * u * u))[:, None]; pente = lambda i, u: np.array([0, 0, 1.]) * (.2 - 1.1 * u)[:, None]
    B.tour('mat', x, y, 0, [(r0 * .5, h * .12), (r0 * .62, h * .16), (r0 * .34, h * .5), (.02, h * .95)], '#1b3323', 12)   # le cœur sombre : on ne voit pas le jour à travers
    # les rameaux, des deux côtés de la branche, de plus en plus courts vers le bout
    I, U, S = [], [], []; pas = .058 if grand else .06
    for i, l in enumerate(L): q = max(4, int(l / pas)); u = .16 + .82 * (np.arange(q) + .5) / q; I += [i] * (2 * q + 1); U += [*u, *u, .9]; S += [1.] * q + [-1.] * q + [0.]
    I, U, S = np.array(I), np.clip(np.array(U) + g.uniform(-.02, .02, len(U)), .1, 1), np.array(S); N = len(I); base = axe(I, U); av = D[I] + pente(I, U); av /= np.linalg.norm(av, axis=1)[:, None]; cote = np.stack([-D[I][:, 1], D[I][:, 0], np.zeros(N)], 1)
    an = np.where(S == 0, 0, np.radians(g.uniform(42, 58, N))) * np.where(S < 0, -1, 1); d = av * np.cos(an)[:, None] + cote * np.sin(an)[:, None]; d[:, 2] -= g.uniform(.05, .28, N); d /= np.linalg.norm(d, axis=1)[:, None]; w = np.cross(d, [0, 0, 1.]); w /= np.linalg.norm(w, axis=1)[:, None]; hautt = np.cross(w, d)
    l = L[I] * (.36 * (1 - U) + .1) * g.uniform(.8, 1.2, N) + .03; e = np.minimum(.11 * l + .012, .036); mi = base + d * (l * .42)[:, None]; V = np.stack([base, mi - w * e[:, None], base + d * l[:, None], mi + w * e[:, None], mi + hautt * (e * .55)[:, None]], 1).reshape(-1, 3)
    K = np.arange(N)[:, None, None] * 5; F = (K + np.array([[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]])[None]).reshape(-1, 3); k = g.uniform(.8, 1.2, N)[:, None]; sombre, clair = np.array(lin('#24482f')) * k, np.array(lin('#4f8759')) * k; givre = np.array(lin(NEIGE)); f = (g.uniform(0, 1, N) < .34 * neiges)[:, None]; bout = np.where(f, givre * .95, clair); C = np.stack([sombre, clair * .8, bout, clair * .8, np.where(f, (clair + givre) / 2, clair)], 1).reshape(-1, 3); B.add('feuille', V, F, np.clip(C, 0, 1))
    # la neige : des bourrelets allongés le long de chaque branche, jamais deux pareils
    v, fs = SPH[1]; fs = np.array(fs); M = len(L)
    for u0, lo, la, p in ((.72, .15, .05, neiges), (.5, .19, .085, neiges * .9), (.27, .13, .07, neiges * .6)):
        i = np.nonzero(g.uniform(0, 1, M) < p)[0]; u = np.full(len(i), u0) + g.uniform(-.09, .09, len(i)); taille = g.uniform(.6, 1.25, len(i))[:, None, None]; c = axe(i, u) + np.stack([-D[i][:, 1], D[i][:, 0], 0 * u], 1) * (L[i] * g.uniform(-.05, .05, len(i)))[:, None]; t = D[i] + pente(i, u); t /= np.linalg.norm(t, axis=1)[:, None]; co = np.stack([-D[i][:, 1], D[i][:, 0], np.zeros(len(i))], 1); no = np.cross(t, co); q = L[i][:, None, None] * taille
        Q = c[:, None] + t[:, None] * v[None, :, :1] * q * lo + co[:, None] * v[None, :, 1:2] * (q * la + .025) + no[:, None] * (v[None, :, 2:] * (.022 + q * .02) + .018); B.add('mat', Q.reshape(-1, 3), (np.arange(len(i))[:, None, None] * len(v) + fs[None]).reshape(-1, 3), NEIGE, True)
    if lum:
        i = np.nonzero(g.uniform(0, 1, M) < .6)[0]; [B.boule('lueur', *q, .045, '#ffd58a', n=1) for q in axe(i, np.full(len(i), .98)) + [0, 0, .03]]; etoile(B, x, y - .05, h * 1.0, h * .06, '#ffe3a0'); B.lampe(x, y - r0 * 1.1, h * .35, 34, '#ffc27a', .3)
    if boules: i = g.choice(M, boules, replace=False); [(B.boule('peinture', *q, .085, c), B.tour('metal', q[0], q[1], q[2] + .075, [(.03, 0), (.03, .03)], '#d8a94a', 8)) for q, c in zip(axe(i, np.full(boules, .86)) - [0, 0, .1], ['#c8372f', '#d8a94a', '#c8372f'] * boules)]
    B.obstacle(x, y, r0 * .72)
def bod(B, x, y, rot, nom, genre, w=2.5):
    """cabane rouge du marché de Noël : le nom est sur le comptoir, car la caméra regarde d'en haut et le toit cacherait une enseigne"""
    ro = '#a8281f'; bl = '#f4efe4'; mb = '#c99a63'; B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); nb = int(w / .2)
    for k in range(nb): px = -w / 2 + .1 + k * (w - .2) / (nb - 1); B.box('peinture', px, .64, 0, .185, .06, 2.15, nuance(ro, .08), .01); B.box('peinture', px, -.5, 0, .185, .05, .82, nuance(ro, .08), .01)
    B.box('mat', 0, -.47, 0, w - .06, .02, .8, '#5e1a15', 0)
    for s in (-1, 1):
        for k in range(6): B.box('peinture', s * (w / 2), -.42 + k * .2, 0, .05, .19, 2.15 if k > 1 else .82, nuance(ro, .08), .01)
        B.box('peinture', s * w / 2, -.5, 0, .11, .11, 2.2, bl, .012); B.box('peinture', s * (w / 2 - .035), .1, .82, .03, 1.0, 1.33, '#8f2a20', .004)
    B.box('bois', 0, .585, .05, w - .1, .03, 2.13, mb, .004); [B.box('bois', 0, .42, z, w - .12, .3, .035, '#a8753f', .008) for z in (1.2, 1.6)]
    B.box('bois', 0, -.42, .82, w + .06, .5, .06, '#b98a5a', .012); B.box('peinture', 0, -.54, 2.02, w, .06, .2, bl, .01)
    for s in (-1, 1): R = Matrix.Rotation(s * .5, 3, 'X'); B.box('bois', 0, .06 - s * .42, 2.36, w + .4, 1.0, .06, '#6d3a2a', .01, R=R); B.box('mat', 0, .06 - s * .42, 2.43, w + .44, 1.04, .15, NEIGE, .06, 2, R=R)
    for k in range(9): B.boule('lueur', -w / 2 + w * (k + .5) / 9, -.88, 2.06 - .05 * (k % 2), .045, '#ffd58a', n=1)
    L = .5 + .105 * len(nom); B.box('peinture', 0, -.555, .27, L, .05, .4, '#2f4f3c', .012); [B.box('peinture', 0, -.56, z, L + .04, .055, .035, '#d8a94a', .006) for z in (.25, .655)]; B.texte('peinture', nom, 'Lobster-Regular.ttf', 0, -.585, .47, .25, '#fff3d9', L - .14, .014)
    bougie = lambda px, py, z, h, c: (B.tour('mat', px, py, z, [(.036, 0), (.036, h), (0, h)], c, 10), B.boule('lueur', px, py, z + h + .03, .021, '#ffd58a', (1, 1, 1.7), 1)); cs = ('#b5322c', '#fbf6ea', '#3a5f94', '#3f7a55')
    def coeur(px, py, z, e): B.prisme('mat', [(px + e * u, z + e * v) for u, v in ((0, -.95), (.5, -.35), (.82, .1), (.8, .5), (.5, .72), (.2, .66), (0, .42), (-.2, .66), (-.5, .72), (-.8, .5), (-.82, .1), (-.5, -.35))], py, py + .025, nuance('#9a5a2b', .1)); [B.boule('mat', px + e * u, py - .003, z + e * v, .008, '#fff6ea', n=1) for u, v in ((0, -.62), (.38, -.2), (.55, .2), (-.38, -.2), (-.55, .2), (0, .1), (.28, .42), (-.28, .42))]
    def pots(px, py, z, c, c2): B.tour('vitre', px, py, z, [(.085, 0), (.085, .19), (.06, .21)], '#cfdfe2', 14); B.tour('peinture', px, py, z + .21, [(.068, 0), (.068, .035), (0, .035)], '#a8281f', 14); [B.boule('mat', px + .045 * math.cos(q * 2.1), py + .045 * math.sin(q * 2.1), z + .03 + .022 * q, .032, (c, c2)[q % 2], n=1) for q in range(7)]
    def canne(px, py, z, c, h=.2):
        for q in range(6): B.tour('mat', px, py, z + h * q / 6, [(.016, 0), (.016, h / 6)], (c, '#fbf6ea')[q % 2], 8)
        t = np.linspace(0, math.pi, 7); B.tube('mat', [(px + .035 - .035 * math.cos(q), py, z + h + .035 * math.sin(q)) for q in t], .016, c, 8)
    for k in range(6):
        px = -w / 2 + .3 + k * (w - .6) / 5; plateau = lambda: B.box('bois', px, -.42, .88, .34, .36, .035, '#d9b27c', .006)
        if genre == 'ljus':
            [bougie(px + (j - 1) * .105, -.42 + .1 * (j % 2), .88, .13 + .07 * ((k + j) % 3), cs[k % 3]) for j in range(3)]; [bougie(px + (j - .5) * .13, .42, 1.235, .12 + .06 * ((k + j) % 3), cs[(k + 1 + j) % 4]) for j in range(2)]
            if k % 2: B.box('metal', px, .42, 1.635, .17, .17, .02, '#2b2f33', .004); B.box('lueur', px, .42, 1.67, .07, .07, .12, '#ffd58a', .01); [B.box('metal', px + u, .42 + v, 1.65, .014, .014, .2, '#2b2f33', 0) for u in (-.075, .075) for v in (-.075, .075)]; B.tour('metal', px, .42, 1.85, [(.12, 0), (.03, .07), (.03, .1)], '#2b2f33', 4, False)
            else: [bougie(px + (j - .5) * .13, .42, 1.635, .16, cs[(k + j) % 4]) for j in range(2)]
        elif genre == 'glogg':
            if k in (1, 4): B.tour('metal', px, -.4, .88, [(.15, 0), (.2, .06), (.21, .2), (.17, .25), (.19, .27), (.17, .27), (.15, .22), (0, .2)], '#b8683a', 20); B.tour('peinture', px, -.4, 1.085, [(0, 0), (.15, 0), (.15, .004)], '#6b1424', 20); B.tube('metal', [(px + .08, -.44, 1.1), (px + .2, -.52, 1.3)], .012, '#c9ccd0', 6)
            else: [(B.tour('peinture', px + u, -.42 + v, .88, [(.045, 0), (.05, .1), (.043, .1), (.04, .03)], ('#b5322c', '#fbf6ea')[(k + j) % 2], 12), B.tour('peinture', px + u, -.42 + v, .955, [(0, 0), (.042, 0)], '#6b1424', 12)) for j, (u, v) in enumerate(((-.09, -.08), (.07, -.06), (-.04, .09), (.1, .1)))]
            [B.tour('peinture', px + (j - 1) * .12, .42, 1.235, [(.04, 0), (.045, .09), (.038, .09), (.036, .02)], ('#b5322c', '#fbf6ea', '#3a5f94')[(j + k) % 3], 12) for j in range(3)]; [bouteille(B, px + (j - .5) * .15, .42, 1.635, ('#4a1622', '#2f4f3c')[(j + k) % 2]) for j in range(2)]
        elif genre == 'godis':
            plateau(); [canne(px - .1 + .1 * j, -.44 + .1 * (j % 2), .915, ('#c8372f', '#3f7a55', '#c8372f')[j], .13) for j in range(3)] if k % 2 else [B.boule('peinture', px + u, -.42 + v, .955, .05, nuance(('#c8372f', '#e9a23a', '#d9739a')[(k // 2 + j) % 3], .1), n=1) for j, (u, v) in enumerate((a, b) for a in (-.09, 0, .09) for b in (-.1, 0, .1))]
            pots(px, .42, 1.235, *(('#c8372f', '#fbf6ea'), ('#e9a23a', '#d9739a'), ('#7fb069', '#fbf6ea'))[k % 3]); canne(px, .42, 1.635, '#c8372f')
        else:
            plateau(); [coeur(px + u, -.52 + v * .5, .985 + v * .12, .062) for u in (-.085, .085) for v in (0, .3)] if k % 2 else [(B.tour('mat', px + u, -.42 + v, .915, [(.068, 0), (.068, .026), (0, .026)], nuance('#a5622f', .1), 14), B.tour('mat', px + u, -.42 + v, .942, [(.045, 0), (.03, .004)], '#fff6ea', 12)) for u in (-.085, .085) for v in (-.085, .085)]
            coeur(px, .54, 1.4, .1); B.box('peinture', px, .42, 1.635, .2, .16, .13, ('#b5322c', '#3a5f94', '#2f4f3c')[k % 3], .02); B.box('peinture', px, .42, 1.765, .21, .17, .025, '#d8a94a', .008)
    B.lampe(0, 0, 1.85, 26, '#ffc27a', .12); [B.obstacle(q, .05, .72) for q in (-.8, 0, .8)]; B.repere(nom, 0, -1.4); B.tire()
def julbock(B, x, y, rot=0, e=1.):
    """le bouc de paille que l'on dresse sur les places en décembre, avec ses rubans rouges"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(e, 4)); p = '#d8b25f'; r = '#b5231f'
    def botte(P, ray, n=9):   # une botte de paille : un cœur et des brins autour
        B.tube('mat', P, ray * .82, nuance('#b98f43', .05), 10)
        for k in range(n * 2): a = math.pi * k / n; P = [Vector(q) for q in P]; t = (P[-1] - P[0]).normalized(); u = t.orthogonal().normalized(); v = t.cross(u); d = (u * math.cos(a) + v * math.sin(a)) * ray * .86; B.tube('mat', [q + d for q in P], ray * .2, nuance(p, .16), 5)
    def ruban(c, axe, ray): B.pousse(Matrix.Translation(c) @ Vector(axe).to_track_quat('Z', 'Y').to_matrix().to_4x4()); B.tour('mat', 0, 0, -.035, [(ray, 0), (ray * 1.05, .035), (ray, .07)], r, 18); B.tire()
    for sx in (-1, 1):
        for sy in (-1, 1): botte([(sx * .43, sy * .13, 0), (sx * .37, sy * .11, .72)], .085, 6); ruban((sx * .418, sy * .126, .16), (-sx * .06, 0, 1), .098); ruban((sx * .385, sy * .115, .52), (-sx * .06, 0, 1), .098)
    botte([(-.56, 0, .84), (.56, 0, .84)], .23, 14); [ruban((q, 0, .84), (1, 0, 0), .245) for q in (-.34, 0, .34)]; botte([(.42, 0, .92), (.66, 0, 1.36)], .13, 8); ruban((.54, 0, 1.14), (.24, 0, .44), .148); botte([(.6, 0, 1.4), (.98, 0, 1.24)], .1, 7); ruban((.8, 0, 1.316), (.38, 0, -.16), .114)
    B.tube('mat', [(.95, 0, 1.2), (.98, 0, 1.0)], .05, p, 6, .012); botte([(-.52, 0, .92), (-.72, 0, 1.12)], .06, 5)
    for sy in (-1, 1): t = np.linspace(-.35, 3.5, 13); B.tube('mat', [(.42 - .34 * math.cos(q) + .1, sy * (.07 + .035 * q), 1.5 + .36 * math.sin(q) + .02) for q in t[::-1]], .036, nuance(p, .1), 9, .05, doux=2, bouts=True); B.boule('mat', .82, sy * .085, 1.38, .02, '#2a2420', n=1)
    B.tire(); [B.obstacle(x + q * math.cos(rot) * e, y + q * math.sin(rot) * e, .42) for q in (-.45, .1, .6)]
def luge(B, x, y, rot):
    """la luge du facteur, chargée de paquets"""
    B.pousse(Matrix.Translation((x, y, .02)) @ Matrix.Rotation(rot, 4, 'Z')); [B.box('bois', 0, q, .24, 1.15, .1, .03, nuance('#c08a4e', .08), .008) for q in (-.2, -.07, .07, .2)]
    for s in (-1, 1): B.tube('peinture', [(-.6, s * .2, 0), (.45, s * .2, 0), (.68, s * .2, .08), (.76, s * .2, .24), (.66, s * .2, .33)], .02, '#a8281f', 7); [B.box('peinture', q, s * .2, 0, .04, .04, .25, '#a8281f', .006) for q in (-.42, .02, .42)]
    for a, b, z, w, d, h, c, k in ((-.3, -.04, .27, .42, .36, .3, '#c9a06a', '#a8281f'), (.16, .06, .27, .36, .3, .2, '#3a5f94', '#fbf6ea'), (-.24, 0, .57, .28, .24, .17, '#b5322c', '#d8a94a')): B.box('mat', a, b, z, w, d, h, c, .012); B.box('mat', a, b, z - .001, .045, d + .008, h + .006, k, .004); B.box('mat', a, b, z - .001, w + .008, .045, h + .006, k, .004)
    B.tube('tissu', [(.7, -.2, .3), (1.0, -.1, .1), (1.2, .05, .03), (1.05, .2, .03)], .014, '#d8c7a0', 5); B.tire(); B.obstacle(x, y, .55)
def marschall(B, x, y, lum=True):
    """bougie d'extérieur, posée devant les portes ouvertes"""
    B.tour('metal', x, y, 0, [(.13, 0), (.15, .08), (.13, .08), (.12, .05), (0, .05)], '#8f959b', 14); B.tour('mat', x, y, .045, [(.118, 0), (0, .004)], '#f4efe0', 14); B.boule('lueur', x, y, .14, .045, '#ffc566', (1, 1, 1.9), 1)
    if lum: B.lampe(x, y - .05, .22, 5, '#ffb25e', .06)
def guirlande(B, p, q, creux=.7, n=22):
    P = [tuple(p[i] + (q[i] - p[i]) * u - (creux * 4 * u * (1 - u) if i == 2 else 0) for i in range(3)) for u in np.linspace(0, 1, n)]; B.tube('metal', P, .014, '#2f4a38', 5)
    for k, (x, y, z) in enumerate(P[1:-1]): B.feuilles(x, y, z, .13, ('#2f5a3c', '#3b6b47'), 26, .07); B.boule('lueur', x, y - .05, z - .1, .05, '#ffd58a', n=1)
def puits(B, x, y):
    """la fontaine de Stortorget : pilastres, tête de lion, petit bassin pris par la glace, urne à godrons"""
    p, cl, fo, br = '#cbc3b4', '#ded6c6', '#a9a194', '#a8894a'; B.tour('pierre', x, y, 0, [(1.5, 0), (1.5, .16), (1.25, .18), (1.25, .32), (0, .32)], p, 8, False); B.box('pierre', x, y, .32, 1.3, 1.3, .16, fo, .03); B.box('pierre', x, y, .46, 1.14, 1.14, 1.4, p, .02)
    for u in (-1, 1): [(B.box('pierre', x + u * .53, y + v * .53, .46, .22, .22, 1.34, cl, .02), B.box('pierre', x + u * .53, y + v * .53, .46, .27, .27, .14, fo, .02), B.box('pierre', x + u * .53, y + v * .53, 1.72, .27, .27, .08, cl, .015)) for v in (-1, 1)]
    for z, w, h, c in ((1.8, 1.4, .08, cl), (1.88, 1.3, .08, fo), (1.96, 1.62, .1, cl)): B.box('pierre', x, y, z, w, w, h, c, .025)
    [B.box('pierre', x - .56 + k * .14, y - .68, 1.885, .07, .06, .07, cl, .008) for k in range(9)]; neige(B, x, y, 2.05, 1.58, 1.58, .1); F = y - .57
    B.box('pierre', x, F, .62, .74, .06, 1.02, cl, .02); B.box('pierre', x, F - .025, .7, .6, .03, .86, p, .012); B.boule('metal', x, F - .06, 1.2, .1, br, (1, .6, 1.05)); [B.boule('metal', x + .115 * math.sin(a), F - .04, 1.21 + .12 * math.cos(a), .045, melange(br, '#5a4420', .3), (1, .6, 1), 1) for a in np.arange(11) * 2 * math.pi / 11]
    [B.boule('metal', x + s_ * .035, F - .115, 1.235, .013, '#3a2c18', n=1) for s_ in (-1, 1)]; B.boule('metal', x, F - .12, 1.185, .04, melange(br, '#ffffff', .2), (1.2, .8, .75), 1); B.tube('metal', [(x, F - .1, 1.16), (x, F - .2, 1.15), (x, F - .24, 1.08)], .024, br, 8, doux=2, bouts=True)
    B.tour('mat', x, F - .24, .74, [(.004, 0), (.014, .12), (.02, .34)], '#e4f1f8', 7); [B.tour('mat', x + d, F - .27, z, [(.002, 0), (.012, h)], '#e4f1f8', 6) for d, z, h in ((-.2, .5, .1), (-.09, .47, .13), (.13, .48, .12), (.24, .51, .09))]   # le filet et les stalactites, gelés
    B.box('pierre', x, F - .17, .32, .3, .24, .14, fo, .02); B.box('pierre', x, F - .17, .44, .72, .42, .2, cl, .06, 2); B.box('pierre', x, F - .17, .6, .78, .46, .05, p, .02); B.box('mat', x, F - .17, .645, .62, .32, .012, '#cfe6f2', 0); B.boule('mat', x - .16, F - .12, .655, .14, NEIGE, (1.2, .8, .3))
    go = lambda a: 1 + .05 * math.cos(12 * a); B.tour('pierre', x, y, 2.12, [(.3, 0), (.3, .12), (.18, .18), (.13, .28), (.17, .36)], [fo, cl, p, p, cl], 20); B.tour('pierre', x, y, 2.46, [(.13, 0), (.3, .12), (.39, .34), (.37, .46)], [fo, p, cl, cl], 48, rond=1, fonds=False, cote=go); B.tour('pierre', x, y, 2.9, [(.34, 0), (.42, .03), (.42, .08), (.28, .12), (.22, .2), (.09, .26)], [p, cl, cl, p, p, p], 24)
    for s_ in (-1, 1): B.tube('pierre', [(x + s_ * .36, y, 2.66), (x + s_ * .54, y, 2.76), (x + s_ * .54, y, 2.94), (x + s_ * .4, y, 2.95)], .035, cl, 8, doux=2)
    B.tour('pierre', x, y, 3.14, [(.05, 0), (.1, .08), (.07, .2), (.01, .3)], cl, 14, rond=1); B.boule('mat', x, y, 3.02, .3, NEIGE, (1, 1, .32)); B.boule('mat', x, y - .01, 3.38, .07, NEIGE, (1, 1, .7), 1)
def bonhomme(B, x, y):
    for z, r in ((.3, .36), (.8, .26), (1.18, .18)): B.boule('mat', x, y, z, r, NEIGE, n=3)
    B.tube('mat', [(x, y - .16, 1.18), (x + .03, y - .4, 1.16)], .03, '#e9843a', 8, .004); [B.boule('mat', x + s * .07, y - .165, 1.25, .022, '#2a2420', n=1) for s in (-1, 1)]; [B.boule('mat', x, y - .25 - .0 * k, .72 + .13 * k, .025, '#2a2420', n=1) for k in range(2)]
    B.tour('mat', x, y, .98, [(.17, 0), (.2, .04), (.17, .09)], '#3a5f94', 16); B.box('mat', x + .12, y - .2, .7, .1, .04, .32, '#3a5f94', .01); B.tour('mat', x, y, 1.3, [(.17, 0), (.18, .06), (.13, .16), (.03, .24)], '#c8372f', 16); B.boule('mat', x, y, 1.57, .055, '#ffffff'); [B.tube('bois', [(x + s * .22, y, .85), (x + s * .55, y - .05, 1.08)], .02, '#5d4636', 6) for s in (-1, 1)]; B.obstacle(x, y, .45)
def manteau(B, traces=()):
    """la neige au sol : épaisse contre les trottoirs, les étals et les sapins, un voile entre les pavés là où l'on marche (2 cm au plus : les ombres des habitants sont dessinées à cette hauteur)"""
    from scipy.ndimage import gaussian_filter
    pas = .16; X, Y = np.arange(-24.6, 24.7, pas), np.arange(-9.4 - 30 * pas, 6.4, pas); x, y = np.meshgrid(X, Y); g, h = np.random.default_rng(24), np.random.default_rng(7)
    flou = lambda s: (lambda a: a / a.std())(gaussian_filter(np.vstack([h.normal(size=(30, len(X))), g.normal(size=(len(Y) - 30, len(X)))]), s))   # les 30 premières rangées : le bas de l'écran d'un téléphone tenu debout
    n = .62 * flou(6) + .24 * flou(2) - .62
    P = [*SOL[0], *SOL[1]]; bord = np.full(x.shape, 9.)
    for (ax, ay), (bx, by) in zip(P, P[1:]): c = math.cos(math.atan2(by - ay, bx - ax)); k = (x >= ax) & (x < bx); bord[k] = ((ay + (x - ax) * (by - ay) / (bx - ax) - y) * c - 1.66)[k]
    n += 1.9 * np.exp(-(np.maximum(bord, 0) / .42) ** 2) + 2.4 * np.clip((-6.9 - y) / 1.2, 0, 1) - 1.7 * np.clip((-9.3 - y) / 1.4, 0, 1) + 1.3 * np.clip((abs(x) - 18.8) / 2.5, 0, 1) - .75 * np.exp(-((y + 4.2) / 1.5) ** 2) - 1.6 * np.exp(-((x + .4) / 1.6) ** 2) * (y > 3)
    for a, b, q in B.col: d = np.hypot(x - a, y - b) - q; n += (1.5 if q > .6 else .8) * np.exp(-(np.maximum(d - .15, 0) / .5) ** 2) * (np.hypot(a - .2, b - .8) > 1.5)
    for a, b in traces: n += 1.5 * np.exp(-((x - a) ** 2 + (y - b) ** 2) / .35 ** 2) * .5
    f = lambda a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((n - a) / (b - a), 0, 1)); z = np.where(n > 0, .001 + .017 * f(0, .7) + .13 * f(1.5, 2.8) * np.clip(1 - np.exp(-((y + 4.2) / 1.5) ** 2) * 1.2, 0, 1), -.03); vu = (n > -.12) & (bord > -.05)
    i, j = np.nonzero(vu[:-1, :-1] & vu[1:, :-1] & vu[:-1, 1:] & vu[1:, 1:]); m = len(X); F = np.stack([i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j], 1); u, inv = np.unique(F, return_inverse=True); B.add('mat', np.stack([x, y, z], -1).reshape(-1, 3)[u], inv.reshape(F.shape), NEIGE, True)
    for k, (a, b) in enumerate(traces): B.boule('mat', a, b, .021, .05, '#8b9db6', (1.1, .8, .09), 1)
def tas(B, x, y, r, h=.16): B.boule('mat', x, y, 0, r, nuance(NEIGE, .02), (1.25, .75, h / r), 3)
def cathedrale(B):
    """Storkyrkan : le clocher ocre et sa lanterne de cuivre vert"""
    y = 25; z = -7.5; c = '#dba968'; bl = '#f2e6cf'; cu = '#6fa08c'; X = -.6; B.box('crepi', X, y, z, 5.4, 5, 15.4, c, .05)
    for s in (-1, 1): B.box('pierre', X + s * 2.55, y - 2.42, z, .5, .4, 15.4, bl, .03)
    for q in (6.4, 11.4, 15.2): B.box('pierre', X, y, z + q, 5.9, 5.5, .28, bl, .04)
    neige(B, X, y, z + 15.46, 5.9, 5.5, .12)
    for q in (7.3, 12.0): B.prisme('vitre_allumee', [(X - .6, z + q), (X + .6, z + q)] + [(X + .6 * math.cos(t), z + q + 2 + .6 * math.sin(t)) for t in np.linspace(0, math.pi, 10)], y - 2.56, y - 2.5, '#e8b060') if q < 10 else None
    B.pousse(Matrix.Translation((X, y - 2.55, z + 13.4)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('mat', 0, 0, 0, [(1.15, 0), (1.15, .06), (0, .06)], '#26303f', 32); B.tour('metal', 0, 0, .0, [(1.25, 0), (1.25, .08), (1.12, .08), (1.12, 0)], '#d8a94a', 32); [B.box('metal', .92 * math.sin(k * math.pi / 6), .92 * math.cos(k * math.pi / 6), .06, .1, .1, .03, '#f0d28a', 0) for k in range(12)]; B.box('metal', 0, .32, .08, .09, .8, .03, '#f0d28a', 0); B.box('metal', .24, 0, .08, .6, .09, .03, '#f0d28a', 0); B.tire()
    B.tour('peinture', X, y, z + 15.55, [(2.7, 0), (2.5, .7), (1.7, 1.5), (1.25, 1.9), (1.25, 2.1)], cu, 8, False); B.tour('peinture', X, y, z + 17.6, [(1.35, 0), (1.35, .15), (1.0, .2), (1.0, 1.7), (1.35, 1.75), (1.35, 1.95), (1.0, 2.5), (.45, 3.0), (.35, 3.3), (.35, 3.9), (.5, 3.95), (.05, 5.0)], cu, 8, False); B.boule('metal', X, y, z + 22.8, .2, '#d8a94a')
    [B.box('vitre_allumee', X + s * .38, y - .95, z + 18.0, .3, .06, 1.1, '#ffc774', 0) for s in (-1, 1)]
    # la nef, à droite
    B.box('crepi', X + 7, y + 1.5, z, 9, 5, 8.6, c, .05); B.pousse(Matrix.Translation((X + 7, y - 1.0, z + 8.6))); toit_neige(B, 9.2, 2.6, 2.4, 0); B.tire(); [B.box('vitre_allumee' if k % 2 else 'vitre', X + 4 + k * 2, y - 1.04, z + 4.8, .9, .06, 2.4, '#ffc774' if k % 2 else '#39464f', 0) for k in range(4)]
def riddarholmen(B):
    """la flèche de fer ajourée de Riddarholmen"""
    x, y, z = -13.5, 33, -8; B.box('mat', x, y, z, 3.4, 3.4, 14.5, '#a4573f', .05); B.box('pierre', x, y, z + 14.5, 3.7, 3.7, .3, '#e2d2b4', .03); f = '#2b3036'
    for s in (-1, 1):
        for t in (-1, 1): B.tour('metal', x + s * 1.55, y + t * 1.55, z + 14.8, [(.16, 0), (.12, .9), (.01, 1.9)], f, 8)
    n = 8; H = 8.5; pt = lambda k, u: (x + 1.45 * (1 - u) * math.cos(k * 2 * math.pi / n), y + 1.45 * (1 - u) * math.sin(k * 2 * math.pi / n), z + 14.8 + H * u)
    for k in range(n): B.tube('metal', [pt(k, 0), pt(k, .5), pt(k, .98)], .09, f, 6, .05); [B.tube('metal', [pt(k, u), pt(k + 1, u + .06), pt(k + 1, u)], .04, f, 5) for u in np.linspace(.06, .84, 9)]
    B.tube('metal', [(x, y, z + 14.8 + H * .95), (x, y, z + 14.8 + H + 1)], .05, f, 6)
def arriere(B):
    cs = ('#d99a3a', '#b5482f', '#e0b45a', '#c96f4a', '#e8d3ac', '#8fa487', '#d88a5a')
    for r in range(2):
        x = -31 + r * 1.3
        while x < 31:
            w = rnd.uniform(2.8, 4.4); xm = x + w / 2; y = 15.5 + r * 4.2; h = 3.6 + r * 1.0 + rnd.uniform(-.6, .8) + 3.4 * min(1, max(0, (abs(xm) - 9) / 9)); c = nuance(rnd.choice(cs), .06)
            if abs(xm) < 3.4: x += w; continue
            B.box('crepi', xm, y + 1.5, 0, w - .05, 3, h, c, .03)
            if rnd.random() < .5: B.prisme('crepi', [(x, h), (x + w - .05, h), (xm, h + 2.1)], y, y + .3, c); [B.prisme('mat', [(xm + s * (w / 2 + .1), h - .05), (xm, h + 2.1), (xm, h + 2.28), (xm + s * (w / 2 + .1), h + .13)][::s], y - .06, y + 3, NEIGE) for s in (-1, 1)]
            else: B.pousse(Matrix.Translation((xm, y, 0))); toit_neige(B, w, 1.7, 1.7, h); B.tire()
            for k in range(int(w / 1.1)): px = x + w * (k + .5) / int(w / 1.1); [(B.box('vitre_allumee' if rnd.random() < .45 else 'vitre', px, y - .01, h - 1.6 - q * 1.9, .5, .05, 1.0, '#ffc774' if rnd.random() < .5 else '#39464f', 0), B.box('peinture', px, y - .02, h - 1.7 - q * 1.9, .66, .06, .08, '#f3ead8', 0)) for q in range(2)]
            cheminee(B, x + .5, y + 1.6, h + 1.0, .7, 1.3, 2, '#b0603f', 'brique', '#3a3d42'); x += w
def construire(B):
    B.fumees = []; G, D = SOL; ab, lob, old = 'AbrilFatface-Regular.ttf', 'Lobster-Regular.ttf', 'OldStandard-Bold.ttf'
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    hus(B, *e(G, 0, 0, .5), 2, '#e8d3ac', dict(col='#2f5a4a', nom='MARKNAD', etal='epicerie', police=ab), 2, bougies=(0, 3))
    hus(B, *e(G, 0, .5, 1), 2, '#8fa487', dict(col='#7a3f2a', nom='Böcker', etal='livres', police=lob), 2, 'gradins', bougies=(1, 2), chem=(0, 1))
    hus(B, *e(G, 1, 0, .5), 2, '#d99a3a', dict(col='#27566a', nom='APOTEK', etal='pharmacie', police=ab), 2, etoiles=(0,), bougies=(3,), chem=(1, 0))
    hus(B, *e(G, 1, .5, 1), 2, '#a83c28', dict(col='#2f4f3c', nom='Toms Kafé', etal='pain', police=lob), 2, 'volutes', etoiles=(0, 1), bougies=(2, 3), chem=(0, 1))
    hus(B, *e(G, 2, 0, 1), 2, '#d9b25a', dict(col='#8a3524', nom='KONDITORI', etal='patisserie', police=old, cote=-1), 3, 'volutes', etoiles=(1,), bougies=(3, 5), hp=3.6, chem=(1, 0))
    hus(B, *e(D, 0, 0, .52), 2, '#5f8a78', dict(col='#e9d9b8', nom='Blommor', etal='fleurs', police=lob, or_='#7a3f2a', cote=-1), 2, 'gradins', etoiles=(2,), bougies=(0, 1), chem=(0, 1))
    hus(B, *e(D, 0, .52, 1), 2, '#c8613c', dict(col='#2b3f6a', nom='ANTIKT', etal='poterie', police=ab), 2, bougies=(1, 2), chem=(1, 0))
    hus(B, *e(D, 1, 0, .5), 2, '#e6c98c', dict(col='#6a2f3a', nom='Presenter', etal='cadeaux', police=lob, cote=-1), 2, 'volutes', etoiles=(0, 1), bougies=(2,), chem=(0, 1))
    hus(B, *e(D, 1, .5, 1), 2, '#b5482f', dict(col='#e0b030', nom='POST', etal='poste', police=ab, or_='#27457a'), 2, bougies=(0, 1), chem=(1, 0))
    hus(B, *e(D, 2, 0, .5), 2, '#e3b56a', dict(col='#4f6f8a', nom='Te & Choklad', etal='the', police=lob, cote=-1), 2, 'gradins', etoiles=(1,), chem=(1, 0))
    hus(B, *e(D, 2, .5, 1), 3, '#cfa27a', dict(col='#4a3a58', nom='SKRÄDDARE', etal='tailleur', police=ab, cote=-1), 2, bougies=(0, 3))
    escalier(B, -.4, 3.76, 7.75, 18, .34, .15, '#c3c6c9', '#1f2a30', centre=False)
    for P in SOL: trottoir(B, P, 1.5, '#d5dbe0', '#aeb3b8')
    paves(B, -26, 26, -14, 8, ('#a7a3a0', '#b1adaa', '#9d9996', '#bcbcbd', '#c6c9cc'), dedans=lambda x, y: (x - .2) ** 2 + (y - .8) ** 2 > 3.4 ** 2)
    rosace(B, .2, .8, .6, .45, 7, .62, lambda k, i: nuance('#d3d0ca' if k % 3 else '#9a8d86', .08))
    # le puits de Stortorget
    puits(B, .2, .8); [B.obstacle(.2 + .55 * math.cos(t), .8 + .55 * math.sin(t), .95) for t in np.linspace(0, 6.28, 7)]
    gran(B, -4.9, 1.7, 6.0, boules=30); gran(B, 19.4, 1.3, 3.7, boules=12); gran(B, -19.6, 1.0, 3.3)
    for x, y in ((-11.7, 3.5), (6.6, 3.2), (-16.9, 1.0), (16.6, .6)): reverbere(B, x, y, 3.1, '#20262c'); B.tour('mat', x, y, 3.57, [(.222, .015), (.225, .05), (.15, .16), (.085, .235), (.05, .25)], NEIGE, 12)
    bod(B, -15.8, -2.6, .55, 'Glögg', 'glogg'); bod(B, 16.9, -2.5, -.55, 'Pepparkakor', 'kakor'); bod(B, 9.6, 1.9, -.12, 'Ljus', 'ljus'); bod(B, -13.1, .9, .2, 'Julgott', 'godis'); julbock(B, 6.5, -.1, -.35, 1.1)
    # la boîte aux lettres jaune, à côté de la poste
    B.box('peinture', 11.3, 4.9, .55, .52, .36, .8, '#f2c230', .05, 2); B.box('metal', 11.3, 4.95, 0, .09, .09, .6, '#3a3d3f', .01); B.box('mat', 11.3, 4.71, 1.1, .32, .02, .05, '#27457a', .004); B.box('peinture', 11.3, 4.71, .78, .2, .02, .14, '#27457a', .01); neige(B, 11.3, 4.9, 1.34, .56, .4, .08); B.obstacle(11.3, 4.9, .4)
    for x, y, c in ((-7.0, 4.6, '#a83c28'), (-4.2, 4.9, '#2f4f3c')): table_cafe(B, x, y, '#fbf6ea', c); B.tour('metal', x, y, .735, [(.05, 0), (.052, .01), (.03, .016)], '#b98a3a', 14); B.tour('mat', x, y, .75, [(.026, 0), (.026, .13), (0, .134)], '#fbf6ea', 10); B.boule('lueur', x, y, .905, .025, '#ffd58a', (1, 1, 1.7), 1)
    ardoise_menu(B, -9.6, 5.0, .1, 'Fika'); ardoise_menu(B, 6.0, 5.4, -.1, 'Antikt'); banc(B, -4.9, -.6, 0, '#4a3a2e'); neige(B, -4.9, -.6, .5, 1.3, .36, .07); banc(B, 18.6, -.9, -.6, '#4a3a2e'); neige(B, 18.6, -.9, .5, .7, .36, .07); bonhomme(B, 4.6, 4.3); velo(B, 3.0, 5.6, 0, .1, '#a83c28')
    for x, y in ((-1.9, 6.5), (1.2, 6.5), (-13.9, 3.6)): B.tour('mat', x, y, 0, [(.24, 0), (.3, .34), (.25, .34)], '#7a4a34', 14); gran(B, x, y, 1.5, False, .5)
    guirlande(B, (-11.7, 3.5, 3.3), (.2, .8, 3.5), .7, 26); guirlande(B, (.2, .8, 3.5), (6.6, 3.2, 3.3), .5, 18); guirlande(B, (-2.4, 7.3, 5.6), (1.6, 7.3, 5.6), .4, 14); guirlande(B, (6.6, 3.2, 3.3), (16.6, .6, 3.3), .7, 24); guirlande(B, (-16.9, 1.0, 3.3), (-11.7, 3.5, 3.3), .4, 14)
    for x, y in ((-9.9, 5.55), (-8.3, 5.65), (-2.3, 6.9), (1.5, 6.9), (13.0, 4.2), (17.0, 2.5)): marschall(B, x, y)
    luge(B, 15.7, 2.35, 2.75)
    manteau(B, [(-6.2 - .235 * k, -2.3 - .55 * math.sin(k * .21) - .012 * k + (.05 if k % 2 else -.05)) for k in range(29)])
    g = random.Random(11)
    for k in range(34): x = g.uniform(-22, 22); d = 6.2 - max(0, abs(x) - 8) * .30 - max(0, abs(x) - 16) * .62; tas(B, x, d - g.uniform(0, .3), g.uniform(.3, .6), g.uniform(.1, .2)) if abs(x + .4) > 2.4 else None
    for k in range(26): tas(B, g.uniform(-24, 24), -8.0 + g.uniform(-.2, .5), g.uniform(.5, 1.0), g.uniform(.12, .24))
    muret_fleuri(B, ('#c8372f', NEIGE, '#ffffff'), .7, ('#3b6b47', '#2f5a3c', '#4a7a52'))
    for s in (-1, 1):
        x = 24.0
        while x > 11.5: l = rnd.uniform(.5, .8); [B.box('pierre', s * (x - l / 2), -8.6, k * .26, l - .015, .42, .25, nuance('#a9a39a', .12), .03) for k in range(3)]; x -= l
        B.box('mat', s * 17.75, -8.6, .77, 12.7, .54, .16, NEIGE, .07, 2)
    arriere(B); riddarholmen(B); cathedrale(B)
INFOS = dict(cle='stockholm', jour=dict(az=-150, el=30, force=3.9, sol='#ffdcb4', ciel=('#9fbfdf', '#f7e0d0'), amb='#a8c4e6', brume='#dbe2ea'), soir=dict(ciel=('#1d2c5e', '#c88a9c'), brume='#565f8c'), marche=[[-19, 18.5], [-7.6, 5.9]])
